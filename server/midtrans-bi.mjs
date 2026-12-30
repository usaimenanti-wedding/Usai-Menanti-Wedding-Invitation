import { createHash, verify as verifySignature } from "node:crypto";
export const BI_PATHS = {
  "/v1.0/debit/notify": "56",
  "/v1.0/qr/qr-mpm-notify": "52",
  "/v1.0/transfer-va/payment": "25",
};
const fail = (message, status = 400) => {
  throw Object.assign(Error(message), { status });
};
export function verifyBiNotification({ headers, path, body }, env, now = Date.now()) {
  if (!BI_PATHS[path] || !env.MIDTRANS_BI_PUBLIC_KEY || !env.MIDTRANS_BI_PARTNER_ID)
    fail("Konfigurasi notifikasi BI-SNAP belum lengkap.", 503);
  const timestamp = headers.get("x-timestamp"),
    signature = headers.get("x-signature"),
    externalId = headers.get("x-external-id");
  if (
    headers.get("x-partner-id") !== env.MIDTRANS_BI_PARTNER_ID ||
    !/^\d{1,64}$/.test(externalId || "") ||
    !timestamp ||
    !Number.isFinite(Date.parse(timestamp)) ||
    Math.abs(now - Date.parse(timestamp)) > 300000 ||
    !signature ||
    !/^[a-zA-Z0-9+/]+=*$/.test(signature)
  )
    fail("Notifikasi BI-SNAP tidak sah.", 401);
  const digest = createHash("sha256").update(JSON.stringify(body)).digest("hex");
  let valid = false;
  try {
    valid = verifySignature(
      "RSA-SHA256",
      Buffer.from(`POST:${path}:${digest}:${timestamp}`),
      env.MIDTRANS_BI_PUBLIC_KEY.replaceAll("\\n", "\n"),
      Buffer.from(signature, "base64"),
    );
  } catch {
    /* deny malformed keys/signatures */
  }
  if (!valid) fail("Notifikasi BI-SNAP tidak sah.", 401);
  const va = BI_PATHS[path] === "25";
  const amount = va ? body.paidAmount : body.amount;
  const orderId = va
    ? body.additionalInfo?.customField?.["1"] || body.trxId
    : body.originalPartnerReferenceNo;
  const references = va
    ? [body.trxId, body.paymentRequestId, body.referenceNo]
    : [body.originalReferenceNo];
  if (
    typeof orderId !== "string" ||
    !/^[-a-f0-9]{36}$/.test(orderId) ||
    (amount && (amount.currency !== "IDR" || !/^\d+(?:\.\d{1,2})?$/.test(amount.value || ""))) ||
    references.some(
      (r) => r != null && (typeof r !== "string" || !/^[a-zA-Z0-9_-]{1,100}$/.test(r)),
    )
  )
    fail("Data notifikasi BI-SNAP tidak valid.");
  if (
    env.MIDTRANS_MERCHANT_ID &&
    (va ? body.additionalInfo?.merchantId : body.merchantId) !== env.MIDTRANS_MERCHANT_ID
  )
    fail("Merchant notifikasi tidak cocok.", 401);
  return {
    externalId,
    digest,
    orderId,
    amount: amount ? Number(amount.value) : undefined,
    references: [...new Set(references.filter(Boolean))],
    va,
  };
}
export async function handleBiNotification(request, body, runtime) {
  const { commerce, env } = runtime,
    path = new URL(request.url).pathname;
  const verified = verifyBiNotification({ headers: request.headers, path, body }, env);
  const events = (commerce.state.webhookEvents ||= []);
  const duplicate = events.find((e) => e.externalId === verified.externalId);
  if (duplicate) {
    if (duplicate.digest !== verified.digest || duplicate.path !== path)
      fail("ID notifikasi sudah digunakan.", 409);
    return duplicate.response;
  }
  const order = commerce.state.orders.find(
    (o) => o.id === verified.orderId && o.gatewayMode === "midtrans-sandbox",
  );
  if (!order || !order.sessionId) fail("Tagihan notifikasi tidak ditemukan.", 404);
  if (verified.amount !== undefined && order.amount !== verified.amount)
    fail("Nominal notifikasi tidak cocok.", 409);
  let session, reference;
  for (const candidate of verified.references) {
    // The entire provider-signed body binds this reference to the merchant order.
    session = await commerce.midtrans.status(
      { ...order, midtransTransactionId: candidate },
      candidate,
    );
    if (session) {
      reference = candidate;
      break;
    }
  }
  if (!session) fail("Status transaksi Midtrans belum tersedia.", 503);
  if (
    order.status === "paid" &&
    order.paymentId !== session.payment_id &&
    session.status === "COMPLETED"
  )
    fail("Pesanan sudah memiliki pembayaran berbeda.", 409);
  if (order.status !== "paid") order.midtransTransactionId = reference;
  commerce.applySession(order, session);
  const response = {
    responseCode: `200${BI_PATHS[path]}00`,
    responseMessage: "Successful",
    ...(verified.va
      ? {
          virtualAccountData: {
            partnerServiceId: body.partnerServiceId,
            customerNo: body.customerNo,
            virtualAccountNo: body.virtualAccountNo,
            trxId: body.trxId,
          },
        }
      : {}),
  };
  events.push({
    externalId: verified.externalId,
    digest: verified.digest,
    path,
    response,
    at: Date.now(),
  });
  commerce.state.webhookEvents = events.filter((e) => e.at > Date.now() - 86400000).slice(-2000);
  commerce.save();
  return response;
}
