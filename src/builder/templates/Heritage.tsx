import { displayTemplateBrand } from "@/lib/kb/catalogMetadata";
import { usePublicActions } from "@/components/public/PreviewView";
import { usePreviewView, usePreviewViewChange } from "@/components/public/PreviewView";
import { GuestName } from "@/components/public/GuestName";
import { useEffect, useRef, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Copy,
  MapPin,
  Calendar,
  Pause,
  Play,
  Heart,
  Instagram,
  ChevronLeft,
  ChevronRight,
  X,
  Camera,
  Gift,
  BookHeart,
  Home,
  Users,
} from "lucide-react";
export interface HeritageProps {
  // Cover
  guestName?: string;
  coverImage?: string;
  coverVideo?: string;
  // Couple
  groom: string;
  bride: string;
  groomFull: string;
  brideFull: string;
  groomParents: string;
  brideParents: string;
  groomIg?: string;
  brideIg?: string;
  groomPhoto: string;
  bridePhoto: string;
  // Date
  dateLong: string;          // e.g. "28 February 2027"
  dateShort: string;         // e.g. "28/02"
  year: string;              // e.g. "2027"
  targetDate: string;        // ISO
  // Quran
  ayat?: string;
  // Story
  stories: { title: string; text: string }[];
  // Event
  akad: { date: string; time: string; venue: string; address: string; mapsUrl: string };
  resepsi: { date: string; time: string; venue: string; address: string; mapsUrl: string };
  // Dresscode
  dresscodeColors?: string[];
  // Gallery
  gallery: string[];
  // Quote
  quote?: string;
  // Wishes
  wishes: { name: string; time: string; text: string }[];
  // Wedding gift
  accounts: { bank: string; logo?: string; number: string; name: string }[];
  giftAddress?: string;
  giftRegistry?: { image: string; title: string; price: string }[];
  // Music
  musicSrc?: string;
  musicTitle?: string;
  // Footer
  brand?: string;
}


// ─────────────────────────────────────────────────────────────────
// Palette: Deep Maroon #5b1a22 · Warm Ivory #f4ecdc · Antique Gold #b08d4a · Dark Brown #2e1d14

export const defaultHeritageProps: HeritageProps = {
  guestName: "Tamu Undangan",
  coverImage: "/template-photos/heritage/couple.jpg",
  groom: "Adhitama",
  bride: "Sekar",
  groomFull: "Adhitama Wicaksana",
  brideFull: "Sekar Ayuningtyas",
  groomParents: "Putra pertama dari\nBapak Surya Wicaksana\n&\nIbu Retno Wulandari",
  brideParents: "Putri kedua dari\nBapak Hartono Prasetyo\n&\nIbu Siti Rahayu",
  groomIg: "adhitama.w",
  brideIg: "sekar.ayu",
  groomPhoto: "/template-photos/heritage/groom.jpg",
  bridePhoto: "/template-photos/heritage/bride.jpg",
  dateLong: "12 September 2027",
  dateShort: "12/09",
  year: "2027",
  targetDate: "2027-09-12T08:00:00",
  ayat: "Dan di antara tanda-tanda kekuasaan-Nya ialah Dia menciptakan untukmu pasangan hidup dari jenismu sendiri supaya kamu mendapat ketenangan hati dan dijadikan-Nya kasih sayang di antara kamu. Sesungguhnya pada yang demikian itu benar-benar terdapat tanda-tanda bagi kaum yang berfikir.",
  stories: [
    {
      title: "Awal Bertemu",
      text: "Dipertemukan dalam sebuah acara keluarga, sapaan sederhana itu perlahan menjadi percakapan panjang yang tak ingin kami akhiri.",
    },
    {
      title: "Menjalin Hubungan",
      text: "Dengan restu kedua keluarga, kami belajar saling memahami, menghargai, dan tumbuh bersama dalam doa.",
    },
    {
      title: "Hari Pernikahan",
      text: "Dengan penuh syukur, kami menyatukan dua keluarga dalam ikatan suci pernikahan.",
    },
  ],
  akad: {
    date: "Minggu, 12 September 2027",
    time: "08.00 - 10.00 WIB",
    venue: "Pendopo Agung",
    address: "Jl. Kenanga No. 12, Yogyakarta, Daerah Istimewa Yogyakarta",
    mapsUrl: "https://maps.app.goo.gl/YbKzP4JY1Gjew5f8A",
  },
  resepsi: {
    date: "Minggu, 12 September 2027",
    time: "11.00 - 14.00 WIB",
    venue: "Pendopo Agung",
    address: "Jl. Kenanga No. 12, Yogyakarta, Daerah Istimewa Yogyakarta",
    mapsUrl: "https://maps.app.goo.gl/YbKzP4JY1Gjew5f8A",
  },
  dresscodeColors: ["#5b1a22", "#8a6b3b", "#d9c8a5", "#3a2a1f"],
  gallery: [
    "/template-photos/heritage/couple.jpg",
    "/template-photos/heritage/courtyard.jpg",
    "/template-photos/heritage/bride.jpg",
    "/template-photos/heritage/groom.jpg",
    "/template-photos/heritage/rings.jpg",
  ],
  quote: "“Dua insan, satu tujuan, dalam restu keluarga dan doa para leluhur.”",
  wishes: [
    {
      name: "Tio",
      time: "2 bulan lalu",
      text: "Selamat menempuh hidup baru! Semoga selalu dalam lindungan dan berkah-Nya.",
    },
    {
      name: "Bagas & Partner",
      time: "2 bulan lalu",
      text: "Semoga menjadi keluarga yang sakinah, mawaddah, warahmah.",
    },
  ],
  accounts: [
    { bank: "BCA", number: "5725708099", name: "Adhitama Wicaksana" },
    { bank: "Seabank", number: "5706709876", name: "Sekar Ayuningtyas" },
  ],
  giftAddress: "Jl. Kenanga No. 12, Yogyakarta, Daerah Istimewa Yogyakarta",
  giftRegistry: [
    {
      image: "https://images.unsplash.com/photo-1505693416388-ac5ce068fe85?w=600",
      title: "Dipan",
      price: "Rp1.000.000",
    },
    {
      image: "https://images.unsplash.com/photo-1556910103-1c02745aae4d?w=600",
      title: "Dispenser",
      price: "Rp900.000",
    },
  ],
  musicSrc: "/template-audio/heritage/cundamani.m4a",
  musicTitle: "Denny Caknan — Cundamani",
  brand: "Usai Menanti",
};

// ─────────────────────────────────────────────────────────────────
// Helpers

const serif = "'Cormorant Garamond','Playfair Display',Georgia,'Times New Roman',serif";
const sans = "'Jost','Helvetica Neue',Arial,sans-serif";
const GOLD_GRAD = "var(--kb-palette-gradient,linear-gradient(135deg,#d4b672,#b08d4a 50%,#8f6f33))";
const CHAMFER =
  "polygon(14px 0,calc(100% - 14px) 0,100% 14px,100% calc(100% - 14px),calc(100% - 14px) 100%,14px 100%,0 calc(100% - 14px),0 14px)";
const CHAMFER_IN =
  "polygon(10px 0,calc(100% - 10px) 0,100% 10px,100% calc(100% - 10px),calc(100% - 10px) 100%,10px 100%,0 calc(100% - 10px),0 10px)";
const fill = "absolute inset-0 h-full w-full object-cover";
const ROMAN = ["I", "II", "III", "IV", "V", "VI", "VII", "VIII", "IX", "X"];

function useCountdown(target: string) {
  const [now, setNow] = useState<number | null>(null);
  useEffect(() => {
    setNow(Date.now());
    const t = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(t);
  }, []);
  const diff = now === null ? 0 : Math.max(0, new Date(target).getTime() - now);
  return {
    d: Math.floor(diff / 86400000),
    h: Math.floor((diff % 86400000) / 3600000),
    m: Math.floor((diff % 3600000) / 60000),
    s: Math.floor((diff % 60000) / 1000),
  };
}

const pad = (n: number) => String(n).padStart(2, "0");
const toCal = (dt: Date) =>
  `${dt.getFullYear()}${pad(dt.getMonth() + 1)}${pad(dt.getDate())}T${pad(dt.getHours())}${pad(dt.getMinutes())}${pad(dt.getSeconds())}`;

// Calendar link derived from targetDate (6h window, same as Delia's 08:00–14:00).
function calendarUrl(p: HeritageProps): string | null {
  const start = new Date(p.targetDate);
  if (Number.isNaN(start.getTime())) return null;
  const end = new Date(start.getTime() + 6 * 3600 * 1000);
  const text = encodeURIComponent(`The Wedding of ${p.groom} & ${p.bride}`);
  return `https://www.google.com/calendar/render?action=TEMPLATE&text=${text}&dates=${toCal(start)}/${toCal(end)}`;
}

function HeritageStyle() {
  return (
    <style>{`
@import url('https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,400;0,500;0,600;1,400;1,500&family=Jost:wght@300;400;500&display=swap');
.hrt .hrt-serif{font-family:${serif}}
.hrt .hrt-eyebrow{color:#8f6f33}
.hrt .hrt-dark .hrt-eyebrow{color:#d4b672}
.hrt .hrt-paper{background-color:#f4ecdc;background-image:url("data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='220' height='220'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='.85' numOctaves='2' stitchTiles='stitch'/><feColorMatrix values='0 0 0 0 .36 0 0 0 0 .26 0 0 0 0 .13 0 0 0 .22 0'/></filter><rect width='100%25' height='100%25' filter='url(%23n)'/></svg>")}
.hrt .hrt-kawung::before{content:"";position:absolute;inset:0;pointer-events:none;opacity:.1;background-image:url("data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='64' height='64' fill='none' stroke='%23d4b672' stroke-width='1'><ellipse cx='32' cy='18' rx='7' ry='14'/><ellipse cx='32' cy='46' rx='7' ry='14'/><ellipse cx='18' cy='32' rx='14' ry='7'/><ellipse cx='46' cy='32' rx='14' ry='7'/><circle cx='32' cy='32' r='2'/></svg>")}
.hrt .hrt-tumpal{height:10px;background-repeat:repeat-x;background-image:url("data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='20' height='10'><path d='M0 0H20L10 10Z' fill='%23b08d4a'/></svg>")}
`}</style>
  );
}

// ─────────────────────────────────────────────────────────────────
// Decorative primitives

function CornerSvg({ className = "" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 48 48"
      className={className}
      fill="none"
      stroke="currentColor"
      strokeWidth="1.2"
      aria-hidden
    >
      <path d="M2 46V14C2 7.4 7.4 2 14 2h32" />
      <path d="M8 46V16c0-4.4 3.6-8 8-8h30" opacity=".55" />
      <path d="M14 22c0-4.4 3.6-8 8-8s8 3.6 8 8-3.6 8-8 8" />
      <circle cx="22" cy="22" r="1.6" fill="currentColor" />
    </svg>
  );
}

// Carved-style frame: inset gold hairline + four corner scrolls.
function Frame({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  const c = "pointer-events-none absolute h-9 w-9 text-[#b08d4a]";
  return (
    <div className={`relative ${className}`}>
      <div className="pointer-events-none absolute inset-2 border border-[#b08d4a]/45" />
      <CornerSvg className={`${c} left-0 top-0`} />
      <CornerSvg className={`${c} right-0 top-0 rotate-90`} />
      <CornerSvg className={`${c} bottom-0 right-0 rotate-180`} />
      <CornerSvg className={`${c} bottom-0 left-0 -rotate-90`} />
      {children}
    </div>
  );
}

// Gilded chamfered photo frame. Children must be absolutely positioned (see `fill`).
function Portrait({
  children,
  className = "",
  ratio = "aspect-[3/4]",
  style,
}: {
  children: React.ReactNode;
  className?: string;
  ratio?: string;
  style?: React.CSSProperties;
}) {
  return (
    <div
      className={`relative p-[7px] ${className}`}
      style={{ background: GOLD_GRAD, clipPath: CHAMFER, ...style }}
    >
      <div className="bg-[#f4ecdc] p-[5px]" style={{ clipPath: CHAMFER_IN }}>
        <div className={`relative overflow-hidden ${ratio}`}>{children}</div>
      </div>
    </div>
  );
}

function Divider() {
  return (
    <motion.div
      initial={{ scaleX: 0, opacity: 0 }}
      whileInView={{ scaleX: 1, opacity: 1 }}
      viewport={{ once: true }}
      transition={{ duration: 1.1, ease: [0.22, 1, 0.36, 1] }}
      className="mx-auto flex w-56 items-center gap-2"
    >
      <span className="h-px flex-1 bg-[#b08d4a]/60" />
      <span className="h-1 w-1 rotate-45 bg-[#b08d4a]" />
      <span className="h-2 w-2 rotate-45 border border-[#b08d4a] bg-[#b08d4a]/30" />
      <span className="h-1 w-1 rotate-45 bg-[#b08d4a]" />
      <span className="h-px flex-1 bg-[#b08d4a]/60" />
    </motion.div>
  );
}

function Section({
  id,
  tone = "ivory",
  children,
  className = "",
}: {
  id?: string;
  tone?: "ivory" | "maroon" | "brown";
  children: React.ReactNode;
  className?: string;
}) {
  const dark = tone !== "ivory";
  const bg = tone === "maroon" ? "bg-[#5b1a22]" : tone === "brown" ? "bg-[#2e1d14]" : "hrt-paper";
  return (
    <section
      id={id}
      className={`relative overflow-hidden px-5 py-20 md:py-28 ${bg} ${
        dark ? "hrt-dark hrt-kawung text-[#f4ecdc]" : "text-[#2e1d14]"
      } ${className}`}
    >
      <div className="relative z-10 mx-auto max-w-3xl">{children}</div>
    </section>
  );
}

function Reveal({
  children,
  delay = 0,
  y = 18,
  className = "",
}: {
  children: React.ReactNode;
  delay?: number;
  y?: number;
  className?: string;
}) {
  return (
    <motion.div
      className={className}
      initial={{ opacity: 0, y, scale: 0.98 }}
      whileInView={{ opacity: 1, y: 0, scale: 1 }}
      viewport={{ once: true, amount: 0.25 }}
      transition={{ duration: 1, delay, ease: [0.22, 1, 0.36, 1] }}
    >
      {children}
    </motion.div>
  );
}

function Heading({ eyebrow, title, desc }: { eyebrow: string; title?: string; desc?: string }) {
  return (
    <div className="text-center">
      <Reveal>
        <div className="hrt-eyebrow text-[10px] font-medium uppercase tracking-[0.5em]">
          {eyebrow}
        </div>
        {title && <h2 className="hrt-serif mt-3 text-4xl italic md:text-5xl">{title}</h2>}
        <div className="mt-5">
          <Divider />
        </div>
        {desc && <p className="mx-auto mt-5 max-w-md text-sm leading-relaxed opacity-80">{desc}</p>}
      </Reveal>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────
// Cover gate
function Cover({
  p,
  onOpen,
  editing = false,
}: {
  p: HeritageProps;
  onOpen: () => void;
  editing?: boolean;
}) {
  return (
    <motion.div
      initial={{ opacity: 1 }}
      exit={{ opacity: 0, scale: 1.06 }}
      transition={{ duration: 1.2, ease: [0.65, 0, 0.35, 1] }}
      className={`hrt-dark hrt-kawung overflow-hidden bg-[#5b1a22] text-[#f4ecdc] ${
        editing ? "absolute inset-0 z-[80]" : "fixed inset-0 z-[80]"
      }`}
    >
      <div className="hrt-tumpal absolute inset-x-0 top-0" />
      <div className="hrt-tumpal absolute inset-x-0 bottom-0 rotate-180" />

      <div className="relative z-10 flex h-full flex-col items-center justify-between px-6 pb-9 pt-10 text-center">
        <Reveal>
          <div className="hrt-eyebrow text-[10px] uppercase tracking-[0.5em]">The Wedding of</div>
          <div className="mt-2 flex items-center justify-center gap-4 text-[11px] uppercase tracking-[0.4em] opacity-85">
            <span>{p.dateShort}</span>
            <span className="h-1.5 w-1.5 rotate-45 bg-[#d4b672]" />
            <span>{p.year}</span>
          </div>
        </Reveal>

        <Reveal delay={0.25}>
          <Portrait style={{ width: "clamp(130px, calc(34dvh * 0.75), 250px)" }}>
            {p.coverVideo ? (
              <video
                src={p.coverVideo}
                poster={p.coverImage}
                autoPlay
                muted
                loop
                playsInline
                className={fill}
              />
            ) : (
              <img src={p.coverImage} alt="" fetchPriority="high" className={fill} />
            )}
          </Portrait>
        </Reveal>

        <Reveal delay={0.5}>
          <div className="hrt-serif text-[2.6rem] italic leading-[1.05] md:text-6xl">
            {p.groom}
            <span className="mx-3 text-[#d4b672]">&amp;</span>
            {p.bride}
          </div>
        </Reveal>

        <Reveal delay={0.75}>
          <div className="space-y-4">
            <GuestName />
            <p className="mx-auto max-w-xs text-[11px] leading-relaxed opacity-75">
              Tanpa mengurangi rasa hormat, kami mengundang anda untuk menghadiri acara pernikahan
              kami.
            </p>
            <button
              onClick={onOpen}
              className="inline-flex items-center gap-2 border border-[#d4b672] bg-[#d4b672] px-7 py-3 text-[11px] font-medium uppercase tracking-[0.35em] text-[#3f1018] transition hover:bg-transparent hover:text-[#d4b672]"
            >
              <BookHeart size={14} /> Buka Undangan
            </button>
          </div>
        </Reveal>
      </div>
    </motion.div>
  );
}

// Music floating button
function MusicPlayer({ src, title }: { src?: string; title?: string }) {
  const ref = useRef<HTMLAudioElement>(null);
  const [playing, setPlaying] = useState(false);
  useEffect(() => {
    const audio = ref.current;
    if (!audio || !src) return;
    audio.volume = 0.6;
    const isCundamani = src.split("?")[0].endsWith("/heritage/cundamani.m4a");
    const startTime = () => isCundamani && Number.isFinite(audio.duration) ? Math.min(217, Math.max(0, audio.duration - 1)) : 0;
    const start = () => {
      audio.currentTime = startTime();
      audio.play().catch(() => {});
    };
    const onPlay = () => setPlaying(true);
    const onPause = () => setPlaying(false);
    audio.addEventListener("loadedmetadata", start);
    audio.addEventListener("ended", start);
    audio.addEventListener("play", onPlay);
    audio.addEventListener("pause", onPause);
    if (audio.readyState >= 1) start();
    return () => {
      audio.pause();
      audio.removeEventListener("loadedmetadata", start);
      audio.removeEventListener("ended", start);
      audio.removeEventListener("play", onPlay);
      audio.removeEventListener("pause", onPause);
    };
  }, [src]);
  if (!src) return null;
  return (
    <div
      className="fixed right-4 z-40"
      style={{ bottom: "calc(96px + env(safe-area-inset-bottom))" }}
    >
      <audio ref={ref} src={src} preload="metadata" />
      <button
        onClick={() => {
          const el = ref.current;
          if (!el) return;
          if (el.paused) {
            el.play()
              .then(() => setPlaying(true))
              .catch(() => {});
          } else {
            el.pause();
            setPlaying(false);
          }
        }}
        title={title}
        aria-label={playing ? "Pause music" : "Play music"}
        className="grid h-12 w-12 place-items-center rounded-full bg-[#5b1a22] text-[#d4b672] shadow-[0_18px_40px_-12px_rgba(46,29,20,0.6)] ring-1 ring-[#d4b672]/70"
      >
        <motion.div
          animate={{ rotate: playing ? 360 : 0 }}
          transition={{ duration: 8, ease: "linear", repeat: playing ? Infinity : 0 }}
        >
          {playing ? <Pause size={16} /> : <Play size={16} />}
        </motion.div>
      </button>
    </div>
  );
}

// Floating navigation shares the invitation's maroon, antique gold, and ivory palette.
function BottomNav() {
  const publicActions = usePublicActions();
  const nav = useRef<HTMLElement>(null);
  const [active, setActive] = useState("#opening");
  const items = [
    { href: "#opening", icon: Home, label: "Pembuka" },
    { href: "#mempelai", icon: Users, label: "Mempelai" },
    { href: "#event", icon: Calendar, label: "Acara" },
    { href: "#gallery", icon: Camera, label: "Galeri" },
    { href: publicActions ? "#guest-actions" : "#rsvp", icon: BookHeart, label: "RSVP" },
    { href: "#gift", icon: Gift, label: "Hadiah" },
  ];

  useEffect(() => {
    const invitation = nav.current?.closest(".hrt");
    if (!invitation) return;
    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries.filter((entry) => entry.isIntersecting);
        if (visible.length) {
          setActive("#" + visible[visible.length - 1].target.id);
        }
      },
      { rootMargin: "-15% 0px -55% 0px" },
    );
    const ids = [
      "opening",
      "mempelai",
      "event",
      "gallery",
      publicActions ? "guest-actions" : "rsvp",
      "gift",
    ];
    for (const id of ids) {
      const section =
        id === "guest-actions" ? document.getElementById(id) : invitation.querySelector("#" + id);
      if (section) observer.observe(section);
    }
    return () => observer.disconnect();
  }, [publicActions]);

  return (
    <nav
      ref={nav}
      aria-label="Navigasi undangan Heritage"
      className="fixed left-1/2 z-50 w-[calc(100%-1.5rem)] max-w-lg -translate-x-1/2 border border-[#b08d4a]/70 bg-[#45141b]/95 p-1.5 text-[#f4ecdc] shadow-[0_12px_40px_#1a0f0a55] backdrop-blur-md"
      style={{ bottom: "max(12px, env(safe-area-inset-bottom))", borderRadius: "10px" }}
    >
      <div className="grid grid-cols-6 gap-0.5">
        {items.map((item) => (
          <a
            key={item.href}
            href={item.href}
            aria-current={active === item.href ? "location" : undefined}
            onClick={() => setActive(item.href)}
            className={`flex min-h-12 min-w-0 flex-col items-center justify-center gap-1 rounded-md px-0.5 py-2 text-[9px] tracking-wide transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#d4b672] sm:text-[10px] ${
              active === item.href
                ? "bg-[#d4b672] text-[#45141b]"
                : "text-[#f4ecdc] hover:bg-[#b08d4a]/20"
            }`}
          >
            <item.icon size={17} strokeWidth={1.5} aria-hidden="true" />
            <span>{item.label}</span>
          </a>
        ))}
      </div>
    </nav>
  );
}

// Main component
export function Heritage({
  data,
  editing = false,
}: {
  data?: Partial<HeritageProps>;
  editing?: boolean;
}) {
  const publicActions = usePublicActions();
  const legacyGallery = [
    "photo-1519741497674-611481863552",
    "photo-1606800052052-a08af7148866",
    "photo-1511285560929-80b456fea0bc",
    "photo-1525258946800-98cfd641d0de",
    "photo-1519225421980-715cb0215aed",
    "photo-1606216794074-735e91aa2c92",
  ];
  const legacyPhoto = (value: string | undefined, id: string) =>
    !!value && value.startsWith("https://images.unsplash.com/" + id + "?");
  const savedPhotos = {
    coverImage: legacyPhoto(data?.coverImage, legacyGallery[0])
      ? defaultHeritageProps.coverImage
      : (data?.coverImage ?? defaultHeritageProps.coverImage),
    groomPhoto: legacyPhoto(data?.groomPhoto, "photo-1507003211169-0a1dd7228f2d")
      ? defaultHeritageProps.groomPhoto
      : (data?.groomPhoto ?? defaultHeritageProps.groomPhoto),
    bridePhoto: legacyPhoto(data?.bridePhoto, "photo-1494790108377-be9c29b29330")
      ? defaultHeritageProps.bridePhoto
      : (data?.bridePhoto ?? defaultHeritageProps.bridePhoto),
    gallery:
      data?.gallery?.length === legacyGallery.length &&
      data.gallery.every((url, index) => legacyPhoto(url, legacyGallery[index]))
        ? defaultHeritageProps.gallery
        : (data?.gallery ?? defaultHeritageProps.gallery),
  };
  const p: HeritageProps = {
    ...defaultHeritageProps,
    ...(data || {}),
    ...savedPhotos,
    musicSrc: !data?.musicSrc || data.musicSrc.includes("audio_07b2a04be3.mp3") ? defaultHeritageProps.musicSrc : data.musicSrc,
    musicTitle: !data?.musicSrc || data.musicSrc.includes("audio_07b2a04be3.mp3") ? defaultHeritageProps.musicTitle : data.musicTitle,
    akad: { ...defaultHeritageProps.akad, ...data?.akad },
    resepsi: { ...defaultHeritageProps.resepsi, ...data?.resepsi },
  };
  const previewView = usePreviewView();
  const changePreviewView = usePreviewViewChange();
  const [opened, setOpenedState] = useState(editing);
  const setOpened = (next: boolean) => {
    if (previewView && changePreviewView) changePreviewView(next ? "content" : "cover");
    else setOpenedState(next);
  };
  useEffect(() => {
    if (previewView) setOpenedState(previewView === "content");
  }, [previewView]);
  const { d, h, m, s } = useCountdown(p.targetDate);
  const [lightbox, setLightbox] = useState<number | null>(null);
  const [registryIdx, setRegistryIdx] = useState(0);
  const [rsvpDone, setRsvpDone] = useState(false);
  const [copied, setCopied] = useState<string | null>(null);

  useEffect(() => {
    if (editing || previewView) return;
    if (opened) document.body.style.overflow = "";
    else document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = "";
    };
  }, [opened, editing, previewView]);

  const fmt = (n: number) => String(n).padStart(2, "0");
  const calUrl = calendarUrl(p);
  const input =
    "w-full border border-[#b08d4a]/40 bg-[#faf5e8] px-4 py-3 text-sm outline-none focus:border-[#8f6f33]";

  return (
    <div
      className={`invitation-theme hrt relative text-[#2e1d14] ${
        editing ? "min-h-full" : previewView ? "" : "min-h-screen"
      }`}
      style={{
        ...(previewView === "cover" ? { height: "100dvh", overflow: "hidden" } : {}),
        background: "#f4ecdc",
        fontFamily: sans,
      }}
    >
      <HeritageStyle />

      {editing && (
        <div className="sticky top-0 z-[90] flex items-center gap-1 border-b border-[#b08d4a]/40 bg-[#f4ecdc]/95 px-2 py-1 text-[10px] uppercase tracking-widest backdrop-blur">
          <button
            onPointerDown={(e) => e.stopPropagation()}
            onClick={() => setOpened(false)}
            className={`px-2 py-0.5 ${!opened ? "bg-[#5b1a22] text-[#f4ecdc]" : "hover:bg-black/5"}`}
          >
            Cover
          </button>
          <button
            onPointerDown={(e) => e.stopPropagation()}
            onClick={() => setOpened(true)}
            className={`px-2 py-0.5 ${opened ? "bg-[#5b1a22] text-[#f4ecdc]" : "hover:bg-black/5"}`}
          >
            Isi Undangan
          </button>
        </div>
      )}

      <AnimatePresence>
        {!opened && (
          <Cover p={p} onOpen={() => setOpened(true)} editing={editing || !!previewView} />
        )}
      </AnimatePresence>

      {!editing && (
        <MusicPlayer src={opened ? p.musicSrc : undefined} title={p.musicTitle} />
      )}
      {!editing && opened && lightbox === null && <BottomNav />}


      {/* OPENING / AYAT */}
      <Section id="opening" tone="maroon">
        <Frame className="px-6 py-16 text-center md:px-16">
          <Reveal>
            <div className="hrt-eyebrow text-[10px] uppercase tracking-[0.5em]">The Wedding of</div>
          </Reveal>
          <Reveal delay={0.15}>
            <div className="hrt-serif mt-6 text-5xl italic leading-none md:text-6xl">{p.groom}</div>
          </Reveal>
          <Reveal delay={0.3}>
            <div className="hrt-serif my-3 text-2xl text-[#d4b672]">&amp;</div>
          </Reveal>
          <Reveal delay={0.45}>
            <div className="hrt-serif text-5xl italic leading-none md:text-6xl">{p.bride}</div>
          </Reveal>
          {p.ayat && (
            <Reveal delay={0.7}>
              <div className="mt-10">
                <Divider />
              </div>
              <p className="hrt-serif mx-auto mt-8 max-w-xl text-lg italic leading-relaxed opacity-90 md:text-xl">
                {p.ayat}
              </p>
              <div className="hrt-eyebrow mt-5 text-[10px] uppercase tracking-[0.4em]">
                — Ar-Rum: 21
              </div>
            </Reveal>
          )}
        </Frame>
      </Section>

      {/* COUPLE PHOTO */}
      <Section tone="ivory">
        <div className="text-center">
          <Reveal>
            <div className="hrt-eyebrow text-[10px] uppercase tracking-[0.5em]">
              Dengan Restu Keluarga
            </div>
          </Reveal>
          <Reveal delay={0.15}>
            <Portrait ratio="aspect-[4/5]" className="mx-auto mt-8 w-full max-w-sm">
              <img src={p.coverImage} alt={`${p.groom} & ${p.bride}`} className={fill} />
            </Portrait>
          </Reveal>
          <Reveal delay={0.3}>
            <div className="hrt-serif mt-8 text-4xl italic md:text-5xl">
              {p.groom} <span className="text-[#b08d4a]">&amp;</span> {p.bride}
            </div>
            <p className="hrt-serif mx-auto mt-3 max-w-md text-xl italic leading-snug opacity-75">
              Dua hati, satu tujuan, dalam restu keluarga.
            </p>
          </Reveal>
        </div>
      </Section>

      {/* DATA MEMPELAI */}
      <Section id="mempelai" tone="maroon">
        <div className="grid gap-16 md:grid-cols-2">
          {[
            {
              label: "The Groom",
              name: p.groomFull,
              parents: p.groomParents,
              photo: p.groomPhoto,
              ig: p.groomIg,
            },
            {
              label: "The Bride",
              name: p.brideFull,
              parents: p.brideParents,
              photo: p.bridePhoto,
              ig: p.brideIg,
            },
          ].map((person, i) => (
            <Reveal key={i} delay={i * 0.15}>
              <div className="text-center">
                <div className="hrt-eyebrow text-[10px] uppercase tracking-[0.5em]">
                  {person.label}
                </div>
                <Portrait className="mx-auto mt-6 w-full max-w-[16rem]">
                  <img src={person.photo} alt={person.name} className={fill} />
                </Portrait>
                <div className="hrt-serif mt-7 text-3xl italic md:text-4xl">{person.name}</div>
                <div className="mt-4 whitespace-pre-line text-sm leading-relaxed opacity-75">
                  {person.parents}
                </div>
                {person.ig && (
                  <a
                    href={`https://instagram.com/${person.ig}`}
                    target="_blank"
                    rel="noreferrer"
                    className="mt-4 inline-flex items-center gap-2 border border-[#b08d4a]/60 px-4 py-1.5 text-xs tracking-widest"
                  >
                    <Instagram size={12} /> @{person.ig}
                  </a>
                )}
              </div>
            </Reveal>
          ))}
        </div>
      </Section>

      {/* OUR STORY */}
      <Section tone="ivory">
        <Heading eyebrow="Journey of Love" title="Our Story" />
        <div className="relative mt-14">
          <div className="absolute bottom-0 left-1/2 top-0 w-px -translate-x-1/2 bg-[#b08d4a]/40" />
          <div className="space-y-12">
            {p.stories.map((st, i) => (
              <Reveal key={i} delay={i * 0.1}>
                <div className="relative">
                  <div className="relative z-10 mx-auto mb-4 grid h-11 w-11 rotate-45 place-items-center border border-[#b08d4a] bg-[#f4ecdc]">
                    <span className="hrt-serif -rotate-45 text-lg text-[#8f6f33]">
                      {ROMAN[i] ?? i + 1}
                    </span>
                  </div>
                  <div className="relative z-10 mx-auto max-w-md border border-[#b08d4a]/40 bg-[#fbf6ea] p-6 text-center">
                    <div className="hrt-serif text-2xl italic">{st.title}</div>
                    <p className="mt-3 text-sm leading-relaxed opacity-75">{st.text}</p>
                  </div>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </Section>

      {/* SAVE THE DATE, COUNTDOWN & EVENTS */}
      <Section id="event" tone="brown">
        <div className="text-center">
          <Heading eyebrow="Save The Date" title={p.dateLong} />
          <Reveal delay={0.2}>
            <div className="mt-10 grid grid-cols-4 gap-2 md:gap-4">
              {[
                { v: d, l: "Days" },
                { v: h, l: "Hours" },
                { v: m, l: "Minutes" },
                { v: s, l: "Seconds" },
              ].map((it) => (
                <div key={it.l} className="border border-[#b08d4a]/50 bg-[#5b1a22]/40 px-2 py-4">
                  <div className="hrt-serif text-3xl md:text-4xl">{fmt(it.v)}</div>
                  <div className="mt-1 text-[9px] uppercase tracking-[0.3em] opacity-70">
                    {it.l}
                  </div>
                </div>
              ))}
            </div>
          </Reveal>
          {calUrl && (
            <Reveal delay={0.4}>
              <a
                href={calUrl}
                target="_blank"
                rel="noreferrer"
                className="mt-8 inline-flex items-center gap-2 bg-[#d4b672] px-5 py-2.5 text-[11px] font-medium uppercase tracking-[0.3em] text-[#3f1018]"
              >
                <Calendar size={14} /> Simpan Tanggal
              </a>
            </Reveal>
          )}
        </div>

        <div className="mt-16 grid gap-6 md:grid-cols-2">
          {[
            { ...p.akad, label: "Akad" },
            { ...p.resepsi, label: "Resepsi" },
          ].map((ev, i) => (
            <Reveal key={i} delay={i * 0.1}>
              <Frame className="px-6 py-12 text-center">
                <div className="hrt-serif text-4xl italic text-[#d4b672]">{ev.label}</div>
                <div className="mt-4 text-sm tracking-wider">{ev.date}</div>
                <div className="hrt-serif mt-2 text-2xl">{ev.time}</div>
                <div className="mt-4 text-sm">{ev.venue}</div>
                <p className="mx-auto mt-2 max-w-xs text-xs leading-relaxed opacity-70">
                  {ev.address}
                </p>
                <a
                  href={ev.mapsUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="mt-5 inline-flex items-center gap-2 border border-[#d4b672] px-4 py-2 text-[11px] uppercase tracking-widest text-[#d4b672]"
                >
                  <MapPin size={12} /> Buka Maps
                </a>
              </Frame>
            </Reveal>
          ))}
        </div>
      </Section>

      {/* DRESSCODE */}
      <Section tone="ivory">
        <Heading
          eyebrow="Dresscode"
          desc="Kami dengan hormat menganjurkan para tamu untuk mengenakan warna-warna ini di hari istimewa kami."
        />
        <Reveal delay={0.2}>
          <div className="mt-10 flex flex-wrap justify-center gap-8">
            {(p.dresscodeColors || []).map((c, i) => (
              <div key={i} className="text-center">
                <div
                  className="mx-auto h-14 w-14 rotate-45 border border-[#b08d4a]"
                  style={{ background: c }}
                />
                <div className="mt-5 text-[10px] uppercase tracking-widest opacity-60">{c}</div>
              </div>
            ))}
          </div>
        </Reveal>
      </Section>

      {/* GALLERY */}
      <Section id="gallery" tone="maroon">
        <Heading eyebrow="Our Moment" />
        {p.quote && (
          <Reveal delay={0.1}>
            <p className="hrt-serif mx-auto mt-6 max-w-md text-center text-2xl italic leading-snug opacity-90">
              {p.quote}
            </p>
          </Reveal>
        )}
        <div className="mt-10 grid grid-cols-2 gap-3 md:grid-cols-3">
          {p.gallery.map((src, i) => (
            <Reveal key={i} delay={i * 0.05} className={i === 0 ? "col-span-2 md:col-span-1" : ""}>
              <button
                onClick={() => setLightbox(i)}
                aria-label={`Perbesar foto galeri ${i + 1}`}
                className="group block w-full overflow-hidden border border-[#b08d4a]/60 p-1"
              >
                <span
                  className={`relative block overflow-hidden ${i === 0 ? "aspect-[4/3] md:aspect-[3/4]" : "aspect-[3/4]"}`}
                >
                  <img
                    src={src}
                    alt={`Foto galeri pernikahan ${i + 1}`}
                    style={{ objectPosition: i === 0 ? "center 25%" : "center" }}
                    loading="lazy"
                    decoding="async"
                    className={`${fill} transition duration-700 group-hover:scale-105`}
                  />
                </span>
              </button>
            </Reveal>
          ))}
        </div>
      </Section>

      {/* RSVP */}
      {publicActions ? (
        <div id="rsvp" className="hrt-paper p-6 text-center">
          <a href="#guest-actions" className="text-[#5b1a22] underline">
            Konfirmasi kehadiran & ucapan
          </a>
        </div>
      ) : (
        <Section id="rsvp" tone="ivory">
          <Heading
            eyebrow="RSVP"
            desc="Bagi tamu undangan yang akan hadir di acara pernikahan kami, silahkan kirimkan konfirmasi kehadiran berikut."
          />
          <Reveal delay={0.15}>
            <Frame className="mx-auto mt-10 max-w-md bg-[#fbf6ea] px-7 py-10">
              {rsvpDone ? (
                <div className="py-6 text-center">
                  <Heart className="mx-auto text-[#b08d4a]" />
                  <div className="hrt-serif mt-3 text-3xl italic">Terima kasih</div>
                  <p className="mt-2 text-sm opacity-70">
                    Konfirmasi kehadiran kamu telah kami terima.
                  </p>
                </div>
              ) : (
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    if (!previewView && !editing) setRsvpDone(true);
                  }}
                  className="space-y-3 text-left"
                >
                  <input required placeholder="Nama *" className={input} />
                  <textarea rows={3} placeholder="Ucapan & Doa" className={input} />
                  <select required className={input} defaultValue="">
                    <option value="" disabled>
                      Konfirmasi Kehadiran *
                    </option>
                    <option>Hadir</option>
                    <option>Tidak Hadir</option>
                    <option>Masih Ragu</option>
                  </select>
                  <select className={input} defaultValue="1">
                    <option value="1">1 Orang</option>
                    <option value="2">2 Orang</option>
                  </select>
                  <button className="mt-2 w-full bg-[#5b1a22] py-3 text-[11px] uppercase tracking-[0.35em] text-[#f4ecdc]">
                    Kirim
                  </button>
                </form>
              )}
            </Frame>
          </Reveal>
        </Section>
      )}

      {/* WISHES */}
      <Section tone="brown">
        <Heading
          eyebrow="Wishes"
          desc="Terima kasih telah memberikan ucapan selamat dan doa terbaik untuk kami."
        />
        <div className="mt-10 space-y-4">
          {p.wishes.map((w, i) => (
            <Reveal key={i} delay={i * 0.07}>
              <div className="border border-[#b08d4a]/35 bg-[#5b1a22]/30 p-5">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="grid h-9 w-9 rotate-45 place-items-center border border-[#d4b672]/70">
                      <span className="hrt-serif -rotate-45 text-base">{w.name.charAt(0)}</span>
                    </div>
                    <div className="hrt-serif text-xl italic">{w.name}</div>
                  </div>
                  <div className="text-[10px] uppercase tracking-widest opacity-50">{w.time}</div>
                </div>
                <p className="mt-3 text-sm leading-relaxed opacity-85">{w.text}</p>
              </div>
            </Reveal>
          ))}
        </div>
      </Section>

      {/* WEDDING GIFT */}
      <Section id="gift" tone="ivory">
        <Heading
          eyebrow="Wedding Gift"
          desc="Restu dan doa adalah hadiah terbaik. Namun, jika ingin memberikan tanda kasih, silakan melalui rekening berikut."
        />
        <div className="mt-10 grid gap-4 md:grid-cols-2">
          {p.accounts.map((a, i) => (
            <Reveal key={i} delay={i * 0.1}>
              <div className="border border-[#b08d4a]/50 bg-[#fbf6ea] p-6 text-center">
                {a.logo ? (
                  <img src={a.logo} alt={a.bank} className="mx-auto h-6 object-contain" />
                ) : (
                  <div className="hrt-eyebrow text-[10px] uppercase tracking-[0.4em]">{a.bank}</div>
                )}
                <div className="hrt-serif mt-3 text-3xl tracking-wide">{a.number}</div>
                <div className="mt-1 text-sm opacity-70">a/n {a.name}</div>
                <button
                  onClick={() => {
                    navigator.clipboard?.writeText(a.number);
                    setCopied(a.number);
                    setTimeout(() => setCopied(null), 1500);
                  }}
                  className="mt-4 inline-flex items-center gap-2 bg-[#5b1a22] px-4 py-2 text-[11px] uppercase tracking-widest text-[#f4ecdc]"
                >
                  <Copy size={12} /> {copied === a.number ? "Disalin!" : "Salin Rekening"}
                </button>
              </div>
            </Reveal>
          ))}
        </div>

        {p.giftAddress && (
          <Reveal delay={0.2}>
            <div className="mx-auto mt-10 max-w-md border border-dashed border-[#b08d4a]/60 p-5 text-center text-sm opacity-90">
              <div className="hrt-eyebrow text-[10px] uppercase tracking-[0.4em]">Kirim Kado</div>
              <p className="mt-3">{p.giftAddress}</p>
            </div>
          </Reveal>
        )}

        {p.giftRegistry && p.giftRegistry.length > 0 && (
          <div className="mt-14">
            <Heading
              eyebrow="Gift Registry"
              desc="Pilihan kado yang kami impikan untuk rumah baru kami."
            />
            <div className="relative mt-8">
              <div className="overflow-hidden">
                <motion.div
                  className="flex"
                  animate={{ x: `-${registryIdx * 100}%` }}
                  transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
                >
                  {p.giftRegistry.map((g, i) => (
                    <div key={i} className="w-full shrink-0 px-8">
                      <Portrait ratio="aspect-square" className="mx-auto max-w-xs">
                        <img src={g.image} alt={g.title} className={fill} />
                      </Portrait>
                      <div className="hrt-serif mt-4 text-center text-2xl italic">{g.title}</div>
                      <div className="text-center text-sm text-[#8f6f33]">{g.price}</div>
                    </div>
                  ))}
                </motion.div>
              </div>
              <button
                onClick={() => setRegistryIdx((i) => Math.max(0, i - 1))}
                aria-label="Previous"
                className="absolute left-0 top-1/3 grid h-9 w-9 -translate-y-1/2 place-items-center border border-[#b08d4a]/60 bg-[#f4ecdc]"
              >
                <ChevronLeft size={16} />
              </button>
              <button
                onClick={() => setRegistryIdx((i) => Math.min(p.giftRegistry!.length - 1, i + 1))}
                aria-label="Next"
                className="absolute right-0 top-1/3 grid h-9 w-9 -translate-y-1/2 place-items-center border border-[#b08d4a]/60 bg-[#f4ecdc]"
              >
                <ChevronRight size={16} />
              </button>
              <div className="mt-4 flex justify-center gap-1.5">
                {p.giftRegistry.map((_, i) => (
                  <span
                    key={i}
                    className={`h-1.5 transition-all ${i === registryIdx ? "w-6 bg-[#b08d4a]" : "w-1.5 bg-[#b08d4a]/30"}`}
                  />
                ))}
              </div>
            </div>
          </div>
        )}
      </Section>

      {/* THANK YOU */}
      <Section tone="maroon">
        <Frame className="px-6 py-16 text-center">
          <Reveal>
            <div className="hrt-eyebrow text-[10px] uppercase tracking-[0.5em]">Thank You</div>
            <p className="mx-auto mt-5 max-w-md text-sm leading-relaxed opacity-80">
              Merupakan suatu kebahagiaan dan kehormatan bagi kami apabila Bapak/Ibu/Saudara/i
              berkenan hadir di hari bahagia kami.
            </p>
          </Reveal>
          <Reveal delay={0.2}>
            <div className="hrt-serif mt-10 text-5xl italic leading-none md:text-6xl">
              {p.groom}
            </div>
            <div className="hrt-serif my-2 text-2xl text-[#d4b672]">&amp;</div>
            <div className="hrt-serif text-5xl italic leading-none md:text-6xl">{p.bride}</div>
          </Reveal>
          <Reveal delay={0.4}>
            <div className="mt-12 text-[10px] uppercase tracking-[0.4em] opacity-50">
              Digital Wedding Invitation © {new Date().getFullYear()}
            </div>
            <div className="mt-1 text-[10px] uppercase tracking-[0.4em] opacity-70">{displayTemplateBrand(p.brand)}</div>
          </Reveal>
        </Frame>
        <div className="h-20" aria-hidden="true" />
      </Section>

      {/* LIGHTBOX (root level so it sits above the music button and nav) */}
      <AnimatePresence>
        {lightbox !== null && p.gallery[lightbox] && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[95] grid place-items-center bg-[#1a0f0a]/95 p-6"
            onClick={() => setLightbox(null)}
          >
            <button
              className="absolute right-4 top-4 grid h-10 w-10 place-items-center border border-[#d4b672]/60 text-[#f4ecdc]"
              onClick={() => setLightbox(null)}
              aria-label="Close"
            >
              <X size={18} />
            </button>
            {p.gallery.length > 1 && (
              <>
                <button
                  className="absolute left-3 top-1/2 grid h-10 w-10 -translate-y-1/2 place-items-center border border-[#d4b672]/60 text-[#f4ecdc]"
                  onClick={(e) => {
                    e.stopPropagation();
                    setLightbox((lightbox - 1 + p.gallery.length) % p.gallery.length);
                  }}
                  aria-label="Previous photo"
                >
                  <ChevronLeft size={18} />
                </button>
                <button
                  className="absolute right-3 top-1/2 grid h-10 w-10 -translate-y-1/2 place-items-center border border-[#d4b672]/60 text-[#f4ecdc]"
                  onClick={(e) => {
                    e.stopPropagation();
                    setLightbox((lightbox + 1) % p.gallery.length);
                  }}
                  aria-label="Next photo"
                >
                  <ChevronRight size={18} />
                </button>
              </>
            )}
            <img
              src={p.gallery[lightbox]}
              alt={`Foto galeri pernikahan ${lightbox + 1}`}
              className="max-h-[80vh] max-w-full border border-[#b08d4a]/60 object-contain"
            />
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
