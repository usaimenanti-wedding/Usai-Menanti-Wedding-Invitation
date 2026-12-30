import { validateLanding } from "./landing.mjs";
import { assignGuestSlugs, findGuest, setGuestSlug } from "./guest-slugs.mjs";
import { validatePersonalization } from "./personalization.mjs";
import { randomUUID } from "node:crypto";
import { createHash } from "node:crypto";
const fail = (message, status = 400) => {
  throw Object.assign(Error(message), { status });
};
const text = (v, max, required = true) => {
  if (typeof v !== "string" || v.length > max || (required && !v.trim())) fail("Teks tidak valid.");
  return v.trim();
};
export const ticketDocument = (t) => ({
  id: t.id,
  token: t.token,
  invitation_id: t.invitation_id,
  name: t.name,
  pax: t.pax,
  created_at: t.created_at,
  checked_in_at: t.checked_in_at,
});
const RESERVED = [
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
];
const publicSettings = (s) => ({
  rsvpEnabled: s?.rsvpEnabled !== false,
  wishesEnabled: s?.wishesEnabled !== false,
  guestbookEnabled: s?.guestbookEnabled === true,
});
/** Only intentional, public fields. Content is a public invitation document, never an account record. */
export function publicDocument(i) {
  return {
    id: i.id,
    slug: i.slug,
    title: i.title,
    groom_name: i.groom_name ?? null,
    bride_name: i.bride_name ?? null,
    wedding_date: i.wedding_date ?? null,
    venue: i.venue ?? null,
    cover_image: i.cover_image ?? null,
    template_slug: i.template_slug,
    content: i.content,
    settings: publicSettings(i.settings),
    version: i.revision,
    published_at: i.published_at,
  };
}
export class Application {
  constructor(repository, commerce, { adminIds = [] } = {}) {
    this.repository = repository;
    this.commerce = commerce;
    this.adminIds = new Set(adminIds);
    this.queue = Promise.resolve();
  }
  async read(fn) {
    const { data } = await this.repository.load();
    assignGuestSlugs(data.guests);
    return fn(data);
  }
  async mutate(fn) {
    const job = this.queue.then(async () => {
      const state = await this.repository.load();
      assignGuestSlugs(state.data.guests);
      const result = await fn(state.data);
      await this.repository.commit(state.revision, state.data);
      return structuredClone(result);
    });
    this.queue = job.catch(() => {});
    return job;
  }
  owner(user, i) {
    if (!user || !i || (i.user_id !== user.id && !this.adminIds.has(user.id)))
      fail("Undangan tidak ditemukan atau akses ditolak.", 404);
  }
  admin(user) {
    if (!user || !this.adminIds.has(user.id)) fail("Akses khusus admin server.", 403);
  }
  grant(user, id) {
    if (!user) fail("Silakan masuk.", 401);
    const ent = this.commerce.state.entitlements.find(
      (e) => e.invitationId === id && (e.userId === user.id || this.adminIds.has(user.id)),
    );
    if (!ent) fail("Hak pembelian tidak ditemukan.", 403);
    return ent;
  }
  async list(user) {
    if (!user) fail("Silakan masuk.", 401);
    return this.read((s) =>
      s.invitations.filter((i) => i.user_id === user.id || this.adminIds.has(user.id)),
    );
  }
  async provision(user, id, content) {
    const g = this.grant(user, id);
    return this.mutate((s) => {
      let i = s.invitations.find((i) => i.id === id);
      if (i) {
        this.owner(user, i);
        i.settings = { ...i.settings, guestbookEnabled: g.guestbook };
        return i;
      }
      this.validateContent(content, g.templateSlug);
      i = {
        id,
        user_id: g.userId,
        template_slug: g.templateSlug,
        title: "Undangan Baru",
        slug: "undangan-" + id,
        status: "draft",
        settings: { rsvpEnabled: true, wishesEnabled: true, guestbookEnabled: g.guestbook },
        content,
        revision: 0,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      };
      s.invitations.push(i);
      return i;
    });
  }
  validateContent(content, slug) {
    const required = {
      "taman-cerita": "template-taman-cerita",
      "sekar-pendopo": "template-sekar-pendopo",
      "hening-antara": "template-hening-antara",
      "mekar-cerita-gratis": "template-taman-cerita",
      "sela": "template-sela",
      "ayu-dimas": "template-ayu-dimas",
      "pinvite-diani": "template-pinvite-diani", // Existing purchases retain their identity.
      "pinvite-minimalis": "template-pinvite-minimalis",
      "pinvite-islamic-modern": "template-pinvite-islamic-modern",
      "pinvite-minimal-modern": "template-pinvite-minimal-modern",
      "pinvite-jewel-tones": "template-pinvite-jewel-tones",
      "pinvite-joglo": "template-pinvite-joglo",
      "pinvite-diani-putih": "template-pinvite-diani-putih",
      "warta-dua-hati": "template-warta-dua-hati",
      "satu-tim": "template-satu-tim",
      "pinvite-adrian-clara": "template-pinvite-adrian-clara",
      "pinvite-ultra-mewah": "template-pinvite-ultra-mewah",
      "pinvite-lumen": "template-pinvite-lumen",
      "pinvite-botanical": "template-pinvite-botanical",
      "pinvite-cinematic": "template-pinvite-cinematic",
      "heritage": "template-heritage",
      "pinvite-heritage": "template-pinvite-heritage", // Existing purchases.
      "islamic-luxury": "template-islamic-luxury",
      "pinvite-islamic-luxury": "template-pinvite-islamic-luxury",
      "pinvite-diani-cinematic": "template-pinvite-diani-cinematic",
      "pinvite-delia": "template-pinvite",
    }[slug];
    if (required && (content?.elements?.length !== 1 || content.elements[0]?.type !== required))
      fail("Desain tidak sesuai template pembelian.");
    const walk = (nodes) =>
      (nodes || []).some(
        (n) =>
          (String(n.type).startsWith("template-pinvite") && n.type !== required) ||
          walk(n.children),
      );
    if (walk(content?.elements)) fail("Desain template lain tidak diizinkan.");

    if (
      !content ||
      typeof content !== "object" ||
      !Array.isArray(content.elements) ||
      !content.elements.length ||
      content.templateId !== slug
    )
      fail("Dokumen tidak cocok dengan template pembelian.");
    if (
      Object.keys(content).some(
        (k) =>
          ![
            "id",
            "slug",
            "title",
            "templateId",
            "elements",
            "canvas",
            "canvasByDevice",
            "sections",
            "published",
            "updatedAt",
          ].includes(k),
      )
    )
      fail("Field dokumen publik tidak diizinkan.");
    if (JSON.stringify(content).length > 1000000) fail("Dokumen undangan terlalu besar.");
  }
  async update(user, id, patch) {
    return this.mutate((s) => {
      const i = s.invitations.find((i) => i.id === id);
      this.owner(user, i);
      const g = this.grant(user, id);
      const allowed = [
        "title",
        "slug",
        "groom_name",
        "bride_name",
        "wedding_date",
        "venue",
        "cover_image",
        "content",
        "settings",
      ];
      if (
        !patch ||
        typeof patch !== "object" ||
        Object.keys(patch).some((k) => !allowed.includes(k))
      )
        fail("Field tidak boleh diubah.");
      const next = { ...i, ...patch };
      this.validateContent(next.content, g.templateSlug);
      if (!this.adminIds.has(user.id) && patch.content) validatePersonalization(i.content, next.content);
      if (patch.content) {
        const d=next.content.elements?.find(n=>n.type?.startsWith("template-"))?.props?.data;
        if(d) for(const [key,value] of Object.entries({groom_name:d.groom,bride_name:d.bride,cover_image:d.coverImage,wedding_date:d.targetDate,venue:d.akad?.venue})) if(typeof value==="string")next[key]=value;
      }
      if (
        typeof next.slug !== "string" ||
        next.slug.length > 120 ||
        !next.slug.match(/^[a-z0-9]+(?:-[a-z0-9]+)*$/) ||
        RESERVED.includes(next.slug) ||
        s.invitations.some((x) => x.id !== id && x.slug === next.slug)
      )
        fail("Slug tidak valid atau sudah dipakai.");
      for (const k of ["title", "groom_name", "bride_name", "venue"])
        if (next[k] != null) text(next[k], k === "venue" ? 1000 : 200, k === "title");
      if (next.settings?.isPrivate || next.settings?.password)
        fail("Undangan privat/password belum diaktifkan.");
      if (!!next.settings?.guestbookEnabled !== g.guestbook)
        fail("Hak Guestbook harus sesuai pembayaran.", 403);
      const oldSlug = i.slug;
      Object.assign(i, next, { updated_at: new Date().toISOString(), revision: i.revision + 1 });
      // Editing an already published invitation republishes its sanitized document atomically.
      if (i.status === "published") {
        delete s.snapshots[oldSlug];
        s.snapshots[i.slug] = publicDocument(i);
      }
      return i;
    });
  }
  async publish(user, id, status = "published") {
    return this.mutate((s) => {
      const i = s.invitations.find((i) => i.id === id);
      this.owner(user, i);
      const g = this.grant(user, id);
      this.validateContent(i.content, g.templateSlug);
      if (!["published", "draft", "archived"].includes(status)) fail("Status tidak valid.");
      i.settings = { ...publicSettings(i.settings), guestbookEnabled: g.guestbook };
      i.status = status;
      i.revision++;
      i.published_at = status === "published" ? new Date().toISOString() : null;
      delete s.snapshots[i.slug];
      if (status === "published") s.snapshots[i.slug] = publicDocument(i);
      return i;
    });
  }
  async public(slug) {
    return this.read((s) => {
      const snapshot = s.snapshots[slug],
        i = s.invitations.find((i) => i.slug === slug || i.id === slug);
      if (!snapshot || i?.status !== "published") fail("Undangan tidak ditemukan.", 404);
      const ent = this.commerce.state.entitlements.find((e) => e.invitationId === i.id);
      if (!ent) fail("Undangan tidak tersedia.", 404);
      const document = {
        ...snapshot,
        settings: { ...snapshot.settings, guestbookEnabled: ent.guestbook },
      };
      return {
        document,
        etag: '"' + createHash("sha256").update(JSON.stringify(document)).digest("hex") + '"',
      };
    });
  }
  active(s, id) {
    const i = s.invitations.find((i) => i.id === id && i.status === "published");
    if (!i || !this.commerce.state.entitlements.some((e) => e.invitationId === i.id))
      fail("Undangan tidak tersedia.", 404);
    return i;
  }
  ticket(s, token) {
    const t = s.tickets.find((t) => t.token === token);
    if (!t) fail("QR tidak ditemukan.", 404);
    const i = this.active(s, t.invitation_id);
    const ent = this.commerce.state.entitlements.find((e) => e.invitationId === i.id);
    if (!ent?.guestbook || !s.rsvps.some((r) => r.id === t.response_id && r.status === "hadir"))
      fail("QR tidak aktif.", 404);
    return t;
  }
  async addGuest(user, id, input) {
    return this.mutate((s) => {
      const i = s.invitations.find((i) => i.id === id);
      this.owner(user, i);
      const g = {
        id: randomUUID(),
        invitation_id: id,
        token: randomUUID(),
        name: text(input.name, 200),
        phone: input.phone ? text(input.phone, 200, false) : null,
        group_name: input.group_name ? text(input.group_name, 200, false) : "Tamu",
        notes: input.notes ? text(input.notes, 1000, false) : null,
        pax: input.pax ?? 1,
        rsvp_status: "pending",
        created_at: new Date().toISOString(),
      };
      if (!Number.isInteger(g.pax) || g.pax < 1 || g.pax > 100) fail("Jumlah tamu tidak valid.");
      if (input.slug != null) setGuestSlug(s.guests, g, input.slug);
      s.guests.push(g);
      assignGuestSlugs(s.guests);
      return g;
    });
  }
  async guest(slug, token) {
    return this.read((s) => {
      const i = s.invitations.find((i) => i.slug === slug || i.id === slug);
      this.active(s, i?.id);
      const g = findGuest(s.guests, i.id, token);
      if (!g) fail("Tamu tidak ditemukan.", 404);
      return { id: g.id, name: g.name };
    });
  }
  async rsvp(slug, input) {
    return this.mutate((s) => {
      const i = s.invitations.find((i) => i.slug === slug || i.id === slug);
      this.active(s, i?.id);
      if (i.settings?.rsvpEnabled === false) fail("RSVP tidak tersedia.", 403);
      if (!["hadir", "tidak_hadir"].includes(input.status)) fail("RSVP tidak valid.");
      const pax = input.status === "hadir" ? input.pax : 0;
      if (!Number.isInteger(pax) || pax < 0 || pax > 100 || (input.status === "hadir" && pax < 1))
        fail("Jumlah tamu tidak valid.");
      let guest = null;
      if (input.guestToken) {
        guest = findGuest(s.guests, i.id, input.guestToken);
        if (!guest) fail("Token tamu tidak valid.", 403);
      }
      // A submission key makes retries safe; it is not authorization for any other operation.
      if (typeof input.submissionKey !== "string" || !/^[a-f0-9-]{36}$/.test(input.submissionKey))
        fail("Submission key tidak valid.");
      const existing = s.rsvps.find(
        (r) =>
          r.invitation_id === i.id &&
          (r.submission_key === input.submissionKey || (guest && r.guest_id === guest.id)),
      );
      // A readable name is an address, not proof of ownership of an existing QR.
      if (existing && guest && input.guestToken !== guest.token && existing.submission_key !== input.submissionKey)
        fail("Tamu ini sudah melakukan konfirmasi. Buka kembali dari perangkat yang digunakan sebelumnya.", 409);
      if (existing)
        return {
          response: { id: existing.id, status: existing.status },
          ticket: s.tickets.find((t) => t.response_id === existing.id)
            ? ticketDocument(s.tickets.find((t) => t.response_id === existing.id))
            : null,
        };
      const r = {
        id: randomUUID(),
        invitation_id: i.id,
        guest_id: guest?.id || null,
        name: guest?.name || text(input.name, 200),
        status: input.status,
        pax,
        message: input.message ? text(input.message, 2000, false) : null,
        submission_key: input.submissionKey,
        created_at: new Date().toISOString(),
      };
      s.rsvps.push(r);
      let t = null;
      const ent = this.commerce.state.entitlements.find((e) => e.invitationId === i.id);
      if (r.status === "hadir" && ent?.guestbook) {
        t = {
          id: randomUUID(),
          token: randomUUID(),
          invitation_id: i.id,
          response_id: r.id,
          guest_id: r.guest_id,
          name: r.name,
          pax,
          created_at: r.created_at,
          checked_in_at: null,
          checked_in_by: null,
        };
        s.tickets.push(t);
      }
      return { response: { id: r.id, status: r.status }, ticket: t ? ticketDocument(t) : null };
    });
  }
  /** Recover only the response bound to an opaque personal token or browser receipt key. */
  async rsvpState(slug, input) {
    return this.read((s) => {
      const i = s.invitations.find((i) => i.slug === slug || i.id === slug);
      this.active(s, i?.id);
      let response;
      if (input.guestToken) {
        const guest = findGuest(s.guests, i.id, input.guestToken);
        if (!guest) fail("Token tamu tidak valid.", 403);
        response = s.rsvps.find((r) => r.invitation_id === i.id && r.guest_id === guest.id);
        if (response && input.guestToken !== guest.token && response.submission_key !== input.submissionKey)
          return null;
      } else if (typeof input.submissionKey === "string" && /^[a-f0-9-]{36}$/.test(input.submissionKey)) {
        response = s.rsvps.find((r) => r.invitation_id === i.id && !r.guest_id && r.submission_key === input.submissionKey);
      } else fail("Tautan personal atau bukti konfirmasi diperlukan.", 403);
      if (!response) return null;
      const ent = this.commerce.state.entitlements.find((e) => e.invitationId === i.id);
      const ticket = response.status === "hadir" && ent?.guestbook
        ? s.tickets.find((t) => t.response_id === response.id) : null;
      return {
        response: { status: response.status, name: response.name, pax: response.pax },
        ticket: ticket ? ticketDocument(ticket) : null,
      };
    });
  }
  async wishes(slug) {
    return this.read((s) => {
      const i = s.invitations.find((i) => i.slug === slug || i.id === slug);
      this.active(s, i?.id);
      return s.wishes
        .filter((w) => w.invitation_id === i.id && !w.hidden)
        .reverse()
        .map(({ id, name, message, created_at }) => ({ id, name, message, created_at }));
    });
  }
  async wish(slug, input) {
    return this.mutate((s) => {
      const i = s.invitations.find((i) => i.slug === slug || i.id === slug);
      this.active(s, i?.id);
      if (i.settings?.wishesEnabled === false) fail("Ucapan ditutup.", 403);
      const w = {
        id: randomUUID(),
        invitation_id: i.id,
        name: text(input.name, 200),
        message: text(input.message, 2000),
        hidden: false,
        created_at: new Date().toISOString(),
      };
      s.wishes.push(w);
      return { id: w.id };
    });
  }
  async receipt(token) {
    return this.read((s) => ticketDocument(this.ticket(s, token)));
  }
  async checkIn(user, token, confirm = false) {
    const run = (s) => {
      const t = this.ticket(s, token),
        i = s.invitations.find((i) => i.id === t.invitation_id);
      this.owner(user, i);
      if (confirm && !t.checked_in_at) {
        t.checked_in_at = new Date().toISOString();
        t.checked_in_by = user.id;
      }
      return t;
    };
    return confirm ? this.mutate(run) : this.read(run);
  }
  async dashboard(user, id) {
    return this.read((s) => {
      const i = s.invitations.find((i) => i.id === id);
      this.owner(user, i);
      return {
        invitation: i,
        guests: s.guests.filter((g) => g.invitation_id === id),
        rsvps: s.rsvps.filter((r) => r.invitation_id === id),
        wishes: s.wishes.filter((w) => w.invitation_id === id),
        tickets: s.tickets.filter((t) => t.invitation_id === id),
      };
    });
  }
  async removeInvitation(user, id) {
    return this.mutate((s) => {
      const i = s.invitations.find((i) => i.id === id);
      this.owner(user, i);
      delete s.snapshots[i.slug];
      s.invitations = s.invitations.filter((x) => x.id !== id);
      for (const table of ["guests", "rsvps", "wishes", "tickets"])
        s[table] = s[table].filter((x) => x.invitation_id !== id);
      return { deleted: true };
    });
  }
  async manageRecord(user, table, id, action, input = {}) {
    return this.mutate((s) => {
      if (!["guests", "rsvps", "wishes"].includes(table) || !["update", "delete"].includes(action))
        fail("Operasi tidak diizinkan.");
      const row = s[table].find((x) => x.id === id);
      if (!row) fail("Data tidak ditemukan.", 404);
      this.owner(
        user,
        s.invitations.find((i) => i.id === row.invitation_id),
      );
      if (action === "delete") {
        s[table] = s[table].filter((x) => x.id !== id);
        if (table === "rsvps") s.tickets = s.tickets.filter((t) => t.response_id !== id);
        if (table === "guests") {
          s.rsvps = s.rsvps.filter((r) => r.guest_id !== id);
          s.tickets = s.tickets.filter((t) => t.guest_id !== id);
        }
        return { deleted: true };
      }
      const allowed =
        table === "guests"
          ? ["name", "phone", "group_name", "notes", "pax", "slug"]
          : table === "wishes"
            ? ["hidden"]
            : [];
      if (Object.keys(input).some((k) => !allowed.includes(k))) fail("Field tidak diizinkan.");
      if ("hidden" in input && typeof input.hidden !== "boolean")
        fail("Status ucapan tidak valid.");
      if ("name" in input) text(input.name, 200);
      if ("pax" in input && (!Number.isInteger(input.pax) || input.pax < 1 || input.pax > 100))
        fail("Jumlah tamu tidak valid.");
      for (const k of ["phone", "group_name", "notes"])
        if (input[k] != null) text(input[k], k === "notes" ? 1000 : 200, false);
      const { slug: customSlug, ...fields } = input;
      if ("slug" in input) setGuestSlug(s[table], row, customSlug);
      Object.assign(row, fields);
      return row;
    });
  }
  async workspace(user) {
    this.admin(user);
    return this.read((s) => s.workspace || []);
  }
  async saveWorkspace(user, input) {
    this.admin(user);
    return this.mutate((s) => {
      const page = input.page;
      if (
        !page ||
        typeof page.id !== "string" ||
        !/^[a-zA-Z0-9_-]{1,80}$/.test(page.id) ||
        !Array.isArray(page.elements) ||
        typeof page.title !== "string" ||
        !page.title.trim() ||
        typeof page.slug !== "string" ||
        !/^[a-zA-Z0-9][a-zA-Z0-9_-]{0,149}$/.test(page.slug) ||
        typeof page.published !== "boolean"
      )
        fail("Dokumen workspace tidak valid.");
      if (JSON.stringify(page).length > 1000000)
        fail("Dokumen terlalu besar. Gunakan URL media, bukan file base64.");
      const allowed = [
        "id",
        "slug",
        "title",
        "templateId",
        "elements",
        "canvas",
        "canvasByDevice",
        "sections",
        "published",
        "updatedAt",
      ];
      if (Object.keys(page).some((k) => !allowed.includes(k))) fail("Field workspace tidak valid.");
      s.workspace ??= [];
      const old = s.workspace.find((d) => d.page.id === page.id);
      if (old ? input.expectedRevision !== old.revision : input.expectedRevision !== null)
        fail("Workspace berubah di browser lain. Muat ulang sebelum menyimpan.", 409);
      if (s.workspace.some((d) => d.page.id !== page.id && d.page.slug === page.slug))
        fail("Alamat workspace sudah dipakai.", 409);
      const row = {
        page: structuredClone(page),
        revision: (old?.revision || 0) + 1,
        updatedBy: user.id,
        updatedAt: new Date().toISOString(),
      };
      if (old) Object.assign(old, row);
      else s.workspace.push(row);
      return row;
    });
  }
  async deleteWorkspace(user, id, expectedRevision) {
    this.admin(user);
    return this.mutate((s) => {
      s.workspace ??= [];
      const row = s.workspace.find((d) => d.page.id === id);
      if (!row) fail("Halaman tidak ditemukan.", 404);
      if (row.revision !== expectedRevision)
        fail("Workspace berubah di browser lain. Muat ulang sebelum menghapus.", 409);
      s.workspace = s.workspace.filter((d) => d.page.id !== id);
      return { deleted: true };
    });
  }
  async publicWorkspace(slug) {
    return this.read((s) => {
      const row = (s.workspace || []).find((d) => d.page.slug === slug && d.page.published);
      if (!row) fail("Undangan tidak ditemukan.", 404);
      return row.page;
    });
  }
  async landing(user, content) {
    this.admin(user);
    return this.mutate((s) => {
      validateLanding(content);
      s.landing = content;
      return { published: true };
    });
  }
  async publicLanding() {
    return this.read((s) => s.landing);
  }
}
