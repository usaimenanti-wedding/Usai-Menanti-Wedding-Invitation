import { formatDate } from "./types";
import type { Guest, Invitation } from "./types";

export type MessageTone = "formal" | "hangat" | "islami" | "kasual" | "custom";

export interface MessageTemplate {
  id: MessageTone;
  name: string;
  description: string;
  build: (ctx: MessageContext) => string;
}

export interface MessageContext {
  guestName: string;
  couple: string;
  date: string;
  venue: string;
  link: string;
}

export const MESSAGE_TEMPLATES: MessageTemplate[] = [
  {
    id: "formal",
    name: "Formal",
    description: "Bahasa resmi dan sopan untuk relasi kerja atau keluarga besar.",
    build: ({ guestName, couple, date, venue, link }) =>
      `Kepada Yth. ${guestName},

Dengan hormat, kami mengundang Bapak/Ibu/Saudara/i untuk menghadiri pernikahan kami:

${couple}
${date}
${venue}

Undangan lengkap dapat dibuka melalui tautan berikut:
${link}

Merupakan suatu kehormatan bagi kami apabila Bapak/Ibu/Saudara/i berkenan hadir.

Hormat kami,
${couple}`,
  },
  {
    id: "hangat",
    name: "Hangat",
    description: "Personal dan bersahabat, cocok untuk keluarga dan sahabat dekat.",
    build: ({ guestName, couple, date, venue, link }) =>
      `Halo ${guestName},

Dengan penuh kebahagiaan, kami ingin berbagi kabar baik — kami akan menikah!

${couple}
${date}
${venue}

Kami sangat berharap ${guestName} bisa hadir dan turut mendoakan kami. Undangan lengkapnya ada di sini:
${link}

Sampai jumpa di hari bahagia kami ❤️
${couple}`,
  },
  {
    id: "islami",
    name: "Islami",
    description: "Sapaan islami yang khidmat dan penuh doa.",
    build: ({ guestName, couple, date, venue, link }) =>
      `Assalamu'alaikum warahmatullahi wabarakatuh,

${guestName},

Dengan memohon rahmat dan rida Allah ﷻ, kami mengundang Bapak/Ibu/Saudara/i untuk menghadiri pernikahan kami:

${couple}
${date}
${venue}

Undangan selengkapnya dapat dibuka di:
${link}

Kehadiran dan doa restu Bapak/Ibu/Saudara/i merupakan kebahagiaan bagi kami. Semoga Allah ﷻ senantiasa melimpahkan keberkahan kepada kita semua.

Wassalamu'alaikum warahmatullahi wabarakatuh,
${couple}`,
  },
  {
    id: "kasual",
    name: "Kasual",
    description: "Singkat, modern, dan langsung ke inti.",
    build: ({ guestName, couple, date, venue, link }) =>
      `Hai ${guestName}! 👋

Kami menikah — ${couple}, ${date} di ${venue}.

Undangan & RSVP: ${link}

Ditunggu kehadirannya ya!`,
  },
];

export const CUSTOM_MESSAGE_FIELDS = [
  { token: "{nama_tamu}", label: "Nama tamu", key: "guestName" },
  { token: "{mempelai}", label: "Nama mempelai", key: "couple" },
  { token: "{tanggal}", label: "Tanggal", key: "date" },
  { token: "{lokasi}", label: "Lokasi", key: "venue" },
  { token: "{tautan}", label: "Tautan undangan", key: "link" },
] as const;

export const DEFAULT_CUSTOM_MESSAGE = `Halo {nama_tamu},

Kami mengundangmu untuk merayakan pernikahan {mempelai}.

{tanggal}
{lokasi}

Detail undangan dan konfirmasi kehadiran:
{tautan}

Terima kasih atas doa dan kehadiranmu.`;

/** Replace only known tokens in a single pass, preserving the user's language and line breaks. */
export function buildCustomMessage(text: string, context: MessageContext): string {
  const result = text.replace(/\{(nama_tamu|mempelai|tanggal|lokasi|tautan)\}/g, token => {
    const field = CUSTOM_MESSAGE_FIELDS.find(field => field.token === token)!;
    return context[field.key];
  }).trim();
  if (!result) return "";
  // Every guest still receives their personal link when the author omits its token.
  return text.includes("{tautan}") ? result : `${result}\n\n${context.link}`;
}

export function buildMessageContext(
  invitation: Invitation,
  guestName: string,
  link: string,
): MessageContext {
  const couple =
    invitation.groom_name && invitation.bride_name
      ? `${invitation.groom_name} & ${invitation.bride_name}`
      : invitation.title;
  return {
    guestName,
    couple,
    date: invitation.wedding_date ? formatDate(invitation.wedding_date) : "(tanggal menyusul)",
    venue: invitation.venue || "(lokasi menyusul)",
    link,
  };
}

export function whatsappHref(phone: string | null | undefined, message: string): string {
  const digits = (phone ?? "").replace(/\D/g, "");
  const normalized = digits.startsWith("0") ? `62${digits.slice(1)}` : digits;
  const text = encodeURIComponent(message);
  return normalized ? `https://wa.me/${normalized}?text=${text}` : `https://wa.me/?text=${text}`;
}

export function guestsToCsv(rows: (Guest & { rsvpPax?: number; rsvpAt?: string | null })[]): string {
  const header = ["Nama Tamu", "Telepon", "Grup", "RSVP", "Pax", "Catatan", "Tanggal RSVP"];
  const label: Record<string, string> = {
    pending: "Belum Konfirmasi",
    hadir: "Hadir",
    tidak_hadir: "Tidak Hadir",
  };
  const body = rows.map((g) =>
    [
      g.name,
      g.phone ?? "",
      g.group_name,
      label[g.rsvp_status] ?? g.rsvp_status,
      String(g.rsvpPax ?? g.pax),
      g.notes ?? "",
      g.rsvpAt ? new Date(g.rsvpAt).toLocaleString("id-ID") : "",
    ]
      .map((cell) => `"${String(cell).replace(/"/g, '""')}"`)
      .join(","),
  );
  return [header.join(","), ...body].join("\n");
}

export function downloadCsv(filename: string, csv: string) {
  const blob = new Blob(["\ufeff" + csv], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

/** Parse a pasted/imported CSV of guests. Accepts "name,phone,group,pax,notes". */
export function parseGuestCsv(text: string) {
  const lines = text
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean);
  if (!lines.length) return [];
  const first = lines[0].toLowerCase();
  const rows = /nama|name/.test(first) && /telepon|phone|hp/.test(first) ? lines.slice(1) : lines;
  return rows
    .map((line) => {
      const cells = line
        .split(/[;,\t]/)
        .map((c) => c.trim().replace(/^"|"$/g, ""));
      const [name, phone, group, pax, notes] = cells;
      if (!name) return null;
      return {
        name,
        phone: phone || null,
        group_name: group || "Tamu",
        pax: Number(pax) > 0 ? Number(pax) : 1,
        notes: notes || null,
      };
    })
    .filter(Boolean) as { name: string; phone: string | null; group_name: string; pax: number; notes: string | null }[];
}
