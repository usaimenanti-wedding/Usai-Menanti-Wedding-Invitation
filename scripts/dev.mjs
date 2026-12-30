import { spawn } from "node:child_process";
import { createRequire } from "node:module";
import { resolve } from "node:path";
const require = createRequire(import.meta.url);
const root = resolve(new URL("..", import.meta.url).pathname);
const apiUrl = "http://127.0.0.1:8788/api/commerce/config";
let api,
  web,
  stopping = false;
function stop(code = 0) {
  if (stopping) return;
  stopping = true;
  web?.kill("SIGTERM");
  api?.kill("SIGTERM");
  setTimeout(() => process.exit(code), 250);
}
process.on("SIGINT", () => stop());
process.on("SIGTERM", () => stop());
async function apiReady() {
  try {
    const r = await fetch(apiUrl, { signal: AbortSignal.timeout(10000) });
    if (!r.ok) return false;
    const data = await r.json();
    return ["mock", "xendit-test", "midtrans-sandbox"].includes(data.mode);
  } catch {
    return false;
  }
}
if (!(await apiReady())) {
  console.log("Menjalankan API dan website…");
  api = spawn(process.execPath, ["--env-file-if-exists=.env.commerce", "server/index.mjs"], {
    cwd: root,
    stdio: "inherit",
  });
  api.on("error", () => {
    console.error("API gagal dijalankan.");
    stop(1);
  });
  api.on("exit", (code) => {
    if (!stopping) {
      console.error(
        "API berhenti. Website ikut dihentikan agar login tidak menampilkan layanan yang terputus.",
      );
      stop(code || 1);
    }
  });
  const deadline = Date.now() + 20000;
  while (!stopping && !(await apiReady()) && Date.now() < deadline)
    await new Promise((r) => setTimeout(r, 250));
  if (stopping) process.exit(1);
  if (!(await apiReady())) {
    console.error("API belum siap. Periksa konfigurasi server.");
    stop(1);
  }
} else console.log("API aktif; website memakai API yang sudah berjalan.");
if (!stopping) {
  const vite = resolve(require.resolve("vite/package.json"), "../bin/vite.js");
  web = spawn(process.execPath, [vite, "dev", ...process.argv.slice(2)], {
    cwd: root,
    stdio: "inherit",
  });
  let failures = 0,
    checking = false;
  const health = setInterval(async () => {
    if (stopping || checking) return;
    checking = true;
    const ready = await apiReady();
    checking = false;
    if (ready) failures = 0;
    else if (++failures >= 3) {
      console.error("Koneksi API terputus. Jalankan ulang proyek dengan npm run dev.");
      stop(1);
    }
  }, 10000);
  health.unref();
  web.on("error", () => stop(1));
  web.on("exit", (code) => stop(code || 0));
}
