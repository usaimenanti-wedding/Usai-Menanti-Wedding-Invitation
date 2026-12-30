import { createSessionRecovery } from "./sessionRecovery";
import { commerce, type CommerceUser } from "@/lib/commerce/client";
import { issueGuestbookTicket } from "./guestbookModel";
import seed from "./seed.json";
import type { Database } from "./schema";

export interface User {
  id: string;
  email: string;
  user_metadata: { full_name?: string; name?: string };
}
export interface Session {
  user: User;
}
type DemoUser = (typeof seed.users)[number];
type Table = keyof Database["public"]["Tables"];
type Row<T extends Table> = Database["public"]["Tables"][T]["Row"];
type RecordRow = Record<string, any>;
type State = { users: DemoUser[]; tables: Record<string, RecordRow[]> };
const KEY = "kb_mock_database_v1";
const SESSION = "kb_mock_session_v1";
const listeners = new Set<() => void>();
const authListeners = new Set<(event: string, session: Session | null) => void>();

function load(): State {
  if (typeof window === "undefined") return structuredClone(seed);
  const raw = localStorage.getItem(KEY);
  if (!raw) {
    const state: State = structuredClone(seed);
    state.tables.profiles = state.users.map((u) => ({
      id: u.id,
      email: u.email,
      full_name: u.name,
    }));
    return state;
  }
  try {
    const state = JSON.parse(raw);
    if (
      !Array.isArray(state.users) ||
      !state.tables ||
      Object.keys(seed.tables).some((k) => !Array.isArray(state.tables[k]))
    )
      throw Error();
    return state;
  } catch {
    throw new Error(
      "Data demo rusak. Ekspor cadangan lalu hapus kb_mock_database_v1 di penyimpanan browser.",
    );
  }
}
function save(state: State) {
  if (typeof window === "undefined") throw new Error("Data demo hanya tersedia di browser.");
  // Quota errors are surfaced, never reported as successful writes.
  localStorage.setItem(KEY, JSON.stringify(state));
  queueMicrotask(() => listeners.forEach((fn) => fn()));
}
function identity(state = load()): DemoUser | undefined {
  if (typeof window === "undefined") return;
  const id = sessionStorage.getItem(SESSION);
  return state.users.find((u) => u.id === id && !u.blocked);
}
function session(): Session | null {
  const u = identity();
  return u
    ? {
        user: {
          id: u.id,
          email: u.email,
          user_metadata: {
            full_name: load().tables.profiles.find((p) => p.id === u.id)?.full_name || u.name,
          },
        },
      }
    : null;
}
let authSignature: string | undefined;
function emitAuth() {
  const current=session();
  const signature=JSON.stringify([current,identity()?.role]);
  if(authSignature===signature)return;
  authSignature=signature;
  authListeners.forEach((fn) => fn("SESSION_CHANGED", current));
}
export function requireAdmin(): DemoUser {
  const u = identity();
  if (u?.role !== "admin") throw new Error("Akses ditolak: khusus admin demo.");
  return u;
}
/** Mirrors a server-authenticated commerce identity into the existing local editor demo. */
export function importCommerceUser(user: {
  id: string;
  email: string;
  name: string;
  role?: "admin" | "user";
}) {
  sessionRecovery.accept();
  const state = load();
  if (!state.users.some((u) => u.id === user.id))
    state.users.push({ ...user, role: "user", blocked: false });
  const mirrored = state.users.find((u) => u.id === user.id);
  if (mirrored) mirrored.role = user.role === "admin" ? "admin" : "user";
  if (!state.tables.profiles.some((p) => p.id === user.id))
    state.tables.profiles.push({ id: user.id, email: user.email, full_name: user.name });
  save(state);
  sessionStorage.setItem(SESSION, user.id);
  emitAuth();
}
/** Refresh the browser projection without emitting write events or creating query-refetch loops. */
export function cacheServerInvitations(
  rows: { id: string; user_id: string }[],
  userId: string,
  replace = false,
) {
  const state = load();
  // Do not erase older browser-only documents during a repository switch.
  // Lists use the server response directly; old local copies remain recoverable for migration.

  for (const row of rows) {
    const existing = state.tables.invitations.find((i) => i.id === row.id);
    if (existing) Object.assign(existing, row, { server_record: true });
    else state.tables.invitations.push({ ...row, server_record: true });
  }
  localStorage.setItem(KEY, JSON.stringify(state));
}
const sessionRecovery=createSessionRecovery<CommerceUser>({
  read:()=>{
    const u=identity();return u?{id:u.id,email:u.email,name:u.name,role:u.role==="admin"?"admin":"user"}:null;
  },
  verify:async()=>(await commerce<{user:CommerceUser|null}>("/auth/me")).user,
  commit:user=>{
    if(user){
      const current=identity();
      if(current?.id!==user.id || current.role!==user.role)importCommerceUser(user);
    }else if(session()){
      sessionStorage.removeItem(SESSION);emitAuth();
    }
  },
});
async function restoredSession(): Promise<Session | null> {
  const current=session();
  if(typeof window==="undefined" || current?.user.id.startsWith("demo-"))return current;
  await sessionRecovery.get();
  return session();
}
export const demoStore = { load, save, identity, requireAdmin };
function published(state: State, id: string) {
  const inv = state.tables.invitations.find((i) => i.id === id);
  return inv?.status === "published" && !inv.settings?.isPrivate && !inv.settings?.password;
}
function owns(state: State, id: string) {
  const u = identity(state);
  return (
    !!u &&
    (u.role === "admin" || state.tables.invitations.some((i) => i.id === id && i.user_id === u.id))
  );
}
function allowed(state: State, table: Table, row: RecordRow, write: boolean, inserting = false) {
  const u = identity(state);
  if (u?.role === "admin") return true;
  if (table === "site_content") return !write;
  if (table === "invitations") return u && row.user_id === u.id;
  if (table === "profiles") return u && row.id === u.id;
  if (table === "user_roles") return !write && u && row.user_id === u.id;
  if (owns(state, row.invitation_id)) return true;
  if (!published(state, row.invitation_id)) return false;
  if (!write) return table === "wishes" && !row.hidden;
  if (!inserting) return false;
  const inv = state.tables.invitations.find((i) => i.id === row.invitation_id)!;
  if (table === "wishes") return inv.settings?.wishesEnabled !== false;
  if (table === "rsvp_responses") return inv.settings?.rsvpEnabled !== false;
  return table === "invitation_views";
}

/** Local repository adapter. Query vocabulary eases migration; this is not a database SDK. */
class Query<T extends Table> implements PromiseLike<{
  data: Row<T>[];
  error: Error | null;
  count: number;
}> {
  private filters: ((r: RecordRow) => boolean)[] = [];
  private operation = "read";
  private payload: RecordRow[] = [];
  private sorting?: { key: string; ascending: boolean };
  private maximum = Infinity;
  constructor(private table: T) {}
  select(_columns = "*", _options?: unknown) {
    return this;
  }
  eq(k: string, v: unknown) {
    this.filters.push((r) => r[k] === v);
    return this;
  }
  neq(k: string, v: unknown) {
    this.filters.push((r) => r[k] !== v);
    return this;
  }
  in(k: string, v: unknown[]) {
    this.filters.push((r) => v.includes(r[k]));
    return this;
  }
  gte(k: string, v: string) {
    this.filters.push((r) => r[k] >= v);
    return this;
  }
  order(key: string, options = { ascending: true }) {
    this.sorting = { key, ascending: options.ascending };
    return this;
  }
  limit(n: number) {
    this.maximum = n;
    return this;
  }
  insert(value: RecordRow | RecordRow[], _options?: unknown) {
    this.operation = "insert";
    this.payload = Array.isArray(value) ? value : [value];
    return this;
  }
  upsert(value: RecordRow) {
    this.operation = "upsert";
    this.payload = [value];
    return this;
  }
  update(value: RecordRow) {
    this.operation = "update";
    this.payload = [value];
    return this;
  }
  delete() {
    this.operation = "delete";
    return this;
  }
  private run() {
    try {
      const state = load();
      const all = state.tables[this.table];
      const matches = (r: RecordRow) => this.filters.every((f) => f(r));
      let rows: RecordRow[] = [];
      if (this.operation === "insert" || this.operation === "upsert") {
        rows = this.payload.map((input) => {
          const now = new Date().toISOString();
          const row: RecordRow = {
            id: crypto.randomUUID(),
            created_at: now,
            updated_at: now,
            status: "draft",
            settings: {},
            content: null,
            hidden: false,
            rsvp_status: "pending",
            pax: 1,
            token: crypto.randomUUID(),
            slug: null,
            ...input,
          };
          if (!allowed(state, this.table, row, true, true)) throw new Error("Akses data ditolak.");
          this.validate(state, row);
          if (this.operation === "upsert") {
            const old = all.find((r) => r.key === row.key);
            if (old) {
              Object.assign(old, row);
              return old;
            }
          }
          if (this.table === "rsvp_responses")
            issueGuestbookTicket(
              state,
              row as {
                id: string;
                invitation_id: string;
                name: string;
                pax: number;
                status: string;
              },
            );
          all.push(row);
          return row;
        });
      } else {
        rows = all.filter(
          (r) => matches(r) && allowed(state, this.table, r, this.operation !== "read"),
        );
        if (this.operation === "update") {
          for (const row of rows) {
            const patch = this.payload[0];
            if (
              [
                "id",
                "user_id",
                "invitation_id",
                "token",
                "created_at",
                "purchase_order_id",
                "entitlement_id",
              ].some((k) => k in patch && patch[k] !== row[k])
            )
              throw new Error("Identitas/pemilik data tidak boleh diubah.");
            if (this.table === "invitations") {
              if (
                (patch.template_slug && patch.template_slug !== row.template_slug) ||
                (patch.content?.templateId && patch.content.templateId !== row.template_slug)
              )
                throw new Error("Template pembelian terkunci. Beli template lain melalui katalog.");
              if (
                row.purchase_order_id &&
                "settings" in patch &&
                !!patch.settings?.guestbookEnabled !== !!row.settings?.guestbookEnabled
              )
                throw new Error("Guestbook dibuka setelah pembayaran upgrade terverifikasi.");
            }
            const next = { ...row, ...patch, updated_at: new Date().toISOString() };
            this.validate(state, next);
            Object.assign(row, next);
          }
        }
        if (this.operation === "delete") {
          state.tables[this.table] = all.filter((r) => !rows.includes(r));
          if (this.table === "invitations")
            for (const t of [
              "guests",
              "rsvp_responses",
              "wishes",
              "invitation_views",
              "guestbook_tickets",
            ])
              state.tables[t] = (state.tables[t] ?? []).filter(
                (r) => !rows.some((i) => i.id === r.invitation_id),
              );
        }
      }
      if (this.operation !== "read") {
        save(state);
        if (this.table === "profiles") emitAuth();
      }
      const count = rows.length;
      if (this.sorting) {
        const { key, ascending } = this.sorting;
        rows.sort(
          (a, b) => String(a[key] ?? "").localeCompare(String(b[key] ?? "")) * (ascending ? 1 : -1),
        );
      }
      return { data: structuredClone(rows.slice(0, this.maximum)) as Row<T>[], error: null, count };
    } catch (error) {
      return {
        data: [] as Row<T>[],
        error: error instanceof Error ? error : new Error(String(error)),
        count: 0,
      };
    }
  }
  private validate(state: State, row: RecordRow) {
    if (this.table === "invitations") {
      if (
        !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(row.slug) ||
        [
          "admin",
          "auth",
          "dashboard",
          "templates",
          "u",
          "onboarding",
          "check-in",
          "template-preview",
          "checkout",
          "api",
        ].includes(row.slug)
      )
        throw new Error("Slug tidak valid atau sudah digunakan untuk halaman aplikasi.");
      if (state.tables.invitations.some((i) => i.slug === row.slug && i.id !== row.id))
        throw new Error("Slug sudah digunakan.");
      if (!["draft", "published", "archived"].includes(row.status))
        throw new Error("Status tidak valid.");
      if (row.status === "published" && !row.content?.elements?.length)
        throw new Error("Isi undangan diperlukan sebelum terbit.");
      if (row.settings?.isPrivate || row.settings?.password)
        throw new Error("Undangan privat/password memerlukan backend; belum tersedia pada demo.");
    }
    if (["guests", "rsvp_responses", "wishes"].includes(this.table)) {
      if (!String(row.name ?? "").trim() || row.name.length > 200)
        throw new Error("Nama wajib diisi (maksimal 200 karakter).");
      if (
        row.guest_id &&
        !state.tables.guests.some(
          (g) => g.id === row.guest_id && g.invitation_id === row.invitation_id,
        )
      )
        throw new Error("Tamu tidak sesuai dengan undangan.");
    }
    if (
      ["guests", "rsvp_responses"].includes(this.table) &&
      (!Number.isInteger(row.pax) || row.pax < 0 || row.pax > 100)
    )
      throw new Error("Jumlah orang harus 0–100.");
    if (this.table === "wishes" && (!String(row.message ?? "").trim() || row.message.length > 2000))
      throw new Error("Ucapan wajib diisi (maksimal 2000 karakter).");
    if (this.table === "rsvp_responses") {
      if (!["hadir", "tidak_hadir"].includes(row.status)) throw new Error("RSVP tidak valid.");
      if (row.guest_id) {
        const old = state.tables.rsvp_responses.find(
          (r) =>
            r.guest_id === row.guest_id && r.invitation_id === row.invitation_id && r.id !== row.id,
        );
        if (old) throw new Error("Tamu ini sudah mengirim RSVP.");
        const guest = state.tables.guests.find((g) => g.id === row.guest_id)!;
        guest.rsvp_status = row.status;
        guest.last_activity_at = new Date().toISOString();
      }
    }
  }
  async maybeSingle() {
    const r = this.run();
    return { ...r, data: r.data[0] ?? null };
  }
  async single() {
    const r = this.run();
    return {
      ...r,
      data: r.data[0]!,
      error:
        r.error ??
        (r.data.length !== 1 ? new Error("Data tidak ditemukan atau akses ditolak.") : null),
    };
  }
  then<A = { data: Row<T>[]; error: Error | null; count: number }, B = never>(
    ok?:
      | ((value: { data: Row<T>[]; error: Error | null; count: number }) => A | PromiseLike<A>)
      | null,
    fail?: ((reason: any) => B | PromiseLike<B>) | null,
  ): Promise<A | B> {
    return Promise.resolve(this.run()).then(ok, fail);
  }
}
class Channel {
  private callback = () => {};
  on(_event: string, _filter: unknown, cb: () => void) {
    this.callback = cb;
    return this;
  }
  subscribe() {
    listeners.add(this.callback);
    return this;
  }
  close() {
    listeners.delete(this.callback);
  }
}
export const dataClient = {
  from: <T extends Table>(table: T) => new Query(table),
  channel: (_name: string) => new Channel(),
  removeChannel: (channel: Channel) => channel.close(),
  auth: {
    getSession: async () => {
      try{return {data:{session:await restoredSession()},error:null};}
      catch(error){return {data:{session:session()},error:error as Error};}
    },
    getUser: async () => {
      try{return {data:{user:(await restoredSession())?.user ?? null},error:null};}
      catch(error){return {data:{user:session()?.user ?? null},error:error as Error};}
    },
    onAuthStateChange: (cb: (event: string, session: Session | null) => void) => {
      if(authSignature===undefined)authSignature=JSON.stringify([session(),identity()?.role]);
      authListeners.add(cb);
      return {
        data: {
          subscription: {
            unsubscribe: () => {
              authListeners.delete(cb);
            },
          },
        },
      };
    },
    signInWithPassword: async ({ email, password }: { email: string; password: string }) => {
      const u = load().users.find((u) => u.email === email.trim().toLowerCase() && !u.blocked);
      if (!u || password !== "demo123")
        return { error: new Error("Akun demo tidak ditemukan atau kata sandi demo salah.") };
      sessionRecovery.reset();
      sessionStorage.setItem(SESSION, u.id);
      emitAuth();
      return { error: null };
    },
    signUp: async ({
      email,
      options,
    }: {
      email: string;
      password: string;
      options?: { data?: { full_name: string }; emailRedirectTo?: string };
    }) => {
      const state = load();
      const normalized = email.trim().toLowerCase();
      if (state.users.some((u) => u.email === normalized))
        return { data: { session: null }, error: new Error("Email demo sudah digunakan.") };
      const u = {
        id: crypto.randomUUID(),
        email: normalized,
        name: options?.data?.full_name || normalized,
        role: "user",
        blocked: false,
      };
      state.users.push(u);
      state.tables.profiles.push({ id: u.id, email: u.email, full_name: u.name });
      save(state);
      sessionRecovery.reset();
      sessionStorage.setItem(SESSION, u.id);
      emitAuth();
      return { data: { session: session() }, error: null };
    },
    signOut: async () => {
      if (import.meta.env && identity() && !identity()!.id.startsWith("demo-"))
        await commerce("/auth/logout", {});
      sessionRecovery.reset();
      sessionStorage.removeItem(SESSION);
      emitAuth();
      return { error: null };
    },
  },
  storage: {
    from: (_bucket: string) => ({
      upload: async (_path: string, _file: File, _options?: unknown) => ({
        error: new Error("Unggah media memerlukan backend. Gunakan URL gambar pada demo."),
      }),
      createSignedUrl: async (_path: string, _seconds: number) => ({
        data: null as { signedUrl: string } | null,
        error: new Error("Penyimpanan media belum tersedia."),
      }),
    }),
  },
};
if (typeof window !== "undefined")
  window.addEventListener("storage", (e) => {
    if (e.key === KEY) {
      listeners.forEach((fn) => fn());
      emitAuth();
    }
  });
