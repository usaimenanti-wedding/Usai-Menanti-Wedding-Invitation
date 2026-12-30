import { createHash, timingSafeEqual } from "node:crypto";
const fail = (message, status = 502) => {
  throw Object.assign(Error(message), { status });
};
/** Sandbox only. Credentials and provider responses never enter the public config endpoint. */
export class MidtransSandbox {
  constructor({ serverKey, signatureKey, fetcher = fetch, origin }) {
    if (typeof serverKey !== "string" || !serverKey.startsWith("SB-") || !signatureKey)
      fail(
        "Isi Server Key Sandbox dan Signature Secret Key Midtrans pada konfigurasi server.",
        400,
      );
    this.serverKey = serverKey;
    this.signatureKey = signatureKey;
    this.fetcher = (...args) => fetcher(...args);
    this.origin = origin;
  }
  async request(url, body) {
    const result = await this.fetcher(url, {
      method: body ? "POST" : "GET",
      headers: {
        Authorization: "Basic " + Buffer.from(this.serverKey + ":").toString("base64"),
        "Content-Type": "application/json",
        Accept: "application/json",
      },
      ...(body ? { body: JSON.stringify(body) } : {}),
      signal: AbortSignal.timeout(15000),
    });
    if (!body && result.status === 404) return null;
    if (!result.ok)
      fail("Midtrans belum dapat memproses tagihan. Periksa konfigurasi Sandbox atau coba lagi.");
    const data = await result.json();
    if (!body && data.status_code === "404") return null;
    return data;
  }
  async create(order) {
    const data = await this.request("https://app.sandbox.midtrans.com/snap/v1/transactions", {
      transaction_details: { order_id: order.id, gross_amount: order.amount },
      custom_field1: order.id,
      customer_details: { first_name: order.billingName, email: order.email },
      item_details: [
        {
          id: order.kind === "upgrade" ? "guestbook-upgrade" : order.templateSlug,
          price: order.amount,
          quantity: 1,
          name: order.kind === "upgrade" ? "Upgrade Guestbook QR" : "Undangan " + order.plan,
        },
      ],
      callbacks: { finish: (order.returnOrigin ?? this.origin) + "/checkout/" + order.id },
      expiry: { duration: 30, unit: "minute" },
    });
    let link;
    try {
      link = new URL(data.redirect_url);
    } catch {
      fail("Respons checkout Midtrans tidak lengkap.");
    }
    if (
      !data.token ||
      typeof data.token !== "string" ||
      link.protocol !== "https:" ||
      link.hostname !== "app.sandbox.midtrans.com" ||
      link.username ||
      link.password ||
      link.port
    )
      fail("Midtrans tidak mengembalikan tautan Sandbox yang diizinkan.");
    return { token: data.token, url: link.href };
  }
  verify(body) {
    if (
      !body ||
      !["order_id", "status_code", "gross_amount", "signature_key"].every(
        (k) => typeof body[k] === "string",
      ) ||
      body.order_id.length > 50 ||
      !/^\d{3}$/.test(body.status_code) ||
      !/^\d+(?:\.\d{1,2})?$/.test(body.gross_amount) ||
      !/^[a-f0-9]{128}$/i.test(body.signature_key)
    )
      fail("Notifikasi Midtrans tidak sah.", 401);
    const expected = createHash("sha512")
      .update(body.order_id + body.status_code + body.gross_amount + this.signatureKey)
      .digest("hex");
    if (!timingSafeEqual(Buffer.from(expected, "hex"), Buffer.from(body.signature_key, "hex")))
      fail("Notifikasi Midtrans tidak sah.", 401);
  }
  async status(order, transactionId = order.midtransTransactionId) {
    // A reference can only be bound by a verified webhook or an operator who
    // has matched the transaction to this order in the merchant dashboard.
    if (transactionId && !/^[a-zA-Z0-9_-]{1,100}$/.test(transactionId))
      fail("ID transaksi Midtrans tidak valid.", 400);
    const data = await this.request(
      "https://api.sandbox.midtrans.com/v2/" +
        encodeURIComponent(transactionId || order.id) +
        "/status",
    );
    if (!data) return null; // Snap may not have a transaction until the customer selects a payment method.
    if (
      (data.order_id !== order.id &&
        !(
          transactionId &&
          transactionId === order.midtransTransactionId &&
          data.order_id === transactionId &&
          data.transaction_id === transactionId
        )) ||
      (transactionId && data.transaction_id !== transactionId) ||
      data.currency !== "IDR" ||
      !/^\d+(?:\.\d{1,2})?$/.test(String(data.gross_amount)) ||
      Number(data.gross_amount) !== order.amount ||
      typeof data.transaction_id !== "string" ||
      !data.transaction_id
    )
      fail("Data pembayaran Midtrans tidak cocok dengan tagihan.", 409);
    const success =
      String(data.status_code) === "200" &&
      ((data.transaction_status === "settlement" &&
        !["deny", "challenge"].includes(data.fraud_status)) ||
        (data.transaction_status === "capture" && data.fraud_status === "accept"));
    return {
      reference_id: order.id,
      payment_session_id: order.sessionId,
      currency: "IDR",
      amount: order.amount,
      session_type: "PAY",
      status: success
        ? "COMPLETED"
        : data.transaction_status === "expire"
          ? "EXPIRED"
          : ["cancel", "deny", "failure"].includes(data.transaction_status)
            ? "CANCELED"
            : "ACTIVE",
      payment_id: success ? "midtrans:" + data.transaction_id : null,
    };
  }
}
