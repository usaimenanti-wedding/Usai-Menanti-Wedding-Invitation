import { readFileSync } from "node:fs";
import { isDeepStrictEqual } from "node:util";
import { createConnection } from "node:net";
import { createRepository } from "../server/data/repository.mjs";
import { validCommerceState } from "../server/data/commerce-repository.mjs";
const apply = process.argv.includes("--apply");
if (apply) {
  const running = await new Promise((resolve) => {
    const socket = createConnection({
      host: "127.0.0.1",
      port: Number(process.env.COMMERCE_PORT || 8788),
    });
    socket.once("connect", () => {
      socket.destroy();
      resolve(true);
    });
    socket.once("error", () => resolve(false));
  });
  if (running) throw Error("Hentikan API lokal sebelum memigrasikan transaksi.");
}
if (process.env.DATA_REPOSITORY !== "supabase")
  throw Error("Pilih DATA_REPOSITORY=supabase pada konfigurasi server.");
const source = JSON.parse(
  readFileSync(
    process.env.COMMERCE_DATA_FILE || new URL("../.commerce/data.json", import.meta.url),
    "utf8",
  ),
);
if (!validCommerceState(source)) throw Error("Format sumber transaksi tidak valid.");
const repository = createRepository(process.env),
  remote = await repository.load();
const counts = Object.fromEntries(
  ["orders", "users", "sessions", "entitlements"].map((k) => [k, source[k].length]),
);
if (remote.data.commerce) {
  const target = remote.data.commerce.data;
  const same = validCommerceState(target) && isDeepStrictEqual(target, source);
  if (!same) throw Error("Ledger Supabase sudah ada. Migrasi menolak menimpa data transaksi.");
  console.log(JSON.stringify({ status: "already-migrated", counts }));
} else if (!apply)
  console.log(
    JSON.stringify({
      status: "dry-run-ready",
      counts,
      action: "Jalankan kembali dengan --apply setelah layanan lokal dihentikan.",
    }),
  );
else {
  remote.data.commerce = { revision: 0, data: source };
  await repository.commit(remote.revision, remote.data);
  const verify = await repository.load();
  if (!validCommerceState(verify.data.commerce?.data)) throw Error("Verifikasi migrasi gagal.");
  console.log(JSON.stringify({ status: "migrated", counts, sourcePreserved: true }));
}
