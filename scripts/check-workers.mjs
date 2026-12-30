import { createPublicKey } from "node:crypto";
import { createRuntime } from "../server/runtime.mjs";
const required = [
  "COMMERCE_ORIGIN",
  "SUPABASE_URL",
  "SUPABASE_SECRET_KEY",
  "MIDTRANS_SERVER_KEY",
  "MIDTRANS_SIGNATURE_SECRET_KEY",
  "MIDTRANS_BI_PUBLIC_KEY",
  "MIDTRANS_BI_PARTNER_ID",
  "MIDTRANS_MERCHANT_ID",
];
const missing = required.filter((k) => !process.env[k]);
if (missing.length) {
  console.error("Konfigurasi server belum lengkap: " + missing.join(", "));
  process.exitCode = 1;
} else {
  try {
    if (process.env.COMMERCE_ORIGIN.includes("YOUR-SUBDOMAIN"))
      throw Error("Isi subdomain Workers yang sebenarnya.");
    const key = createPublicKey(process.env.MIDTRANS_BI_PUBLIC_KEY.replaceAll("\\n", "\n"));
    if (key.asymmetricKeyType !== "rsa" || key.asymmetricKeyDetails.modulusLength < 2048)
      throw Error("Public key BI-SNAP tidak sesuai.");
    const runtime = await createRuntime(process.env, { forceSupabase: true });
    console.log(
      JSON.stringify({
        storage: "supabase",
        ledgerReady: true,
        orders: runtime.commerce.state.orders.length,
        biNotificationConfig: true,
        paymentMode: runtime.commerce.mode,
      }),
    );
  } catch (error) {
    console.error(
      error.status
        ? error.message
        : "Pemeriksaan konfigurasi Workers gagal. Periksa origin, public key dan koneksi Supabase.",
    );
    process.exitCode = 1;
  }
}
