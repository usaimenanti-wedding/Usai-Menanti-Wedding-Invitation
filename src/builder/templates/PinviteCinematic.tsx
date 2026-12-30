import { displayTemplateBrand } from "@/lib/kb/catalogMetadata";
import { useCallback, useContext, useEffect, useId, useMemo, useRef, useState } from "react";
import type { ReactNode, RefObject } from "react";
import {
  motion,
  AnimatePresence,
  MotionConfig,
  useScroll,
  useSpring,
  useTransform,
  useReducedMotion,
} from "framer-motion";
import {
  Copy,
  MapPin,
  Calendar,
  Pause,
  Play,
  Heart,
  AtSign,
  ChevronLeft,
  ChevronRight,
  ChevronDown,
  X,
  Gift,
  ArrowUpRight,
  Check,
  Film,
  BookHeart,
  Users,
  Camera,
  MessageCircle,
} from "lucide-react";
import {
  usePublicActions,
  usePreviewView,
  usePreviewViewChange,
  PublicGuestActionsContext,
} from "@/components/public/PreviewView";
import { GuestName } from "@/components/public/GuestName";
import { useBotanicalScroll as useCinematicScroll } from "./BotanicalScroll";
import "./PinviteCinematic.css";

/* ────────────────────────────────────────────────────────────────
   CINEMATIC WEDDING — "The Cinematic Love Story".
   Hitam #0B0B0B · ivory #F5F0E8 · champagne gold #C6A56B.
   Kontrak data & backend RSVP sama dengan template Minimalis
   (semua field baru opsional), jadi bisa didaftarkan dengan pola yang sama.
   ──────────────────────────────────────────────────────────────── */

export type CinematicWish = { name: string; time: string; text: string };
export type CinematicRsvpSubmission = {
  requestId: string;
  name: string;
  text: string;
  attendance: "Hadir" | "Tidak Hadir" | "Masih Ragu";
  guests: number;
};
/** Resolve hanya setelah data tersimpan permanen di server. Jangan taruh service-role key di browser. */
export interface CinematicInvitationBackend {
  submit: (entry: CinematicRsvpSubmission) => Promise<void>;
  listWishes: () => Promise<CinematicWish[]>;
  subscribe?: (refresh: () => void) => () => void;
}

type EventInfo = { date: string; time: string; venue: string; address: string; mapsUrl: string };
type Story = { chapter?: string; date?: string; title: string; text: string; image?: string };
type Account = { bank: string; logo?: string; number: string; name: string };
type RegistryItem = { image: string; title: string; price: string };

export interface PinviteCinematicProps {
  // Field bawaan template Cinematic lama — dipertahankan agar editor tetap kompatibel.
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
  coverPortraitImage?: string;
  heroImage?: string;
  heroPortraitImage?: string;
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
  wishes?: CinematicWish[];
  accounts?: Account[];
  giftAddress?: string;
  giftName?: string;
  giftWhatsApp?: string;
  giftRegistry?: RegistryItem[];
  musicSrc?: string;
  musicTitle?: string;
  brand?: string;
}

type PinviteCinematicResolvedProps = PinviteCinematicProps & {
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
  wishes: CinematicWish[];
  accounts: Account[];
  giftRegistry: RegistryItem[];
};

export const defaultPinviteCinematicProps: PinviteCinematicResolvedProps = {
  guestName: "Tamu Undangan",
  coverImage: "/template-media/cinematic-indonesia/walk-wide-v1.jpg",
  coverPortraitImage: "/template-media/cinematic-indonesia/couple-portrait-v1.jpg",
  heroImage: "/template-media/cinematic-indonesia/walk-wide-v1.jpg",
  heroPortraitImage: "/template-media/cinematic-indonesia/couple-portrait-v1.jpg",
  groom: "Tirta",
  bride: "Kinanti",
  groomFull: "Tirta Naratama",
  brideFull: "Kinanti Puspaningrum",
  groomParents: "Putra pertama dari\nBapak Prabawa Natawijaya\n& Ibu Inten Kusumadewi",
  brideParents: "Putri kedua dari\nBapak Bagaskara Prawiradana\n& Ibu Paramitha Suryaningsih",
  groomIg: "",
  brideIg: "",
  groomPhoto: "/template-media/cinematic-indonesia/groom-portrait-v1.jpg",
  bridePhoto: "/template-media/cinematic-indonesia/bride-portrait-v1.jpg",
  dateLong: "12 Desember 2026",
  dateShort: "12.12",
  year: "2026",
  targetDate: "2026-12-12T08:00:00+07:00",
  ayat: "Dan di antara tanda-tanda kekuasaan-Nya ialah Dia menciptakan untukmu pasangan hidup dari jenismu sendiri supaya kamu mendapat ketenangan hati dan dijadikan-Nya kasih sayang di antara kamu.",
  ayatRef: "QS. Ar-Rum : 21",
  stories: [
    {
      chapter: "Chapter 01",
      title: "Awal Bertemu",
      text: "Semua berawal dari pertemuan sederhana yang perlahan menjadi cerita yang berarti.",
    },
    {
      chapter: "Chapter 02",
      title: "Saling Mengenal",
      text: "Hari demi hari, kami belajar memahami mimpi, kebiasaan, dan cara saling melengkapi.",
    },
    {
      chapter: "Chapter 03",
      title: "Menuju Hari Bahagia",
      text: "Dengan rasa syukur, kami bersiap melangkah ke babak baru dalam perjalanan hidup.",
    },
  ],
  saveTheDateQuote:
    "Dengan memohon rahmat dan ridho-Nya, kami mengundang Anda untuk bersama merayakan hari bahagia kami.",
  akad: {
    date: "Sabtu, 12 Desember 2026",
    time: "08.00 - 10.00 WIB",
    venue: "Masjid Agung",
    address: "Jl. Kebahagiaan No. 1, Kota Cinta",
    mapsUrl: "",
  },
  resepsi: {
    date: "Sabtu, 12 Desember 2026",
    time: "11.00 - Selesai",
    venue: "Gedung Serbaguna",
    address: "Jl. Kebahagiaan No. 2, Kota Cinta",
    mapsUrl: "",
  },
  dresscodeColors: ["#23382b", "#454545", "#a5a5a5", "#f6f1e7"],
  gallery: [
    "/template-media/cinematic-indonesia/couple-portrait-v1.jpg",
    "/template-media/cinematic-indonesia/seated-portrait-v1.jpg",
    "/template-media/cinematic-indonesia/bride-portrait-v1.jpg",
    "/template-media/cinematic-indonesia/groom-portrait-v1.jpg",
    "/template-media/cinematic-indonesia/walk-wide-v1.jpg",
    "/template-media/cinematic-indonesia/details-linked-v2.jpg",
  ],
  quote: "Two souls with but a single thought, two hearts that beat as one.",
  wishes: [
    {
      name: "Tio",
      time: "Baru saja",
      text: "Selamat menempuh hidup baru. Semoga selalu diberkahi.",
    },
    {
      name: "Bagas & Partner",
      time: "Baru saja",
      text: "Semoga cinta dan kebaikan selalu tumbuh dalam keluarga kalian.",
    },
  ],
  accounts: [
    { bank: "BCA", number: "5725708099", name: "Tirta Naratama" },
    { bank: "SeaBank", number: "5706709876", name: "Kinanti Puspaningrum" },
  ],
  giftName: "Kinanti Puspaningrum",
  giftAddress: "Alamat pengiriman hadiah dapat ditambahkan di sini.",
  giftRegistry: [
    {
      image: "https://images.unsplash.com/photo-1505693416388-ac5ce068fe85?w=600",
      title: "Home essentials",
      price: "Hadiah pilihan",
    },
    {
      image: "https://images.unsplash.com/photo-1556910103-1c02745aae4d?w=600",
      title: "Everyday living",
      price: "Hadiah pilihan",
    },
    {
      image: "https://images.unsplash.com/photo-1595428774223-ef52624120d2?w=600",
      title: "A little something",
      price: "Hadiah pilihan",
    },
  ],
  musicSrc: "",
  musicTitle: "Wedding soundtrack",
  brand: "Usai Menanti",
};

/* ── helpers ───────────────────────────────────────────────────── */

const pad = (n: number) => String(n).padStart(2, "0");
const defined = <T extends object>(o?: T): Partial<T> =>
  Object.fromEntries(
    Object.entries(o ?? {}).filter(([, v]) => v !== undefined && v !== null),
  ) as Partial<T>;
const isUrl = (v?: string) => !!v && /^(https?:\/\/|\/|data:image\/)/i.test(v);

function resolveProps(data?: Partial<PinviteCinematicProps>): PinviteCinematicResolvedProps {
  const d = defaultPinviteCinematicProps;
  const m = {
    ...d,
    ...defined(data),
    coverPortraitImage: data?.coverPortraitImage ?? data?.coverImage ?? d.coverPortraitImage,
    heroImage: data?.heroImage ?? data?.coverImage ?? d.heroImage,
    heroPortraitImage:
      data?.heroPortraitImage ??
      data?.heroImage ??
      data?.coverPortraitImage ??
      data?.coverImage ??
      d.heroPortraitImage,
    akad: { ...d.akad, ...defined(data?.akad) },
    resepsi: { ...d.resepsi, ...defined(data?.resepsi) },
  } as PinviteCinematicResolvedProps;
  m.gallery = m.gallery.filter(isUrl);
  m.stories = m.stories.filter((s) => s && s.title);
  m.stories = m.stories.map((s) => (isUrl(s.image) ? s : { ...s, image: undefined }));
  return m;
}

/** Validasi konfigurasi mentah (sebelum digabung default). Kosong = valid. */
export function validateCinematicProps(p: Partial<PinviteCinematicProps>): string[] {
  const out: string[] = [];
  if (!p.groom?.trim() || !p.bride?.trim()) out.push("Nama mempelai wajib diisi");
  if (p.targetDate && Number.isNaN(new Date(p.targetDate).getTime()))
    out.push("Tanggal acara tidak valid");
  const bad = [
    p.coverImage,
    p.coverPortraitImage,
    p.heroImage,
    p.heroPortraitImage,
    p.groomPhoto,
    p.bridePhoto,
    ...(p.gallery ?? []),
  ].filter((u) => u && !isUrl(u));
  if (bad.length) out.push(`${bad.length} URL gambar tidak valid`);
  (["akad", "resepsi"] as const).forEach((k) => {
    const e = p[k];
    if (e && !e.venue?.trim() && !e.date?.trim()) out.push(`Informasi ${k} kosong`);
  });
  return out;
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

function buildCalendarUrl(p: PinviteCinematicResolvedProps) {
  if (p.calendarUrl) return p.calendarUrl;
  const start = new Date(p.targetDate);
  if (Number.isNaN(start.getTime())) return "";
  const end = new Date(start.getTime() + 5 * 3600000);
  const stamp = (d: Date) =>
    d
      .toISOString()
      .replace(/[-:]/g, "")
      .replace(/\.\d{3}Z$/, "Z");
  const q = new URLSearchParams({
    action: "TEMPLATE",
    text: `The Wedding of ${p.groom} & ${p.bride}`,
    location: [p.akad.venue, p.akad.address].filter(Boolean).join(", "),
    details: "Undangan pernikahan digital.",
  });
  return `https://calendar.google.com/calendar/render?${q.toString()}&dates=${stamp(start)}/${stamp(end)}`;
}

function useWishes(
  initial: CinematicWish[],
  backend: CinematicInvitationBackend | undefined,
  editing: boolean,
) {
  const live = !!backend && !editing;
  const [wishes, setWishes] = useState<CinematicWish[]>(live ? [] : initial);
  const [loading, setLoading] = useState(live);
  const [error, setError] = useState("");
  const alive = useRef(true);

  const refresh = useCallback(async () => {
    if (!backend || editing) return;
    try {
      const list = await backend.listWishes();
      if (alive.current) {
        setWishes(list);
        setError("");
      }
    } catch {
      if (alive.current) setError("Ucapan terbaru belum dapat dimuat.");
    } finally {
      if (alive.current) setLoading(false);
    }
  }, [backend, editing]);

  useEffect(() => {
    if (!live) setWishes(initial);
  }, [initial, live]);
  useEffect(() => {
    alive.current = true;
    if (!live)
      return () => {
        alive.current = false;
      };
    setLoading(true);
    void refresh();
    const off = backend?.subscribe?.(() => {
      void refresh();
    });
    return () => {
      alive.current = false;
      off?.();
    };
  }, [live, backend, refresh]);

  return { wishes, loading, error, refresh };
}

/* ── primitives ────────────────────────────────────────────────── */

function Reveal({
  children,
  delay = 0,
  className = "",
}: {
  children: ReactNode;
  delay?: number;
  className?: string;
}) {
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

function Eyebrow({
  children,
  className = "",
}: {
  children: ReactNode;
  dark?: boolean;
  className?: string;
}) {
  return (
    <p className={`text-[10px] uppercase tracking-[0.42em] text-[#C6A56B] ${className}`}>
      {children}
    </p>
  );
}

function Section({
  id,
  children,
  dark = false,
  className = "",
}: {
  id?: string;
  children: ReactNode;
  dark?: boolean;
  className?: string;
}) {
  return (
    <section
      id={id}
      tabIndex={id ? -1 : undefined}
      className={`cn-section relative scroll-mt-2 px-5 py-20 text-[#F5F0E8] outline-none md:px-10 md:py-28 ${dark ? "bg-[#171513]" : "bg-[#0B0B0B]"} ${className}`}
    >
      <div className="cn-section-inner relative z-10 mx-auto w-full max-w-5xl">{children}</div>
    </section>
  );
}

const FIELD =
  "w-full rounded-none border-0 border-b border-[#C6A56B]/30 bg-transparent px-0 py-3 text-base text-[#F5F0E8] outline-none transition placeholder:text-[#F5F0E8]/35 focus:border-[#C6A56B] disabled:opacity-50";
const LABEL = "block text-[10px] uppercase tracking-[0.3em] text-[#F5F0E8]/55";

/* ── cover ─────────────────────────────────────────────────────── */

function CinematicCover({
  p,
  onOpen,
  embedded,
}: {
  p: PinviteCinematicResolvedProps;
  onOpen: () => void;
  embedded: boolean;
}) {
  const reduce = useReducedMotion();
  return (
    <motion.div
      role="region"
      aria-label="Sampul undangan"
      initial={{ opacity: 1 }}
      exit={{ opacity: 0, scale: reduce ? 1 : 1.025 }}
      transition={{ duration: reduce ? 0 : 0.9, ease: [0.22, 1, 0.36, 1] }}
      className={`cn-cover ${embedded ? "absolute" : "fixed"} inset-0 z-[80] overflow-y-auto bg-[#0B0B0B] text-[#F5F0E8]`}
    >
      <div className="cn-cover-image" aria-hidden="true">
        {p.coverVideo ? (
          <video src={p.coverVideo} poster={p.coverImage} autoPlay muted loop playsInline />
        ) : p.coverImage ? (
          <>
            <img
              src={p.coverImage}
              alt=""
              fetchPriority="high"
              className={
                p.coverPortraitImage && p.coverPortraitImage !== p.coverImage
                  ? "cn-responsive-wide"
                  : undefined
              }
            />
            {p.coverPortraitImage && p.coverPortraitImage !== p.coverImage && (
              <img
                src={p.coverPortraitImage}
                alt=""
                fetchPriority="high"
                className="cn-responsive-portrait"
              />
            )}
          </>
        ) : null}
      </div>
      <div className="cn-cover-shade" />
      <div className="cn-poster-frame" aria-hidden="true" />
      <div className="cn-cover-layout">
        <div className="cn-cover-masthead">
          <span>A wedding film</span>
          <span>{p.dateLong}</span>
        </div>
        <div className="cn-cover-title">
          <Eyebrow>The Wedding of</Eyebrow>
          <h1 className="font-serif">
            <span>{p.groom}</span>
            <i className="cine-script">&amp;</i>
            <span>{p.bride}</span>
          </h1>
          <p className="cn-cover-tagline">A story written by destiny</p>
        </div>
        <div className="cn-cover-footer">
          <div className="cn-cover-guest">
            <GuestName placeholder={p.guestName} />
          </div>
          <div className="cn-cover-invitation">
            <p>Dengan penuh syukur, kami mengundang Anda menjadi bagian dari cerita ini.</p>
            <button type="button" onClick={onOpen} className="cn-open-button">
              <Play size={15} aria-hidden="true" />
              <span>Buka Undangan</span>
              <ArrowUpRight size={17} aria-hidden="true" />
            </button>
          </div>
        </div>
      </div>
    </motion.div>
  );
}

function useCineCountdown(target: string) {
  const [now, setNow] = useState<number | null>(null);
  useEffect(() => {
    setNow(Date.now());
    const t = window.setInterval(() => setNow(Date.now()), 1000);
    return () => window.clearInterval(t);
  }, []);
  const stamp = new Date(target).getTime();
  const valid = Number.isFinite(stamp);
  const diff = now === null || !valid ? 0 : Math.max(0, stamp - now);
  return {
    past: now !== null && valid && stamp <= now,
    d: Math.floor(diff / 86400000),
    h: Math.floor((diff % 86400000) / 3600000),
    m: Math.floor((diff % 3600000) / 60000),
    s: Math.floor((diff % 60000) / 1000),
  };
}

function Countdown({ target }: { target: string }) {
  const c = useCineCountdown(target);
  if (c.past) {
    return (
      <p className="mx-auto max-w-sm text-center font-serif text-xl italic text-[#F5F0E8]/80">
        Hari bahagia telah berlalu — terima kasih atas doa dan kehadiran Anda.
      </p>
    );
  }
  return (
    <div
      className="mx-auto grid w-full max-w-md grid-cols-4 divide-x divide-[#C6A56B]/30 border-y border-[#C6A56B]/30 py-4"
      role="timer"
      aria-label="Hitung mundur hari pernikahan"
    >
      {[
        ["Hari", c.d],
        ["Jam", c.h],
        ["Menit", c.m],
        ["Detik", c.s],
      ].map(([l, v]) => (
        <div key={l as string} className="min-w-0 text-center">
          <div className="font-serif text-3xl font-light tabular-nums md:text-4xl">
            {pad(v as number)}
          </div>
          <div className="mt-1 text-[9px] uppercase tracking-[0.3em] text-[#C6A56B]">{l}</div>
        </div>
      ))}
    </div>
  );
}

/* ── music, nav, toast ─────────────────────────────────────────── */

const NAV = [
  { id: "opening", label: "Pembuka", icon: Film },
  { id: "story", label: "Kisah", icon: BookHeart },
  { id: "mempelai", label: "Mempelai", icon: Users },
  { id: "event", label: "Acara", icon: Calendar },
  { id: "gallery", label: "Galeri", icon: Camera },
  { id: "rsvp", label: "Ucapan", icon: MessageCircle },
];

function CinematicNav({
  root,
  embedded,
  hasStory,
  hasGallery,
  hasRsvp,
  onNavigate,
}: {
  root: RefObject<HTMLDivElement | null>;
  embedded: boolean;
  hasStory: boolean;
  hasGallery: boolean;
  hasRsvp: boolean;
  onNavigate: (id: string) => void;
}) {
  const [active, setActive] = useState("opening");
  const [progress, setProgress] = useState(0);
  const items = NAV.filter(
    (item) =>
      (item.id !== "story" || hasStory) &&
      (item.id !== "gallery" || hasGallery) &&
      (item.id !== "rsvp" || hasRsvp),
  );
  useEffect(() => {
    const element = root.current;
    if (!element) return;
    let frame = 0;
    const update = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        const top = embedded ? element.getBoundingClientRect().top : 0;
        const height = embedded ? element.clientHeight : window.innerHeight;
        let current = "opening";
        for (const item of NAV) {
          const section = element.querySelector<HTMLElement>(`#${item.id}`);
          if (section && section.getBoundingClientRect().top <= top + height * 0.38)
            current = item.id;
        }
        setActive(current);
        const position = embedded ? element.scrollTop : window.scrollY;
        const limit =
          (embedded ? element.scrollHeight : document.documentElement.scrollHeight) - height;
        setProgress(limit > 0 ? Math.min(1, Math.max(0, position / limit)) : 0);
      });
    };
    const surface = embedded ? element : window;
    surface.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    update();
    return () => {
      cancelAnimationFrame(frame);
      surface.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
    };
  }, [root, embedded, hasStory, hasGallery, hasRsvp]);
  return (
    <div className={`cn-nav-wrap ${embedded ? "cn-nav-embedded" : "cn-nav-fixed"}`}>
      <nav className="cn-nav" aria-label="Navigasi undangan">
        <div className="cn-nav-progress" aria-hidden="true">
          <span style={{ transform: `scaleX(${progress})` }} />
        </div>
        {items.map(({ id, label, icon: Icon }, index) => (
          <button
            type="button"
            key={id}
            aria-current={active === id ? "location" : undefined}
            onClick={() => onNavigate(id)}
          >
            <span className="cn-nav-number" aria-hidden="true">
              {pad(index + 1)}
            </span>
            <Icon size={17} strokeWidth={1.5} aria-hidden="true" />
            <span>{label}</span>
          </button>
        ))}
      </nav>
    </div>
  );
}

function CinematicMusic({
  playing,
  onToggle,
  title,
  embedded,
}: {
  playing: boolean;
  onToggle: () => void;
  title?: string;
  embedded: boolean;
}) {
  return (
    <button
      type="button"
      onClick={onToggle}
      title={title}
      aria-label={playing ? "Jeda musik" : "Putar musik"}
      aria-pressed={playing}
      className={`${embedded ? "absolute" : "fixed"} top-5 right-4 z-40 grid h-11 w-11 place-items-center rounded-full border border-[#C6A56B]/50 bg-[#171513] text-[#C6A56B] shadow-xl transition hover:bg-[#d8b97f] md:top-6 md:right-6`}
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
    try {
      await navigator.clipboard.writeText(value);
      setState("done");
    } catch {
      setState("error");
    }
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setState("idle"), 2400);
  };
  return (
    <>
      <button
        type="button"
        onClick={copy}
        className="mt-4 inline-flex min-h-10 items-center gap-2 border border-[#C6A56B] px-4 py-2 text-[9px] uppercase tracking-[0.2em] transition hover:bg-[#C6A56B] hover:text-[#0B0B0B]"
      >
        {state === "done" ? <Check size={13} /> : <Copy size={13} />}
        {state === "done" ? "Tersalin" : label}
      </button>
      <p role="status" className="mt-2 text-xs text-[#F5F0E8]/60">
        {state === "error"
          ? "Tidak dapat menyalin otomatis. Pilih dan salin teks di atas secara manual."
          : ""}
      </p>
    </>
  );
}

function RsvpForm({
  backend,
  editing,
  onSubmitted,
  previewDemo = false,
}: {
  backend?: CinematicInvitationBackend;
  editing: boolean;
  onSubmitted: () => Promise<void>;
  previewDemo?: boolean;
}) {
  const uid = useId();
  const [busy, setBusy] = useState(false);
  const [status, setStatus] = useState<{ ok: boolean; text: string } | null>(null);
  const [attendance, setAttendance] = useState<CinematicRsvpSubmission["attendance"]>("Hadir");
  const requestId = useRef<string | null>(null);
  const inFlight = useRef(false);
  const enabled = !!backend && !editing;
  const note = previewDemo
    ? "Mode contoh — konfirmasi dan ucapan hanya tampil di pratinjau ini, tidak dikirim."
    : editing
      ? "Pratinjau editor — pengiriman dinonaktifkan."
      : !backend
        ? "Konfirmasi online belum diaktifkan untuk undangan ini."
        : "Konfirmasi Anda disimpan oleh penyelenggara. Ucapan dapat tampil untuk tamu lain.";

  return (
    <form
      className="space-y-5 border border-[#C6A56B]/20 p-5 md:p-7"
      onChange={() => {
        if (!inFlight.current) requestId.current = null;
      }}
      onSubmit={async (ev) => {
        ev.preventDefault();
        if (!backend || editing || inFlight.current) return;
        const form = ev.currentTarget;
        const values = new FormData(form);
        const name = String(values.get("name") || "").trim();
        const text = String(values.get("text") || "").trim();
        if (!name) {
          setStatus({ ok: false, text: "Nama wajib diisi." });
          return;
        }
        requestId.current ??=
          globalThis.crypto?.randomUUID?.() ??
          `${Date.now()}-${Math.random().toString(36).slice(2)}`;
        const entry: CinematicRsvpSubmission = {
          requestId: requestId.current,
          name,
          text,
          attendance,
          guests: attendance === "Hadir" ? Number(values.get("guests") || 1) : 0,
        };
        inFlight.current = true;
        setBusy(true);
        setStatus(null);
        try {
          await backend.submit(entry);
          setStatus({
            ok: true,
            text: previewDemo
              ? "Contoh diterima. Ucapan tampil di bawah; data tidak dikirim."
              : "Konfirmasi berhasil tersimpan. Terima kasih!",
          });
          requestId.current = null;
          form.reset();
          setAttendance("Hadir");
          void onSubmitted();
        } catch {
          setStatus({
            ok: false,
            text: "Belum berhasil menyimpan. Silakan coba kirim kembali; isian Anda masih tersedia.",
          });
        } finally {
          inFlight.current = false;
          setBusy(false);
        }
      }}
    >
      <p className="text-xs leading-6 text-[#F5F0E8]/55">{note}</p>
      <fieldset disabled={!enabled || busy} className="space-y-5">
        <div>
          <label htmlFor={`${uid}-name`} className={LABEL}>
            Nama lengkap *
          </label>
          <input
            id={`${uid}-name`}
            name="name"
            required
            maxLength={100}
            autoComplete="name"
            className={FIELD}
          />
        </div>
        <div>
          <label htmlFor={`${uid}-att`} className={LABEL}>
            Konfirmasi kehadiran
          </label>
          <select
            id={`${uid}-att`}
            name="attendance"
            value={attendance}
            className={FIELD}
            onChange={(e) => setAttendance(e.target.value as CinematicRsvpSubmission["attendance"])}
          >
            {["Hadir", "Tidak Hadir", "Masih Ragu"].map((v) => (
              <option key={v}>{v}</option>
            ))}
          </select>
        </div>
        {attendance === "Hadir" && (
          <div>
            <label htmlFor={`${uid}-guests`} className={LABEL}>
              Jumlah tamu
            </label>
            <select id={`${uid}-guests`} name="guests" defaultValue="1" className={FIELD}>
              <option value="1">1 orang</option>
              <option value="2">2 orang</option>
            </select>
          </div>
        )}
        <div>
          <label htmlFor={`${uid}-text`} className={LABEL}>
            Ucapan &amp; doa (opsional, tampil untuk tamu lain)
          </label>
          <textarea
            id={`${uid}-text`}
            name="text"
            rows={3}
            maxLength={2000}
            className={`${FIELD} resize-y`}
          />
        </div>
        <button
          type="submit"
          className="inline-flex min-h-12 w-full items-center justify-center gap-2 bg-[#C6A56B] px-5 py-4 text-[10px] uppercase tracking-[0.3em] text-[#0B0B0B] transition hover:bg-[#d8b97f] disabled:opacity-50"
        >
          {busy ? "Menyimpan…" : "Kirim konfirmasi"} {!busy && <ArrowUpRight size={14} />}
        </button>
      </fieldset>
      <p role="status" className={`text-sm ${status?.ok ? "text-[#F5F0E8]" : "text-red-700"}`}>
        {status?.text ?? ""}
      </p>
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
    <article className="space-y-4 border border-[#C6A56B]/20 p-5">
      <div className="flex items-center gap-2 text-[10px] uppercase tracking-[0.3em]">
        <Gift size={14} /> Konfirmasi hadiah
      </div>
      <div>
        <label htmlFor={`${uid}-n`} className={LABEL}>
          Nama pengirim
        </label>
        <input
          id={`${uid}-n`}
          value={name}
          maxLength={100}
          onChange={(e) => setName(e.target.value)}
          className={FIELD}
        />
      </div>
      <div>
        <label htmlFor={`${uid}-g`} className={LABEL}>
          Keterangan hadiah
        </label>
        <input
          id={`${uid}-g`}
          value={gift}
          maxLength={300}
          onChange={(e) => setGift(e.target.value)}
          className={FIELD}
        />
      </div>
      <p className="text-xs leading-6 text-[#F5F0E8]/55">
        WhatsApp akan terbuka; periksa pesan sebelum mengirim ke penyelenggara.
      </p>
      {name.trim() && gift.trim() && (
        <a
          href={`https://wa.me/${phone}?text=${encodeURIComponent(message)}`}
          target="_blank"
          rel="noreferrer"
          className="inline-flex min-h-10 items-center gap-2 bg-[#C6A56B] px-5 py-3 text-[9px] uppercase tracking-[0.25em] text-[#0B0B0B]"
        >
          Konfirmasi via WhatsApp <ArrowUpRight size={13} />
        </a>
      )}
    </article>
  );
}

function Hero({
  p,
  root,
  embedded,
  onNavigate,
}: {
  p: PinviteCinematicResolvedProps;
  root: RefObject<HTMLDivElement | null>;
  embedded: boolean;
  onNavigate: (id: string) => void;
}) {
  const ref = useRef<HTMLElement>(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({
    target: ref,
    container: embedded ? root : undefined,
    offset: ["start start", "end start"],
  });
  const softened = useSpring(scrollYProgress, { stiffness: 100, damping: 30 });
  const y = useTransform(softened, [0, 1], ["0%", reduce ? "0%" : "10%"]);
  return (
    <section
      ref={ref}
      id="opening"
      tabIndex={-1}
      className="cn-hero relative overflow-hidden bg-[#0B0B0B] text-[#F5F0E8] outline-none"
    >
      <motion.div style={{ y }} className="cn-hero-image">
        <img
          src={p.heroImage || p.coverImage}
          alt=""
          decoding="async"
          className={
            p.heroPortraitImage && p.heroPortraitImage !== (p.heroImage || p.coverImage)
              ? "cn-responsive-wide"
              : undefined
          }
        />
        {p.heroPortraitImage && p.heroPortraitImage !== (p.heroImage || p.coverImage) && (
          <img
            src={p.heroPortraitImage}
            alt=""
            decoding="async"
            className="cn-responsive-portrait"
          />
        )}
      </motion.div>
      <div className="cn-hero-shade" />
      <div className="cn-hero-content">
        <div className="cn-hero-topline">
          <span>01 / The beginning</span>
          <span>
            {p.dateShort} · {p.year}
          </span>
        </div>
        <Reveal>
          <Eyebrow>The Wedding of</Eyebrow>
          <h2 className="font-serif">
            {p.groom}
            <span>
              <i className="cine-script">&amp;</i> {p.bride}
            </span>
          </h2>
          {p.saveTheDateQuote && <p className="cn-hero-quote">{p.saveTheDateQuote}</p>}
        </Reveal>
        <div className="cn-hero-bottomline">
          <div>
            <span>{p.dateLong}</span>
            <p>
              <MapPin size={13} aria-hidden="true" />
              {p.resepsi.venue || p.akad.venue}
            </p>
          </div>
          <button
            type="button"
            className="cn-next"
            onClick={() => onNavigate(p.stories.length ? "story" : "mempelai")}
          >
            <span>Mulai cerita</span>
            <ChevronDown size={18} aria-hidden="true" />
          </button>
        </div>
      </div>
    </section>
  );
}

function CoupleCard({
  role,
  nick,
  full,
  parents,
  photo,
  ig,
  offset = false,
}: {
  role: string;
  nick: string;
  full: string;
  parents?: string;
  photo?: string;
  ig?: string;
  offset?: boolean;
}) {
  const handle = igHandle(ig);
  return (
    <Reveal className={`cn-couple-card min-w-0 ${offset ? "cn-couple-offset" : ""}`}>
      <div className="cn-couple-photo relative mx-auto w-full max-w-sm">
        <div
          className="absolute -bottom-3 -right-3 h-full w-full border border-[#C6A56B]/50"
          aria-hidden="true"
        />
        <div className="relative aspect-[3/4] overflow-hidden bg-[#171513]">
          {photo && (
            <img
              loading="lazy"
              decoding="async"
              src={photo}
              alt={full}
              className="h-full w-full object-cover"
            />
          )}
        </div>
      </div>
      <div className="mt-9 text-center md:text-left">
        <Eyebrow>{role}</Eyebrow>
        <h3 className="mt-3 font-serif text-4xl font-light [overflow-wrap:anywhere]">{full}</h3>
        <p className="cine-script mt-1 text-2xl text-[#C6A56B]">{nick}</p>
        {parents && (
          <p className="mt-3 whitespace-pre-line text-xs leading-6 text-[#B6ADA1] [overflow-wrap:anywhere]">
            {parents}
          </p>
        )}
        {handle && (
          <a
            href={`https://instagram.com/${handle}`}
            target="_blank"
            rel="noreferrer"
            className="mt-4 inline-flex min-h-10 items-center gap-2 text-[10px] uppercase tracking-[0.25em] text-[#F5F0E8]/70 transition hover:text-[#C6A56B]"
          >
            <AtSign size={13} />
            {handle}
          </a>
        )}
      </div>
    </Reveal>
  );
}

function EventCard({
  label,
  e,
  calendarUrl,
}: {
  label: string;
  e: EventInfo;
  calendarUrl: string;
}) {
  return (
    <Reveal className="cn-event-reveal min-w-0">
      <article className="cn-event-card relative border border-[#C6A56B]/50 p-2">
        <div className="border border-[#C6A56B]/15 px-6 py-10 text-center">
          <Eyebrow>{label}</Eyebrow>
          <p className="mt-6 font-serif text-3xl font-light [overflow-wrap:anywhere]">{e.date}</p>
          <p className="mt-2 text-xs uppercase tracking-[0.25em] text-[#F5F0E8]/80">{e.time}</p>
          <div className="mx-auto my-6 h-px w-12 bg-[#C6A56B]/60" />
          <p className="font-serif text-xl [overflow-wrap:anywhere]">{e.venue}</p>
          <p className="mx-auto mt-2 max-w-xs text-xs leading-6 text-[#B6ADA1] [overflow-wrap:anywhere]">
            {e.address}
          </p>
          <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
            <a
              href={mapsHref(e)}
              target="_blank"
              rel="noreferrer"
              className="inline-flex min-h-11 items-center gap-2 bg-[#C6A56B] px-5 py-3 text-[9px] uppercase tracking-[0.25em] text-[#0B0B0B] transition hover:bg-[#d8b97f]"
            >
              <MapPin size={13} /> Open Maps
            </a>
            {calendarUrl && (
              <a
                href={calendarUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex min-h-11 items-center gap-2 border border-[#C6A56B] px-5 py-3 text-[9px] uppercase tracking-[0.25em] text-[#C6A56B] transition hover:bg-[#C6A56B] hover:text-[#0B0B0B]"
              >
                <Calendar size={13} /> Add to Calendar
              </a>
            )}
          </div>
        </div>
      </article>
    </Reveal>
  );
}

function Lightbox({
  items,
  index,
  onChange,
}: {
  items: string[];
  index: number | null;
  onChange: (i: number | null) => void;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  const touch = useRef<{ x: number; y: number } | null>(null);
  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    if (index !== null && !dialog.open) dialog.showModal();
    else if (index === null && dialog.open) dialog.close();
  }, [index]);
  const move = (delta: number) => {
    if (index !== null && items.length) onChange((index + delta + items.length) % items.length);
  };
  return (
    <dialog
      ref={ref}
      className="cn-lightbox"
      aria-label="Galeri foto"
      onClose={() => onChange(null)}
      onClick={(event) => {
        if (event.target === event.currentTarget) onChange(null);
      }}
      onKeyDown={(event) => {
        if (event.key === "ArrowRight") {
          event.preventDefault();
          move(1);
        }
        if (event.key === "ArrowLeft") {
          event.preventDefault();
          move(-1);
        }
      }}
      onTouchStart={(event) => {
        touch.current = { x: event.touches[0].clientX, y: event.touches[0].clientY };
      }}
      onTouchEnd={(event) => {
        const start = touch.current;
        touch.current = null;
        if (!start) return;
        const dx = event.changedTouches[0].clientX - start.x,
          dy = event.changedTouches[0].clientY - start.y;
        if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy)) move(dx < 0 ? 1 : -1);
      }}
    >
      <button
        type="button"
        autoFocus
        className="cn-lightbox-close"
        aria-label="Tutup galeri"
        onClick={() => onChange(null)}
      >
        <X size={21} />
      </button>
      {index !== null && items[index] && (
        <img src={items[index]} alt={`Foto ${index + 1} dari ${items.length}`} />
      )}
      <div className="cn-lightbox-controls">
        <button type="button" aria-label="Foto sebelumnya" onClick={() => move(-1)}>
          <ChevronLeft size={22} />
        </button>
        <span aria-live="polite">
          {index !== null ? pad(index + 1) : "00"} / {pad(items.length)}
        </span>
        <button type="button" aria-label="Foto berikutnya" onClick={() => move(1)}>
          <ChevronRight size={22} />
        </button>
      </div>
    </dialog>
  );
}

function Content({
  p,
  editing,
  backend,
  root,
  embedded,
  onNavigate,
  previewDemo = false,
}: {
  p: PinviteCinematicResolvedProps;
  embedded: boolean;
  editing: boolean;
  opened: boolean;
  backend?: CinematicInvitationBackend;
  root: RefObject<HTMLDivElement | null>;
  onNavigate: (id: string) => void;
  previewDemo?: boolean;
}) {
  const publicActions = usePublicActions();
  const publicForms = useContext(PublicGuestActionsContext);
  const calendarUrl = useMemo(() => buildCalendarUrl(p), [p]);
  const [lightbox, setLightbox] = useState<number | null>(null);
  const [shown, setShown] = useState(6);
  const { wishes, loading, error, refresh } = useWishes(p.wishes, backend, editing);

  return (
    <>
      <Hero p={p} root={root} embedded={embedded} onNavigate={onNavigate} />

      {!!p.stories.length && (
        <Section id="story" dark className="cn-story">
          <div className="text-center">
            <Eyebrow>Our wedding story</Eyebrow>
            <h2 className="mt-5 font-serif text-4xl font-light md:text-6xl">
              The love <i>story</i>
            </h2>
          </div>
          <div className="cn-timeline relative mt-14 space-y-16 border-l border-[#C6A56B]/30 md:space-y-24 md:border-0">
            {p.stories.map((s, i) => (
              <Reveal key={`${s.title}-${i}`} className="cn-story-row relative pl-7 md:pl-0">
                <span
                  className="absolute -left-[5px] top-2 h-2.5 w-2.5 rounded-full bg-[#C6A56B] md:hidden"
                  aria-hidden="true"
                />
                <div className="cn-story-grid grid gap-6 md:grid-cols-2 md:items-center md:gap-16 [&>*]:min-w-0">
                  {s.image && (
                    <div
                      className={`aspect-[4/3] overflow-hidden border border-[#C6A56B]/30 p-1.5 ${i % 2 ? "md:order-2" : ""}`}
                    >
                      <img
                        loading="lazy"
                        decoding="async"
                        src={s.image}
                        alt={s.title}
                        className="h-full w-full object-cover"
                      />
                    </div>
                  )}
                  <div
                    className={`cn-story-copy ${i % 2 ? "md:order-1 md:text-right" : ""} ${s.image ? "" : "cn-story-text-only"}`}
                  >
                    <span className="text-[10px] uppercase tracking-[0.4em] text-[#C6A56B]">
                      {s.date || s.chapter || pad(i + 1)}
                    </span>
                    <h3 className="mt-3 font-serif text-3xl font-light md:text-4xl [overflow-wrap:anywhere]">
                      {s.title}
                    </h3>
                    <p className="mt-3 text-sm leading-7 text-[#B6ADA1] [overflow-wrap:anywhere]">
                      {s.text}
                    </p>
                  </div>
                </div>
              </Reveal>
            ))}
          </div>
        </Section>
      )}

      <Section id="mempelai" className="cn-couple">
        <div className="text-center">
          <Eyebrow>The couple</Eyebrow>
          {p.ayat && (
            <p className="mx-auto mt-6 max-w-xl font-serif text-lg italic leading-8 text-[#F5F0E8]/75">
              {p.ayat}
              {p.ayatRef && (
                <span className="mt-2 block text-[10px] not-italic uppercase tracking-[0.3em] text-[#C6A56B]">
                  {p.ayatRef}
                </span>
              )}
            </p>
          )}
        </div>
        <div className="cn-couple-grid mt-16 grid gap-16 md:grid-cols-2 md:gap-14 [&>*]:min-w-0">
          <CoupleCard
            role="The groom"
            nick={p.groom}
            full={p.groomFull}
            parents={p.groomParents}
            photo={p.groomPhoto}
            ig={p.groomIg}
          />
          <CoupleCard
            role="The bride"
            nick={p.bride}
            full={p.brideFull}
            parents={p.brideParents}
            photo={p.bridePhoto}
            ig={p.brideIg}
            offset
          />
        </div>
      </Section>

      <Section id="event" dark className="cn-events">
        <div className="text-center">
          <Eyebrow>Wedding event</Eyebrow>
          <h2 className="mt-5 font-serif text-4xl font-light md:text-6xl">
            Save the <i>date</i>
          </h2>
          <div className="mt-10">
            <Countdown target={p.targetDate} />
          </div>
        </div>
        <div className="cn-events-grid mt-14 grid gap-8 md:grid-cols-2 [&>*]:min-w-0">
          <EventCard label="Akad nikah" e={p.akad} calendarUrl={calendarUrl} />
          <EventCard label="Resepsi" e={p.resepsi} calendarUrl={calendarUrl} />
        </div>
      </Section>

      {!!p.gallery.length && (
        <Section id="gallery" className="cn-gallery">
          <div className="text-center">
            <Eyebrow>Selected frames / {pad(p.gallery.length)}</Eyebrow>
            <h2 className="mt-5 font-serif text-4xl font-light md:text-6xl">
              Cinematic <i>gallery</i>
            </h2>
            {p.galleryQuote && (
              <p className="mx-auto mt-4 max-w-md text-sm italic text-[#B6ADA1]">
                {p.galleryQuote}
              </p>
            )}
          </div>
          <div className="cn-gallery-grid mt-12">
            {p.gallery.map((src, i) => (
              <Reveal key={`${src}-${i}`} className={`cn-gallery-item cn-gallery-item-${i % 5}`}>
                <button
                  type="button"
                  aria-label={`Buka foto ${i + 1}`}
                  onClick={() => setLightbox(i)}
                  className="cn-gallery-frame group relative block w-full overflow-hidden bg-[#171513]"
                >
                  <img
                    loading="lazy"
                    decoding="async"
                    src={src}
                    alt={`Foto galeri ${i + 1}`}
                    style={{
                      objectPosition:
                        src === defaultPinviteCinematicProps.coverImage
                          ? "76% center"
                          : src === defaultPinviteCinematicProps.coverPortraitImage
                            ? "center top"
                            : src === p.groomPhoto || src === p.bridePhoto
                              ? "center 15%"
                              : "center",
                    }}
                    className="h-full w-full object-cover transition duration-[1400ms] ease-out group-hover:scale-105"
                  />
                  <span className="cn-frame-caption">
                    <span>FRAME {pad(i + 1)}</span>
                    <ArrowUpRight size={17} aria-hidden="true" />
                  </span>
                </button>
              </Reveal>
            ))}
          </div>
          <Lightbox items={p.gallery} index={lightbox} onChange={setLightbox} />
        </Section>
      )}

      {/* RSVP */}
      {(!publicForms || publicForms.rsvpEnabled || publicForms.wishesEnabled) && (
        <Section id="rsvp" className="cn-rsvp">
          {publicForms ? (
            <div className="cn-public-forms">{publicForms.content}</div>
          ) : publicActions ? (
            <div className="text-center">
              <Eyebrow>RSVP</Eyebrow>
              <h2 className="mt-5 font-serif text-4xl font-light md:text-5xl">
                Will you <i>join us?</i>
              </h2>
              <a
                href="#guest-actions"
                className="mt-8 inline-flex min-h-11 items-center gap-2 border border-[#C6A56B] px-6 py-3 text-[10px] uppercase tracking-[0.3em] transition hover:bg-[#C6A56B] hover:text-[#0B0B0B]"
              >
                Konfirmasi kehadiran &amp; ucapan <ArrowUpRight size={14} />
              </a>
            </div>
          ) : (
            <div className="cn-split grid gap-8 md:grid-cols-[0.8fr_1.2fr] [&>*]:min-w-0">
              <div>
                <Eyebrow>RSVP</Eyebrow>
                <h2 className="mt-5 font-serif text-4xl font-light md:text-5xl">
                  Will you
                  <br />
                  <i>join us?</i>
                </h2>
                <p className="mt-4 text-sm leading-6 text-[#F5F0E8]/60">
                  Mohon konfirmasi kehadiran Anda melalui formulir berikut.
                </p>
              </div>
              <RsvpForm
                backend={backend}
                editing={editing}
                onSubmitted={refresh}
                previewDemo={previewDemo}
              />
            </div>
          )}
        </Section>
      )}

      {/* WISHES */}
      {!publicActions && (
        <Section dark>
          <div className="mx-auto max-w-2xl text-center">
            <Eyebrow dark>Best wishes</Eyebrow>
            <h2 className="mt-5 font-serif text-4xl font-light md:text-5xl">Words to keep.</h2>
            <p className="mx-auto mt-4 max-w-md text-sm leading-6 text-[#F5F0E8]/60">
              Terima kasih atas doa dan harapan baik untuk perjalanan kami.
            </p>
          </div>
          <div className="mx-auto mt-10 max-w-2xl space-y-3">
            {error && (
              <div
                role="status"
                className="flex flex-wrap items-center justify-between gap-3 border border-[#C6A56B]/20 p-4 text-xs text-[#F5F0E8]/70"
              >
                <span>{error}</span>
                <button
                  type="button"
                  onClick={() => void refresh()}
                  className="underline underline-offset-4"
                >
                  Muat ulang
                </button>
              </div>
            )}
            {loading && (
              <p role="status" className="text-center text-xs text-[#F5F0E8]/50">
                Memuat ucapan…
              </p>
            )}
            {!loading && !wishes.length && (
              <p className="text-center text-sm text-[#F5F0E8]/50">
                Belum ada ucapan. Jadilah yang pertama.
              </p>
            )}
            {wishes.slice(0, shown).map((w, i) => (
              <article key={`${w.name}-${i}`} className="border border-[#C6A56B]/20 p-5">
                <div className="flex items-baseline justify-between gap-4">
                  <h3 className="min-w-0 font-serif text-xl [overflow-wrap:anywhere]">{w.name}</h3>
                  <span className="shrink-0 text-[10px] text-[#F5F0E8]/40">{w.time}</span>
                </div>
                <p className="mt-3 whitespace-pre-wrap text-sm leading-6 text-[#F5F0E8]/70 [overflow-wrap:anywhere]">
                  {w.text}
                </p>
              </article>
            ))}
            {wishes.length > shown && (
              <div className="pt-2 text-center">
                <button
                  type="button"
                  onClick={() => setShown((n) => n + 6)}
                  className="min-h-10 border border-[#C6A56B]/40 px-5 py-2 text-[9px] uppercase tracking-[0.25em] transition hover:bg-[#C6A56B] hover:text-[#0B0B0B]"
                >
                  Lihat lebih banyak
                </button>
              </div>
            )}
          </div>
        </Section>
      )}

      {/* GIFT */}
      <Section id="gift" className="cn-gift">
        <div className="cn-split grid gap-8 md:grid-cols-[0.8fr_1.2fr] [&>*]:min-w-0">
          <div>
            <Eyebrow>A kind gesture</Eyebrow>
            <h2 className="mt-5 font-serif text-4xl font-light md:text-5xl">
              Wedding
              <br />
              <i>gift.</i>
            </h2>
            <p className="mt-4 text-sm leading-6 text-[#F5F0E8]/60">
              Doa restu Anda adalah hadiah terindah. Jika ingin berbagi tanda kasih, informasi
              berikut tersedia.
            </p>
          </div>
          <div className="space-y-3">
            {p.accounts.map((a, i) => (
              <Reveal key={`${a.bank}-${a.number}-${i}`}>
                <article className="rounded-2xl border border-[#C6A56B]/20 p-5">
                  <div className="flex items-center justify-between gap-3">
                    <span className="text-[10px] uppercase tracking-[0.3em]">{a.bank}</span>
                    {a.logo && (
                      <img
                        loading="lazy"
                        src={a.logo}
                        alt=""
                        className="h-6 w-auto max-w-[5rem] object-contain"
                      />
                    )}
                  </div>
                  <div className="mt-5 break-all font-serif text-2xl tracking-wider">
                    {a.number}
                  </div>
                  <div className="mt-1 text-xs text-[#F5F0E8]/55 [overflow-wrap:anywhere]">
                    a.n. {a.name}
                  </div>
                  <CopyButton value={a.number} label="Salin nomor rekening" />
                </article>
              </Reveal>
            ))}
            {p.giftAddress && (
              <Reveal>
                <article className="rounded-2xl border border-[#C6A56B]/20 p-5">
                  <div className="flex items-center gap-2 text-[10px] uppercase tracking-[0.3em]">
                    <Gift size={14} /> Kirim hadiah
                  </div>
                  {p.giftName && <p className="mt-3 text-sm">{p.giftName}</p>}
                  <p className="mt-2 whitespace-pre-line text-xs leading-6 text-[#F5F0E8]/60 [overflow-wrap:anywhere]">
                    {p.giftAddress}
                  </p>
                  <CopyButton value={p.giftAddress} label="Salin alamat" />
                </article>
              </Reveal>
            )}
            {p.giftWhatsApp && <GiftConfirmation phone={p.giftWhatsApp} />}
          </div>
        </div>

        {!!p.giftRegistry.length && (
          <div className="mt-14 border-t border-[#C6A56B]/20 pt-8">
            <h3 className="font-serif text-3xl">Gift edit</h3>
            <div className="mt-5 grid grid-cols-2 gap-4 sm:grid-cols-3">
              {p.giftRegistry.map((item, i) => (
                <article key={`${item.title}-${i}`} className="min-w-0 border border-[#C6A56B]/15">
                  <div className="aspect-[4/3] overflow-hidden bg-[#F5F0E8]/5 rounded-2xl">
                    <img
                      loading="lazy"
                      decoding="async"
                      src={item.image}
                      alt={item.title}
                      className="h-full w-full object-cover"
                    />
                  </div>
                  <div className="p-4">
                    <h4 className="font-serif text-lg leading-snug [overflow-wrap:anywhere] md:text-xl">
                      {item.title}
                    </h4>
                    <p className="mt-1 text-xs text-[#F5F0E8]/50">{item.price}</p>
                  </div>
                </article>
              ))}
            </div>
          </div>
        )}
      </Section>

      {/* FOOTER */}
      <footer className="cn-footer border-t border-[#C6A56B]/30 bg-[#171513] px-5 pb-24 pt-16 text-center text-[#F5F0E8] md:pb-28">
        <Reveal>
          <Heart size={18} className="mx-auto text-[#F5F0E8]/60" aria-hidden="true" />
          <p className="mt-6 text-[9px] uppercase tracking-[0.5em] text-[#F5F0E8]/50">
            Thank you for your attendance
          </p>
          <p className="mx-auto mt-5 max-w-md text-xs leading-6 text-[#F5F0E8]/60">
            Merupakan kebahagiaan dan kehormatan bagi kami apabila Bapak/Ibu/Saudara/i berkenan
            hadir dan memberikan doa restu.
          </p>
          <p className="mt-7 font-serif text-4xl font-light tracking-[-0.03em] [overflow-wrap:anywhere]">
            {p.groom} <i>&amp;</i> {p.bride}
          </p>
          <p className="mt-4 text-[10px] uppercase tracking-[0.25em] text-[#F5F0E8]/50">
            {p.dateLong}
          </p>
          <div className="mx-auto my-7 h-px w-12 bg-[#F5F0E8]/40" />
          <p className="text-[9px] uppercase tracking-[0.4em] text-[#F5F0E8]/35">
            {displayTemplateBrand(p.brand)}
          </p>
        </Reveal>
      </footer>
    </>
  );
}

/** A catalog preview is interactive without writing guest data anywhere. */
export function createCinematicPreviewBackend(
  initial: CinematicWish[],
): CinematicInvitationBackend {
  const wishes = initial.map((wish) => ({ ...wish }));
  const received = new Set<string>();
  return {
    async submit(entry) {
      if (received.has(entry.requestId)) return;
      received.add(entry.requestId);
      if (entry.text)
        wishes.unshift({ name: entry.name, time: "Contoh • baru saja", text: entry.text });
    },
    async listWishes() {
      return wishes.map((wish) => ({ ...wish }));
    },
  };
}

/* ── root ──────────────────────────────────────────────────────── */

export function PinviteCinematic({
  data,
  editing = false,
  backend,
}: {
  data?: Partial<PinviteCinematicProps>;
  editing?: boolean;
  backend?: CinematicInvitationBackend;
}) {
  const p = useMemo(() => resolveProps(data), [data]);
  const issues = useMemo(() => validateCinematicProps({ ...p, ...data }), [data, p]);
  const previewView = usePreviewView();
  const changePreviewView = usePreviewViewChange();
  const embedded = editing || !!previewView;
  const publicForms = useContext(PublicGuestActionsContext);
  const previewDemo = !!previewView && !backend && !editing;
  const demoBackend = useMemo(
    () => (previewDemo ? createCinematicPreviewBackend(p.wishes) : undefined),
    [previewDemo, p.wishes],
  );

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
  const navigate = useCinematicScroll(scrollerRef, embedded, opened && !editing);

  // Halaman publik dikunci selama sampul tampil; mode embed memakai kolom scroll sendiri.
  useEffect(() => {
    if (embedded || opened) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prev;
    };
  }, [embedded, opened]);

  // Isi undangan tidak bisa difokus/dibaca screen reader selama sampul masih menutup.
  useEffect(() => {
    const el = scrollerRef.current as (HTMLDivElement & { inert?: boolean }) | null;
    if (el) el.inert = !opened;
    if (!opened || editing) return;
    const timer = window.setTimeout(() => el?.focus({ preventScroll: true }), 1000);
    return () => window.clearTimeout(timer);
  }, [opened, editing]);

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
        .then(() => {
          setPlaying(true);
          setMusicError("");
        })
        .catch(() => setMusicError("Musik belum dapat diputar. Coba tombol putar musik."));
    }
  };

  const toggleMusic = () => {
    const el = audioRef.current;
    if (!el) return;
    if (el.paused) {
      el.play()
        .then(() => {
          setPlaying(true);
          setMusicError("");
        })
        .catch(() => setMusicError("Musik tidak dapat diputar. Silakan coba lagi."));
    } else {
      el.pause();
      setPlaying(false);
    }
  };

  useEffect(() => {
    if (opened && embedded) scrollerRef.current?.scrollTo({ top: 0, behavior: "instant" });
  }, [opened, embedded]);

  const rootStyle = {
    fontFamily: "var(--font-sans)",
    ...(previewView
      ? { height: "100dvh", position: "relative" as const, overflow: "hidden" as const }
      : {}),
  };

  return (
    <MotionConfig reducedMotion="user">
      <style>{`@import url("https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,300;0,400;1,300;1,400&family=Pinyon+Script&display=swap");.pinvite-cinematic .font-serif{font-family:"Cormorant Garamond",Georgia,serif}.pinvite-cinematic .cine-script{font-family:"Pinyon Script",cursive}`}</style>
      <div
        style={rootStyle}
        className={`invitation-theme pinvite-cinematic relative w-full bg-[#0B0B0B] font-sans text-[#F5F0E8] ${
          embedded
            ? `flex flex-col overflow-hidden ${previewView ? "" : "h-full min-h-[34rem]"}`
            : "min-h-[100dvh]"
        }`}
      >
        {editing && !previewView && (
          <div className="relative z-[90] flex shrink-0 items-center gap-1 border-b border-[#C6A56B]/10 bg-[#F5F0E8]/95 px-2 py-1 text-[10px] uppercase tracking-widest">
            <button
              type="button"
              onPointerDown={(e) => e.stopPropagation()}
              onClick={() => setOpened(false)}
              className={`px-3 py-1 ${!opened ? "bg-[#C6A56B] text-[#0B0B0B]" : ""}`}
            >
              Cover
            </button>
            <button
              type="button"
              onPointerDown={(e) => e.stopPropagation()}
              onClick={() => setOpened(true)}
              className={`px-3 py-1 ${opened ? "bg-[#C6A56B] text-[#0B0B0B]" : ""}`}
            >
              Isi Undangan
            </button>
          </div>
        )}

        {editing && issues.length > 0 && (
          <p
            role="status"
            className="relative z-[90] shrink-0 bg-[#C6A56B] px-3 py-2 text-[11px] text-[#0B0B0B]"
          >
            Periksa data: {issues.join(" · ")}
          </p>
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
            onError={() => {
              setMusicError("Musik tidak tersedia saat ini.");
              setPlaying(false);
            }}
          />
        )}

        <div
          ref={scrollerRef}
          tabIndex={-1}
          role={embedded ? undefined : "main"}
          aria-label="Isi undangan"
          className={
            embedded
              ? "cn-scroll relative min-h-0 flex-1 overflow-y-auto overscroll-contain outline-none"
              : "cn-page relative outline-none"
          }
        >
          {(opened || !embedded) && (
            <Content
              p={p}
              root={scrollerRef}
              embedded={embedded}
              editing={editing}
              opened={opened}
              backend={backend ?? demoBackend}
              previewDemo={previewDemo}
              onNavigate={navigate}
            />
          )}
        </div>

        {opened && (
          <>
            {(!editing || !!previewView) && (
              <CinematicNav
                root={scrollerRef}
                embedded={embedded}
                hasStory={!!p.stories.length}
                hasGallery={!!p.gallery.length}
                hasRsvp={!publicForms || publicForms.rsvpEnabled || publicForms.wishesEnabled}
                onNavigate={navigate}
              />
            )}
            {p.musicSrc && !embedded && (
              <CinematicMusic
                playing={playing}
                onToggle={toggleMusic}
                title={p.musicTitle}
                embedded={embedded}
              />
            )}
            {musicError && (
              <p
                role="status"
                className={`${embedded ? "absolute" : "fixed"} inset-x-4 top-4 z-50 mx-auto max-w-sm bg-[#171513]/95 px-4 py-3 text-center text-xs text-[#F5F0E8]`}
              >
                {musicError}
              </p>
            )}
          </>
        )}

        <AnimatePresence>
          {!opened && <CinematicCover p={p} onOpen={handleOpen} embedded={embedded} />}
        </AnimatePresence>
      </div>
    </MotionConfig>
  );
}
