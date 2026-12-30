import { readFile, writeFile, rename, mkdir } from "node:fs/promises";
import { dirname } from "node:path";
export function emptyState() {
  return {
    invitations: [],
    guests: [],
    rsvps: [],
    wishes: [],
    tickets: [],
    snapshots: {},
    landing: null,
  };
}
function failure(message, status = 503) {
  throw Object.assign(Error(message), { status });
}
/** Private state contract: load() -> {revision,data}; commit(expectedRevision,data). */
export class JsonRepository {
  constructor(file) {
    this.file = file;
  }
  async load() {
    try {
      return JSON.parse(await readFile(this.file, "utf8"));
    } catch (e) {
      if (e.code === "ENOENT") return { revision: 0, data: emptyState() };
      throw e;
    }
  }
  async commit(revision, data) {
    const current = await this.load();
    if (current.revision !== revision) failure("Data berubah. Muat ulang lalu coba lagi.", 409);
    await mkdir(dirname(this.file), { recursive: true, mode: 0o700 });
    const temp = this.file + ".tmp";
    await writeFile(temp, JSON.stringify({ revision: revision + 1, data }), { mode: 0o600 });
    await rename(temp, this.file);
  }
}
export class SupabaseRepository {
  constructor({ url, key, fetcher = fetch }) {
    if (!url || !key) failure("Konfigurasi Supabase server belum lengkap.");
    const parsed = new URL(url);
    if (parsed.protocol !== "https:" || parsed.username || parsed.password)
      failure("SUPABASE_URL harus origin HTTPS.");
    if (key.startsWith("sb_publishable_"))
      failure("Gunakan secret/service-role key khusus backend, bukan public key.");
    this.url = parsed.origin;
    this.key = key;
    this.fetcher = (...args) => fetcher(...args);
  }
  async request(path, body) {
    const headers = { apikey: this.key, "Content-Type": "application/json" };
    // New sb_secret keys belong only in apikey; legacy service_role JWT also needs Authorization.
    if (!this.key.startsWith("sb_secret_")) headers.Authorization = "Bearer " + this.key;
    const r = await this.fetcher(this.url + "/rest/v1/" + path, {
      method: body === undefined ? "GET" : "POST",
      headers,
      ...(body === undefined ? {} : { body: JSON.stringify(body) }),
      signal: AbortSignal.timeout(15000),
    });
    if (!r.ok)
      failure("Penyimpanan server belum dapat diakses. Periksa konfigurasi/migrasi di server.");
    return r.json();
  }
  async load() {
    const rows = await this.request("kb_private_state?id=eq.main&select=revision,data");
    if (rows.length !== 1) failure("Migrasi penyimpanan Supabase belum dijalankan.");
    return rows[0];
  }
  async commit(revision, data) {
    const ok = await this.request("rpc/kb_commit_state", {
      expected_revision: revision,
      next_data: data,
    });
    if (ok !== true) failure("Data berubah. Muat ulang lalu coba lagi.", 409);
  }
}
export function createRepository(env = process.env) {
  const kind = env.DATA_REPOSITORY || "json";
  if (kind === "json")
    return new JsonRepository(
      env.APP_DATA_FILE || new URL("../../.commerce/application.json", import.meta.url).pathname,
    );
  if (kind === "supabase")
    return new SupabaseRepository({
      url: env.SUPABASE_URL,
      key: env.SUPABASE_SECRET_KEY || env.SUPABASE_SERVICE_ROLE_KEY,
    });
  failure("DATA_REPOSITORY tidak dikenal.");
}
