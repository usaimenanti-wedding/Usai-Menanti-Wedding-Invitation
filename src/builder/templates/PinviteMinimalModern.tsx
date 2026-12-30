import { displayTemplateBrand } from "@/lib/kb/catalogMetadata";
import { GuestNameContext } from "@/components/public/GuestName";
import {
  usePreviewView,
  usePreviewViewChange,
  usePublicActions,
} from "@/components/public/PreviewView";
import { useContext } from "react";
import { useCallback, useEffect, useId, useMemo, useRef, useState } from "react";
import type { FormEvent, ReactNode, RefObject } from "react";
import { AnimatePresence, MotionConfig, motion, useReducedMotion } from "framer-motion";
import {
  ArrowUp,
  AtSign,
  CalendarPlus,
  Check,
  ChevronLeft,
  ChevronRight,
  Copy,
  MapPin,
  Navigation,
  Pause,
  Play,
  X,
} from "lucide-react";

/* ────────────────────────────────────────────────────────────────
   Template "Minimalis Modern & Tipografi Kontemporer"
   Basis: PinviteDianiCinematic (cover → buka → split-screen, foto fixed kiri,
   kolom kanan scroll). 11 section: Cover, Salam, Mempelai, Countdown, Acara,
   Kisah, Galeri, RSVP, Hadiah, Ucapan, Penutup.
   Palet: #0c0b0a / #171613, monokrom hangat. Serif: Fraunces. Sans: Hanken Grotesk.
   ──────────────────────────────────────────────────────────────── */

/* ── types ─────────────────────────────────────────────────────── */

export type Attendance = "Hadir" | "Tidak Hadir" | "Masih Ragu";
export type Wish = { name: string; time: string; text: string };
export type RsvpSubmission = {
  requestId: string;
  name: string;
  text: string;
  attendance: Attendance;
  guests: number;
};
/** Resolve hanya setelah data tersimpan permanen di server. Jangan taruh service-role key di browser. */
export interface InvitationBackend {
  submit: (entry: RsvpSubmission) => Promise<void>;
  listWishes: () => Promise<Wish[]>;
  subscribe?: (refresh: () => void) => () => void;
}
export type EventInfo = {
  date: string;
  time: string;
  venue: string;
  address: string;
  mapsUrl: string;
};
export type Story = { date: string; title: string; text: string; image?: string };
type MediaItem = { kind: "image" | "video"; src: string; poster?: string };

export interface PinviteMinimalModernProps {
  guestName?: string;
  coverImage: string;
  coverVideo?: string;
  sideImage: string;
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
  dateLong: string;
  targetDate: string;
  endDate?: string;
  opening: string;
  ayatArab: string;
  ayat: string;
  ayatRef: string;
  akad: EventInfo;
  resepsi: EventInfo;
  stories: Story[];
  gallery: string[];
  galleryVideoUrl?: string;
  galleryVideoPoster?: string;
  maxGuests?: number;
  accounts: { bank: string; number: string; name: string }[];
  qrisImage?: string;
  giftAddress?: string;
  giftName?: string;
  giftWhatsApp?: string;
  wishes: Wish[];
  closingText: string;
  closingPrayer: string;
  musicSrc?: string;
  musicTitle?: string;
  brand?: string;
}

export const defaultPinviteMinimalModernProps: PinviteMinimalModernProps = {
  guestName: "Tamu Undangan",
  coverImage:
    "https://images.unsplash.com/photo-1520854221256-17451cc331bf?q=80&w=2000&auto=format&fit=crop",
  sideImage:
    "https://images.unsplash.com/photo-1519741497674-611481863552?q=80&w=1800&auto=format&fit=crop",
  groom: "Dimas",
  bride: "Diani",
  groomFull: "Dimas Sagara Adhiyaksa",
  brideFull: "Diani Alisha Nadhifa",
  groomParents: "Putra pertama dari\nBapak Nama Bapak\n& Ibu Nama Ibu",
  brideParents: "Putri kedua dari\nBapak Nama Ayah\n& Ibu Nama Ibu",
  groomIg: "dimasyaksa",
  brideIg: "dianifa",
  groomPhoto: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=1000&q=80",
  bridePhoto: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=1000&q=80",
  dateLong: "28 Februari 2027",
  targetDate: "2027-02-28T08:00:00+07:00",
  opening:
    "Dengan memohon rahmat dan ridho Allah SWT, kami bermaksud menyelenggarakan pernikahan putra-putri kami. Merupakan kehormatan dan kebahagiaan bagi kami apabila Bapak/Ibu/Saudara/i berkenan hadir dan memberikan doa restu.",
  ayatArab:
    "وَمِنْ آيَاتِهِ أَنْ خَلَقَ لَكُم مِّنْ أَنفُسِكُمْ أَزْوَاجًا لِّتَسْكُنُوا إِلَيْهَا وَجَعَلَ بَيْنَكُم مَّوَدَّةً وَرَحْمَةً ۚ إِنَّ فِي ذَٰلِكَ لَآيَاتٍ لِّقَوْمٍ يَتَفَكَّرُونَ",
  ayat: "Dan di antara tanda-tanda kekuasaan-Nya ialah Dia menciptakan pasangan-pasangan untukmu dari jenismu sendiri, agar kamu cenderung dan merasa tenteram kepadanya, dan Dia menjadikan di antaramu rasa kasih dan sayang. Sungguh, pada yang demikian itu benar-benar terdapat tanda-tanda bagi kaum yang berpikir.",
  ayatRef: "QS. Ar-Rum: 21",
  akad: {
    date: "Minggu, 28 Februari 2027",
    time: "08.00 – 10.00 WIB",
    venue: "Harris Convention Hall",
    address:
      "Jl. Bulevar Bar. No.JA, Marga Mulya, Kec. Bekasi Utara, Kota Bekasi, Jawa Barat 17142",
    mapsUrl: "https://maps.app.goo.gl/RFGghA9JKs57ejos6",
  },
  resepsi: {
    date: "Minggu, 28 Februari 2027",
    time: "11.00 – 13.00 WIB",
    venue: "Harris Convention Hall",
    address:
      "Jl. Bulevar Bar. No.JA, Marga Mulya, Kec. Bekasi Utara, Kota Bekasi, Jawa Barat 17142",
    mapsUrl: "https://maps.app.goo.gl/RFGghA9JKs57ejos6",
  },
  stories: [
    {
      date: "Agustus 2020",
      title: "How We Met",
      text: "Bertemu di sebuah diskusi kecil di akhir pekan. Percakapan singkat tentang buku favorit berubah menjadi obrolan yang tidak ingin kami akhiri.",
    },
    {
      date: "Januari 2021",
      title: "First Date",
      text: "Secangkir kopi, satu jam yang terasa seperti sepuluh menit. Dari situ kami tahu, ada yang layak untuk dijaga.",
    },
    {
      date: "Desember 2025",
      title: "Proposal",
      text: "Di bawah langit senja, sebuah pertanyaan sederhana dijawab dengan satu kata yang mengubah segalanya.",
    },
    {
      date: "28 Februari 2027",
      title: "Wedding",
      text: "Hari ketika dua keluarga menjadi satu. Kami ingin memulainya bersama orang-orang yang kami cintai.",
    },
  ],
  gallery: [
    "https://images.unsplash.com/photo-1519741497674-611481863552?w=1200",
    "https://images.unsplash.com/photo-1606800052052-a08af7148866?w=1200",
    "https://images.unsplash.com/photo-1511285560929-80b456fea0bc?w=1200",
    "https://images.unsplash.com/photo-1525258946800-98cfd641d0de?w=1200",
    "https://images.unsplash.com/photo-1519225421980-715cb0215aed?w=1200",
    "https://images.unsplash.com/photo-1606216794074-735e91aa2c92?w=1200",
  ],
  maxGuests: 4,
  accounts: [
    { bank: "BCA", number: "5725701234", name: "Dimas Sagara Adhiyaksa" },
    { bank: "BSI", number: "4512345678", name: "Diani Alisha Nadhifa" },
  ],
  giftName: "Diani Alisha Nadhifa",
  giftAddress:
    "Summarecon, Cluster Bluebell No. 11, Harapan Mulya, Kec. Medan Satria, Kota Bekasi 17143",
  wishes: [
    {
      name: "Nanda",
      time: "7 bulan lalu",
      text: "Selamat atas langkah barunya. Semoga kalian selalu menjadi versi terbaik dari diri sendiri saat bersama.",
    },
    {
      name: "Keke",
      time: "7 bulan lalu",
      text: "Selamat menempuh hidup baru. Semoga cinta kalian menjadi penyejuk hati di kala lelah.",
    },
    { name: "Fina & Agam", time: "7 bulan lalu", text: "Congrats bestie, semoga bahagia terus!" },
  ],
  closingText:
    "Terima kasih atas doa dan kehadiran Anda. Kehadiran Anda adalah hadiah terindah di hari bahagia kami.",
  closingPrayer:
    "Semoga Allah mengumpulkan yang terserak, menyatukan yang terpisah, dan menjadikan pernikahan ini sakinah, mawaddah, warahmah.",
  musicTitle: "Background Music",
  brand: "Usai Menanti",
};

/* ── styles (scoped .mm) ───────────────────────────────────────── */

const MM_STYLES = `
@import url("https://fonts.googleapis.com/css2?family=Fraunces:ital,opsz,wght@0,9..144,300..500;1,9..144,300..400&family=Hanken+Grotesk:wght@300..600&family=Amiri:wght@400;700&display=swap");
.mm{--mm-bg:#0c0b0a;--mm-surface:#171613;--mm-line:rgba(236,232,225,.16);--mm-ink:#ece8e1;--mm-mute:#a8a49b;--mm-serif:"Fraunces","Cormorant Garamond",Georgia,serif;--mm-sans:"Hanken Grotesk",system-ui,-apple-system,"Segoe UI",sans-serif;color-scheme:dark;font-family:var(--mm-sans);color:var(--mm-ink);background:var(--mm-bg)}
.mm-serif{font-family:var(--mm-serif);font-weight:300;letter-spacing:-.025em;line-height:1.02}
.mm-arab{font-family:"Amiri","Scheherazade New",serif;line-height:2.1}
.mm-mute{color:var(--mm-mute)}
.mm-public{height:100svh;overflow:hidden}
.mm-scroll{position:relative;height:100%;overflow-y:auto;overscroll-behavior-y:contain;scroll-behavior:smooth;scrollbar-width:thin;scrollbar-color:#3a3833 transparent}
.mm-scroll:focus{outline:none}
.mm-editor{isolation:isolate}
.mm :is(button,a,input,textarea,select):focus-visible{outline:2px solid var(--mm-ink);outline-offset:3px}
.mm-btn,.mm-ghost{display:inline-flex;align-items:center;justify-content:center;gap:.5rem;min-height:44px;padding:0 1.4rem;border-radius:999px;font-size:.82rem;letter-spacing:.03em;cursor:pointer;transition:background .25s,color .25s,border-color .25s}
.mm-btn{background:var(--mm-ink);color:#0c0b0a}.mm-btn:hover{background:#fff}
.mm-ghost{border:1px solid var(--mm-line);color:var(--mm-ink)}.mm-ghost:hover{border-color:var(--mm-ink)}
.mm-btn:disabled{opacity:.5;cursor:not-allowed}
.mm-label{display:block;font-size:.8rem;color:var(--mm-mute);margin-bottom:.35rem}
.mm-field{display:block;width:100%;background:transparent;border:0;border-bottom:1px solid var(--mm-line);padding:.7rem 0;color:var(--mm-ink);font-size:1rem;border-radius:0}
.mm-field:focus{outline:none;border-bottom-color:var(--mm-ink)}
.mm-field option{background:#171613}
.mm-seg{display:grid;grid-template-columns:repeat(3,1fr);gap:.4rem}
.mm-seg label{display:flex;align-items:center;justify-content:center;min-height:44px;padding:0 .4rem;text-align:center;font-size:.8rem;border:1px solid var(--mm-line);border-radius:999px;cursor:pointer;transition:background .2s,color .2s}
.mm-seg input{position:absolute;opacity:0;pointer-events:none}
.mm-seg input:checked+span{font-weight:600}
.mm-seg label:has(input:checked){background:var(--mm-ink);color:#0c0b0a;border-color:var(--mm-ink)}
.mm-seg label:has(input:focus-visible){outline:2px solid var(--mm-ink);outline-offset:3px}
.mm-nav{position:fixed;z-index:71;bottom:max(1rem,env(safe-area-inset-bottom));left:1rem;right:4.75rem;display:flex;gap:.2rem;overflow-x:auto;padding:.3rem;border:1px solid var(--mm-line);border-radius:999px;background:rgba(23,22,19,.92);backdrop-filter:blur(10px);scrollbar-width:none}
.mm-nav::-webkit-scrollbar{display:none}
.mm-nav button{flex:0 0 auto;min-height:36px;padding:0 .85rem;border-radius:999px;font-size:.75rem;color:var(--mm-mute);cursor:pointer;transition:background .25s,color .25s}
.mm-nav button[aria-current]{background:var(--mm-ink);color:#0c0b0a}
@media (min-width:1024px){.mm-nav{left:calc(55% + 1.5rem)}}
.mm-editor .mm-nav,.mm-editor .mm-music{position:absolute}.mm-editor .mm-nav{left:1rem}
.mm-music{position:fixed;z-index:72;right:1rem;bottom:max(1rem,env(safe-area-inset-bottom));display:grid;place-items:center;width:46px;height:46px;border-radius:50%;background:var(--mm-surface);border:1px solid var(--mm-line);color:var(--mm-ink);cursor:pointer}
.mm-status{position:fixed;z-index:72;right:1rem;bottom:4.5rem;max-width:min(20rem,85%);padding:.7rem 1rem;background:var(--mm-surface);border:1px solid var(--mm-line);font-size:.8rem}
.mm-lightbox{border:0;padding:0;margin:0;width:100vw;height:100svh;max-width:none;max-height:none;background:#0c0b0a;color:var(--mm-ink)}
.mm-lightbox::backdrop{background:#000}
.mm-lightbox[open]{display:flex;flex-direction:column}
.mm-wishes{overflow-wrap:anywhere}
@media (prefers-reduced-motion:reduce){.mm *,.mm *::before,.mm *::after{animation:none!important;transition:none!important;scroll-behavior:auto!important}}
`;

const EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];
const EASE_IO: [number, number, number, number] = [0.76, 0, 0.24, 1];

/* ── helpers ───────────────────────────────────────────────────── */

function useCountdown(target: string) {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    const t = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(t);
  }, []);
  const stamp = new Date(target).getTime();
  const diff = Number.isFinite(stamp) ? Math.max(0, stamp - now) : 0;
  return {
    d: Math.floor(diff / 86400000),
    h: Math.floor((diff % 86400000) / 3600000),
    m: Math.floor((diff % 3600000) / 60000),
    s: Math.floor((diff % 60000) / 1000),
    done: diff === 0,
  };
}

async function copyText(text: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    try {
      const ta = document.createElement("textarea");
      ta.value = text;
      ta.setAttribute("readonly", "");
      ta.style.cssText = "position:fixed;opacity:0;top:0;left:0";
      document.body.appendChild(ta);
      ta.select();
      const ok = document.execCommand("copy");
      document.body.removeChild(ta);
      return ok;
    } catch {
      return false;
    }
  }
}

const gcalStamp = (d: Date) =>
  d
    .toISOString()
    .replace(/[-:]/g, "")
    .replace(/\.\d{3}/, "");
const directionsUrl = (e: EventInfo) =>
  `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(`${e.venue}, ${e.address}`)}`;

function Reveal({
  children,
  delay = 0,
  y = 18,
  className,
}: {
  children: ReactNode;
  delay?: number;
  y?: number;
  className?: string;
}) {
  return (
    <motion.div
      className={className}
      initial={{ opacity: 0, y }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.2 }}
      transition={{ duration: 0.8, delay, ease: EASE }}
    >
      {children}
    </motion.div>
  );
}

function Section({
  id,
  children,
  className = "",
}: {
  id?: string;
  children: ReactNode;
  className?: string;
}) {
  return (
    <section
      id={id}
      tabIndex={-1}
      className={`relative px-6 py-24 outline-none md:px-14 ${className}`}
    >
      {children}
    </section>
  );
}

function Heading({
  children,
  sub,
  align = "left",
}: {
  children: ReactNode;
  sub?: string;
  align?: "left" | "center";
}) {
  return (
    <Reveal className={align === "center" ? "text-center" : ""}>
      <h2 className="mm-serif text-4xl md:text-5xl">{children}</h2>
      {sub && (
        <p
          className={`mm-mute mt-4 max-w-md text-[15px] leading-relaxed ${align === "center" ? "mx-auto" : ""}`}
        >
          {sub}
        </p>
      )}
    </Reveal>
  );
}

const NAV = [
  { id: "salam", label: "Salam" },
  { id: "mempelai", label: "Mempelai" },
  { id: "countdown", label: "Hitung mundur" },
  { id: "acara", label: "Acara" },
  { id: "kisah", label: "Kisah" },
  { id: "galeri", label: "Galeri" },
  { id: "rsvp", label: "RSVP" },
  { id: "hadiah", label: "Hadiah" },
  { id: "ucapan", label: "Ucapan" },
  { id: "penutup", label: "Penutup" },
];

/* ── 01 cover ──────────────────────────────────────────────────── */

function Cover({
  p,
  guest,
  onOpen,
  editing,
}: {
  p: PinviteMinimalModernProps;
  guest: string;
  onOpen: () => void;
  editing: boolean;
}) {
  return (
    <motion.div
      initial={false}
      exit={{ y: "-100%" }}
      transition={{ duration: 1, ease: EASE_IO }}
      role="region"
      aria-label="Sampul undangan"
      className={`${editing ? "absolute" : "fixed"} inset-0 z-[80] overflow-y-auto overscroll-contain bg-[#0c0b0a]`}
    >
      {p.coverVideo ? (
        <video
          src={p.coverVideo}
          poster={p.coverImage}
          autoPlay
          muted
          loop
          playsInline
          className="absolute inset-0 h-full w-full object-cover opacity-70"
        />
      ) : (
        <img
          fetchPriority="high"
          src={p.coverImage}
          alt=""
          className="absolute inset-0 h-full w-full object-cover opacity-70"
        />
      )}
      <div className="absolute inset-0 bg-gradient-to-t from-[#0c0b0a] via-[#0c0b0a]/40 to-[#0c0b0a]/70" />
      <div className="relative flex min-h-full flex-col justify-between gap-8 px-6 pb-12 pt-10 md:px-16">
        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.3, duration: 1 }}
          className="text-sm tracking-wide text-[#ece8e1]/80"
        >
          The Wedding of
        </motion.p>
        <div>
          <h1 className="mm-serif overflow-hidden text-[clamp(4rem,17vw,9.5rem)] text-[#ece8e1]">
            {[p.bride, `& ${p.groom}`].map((line, i) => (
              <span key={line} className="block overflow-hidden pb-[.06em]">
                <motion.span
                  className="block"
                  initial={{ y: "105%" }}
                  animate={{ y: 0 }}
                  transition={{ duration: 1.1, delay: 0.25 + i * 0.15, ease: EASE }}
                >
                  {line}
                </motion.span>
              </span>
            ))}
          </h1>
          <div className="mt-8 flex flex-col gap-6 border-t border-[#ece8e1]/20 pt-6 md:flex-row md:items-end md:justify-between">
            <div className="space-y-1">
              <p className="text-sm text-[#ece8e1]/80">{p.dateLong}</p>
              <p className="text-sm text-[#a8a49b]">Kepada Yth.</p>
              <p className="mm-serif text-2xl" style={{ lineHeight: 1.2 }}>
                {guest}
              </p>
            </div>
            <button type="button" onClick={onOpen} className="mm-btn self-start md:self-auto">
              Buka Undangan
            </button>
          </div>
        </div>
      </div>
    </motion.div>
  );
}

/* ── music + nav ───────────────────────────────────────────────── */

function MusicButton({
  playing,
  onToggle,
  title,
}: {
  playing: boolean;
  onToggle: () => void;
  title?: string;
}) {
  return (
    <button
      type="button"
      onClick={onToggle}
      title={title}
      aria-label={playing ? "Jeda musik" : "Putar musik"}
      className="mm-music"
    >
      {playing ? <Pause size={16} /> : <Play size={16} />}
    </button>
  );
}

function NavMenu({ scroller }: { scroller: RefObject<HTMLDivElement | null> }) {
  const [active, setActive] = useState(NAV[0].id);
  const navRef = useRef<HTMLElement>(null);
  const reduce = useReducedMotion();

  useEffect(() => {
    const root = scroller.current;
    if (!root) return;
    const update = () => {
      const edge = root.getBoundingClientRect().top + root.clientHeight * 0.35;
      let next = NAV[0].id;
      NAV.forEach(({ id }) => {
        const el = root.querySelector<HTMLElement>(`#${id}`);
        if (el && el.getBoundingClientRect().top <= edge) next = id;
      });
      setActive(next);
    };
    root.addEventListener("scroll", update, { passive: true });
    update();
    return () => root.removeEventListener("scroll", update);
  }, [scroller]);

  useEffect(() => {
    const nav = navRef.current;
    const btn = nav?.querySelector<HTMLElement>("[aria-current]");
    if (nav && btn)
      nav.scrollTo({
        left: btn.offsetLeft - nav.clientWidth / 2 + btn.clientWidth / 2,
        behavior: reduce ? "auto" : "smooth",
      });
  }, [active, reduce]);

  const go = (id: string) => {
    const root = scroller.current;
    const el = root?.querySelector<HTMLElement>(`#${id}`);
    if (!root || !el) return;
    root.scrollTo({
      top: root.scrollTop + el.getBoundingClientRect().top - root.getBoundingClientRect().top,
      behavior: reduce ? "auto" : "smooth",
    });
    el.focus({ preventScroll: true });
  };

  return (
    <nav ref={navRef} className="mm-nav" aria-label="Bagian undangan">
      {NAV.map((n) => (
        <button
          key={n.id}
          type="button"
          aria-current={active === n.id ? "location" : undefined}
          onClick={() => go(n.id)}
        >
          {n.label}
        </button>
      ))}
    </nav>
  );
}

/* ── 02 salam ──────────────────────────────────────────────────── */

function Salam({ p }: { p: PinviteMinimalModernProps }) {
  return (
    <Section id="salam" className="text-center">
      <Reveal>
        <p lang="ar" dir="rtl" className="mm-arab text-3xl md:text-4xl">
          بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ
        </p>
        <p className="mm-serif mt-10 text-3xl italic md:text-4xl" style={{ lineHeight: 1.15 }}>
          Assalamu’alaikum Warahmatullahi Wabarakatuh
        </p>
        <p className="mm-mute mx-auto mt-8 max-w-md text-[15px] leading-8">{p.opening}</p>
      </Reveal>
      <Reveal delay={0.1}>
        <div className="mx-auto my-14 h-px w-16 bg-[var(--mm-line)]" />
        <p lang="ar" dir="rtl" className="mm-arab mx-auto max-w-lg text-2xl">
          {p.ayatArab}
        </p>
        <blockquote className="mx-auto mt-8 max-w-md">
          <p className="mm-serif text-xl italic" style={{ lineHeight: 1.6 }}>
            “{p.ayat}”
          </p>
          <footer className="mm-mute mt-5 text-sm">{p.ayatRef}</footer>
        </blockquote>
      </Reveal>
    </Section>
  );
}

/* ── 03 mempelai ───────────────────────────────────────────────── */

function Person({
  name,
  role,
  parents,
  ig,
  photo,
}: {
  name: string;
  role: string;
  parents: string;
  ig?: string;
  photo: string;
}) {
  return (
    <Reveal>
      <figure className="overflow-hidden">
        <img
          loading="lazy"
          decoding="async"
          src={photo}
          alt={`Potret ${name}`}
          className="aspect-[4/5] w-full object-cover"
        />
      </figure>
      <div className="mt-6">
        <p className="mm-mute text-sm">{role}</p>
        <h3 className="mm-serif mt-2 text-3xl md:text-4xl" style={{ lineHeight: 1.1 }}>
          {name}
        </h3>
        <p className="mm-mute mt-4 whitespace-pre-line text-[15px] leading-7">{parents}</p>
        {ig && (
          <a
            href={`https://instagram.com/${ig}`}
            target="_blank"
            rel="noreferrer"
            className="mm-ghost mt-5"
          >
            <AtSign size={14} /> {ig}
          </a>
        )}
      </div>
    </Reveal>
  );
}

function Couple({ p }: { p: PinviteMinimalModernProps }) {
  return (
    <Section id="mempelai" className="space-y-16">
      <Heading sub="Dengan penuh syukur, kami persembahkan kedua mempelai.">Kedua mempelai</Heading>
      <Person
        role="Mempelai wanita"
        name={p.brideFull}
        parents={p.brideParents}
        ig={p.brideIg}
        photo={p.bridePhoto}
      />
      <p aria-hidden className="mm-serif text-center text-6xl italic text-[var(--mm-mute)]">
        &amp;
      </p>
      <Person
        role="Mempelai pria"
        name={p.groomFull}
        parents={p.groomParents}
        ig={p.groomIg}
        photo={p.groomPhoto}
      />
    </Section>
  );
}

/* ── 04 countdown ──────────────────────────────────────────────── */

function CountUnit({ value, label }: { value: number; label: string }) {
  const text = String(value).padStart(2, "0");
  return (
    <div className="text-center">
      <div
        aria-hidden
        className="mm-serif relative h-[1.15em] overflow-hidden text-5xl tabular-nums sm:text-7xl"
        style={{ lineHeight: 1.15 }}
      >
        <AnimatePresence mode="popLayout" initial={false}>
          <motion.span
            key={text}
            className="block"
            initial={{ y: "100%", opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: "-100%", opacity: 0 }}
            transition={{ duration: 0.45, ease: EASE }}
          >
            {text}
          </motion.span>
        </AnimatePresence>
      </div>
      <p className="mm-mute mt-2 text-xs">{label}</p>
    </div>
  );
}

function Countdown({ p }: { p: PinviteMinimalModernProps }) {
  const c = useCountdown(p.targetDate);
  const calendarUrl = useMemo(() => {
    const start = new Date(p.targetDate);
    const end = p.endDate ? new Date(p.endDate) : new Date(start.getTime() + 5 * 3600000);
    if (!Number.isFinite(start.getTime()) || !Number.isFinite(end.getTime())) return "";
    const q = new URLSearchParams({
      action: "TEMPLATE",
      text: `The Wedding of ${p.bride} & ${p.groom}`,
      dates: `${gcalStamp(start)}/${gcalStamp(end)}`,
      details: `Akad: ${p.akad.time}. Resepsi: ${p.resepsi.time}.`,
      location: `${p.resepsi.venue}, ${p.resepsi.address}`,
    });
    return `https://www.google.com/calendar/render?${q.toString()}`;
  }, [p]);

  return (
    <Section id="countdown" className="bg-[#171613] text-center">
      <Heading
        align="center"
        sub={c.done ? "Hari yang dinanti telah tiba." : "Menuju hari bahagia kami."}
      >
        {p.dateLong}
      </Heading>
      <p className="sr-only" role="timer">
        {c.d} hari lagi menuju hari pernikahan
      </p>
      <Reveal
        delay={0.1}
        className="mx-auto mt-14 grid max-w-xl grid-cols-4 gap-2 border-y border-[var(--mm-line)] py-8"
      >
        <CountUnit value={c.d} label="Hari" />
        <CountUnit value={c.h} label="Jam" />
        <CountUnit value={c.m} label="Menit" />
        <CountUnit value={c.s} label="Detik" />
      </Reveal>
      {calendarUrl && (
        <Reveal delay={0.15} className="mt-10">
          <a href={calendarUrl} target="_blank" rel="noreferrer" className="mm-btn">
            <CalendarPlus size={16} /> Simpan ke Google Calendar
          </a>
        </Reveal>
      )}
    </Section>
  );
}

/* ── 05 acara ──────────────────────────────────────────────────── */

function EventBlock({ title, e }: { title: string; e: EventInfo }) {
  return (
    <Reveal>
      <article className="border-t border-[var(--mm-line)] pt-8">
        <h3 className="mm-serif text-3xl md:text-4xl">{title}</h3>
        <p className="mm-mute mt-5 text-[15px]">{e.date}</p>
        <p className="mm-serif mt-1 text-4xl md:text-5xl" style={{ lineHeight: 1.1 }}>
          {e.time}
        </p>
        <p className="mt-6 text-lg font-medium">{e.venue}</p>
        <p className="mm-mute mt-1 max-w-sm text-[15px] leading-7">{e.address}</p>
        <div className="mt-6 flex flex-wrap gap-3">
          <a href={e.mapsUrl} target="_blank" rel="noreferrer" className="mm-btn">
            <MapPin size={15} /> Buka Google Maps
          </a>
          <a href={directionsUrl(e)} target="_blank" rel="noreferrer" className="mm-ghost">
            <Navigation size={15} /> Petunjuk arah
          </a>
        </div>
      </article>
    </Reveal>
  );
}

function Events({ p }: { p: PinviteMinimalModernProps }) {
  return (
    <Section id="acara" className="space-y-14">
      <Heading sub="Kami menantikan kehadiran Anda pada rangkaian acara berikut.">
        Detail acara
      </Heading>
      <EventBlock title="Akad nikah" e={p.akad} />
      <EventBlock title="Resepsi" e={p.resepsi} />
    </Section>
  );
}

/* ── 06 love story ─────────────────────────────────────────────── */

function LoveStory({ stories }: { stories: Story[] }) {
  return (
    <Section id="kisah" className="bg-[#171613]">
      <Heading sub="Empat bab perjalanan kami, dari kenalan hingga kini.">Love story</Heading>
      <ol className="relative mt-16">
        <motion.span
          aria-hidden
          className="absolute left-[1.2rem] top-2 h-[calc(100%-1rem)] w-px origin-top bg-[var(--mm-line)]"
          initial={{ scaleY: 0 }}
          whileInView={{ scaleY: 1 }}
          viewport={{ once: true }}
          transition={{ duration: 1.8, ease: EASE }}
        />
        {stories.map((s, i) => (
          <li
            key={`${s.title}-${i}`}
            className="relative grid grid-cols-[2.4rem_1fr] gap-x-6 pb-14 last:pb-0"
          >
            <span className="mm-serif relative h-fit bg-[#171613] py-1 text-sm text-[var(--mm-mute)]">
              {String(i + 1).padStart(2, "0")}
            </span>
            <Reveal>
              <p className="mm-mute text-sm">{s.date}</p>
              <h3 className="mm-serif mt-2 text-3xl md:text-4xl" style={{ lineHeight: 1.1 }}>
                {s.title}
              </h3>
              <p className="mm-mute mt-4 max-w-md text-[15px] leading-8">{s.text}</p>
              {s.image && (
                <img
                  loading="lazy"
                  decoding="async"
                  src={s.image}
                  alt={s.title}
                  className="mt-6 aspect-[4/3] w-full object-cover"
                />
              )}
            </Reveal>
          </li>
        ))}
      </ol>
    </Section>
  );
}

/* ── 07 galeri + lightbox ──────────────────────────────────────── */

function Lightbox({
  items,
  index,
  onChange,
}: {
  items: MediaItem[];
  index: number | null;
  onChange: (i: number | null) => void;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  const startX = useRef<number | null>(null);
  useEffect(() => {
    const d = ref.current;
    if (!d) return;
    if (index !== null && !d.open) d.showModal();
    if (index === null && d.open) d.close();
  }, [index]);
  const move = useCallback(
    (delta: number) => {
      if (index !== null && items.length) onChange((index + delta + items.length) % items.length);
    },
    [index, items.length, onChange],
  );
  const item = index !== null ? items[index] : undefined;
  return (
    <dialog
      ref={ref}
      aria-label="Galeri prewedding"
      className="mm-lightbox"
      onClose={() => onChange(null)}
      onKeyDown={(e) => {
        if (e.key === "ArrowRight") move(1);
        if (e.key === "ArrowLeft") move(-1);
      }}
      onPointerDown={(e) => {
        startX.current = e.clientX;
      }}
      onPointerUp={(e) => {
        if (startX.current === null) return;
        const dx = e.clientX - startX.current;
        startX.current = null;
        if (Math.abs(dx) > 60) move(dx < 0 ? 1 : -1);
      }}
    >
      <div className="flex items-center justify-between px-5 py-3">
        <span aria-live="polite" className="mm-mute text-sm">
          {index !== null ? index + 1 : 0} / {items.length}
        </span>
        <button
          type="button"
          autoFocus
          onClick={() => onChange(null)}
          className="mm-ghost"
          aria-label="Tutup galeri"
        >
          <X size={16} /> Tutup
        </button>
      </div>
      <div className="relative flex min-h-0 flex-1 items-center justify-center px-2">
        <button
          type="button"
          onClick={() => move(-1)}
          aria-label="Sebelumnya"
          className="mm-ghost absolute left-3 z-10 !px-0 h-11 w-11"
        >
          <ChevronLeft size={18} />
        </button>
        {item?.kind === "video" ? (
          <video
            key={item.src}
            src={item.src}
            poster={item.poster}
            controls
            autoPlay
            playsInline
            className="max-h-full max-w-full"
          />
        ) : (
          item && (
            <img
              key={item.src}
              src={item.src}
              alt={`Foto prewedding ${(index ?? 0) + 1}`}
              className="max-h-full max-w-full object-contain"
            />
          )
        )}
        <button
          type="button"
          onClick={() => move(1)}
          aria-label="Berikutnya"
          className="mm-ghost absolute right-3 z-10 !px-0 h-11 w-11"
        >
          <ChevronRight size={18} />
        </button>
      </div>
      <div className="h-4" />
    </dialog>
  );
}

function Gallery({ p }: { p: PinviteMinimalModernProps }) {
  const [open, setOpen] = useState<number | null>(null);
  const items = useMemo<MediaItem[]>(
    () => [
      ...(p.galleryVideoUrl
        ? [
            {
              kind: "video" as const,
              src: p.galleryVideoUrl,
              poster: p.galleryVideoPoster || p.gallery[0],
            },
          ]
        : []),
      ...p.gallery.map((src) => ({ kind: "image" as const, src })),
    ],
    [p.galleryVideoUrl, p.galleryVideoPoster, p.gallery],
  );
  return (
    <Section id="galeri">
      <Heading sub="Potongan momen yang kami simpan. Ketuk untuk melihat layar penuh.">
        Galeri
      </Heading>
      <div className="mt-12 grid grid-cols-2 gap-2">
        {items.map((m, i) => (
          <Reveal
            key={m.src + i}
            delay={(i % 2) * 0.06}
            className={i % 5 === 0 ? "col-span-2" : ""}
          >
            <button
              type="button"
              onClick={() => setOpen(i)}
              aria-label={m.kind === "video" ? "Putar video prewedding" : `Buka foto ${i + 1}`}
              className="group relative block w-full overflow-hidden"
            >
              <img
                loading="lazy"
                decoding="async"
                src={m.kind === "video" ? m.poster : m.src}
                alt={m.kind === "video" ? "Video prewedding" : `Foto prewedding ${i + 1}`}
                className={`w-full object-cover transition duration-700 group-hover:scale-[1.03] ${i % 5 === 0 ? "aspect-[16/10]" : "aspect-[3/4]"}`}
              />
              {m.kind === "video" && (
                <span className="absolute inset-0 grid place-items-center bg-black/30">
                  <span className="grid h-16 w-16 place-items-center rounded-full bg-[#ece8e1] text-[#0c0b0a]">
                    <Play size={22} />
                  </span>
                </span>
              )}
            </button>
          </Reveal>
        ))}
      </div>
      <Lightbox items={items} index={open} onChange={setOpen} />
    </Section>
  );
}

/* ── wishes (shared state: RSVP + guestbook) ───────────────────── */

function useWishes(initial: Wish[], backend: InvitationBackend | undefined, editing: boolean) {
  const [wishes, setWishes] = useState<Wish[]>(initial);
  const [error, setError] = useState("");
  const mounted = useRef(false);
  const refresh = useCallback(async () => {
    if (!backend || editing) return;
    try {
      const list = await backend.listWishes();
      if (mounted.current) {
        setWishes(list);
        setError("");
      }
    } catch {
      if (mounted.current) setError("Ucapan terbaru belum dapat dimuat.");
    }
  }, [backend, editing]);
  useEffect(() => {
    mounted.current = true;
    setWishes(initial);
    void refresh();
    const off = !editing
      ? backend?.subscribe?.(() => {
          void refresh();
        })
      : undefined;
    return () => {
      mounted.current = false;
      off?.();
    };
  }, [backend, editing, initial, refresh]);
  return { wishes, error, refresh };
}

/* ── 08 rsvp ───────────────────────────────────────────────────── */

const ATTENDANCE: Attendance[] = ["Hadir", "Tidak Hadir", "Masih Ragu"];

function RsvpForm({
  backend,
  editing,
  maxGuests,
  onRefresh,
}: {
  backend?: InvitationBackend;
  editing: boolean;
  maxGuests: number;
  onRefresh: () => Promise<void>;
}) {
  const id = useId();
  const [busy, setBusy] = useState(false);
  const [status, setStatus] = useState<{ ok: boolean; text: string } | null>(null);
  const [attendance, setAttendance] = useState<Attendance>("Hadir");
  const request = useRef<string | null>(null);
  const inFlight = useRef(false);
  const enabled = !!backend && !editing;

  const onSubmit = async (ev: FormEvent<HTMLFormElement>) => {
    ev.preventDefault();
    if (!backend || editing || inFlight.current) return;
    const form = ev.currentTarget;
    const v = new FormData(form);
    const name = String(v.get("name") ?? "").trim();
    const text = String(v.get("text") ?? "").trim();
    if (!name) {
      setStatus({ ok: false, text: "Nama wajib diisi." });
      return;
    }
    request.current ??= crypto.randomUUID();
    const entry: RsvpSubmission = {
      requestId: request.current,
      name,
      text,
      attendance,
      guests:
        attendance === "Hadir" ? Math.min(maxGuests, Math.max(1, Number(v.get("guests")) || 1)) : 0,
    };
    inFlight.current = true;
    setBusy(true);
    setStatus(null);
    try {
      await backend.submit(entry);
      setStatus({ ok: true, text: "Konfirmasi terkirim. Terima kasih!" });
      request.current = null;
      form.reset();
      setAttendance("Hadir");
      void onRefresh();
    } catch {
      setStatus({
        ok: false,
        text: "Belum berhasil terkirim. Isian Anda masih tersimpan, coba kirim lagi.",
      });
    } finally {
      inFlight.current = false;
      setBusy(false);
    }
  };

  return (
    <form
      className="mt-12 space-y-7"
      onChange={() => {
        if (!inFlight.current) request.current = null;
      }}
      onSubmit={onSubmit}
    >
      {!enabled && (
        <p className="mm-mute text-sm">
          {editing
            ? "Mode editor: pengiriman dinonaktifkan."
            : "Form belum aktif. Hubungkan backend untuk mengaktifkan pengiriman."}
        </p>
      )}
      <fieldset disabled={!enabled || busy} className="space-y-7 disabled:opacity-60">
        <div>
          <label className="mm-label" htmlFor={`${id}-name`}>
            Nama
          </label>
          <input
            id={`${id}-name`}
            name="name"
            required
            maxLength={100}
            autoComplete="name"
            className="mm-field"
          />
        </div>
        <div role="radiogroup" aria-label="Status kehadiran">
          <span className="mm-label">Kehadiran</span>
          <div className="mm-seg">
            {ATTENDANCE.map((a) => (
              <label key={a} className="relative">
                <input
                  type="radio"
                  name="attendance"
                  value={a}
                  checked={attendance === a}
                  onChange={() => setAttendance(a)}
                />
                <span>{a}</span>
              </label>
            ))}
          </div>
        </div>
        {attendance === "Hadir" && (
          <div>
            <label className="mm-label" htmlFor={`${id}-guests`}>
              Jumlah tamu
            </label>
            <select id={`${id}-guests`} name="guests" defaultValue="1" className="mm-field">
              {Array.from({ length: maxGuests }, (_, i) => i + 1).map((n) => (
                <option key={n} value={n}>
                  {n} orang
                </option>
              ))}
            </select>
          </div>
        )}
        <div>
          <label className="mm-label" htmlFor={`${id}-text`}>
            Ucapan &amp; doa (tampil untuk tamu lain)
          </label>
          <textarea
            id={`${id}-text`}
            name="text"
            rows={3}
            maxLength={2000}
            className="mm-field resize-none"
          />
        </div>
        <button type="submit" className="mm-btn w-full">
          {busy ? "Mengirim…" : "Kirim konfirmasi"}
        </button>
      </fieldset>
      <p role="status" className={`text-sm ${status?.ok ? "" : "text-[#e7b4a8]"}`}>
        {status?.text}
      </p>
    </form>
  );
}

function Rsvp({
  backend,
  editing,
  maxGuests,
  onRefresh,
}: {
  backend?: InvitationBackend;
  editing: boolean;
  maxGuests: number;
  onRefresh: () => Promise<void>;
}) {
  return (
    <Section id="rsvp" className="bg-[#171613]">
      <Heading sub="Mohon konfirmasi kehadiran agar kami dapat menyiapkan segalanya dengan baik.">
        RSVP
      </Heading>
      <RsvpForm backend={backend} editing={editing} maxGuests={maxGuests} onRefresh={onRefresh} />
    </Section>
  );
}

/* ── 09 hadiah ─────────────────────────────────────────────────── */

function CopyRow({ label, value, sub }: { label: string; value: string; sub?: string }) {
  const [done, setDone] = useState(false);
  const [error, setError] = useState("");
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  useEffect(
    () => () => {
      if (timer.current) clearTimeout(timer.current);
    },
    [],
  );
  const copy = async () => {
    const ok = await copyText(value);
    setDone(ok);
    setError(ok ? "" : "Tidak dapat menyalin. Pilih dan salin teks secara manual.");
    if (timer.current) clearTimeout(timer.current);
    if (ok) timer.current = setTimeout(() => setDone(false), 2200);
  };
  return (
    <div className="border-t border-[var(--mm-line)] py-6">
      <p className="mm-mute text-sm">{label}</p>
      <p className="mm-serif mt-2 break-words text-2xl md:text-3xl" style={{ lineHeight: 1.2 }}>
        {value}
      </p>
      {sub && <p className="mm-mute mt-1 text-[15px]">{sub}</p>}
      <button type="button" onClick={() => void copy()} className="mm-ghost mt-4">
        {done ? <Check size={15} /> : <Copy size={15} />} {done ? "Tersalin" : "Salin"}
      </button>
      <p role="status" className="mt-2 text-sm text-[#e7b4a8]">
        {error}
      </p>
    </div>
  );
}

function GiftConfirmation({ phone }: { phone: string }) {
  const id = useId();
  const [name, setName] = useState("");
  const [gift, setGift] = useState("");
  if (!/^\d{8,15}$/.test(phone)) return null;
  const msg = `Halo, saya ${name.trim()}. Ingin mengonfirmasi hadiah: ${gift.trim()}.`;
  return (
    <div className="mt-8 space-y-5 border-t border-[var(--mm-line)] pt-8">
      <p className="mm-serif text-2xl">Konfirmasi hadiah</p>
      <div>
        <label className="mm-label" htmlFor={`${id}-n`}>
          Nama pengirim
        </label>
        <input
          id={`${id}-n`}
          className="mm-field"
          value={name}
          maxLength={100}
          onChange={(e) => setName(e.target.value)}
        />
      </div>
      <div>
        <label className="mm-label" htmlFor={`${id}-g`}>
          Keterangan hadiah
        </label>
        <input
          id={`${id}-g`}
          className="mm-field"
          value={gift}
          maxLength={300}
          onChange={(e) => setGift(e.target.value)}
        />
      </div>
      {name.trim() && gift.trim() && (
        <a
          className="mm-btn"
          href={`https://wa.me/${phone}?text=${encodeURIComponent(msg)}`}
          target="_blank"
          rel="noreferrer"
        >
          Kirim via WhatsApp
        </a>
      )}
    </div>
  );
}

function Gift({ p }: { p: PinviteMinimalModernProps }) {
  return (
    <Section id="hadiah">
      <Heading sub="Doa restu Anda sudah lebih dari cukup. Bila ingin berbagi kebahagiaan, silakan melalui:">
        Wedding gift
      </Heading>
      <div className="mt-12">
        {p.accounts.map((a) => (
          <Reveal key={a.number}>
            <CopyRow label={a.bank} value={a.number} sub={`a.n. ${a.name}`} />
          </Reveal>
        ))}
        {p.qrisImage && (
          <Reveal>
            <div className="border-t border-[var(--mm-line)] py-6">
              <p className="mm-mute text-sm">QRIS</p>
              <img
                loading="lazy"
                src={p.qrisImage}
                alt="Kode QRIS untuk hadiah pernikahan"
                className="mt-4 h-56 w-56 bg-white p-3 object-contain"
              />
              <p className="mm-mute mt-3 text-sm">
                Pindai dengan aplikasi bank atau e-wallet apa pun.
              </p>
            </div>
          </Reveal>
        )}
        {p.giftAddress && (
          <Reveal>
            <CopyRow
              label="Kirim kado fisik"
              value={p.giftAddress}
              sub={p.giftName ? `Penerima: ${p.giftName}` : undefined}
            />
          </Reveal>
        )}
        {p.giftWhatsApp && <GiftConfirmation phone={p.giftWhatsApp} />}
      </div>
    </Section>
  );
}

/* ── 10 guestbook ──────────────────────────────────────────────── */

function Guestbook({
  wishes,
  error,
  onRetry,
}: {
  wishes: Wish[];
  error: string;
  onRetry: () => Promise<void>;
}) {
  const [shown, setShown] = useState(5);
  return (
    <Section id="ucapan" className="bg-[#171613]">
      <Heading sub={`${wishes.length} ucapan dan doa dari keluarga serta sahabat.`}>
        Ucapan &amp; doa
      </Heading>
      {error && (
        <div role="status" className="mt-8 flex items-center gap-4 text-sm text-[#e7b4a8]">
          {error}{" "}
          <button type="button" className="mm-ghost" onClick={() => void onRetry()}>
            Muat ulang
          </button>
        </div>
      )}
      {!wishes.length && !error && (
        <p className="mm-mute mt-10 text-[15px]">
          Belum ada ucapan. Jadilah yang pertama lewat form RSVP.
        </p>
      )}
      <ul className="mm-wishes mt-12 space-y-0">
        <AnimatePresence initial={false}>
          {wishes.slice(0, shown).map((w, i) => (
            <motion.li
              key={`${w.name}-${w.time}-${i}`}
              layout
              initial={{ opacity: 0, y: -12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, ease: EASE }}
              className="grid grid-cols-[2.5rem_1fr] gap-4 border-t border-[var(--mm-line)] py-6"
            >
              <span
                aria-hidden
                className="mm-serif grid h-10 w-10 place-items-center rounded-full border border-[var(--mm-line)] text-lg"
                style={{ lineHeight: 1 }}
              >
                {(w.name.trim()[0] || "?").toUpperCase()}
              </span>
              <div>
                <p className="flex flex-wrap items-baseline gap-x-3">
                  <span className="font-medium">{w.name}</span>
                  <span className="mm-mute text-xs">{w.time}</span>
                </p>
                <p className="mm-mute mt-2 whitespace-pre-wrap break-words text-[15px] leading-7">
                  {w.text}
                </p>
              </div>
            </motion.li>
          ))}
        </AnimatePresence>
      </ul>
      {wishes.length > shown && (
        <button type="button" className="mm-ghost mt-6" onClick={() => setShown((n) => n + 5)}>
          Lihat lebih banyak
        </button>
      )}
    </Section>
  );
}

/* ── 11 penutup ────────────────────────────────────────────────── */

function Closing({ p, onTop }: { p: PinviteMinimalModernProps; onTop: () => void }) {
  return (
    <Section id="penutup" className="pb-40 text-center">
      <Reveal>
        <p className="mm-mute mx-auto max-w-md text-[15px] leading-8">{p.closingText}</p>
        <p className="mm-serif mx-auto mt-8 max-w-md text-xl italic" style={{ lineHeight: 1.6 }}>
          {p.closingPrayer}
        </p>
        <p lang="ar" dir="rtl" className="mm-arab mt-10 text-2xl">
          وَالسَّلَامُ عَلَيْكُمْ وَرَحْمَةُ اللَّهِ وَبَرَكَاتُهُ
        </p>
        <p className="mm-serif mt-2 text-lg italic">Wassalamu’alaikum Warahmatullahi Wabarakatuh</p>
        <p className="mm-serif mt-14 text-[clamp(3.2rem,12vw,5.5rem)]">
          {p.bride}
          <br />
          &amp; {p.groom}
        </p>
        <button type="button" onClick={onTop} className="mm-ghost mt-12">
          <ArrowUp size={15} /> Kembali ke atas
        </button>
        <p className="mm-mute mt-14 text-xs">Undangan digital · {displayTemplateBrand(p.brand)}</p>
      </Reveal>
    </Section>
  );
}

/* ── root ──────────────────────────────────────────────────────── */

export function PinviteMinimalModern({
  data,
  editing = false,
  backend,
}: {
  data?: Partial<PinviteMinimalModernProps>;
  editing?: boolean;
  backend?: InvitationBackend;
}) {
  const d = defaultPinviteMinimalModernProps;
  const p: PinviteMinimalModernProps = {
    ...d,
    ...(data ?? {}),
    akad: { ...d.akad, ...data?.akad },
    resepsi: { ...d.resepsi, ...data?.resepsi },
  };
  const guest = useContext(GuestNameContext) || p.guestName || "Tamu Undangan";
  const view = usePreviewView();
  const changeView = usePreviewViewChange();
  const publicActions = usePublicActions();
  const embedded = editing || !!view;
  const [localOpened, setLocalOpened] = useState(editing);
  const opened = view ? view === "content" : localOpened;
  const setOpened = (next: boolean) => {
    if (view && changeView) changeView(next ? "content" : "cover");
    else setLocalOpened(next);
  };
  const [playing, setPlaying] = useState(false);
  const [musicError, setMusicError] = useState("");
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const scroller = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotion();
  const { wishes, error, refresh } = useWishes(p.wishes, backend, embedded);

  useEffect(() => {
    if (scroller.current) scroller.current.inert = !opened;
    if (opened) scroller.current?.focus({ preventScroll: true });
  }, [opened]);

  useEffect(() => {
    if ((!opened || embedded) && audioRef.current) audioRef.current.pause();
  }, [opened, embedded]);

  const handleOpen = () => {
    setOpened(true);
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
    if (el.paused)
      el.play()
        .then(() => {
          setPlaying(true);
          setMusicError("");
        })
        .catch(() => setMusicError("Musik tidak dapat diputar. Silakan coba lagi."));
    else {
      el.pause();
      setPlaying(false);
    }
  };

  const toTop = () => scroller.current?.scrollTo({ top: 0, behavior: reduce ? "auto" : "smooth" });

  return (
    <MotionConfig reducedMotion="user">
      <div
        style={view ? { height: "100dvh" } : undefined}
        className={`mm ${embedded ? "mm-editor flex h-full min-h-0 flex-col overflow-hidden" : "mm-public"} relative w-full`}
      >
        <style dangerouslySetInnerHTML={{ __html: MM_STYLES }} />

        {editing && !view && (
          <div className="relative z-[90] flex shrink-0 gap-2 bg-black p-2 text-white">
            <button type="button" aria-pressed={!opened} onClick={() => setOpened(false)}>
              Sampul
            </button>
            <button type="button" aria-pressed={opened} onClick={() => setOpened(true)}>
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

        {/* Foto mempelai fixed (desktop) */}
        {!embedded && (
          <div className="fixed inset-y-0 left-0 z-0 hidden w-[55%] lg:block">
            <img src={p.sideImage} alt="" className="h-full w-full object-cover" />
            <div className="absolute inset-0 bg-gradient-to-r from-transparent via-[#0c0b0a]/20 to-[#0c0b0a]" />
            <div className="absolute bottom-12 left-12">
              <p className="text-sm text-[#ece8e1]/80">The Wedding of</p>
              <p className="mm-serif mt-2 text-7xl">
                {p.bride}
                <br />
                &amp; {p.groom}
              </p>
              <p className="mt-4 text-sm text-[#ece8e1]/80">{p.dateLong}</p>
            </div>
          </div>
        )}

        {/* Kolom informasi */}
        <div
          ref={scroller}
          tabIndex={-1}
          role="main"
          aria-label="Isi undangan"
          className={`mm-scroll z-10 ${embedded ? "min-h-0 flex-1" : "ml-auto w-full bg-[#0c0b0a] lg:w-[45%]"}`}
        >
          <Salam p={p} />
          <Couple p={p} />
          <Countdown p={p} />
          <Events p={p} />
          <LoveStory stories={p.stories} />
          <Gallery p={p} />
          {publicActions ? (
            <section id="rsvp" className="p-8 text-center">
              <a className="mm-btn" href="#guest-actions">
                Konfirmasi Kehadiran &amp; Ucapan
              </a>
            </section>
          ) : (
            <Rsvp
              backend={backend}
              editing={embedded}
              maxGuests={p.maxGuests ?? 4}
              onRefresh={refresh}
            />
          )}
          <Gift p={p} />
          {!publicActions && <Guestbook wishes={wishes} error={error} onRetry={refresh} />}
          <Closing p={p} onTop={toTop} />
        </div>

        {opened && (
          <>
            <NavMenu scroller={scroller} />
            {p.musicSrc && !embedded && (
              <MusicButton playing={playing} onToggle={toggleMusic} title={p.musicTitle} />
            )}
            {musicError && (
              <p role="status" className="mm-status">
                {musicError}
              </p>
            )}
          </>
        )}

        <AnimatePresence>
          {!opened && <Cover p={p} guest={guest} onOpen={handleOpen} editing={embedded} />}
        </AnimatePresence>
      </div>
    </MotionConfig>
  );
}

export default PinviteMinimalModern;
