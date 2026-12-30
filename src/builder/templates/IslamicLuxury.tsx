import { displayTemplateBrand } from "@/lib/kb/catalogMetadata";
import { usePublicActions } from "@/components/public/PreviewView";
import { usePreviewView, usePreviewViewChange } from "@/components/public/PreviewView";
import { GuestName } from "@/components/public/GuestName";
import { useEffect, useRef, useState } from "react";
import { motion, AnimatePresence, useReducedMotion } from "framer-motion";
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
  ArrowUpRight,
  ArrowDown,
  Check,
} from "lucide-react";

import "./IslamicLuxury.css";

// Konten undangan Islamic Luxury, termasuk ayat Arab.
export interface IslamicLuxuryProps {
  guestName?: string;
  coverImage?: string;
  coverVideo?: string;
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
  dateShort: string;
  year: string;
  targetDate: string;
  ayat?: string;
  ayatArab?: string; // Tambahan untuk Islamic Luxury
  ayatRef?: string; // Tambahan untuk referensi surah
  stories: { title: string; text: string }[];
  akad: { date: string; time: string; venue: string; address: string; mapsUrl: string };
  resepsi: { date: string; time: string; venue: string; address: string; mapsUrl: string };
  dresscodeColors?: string[];
  gallery: string[];
  quote?: string;
  wishes: { name: string; time: string; text: string }[];
  accounts: { bank: string; logo?: string; number: string; name: string }[];
  giftAddress?: string;
  giftRegistry?: { image: string; title: string; price: string }[];
  musicSrc?: string;
  musicTitle?: string;
  brand?: string;
}

export const defaultIslamicLuxuryProps: IslamicLuxuryProps = {
  guestName: "Tamu Undangan",
  coverImage: "/template-photos/islamic-luxury/couple.jpg",
  groom: "Muhammad Fadli",
  bride: "Asma",
  groomFull: "Muhammad Fadli",
  brideFull: "Asma Khairunnisa",
  groomParents: "Putra pertama dari\nBapak Herri Susanto\n&\nIbu Herlina",
  brideParents: "Putri pertama dari\nBapak Burhanudin\n&\nIbu Fatmawati",
  groomIg: "",
  brideIg: "",
  groomPhoto: "/template-photos/islamic-luxury/groom.jpg",
  bridePhoto: "/template-photos/islamic-luxury/bride.jpg",
  dateLong: "28 Februari 2027",
  dateShort: "28/02",
  year: "2027",
  targetDate: "2027-02-28T08:00:00+07:00",
  ayatArab:
    "وَمِنْ ءَايَٰتِهِۦٓ أَنْ خَلَقَ لَكُم مِّنْ أَنفُسِكُمْ أَزْوَٰجًا لِّتَسْكُنُوٓا۟ إِلَيْهَا وَجَعَلَ بَيْنَكُم مَّوَدَّةً وَرَحْمَةً ۚ إِنَّ فِى ذَٰلِكَ لَءَايَٰتٍ لِّقَوْمٍ يَتَفَكَّرُونَ",
  ayat: "Dan di antara tanda-tanda kekuasaan-Nya ialah Dia menciptakan untukmu pasangan hidup dari jenismu sendiri supaya kamu mendapat ketenangan hati dan dijadikan-Nya kasih sayang di antara kamu. Sesungguhnya pada yang demikian itu benar-benar terdapat tanda-tanda bagi kaum yang berfikir.",
  ayatRef: "Q.S. Ar-Rum: 21",
  stories: [
    {
      title: "Awal Bertemu",
      text: "Semua berawal dari pertemuan sederhana yang tak pernah direncanakan. Dari sapaan singkat yang terasa biasa, perlahan tumbuh rasa nyaman yang sulit dijelaskan.",
    },
    {
      title: "Menjalin Hubungan",
      text: "Hari demi hari, kami belajar mengenal satu sama lain, tentang mimpi, kebiasaan kecil, dan cara kami saling melengkapi.",
    },
    {
      title: "Hari Pernikahan",
      text: "Kini, perjalanan itu membawa kami pada langkah baru yang lebih berarti. Dengan hati penuh syukur, kami siap menapaki babak berikutnya.",
    },
  ],
  akad: {
    date: "Ahad, 28 Februari 2027",
    time: "08.00 - 10.00 WIB",
    venue: "Masjid Raya",
    address: "Jl. Bulevar Bar. No.JA 001/01, Kota Bekasi, Jawa Barat",
    mapsUrl: "https://maps.app.goo.gl/YbKzP4JY1Gjew5f8A",
  },
  resepsi: {
    date: "Ahad, 28 Februari 2027",
    time: "10.30 - 14.00 WIB",
    venue: "Grand Ballroom",
    address: "Jl. Bulevar Bar. No.JA 001/01, Kota Bekasi, Jawa Barat",
    mapsUrl: "https://maps.app.goo.gl/YbKzP4JY1Gjew5f8A",
  },
  dresscodeColors: ["#123D32", "#C5A46D", "#F7F3EA"],
  gallery: [
    "/template-photos/islamic-luxury/couple.jpg",
    "/template-photos/islamic-luxury/garden.jpg",
    "/template-photos/islamic-luxury/groom.jpg",
    "/template-photos/islamic-luxury/bride.jpg",
  ],
  quote:
    "“I was created in time to fill your time, and I use all the time in my life to love you.”",
  wishes: [
    {
      name: "Tio",
      time: "2 bulan lalu",
      text: "Barakallahu laka wa baraka 'alaika wa jama'a bainakuma fii khair.",
    },
    {
      name: "Bagas & Partner",
      time: "2 bulan lalu",
      text: "Selamat menempuh hidup baru! Jangan lupa untuk selalu saling menghargai hal-hal kecil.",
    },
  ],
  accounts: [
    { bank: "BCA", number: "5725708099", name: "Muhammad Fadli" },
    { bank: "BSI", number: "5706709876", name: "Asma Khairunnisa" },
  ],
  giftAddress: "Jl. Taman Peninsula I No.3, Jaka Setia, Kec. Bekasi Sel., Kota Bekasi 17147",
  giftRegistry: [
    {
      image: "https://images.unsplash.com/photo-1505693416388-ac5ce068fe85?w=600",
      title: "Dipan",
      price: "Rp1.000.000",
    },
  ],
  musicSrc: "/template-audio/islamic-luxury/baraka-allahu-lakuma.m4a",
  musicTitle: "Maher Zain — Baraka Allahu Lakuma",
  brand: "Usai Menanti",
};

// ─────────────────────────────────────────────────────────────────
// Colors Configuration (The Sacred Promise)
const colors = {
  emerald: "#123D32",
  forest: "#1B5142",
  gold: "var(--kb-palette-light,#C5A46D)",
  ivory: "#F7F3EA",
  white: "#FFFEFA",
  charcoal: "#292824",
};

function useCountdown(target: string) {
  const [now, setNow] = useState<number | null>(null);
  useEffect(() => {
    setNow(Date.now());
    const t = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(t);
  }, []);
  const diff = now === null ? 0 : Math.max(0, (new Date(target).getTime() || 0) - now);
  return {
    d: Math.floor(diff / 86400000),
    h: Math.floor((diff % 86400000) / 3600000),
    m: Math.floor((diff % 3600000) / 60000),
    s: Math.floor((diff % 60000) / 1000),
  };
}

function Section({
  id,
  bg,
  children,
  className = "",
}: {
  id?: string;
  bg?: string;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <section
      id={id}
      tabIndex={-1}
      className={`sm-section relative overflow-hidden px-6 py-24 md:py-32 ${className}`}
      style={{ background: bg }}
    >
      <div className="sm-section-inner mx-auto relative z-10">{children}</div>
    </section>
  );
}

function Reveal({
  children,
  delay = 0,
  y = 24,
}: {
  children: React.ReactNode;
  delay?: number;
  y?: number;
}) {
  const reduced = useReducedMotion();
  return (
    <motion.div
      initial={reduced ? false : { opacity: 0, y }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.2 }}
      transition={{ duration: 1, delay, ease: [0.22, 1, 0.36, 1] }}
    >
      {children}
    </motion.div>
  );
}

// Vector ornament: clean lines at every screen density, without external textures.
function Songket({ className = "" }: { className?: string }) {
  return (
    <svg aria-hidden="true" viewBox="0 0 160 160" fill="none" className={`sm-songket ${className}`}>
      <path d="M80 8 152 80 80 152 8 80Z M29 29H131V131H29Z" />
      <path d="m80 28 15 37 37 15-37 15-15 37-15-37-37-15 37-15Z" />
      <path d="M80 0v28m80 52h-28m-52 52v28M0 80h28" />
      <circle cx="80" cy="80" r="9" />
    </svg>
  );
}
const PatternOverlay = () => (
  <div aria-hidden="true" className="sm-pattern">
    <Songket />
    <Songket />
  </div>
);

function Cover({
  p,
  onOpen,
  editing = false,
}: {
  p: IslamicLuxuryProps;
  onOpen: () => void;
  editing?: boolean;
}) {
  const reduced = useReducedMotion();
  return (
    <motion.div
      initial={{ opacity: 1 }}
      exit={reduced ? { opacity: 0 } : { opacity: 0, y: -28 }}
      transition={{ duration: reduced ? 0 : 0.85, ease: [0.22, 1, 0.36, 1] }}
      className={`sm-cover ${editing ? "absolute" : "fixed"} inset-0 z-[80]`}
    >
      <PatternOverlay />
      <div className="sm-cover-layout">
        <div className="sm-cover-photo">
          {p.coverVideo ? (
            <video src={p.coverVideo} poster={p.coverImage} autoPlay muted loop playsInline />
          ) : (
            <img src={p.coverImage} alt={`${p.groom} dan ${p.bride}`} fetchPriority="high" />
          )}
          <div className="sm-photo-caption">
            <span>Sebuah awal yang indah</span>
            <em>Dua hati, satu janji.</em>
          </div>
        </div>
        <div className="sm-cover-copy">
          <div className="sm-cover-masthead">
            <span className="sm-eyebrow">Undangan pernikahan</span>
            <Songket />
          </div>
          <div className="sm-bismillah" lang="ar" dir="rtl">
            بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ
          </div>
          <h1 className="sm-cover-names">
            <span>{p.groom}</span>
            <em>&</em>
            <span>{p.bride}</span>
          </h1>
          <p className="sm-cover-date">{p.dateLong}</p>
          <div className="sm-cover-recipient">
            <GuestName placeholder={p.guestName} />
            <p>
              Dengan memohon rahmat Allah ﷻ, kami mengundang Anda untuk merayakan hari bahagia kami.
            </p>
          </div>
          <button type="button" onClick={onOpen} className="sm-button sm-button-green">
            <BookHeart size={18} strokeWidth={1.5} />
            <span>Buka undangan</span>
            <ArrowUpRight size={19} />
          </button>
        </div>
      </div>
    </motion.div>
  );
}

// Music floating button
function MusicPlayer({ src, title }: { src?: string; title?: string }) {
  const ref = useRef<HTMLAudioElement>(null);
  const [playing, setPlaying] = useState(false);
  useEffect(() => {
    if (!ref.current || !src) return;
    const audio = ref.current;
    audio.volume = 0.5;
    audio
      .play()
      .then(() => setPlaying(true))
      .catch(() => {});
    return () => {
      audio.pause();
    };
  }, [src]);
  if (!src) return null;
  return (
    <div className="fixed bottom-24 right-5 z-40 md:bottom-8">
      <audio
        ref={ref}
        src={src}
        loop
        preload="metadata"
        onPlay={() => setPlaying(true)}
        onPause={() => setPlaying(false)}
      />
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
        type="button"
        aria-label={playing ? "Jeda musik" : "Putar musik"}
        className="grid h-12 w-12 place-items-center rounded-full bg-[#1B5142] text-[#C5A46D] shadow-xl ring-1 ring-[#C5A46D]/30"
      >
        <motion.div
          animate={{ rotate: playing ? 360 : 0 }}
          transition={{ duration: 10, ease: "linear", repeat: playing ? Infinity : 0 }}
        >
          {playing ? (
            <Pause size={14} fill="currentColor" />
          ) : (
            <Play size={14} fill="currentColor" className="ml-1" />
          )}
        </motion.div>
      </button>
    </div>
  );
}

// Bottom nav
function BottomNav({
  root,
  hasGift,
}: {
  root: React.RefObject<HTMLDivElement | null>;
  hasGift: boolean;
}) {
  const [active, setActive] = useState("opening");
  const items = [
    { id: "opening", icon: Home, label: "Pembuka" },
    { id: "mempelai", icon: Users, label: "Mempelai" },
    { id: "event", icon: Calendar, label: "Acara" },
    { id: "rsvp", icon: BookHeart, label: "Kehadiran" },
    { id: "gallery", icon: Camera, label: "Galeri" },
    ...(hasGift ? [{ id: "gift", icon: Gift, label: "Hadiah" }] : []),
  ];
  useEffect(() => {
    const sections = root.current?.querySelectorAll<HTMLElement>("section[id], div#rsvp");
    const update = () => {
      let current = "opening";
      sections?.forEach((section) => {
        if (section.getBoundingClientRect().top <= window.innerHeight * 0.45) current = section.id;
      });
      setActive(current);
    };
    update();
    window.addEventListener("scroll", update, { passive: true });
    return () => window.removeEventListener("scroll", update);
  }, [root]);
  return (
    <nav aria-label="Bagian undangan" className="sm-nav">
      {items.map((it) => (
        <a
          key={it.id}
          href={`#${it.id}`}
          aria-current={active === it.id ? "location" : undefined}
          onClick={(e) => {
            e.preventDefault();
            root.current?.querySelector(`#${it.id}`)?.scrollIntoView({
              behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches
                ? "instant"
                : "smooth",
              block: "start",
            });
          }}
        >
          <it.icon size={18} strokeWidth={1.5} />
          <span>{it.label}</span>
        </a>
      ))}
    </nav>
  );
}

// ─────────────────────────────────────────────────────────────────
// Main component
export function IslamicLuxury({
  data,
  editing = false,
}: {
  data?: Partial<IslamicLuxuryProps>;
  editing?: boolean;
}) {
  const publicActions = usePublicActions();
  const root = useRef<HTMLDivElement>(null);
  const closeLightbox = useRef<HTMLButtonElement>(null);
  const legacyGalleryIds = [
    "photo-1519741497674-611481863552",
    "photo-1606800052052-a08af7148866",
    "photo-1511285560929-80b456fea0bc",
    "photo-1525258946800-98cfd641d0de",
    "photo-1519225421980-715cb0215aed",
    "photo-1606216794074-735e91aa2c92",
  ];
  const legacyPhoto = (url: string | undefined, id: string) =>
    !!url?.startsWith("https://images.unsplash.com/" + id);
  const photos = {
    coverImage:
      !data?.coverImage || legacyPhoto(data.coverImage, legacyGalleryIds[0])
        ? defaultIslamicLuxuryProps.coverImage
        : data.coverImage,
    groomPhoto:
      !data?.groomPhoto || legacyPhoto(data.groomPhoto, "photo-1507003211169-0a1dd7228f2d")
        ? defaultIslamicLuxuryProps.groomPhoto
        : data.groomPhoto,
    bridePhoto:
      !data?.bridePhoto || legacyPhoto(data.bridePhoto, "photo-1494790108377-be9c29b29330")
        ? defaultIslamicLuxuryProps.bridePhoto
        : data.bridePhoto,
    gallery:
      !data?.gallery ||
      (data.gallery.length === legacyGalleryIds.length &&
        data.gallery.every((url, index) => legacyPhoto(url, legacyGalleryIds[index])))
        ? defaultIslamicLuxuryProps.gallery
        : data.gallery,
  };
  const p: IslamicLuxuryProps = {
    ...defaultIslamicLuxuryProps,
    ...(data || {}),
    ...photos,
    musicSrc:
      !data?.musicSrc || data.musicSrc.includes("audio_07b2a04be3.mp3")
        ? defaultIslamicLuxuryProps.musicSrc
        : data.musicSrc,
    musicTitle:
      !data?.musicSrc || data.musicSrc.includes("audio_07b2a04be3.mp3")
        ? defaultIslamicLuxuryProps.musicTitle
        : data.musicTitle,
    akad: { ...defaultIslamicLuxuryProps.akad, ...data?.akad },
    resepsi: { ...defaultIslamicLuxuryProps.resepsi, ...data?.resepsi },
  };
  const currentDemoPhoto = (url: string) => {
    const replacements: Record<string, string> = {
      "/template-photos/islamic-luxury/couple.png": "/template-photos/islamic-luxury/couple.jpg",
      "/template-photos/islamic-luxury/groom.png": "/template-photos/islamic-luxury/groom.jpg",
      "/template-photos/islamic-luxury/bride.png": "/template-photos/islamic-luxury/bride.jpg",
      "/template-photos/islamic-luxury/baiturrahman-real.jpg":
        "/template-photos/islamic-luxury/garden.jpg",
    };
    return replacements[url] ?? url;
  };
  p.coverImage = p.coverImage ? currentDemoPhoto(p.coverImage) : p.coverImage;
  p.groomPhoto = currentDemoPhoto(p.groomPhoto);
  p.bridePhoto = currentDemoPhoto(p.bridePhoto);
  p.gallery = p.gallery.map(currentDemoPhoto);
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
  const lightboxOpen = lightbox !== null;
  const [registryIdx, setRegistryIdx] = useState(0);
  const [rsvpDone, setRsvpDone] = useState(false);
  const [copied, setCopied] = useState<string | null>(null);
  const [copyError, setCopyError] = useState(false);
  useEffect(() => {
    if (!copied && !copyError) return;
    const timer = setTimeout(() => {
      setCopied(null);
      setCopyError(false);
    }, 2200);
    return () => clearTimeout(timer);
  }, [copied, copyError]);
  useEffect(() => {
    if (!lightboxOpen) return;
    const previous = document.activeElement as HTMLElement | null;
    const overflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    closeLightbox.current?.focus();
    const key = (e: KeyboardEvent) => {
      if (e.key === "Escape") setLightbox(null);
      if (e.key === "ArrowRight")
        setLightbox((i) => (i === null ? null : (i + 1) % p.gallery.length));
      if (e.key === "ArrowLeft")
        setLightbox((i) => (i === null ? null : (i - 1 + p.gallery.length) % p.gallery.length));
      if (e.key === "Tab") {
        const dialog = closeLightbox.current?.closest('[role="dialog"]');
        const buttons = dialog?.querySelectorAll<HTMLButtonElement>("button");
        if (!buttons?.length) return;
        const first = buttons[0],
          last = buttons[buttons.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        }
        if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };
    window.addEventListener("keydown", key);
    return () => {
      document.body.style.overflow = overflow;
      window.removeEventListener("keydown", key);
      previous?.focus({ preventScroll: true });
    };
  }, [lightboxOpen, p.gallery.length]);

  useEffect(() => {
    if (editing || previewView) return;
    if (opened) document.body.style.overflow = "";
    else document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = "";
    };
  }, [opened, editing, previewView]);

  const jumpTo = (id: string) => {
    const target =
      root.current?.querySelector<HTMLElement>(`#${id}`) ??
      (id === "guest-actions" ? document.getElementById(id) : null);
    target?.scrollIntoView({
      behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches
        ? "instant"
        : "smooth",
      block: "start",
    });
  };
  const fmt = (n: number) => String(n).padStart(2, "0");

  return (
    <div
      ref={root}
      className={`sakinah-melayu invitation-theme relative text-[#292824] ${editing ? "min-h-full" : previewView ? "" : "min-h-screen"}`}
      style={{
        ...(previewView === "cover" ? { height: "100dvh", overflow: "hidden" } : {}),
        background: colors.ivory,
        fontFamily: "var(--font-sans)",
      }}
    >
      {editing && (
        <div className="sticky top-0 z-[90] flex items-center gap-1 border-b border-[#C5A46D]/20 bg-[#F7F3EA]/90 px-3 py-2 text-[10px] uppercase tracking-widest backdrop-blur">
          <button
            onPointerDown={(e) => e.stopPropagation()}
            onClick={() => setOpened(false)}
            className={`rounded-full px-3 py-1 transition ${!opened ? "bg-[#123D32] text-[#C5A46D]" : "hover:bg-black/5"}`}
          >
            Cover
          </button>
          <button
            onPointerDown={(e) => e.stopPropagation()}
            onClick={() => setOpened(true)}
            className={`rounded-full px-3 py-1 transition ${opened ? "bg-[#123D32] text-[#C5A46D]" : "hover:bg-black/5"}`}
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

      {!editing && <MusicPlayer src={opened ? p.musicSrc : undefined} title={p.musicTitle} />}
      {opened && !editing && !lightboxOpen && (
        <BottomNav root={root} hasGift={p.accounts.length > 0 || !!p.giftAddress} />
      )}

      <div inert={!opened || lightboxOpen} aria-hidden={!opened || lightboxOpen}>
        {/* HERO / PEMBUKA */}
        <Section id="opening" bg={colors.ivory} className="sm-opening">
          <PatternOverlay />
          <div className="sm-intro-layout">
            <Reveal>
              <div className="sm-intro-photo">
                <img src={p.gallery[1] || p.coverImage} alt={`${p.groom} bersama ${p.bride}`} />
                <span>Dengan cinta & doa restu</span>
              </div>
            </Reveal>
            <div className="sm-intro-copy">
              <Reveal>
                <span className="sm-eyebrow">Merayakan sebuah janji</span>
                <h2 className="sm-intro-names">
                  {p.groom}
                  <em>&</em>
                  {p.bride}
                </h2>
              </Reveal>
              <Reveal delay={0.15}>
                <p className="sm-salam">
                  Assalamu’alaikum
                  <br />
                  Warahmatullahi Wabarakatuh
                </p>
                <p className="sm-intro-description">
                  Dengan penuh syukur kepada Allah ﷻ, kami mengundang Bapak/Ibu/Saudara/i untuk
                  hadir dan memberikan doa restu dalam pernikahan kami.
                </p>
              </Reveal>
              <Reveal delay={0.25}>
                <div className="sm-date-line">
                  <Calendar size={18} strokeWidth={1.5} />
                  <span>{p.dateLong}</span>
                </div>
                <a
                  href="#event"
                  onClick={(e) => {
                    e.preventDefault();
                    jumpTo("event");
                  }}
                  className="sm-text-link"
                >
                  Lihat rangkaian acara <ArrowDown size={16} />
                </a>
              </Reveal>
            </div>
          </div>
        </Section>

        {/* AYAT AL-QUR'AN */}
        <Section bg={colors.emerald} className="text-[#FFFEFA]">
          <PatternOverlay />
          <div className="text-center relative z-10">
            <Reveal>
              <div className="mx-auto h-px w-12 bg-[#C5A46D]" />

              {p.ayatArab && (
                <div
                  className="sm-ayat mt-10 font-serif text-2xl md:text-3xl text-[#C5A46D]"
                  lang="ar"
                  dir="rtl"
                >
                  {p.ayatArab}
                </div>
              )}

              <p className="mx-auto mt-8 max-w-xl text-xs md:text-sm leading-relaxed opacity-90 font-light">
                "{p.ayat}"
              </p>

              {p.ayatRef && (
                <div className="mt-6 text-[10px] tracking-[0.3em] uppercase text-[#C5A46D]">
                  {p.ayatRef}
                </div>
              )}
              <div className="mx-auto mt-10 h-px w-12 bg-[#C5A46D]" />
            </Reveal>
          </div>
        </Section>

        {/* PROFIL MEMPELAI */}
        <Section id="mempelai" bg={colors.ivory} className="sm-couple-section">
          <div className="sm-section-heading">
            <span className="sm-eyebrow">Atas izin-Nya</span>
            <h2>Dua hati yang dipertemukan</h2>
            <p>Dengan restu kedua orang tua, kami memulai ibadah terpanjang bersama.</p>
          </div>
          <div className="grid gap-20 md:grid-cols-2 relative z-10">
            {[
              {
                label: "Mempelai pria",
                name: p.groomFull,
                parents: p.groomParents,
                photo: p.groomPhoto,
                ig: p.groomIg,
              },
              {
                label: "Mempelai wanita",
                name: p.brideFull,
                parents: p.brideParents,
                photo: p.bridePhoto,
                ig: p.brideIg,
              },
            ].map((m, i) => (
              <Reveal key={i} delay={i * 0.2}>
                <div className="text-center">
                  <div className="text-[10px] tracking-[0.4em] uppercase text-[#C5A46D] font-semibold">
                    {m.label}
                  </div>
                  {/* Mihrab Style Photo */}
                  <div className="sm-portrait relative mx-auto mt-8 rounded-t-full overflow-hidden border border-[#C5A46D]/40 p-2">
                    <div className="h-full w-full rounded-t-full overflow-hidden relative bg-[#1B5142]">
                      <img
                        src={m.photo}
                        alt={m.name}
                        className="h-full w-full object-cover object-top transition duration-700"
                      />
                    </div>
                  </div>
                  <div className="mt-8 font-serif text-3xl text-[#123D32] sm-profile-name">
                    {m.name}
                  </div>
                  <div className="mt-4 whitespace-pre-line text-xs leading-relaxed opacity-80 text-[#292824]">
                    {m.parents}
                  </div>
                  {m.ig && (
                    <a
                      href={`https://instagram.com/${m.ig}`}
                      target="_blank"
                      rel="noreferrer"
                      className="mt-6 inline-flex items-center gap-2 rounded-full border border-[#C5A46D]/50 px-5 py-2 text-[10px] tracking-widest text-[#123D32] transition hover:bg-[#123D32] hover:text-[#C5A46D]"
                    >
                      <Instagram size={12} /> @{m.ig}
                    </a>
                  )}
                </div>
              </Reveal>
            ))}
          </div>
        </Section>

        {/* JOURNEY OF LOVE */}
        {p.stories.length > 0 && (
          <Section bg={colors.white} className="sm-story-section">
            <div className="sm-section-heading">
              <span className="sm-eyebrow">Setiap langkah, sebuah cerita</span>
              <h2>Jalan menuju kita</h2>
            </div>
            <div className="sm-stories">
              {p.stories.map((story, i) => (
                <Reveal key={i} delay={i * 0.08}>
                  <article className="sm-story">
                    <span className="sm-story-number">{String(i + 1).padStart(2, "0")}</span>
                    <div>
                      <h3>{story.title}</h3>
                      <p>{story.text}</p>
                    </div>
                  </article>
                </Reveal>
              ))}
            </div>
          </Section>
        )}

        {/* EVENT & COUNTDOWN */}
        <Section id="event" bg={colors.emerald} className="sm-event text-[#FFFEFA]">
          <PatternOverlay />
          <div className="text-center">
            <Reveal>
              <div className="text-[10px] tracking-[0.4em] uppercase text-[#C5A46D]">
                Menuju Hari Bahagia
              </div>
              <h2 className="sm-event-title mt-4 font-serif text-4xl">
                Janji suci, hari yang dinanti.
              </h2>
              <p className="mt-5 text-sm opacity-80">{p.dateLong}</p>
            </Reveal>
            <Reveal delay={0.2}>
              <div className="sm-countdown mt-12 grid grid-cols-4 gap-3 md:gap-6">
                {[
                  { v: d, l: "Hari" },
                  { v: h, l: "Jam" },
                  { v: m, l: "Menit" },
                  { v: s, l: "Detik" },
                ].map((it) => (
                  <div key={it.l} className="flex flex-col items-center">
                    <div className="w-16 h-16 md:w-20 md:h-20 rounded-full border border-[#C5A46D] flex items-center justify-center bg-[#1B5142]">
                      <div className="font-serif text-2xl md:text-3xl text-[#C5A46D]">
                        {fmt(it.v)}
                      </div>
                    </div>
                    <div className="mt-3 text-[9px] tracking-[0.2em] uppercase opacity-80">
                      {it.l}
                    </div>
                  </div>
                ))}
              </div>
            </Reveal>
          </div>

          {/* Akad & Resepsi */}
          <div className="sm-event-grid mt-20 grid gap-8 md:grid-cols-2">
            {[
              { ...p.akad, label: "Akad Nikah" },
              { ...p.resepsi, label: "Resepsi" },
            ].map((ev, i) => (
              <Reveal key={i} delay={i * 0.15}>
                <div className="sm-event-card relative border border-[#C5A46D]/40 bg-[#1B5142] p-8 text-center">
                  <div className="relative z-10">
                    <span className="sm-eyebrow sm-on-dark">0{i + 1} / Rangkaian acara</span>
                    <h3 className="mt-6 font-serif text-3xl text-[#C5A46D]">{ev.label}</h3>
                    <div className="mt-5 text-xs tracking-widest uppercase opacity-90">
                      {ev.date}
                    </div>
                    <div className="mt-2 font-serif text-xl">{ev.time}</div>
                    <div className="mt-5 text-sm font-medium">{ev.venue}</div>
                    <p className="mx-auto mt-2 max-w-xs text-[11px] leading-relaxed opacity-75">
                      {ev.address}
                    </p>
                    <a
                      href={ev.mapsUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="mt-6 inline-flex items-center gap-2 rounded-full bg-[#C5A46D] text-[#123D32] px-6 py-2.5 text-[10px] font-bold tracking-widest uppercase transition hover:bg-[#FFFEFA]"
                    >
                      <MapPin size={16} /> Petunjuk lokasi <ArrowUpRight size={16} />
                    </a>
                  </div>
                </div>
              </Reveal>
            ))}
          </div>
        </Section>

        {/* DRESSCODE */}
        {p.dresscodeColors && p.dresscodeColors.length > 0 && (
          <Section bg={colors.ivory}>
            <div className="text-center">
              <Reveal>
                <div className="text-[10px] tracking-[0.4em] uppercase text-[#C5A46D] font-semibold">
                  Panduan busana
                </div>
                <p className="mx-auto mt-4 max-w-sm text-xs text-[#292824]/80 leading-relaxed">
                  Merupakan suatu kehormatan bagi kami apabila para tamu undangan berkenan
                  mengenakan warna berikut.
                </p>
              </Reveal>
              <Reveal delay={0.2}>
                <div className="mt-8 flex justify-center gap-6">
                  {p.dresscodeColors.map((c, i) => (
                    <div key={i} className="text-center">
                      <div
                        role="img"
                        aria-label={`Warna busana ${c}`}
                        className="h-12 w-12 rounded-t-full ring-2 ring-offset-2 ring-[#C5A46D]/50 ring-offset-[#F7F3EA]"
                        style={{ background: c }}
                      />
                    </div>
                  ))}
                </div>
              </Reveal>
            </div>
          </Section>
        )}

        {/* GALLERY */}
        <Section id="gallery" bg={colors.emerald} className="sm-gallery text-[#FFFEFA]">
          <div className="text-center">
            <Reveal>
              <div className="text-[10px] tracking-[0.4em] uppercase text-[#C5A46D]">
                Dalam bingkai kenangan
              </div>
              <h2 className="mt-4 font-serif text-4xl">Cerita dalam gambar</h2>
              <p className="mx-auto mt-6 max-w-md font-serif text-2xl leading-snug text-[#FFFEFA]/90">
                {p.quote}
              </p>
            </Reveal>
          </div>
          <div className="sm-gallery-grid mt-12">
            {p.gallery.map((src, i) => (
              <Reveal key={i} delay={i * 0.05}>
                <button
                  aria-label={`Perbesar foto ${i + 1}`}
                  onClick={() => setLightbox(i)}
                  className="group block w-full overflow-hidden ring-1 ring-[#C5A46D]/30"
                >
                  <img
                    src={src}
                    alt={`Kenangan ${p.groom} dan ${p.bride}, foto ${i + 1}`}
                    loading="lazy"
                    className="w-full object-cover transition duration-700 group-hover:scale-110 group-hover:opacity-80"
                  />
                </button>
              </Reveal>
            ))}
          </div>
        </Section>

        {/* RSVP */}
        {publicActions ? (
          <div id="rsvp" className="sm-rsvp-public p-10 text-center bg-[#F7F3EA]">
            <h2 className="font-serif text-3xl mb-4">Kami menantikan kehadiran Anda</h2>
            <p className="mb-7">Bagikan doa dan konfirmasi kehadiran untuk hari istimewa kami.</p>
            <a
              href="#guest-actions"
              onClick={(e) => {
                e.preventDefault();
                jumpTo("guest-actions");
              }}
              className="sm-button sm-button-green"
            >
              Konfirmasi Kehadiran & Ucapan
            </a>
          </div>
        ) : (
          <Section id="rsvp" bg={colors.ivory}>
            <div className="text-center">
              <Reveal>
                <div className="text-[10px] tracking-[0.4em] uppercase text-[#C5A46D] font-semibold">
                  Kehadiran & doa restu
                </div>
                <h2 className="mt-4 font-serif text-4xl text-[#123D32]">
                  Sampai bertemu di hari bahagia
                </h2>
                <p className="mx-auto mt-4 max-w-sm text-xs text-[#292824]/80">
                  Kehadiran Anda adalah hadiah terindah. Mohon konfirmasi kehadiran Anda melalui
                  form berikut.
                </p>
              </Reveal>
            </div>
            <Reveal delay={0.15}>
              <div className="mx-auto mt-10 max-w-md rounded-t-[60px] rounded-b-xl bg-[#FFFEFA] p-8 shadow-xl ring-1 ring-[#C5A46D]/20">
                {rsvpDone ? (
                  <div className="py-10 text-center">
                    <Heart className="mx-auto text-[#C5A46D] mb-4" size={32} />
                    <div className="font-serif text-2xl text-[#123D32]">Jazakumullah Khairan</div>
                    <p className="mt-2 text-xs text-[#292824]/70">
                      Konfirmasi kehadiran Anda telah kami terima.
                    </p>
                  </div>
                ) : (
                  <form
                    onSubmit={(e) => {
                      e.preventDefault();
                      if (!previewView && !editing) setRsvpDone(true);
                    }}
                    className="space-y-4 text-left"
                  >
                    <label className="sm-field-label">
                      Nama lengkap
                      <input
                        autoComplete="name"
                        required
                        placeholder="Nama Lengkap *"
                        className="w-full rounded-md border-b-2 border-[#123D32]/10 bg-transparent px-2 py-3 text-sm outline-none focus:border-[#C5A46D] transition"
                      />
                    </label>
                    <label className="sm-field-label">
                      Ucapan & doa
                      <textarea
                        rows={2}
                        placeholder="Ucapan & Doa"
                        className="w-full rounded-md border-b-2 border-[#123D32]/10 bg-transparent px-2 py-3 text-sm outline-none focus:border-[#C5A46D] transition resize-none"
                      />
                    </label>
                    <label className="sm-field-label">
                      Konfirmasi kehadiran
                      <select
                        required
                        className="w-full rounded-md border-b-2 border-[#123D32]/10 bg-transparent px-2 py-3 text-sm outline-none focus:border-[#C5A46D] transition text-[#292824]"
                        defaultValue=""
                      >
                        <option value="" disabled>
                          Konfirmasi Kehadiran *
                        </option>
                        <option>Hadir</option>
                        <option>Maaf, Tidak Hadir</option>
                      </select>
                    </label>
                    <label className="sm-field-label">
                      Jumlah tamu
                      <select
                        className="w-full rounded-md border-b-2 border-[#123D32]/10 bg-transparent px-2 py-3 text-sm outline-none focus:border-[#C5A46D] transition text-[#292824]"
                        defaultValue="1"
                      >
                        <option value="1">1 Orang</option>
                        <option value="2">2 Orang</option>
                      </select>
                    </label>
                    <p className="sm-demo-note">
                      Ini pratinjau template. Konfirmasi dan ucapan akan aktif pada undangan yang
                      diterbitkan.
                    </p>
                    <button className="mt-6 w-full rounded-full bg-[#123D32] py-3.5 text-[10px] font-bold tracking-[0.3em] uppercase text-[#C5A46D] transition hover:bg-[#1B5142]">
                      Kirim Konfirmasi
                    </button>
                  </form>
                )}
              </div>
            </Reveal>
          </Section>
        )}

        {/* WISHES */}
        <Section bg={colors.white}>
          <div className="text-center">
            <Reveal>
              <div className="text-[10px] tracking-[0.4em] uppercase text-[#C5A46D] font-semibold">
                Doa dari yang terkasih
              </div>
              <p className="mx-auto mt-4 max-w-sm text-xs opacity-75">
                Doa restu Anda merupakan karunia yang sangat berarti bagi kami.
              </p>
            </Reveal>
          </div>
          <div className="mt-12 space-y-5 max-w-xl mx-auto">
            {p.wishes.map((w, i) => (
              <Reveal key={i} delay={i * 0.05}>
                <div className="rounded-r-xl rounded-bl-xl border-l-4 border-[#C5A46D] bg-[#F7F3EA]/50 p-5 shadow-sm">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className="grid h-8 w-8 place-items-center rounded-full bg-[#123D32] text-xs font-serif text-[#C5A46D]">
                        {w.name.charAt(0)}
                      </div>
                      <div className="font-serif text-lg text-[#123D32]">{w.name}</div>
                    </div>
                    <div className="text-[9px] tracking-widest uppercase opacity-50">{w.time}</div>
                  </div>
                  <p className="mt-3 text-xs leading-relaxed text-[#292824]/90">{w.text}</p>
                </div>
              </Reveal>
            ))}
          </div>
        </Section>

        {/* WEDDING GIFT */}
        <Section id="gift" bg={colors.ivory}>
          <div className="text-center">
            <Reveal>
              <div className="text-[10px] tracking-[0.4em] uppercase text-[#C5A46D] font-semibold">
                Tanda Kasih
              </div>
              <p className="mx-auto mt-4 max-w-sm text-xs text-[#292824]/80 leading-relaxed">
                Doa restu Anda sudah lebih dari cukup. Namun jika Anda ingin memberikan tanda kasih,
                dapat melalui rekening berikut.
              </p>
            </Reveal>
          </div>
          <div className="mt-12 grid gap-6 md:grid-cols-2 max-w-2xl mx-auto">
            {p.accounts.map((a, i) => (
              <Reveal key={i} delay={i * 0.1}>
                <div className="relative rounded-2xl bg-[#FFFEFA] p-7 border border-[#C5A46D]/30 shadow-lg text-center overflow-hidden">
                  <div className="absolute -right-6 -top-6 w-20 h-20 bg-[#123D32]/5 rounded-full" />
                  <div className="text-[10px] font-bold tracking-[0.3em] uppercase text-[#123D32]">
                    {a.bank}
                  </div>
                  <div className="mt-4 font-serif text-2xl tracking-widest text-[#292824]">
                    {a.number}
                  </div>
                  <div className="mt-1 text-[11px] text-[#292824]/70 uppercase tracking-wider">
                    a.n. {a.name}
                  </div>
                  <button
                    onClick={async () => {
                      try {
                        await navigator.clipboard.writeText(a.number);
                        setCopied(a.number);
                        setCopyError(false);
                      } catch {
                        setCopyError(true);
                      }
                    }}
                    className="mt-6 inline-flex items-center gap-2 rounded-full border border-[#C5A46D] bg-[#F7F3EA] px-5 py-2.5 text-[9px] font-bold tracking-[0.2em] uppercase text-[#123D32] transition hover:bg-[#C5A46D] hover:text-[#FFFEFA]"
                  >
                    {copied === a.number ? <Check size={14} /> : <Copy size={14} />}{" "}
                    {copied === a.number ? "Tersalin!" : "Salin Rekening"}
                  </button>
                </div>
              </Reveal>
            ))}
          </div>

          <p role="status" className="sm-copy-status">
            {copied
              ? "Nomor rekening berhasil disalin."
              : copyError
                ? "Belum bisa menyalin. Silakan salin nomor rekening secara manual."
                : ""}
          </p>

          {p.giftAddress && (
            <Reveal delay={0.2}>
              <div className="mx-auto mt-10 max-w-md rounded-xl border border-dashed border-[#C5A46D]/60 bg-[#FFFEFA]/50 p-6 text-center text-xs text-[#292824]/80">
                <div className="text-[10px] font-bold tracking-[0.3em] uppercase text-[#123D32]">
                  Alamat Pengiriman Kado
                </div>
                <p className="mt-3 leading-relaxed">{p.giftAddress}</p>
              </div>
            </Reveal>
          )}

          {/* Gift registry carousel */}
          {p.giftRegistry && p.giftRegistry.length > 0 && (
            <div className="mt-16">
              <Reveal>
                <div className="text-center">
                  <div className="text-[10px] tracking-[0.4em] uppercase text-[#C5A46D] font-semibold">
                    Gift Registry
                  </div>
                </div>
              </Reveal>
              <div className="relative mt-8 max-w-xs mx-auto">
                <div className="overflow-hidden rounded-t-[80px] rounded-b-xl border border-[#C5A46D]/30 shadow-xl bg-[#FFFEFA]">
                  <motion.div
                    className="flex"
                    animate={{ x: `-${registryIdx * 100}%` }}
                    transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
                  >
                    {p.giftRegistry.map((g, i) => (
                      <div key={i} className="w-full shrink-0">
                        <div className="p-3">
                          <img
                            src={g.image}
                            alt={g.title}
                            className="aspect-[4/5] w-full rounded-t-[70px] rounded-b-lg object-cover"
                          />
                          <div className="mt-5 text-center font-serif text-xl text-[#123D32]">
                            {g.title}
                          </div>
                          <div className="text-center text-xs mt-1 mb-3 text-[#C5A46D] font-bold tracking-widest">
                            {g.price}
                          </div>
                        </div>
                      </div>
                    ))}
                  </motion.div>
                </div>
                <button
                  type="button"
                  aria-label="Hadiah sebelumnya"
                  disabled={registryIdx === 0}
                  onClick={() => setRegistryIdx((i) => Math.max(0, i - 1))}
                  className="absolute -left-4 top-1/2 grid h-10 w-10 -translate-y-1/2 place-items-center rounded-full bg-[#123D32] text-[#C5A46D] shadow-lg"
                >
                  <ChevronLeft size={16} />
                </button>
                <button
                  type="button"
                  aria-label="Hadiah berikutnya"
                  disabled={registryIdx >= p.giftRegistry.length - 1}
                  onClick={() => setRegistryIdx((i) => Math.min(p.giftRegistry!.length - 1, i + 1))}
                  className="absolute -right-4 top-1/2 grid h-10 w-10 -translate-y-1/2 place-items-center rounded-full bg-[#123D32] text-[#C5A46D] shadow-lg"
                >
                  <ChevronRight size={16} />
                </button>
              </div>
            </div>
          )}
        </Section>

        {/* THANK YOU */}
        <Section bg={colors.emerald} className="sm-closing text-[#FFFEFA]">
          <PatternOverlay />
          <div className="text-center relative z-10">
            <Reveal>
              <div className="mx-auto h-12 w-px bg-[#C5A46D] mb-8" />
              <div className="text-[10px] tracking-[0.4em] uppercase text-[#C5A46D]">
                Terima Kasih
              </div>
              <p className="mx-auto mt-6 max-w-sm text-xs leading-relaxed opacity-90">
                Merupakan suatu kehormatan dan kebahagiaan bagi kami apabila Bapak/Ibu/Saudara/i
                berkenan hadir untuk memberikan doa restu.
              </p>
              <div className="mt-4 font-serif text-lg text-[#C5A46D]">
                Wassalamu'alaikum Warahmatullahi Wabarakatuh
              </div>
            </Reveal>
            <Reveal delay={0.2}>
              <div className="mt-14 font-serif text-5xl md:text-6xl text-[#FFFEFA]">{p.groom}</div>
              <div className="my-3 font-serif text-2xl italic text-[#C5A46D]">&</div>
              <div className="font-serif text-5xl md:text-6xl text-[#FFFEFA]">{p.bride}</div>
            </Reveal>
            <Reveal delay={0.4}>
              <div className="mt-16 text-[9px] tracking-[0.4em] uppercase opacity-50">
                Digital Wedding Invitation © {new Date().getFullYear()}
              </div>
              <div className="mt-2 text-[9px] tracking-[0.4em] uppercase text-[#C5A46D]">
                {displayTemplateBrand(p.brand)}
              </div>
            </Reveal>
          </div>
          <div className="h-16 md:hidden" />
        </Section>
      </div>
      <AnimatePresence>
        {lightbox !== null && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            role="dialog"
            aria-modal="true"
            aria-label="Galeri foto pernikahan"
            className="sm-lightbox fixed inset-0 z-[100] grid place-items-center bg-[#123D32]/95 backdrop-blur-sm p-6"
            onClick={() => setLightbox(null)}
          >
            <button
              ref={closeLightbox}
              aria-label="Tutup galeri"
              type="button"
              className="absolute right-6 top-6 grid h-10 w-10 place-items-center rounded-full bg-[#C5A46D]/20 text-[#C5A46D] hover:bg-[#C5A46D] hover:text-[#123D32]"
              onClick={() => setLightbox(null)}
            >
              <X size={18} />
            </button>
            <img
              src={p.gallery[lightbox]}
              onClick={(e) => e.stopPropagation()}
              alt={`Foto ${lightbox + 1} dari ${p.gallery.length}`}
              className="max-h-[78vh] max-w-full rounded-md object-contain ring-1 ring-[#C5A46D]/50 shadow-2xl"
            />
            <div className="sm-lightbox-controls" onClick={(e) => e.stopPropagation()}>
              <button
                type="button"
                aria-label="Foto sebelumnya"
                onClick={() => setLightbox((lightbox - 1 + p.gallery.length) % p.gallery.length)}
              >
                <ChevronLeft size={20} />
              </button>
              <span aria-live="polite">
                {lightbox + 1} / {p.gallery.length}
              </span>
              <button
                type="button"
                aria-label="Foto berikutnya"
                onClick={() => setLightbox((lightbox + 1) % p.gallery.length)}
              >
                <ChevronRight size={20} />
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
