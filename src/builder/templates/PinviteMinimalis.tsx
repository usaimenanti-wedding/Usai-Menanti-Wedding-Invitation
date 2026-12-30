import { displayTemplateBrand } from "@/lib/kb/catalogMetadata";
import { useCallback, useEffect, useId, useMemo, useRef, useState } from "react";
import type { ReactNode, RefObject } from "react";
import { motion, AnimatePresence, MotionConfig, useReducedMotion } from "framer-motion";
import {
  Copy, MapPin, Calendar, Pause, Play, Heart, AtSign, ChevronLeft, ChevronRight,
  X, Camera, Gift, BookHeart, ArrowUpRight, Check, Radio, Menu,
} from "lucide-react";
import {
  usePublicActions,
  usePreviewView,
  usePreviewViewChange,
} from "@/components/public/PreviewView";
import { GuestName } from "@/components/public/GuestName";

/* ────────────────────────────────────────────────────────────────
   PINVITE MINIMALIS — undangan pernikahan editorial hitam-putih.
   Kontrak data lama tetap kompatibel (semua field baru opsional).

   Prinsip tata letak (agar tidak ada yang terpotong):
   • Sampul bisa di-scroll bila layar pendek (min-h-full, bukan h-full).
   • Mode editor/preview memakai kolom scroll sendiri (seperti Cinematic).
   • Teks besar memakai clamp() + overflow-wrap, grid anak memakai min-w-0.
   ──────────────────────────────────────────────────────────────── */

export type MinimalisWish = { name: string; time: string; text: string };
export type MinimalisRsvpSubmission = {
  requestId: string;
  name: string;
  text: string;
  attendance: "Hadir" | "Tidak Hadir" | "Masih Ragu";
  guests: number;
};
/** Resolve hanya setelah data tersimpan permanen di server. Jangan taruh service-role key di browser. */
export interface MinimalisInvitationBackend {
  submit: (entry: MinimalisRsvpSubmission) => Promise<void>;
  listWishes: () => Promise<MinimalisWish[]>;
  subscribe?: (refresh: () => void) => () => void;
}

type EventInfo = { date: string; time: string; venue: string; address: string; mapsUrl: string };
type Story = { chapter?: string; title: string; text: string };
type Account = { bank: string; logo?: string; number: string; name: string };
type RegistryItem = { image: string; title: string; price: string };

export interface PinviteMinimalisProps {
  // Field bawaan template Minimalis lama — dipertahankan agar editor tetap kompatibel.
  bride: string;
  groom: string;
  brideFull: string;
  groomFull: string;
  dateLong: string;
  quote?: string;
  akad: EventInfo;
  resepsi: EventInfo;

  // Field tambahan (semua opsional untuk data lama).
  guestName?: string;
  coverImage?: string;
  coverVideo?: string;
  groomParents?: string;
  brideParents?: string;
  groomIg?: string;
  brideIg?: string;
  groomPhoto?: string;
  bridePhoto?: string;
  dateShort?: string;
  year?: string;
  targetDate?: string;
  ayat?: string;
  ayatRef?: string;
  quoteImage?: string;
  stories?: Story[];
  saveTheDateQuote?: string;
  calendarUrl?: string;
  dresscodeColors?: string[];
  photoboothUrl?: string;
  liveStream?: { date: string; time: string; url: string };
  gallery?: string[];
  galleryQuote?: string;
  galleryVideoUrl?: string;
  wishes?: MinimalisWish[];
  accounts?: Account[];
  giftAddress?: string;
  giftName?: string;
  giftWhatsApp?: string;
  giftRegistry?: RegistryItem[];
  musicSrc?: string;
  musicTitle?: string;
  brand?: string;
}

type PinviteMinimalisResolvedProps = PinviteMinimalisProps & {
  guestName: string;
  coverImage: string;
  groomParents: string;
  brideParents: string;
  groomPhoto: string;
  bridePhoto: string;
  dateShort: string;
  year: string;
  targetDate: string;
  ayat: string;
  stories: Story[];
  dresscodeColors: string[];
  gallery: string[];
  wishes: MinimalisWish[];
  accounts: Account[];
  giftRegistry: RegistryItem[];
};

export const defaultPinviteMinimalisProps: PinviteMinimalisResolvedProps = {
  guestName: "Tamu Undangan",
  coverImage: "/template-photos/minimalis/couple.jpg",
  groom: "Arga",
  bride: "Nadira",
  groomFull: "Arga Mahendra Pratama",
  brideFull: "Nadira Putri Prameswari",
  groomParents: "Putra pertama dari\nBapak Hendra Pratama\n& Ibu Ratna Wulandari",
  brideParents: "Putri pertama dari\nBapak Aditya Prameswara\n& Ibu Laras Kusumawati",
  groomIg: "",
  brideIg: "",
  groomPhoto: "/template-photos/minimalis/groom.jpg",
  bridePhoto: "/template-photos/minimalis/bride.jpg",
  dateLong: "14 Februari 2027",
  dateShort: "14/02",
  year: "2027",
  targetDate: "2027-02-14T08:00:00+07:00",
  ayat:
    "Dan di antara tanda-tanda kekuasaan-Nya ialah Dia menciptakan untukmu pasangan hidup dari jenismu sendiri supaya kamu mendapat ketenangan hati dan dijadikan-Nya kasih sayang di antara kamu.",
  ayatRef: "QS. Ar-Rum : 21",
  stories: [
    { chapter: "Chapter 01", title: "Awal Bertemu", text: "Semua berawal dari pertemuan sederhana yang perlahan menjadi cerita yang berarti." },
    { chapter: "Chapter 02", title: "Saling Mengenal", text: "Hari demi hari, kami belajar memahami mimpi, kebiasaan, dan cara saling melengkapi." },
    { chapter: "Chapter 03", title: "Menuju Hari Bahagia", text: "Dengan rasa syukur, kami bersiap melangkah ke babak baru dalam perjalanan hidup." },
  ],
  saveTheDateQuote: "Dengan memohon rahmat dan ridho-Nya, kami mengundang Anda untuk bersama merayakan hari bahagia kami.",
  akad: {
    date: "Minggu, 14 Februari 2027",
    time: "08.00 - 10.00 WIB",
    venue: "Masjid Agung",
    address: "Jl. Kebahagiaan No. 1, Kota Cinta",
    mapsUrl: "",
  },
  resepsi: {
    date: "Minggu, 14 Februari 2027",
    time: "11.00 - Selesai",
    venue: "Gedung Serbaguna",
    address: "Jl. Kebahagiaan No. 2, Kota Cinta",
    mapsUrl: "",
  },
  dresscodeColors: ["#111111", "#454545", "#a5a5a5", "#f4f4f0"],
  gallery: [
    "/template-photos/minimalis/couple.jpg",
    "/template-photos/minimalis/garden.jpg",
    "/template-photos/minimalis/bride.jpg",
    "/template-photos/minimalis/groom.jpg",
    "/template-photos/minimalis/facing.jpg",
  ],
  quote: "Two souls with but a single thought, two hearts that beat as one.",
  wishes: [
    { name: "Tio", time: "Baru saja", text: "Selamat menempuh hidup baru. Semoga selalu diberkahi." },
    { name: "Bagas & Partner", time: "Baru saja", text: "Semoga cinta dan kebaikan selalu tumbuh dalam keluarga kalian." },
  ],
  accounts: [
    { bank: "BCA", number: "5725708099", name: "Arga Mahendra Pratama" },
    { bank: "SeaBank", number: "5706709876", name: "Nadira Putri Prameswari" },
  ],
  giftName: "Nadira Putri Prameswari",
  giftAddress: "Alamat pengiriman hadiah dapat ditambahkan di sini.",
  giftRegistry: [
    { image: "https://images.unsplash.com/photo-1505693416388-ac5ce068fe85?w=600", title: "Home essentials", price: "Hadiah pilihan" },
    { image: "https://images.unsplash.com/photo-1556910103-1c02745aae4d?w=600", title: "Everyday living", price: "Hadiah pilihan" },
    { image: "https://images.unsplash.com/photo-1595428774223-ef52624120d2?w=600", title: "A little something", price: "Hadiah pilihan" },
  ],
  musicSrc: "",
  musicTitle: "Wedding soundtrack",
  brand: "Usai Menanti",
};

/* ── helpers ───────────────────────────────────────────────────── */

const pad = (n: number) => String(n).padStart(2, "0");

const defined = <T extends object>(o?: T): Partial<T> =>
  Object.fromEntries(Object.entries(o ?? {}).filter(([, v]) => v !== undefined && v !== null)) as Partial<T>;

/** Gabungkan data dengan default; nilai undefined/null tidak menimpa default (mencegah crash .map). */
function resolveProps(data?: Partial<PinviteMinimalisProps>): PinviteMinimalisResolvedProps {
  const d = defaultPinviteMinimalisProps;
  const legacyIds = ["photo-1519741497674-611481863552", "photo-1606800052052-a08af7148866", "photo-1511285560929-80b456fea0bc", "photo-1525258946800-98cfd641d0de", "photo-1519225421980-715cb0215aed", "photo-1606216794074-735e91aa2c92"];
  const legacy = (url: string | undefined, id: string) => !!url?.startsWith("https://images.unsplash.com/" + id);
  const demoPhotos = {
    coverImage: !data?.coverImage || legacy(data.coverImage, legacyIds[0]) ? d.coverImage : data.coverImage,
    groomPhoto: !data?.groomPhoto || legacy(data.groomPhoto, "photo-1507003211169-0a1dd7228f2d") ? d.groomPhoto : data.groomPhoto,
    bridePhoto: !data?.bridePhoto || legacy(data.bridePhoto, "photo-1494790108377-be9c29b29330") ? d.bridePhoto : data.bridePhoto,
    gallery: !data?.gallery || (data.gallery.length === 4 && data.gallery.every((url, i) => url === d.gallery[i])) || (data.gallery.length === legacyIds.length && data.gallery.every((url, i) => legacy(url, legacyIds[i]))) ? d.gallery : data.gallery,
  };
  return {
    ...d,
    ...defined(data),
    ...demoPhotos,
    akad: { ...d.akad, ...defined(data?.akad) },
    resepsi: { ...d.resepsi, ...defined(data?.resepsi) },
  } as PinviteMinimalisResolvedProps;
}

function mapsHref(e: EventInfo) {
  if (e.mapsUrl && e.mapsUrl !== "#") return e.mapsUrl;
  const query = `${e.venue} ${e.address}`.trim();
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(query)}`;
}

function igHandle(v?: string) {
  return (v || "")
    .trim()
    .replace(/^https?:\/\/(www\.)?instagram\.com\//i, "")
    .replace(/^@/, "")
    .replace(/\/+$/, "");
}

function buildCalendarUrl(p: PinviteMinimalisResolvedProps) {
  if (p.calendarUrl) return p.calendarUrl;
  const start = new Date(p.targetDate);
  if (Number.isNaN(start.getTime())) return "";
  const end = new Date(start.getTime() + 5 * 3600000);
  const stamp = (d: Date) => d.toISOString().replace(/[-:]/g, "").replace(/\.\d{3}Z$/, "Z");
  const q = new URLSearchParams({
    action: "TEMPLATE",
    text: `The Wedding of ${p.groom} & ${p.bride}`,
    location: [p.akad.venue, p.akad.address].filter(Boolean).join(", "),
    details: "Undangan pernikahan digital.",
  });
  return `https://calendar.google.com/calendar/render?${q.toString()}&dates=${stamp(start)}/${stamp(end)}`;
}

function useMinimalisCountdown(target: string) {
  const [now, setNow] = useState<number | null>(null);
  useEffect(() => {
    setNow(Date.now());
    const timer = window.setInterval(() => setNow(Date.now()), 1000);
    return () => window.clearInterval(timer);
  }, []);
  const stamp = new Date(target).getTime();
  const diff = now === null || !Number.isFinite(stamp) ? 0 : Math.max(0, stamp - now);
  return {
    d: Math.floor(diff / 86400000),
    h: Math.floor((diff % 86400000) / 3600000),
    m: Math.floor((diff % 3600000) / 60000),
    s: Math.floor((diff % 60000) / 1000),
  };
}

function useWishes(initial: MinimalisWish[], backend: MinimalisInvitationBackend | undefined, editing: boolean) {
  const live = !!backend && !editing;
  const [wishes, setWishes] = useState<MinimalisWish[]>(live ? [] : initial);
  const [loading, setLoading] = useState(live);
  const [error, setError] = useState("");
  const alive = useRef(true);

  const refresh = useCallback(async () => {
    if (!backend || editing) return;
    try {
      const list = await backend.listWishes();
      if (alive.current) { setWishes(list); setError(""); }
    } catch {
      if (alive.current) setError("Ucapan terbaru belum dapat dimuat.");
    } finally {
      if (alive.current) setLoading(false);
    }
  }, [backend, editing]);

  useEffect(() => { if (!live) setWishes(initial); }, [initial, live]);
  useEffect(() => {
    alive.current = true;
    if (!live) return () => { alive.current = false; };
    setLoading(true);
    void refresh();
    const off = backend?.subscribe?.(() => { void refresh(); });
    return () => { alive.current = false; off?.(); };
  }, [live, backend, refresh]);

  return { wishes, loading, error, refresh };
}

/* ── primitives ────────────────────────────────────────────────── */

function Reveal({ children, delay = 0, className = "" }: { children: ReactNode; delay?: number; className?: string }) {
  return (
    <motion.div
      className={className}
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.12 }}
      transition={{ duration: 0.75, delay, ease: [0.22, 1, 0.36, 1] }}
    >
      {children}
    </motion.div>
  );
}

function Eyebrow({ children, dark = false, className = "" }: { children: ReactNode; dark?: boolean; className?: string }) {
  return (
    <p className={`text-[10px] uppercase tracking-[0.42em] ${dark ? "text-white/55" : "text-black/50"} ${className}`}>
      {children}
    </p>
  );
}

function Section({
  id, children, dark = false, className = "", bg,
}: { id?: string; children: ReactNode; dark?: boolean; className?: string; bg?: ReactNode }) {
  return (
    <section
      id={id}
      tabIndex={id ? -1 : undefined}
      className={`relative scroll-mt-2 px-5 py-20 outline-none md:px-10 md:py-28 ${bg ? "overflow-hidden" : ""} ${
        dark ? "bg-[#111111] text-[#f4f4f0]" : "bg-[#f4f4f0] text-[#111111]"
      } ${className}`}
    >
      {bg}
      <div className="relative z-10 mx-auto w-full max-w-5xl">{children}</div>
    </section>
  );
}

const FIELD =
  "w-full rounded-none border-0 border-b border-black/30 bg-transparent px-0 py-3 text-base text-[#111] outline-none transition placeholder:text-black/35 focus:border-black disabled:opacity-50";
const LABEL = "block text-[10px] uppercase tracking-[0.3em] text-black/55";

/* ── cover ─────────────────────────────────────────────────────── */

function MinimalisCover({ p, onOpen, embedded }: { p: PinviteMinimalisResolvedProps; onOpen: () => void; embedded: boolean }) {
  return (
    <motion.div
      role="region"
      aria-label="Sampul undangan"
      initial={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: "-100%" }}
      transition={{ duration: 0.85, ease: [0.7, 0, 0.3, 1] }}
      className={`${embedded ? "absolute" : "fixed"} inset-0 z-[80] overflow-hidden bg-black text-white`}
    >
      <div className="absolute inset-0">
        {p.coverVideo ? (
          <video src={p.coverVideo} poster={p.coverImage} autoPlay muted loop playsInline className="h-full w-full object-cover object-top grayscale" />
        ) : p.coverImage ? (
          <img src={p.coverImage} alt="" fetchPriority="high" className="h-full w-full object-cover object-top grayscale" />
        ) : null}
        <div className="absolute inset-0 bg-gradient-to-b from-black/70 via-black/55 to-black/85" />
      </div>

      <div className="pointer-events-none absolute inset-3 border border-white/25 md:inset-6" aria-hidden="true" />

      {/* Lapisan scroll: bila layar pendek, isi sampul bisa digulir — tidak pernah terpotong. */}
      <div className="absolute inset-0 overflow-y-auto overscroll-contain">
        <div className="relative flex min-h-full flex-col items-center justify-between gap-10 px-8 pb-[max(3rem,env(safe-area-inset-bottom))] pt-[max(3rem,env(safe-area-inset-top))] text-center">
          <div className="flex items-center gap-4 text-[9px] uppercase tracking-[0.4em]">
            <span>Wedding Invitation</span>
            <span className="h-px w-8 bg-white/60" />
            <span>{p.year}</span>
          </div>

          <div className="w-full max-w-3xl">
            <p className="mb-6 text-[10px] uppercase tracking-[0.5em] text-white/70">The Wedding of</p>
            <h1 className="font-serif font-light leading-[0.95] tracking-[-0.04em] text-[clamp(2.75rem,13vw,6rem)] [overflow-wrap:anywhere]">
              <span className="block">{p.groom}</span>
              <span className="my-3 block text-[0.4em] italic tracking-normal text-white/70">&amp;</span>
              <span className="block">{p.bride}</span>
            </h1>
            <div className="mx-auto mt-8 h-px w-20 bg-white/70" />
            <p className="mt-5 text-xs uppercase tracking-[0.25em]">{p.dateLong}</p>
          </div>

          <div className="w-full max-w-sm space-y-4">
            <GuestName placeholder={p.guestName} />
            <p className="text-xs leading-6 text-white/75">
              Dengan penuh rasa syukur, kami mengundang Anda untuk menjadi bagian dari hari istimewa kami.
            </p>
            <button
              type="button"
              onClick={onOpen}
              className="inline-flex min-h-11 items-center gap-3 border border-white/70 px-7 py-3 text-[10px] uppercase tracking-[0.3em] transition hover:bg-white hover:text-black focus-visible:bg-white focus-visible:text-black"
            >
              <BookHeart size={14} /> Buka Undangan <ArrowUpRight size={14} />
            </button>
          </div>
        </div>
      </div>
    </motion.div>
  );
}

/* ── music, nav, toast ─────────────────────────────────────────── */

const NAV = [
  { id: "opening", label: "Pembuka" },
  { id: "mempelai", label: "Mempelai" },
  { id: "event", label: "Acara" },
  { id: "gallery", label: "Galeri" },
  { id: "rsvp", label: "RSVP" },
  { id: "gift", label: "Hadiah" },
];

function MinimalisNav({ root }: { root: RefObject<HTMLDivElement | null> }) {
  const [open, setOpen] = useState(false);
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") setOpen(false); };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);
  const go = (id: string) => {
    setOpen(false);
    const el = root.current?.querySelector<HTMLElement>(`#${id}`);
    if (el) { el.scrollIntoView({ behavior: "smooth", block: "start" }); el.focus({ preventScroll: true }); }
  };
  return (
    <>
      <button type="button" onClick={() => setOpen(true)} aria-label="Menu undangan" aria-expanded={open}
        className="fixed right-4 top-[max(1rem,env(safe-area-inset-top))] z-40 grid h-11 w-11 place-items-center rounded-full border border-white/30 bg-black text-white shadow-xl transition hover:bg-neutral-800 md:right-6 md:top-6">
        <Menu size={16} />
      </button>
      <AnimatePresence>
        {open && (
          <motion.div role="dialog" aria-modal="true" aria-label="Menu undangan"
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            className="fixed inset-0 z-[85] overflow-y-auto bg-black/95 text-white">
            <button type="button" autoFocus onClick={() => setOpen(false)} aria-label="Tutup menu"
              className="absolute right-4 top-[max(1rem,env(safe-area-inset-top))] grid h-11 w-11 place-items-center border border-white/30 md:right-6 md:top-6">
              <X size={18} />
            </button>
            <nav className="flex min-h-full flex-col items-center justify-center gap-2 px-6 py-20">
              <p className="mb-6 text-[9px] uppercase tracking-[0.5em] text-white/50">Menu</p>
              {NAV.map((n, i) => (
                <motion.button key={n.id} type="button" onClick={() => go(n.id)}
                  initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.04 * i }}
                  className="flex min-h-12 w-full max-w-xs items-baseline justify-between gap-6 border-b border-white/15 py-3 font-serif text-2xl font-light text-white/80 transition hover:text-white">
                  <span>{n.label}</span><span className="text-[10px] tracking-[0.3em] text-white/40">{pad(i + 1)}</span>
                </motion.button>
              ))}
            </nav>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}

function MinimalisMusic({ playing, onToggle, title, embedded }: { playing: boolean; onToggle: () => void; title?: string; embedded: boolean }) {
  return (
    <button
      type="button"
      onClick={onToggle}
      title={title}
      aria-label={playing ? "Jeda musik" : "Putar musik"}
      className={`${embedded ? "absolute" : "fixed"} bottom-5 right-4 z-40 grid h-11 w-11 place-items-center rounded-full border border-white/30 bg-black text-white shadow-xl transition hover:bg-neutral-800 md:bottom-6 md:right-6`}
    >
      {playing ? <Pause size={16} /> : <Play size={16} />}
    </button>
  );
}

/* ── content blocks ────────────────────────────────────────────── */

function CopyButton({ value, label }: { value: string; label: string }) {
  const [state, setState] = useState<"idle" | "done" | "error">("idle");
  const timer = useRef<number | undefined>(undefined);
  useEffect(() => () => window.clearTimeout(timer.current), []);
  const copy = async () => {
    try { await navigator.clipboard.writeText(value); setState("done"); }
    catch { setState("error"); }
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setState("idle"), 2400);
  };
  return (
    <>
      <button
        type="button"
        onClick={copy}
        className="mt-4 inline-flex min-h-10 items-center gap-2 border border-black px-4 py-2 text-[9px] uppercase tracking-[0.2em] transition hover:bg-black hover:text-white"
      >
        {state === "done" ? <Check size={13} /> : <Copy size={13} />}
        {state === "done" ? "Tersalin" : label}
      </button>
      <p role="status" className="mt-2 text-xs text-black/60">
        {state === "error" ? "Tidak dapat menyalin otomatis. Pilih dan salin teks di atas secara manual." : ""}
      </p>
    </>
  );
}

function CoupleCard({
  label, num, full, short, parents, photo, ig,
}: { label: string; num: string; full: string; short: string; parents: string; photo: string; ig?: string }) {
  const handle = igHandle(ig);
  return (
    <Reveal>
      <div className="mb-3 flex items-center justify-between text-[9px] uppercase tracking-[0.35em] text-white/50">
        <span>{label}</span><span>{num}</span>
      </div>
      <div className="aspect-[4/5] overflow-hidden bg-white/10">
        {photo ? (
          <img loading="lazy" decoding="async" src={photo} alt={full}
            className="h-full w-full object-cover object-top grayscale transition duration-700 hover:scale-[1.03] hover:grayscale-0" />
        ) : (
          <div className="grid h-full w-full place-items-center font-serif text-7xl text-white/30" aria-hidden="true">{short.slice(0, 1)}</div>
        )}
      </div>
      <h3 className="mt-6 font-serif text-3xl font-light leading-tight md:text-4xl [overflow-wrap:anywhere]">{full}</h3>
      <p className="mt-3 whitespace-pre-line text-xs leading-6 text-white/60 [overflow-wrap:anywhere]">{parents}</p>
      {handle && (
        <a href={`https://instagram.com/${encodeURIComponent(handle)}`} target="_blank" rel="noreferrer"
          className="mt-4 inline-flex min-h-10 items-center gap-2 text-[10px] uppercase tracking-[0.2em] text-white/80 underline-offset-4 hover:underline">
          <AtSign size={13} /> {handle}
        </a>
      )}
    </Reveal>
  );
}

function EventCard({ label, e }: { label: string; e: EventInfo }) {
  return (
    <Reveal className="h-full">
      <article className="h-full border border-white/25 p-6 md:p-8">
        <Eyebrow dark>{label}</Eyebrow>
        <h3 className="mt-5 font-serif text-3xl font-light leading-tight [overflow-wrap:anywhere]">{e.venue}</h3>
        <p className="mt-4 text-sm text-white/70">{e.date}</p>
        <p className="mt-1 font-serif text-2xl [overflow-wrap:anywhere]">{e.time}</p>
        <p className="mt-4 text-xs leading-6 text-white/55 [overflow-wrap:anywhere]">{e.address}</p>
        <a href={mapsHref(e)} target="_blank" rel="noreferrer"
          className="mt-6 inline-flex min-h-10 items-center gap-2 bg-white px-4 py-3 text-[9px] uppercase tracking-[0.25em] text-black transition hover:bg-white/85">
          <MapPin size={13} /> Buka Maps <ArrowUpRight size={13} />
        </a>
      </article>
    </Reveal>
  );
}

function RsvpForm({
  backend, editing, onSubmitted,
}: { backend?: MinimalisInvitationBackend; editing: boolean; onSubmitted: () => Promise<void> }) {
  const uid = useId();
  const [busy, setBusy] = useState(false);
  const [status, setStatus] = useState<{ ok: boolean; text: string } | null>(null);
  const [attendance, setAttendance] = useState<MinimalisRsvpSubmission["attendance"]>("Hadir");
  const requestId = useRef<string | null>(null);
  const inFlight = useRef(false);
  const enabled = !!backend && !editing;
  const note = editing
    ? "Pratinjau editor — pengiriman dinonaktifkan."
    : !backend
      ? "Konfirmasi online belum diaktifkan untuk undangan ini."
      : "Konfirmasi Anda disimpan oleh penyelenggara. Ucapan dapat tampil untuk tamu lain.";

  return (
    <form
      className="space-y-5 border border-black/20 p-5 md:p-7"
      onChange={() => { if (!inFlight.current) requestId.current = null; }}
      onSubmit={async (ev) => {
        ev.preventDefault();
        if (!backend || editing || inFlight.current) return;
        const form = ev.currentTarget;
        const values = new FormData(form);
        const name = String(values.get("name") || "").trim();
        const text = String(values.get("text") || "").trim();
        if (!name) { setStatus({ ok: false, text: "Nama wajib diisi." }); return; }
        requestId.current ??= globalThis.crypto?.randomUUID?.() ?? `${Date.now()}-${Math.random().toString(36).slice(2)}`;
        const entry: MinimalisRsvpSubmission = {
          requestId: requestId.current, name, text, attendance,
          guests: attendance === "Hadir" ? Number(values.get("guests") || 1) : 0,
        };
        inFlight.current = true; setBusy(true); setStatus(null);
        try {
          await backend.submit(entry);
          setStatus({ ok: true, text: "Konfirmasi berhasil tersimpan. Terima kasih!" });
          requestId.current = null; form.reset(); setAttendance("Hadir");
          void onSubmitted();
        } catch {
          setStatus({ ok: false, text: "Belum berhasil menyimpan. Silakan coba kirim kembali; isian Anda masih tersedia." });
        } finally { inFlight.current = false; setBusy(false); }
      }}
    >
      <p className="text-xs leading-6 text-black/55">{note}</p>
      <fieldset disabled={!enabled || busy} className="space-y-5">
        <div>
          <label htmlFor={`${uid}-name`} className={LABEL}>Nama lengkap *</label>
          <input id={`${uid}-name`} name="name" required maxLength={100} autoComplete="name" className={FIELD} />
        </div>
        <div>
          <label htmlFor={`${uid}-att`} className={LABEL}>Konfirmasi kehadiran</label>
          <select id={`${uid}-att`} name="attendance" value={attendance} className={FIELD}
            onChange={(e) => setAttendance(e.target.value as MinimalisRsvpSubmission["attendance"])}>
            {["Hadir", "Tidak Hadir", "Masih Ragu"].map((v) => <option key={v}>{v}</option>)}
          </select>
        </div>
        {attendance === "Hadir" && (
          <div>
            <label htmlFor={`${uid}-guests`} className={LABEL}>Jumlah tamu</label>
            <select id={`${uid}-guests`} name="guests" defaultValue="1" className={FIELD}>
              <option value="1">1 orang</option>
              <option value="2">2 orang</option>
            </select>
          </div>
        )}
        <div>
          <label htmlFor={`${uid}-text`} className={LABEL}>Ucapan &amp; doa (opsional, tampil untuk tamu lain)</label>
          <textarea id={`${uid}-text`} name="text" rows={3} maxLength={2000} className={`${FIELD} resize-y`} />
        </div>
        <button type="submit"
          className="inline-flex min-h-12 w-full items-center justify-center gap-2 bg-black px-5 py-4 text-[10px] uppercase tracking-[0.3em] text-white transition hover:bg-neutral-800 disabled:opacity-50">
          {busy ? "Menyimpan…" : "Kirim konfirmasi"} {!busy && <ArrowUpRight size={14} />}
        </button>
      </fieldset>
      <p role="status" className={`text-sm ${status?.ok ? "text-black" : "text-red-700"}`}>{status?.text ?? ""}</p>
    </form>
  );
}

function GiftConfirmation({ phone }: { phone: string }) {
  const uid = useId();
  const [name, setName] = useState("");
  const [gift, setGift] = useState("");
  if (!/^\d{8,15}$/.test(phone)) return null;
  const message = `Halo, saya ${name.trim()}. Ingin mengonfirmasi hadiah: ${gift.trim()}.`;
  return (
    <article className="space-y-4 border border-black/20 p-5">
      <div className="flex items-center gap-2 text-[10px] uppercase tracking-[0.3em]"><Gift size={14} /> Konfirmasi hadiah</div>
      <div>
        <label htmlFor={`${uid}-n`} className={LABEL}>Nama pengirim</label>
        <input id={`${uid}-n`} value={name} maxLength={100} onChange={(e) => setName(e.target.value)} className={FIELD} />
      </div>
      <div>
        <label htmlFor={`${uid}-g`} className={LABEL}>Keterangan hadiah</label>
        <input id={`${uid}-g`} value={gift} maxLength={300} onChange={(e) => setGift(e.target.value)} className={FIELD} />
      </div>
      <p className="text-xs leading-6 text-black/55">WhatsApp akan terbuka; periksa pesan sebelum mengirim ke penyelenggara.</p>
      {name.trim() && gift.trim() && (
        <a href={`https://wa.me/${phone}?text=${encodeURIComponent(message)}`} target="_blank" rel="noreferrer"
          className="inline-flex min-h-10 items-center gap-2 bg-black px-5 py-3 text-[9px] uppercase tracking-[0.25em] text-white">
          Konfirmasi via WhatsApp <ArrowUpRight size={13} />
        </a>
      )}
    </article>
  );
}

function Lightbox({ items, index, onChange }: { items: string[]; index: number | null; onChange: (i: number | null) => void }) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    if (index !== null && !dialog.open) dialog.showModal();
    if (index === null && dialog.open) dialog.close();
  }, [index]);
  const move = (delta: number) => {
    if (index !== null && items.length) onChange((index + delta + items.length) % items.length);
  };
  return (
    <dialog
      ref={ref}
      aria-label="Galeri foto"
      onClose={() => onChange(null)}
      onClick={(e) => { if (e.target === e.currentTarget) onChange(null); }}
      onKeyDown={(e) => { if (e.key === "ArrowRight") move(1); if (e.key === "ArrowLeft") move(-1); }}
      className="m-0 h-full max-h-none w-full max-w-none border-0 bg-black/95 p-4 text-white backdrop:bg-black open:flex open:flex-col open:items-center open:justify-center open:gap-4"
    >
      <button type="button" autoFocus onClick={() => onChange(null)} aria-label="Tutup galeri"
        className="absolute right-3 top-3 grid h-11 w-11 place-items-center text-white"><X size={22} /></button>
      {index !== null && items[index] && (
        <img src={items[index]} alt={`Foto pernikahan ${index + 1}`} className="max-h-[78dvh] max-w-full object-contain" />
      )}
      <div className="flex items-center gap-5 text-xs tracking-[0.2em]">
        <button type="button" onClick={() => move(-1)} aria-label="Foto sebelumnya" className="grid h-11 w-11 place-items-center"><ChevronLeft size={24} /></button>
        <span aria-live="polite">{index !== null ? index + 1 : 0} / {items.length}</span>
        <button type="button" onClick={() => move(1)} aria-label="Foto berikutnya" className="grid h-11 w-11 place-items-center"><ChevronRight size={24} /></button>
      </div>
    </dialog>
  );
}

/* ── main invitation content ───────────────────────────────────── */

function Content({
  p, embedded, editing, opened, backend,
}: { p: PinviteMinimalisResolvedProps; embedded: boolean; editing: boolean; opened: boolean; backend?: MinimalisInvitationBackend }) {
  const publicActions = usePublicActions();
  const cd = useMinimalisCountdown(p.targetDate);
  const calendarUrl = useMemo(() => buildCalendarUrl(p), [p]);
  const [lightbox, setLightbox] = useState<number | null>(null);
  const [shown, setShown] = useState(6);
  const { wishes, loading, error, refresh } = useWishes(p.wishes, backend, editing);
  const stories = p.stories;
  const reducedMotion = useReducedMotion();
  const heroPhotos = useMemo(() => [...new Set([p.coverImage, ...p.gallery.filter(src => src !== p.groomPhoto && src !== p.bridePhoto)].filter(Boolean))].slice(0, 6), [p.coverImage, p.gallery, p.groomPhoto, p.bridePhoto]);
  const [heroIndex, setHeroIndex] = useState(0);
  const openingRef = useRef<HTMLDivElement>(null);
  const currentHero = heroIndex % Math.max(1, heroPhotos.length);
  useEffect(() => {
    if (!opened || editing || reducedMotion || heroPhotos.length < 2) return;
    const timer = window.setInterval(() => {
      const rect = openingRef.current?.getBoundingClientRect();
      if (document.hidden || !rect || rect.bottom <= 0 || rect.top >= window.innerHeight) return;
      setHeroIndex(index => (index + 1) % heroPhotos.length);
    }, 6000);
    return () => window.clearInterval(timer);
  }, [opened, editing, reducedMotion, heroPhotos.length, currentHero]);



  return (
    <>
      {/* OPENING */}
      <Section
        id="opening"
        dark
        className={`flex items-center ${embedded ? "min-h-[32rem]" : "min-h-[100dvh]"}`}
        bg={
          <>
            <AnimatePresence initial={false}>
              {heroPhotos[currentHero] && <motion.img key={heroPhotos[currentHero]} src={heroPhotos[currentHero]} alt="" aria-hidden="true" data-hero-photo={currentHero + 1}
                initial={{ opacity: 0, scale: 1 }}
                animate={{ opacity: 1, scale: reducedMotion || editing ? 1 : 1.07 }}
                exit={{ opacity: 0 }}
                transition={{ opacity: { duration: reducedMotion ? 0 : 1.2, ease: "easeInOut" }, scale: { duration: 7.2, ease: "linear" } }}
                className="absolute inset-0 h-full w-full object-cover object-top grayscale" />}
            </AnimatePresence>
            <div className="absolute inset-0 bg-gradient-to-b from-[#111]/70 via-[#111]/65 to-[#111]/95" />
          </>
        }
      >
        <div ref={openingRef} key={opened ? "open" : "closed"} className="w-full">
          <div className="mb-10 flex items-center justify-between gap-4 border-b border-white/20 pb-3 text-[9px] uppercase tracking-[0.3em] text-white/60">
            <span>Wedding Edition / No. 01</span><span>{p.dateShort} — {p.year}</span>
          </div>
          <Reveal><Eyebrow dark>The wedding of</Eyebrow></Reveal>
          <Reveal delay={0.1}>
            <h2 className="mt-8 font-serif font-light leading-[0.95] tracking-[-0.05em] text-[clamp(3rem,12vw,7rem)] [overflow-wrap:anywhere]">
              {p.groom}
              <span className="block pl-[8%] italic text-white/60">&amp; {p.bride}</span>
            </h2>
          </Reveal>
          <Reveal delay={0.2}>
            <div className="mt-12 grid gap-8 border-t border-white/20 pt-6 md:grid-cols-2 [&>*]:min-w-0">
              <p className="max-w-md text-sm leading-7 text-white/75 [overflow-wrap:anywhere]">{p.ayat}</p>
              {p.ayatRef && (
                <p className="text-[10px] uppercase tracking-[0.3em] text-white/60 md:text-right">{p.ayatRef}</p>
              )}
            </div>
          </Reveal>

        </div>
      </Section>

      {/* QUOTE */}
      <Section>
        {p.quoteImage && (
          <img loading="lazy" decoding="async" src={p.quoteImage} alt="" className="mb-12 aspect-[16/9] w-full object-cover object-top grayscale" />
        )}
        <div className="grid gap-8 md:grid-cols-[1fr_1.3fr] md:items-end [&>*]:min-w-0">
          <Reveal>
            <Eyebrow>A note to remember / 01</Eyebrow>
            <h2 className="mt-6 font-serif text-5xl font-light leading-[0.95] tracking-[-0.04em] md:text-6xl">
              Two lives.<br /><i>One story.</i>
            </h2>
          </Reveal>
          <Reveal delay={0.15}>
            {p.quote && <p className="border-l border-black/30 pl-5 font-serif text-2xl leading-snug md:text-3xl [overflow-wrap:anywhere]">{p.quote}</p>}
            <p className="mt-5 max-w-md text-xs leading-6 text-black/60">
              Dengan penuh rasa syukur, kami memohon doa restu untuk memulai perjalanan baru bersama.
            </p>
          </Reveal>
        </div>
      </Section>

      {/* COUPLE */}
      <Section id="mempelai" dark>
        <div className="mb-12 flex items-end justify-between gap-4 border-b border-white/20 pb-5">
          <div>
            <Eyebrow dark>The people</Eyebrow>
            <h2 className="mt-4 font-serif text-4xl font-light tracking-[-0.04em] md:text-5xl">Meet the couple</h2>
          </div>
          <span className="shrink-0 text-xs text-white/50">01 — 02</span>
        </div>
        <div className="grid gap-12 md:grid-cols-2 [&>*]:min-w-0">
          <CoupleCard label="Groom" num="01" full={p.groomFull} short={p.groom} parents={p.groomParents} photo={p.groomPhoto} ig={p.groomIg} />
          <CoupleCard label="Bride" num="02" full={p.brideFull} short={p.bride} parents={p.brideParents} photo={p.bridePhoto} ig={p.brideIg} />
        </div>
      </Section>

      {/* STORY */}
      {!!stories.length && (
        <Section>
          <div className="grid gap-10 md:grid-cols-[0.7fr_1.3fr] [&>*]:min-w-0">
            <div>
              <Eyebrow>Our timeline</Eyebrow>
              <h2 className="mt-5 font-serif text-4xl font-light tracking-[-0.04em] md:text-5xl">How it<br /><i>happened.</i></h2>
            </div>
            <div className="border-t border-black/20">
              {stories.map((s, i) => (
                <Reveal key={`${s.title}-${i}`} delay={i * 0.06}>
                  <article className="grid gap-3 border-b border-black/20 py-7 md:grid-cols-[90px_1fr] [&>*]:min-w-0">
                    <span className="text-xs uppercase tracking-[0.2em] text-black/40">{s.chapter || pad(i + 1)}</span>
                    <div>
                      <h3 className="font-serif text-2xl [overflow-wrap:anywhere]">{s.title}</h3>
                      <p className="mt-3 max-w-xl text-sm leading-7 text-black/65 [overflow-wrap:anywhere]">{s.text}</p>
                    </div>
                  </article>
                </Reveal>
              ))}
            </div>
          </div>
        </Section>
      )}

      {/* EVENT */}
      <Section id="event" dark>
        <div className="grid gap-10 md:grid-cols-[0.7fr_1.3fr] [&>*]:min-w-0">
          <div>
            <Eyebrow dark>Save the date</Eyebrow>
            <h2 className="mt-5 font-serif text-4xl font-light tracking-[-0.04em] md:text-5xl">The day<br /><i>we begin.</i></h2>
            <p className="mt-5 text-sm text-white/60">{p.dateLong}</p>
            {p.saveTheDateQuote && <p className="mt-4 max-w-sm text-xs leading-6 text-white/55">{p.saveTheDateQuote}</p>}
          </div>
          <div>
            <div className="grid grid-cols-4 gap-2" role="timer" aria-label="Hitung mundur menuju acara">
              {[{ v: cd.d, l: "Days" }, { v: cd.h, l: "Hours" }, { v: cd.m, l: "Minutes" }, { v: cd.s, l: "Seconds" }].map((x) => (
                <div key={x.l} className="min-w-0 border border-white/25 px-1 py-5 text-center">
                  <div className="font-serif text-2xl tabular-nums sm:text-3xl md:text-4xl">{pad(x.v)}</div>
                  <div className="mt-2 text-[9px] uppercase tracking-[0.15em] text-white/50">{x.l}</div>
                </div>
              ))}
            </div>
            {calendarUrl && (
              <a href={calendarUrl} target="_blank" rel="noreferrer"
                className="mt-5 inline-flex min-h-10 items-center gap-2 border border-white/40 px-4 py-3 text-[9px] uppercase tracking-[0.25em] transition hover:bg-white hover:text-black">
                <Calendar size={13} /> Add to calendar
              </a>
            )}
          </div>
        </div>
        <div className="mt-16 grid gap-5 md:grid-cols-2 [&>*]:min-w-0">
          <EventCard label="Akad Nikah" e={p.akad} />
          <EventCard label="Resepsi" e={p.resepsi} />
        </div>
      </Section>

      {/* LIVE STREAM + PHOTOBOOTH (opsional) */}
      {(p.photoboothUrl || p.liveStream?.url) && (
        <Section>
          <div className="grid gap-5 md:grid-cols-2 [&>*]:min-w-0">
            {p.photoboothUrl && (
              <Reveal>
                <article className="h-full border border-black/20 p-6">
                  <Eyebrow>Virtual photobooth</Eyebrow>
                  <p className="mt-4 text-sm leading-6 text-black/65">Bagikan kebahagiaan Anda dengan berfoto menggunakan bingkai eksklusif acara ini.</p>
                  <a href={p.photoboothUrl} target="_blank" rel="noreferrer"
                    className="mt-5 inline-flex min-h-10 items-center gap-2 bg-black px-4 py-3 text-[9px] uppercase tracking-[0.25em] text-white">
                    <Camera size={13} /> Mulai berfoto
                  </a>
                </article>
              </Reveal>
            )}
            {p.liveStream?.url && (
              <Reveal>
                <article className="h-full border border-black/20 p-6">
                  <Eyebrow>Live streaming</Eyebrow>
                  <p className="mt-4 text-sm text-black/75">{p.liveStream.date}</p>
                  <p className="font-serif text-2xl">{p.liveStream.time}</p>
                  <p className="mt-3 text-sm leading-6 text-black/65">Prosesi pernikahan akan kami tayangkan secara virtual.</p>
                  <a href={p.liveStream.url} target="_blank" rel="noreferrer"
                    className="mt-5 inline-flex min-h-10 items-center gap-2 bg-black px-4 py-3 text-[9px] uppercase tracking-[0.25em] text-white">
                    <Radio size={13} /> Tonton live
                  </a>
                </article>
              </Reveal>
            )}
          </div>
        </Section>
      )}

      {/* DRESS CODE */}
      {!!p.dresscodeColors.length && (
        <Section>
          <div className="grid gap-8 md:grid-cols-2 md:items-center [&>*]:min-w-0">
            <div>
              <Eyebrow>Dress code</Eyebrow>
              <h2 className="mt-5 font-serif text-4xl font-light md:text-5xl">Monochrome<br /><i>is timeless.</i></h2>
              <p className="mt-4 max-w-sm text-sm leading-6 text-black/60">
                Kami mengundang para tamu untuk memilih nuansa netral yang sederhana dan elegan.
              </p>
            </div>
            <div className="grid grid-cols-[repeat(auto-fit,minmax(4rem,1fr))] gap-3">
              {p.dresscodeColors.map((color, i) => (
                <div key={`${color}-${i}`}>
                  <div role="img" aria-label={`Warna ${color}`} className="aspect-square border border-black/10" style={{ backgroundColor: color }} />
                  <p className="mt-2 break-all text-[9px] uppercase tracking-wider text-black/50">{color}</p>
                </div>
              ))}
            </div>
          </div>
        </Section>
      )}

      {/* GALLERY */}
      <Section id="gallery" dark>
        <div className="mb-10 grid gap-4 md:grid-cols-2 md:items-end [&>*]:min-w-0">
          <div>
            <Eyebrow dark>Selected frames / {pad(p.gallery.length)}</Eyebrow>
            <h2 className="mt-5 font-serif text-5xl font-light tracking-[-0.04em] md:text-6xl">The gallery.</h2>
          </div>
          {(p.galleryQuote || p.quote) && (
            <p className="max-w-sm text-sm leading-6 text-white/60 md:justify-self-end">{p.galleryQuote || p.quote}</p>
          )}
        </div>
        {p.galleryVideoUrl && (
          <video controls preload="none" playsInline aria-label="Video pernikahan" src={p.galleryVideoUrl} className="mb-3 aspect-video w-full bg-black object-contain" />
        )}
        <div className="grid grid-cols-2 gap-3 md:grid-cols-3">
          {p.gallery.map((src, i) => (
            <Reveal key={`${src}-${i}`} delay={(i % 3) * 0.05}>
              <button type="button" onClick={() => setLightbox(i)} aria-label={`Buka foto ${i + 1}`}
                className="group relative block aspect-[4/5] w-full overflow-hidden bg-white/10">
                <img loading="lazy" decoding="async" src={src} alt={`Foto pasangan ${i + 1}`}
                  className="h-full w-full object-cover object-top grayscale transition duration-700 group-hover:scale-105 group-hover:grayscale-0" />
                <span className="absolute bottom-3 left-3 text-[9px] tracking-[0.3em] text-white drop-shadow">FRAME {pad(i + 1)}</span>
              </button>
            </Reveal>
          ))}
        </div>
        <Lightbox items={p.gallery} index={lightbox} onChange={setLightbox} />
      </Section>

      {/* RSVP */}
      <Section id="rsvp">
        {publicActions ? (
          <div className="text-center">
            <Eyebrow>RSVP</Eyebrow>
            <h2 className="mt-5 font-serif text-4xl font-light md:text-5xl">Will you <i>join us?</i></h2>
            <a href="#guest-actions"
              className="mt-8 inline-flex min-h-11 items-center gap-2 border border-black px-6 py-3 text-[10px] uppercase tracking-[0.3em] transition hover:bg-black hover:text-white">
              Konfirmasi kehadiran &amp; ucapan <ArrowUpRight size={14} />
            </a>
          </div>
        ) : (
          <div className="grid gap-8 md:grid-cols-[0.8fr_1.2fr] [&>*]:min-w-0">
            <div>
              <Eyebrow>RSVP</Eyebrow>
              <h2 className="mt-5 font-serif text-4xl font-light md:text-5xl">Will you<br /><i>join us?</i></h2>
              <p className="mt-4 text-sm leading-6 text-black/60">Mohon konfirmasi kehadiran Anda melalui formulir berikut.</p>
            </div>
            <RsvpForm backend={backend} editing={editing} onSubmitted={refresh} />
          </div>
        )}
      </Section>

      {/* WISHES */}
      {!publicActions && <Section dark>
        <div className="mx-auto max-w-2xl text-center">
          <Eyebrow dark>Best wishes</Eyebrow>
          <h2 className="mt-5 font-serif text-4xl font-light md:text-5xl">Words to keep.</h2>
          <p className="mx-auto mt-4 max-w-md text-sm leading-6 text-white/60">Terima kasih atas doa dan harapan baik untuk perjalanan kami.</p>
        </div>
        <div className="mx-auto mt-10 max-w-2xl space-y-3">
          {error && (
            <div role="status" className="flex flex-wrap items-center justify-between gap-3 border border-white/20 p-4 text-xs text-white/70">
              <span>{error}</span>
              <button type="button" onClick={() => void refresh()} className="underline underline-offset-4">Muat ulang</button>
            </div>
          )}
          {loading && <p role="status" className="text-center text-xs text-white/50">Memuat ucapan…</p>}
          {!loading && !wishes.length && <p className="text-center text-sm text-white/50">Belum ada ucapan. Jadilah yang pertama.</p>}
          {wishes.slice(0, shown).map((w, i) => (
            <article key={`${w.name}-${i}`} className="border border-white/20 p-5">
              <div className="flex items-baseline justify-between gap-4">
                <h3 className="min-w-0 font-serif text-xl [overflow-wrap:anywhere]">{w.name}</h3>
                <span className="shrink-0 text-[10px] text-white/40">{w.time}</span>
              </div>
              <p className="mt-3 whitespace-pre-wrap text-sm leading-6 text-white/70 [overflow-wrap:anywhere]">{w.text}</p>
            </article>
          ))}
          {wishes.length > shown && (
            <div className="pt-2 text-center">
              <button type="button" onClick={() => setShown((n) => n + 6)}
                className="min-h-10 border border-white/40 px-5 py-2 text-[9px] uppercase tracking-[0.25em] transition hover:bg-white hover:text-black">
                Lihat lebih banyak
              </button>
            </div>
          )}
        </div>
      </Section>}

      {/* GIFT */}
      <Section id="gift">
        <div className="grid gap-8 md:grid-cols-[0.8fr_1.2fr] [&>*]:min-w-0">
          <div>
            <Eyebrow>A kind gesture</Eyebrow>
            <h2 className="mt-5 font-serif text-4xl font-light md:text-5xl">Wedding<br /><i>gift.</i></h2>
            <p className="mt-4 text-sm leading-6 text-black/60">
              Doa restu Anda adalah hadiah terindah. Jika ingin berbagi tanda kasih, informasi berikut tersedia.
            </p>
          </div>
          <div className="space-y-3">
            {p.accounts.map((a, i) => (
              <Reveal key={`${a.bank}-${a.number}-${i}`}>
                <article className="border border-black/20 p-5">
                  <div className="flex items-center justify-between gap-3">
                    <span className="text-[10px] uppercase tracking-[0.3em]">{a.bank}</span>
                    {a.logo && <img loading="lazy" src={a.logo} alt="" className="h-6 w-auto max-w-[5rem] object-contain" />}
                  </div>
                  <div className="mt-5 break-all font-serif text-2xl tracking-wider">{a.number}</div>
                  <div className="mt-1 text-xs text-black/55 [overflow-wrap:anywhere]">a.n. {a.name}</div>
                  <CopyButton value={a.number} label="Salin nomor rekening" />
                </article>
              </Reveal>
            ))}
            {p.giftAddress && (
              <Reveal>
                <article className="border border-black/20 p-5">
                  <div className="flex items-center gap-2 text-[10px] uppercase tracking-[0.3em]"><Gift size={14} /> Kirim hadiah</div>
                  {p.giftName && <p className="mt-3 text-sm">{p.giftName}</p>}
                  <p className="mt-2 whitespace-pre-line text-xs leading-6 text-black/60 [overflow-wrap:anywhere]">{p.giftAddress}</p>
                  <CopyButton value={p.giftAddress} label="Salin alamat" />
                </article>
              </Reveal>
            )}
            {p.giftWhatsApp && <GiftConfirmation phone={p.giftWhatsApp} />}
          </div>
        </div>

        {!!p.giftRegistry.length && (
          <div className="mt-14 border-t border-black/20 pt-8">
            <h3 className="font-serif text-3xl">Gift edit</h3>
            <div className="mt-5 grid grid-cols-2 gap-4 sm:grid-cols-3">
              {p.giftRegistry.map((item, i) => (
                <article key={`${item.title}-${i}`} className="min-w-0 border border-black/15">
                  <div className="aspect-[4/3] overflow-hidden bg-black/5">
                    <img loading="lazy" decoding="async" src={item.image} alt={item.title} className="h-full w-full object-cover object-top grayscale" />
                  </div>
                  <div className="p-4">
                    <h4 className="font-serif text-lg leading-snug [overflow-wrap:anywhere] md:text-xl">{item.title}</h4>
                    <p className="mt-1 text-xs text-black/50">{item.price}</p>
                  </div>
                </article>
              ))}
            </div>
          </div>
        )}
      </Section>

      {/* FOOTER */}
      <footer className="bg-[#111] px-5 pb-24 pt-16 text-center text-white md:pb-28">
        <Reveal>
          <Heart size={18} className="mx-auto text-white/60" aria-hidden="true" />
          <p className="mt-6 text-[9px] uppercase tracking-[0.5em] text-white/50">Thank you for your attendance</p>
          <p className="mx-auto mt-5 max-w-md text-xs leading-6 text-white/60">
            Merupakan kebahagiaan dan kehormatan bagi kami apabila Bapak/Ibu/Saudara/i berkenan hadir dan memberikan doa restu.
          </p>
          <p className="mt-7 font-serif text-4xl font-light tracking-[-0.03em] [overflow-wrap:anywhere]">
            {p.groom} <i>&amp;</i> {p.bride}
          </p>
          <p className="mt-4 text-[10px] uppercase tracking-[0.25em] text-white/50">{p.dateLong}</p>
          <div className="mx-auto my-7 h-px w-12 bg-white/40" />
          <p className="text-[9px] uppercase tracking-[0.4em] text-white/35">{displayTemplateBrand(p.brand)}</p>
        </Reveal>
      </footer>
    </>
  );
}

/* ── root ──────────────────────────────────────────────────────── */

export function PinviteMinimalis({
  data, editing = false, backend,
}: { data?: Partial<PinviteMinimalisProps>; editing?: boolean; backend?: MinimalisInvitationBackend }) {
  const p = useMemo(() => resolveProps(data), [data]);
  const previewView = usePreviewView();
  const changePreviewView = usePreviewViewChange();
  const embedded = editing || !!previewView;

  const [localOpened, setLocalOpened] = useState(editing);
  const opened = previewView ? previewView === "content" : localOpened;
  const setOpened = (next: boolean) => {
    if (previewView && changePreviewView) changePreviewView(next ? "content" : "cover");
    else setLocalOpened(next);
  };

  const [playing, setPlaying] = useState(false);
  const [musicError, setMusicError] = useState("");
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const scrollerRef = useRef<HTMLDivElement>(null);

  // Halaman publik dikunci selama sampul tampil; mode embed memakai kolom scroll sendiri.
  useEffect(() => {
    if (embedded || opened) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => { document.body.style.overflow = prev; };
  }, [embedded, opened]);

  // Isi undangan tidak bisa difokus/dibaca screen reader selama sampul masih menutup.
  useEffect(() => {
    const el = scrollerRef.current as (HTMLDivElement & { inert?: boolean }) | null;
    if (el) el.inert = !opened;
    if (opened && !embedded) scrollerRef.current?.focus({ preventScroll: true });
  }, [opened, embedded]);

  useEffect(() => {
    if ((!opened || embedded) && audioRef.current) audioRef.current.pause();
  }, [opened, embedded]);

  // Play dipanggil sinkron dari klik agar tidak diblokir autoplay policy browser.
  const handleOpen = () => {
    setOpened(true);
    if (!embedded) window.scrollTo({ top: 0 });
    const el = audioRef.current;
    if (el && !embedded) {
      el.muted = false;
      el.currentTime = 0;
      el.play()
        .then(() => { setPlaying(true); setMusicError(""); })
        .catch(() => setMusicError("Musik belum dapat diputar. Coba tombol putar musik."));
    }
  };

  const toggleMusic = () => {
    const el = audioRef.current;
    if (!el) return;
    if (el.paused) {
      el.play()
        .then(() => { setPlaying(true); setMusicError(""); })
        .catch(() => setMusicError("Musik tidak dapat diputar. Silakan coba lagi."));
    } else {
      el.pause();
      setPlaying(false);
    }
  };

  const rootStyle = {
    fontFamily: "var(--font-sans)",
    ...(previewView ? { height: "100dvh", position: "relative" as const, overflow: "hidden" as const } : {}),
  };

  return (
    <MotionConfig reducedMotion="user">
      <div
        style={rootStyle}
        className={`invitation-theme relative w-full bg-[#f4f4f0] font-sans text-[#111] ${
          embedded ? `flex flex-col overflow-hidden ${previewView ? "" : "h-full min-h-[34rem]"}` : "min-h-[100dvh]"
        }`}
      >
        {editing && !previewView && (
          <div className="relative z-[90] flex shrink-0 items-center gap-1 border-b border-black/10 bg-white/95 px-2 py-1 text-[10px] uppercase tracking-widest">
            <button type="button" onPointerDown={(e) => e.stopPropagation()} onClick={() => setOpened(false)}
              className={`px-3 py-1 ${!opened ? "bg-black text-white" : ""}`}>Cover</button>
            <button type="button" onPointerDown={(e) => e.stopPropagation()} onClick={() => setOpened(true)}
              className={`px-3 py-1 ${opened ? "bg-black text-white" : ""}`}>Isi Undangan</button>
          </div>
        )}

        {p.musicSrc && (
          <audio
            key={p.musicSrc}
            ref={audioRef}
            src={p.musicSrc}
            loop
            preload="none"
            onPlay={() => setPlaying(true)}
            onPause={() => setPlaying(false)}
            onError={() => { setMusicError("Musik tidak tersedia saat ini."); setPlaying(false); }}
          />
        )}

        <div
          ref={scrollerRef}
          tabIndex={-1}
          role={embedded ? undefined : "main"}
          aria-label="Isi undangan"
          className={embedded ? "relative min-h-0 flex-1 overflow-y-auto overscroll-contain outline-none" : "relative outline-none"}
        >
          {(opened || !embedded) && (
            <Content p={p} embedded={embedded} editing={editing} opened={opened} backend={backend} />
          )}
        </div>

        {opened && (
          <>
            {!embedded && <MinimalisNav root={scrollerRef} />}
            {p.musicSrc && !embedded && (
              <MinimalisMusic playing={playing} onToggle={toggleMusic} title={p.musicTitle} embedded={embedded} />
            )}
            {musicError && (
              <p role="status" className={`${embedded ? "absolute" : "fixed"} inset-x-4 top-4 z-50 mx-auto max-w-sm bg-black/90 px-4 py-3 text-center text-xs text-white`}>
                {musicError}
              </p>
            )}
          </>
        )}

        <AnimatePresence>
          {!opened && <MinimalisCover p={p} onOpen={handleOpen} embedded={embedded} />}
        </AnimatePresence>
      </div>
    </MotionConfig>
  );
}
