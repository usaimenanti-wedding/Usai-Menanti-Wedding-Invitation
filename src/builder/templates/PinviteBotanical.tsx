import { displayTemplateBrand } from "@/lib/kb/catalogMetadata";
import { useCallback, useEffect, useId, useMemo, useRef, useState } from "react";
import type { ReactNode, RefObject } from "react";
import { motion, AnimatePresence, MotionConfig } from "framer-motion";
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
  X,
  Camera,
  Gift,
  BookHeart,
  ArrowUpRight,
  Check,
  Radio,
  Flower2,
  Users,
  MessageCircle,
  ArrowDown,
} from "lucide-react";
import {
  usePublicActions,
  usePreviewView,
  usePreviewViewChange,
} from "@/components/public/PreviewView";
import { GuestName } from "@/components/public/GuestName";
import "./PinviteBotanical.css";
import { useBotanicalScroll } from "./BotanicalScroll";

/* ────────────────────────────────────────────────────────────────
   PINVITE BOTANICAL — undangan pernikahan hijau sage, krem, dan lengkung lembut.
   Kontrak data lama tetap kompatibel (semua field baru opsional).

   Prinsip tata letak (agar tidak ada yang terpotong):
   • Sampul bisa di-scroll bila layar pendek (min-h-full, bukan h-full).
   • Mode editor/preview memakai kolom scroll sendiri (seperti Cinematic).
   • Teks besar memakai clamp() + overflow-wrap, grid anak memakai min-w-0.
   ──────────────────────────────────────────────────────────────── */

export type BotanicalWish = { name: string; time: string; text: string };
export type BotanicalRsvpSubmission = {
  requestId: string;
  name: string;
  text: string;
  attendance: "Hadir" | "Tidak Hadir" | "Masih Ragu";
  guests: number;
};
/** Resolve hanya setelah data tersimpan permanen di server. Jangan taruh service-role key di browser. */
export interface BotanicalInvitationBackend {
  submit: (entry: BotanicalRsvpSubmission) => Promise<void>;
  listWishes: () => Promise<BotanicalWish[]>;
  subscribe?: (refresh: () => void) => () => void;
}

type EventInfo = { date: string; time: string; venue: string; address: string; mapsUrl: string };
type Story = { chapter?: string; title: string; text: string };
type Account = { bank: string; logo?: string; number: string; name: string };
type RegistryItem = { image: string; title: string; price: string };

export interface PinviteBotanicalProps {
  // Field bawaan template Botanical lama — dipertahankan agar editor tetap kompatibel.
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
  heroImage?: string;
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
  wishes?: BotanicalWish[];
  accounts?: Account[];
  giftAddress?: string;
  giftName?: string;
  giftWhatsApp?: string;
  giftRegistry?: RegistryItem[];
  musicSrc?: string;
  musicTitle?: string;
  brand?: string;
}

type PinviteBotanicalResolvedProps = PinviteBotanicalProps & {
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
  wishes: BotanicalWish[];
  accounts: Account[];
  giftRegistry: RegistryItem[];
};

export const defaultPinviteBotanicalProps: PinviteBotanicalResolvedProps = {
  guestName: "Tamu Undangan",
  coverImage: "/template-media/botanical/couple-garden-v1.jpg",
  heroImage: "/template-media/botanical/walk-garden-v1.jpg",
  groom: "Mahesa",
  bride: "Lintang",
  groomFull: "Mahesa Adyatama",
  brideFull: "Lintang Apsari",
  groomParents: "Putra pertama dari\nBapak Damar Santosa\n& Ibu Niken Widyastuti",
  brideParents: "Putri kedua dari\nBapak Pranoto Wicaksana\n& Ibu Retno Puspitasari",
  groomIg: "",
  brideIg: "",
  groomPhoto: "/template-media/botanical/groom-garden-v1.jpg",
  bridePhoto: "/template-media/botanical/bride-garden-v1.jpg",
  dateLong: "14 Februari 2027",
  dateShort: "14/02",
  year: "2027",
  targetDate: "2027-02-14T08:00:00+07:00",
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
  dresscodeColors: ["#23382b", "#454545", "#a5a5a5", "#f6f1e7"],
  gallery: [
    "/template-media/botanical/couple-garden-v1.jpg",
    "/template-media/botanical/seated-garden-v1.jpg",
    "/template-media/botanical/bride-garden-v1.jpg",
    "/template-media/botanical/groom-garden-v1.jpg",
    "/template-media/botanical/walk-garden-v1.jpg",
    "/template-media/botanical/details-garden-v1.jpg",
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
    { bank: "BCA", number: "5725708099", name: "Mahesa Adyatama" },
    { bank: "SeaBank", number: "5706709876", name: "Lintang Apsari" },
  ],
  giftName: "Lintang Apsari",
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
  musicSrc: "/template-audio/rimbun-kasih/titik-nadir.mp3",
  musicTitle: "Kahitna feat. Monita Tahalea — Titik Nadir",
  brand: "Usai Menanti",
};

/* ── helpers ───────────────────────────────────────────────────── */

const pad = (n: number) => String(n).padStart(2, "0");

const defined = <T extends object>(o?: T): Partial<T> =>
  Object.fromEntries(
    Object.entries(o ?? {}).filter(([, v]) => v !== undefined && v !== null),
  ) as Partial<T>;

/** Gabungkan data dengan default; nilai undefined/null tidak menimpa default (mencegah crash .map). */
function resolveProps(data?: Partial<PinviteBotanicalProps>): PinviteBotanicalResolvedProps {
  const d = defaultPinviteBotanicalProps;
  return {
    ...d,
    ...defined(data),
    heroImage: data?.heroImage ?? data?.coverImage ?? d.heroImage,
    akad: { ...d.akad, ...defined(data?.akad) },
    resepsi: { ...d.resepsi, ...defined(data?.resepsi) },
  } as PinviteBotanicalResolvedProps;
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

function buildCalendarUrl(p: PinviteBotanicalResolvedProps) {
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

function useBotanicalCountdown(target: string) {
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

function useWishes(
  initial: BotanicalWish[],
  backend: BotanicalInvitationBackend | undefined,
  editing: boolean,
) {
  const live = !!backend && !editing;
  const [wishes, setWishes] = useState<BotanicalWish[]>(live ? [] : initial);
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
  dark = false,
  className = "",
}: {
  children: ReactNode;
  dark?: boolean;
  className?: string;
}) {
  return (
    <p
      className={`text-[10px] uppercase tracking-[0.42em] ${dark ? "text-[#f6f1e7]/55" : "text-[#23382b]/50"} ${className}`}
    >
      {children}
    </p>
  );
}

function Section({
  id,
  children,
  dark = false,
  className = "",
  bg,
}: {
  id?: string;
  children: ReactNode;
  dark?: boolean;
  className?: string;
  bg?: ReactNode;
}) {
  return (
    <section
      id={id}
      tabIndex={id ? -1 : undefined}
      className={`bt-section relative scroll-mt-2 px-5 py-20 outline-none md:px-10 md:py-28 ${bg ? "overflow-hidden" : ""} ${
        dark ? "bg-[#23382b] text-[#f6f1e7]" : "bg-[#f6f1e7] text-[#23382b]"
      } ${className}`}
    >
      {bg}
      <div className="bt-section-inner relative z-10 mx-auto w-full max-w-5xl">{children}</div>
    </section>
  );
}

const FIELD =
  "w-full rounded-none border-0 border-b border-[#23382b]/30 bg-transparent px-0 py-3 text-base text-[#23382b] outline-none transition placeholder:text-[#23382b]/35 focus:border-[#23382b] disabled:opacity-50";
const LABEL = "block text-[10px] uppercase tracking-[0.3em] text-[#23382b]/55";

/* ── cover ─────────────────────────────────────────────────────── */

function Leaf({ className = "" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 120 24"
      className={className}
      fill="none"
      stroke="currentColor"
      strokeWidth="1"
      aria-hidden="true"
    >
      <path d="M2 12h44M74 12h44" />
      <path d="M60 4c6 3 8 9 0 16-8-7-6-13 0-16Z" />
      <path d="M50 12c3-4 6-4 8-2M70 12c-3-4-6-4-8-2" />
    </svg>
  );
}

/** Lightweight vector foliage stays crisp at any screen size. */
function BotanicalSprig({ className = "" }: { className?: string }) {
  // Every leaf begins exactly on a node of the continuous stem below.
  const leaves = [
    { x: 108, y: 340, angle: -70, length: 78 },
    { x: 108, y: 282, angle: 65, length: 96 },
    { x: 116, y: 230, angle: -64, length: 100 },
    { x: 111, y: 174, angle: 65, length: 95 },
    { x: 122, y: 116, angle: -64, length: 83 },
    { x: 139, y: 60, angle: 58, length: 63 },
    { x: 148, y: 28, angle: -42, length: 27 },
    { x: 148, y: 28, angle: 18, length: 23 },
  ];
  return (
    <svg
      viewBox="0 0 220 360"
      fill="none"
      stroke="currentColor"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={`bt-sprig ${className}`}
      aria-hidden="true"
    >
      <path
        d="M108 340 C100 321 102 300 108 282 C113 265 116 248 116 230 C116 212 110 194 111 174 C112 154 117 134 122 116 C128 96 133 78 139 60 C143 49 146 38 148 28"
        strokeWidth="1.15"
      />
      {leaves.map(({ x, y, angle, length }, index) => (
        <g key={index} transform={`translate(${x} ${y}) rotate(${angle}) scale(${length / 84})`}>
          <path
            d="M0 0 C21 -18 24 -53 0 -84 C-19 -55 -22 -22 0 0Z"
            fill="currentColor"
            fillOpacity=".12"
            strokeWidth=".85"
          />
          <path d="M0 0 Q3 -42 0 -84" strokeWidth=".55" opacity=".7" />
        </g>
      ))}
    </svg>
  );
}

function BotanicalCover({
  p,
  onOpen,
  embedded,
}: {
  p: PinviteBotanicalResolvedProps;
  onOpen: () => void;
  embedded: boolean;
}) {
  return (
    <motion.div
      role="region"
      aria-label="Sampul undangan"
      initial={{ opacity: 1 }}
      exit={{ opacity: 0, y: -24 }}
      transition={{ duration: 0.85, ease: [0.22, 1, 0.36, 1] }}
      className={`bt-cover ${embedded ? "absolute" : "fixed"} inset-0 z-[80] overflow-y-auto overscroll-contain bg-[#f6f1e7] text-[#23382b]`}
    >
      <BotanicalSprig className="bt-cover-sprig bt-cover-sprig-left" />
      <BotanicalSprig className="bt-cover-sprig bt-cover-sprig-right" />
      <div className="bt-cover-layout">
        <div className="bt-cover-photo">
          <div className="bt-cover-photo-inner">
            {p.coverVideo ? (
              <video
                src={p.coverVideo}
                poster={p.coverImage}
                autoPlay
                muted
                loop
                playsInline
                className="bt-photo-drift"
              />
            ) : p.coverImage ? (
              <img
                src={p.coverImage}
                alt={`Pernikahan ${p.groom} dan ${p.bride}`}
                fetchPriority="high"
                className="bt-photo-drift"
              />
            ) : (
              <Flower2 size={64} aria-hidden="true" />
            )}
          </div>
          <span className="bt-photo-caption">A love that grows</span>
        </div>
        <div className="bt-cover-copy">
          <Eyebrow>The Wedding of</Eyebrow>
          <h1 className="bt-cover-names font-serif">
            <span>{p.groom}</span>
            <i>&amp;</i>
            <span>{p.bride}</span>
          </h1>
          <Leaf className="mx-auto w-28 text-[#6b8f71]" />
          <p className="bt-cover-date">{p.dateLong}</p>
          <div className="bt-cover-recipient">
            <GuestName placeholder={p.guestName} />
          </div>
          <p className="bt-cover-message">
            Dengan penuh rasa syukur, kami mengundang Anda untuk menjadi bagian dari hari istimewa
            kami.
          </p>
          <button type="button" onClick={onOpen} className="bt-open-button">
            <BookHeart size={17} aria-hidden="true" />
            <span>Buka Undangan</span>
            <ArrowUpRight size={18} aria-hidden="true" />
          </button>
        </div>
      </div>
    </motion.div>
  );
}

/* ── music, nav, toast ─────────────────────────────────────────── */

const NAV = [
  { id: "opening", label: "Pembuka", icon: Flower2 },
  { id: "mempelai", label: "Mempelai", icon: Users },
  { id: "story", label: "Cerita", icon: BookHeart },
  { id: "event", label: "Acara", icon: Calendar },
  { id: "gallery", label: "Galeri", icon: Camera },
  { id: "rsvp", label: "Ucapan", icon: MessageCircle },
];

function BotanicalNav({
  root,
  embedded,
  hasStory,
  onNavigate,
}: {
  root: RefObject<HTMLDivElement | null>;
  embedded: boolean;
  hasStory: boolean;
  onNavigate: (id: string) => void;
}) {
  const [active, setActive] = useState("opening");
  const items = NAV.filter((item) => item.id !== "story" || hasStory);
  useEffect(() => {
    const container = root.current;
    if (!container) return;
    let frame = 0;
    const update = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        const top = embedded ? container.getBoundingClientRect().top : 0;
        const height = embedded ? container.clientHeight : window.innerHeight;
        let current = "opening";
        for (const item of NAV) {
          const section = container.querySelector<HTMLElement>(`#${item.id}`);
          if (section && section.getBoundingClientRect().top <= top + height * 0.38)
            current = item.id;
        }
        setActive(current);
      });
    };
    const target = embedded ? container : window;
    target.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    update();
    return () => {
      cancelAnimationFrame(frame);
      target.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
    };
  }, [embedded, root, hasStory]);
  const go = (id: string) => {
    onNavigate(id);
    setActive(id);
  };
  return (
    <div
      className={`bt-navigation-wrap ${embedded ? "bt-navigation-embedded" : "bt-navigation-fixed"}`}
    >
      <nav className="bt-navigation" aria-label="Navigasi undangan">
        {items.map(({ id, label, icon: Icon }) => (
          <button
            key={id}
            type="button"
            onClick={() => go(id)}
            aria-current={active === id ? "location" : undefined}
          >
            <Icon size={18} strokeWidth={1.5} aria-hidden="true" />
            <span>{label}</span>
          </button>
        ))}
      </nav>
    </div>
  );
}

function BotanicalMusic({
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
      className={`${embedded ? "absolute" : "fixed"} top-[max(1rem,env(safe-area-inset-top))] right-4 z-40 grid h-11 w-11 place-items-center rounded-full border border-[#f6f1e7]/30 bg-[#23382b] text-[#f6f1e7] shadow-xl transition hover:bg-neutral-800 md:top-6 md:right-6`}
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
        className="mt-4 inline-flex min-h-10 items-center gap-2 border border-[#23382b] px-4 py-2 text-[9px] uppercase tracking-[0.2em] transition hover:bg-[#23382b] hover:text-[#f6f1e7]"
      >
        {state === "done" ? <Check size={13} /> : <Copy size={13} />}
        {state === "done" ? "Tersalin" : label}
      </button>
      <p role="status" className="mt-2 text-xs text-[#23382b]/60">
        {state === "error"
          ? "Tidak dapat menyalin otomatis. Pilih dan salin teks di atas secara manual."
          : ""}
      </p>
    </>
  );
}

function CoupleCard({
  label,
  num,
  full,
  short,
  parents,
  photo,
  ig,
}: {
  label: string;
  num: string;
  full: string;
  short: string;
  parents: string;
  photo: string;
  ig?: string;
}) {
  const handle = igHandle(ig);
  return (
    <Reveal>
      <div className="mb-3 flex items-center justify-between text-[9px] uppercase tracking-[0.35em] text-[#f6f1e7]/50">
        <span>{label}</span>
        <span>{num}</span>
      </div>
      <div className="bt-couple-photo aspect-[4/5] overflow-hidden bg-[#f6f1e7]/10 rounded-2xl">
        {photo ? (
          <img
            loading="lazy"
            decoding="async"
            src={photo}
            alt={full}
            className="h-full w-full object-cover transition duration-700 hover:scale-[1.03] hover:-0"
          />
        ) : (
          <div
            className="grid h-full w-full place-items-center font-serif text-7xl text-[#f6f1e7]/30"
            aria-hidden="true"
          >
            {short.slice(0, 1)}
          </div>
        )}
      </div>
      <h3 className="mt-6 font-serif text-3xl font-light leading-tight md:text-4xl [overflow-wrap:anywhere]">
        {full}
      </h3>
      <p className="mt-3 whitespace-pre-line text-xs leading-6 text-[#f6f1e7]/60 [overflow-wrap:anywhere]">
        {parents}
      </p>
      {handle && (
        <a
          href={`https://instagram.com/${encodeURIComponent(handle)}`}
          target="_blank"
          rel="noreferrer"
          className="mt-4 inline-flex min-h-10 items-center gap-2 text-[10px] uppercase tracking-[0.2em] text-[#f6f1e7]/80 underline-offset-4 hover:underline"
        >
          <AtSign size={13} /> {handle}
        </a>
      )}
    </Reveal>
  );
}

function EventCard({ label, e }: { label: string; e: EventInfo }) {
  return (
    <Reveal className="h-full">
      <article className="bt-event-card h-full border border-[#f6f1e7]/25 p-6 md:p-8">
        <div className="bt-event-label">
          <Eyebrow dark>{label}</Eyebrow>
          <Flower2 size={20} strokeWidth={1} aria-hidden="true" />
        </div>
        <h3 className="mt-5 font-serif text-3xl font-light leading-tight [overflow-wrap:anywhere]">
          {e.venue}
        </h3>
        <p className="mt-4 text-sm text-[#f6f1e7]/70">{e.date}</p>
        <p className="mt-1 font-serif text-2xl [overflow-wrap:anywhere]">{e.time}</p>
        <p className="mt-4 text-xs leading-6 text-[#f6f1e7]/55 [overflow-wrap:anywhere]">
          {e.address}
        </p>
        <a
          href={mapsHref(e)}
          target="_blank"
          rel="noreferrer"
          className="bt-event-map mt-6 inline-flex min-h-10 items-center gap-2 bg-[#f6f1e7] px-4 py-3 text-[9px] uppercase tracking-[0.25em] text-[#23382b] transition hover:bg-[#f6f1e7]/85"
        >
          <MapPin size={13} /> Buka Maps <ArrowUpRight size={13} />
        </a>
      </article>
    </Reveal>
  );
}

function RsvpForm({
  backend,
  editing,
  onSubmitted,
  previewDemo = false,
}: {
  backend?: BotanicalInvitationBackend;
  editing: boolean;
  onSubmitted: () => Promise<void>;
  previewDemo?: boolean;
}) {
  const uid = useId();
  const [busy, setBusy] = useState(false);
  const [status, setStatus] = useState<{ ok: boolean; text: string } | null>(null);
  const [attendance, setAttendance] = useState<BotanicalRsvpSubmission["attendance"]>("Hadir");
  const requestId = useRef<string | null>(null);
  const inFlight = useRef(false);
  const enabled = !!backend && !editing;
  const note = previewDemo
    ? "Mode contoh — coba formulir ini. Konfirmasi dan ucapan hanya tampil di pratinjau ini, tidak dikirim ke penyelenggara."
    : editing
      ? "Pratinjau editor — pengiriman dinonaktifkan."
      : !backend
        ? "Konfirmasi online belum diaktifkan untuk undangan ini."
        : "Konfirmasi Anda disimpan oleh penyelenggara. Ucapan dapat tampil untuk tamu lain.";

  return (
    <form
      className="space-y-5 border border-[#23382b]/20 p-5 md:p-7"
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
        const entry: BotanicalRsvpSubmission = {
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
              ? "Contoh konfirmasi diterima. Ucapan Anda tampil di bawah; data ini tidak dikirim."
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
      <p className="text-xs leading-6 text-[#23382b]/55">{note}</p>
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
            onChange={(e) => setAttendance(e.target.value as BotanicalRsvpSubmission["attendance"])}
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
          className="inline-flex min-h-12 w-full items-center justify-center gap-2 bg-[#23382b] px-5 py-4 text-[10px] uppercase tracking-[0.3em] text-[#f6f1e7] transition hover:bg-neutral-800 disabled:opacity-50"
        >
          {busy ? "Menyimpan…" : "Kirim konfirmasi"} {!busy && <ArrowUpRight size={14} />}
        </button>
      </fieldset>
      <p role="status" className={`text-sm ${status?.ok ? "text-[#23382b]" : "text-red-700"}`}>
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
    <article className="space-y-4 border border-[#23382b]/20 p-5">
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
      <p className="text-xs leading-6 text-[#23382b]/55">
        WhatsApp akan terbuka; periksa pesan sebelum mengirim ke penyelenggara.
      </p>
      {name.trim() && gift.trim() && (
        <a
          href={`https://wa.me/${phone}?text=${encodeURIComponent(message)}`}
          target="_blank"
          rel="noreferrer"
          className="inline-flex min-h-10 items-center gap-2 bg-[#23382b] px-5 py-3 text-[9px] uppercase tracking-[0.25em] text-[#f6f1e7]"
        >
          Konfirmasi via WhatsApp <ArrowUpRight size={13} />
        </a>
      )}
    </article>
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
      onClick={(e) => {
        if (e.target === e.currentTarget) onChange(null);
      }}
      onKeyDown={(e) => {
        if (e.key === "ArrowRight") move(1);
        if (e.key === "ArrowLeft") move(-1);
      }}
      className="m-0 h-full max-h-none w-full max-w-none border-0 bg-[#23382b]/95 p-4 text-[#f6f1e7] backdrop:bg-[#23382b] open:flex open:flex-col open:items-center open:justify-center open:gap-4"
    >
      <button
        type="button"
        autoFocus
        onClick={() => onChange(null)}
        aria-label="Tutup galeri"
        className="absolute right-3 top-3 grid h-11 w-11 place-items-center text-[#f6f1e7]"
      >
        <X size={22} />
      </button>
      {index !== null && items[index] && (
        <img
          src={items[index]}
          alt={`Foto pernikahan ${index + 1}`}
          className="max-h-[78dvh] max-w-full object-contain"
        />
      )}
      <div className="flex items-center gap-5 text-xs tracking-[0.2em]">
        <button
          type="button"
          onClick={() => move(-1)}
          aria-label="Foto sebelumnya"
          className="grid h-11 w-11 place-items-center"
        >
          <ChevronLeft size={24} />
        </button>
        <span aria-live="polite">
          {index !== null ? index + 1 : 0} / {items.length}
        </span>
        <button
          type="button"
          onClick={() => move(1)}
          aria-label="Foto berikutnya"
          className="grid h-11 w-11 place-items-center"
        >
          <ChevronRight size={24} />
        </button>
      </div>
    </dialog>
  );
}

/* ── main invitation content ───────────────────────────────────── */

function Content({
  p,
  embedded,
  editing,
  opened,
  backend,
  previewDemo = false,
  onNavigate,
}: {
  p: PinviteBotanicalResolvedProps;
  embedded: boolean;
  editing: boolean;
  opened: boolean;
  backend?: BotanicalInvitationBackend;
  previewDemo?: boolean;
  onNavigate: (id: string) => void;
}) {
  const publicActions = usePublicActions();
  const cd = useBotanicalCountdown(p.targetDate);
  const calendarUrl = useMemo(() => buildCalendarUrl(p), [p]);
  const [lightbox, setLightbox] = useState<number | null>(null);
  const [shown, setShown] = useState(6);
  const { wishes, loading, error, refresh } = useWishes(p.wishes, backend, editing);
  const stories = p.stories;
  const separateHero = !!p.heroImage && p.heroImage !== p.coverImage;

  return (
    <>
      {/* OPENING */}
      <Section
        id="opening"
        dark
        className="bt-opening flex items-center min-h-[100dvh]"
        bg={
          <>
            {(p.heroImage || p.coverImage) && (
              <img
                src={p.heroImage || p.coverImage}
                alt=""
                className={`bt-opening-photo ${separateHero ? "bt-opening-wide" : ""} absolute inset-0 h-full w-full object-cover`}
              />
            )}
            {separateHero && p.coverImage && (
              <img
                src={p.coverImage}
                alt=""
                className="bt-opening-photo bt-opening-portrait absolute inset-0 h-full w-full object-cover"
              />
            )}
            <div className="bt-opening-shade absolute inset-0" />
          </>
        }
      >
        <div key={opened ? "open" : "closed"} className="w-full">
          <div className="mb-10 flex items-center justify-between gap-4 border-b border-[#f6f1e7]/20 pb-3 text-[9px] uppercase tracking-[0.3em] text-[#f6f1e7]/60">
            <span>Love, in full bloom</span>
            <span>
              {p.dateShort} — {p.year}
            </span>
          </div>
          <Reveal>
            <Eyebrow dark>The wedding of</Eyebrow>
          </Reveal>
          <Reveal delay={0.1}>
            <h2 className="bt-hero-names mt-8 font-serif font-light leading-[0.95] tracking-[-0.05em] text-[clamp(3rem,12vw,7rem)] [overflow-wrap:anywhere]">
              {p.groom}
              <span className="block italic text-[#c9d6c0]">&amp; {p.bride}</span>
            </h2>
          </Reveal>
          <Reveal delay={0.2}>
            <div className="mt-12 grid gap-8 border-t border-[#f6f1e7]/20 pt-6 md:grid-cols-2 [&>*]:min-w-0">
              <p className="max-w-md text-sm leading-7 text-[#f6f1e7]/75 [overflow-wrap:anywhere]">
                {p.ayat}
              </p>
              {p.ayatRef && (
                <p className="text-[10px] uppercase tracking-[0.3em] text-[#f6f1e7]/60 md:text-right">
                  {p.ayatRef}
                </p>
              )}
            </div>
          </Reveal>
          <a
            href="#mempelai"
            className="bt-next-section"
            onClick={(event) => {
              event.preventDefault();
              onNavigate("mempelai");
            }}
          >
            <span>Kenali kami lebih dekat</span>
            <ArrowDown size={17} aria-hidden="true" />
          </a>
        </div>
      </Section>

      {/* QUOTE */}
      <Section className="bt-quote">
        <BotanicalSprig className="bt-quote-sprig" />
        {p.quoteImage && (
          <img
            loading="lazy"
            decoding="async"
            src={p.quoteImage}
            alt=""
            className="mb-12 aspect-[16/9] w-full object-cover"
          />
        )}
        <div className="bt-split grid gap-8 md:grid-cols-[1fr_1.3fr] md:items-end [&>*]:min-w-0">
          <Reveal>
            <Eyebrow>A note to remember / 01</Eyebrow>
            <h2 className="mt-6 font-serif text-5xl font-light leading-[0.95] tracking-[-0.04em] md:text-6xl">
              Two lives.
              <br />
              <i>One story.</i>
            </h2>
          </Reveal>
          <Reveal delay={0.15}>
            {p.quote && (
              <p className="border-l border-[#23382b]/30 pl-5 font-serif text-2xl leading-snug md:text-3xl [overflow-wrap:anywhere]">
                {p.quote}
              </p>
            )}
            <p className="mt-5 max-w-md text-xs leading-6 text-[#23382b]/60">
              Dengan penuh rasa syukur, kami memohon doa restu untuk memulai perjalanan baru
              bersama.
            </p>
          </Reveal>
        </div>
      </Section>

      {/* COUPLE */}
      <Section id="mempelai" dark className="bt-couple">
        <div className="mb-12 flex items-end justify-between gap-4 border-b border-[#f6f1e7]/20 pb-5">
          <div>
            <Eyebrow dark>The people</Eyebrow>
            <h2 className="mt-4 font-serif text-4xl font-light tracking-[-0.04em] md:text-5xl">
              Meet the couple
            </h2>
          </div>
          <span className="shrink-0 text-xs text-[#f6f1e7]/50">01 — 02</span>
        </div>
        <div className="bt-couple-grid grid gap-12 md:grid-cols-2 [&>*]:min-w-0">
          <CoupleCard
            label="Groom"
            num="01"
            full={p.groomFull}
            short={p.groom}
            parents={p.groomParents}
            photo={p.groomPhoto}
            ig={p.groomIg}
          />
          <CoupleCard
            label="Bride"
            num="02"
            full={p.brideFull}
            short={p.bride}
            parents={p.brideParents}
            photo={p.bridePhoto}
            ig={p.brideIg}
          />
        </div>
      </Section>

      {/* STORY */}
      {!!stories.length && (
        <Section id="story" className="bt-story">
          <div className="bt-split grid gap-10 md:grid-cols-[0.7fr_1.3fr] [&>*]:min-w-0">
            <div>
              <Eyebrow>Our timeline</Eyebrow>
              <h2 className="mt-5 font-serif text-4xl font-light tracking-[-0.04em] md:text-5xl">
                How it
                <br />
                <i>happened.</i>
              </h2>
            </div>
            <div className="border-t border-[#23382b]/20">
              {stories.map((s, i) => (
                <Reveal key={`${s.title}-${i}`} delay={i * 0.06}>
                  <article className="grid gap-3 border-b border-[#23382b]/20 py-7 md:grid-cols-[90px_1fr] [&>*]:min-w-0">
                    <span className="text-xs uppercase tracking-[0.2em] text-[#23382b]/40">
                      {s.chapter || pad(i + 1)}
                    </span>
                    <div>
                      <h3 className="font-serif text-2xl [overflow-wrap:anywhere]">{s.title}</h3>
                      <p className="mt-3 max-w-xl text-sm leading-7 text-[#23382b]/65 [overflow-wrap:anywhere]">
                        {s.text}
                      </p>
                    </div>
                  </article>
                </Reveal>
              ))}
            </div>
          </div>
        </Section>
      )}

      {/* EVENT */}
      <Section id="event" dark className="bt-events">
        <div className="bt-split grid gap-10 md:grid-cols-[0.7fr_1.3fr] [&>*]:min-w-0">
          <div>
            <Eyebrow dark>Save the date</Eyebrow>
            <h2 className="mt-5 font-serif text-4xl font-light tracking-[-0.04em] md:text-5xl">
              The day
              <br />
              <i>we begin.</i>
            </h2>
            <p className="mt-5 text-sm text-[#f6f1e7]/60">{p.dateLong}</p>
            {p.saveTheDateQuote && (
              <p className="mt-4 max-w-sm text-xs leading-6 text-[#f6f1e7]/55">
                {p.saveTheDateQuote}
              </p>
            )}
          </div>
          <div>
            <div
              className="grid grid-cols-4 gap-2"
              role="timer"
              aria-label="Hitung mundur menuju acara"
            >
              {[
                { v: cd.d, l: "Days" },
                { v: cd.h, l: "Hours" },
                { v: cd.m, l: "Minutes" },
                { v: cd.s, l: "Seconds" },
              ].map((x) => (
                <div key={x.l} className="min-w-0 border border-[#f6f1e7]/25 px-1 py-5 text-center">
                  <div className="font-serif text-2xl tabular-nums sm:text-3xl md:text-4xl">
                    {pad(x.v)}
                  </div>
                  <div className="mt-2 text-[9px] uppercase tracking-[0.15em] text-[#f6f1e7]/50">
                    {x.l}
                  </div>
                </div>
              ))}
            </div>
            {calendarUrl && (
              <a
                href={calendarUrl}
                target="_blank"
                rel="noreferrer"
                className="mt-5 inline-flex min-h-10 items-center gap-2 border border-[#f6f1e7]/40 px-4 py-3 text-[9px] uppercase tracking-[0.25em] transition hover:bg-[#f6f1e7] hover:text-[#23382b]"
              >
                <Calendar size={13} /> Add to calendar
              </a>
            )}
          </div>
        </div>
        <div className="bt-events-grid mt-16 grid gap-5 md:grid-cols-2 [&>*]:min-w-0">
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
                <article className="h-full border border-[#23382b]/20 p-6">
                  <Eyebrow>Virtual photobooth</Eyebrow>
                  <p className="mt-4 text-sm leading-6 text-[#23382b]/65">
                    Bagikan kebahagiaan Anda dengan berfoto menggunakan bingkai eksklusif acara ini.
                  </p>
                  <a
                    href={p.photoboothUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="mt-5 inline-flex min-h-10 items-center gap-2 bg-[#23382b] px-4 py-3 text-[9px] uppercase tracking-[0.25em] text-[#f6f1e7]"
                  >
                    <Camera size={13} /> Mulai berfoto
                  </a>
                </article>
              </Reveal>
            )}
            {p.liveStream?.url && (
              <Reveal>
                <article className="h-full border border-[#23382b]/20 p-6">
                  <Eyebrow>Live streaming</Eyebrow>
                  <p className="mt-4 text-sm text-[#23382b]/75">{p.liveStream.date}</p>
                  <p className="font-serif text-2xl">{p.liveStream.time}</p>
                  <p className="mt-3 text-sm leading-6 text-[#23382b]/65">
                    Prosesi pernikahan akan kami tayangkan secara virtual.
                  </p>
                  <a
                    href={p.liveStream.url}
                    target="_blank"
                    rel="noreferrer"
                    className="mt-5 inline-flex min-h-10 items-center gap-2 bg-[#23382b] px-4 py-3 text-[9px] uppercase tracking-[0.25em] text-[#f6f1e7]"
                  >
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
          <div className="bt-split grid gap-8 md:grid-cols-2 md:items-center [&>*]:min-w-0">
            <div>
              <Eyebrow>Dress code</Eyebrow>
              <h2 className="mt-5 font-serif text-4xl font-light md:text-5xl">
                Monochrome
                <br />
                <i>is timeless.</i>
              </h2>
              <p className="mt-4 max-w-sm text-sm leading-6 text-[#23382b]/60">
                Kami mengundang para tamu untuk memilih nuansa netral yang sederhana dan elegan.
              </p>
            </div>
            <div className="grid grid-cols-[repeat(auto-fit,minmax(4rem,1fr))] gap-3">
              {p.dresscodeColors.map((color, i) => (
                <div key={`${color}-${i}`}>
                  <div
                    role="img"
                    aria-label={`Warna ${color}`}
                    className="aspect-square border border-[#23382b]/10"
                    style={{ backgroundColor: color }}
                  />
                  <p className="mt-2 break-all text-[9px] uppercase tracking-wider text-[#23382b]/50">
                    {color}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </Section>
      )}

      {/* GALLERY */}
      <Section id="gallery" dark className="bt-gallery">
        <div className="mb-10 grid gap-4 md:grid-cols-2 md:items-end [&>*]:min-w-0">
          <div>
            <Eyebrow dark>Selected frames / {pad(p.gallery.length)}</Eyebrow>
            <h2 className="mt-5 font-serif text-5xl font-light tracking-[-0.04em] md:text-6xl">
              The gallery.
            </h2>
          </div>
          {(p.galleryQuote || p.quote) && (
            <p className="max-w-sm text-sm leading-6 text-[#f6f1e7]/60 md:justify-self-end">
              {p.galleryQuote || p.quote}
            </p>
          )}
        </div>
        {p.galleryVideoUrl && (
          <video
            controls
            preload="none"
            playsInline
            aria-label="Video pernikahan"
            src={p.galleryVideoUrl}
            className="mb-3 aspect-video w-full bg-[#23382b] object-contain"
          />
        )}
        <div className="bt-gallery-grid">
          {p.gallery.map((src, i) => (
            <Reveal
              key={`${src}-${i}`}
              delay={(i % 3) * 0.05}
              className={`bt-gallery-item bt-gallery-item-${i % 6}`}
            >
              <button
                type="button"
                onClick={() => setLightbox(i)}
                aria-label={`Buka foto ${i + 1}`}
                className="bt-gallery-frame group relative block w-full overflow-hidden bg-[#f6f1e7]/10"
              >
                <img
                  loading="lazy"
                  decoding="async"
                  src={src}
                  alt={`Foto pasangan ${i + 1}`}
                  style={{
                    objectPosition:
                      src === defaultPinviteBotanicalProps.heroImage ? "76% center" : "center",
                  }}
                  className="h-full w-full object-cover transition duration-700 group-hover:scale-105 group-hover:-0"
                />
                <span className="bt-frame-number">{pad(i + 1)}</span>
                <span className="bt-frame-open" aria-hidden="true">
                  <ArrowUpRight size={18} />
                </span>
              </button>
            </Reveal>
          ))}
        </div>
        <Lightbox items={p.gallery} index={lightbox} onChange={setLightbox} />
      </Section>

      {/* RSVP */}
      <Section id="rsvp" className="bt-rsvp">
        {publicActions ? (
          <div className="text-center">
            <Eyebrow>RSVP</Eyebrow>
            <h2 className="mt-5 font-serif text-4xl font-light md:text-5xl">
              Will you <i>join us?</i>
            </h2>
            <a
              href="#guest-actions"
              className="mt-8 inline-flex min-h-11 items-center gap-2 border border-[#23382b] px-6 py-3 text-[10px] uppercase tracking-[0.3em] transition hover:bg-[#23382b] hover:text-[#f6f1e7]"
            >
              Konfirmasi kehadiran &amp; ucapan <ArrowUpRight size={14} />
            </a>
          </div>
        ) : (
          <div className="bt-split grid gap-8 md:grid-cols-[0.8fr_1.2fr] [&>*]:min-w-0">
            <div>
              <Eyebrow>RSVP</Eyebrow>
              <h2 className="mt-5 font-serif text-4xl font-light md:text-5xl">
                Will you
                <br />
                <i>join us?</i>
              </h2>
              <p className="mt-4 text-sm leading-6 text-[#23382b]/60">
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

      {/* WISHES */}
      {!publicActions && (
        <Section dark>
          <div className="mx-auto max-w-2xl text-center">
            <Eyebrow dark>Best wishes</Eyebrow>
            <h2 className="mt-5 font-serif text-4xl font-light md:text-5xl">Words to keep.</h2>
            <p className="mx-auto mt-4 max-w-md text-sm leading-6 text-[#f6f1e7]/60">
              Terima kasih atas doa dan harapan baik untuk perjalanan kami.
            </p>
          </div>
          <div className="mx-auto mt-10 max-w-2xl space-y-3">
            {error && (
              <div
                role="status"
                className="flex flex-wrap items-center justify-between gap-3 border border-[#f6f1e7]/20 p-4 text-xs text-[#f6f1e7]/70"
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
              <p role="status" className="text-center text-xs text-[#f6f1e7]/50">
                Memuat ucapan…
              </p>
            )}
            {!loading && !wishes.length && (
              <p className="text-center text-sm text-[#f6f1e7]/50">
                Belum ada ucapan. Jadilah yang pertama.
              </p>
            )}
            {wishes.slice(0, shown).map((w, i) => (
              <article key={`${w.name}-${i}`} className="border border-[#f6f1e7]/20 p-5">
                <div className="flex items-baseline justify-between gap-4">
                  <h3 className="min-w-0 font-serif text-xl [overflow-wrap:anywhere]">{w.name}</h3>
                  <span className="shrink-0 text-[10px] text-[#f6f1e7]/40">{w.time}</span>
                </div>
                <p className="mt-3 whitespace-pre-wrap text-sm leading-6 text-[#f6f1e7]/70 [overflow-wrap:anywhere]">
                  {w.text}
                </p>
              </article>
            ))}
            {wishes.length > shown && (
              <div className="pt-2 text-center">
                <button
                  type="button"
                  onClick={() => setShown((n) => n + 6)}
                  className="min-h-10 border border-[#f6f1e7]/40 px-5 py-2 text-[9px] uppercase tracking-[0.25em] transition hover:bg-[#f6f1e7] hover:text-[#23382b]"
                >
                  Lihat lebih banyak
                </button>
              </div>
            )}
          </div>
        </Section>
      )}

      {/* GIFT */}
      <Section id="gift" className="bt-gift">
        <div className="bt-split grid gap-8 md:grid-cols-[0.8fr_1.2fr] [&>*]:min-w-0">
          <div>
            <Eyebrow>A kind gesture</Eyebrow>
            <h2 className="mt-5 font-serif text-4xl font-light md:text-5xl">
              Wedding
              <br />
              <i>gift.</i>
            </h2>
            <p className="mt-4 text-sm leading-6 text-[#23382b]/60">
              Doa restu Anda adalah hadiah terindah. Jika ingin berbagi tanda kasih, informasi
              berikut tersedia.
            </p>
          </div>
          <div className="space-y-3">
            {p.accounts.map((a, i) => (
              <Reveal key={`${a.bank}-${a.number}-${i}`}>
                <article className="rounded-2xl border border-[#23382b]/20 p-5">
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
                  <div className="mt-1 text-xs text-[#23382b]/55 [overflow-wrap:anywhere]">
                    a.n. {a.name}
                  </div>
                  <CopyButton value={a.number} label="Salin nomor rekening" />
                </article>
              </Reveal>
            ))}
            {p.giftAddress && (
              <Reveal>
                <article className="rounded-2xl border border-[#23382b]/20 p-5">
                  <div className="flex items-center gap-2 text-[10px] uppercase tracking-[0.3em]">
                    <Gift size={14} /> Kirim hadiah
                  </div>
                  {p.giftName && <p className="mt-3 text-sm">{p.giftName}</p>}
                  <p className="mt-2 whitespace-pre-line text-xs leading-6 text-[#23382b]/60 [overflow-wrap:anywhere]">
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
          <div className="mt-14 border-t border-[#23382b]/20 pt-8">
            <h3 className="font-serif text-3xl">Gift edit</h3>
            <div className="mt-5 grid grid-cols-2 gap-4 sm:grid-cols-3">
              {p.giftRegistry.map((item, i) => (
                <article key={`${item.title}-${i}`} className="min-w-0 border border-[#23382b]/15">
                  <div className="aspect-[4/3] overflow-hidden bg-[#23382b]/5 rounded-2xl">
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
                    <p className="mt-1 text-xs text-[#23382b]/50">{item.price}</p>
                  </div>
                </article>
              ))}
            </div>
          </div>
        )}
      </Section>

      {/* FOOTER */}
      <footer className="bt-footer bg-[#23382b] px-5 pb-24 pt-16 text-center text-[#f6f1e7] md:pb-28">
        <Reveal>
          <Heart size={18} className="mx-auto text-[#f6f1e7]/60" aria-hidden="true" />
          <p className="mt-6 text-[9px] uppercase tracking-[0.5em] text-[#f6f1e7]/50">
            Thank you for your attendance
          </p>
          <p className="mx-auto mt-5 max-w-md text-xs leading-6 text-[#f6f1e7]/60">
            Merupakan kebahagiaan dan kehormatan bagi kami apabila Bapak/Ibu/Saudara/i berkenan
            hadir dan memberikan doa restu.
          </p>
          <p className="mt-7 font-serif text-4xl font-light tracking-[-0.03em] [overflow-wrap:anywhere]">
            {p.groom} <i>&amp;</i> {p.bride}
          </p>
          <p className="mt-4 text-[10px] uppercase tracking-[0.25em] text-[#f6f1e7]/50">
            {p.dateLong}
          </p>
          <div className="mx-auto my-7 h-px w-12 bg-[#f6f1e7]/40" />
          <p className="text-[9px] uppercase tracking-[0.4em] text-[#f6f1e7]/35">
            {displayTemplateBrand(p.brand)}
          </p>
        </Reveal>
      </footer>
    </>
  );
}

/** In-memory only. Used exclusively by catalog previews, never published invitations. */
export function createBotanicalPreviewBackend(
  initial: BotanicalWish[],
): BotanicalInvitationBackend {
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

export function PinviteBotanical({
  data,
  editing = false,
  backend,
}: {
  data?: Partial<PinviteBotanicalProps>;
  editing?: boolean;
  backend?: BotanicalInvitationBackend;
}) {
  const p = useMemo(() => resolveProps(data), [data]);
  const previewView = usePreviewView();
  const changePreviewView = usePreviewViewChange();
  const embedded = editing || !!previewView;
  const previewDemo = !!previewView && !backend && !editing;
  const demoBackend = useMemo(
    () => (previewDemo ? createBotanicalPreviewBackend(p.wishes) : undefined),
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
  const navigate = useBotanicalScroll(scrollerRef, embedded, opened && !editing);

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
    const timer = window.setTimeout(() => el?.focus({ preventScroll: true }), 900);
    return () => window.clearTimeout(timer);
  }, [opened, editing]);

  useEffect(() => {
    if ((!opened || editing) && audioRef.current) audioRef.current.pause();
  }, [opened, editing]);

  // Play dipanggil sinkron dari klik agar tidak diblokir autoplay policy browser.
  const handleOpen = () => {
    setOpened(true);
    if (!embedded) window.scrollTo({ top: 0 });
    const el = audioRef.current;
    if (el && !editing) {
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

  // Embedded previews have their own scroll surface and must return to the beginning on open.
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
      <style>{`@import url("https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,300;0,400;1,300;1,400&display=swap");.pinvite-botanical .font-serif{font-family:"Cormorant Garamond",Georgia,serif}`}</style>
      <div
        style={rootStyle}
        className={`invitation-theme pinvite-botanical relative w-full bg-[#f6f1e7] font-sans text-[#23382b] ${
          embedded
            ? `flex flex-col overflow-hidden ${previewView ? "" : "h-full min-h-[34rem]"}`
            : "min-h-[100dvh]"
        }`}
      >
        {editing && !previewView && (
          <div className="relative z-[90] flex shrink-0 items-center gap-1 border-b border-[#23382b]/10 bg-[#f6f1e7]/95 px-2 py-1 text-[10px] uppercase tracking-widest">
            <button
              type="button"
              onPointerDown={(e) => e.stopPropagation()}
              onClick={() => setOpened(false)}
              className={`px-3 py-1 ${!opened ? "bg-[#23382b] text-[#f6f1e7]" : ""}`}
            >
              Cover
            </button>
            <button
              type="button"
              onPointerDown={(e) => e.stopPropagation()}
              onClick={() => setOpened(true)}
              className={`px-3 py-1 ${opened ? "bg-[#23382b] text-[#f6f1e7]" : ""}`}
            >
              Isi Undangan
            </button>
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
              ? "bt-scroll relative min-h-0 flex-1 overflow-y-auto overscroll-contain outline-none"
              : "bt-page relative outline-none"
          }
        >
          {(opened || !embedded) && (
            <Content
              p={p}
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
              <BotanicalNav
                root={scrollerRef}
                embedded={embedded}
                hasStory={!!p.stories.length}
                onNavigate={navigate}
              />
            )}
            {p.musicSrc && !editing && (
              <BotanicalMusic
                playing={playing}
                onToggle={toggleMusic}
                title={p.musicTitle}
                embedded={embedded}
              />
            )}
            {musicError && (
              <p
                role="status"
                className={`${embedded ? "absolute" : "fixed"} inset-x-4 top-4 z-50 mx-auto max-w-sm bg-[#23382b]/90 px-4 py-3 text-center text-xs text-[#f6f1e7]`}
              >
                {musicError}
              </p>
            )}
          </>
        )}

        <AnimatePresence>
          {!opened && <BotanicalCover p={p} onOpen={handleOpen} embedded={embedded} />}
        </AnimatePresence>
      </div>
    </MotionConfig>
  );
}
