import { displayTemplateBrand } from "@/lib/kb/catalogMetadata";
import {
  DeliaPhotoBackdrop,
  DeliaPhotoContext,
  resolveDeliaPhotoChapters,
  type DeliaChapter,
  type DeliaPhotoChapters,
} from "./DeliaPhotos";
import "./PinviteDelia.css";
import { useBotanicalScroll } from "./BotanicalScroll";
import { DeliaGallery, DeliaGuestForm, DeliaNav, deliaCalendarUrl } from "./DeliaExperience";
import { PublicGuestActionsContext, usePublicActions } from "@/components/public/PreviewView";
import { usePreviewView, usePreviewViewChange } from "@/components/public/PreviewView";
import { GuestName } from "@/components/public/GuestName";
import { useContext, useEffect, useRef, useState } from "react";
import { motion, AnimatePresence, MotionConfig } from "framer-motion";
import {
  Copy,
  MapPin,
  Calendar,
  Pause,
  Play,
  Instagram,
  ChevronLeft,
  ChevronRight,
  BookHeart,
} from "lucide-react";

export interface PinviteProps {
  // Cover
  guestName?: string;
  coverImage?: string;
  coverVideo?: string;
  backgroundPhotos?: Partial<DeliaPhotoChapters>;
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
  dateLong: string; // e.g. "28 February 2027"
  dateShort: string; // e.g. "28/02"
  year: string; // e.g. "2027"
  targetDate: string; // ISO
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

export const defaultPinviteProps: PinviteProps = {
  guestName: "Tamu Undangan",
  coverImage: "/template-media/delia-indonesia/couple-walk-v1.jpg",
  groom: "Banyu",
  bride: "Pramesti",
  groomFull: "Banyu Daniswara",
  brideFull: "Pramesti Kinasih",
  groomParents: "Anak pertama dari\nBapak Harjanto Daniswara\n&\nIbu Ratri Puspawati",
  brideParents: "Anak pertama dari\nBapak Sugiharto Kartadipa\n&\nIbu Yuningsih Setyaningrum",
  groomIg: "",
  brideIg: "",
  groomPhoto: "/template-media/delia-indonesia/groom-v1.jpg",
  bridePhoto: "/template-media/delia-indonesia/bride-v1.jpg",
  dateLong: "28 February 2027",
  dateShort: "28/02",
  year: "2027",
  targetDate: "2027-02-28T08:00:00",
  ayat: "Dan di antara tanda-tanda kekuasaan-Nya ialah Dia menciptakan untukmu pasangan hidup dari jenismu sendiri supaya kamu mendapat ketenangan hati dan dijadikan-Nya kasih sayang di antara kamu. Sesungguhnya pada yang demikian itu benar-benar terdapat tanda-tanda bagi kaum yang berfikir.",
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
    date: "Sunday, 28 February 2027",
    time: "08.00 - 10.00 WIB",
    venue: "Harris Convention Hall",
    address:
      "Jl. Bulevar Bar. No.JA 001/01, RT.001/RW.011, Marga Mulya, Kec. Bekasi Utara, Kota Bks, Jawa Barat 17142",
    mapsUrl: "https://maps.app.goo.gl/YbKzP4JY1Gjew5f8A",
  },
  resepsi: {
    date: "Sunday, 28 February 2027",
    time: "10.30 - 14.00 WIB",
    venue: "Harris Convention Hall",
    address:
      "Jl. Bulevar Bar. No.JA 001/01, RT.001/RW.011, Marga Mulya, Kec. Bekasi Utara, Kota Bks, Jawa Barat 17142",
    mapsUrl: "https://maps.app.goo.gl/YbKzP4JY1Gjew5f8A",
  },
  dresscodeColors: ["#2a3a2e", "#5a6b4a", "#a6a384", "#d8c7a8"],
  gallery: [
    "/template-media/delia-indonesia/couple-walk-v1.jpg",
    "/template-media/delia-indonesia/couple-seated-v1.jpg",
    "/template-media/delia-indonesia/bride-v1.jpg",
    "/template-media/delia-indonesia/groom-v1.jpg",
    "/template-media/delia-indonesia/details-handhold-v2.jpg",
    "/template-media/delia-indonesia/couple-together-v1.jpg",
  ],
  quote:
    "“I was created in time to fill your time, and I use all the time in my life to love you.”",
  wishes: [
    {
      name: "Tio",
      time: "2 bulan lalu",
      text: "Congrats, guys! Akhirnya sah juga. Semoga tawa kalian hari ini bertahan selamanya.",
    },
    {
      name: "Bagas & Partner",
      time: "2 bulan lalu",
      text: "Selamat menempuh hidup baru! Jangan lupa untuk selalu saling menghargai hal-hal kecil.",
    },
    {
      name: "Maya & Suami",
      time: "2 bulan lalu",
      text: "Happy Wedding! Semoga kalian selalu jadi alasan satu sama lain buat tersenyum.",
    },
  ],
  accounts: [
    { bank: "BCA", number: "5725708099", name: "Banyu Daniswara" },
    { bank: "Seabank", number: "5706709876", name: "Pramesti Kinasih" },
  ],
  giftAddress: "Jl. Taman Peninsula I No.3, Jaka Setia, Kec. Bekasi Sel., Kota Bekasi 17147",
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
    {
      image: "https://images.unsplash.com/photo-1595428774223-ef52624120d2?w=600",
      title: "Lemari",
      price: "Rp1.500.000",
    },
  ],
  musicSrc: "https://cdn.pixabay.com/audio/2022/03/15/audio_07b2a04be3.mp3",
  musicTitle: "Bruno Mars – Risk It All",
  brand: "Usai Menanti",
};

// ─────────────────────────────────────────────────────────────────

function useCountdown(target: string) {
  const [now, setNow] = useState<number | null>(null);
  useEffect(() => {
    setNow(Date.now());
    const t = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(t);
  }, []);
  const end = new Date(target).getTime();
  const diff = now === null || !Number.isFinite(end) ? 0 : Math.max(0, end - now);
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
      className={`pd-section pd-photo-section relative overflow-hidden px-5 py-20 md:py-28 ${className}`}
      style={{ background: bg }}
    >
      {id && <DeliaPhotoBackdrop chapter={id as DeliaChapter} priority={id === "opening"} />}
      <div className="pd-section-inner mx-auto max-w-3xl">{children}</div>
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
  return (
    <motion.div
      initial={{ opacity: 0, y }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.3 }}
      transition={{ duration: 0.9, delay, ease: [0.22, 1, 0.36, 1] }}
    >
      {children}
    </motion.div>
  );
}

// Cover gate
function Cover({
  p,
  onOpen,
  editing = false,
}: {
  p: PinviteProps;
  onOpen: () => void;
  editing?: boolean;
}) {
  return (
    <motion.div
      initial={{ opacity: 1 }}
      exit={{ y: "-100%" }}
      transition={{ duration: 1.1, ease: [0.7, 0, 0.3, 1] }}
      role="region"
      aria-label="Sampul undangan"
      className={`pd-cover ${editing ? "absolute inset-0 z-[80]" : "fixed inset-0 z-[80]"}`}
    >
      <div className="absolute inset-0">
        {p.coverVideo ? (
          <video
            src={p.coverVideo}
            poster={p.coverImage}
            autoPlay
            muted
            loop
            playsInline
            className="h-full w-full object-cover"
          />
        ) : (
          <DeliaPhotoBackdrop chapter="cover" priority />
        )}
        <div className="absolute inset-0 bg-gradient-to-b pd-cover-shade from-black/30 via-black/55 to-black/85" />
      </div>

      <div className="pd-cover-content relative flex w-full flex-col items-center justify-between px-6 py-12 text-center text-white">
        <Reveal>
          <div className="flex items-center gap-6 text-xs tracking-[0.45em] uppercase">
            <span>{p.dateShort}</span>
            <span className="h-px w-10 bg-white/40" />
            <span>{p.year}</span>
          </div>
        </Reveal>

        <div className="pd-cover-names space-y-6">
          <Reveal delay={0.2}>
            <div className="text-[11px] tracking-[0.5em] uppercase opacity-80">The Wedding of</div>
          </Reveal>
          <Reveal delay={0.45} y={36}>
            <div className="pd-cover-name font-script text-7xl leading-[0.95] md:text-8xl">
              {p.groom}
            </div>
          </Reveal>
          <Reveal delay={0.6}>
            <div className="font-script text-3xl italic opacity-80">&</div>
          </Reveal>
          <Reveal delay={0.75} y={36}>
            <div className="pd-cover-name font-script text-7xl leading-[0.95] md:text-8xl">
              {p.bride}
            </div>
          </Reveal>
        </div>

        <Reveal delay={1}>
          <div className="space-y-5">
            <GuestName placeholder={p.guestName} />
            <p className="mx-auto max-w-xs text-xs leading-relaxed opacity-75">
              Tanpa mengurangi rasa hormat, kami mengundang anda untuk menghadiri acara pernikahan
              kami.
            </p>
            <button
              onClick={onOpen}
              className="group inline-flex items-center gap-2 rounded-full bg-white/95 px-7 py-3 text-[11px] tracking-[0.35em] uppercase text-black backdrop-blur transition hover:bg-white"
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
    if (!ref.current || !src) return;
    ref.current.volume = 0.6;
    ref.current
      .play()
      .then(() => setPlaying(true))
      .catch(() => {});
  }, [src]);
  if (!src) return null;
  return (
    <div className="pd-music fixed bottom-24 right-4 z-40">
      <audio
        ref={ref}
        src={src}
        loop
        preload="none"
        onPlay={() => setPlaying(true)}
        onPause={() => setPlaying(false)}
        onError={() => setPlaying(false)}
      />
      <button
        onClick={() => {
          const el = ref.current;
          if (!el) return;
          if (el.paused) {
            void el.play().catch(() => setPlaying(false));
          } else {
            el.pause();
            setPlaying(false);
          }
        }}
        aria-label={playing ? "Jeda musik" : "Putar musik"}
        aria-pressed={playing}
        title={title}
        className="grid h-12 w-12 place-items-center rounded-full bg-white/90 text-[#3b2a20] shadow-[0_18px_40px_-12px_rgba(0,0,0,0.5)] ring-1 ring-black/10 backdrop-blur"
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

// ─────────────────────────────────────────────────────────────────
// Main component
export function PinviteDelia({
  data,
  editing = false,
}: {
  data?: Partial<PinviteProps>;
  editing?: boolean;
}) {
  const publicActions = usePublicActions();
  const publicForms = useContext(PublicGuestActionsContext);
  const p: PinviteProps = {
    ...defaultPinviteProps,
    ...Object.fromEntries(Object.entries(data || {}).filter(([, v]) => v != null)),
    akad: { ...defaultPinviteProps.akad, ...data?.akad },
    resepsi: { ...defaultPinviteProps.resepsi, ...data?.resepsi },
  };
  const previewView = usePreviewView();
  const changePreviewView = usePreviewViewChange();
  const [localOpened, setOpenedState] = useState(editing);
  const opened = previewView ? previewView === "content" : localOpened;
  const embedded = editing || !!previewView;
  const scrollRef = useRef<HTMLDivElement>(null);
  const navigate = useBotanicalScroll(scrollRef, embedded, opened);
  const setOpened = (next: boolean) => {
    if (previewView && changePreviewView) changePreviewView(next ? "content" : "cover");
    else setOpenedState(next);
  };

  const { d, h, m, s } = useCountdown(p.targetDate);
  const [demoWishes, setDemoWishes] = useState<PinviteProps["wishes"]>([]);
  const [registryIdx, setRegistryIdx] = useState(0);

  const [copied, setCopied] = useState<string | null>(null);

  useEffect(() => {
    if (editing || previewView) return;
    const previous = document.body.style.overflow;
    if (opened) document.body.style.overflow = previous;
    else document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = previous;
    };
  }, [opened, editing, previewView]);

  const ivory = "#f6efe4";
  const ink = "#231811";

  const fmt = (n: number) => String(n).padStart(2, "0");

  return (
    <MotionConfig reducedMotion="user">
      <div
        className={`pd-invite invitation-theme relative text-[#231811] ${editing ? "pd-editing min-h-full" : previewView ? "" : "min-h-screen"}`}
        style={{
          ...(embedded ? { height: previewView ? "100dvh" : "100%", overflow: "hidden" } : {}),
          background: ivory,
          fontFamily: "var(--font-sans)",
        }}
      >
        <DeliaPhotoContext.Provider value={resolveDeliaPhotoChapters(p, data)}>
          {editing && (
            <div className="sticky top-0 z-[90] flex items-center gap-1 border-b border-black/10 bg-white/90 px-2 py-1 text-[10px] uppercase tracking-widest backdrop-blur">
              <button
                onPointerDown={(e) => e.stopPropagation()}
                onClick={() => setOpened(false)}
                className={`rounded-full px-2 py-0.5 ${!opened ? "bg-[#231811] text-white" : "hover:bg-black/5"}`}
              >
                Cover
              </button>
              <button
                onPointerDown={(e) => e.stopPropagation()}
                onClick={() => setOpened(true)}
                className={`rounded-full px-2 py-0.5 ${opened ? "bg-[#231811] text-white" : "hover:bg-black/5"}`}
              >
                Isi Undangan
              </button>
            </div>
          )}
          <AnimatePresence
            onExitComplete={() =>
              scrollRef.current
                ?.querySelector<HTMLElement>("#opening")
                ?.focus({ preventScroll: true })
            }
          >
            {!opened && (
              <Cover p={p} onOpen={() => setOpened(true)} editing={editing || !!previewView} />
            )}
          </AnimatePresence>

          {!editing && !previewView && (
            <MusicPlayer src={opened ? p.musicSrc : undefined} title={p.musicTitle} />
          )}
          {opened && (
            <DeliaNav
              root={scrollRef}
              navigate={navigate}
              embedded={embedded}
              gallery={p.gallery.length > 0}
              stories={p.stories.length > 0}
              guestActions={
                !publicActions ||
                !publicForms ||
                publicForms.rsvpEnabled ||
                publicForms.wishesEnabled
              }
            />
          )}
          <div ref={scrollRef} className={embedded ? "pd-scroll" : "pd-page"} inert={!opened}>
            {/* OPENING / AYAT */}
            <Section id="opening" bg={ink} className="text-[#f6efe4]">
              <h1 className="sr-only">
                Pernikahan {p.groom} dan {p.bride}
              </h1>
              <div className="text-center">
                <Reveal>
                  <div className="text-[10px] tracking-[0.5em] uppercase opacity-70">
                    The Wedding of
                  </div>
                </Reveal>
                <Reveal delay={0.15}>
                  <div className="mt-6 font-script text-6xl leading-none md:text-7xl">
                    {p.groom}
                  </div>
                </Reveal>
                <Reveal delay={0.3}>
                  <div className="my-2 font-script text-2xl italic opacity-80">&</div>
                </Reveal>
                <Reveal delay={0.45}>
                  <div className="font-script text-6xl leading-none md:text-7xl">{p.bride}</div>
                </Reveal>
                <Reveal delay={0.7}>
                  <div className="mx-auto mt-10 h-px w-16 bg-[#b89a5e]/60" />
                  <p className="mx-auto mt-8 max-w-xl text-sm leading-relaxed opacity-80 md:text-[15px]">
                    {p.ayat}
                  </p>
                  <div className="mt-4 text-[10px] tracking-[0.4em] uppercase opacity-60">
                    — Ar-Rum: 21
                  </div>
                </Reveal>
              </div>
            </Section>

            <Section id="quote" bg={ivory} className="pd-quote">
              <Reveal>
                <div className="text-center">
                  <span className="pd-eyebrow">Together, always</span>
                  <p className="pd-quote-text font-display">{p.quote}</p>
                  <span className="pd-quote-rule" />
                </div>
              </Reveal>
            </Section>

            {/* DATA MEMPELAI */}
            <Section id="mempelai" bg={ink} className="text-[#f6efe4]">
              <div className="pd-couple-grid grid gap-16 md:grid-cols-2">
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
                ].map((m, i) => (
                  <Reveal key={i} delay={i * 0.15}>
                    <div className="text-center">
                      <div className="text-[10px] tracking-[0.5em] uppercase text-[#b89a5e]">
                        {m.label}
                      </div>
                      <div className="pd-portrait relative mx-auto mt-6 h-72 w-56 overflow-hidden rounded-[140px_140px_8px_8px] ring-1 ring-[#b89a5e]/30">
                        <img src={m.photo} alt={m.name} className="h-full w-full object-cover" />
                      </div>
                      <div className="mt-6 font-script text-4xl">{m.name}</div>
                      <div className="mt-4 whitespace-pre-line text-sm leading-relaxed opacity-75">
                        {m.parents}
                      </div>
                      {m.ig && (
                        <a
                          href={`https://instagram.com/${m.ig}`}
                          target="_blank"
                          rel="noreferrer"
                          className="mt-4 inline-flex items-center gap-2 rounded-full border border-[#b89a5e]/40 px-4 py-1.5 text-xs tracking-widest"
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
              <Section id="story" bg={ivory} className="pd-story">
                <Reveal>
                  <div className="text-center text-[10px] tracking-[0.5em] uppercase text-[#b89a5e]">
                    Journey of Love
                  </div>
                  <div className="mt-3 text-center font-script text-5xl">Our Story</div>
                </Reveal>
                <div className="mt-12 space-y-10">
                  {p.stories.map((st, i) => (
                    <Reveal key={i} delay={i * 0.1}>
                      <div className="pd-story-card relative rounded-2xl bg-white/70 p-6 ring-1 ring-[#b89a5e]/20 shadow-[0_18px_40px_-26px_rgba(0,0,0,0.3)]">
                        <div className="absolute -top-3 left-6 inline-flex h-6 w-6 items-center justify-center rounded-full bg-[#b89a5e] text-[10px] text-white">
                          {i + 1}
                        </div>
                        <div className="font-display text-xl">{st.title}</div>
                        <p className="mt-3 text-sm leading-relaxed text-[#3b2a20]/75">{st.text}</p>
                      </div>
                    </Reveal>
                  ))}
                </div>
              </Section>
            )}
            {/* SAVE THE DATE & COUNTDOWN */}
            <Section id="event" bg={ink} className="text-[#f6efe4]">
              <div className="text-center">
                <Reveal>
                  <div className="text-[10px] tracking-[0.5em] uppercase text-[#b89a5e]">
                    Save The Date
                  </div>
                  <div className="mt-3 font-script text-5xl">{p.dateLong}</div>
                </Reveal>
                <Reveal delay={0.2}>
                  <div className="mt-10 grid grid-cols-4 gap-2 md:gap-4">
                    {[
                      { v: d, l: "Days" },
                      { v: h, l: "Hours" },
                      { v: m, l: "Minutes" },
                      { v: s, l: "Seconds" },
                    ].map((it) => (
                      <div
                        key={it.l}
                        className="rounded-xl border border-[#b89a5e]/30 bg-white/5 px-2 py-4 backdrop-blur"
                      >
                        <div className="font-display text-3xl md:text-4xl">{fmt(it.v)}</div>
                        <div className="mt-1 text-[10px] tracking-[0.3em] uppercase opacity-70">
                          {it.l}
                        </div>
                      </div>
                    ))}
                  </div>
                </Reveal>
                <Reveal delay={0.4}>
                  <a
                    href={deliaCalendarUrl(
                      p.targetDate,
                      p.bride + " & " + p.groom,
                      p.akad.venue,
                      p.akad.address,
                    )}
                    target="_blank"
                    rel="noreferrer"
                    className="mt-8 inline-flex items-center gap-2 rounded-full bg-[#b89a5e] px-5 py-2.5 text-[11px] tracking-[0.3em] uppercase text-white"
                  >
                    <Calendar size={14} /> Simpan Tanggal
                  </a>
                </Reveal>
              </div>

              {/* Akad & Resepsi */}
              <div className="mt-16 grid gap-6 md:grid-cols-2">
                {[
                  { ...p.akad, label: "Akad" },
                  { ...p.resepsi, label: "Resepsi" },
                ].map((ev, i) => (
                  <Reveal key={i} delay={i * 0.1}>
                    <div className="rounded-2xl border border-[#b89a5e]/30 bg-white/5 p-6 text-center backdrop-blur">
                      <div className="font-script text-4xl text-[#b89a5e]">{ev.label}</div>
                      <div className="mt-4 text-sm tracking-wider">{ev.date}</div>
                      <div className="mt-2 font-display text-2xl">{ev.time}</div>
                      <div className="mt-4 text-sm">{ev.venue}</div>
                      <p className="mx-auto mt-2 max-w-xs text-xs leading-relaxed opacity-70">
                        {ev.address}
                      </p>
                      <a
                        href={
                          ev.mapsUrl ||
                          `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(ev.venue + " " + ev.address)}`
                        }
                        target="_blank"
                        rel="noreferrer"
                        className="mt-5 inline-flex items-center gap-2 rounded-full bg-white text-[#231811] px-4 py-2 text-[11px] tracking-widest uppercase"
                      >
                        <MapPin size={12} /> Buka Maps
                      </a>
                    </div>
                  </Reveal>
                ))}
              </div>
            </Section>

            {/* DRESSCODE */}
            <Section id="dresscode" bg={ivory}>
              <div className="text-center">
                <Reveal>
                  <div className="text-[10px] tracking-[0.5em] uppercase text-[#b89a5e]">
                    Dresscode
                  </div>
                  <p className="mx-auto mt-4 max-w-md text-sm text-[#3b2a20]/75">
                    Kami dengan hormat menganjurkan para tamu untuk mengenakan warna-warna ini di
                    hari istimewa kami.
                  </p>
                </Reveal>
                <Reveal delay={0.2}>
                  <div className="pd-swatches mt-8 flex flex-wrap justify-center gap-4">
                    {(p.dresscodeColors || []).map((c, i) => (
                      <div key={i} className="text-center">
                        <div
                          className="h-16 w-16 rounded-full ring-1 ring-black/10"
                          style={{ background: c }}
                        />
                        <div className="mt-2 text-[10px] tracking-widest uppercase text-[#3b2a20]/60">
                          {c}
                        </div>
                      </div>
                    ))}
                  </div>
                </Reveal>
              </div>
            </Section>

            {/* GALLERY */}
            {p.gallery.length > 0 && (
              <Section id="gallery" bg={ink} className="text-[#f6efe4]">
                <div className="text-center">
                  <Reveal>
                    <div className="text-[10px] tracking-[0.5em] uppercase text-[#b89a5e]">
                      Our Moment
                    </div>
                    <p className="mx-auto mt-6 max-w-md font-script text-2xl leading-snug text-[#f6efe4]/90">
                      {p.quote}
                    </p>
                  </Reveal>
                </div>
                <DeliaGallery photos={p.gallery} />
              </Section>
            )}

            {/* RSVP and wishes share the existing public backend. Preview stays local. */}
            {publicActions ? (
              publicForms ? (
                (publicForms.rsvpEnabled || publicForms.wishesEnabled) && (
                  <Section id="rsvp" bg={ivory}>
                    {publicForms.content}
                  </Section>
                )
              ) : (
                <Section id="rsvp" bg={ivory}>
                  <a href="#guest-actions">Konfirmasi kehadiran & ucapan</a>
                </Section>
              )
            ) : (
              <Section id="rsvp" bg={ivory}>
                <DeliaGuestForm
                  preview={!!previewView && !editing}
                  onWish={(wish) => setDemoWishes((current) => [wish, ...current])}
                />
              </Section>
            )}

            {/* WISHES */}
            {!publicActions && (
              <Section id="wishes" bg={ink} className="text-[#f6efe4]">
                <div className="text-center">
                  <Reveal>
                    <div className="text-[10px] tracking-[0.5em] uppercase text-[#b89a5e]">
                      Wishes
                    </div>
                    <p className="mx-auto mt-4 max-w-md text-sm opacity-75">
                      Terima kasih telah memberikan ucapan selamat dan doa terbaik untuk kami.
                    </p>
                  </Reveal>
                </div>
                <div className="mt-10 space-y-4">
                  {[...demoWishes, ...(previewView ? p.wishes : [])].map((w, i) => (
                    <Reveal key={i} delay={i * 0.07}>
                      <div className="rounded-2xl border border-[#b89a5e]/25 bg-white/5 p-5 backdrop-blur">
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-3">
                            <div className="grid h-9 w-9 place-items-center rounded-full bg-[#b89a5e]/30 text-sm font-semibold">
                              {w.name.charAt(0)}
                            </div>
                            <div className="font-display text-base">{w.name}</div>
                          </div>
                          <div className="text-[10px] tracking-widest uppercase opacity-50">
                            {w.time}
                          </div>
                        </div>
                        <p className="mt-3 text-sm leading-relaxed opacity-85">{w.text}</p>
                      </div>
                    </Reveal>
                  ))}
                </div>
              </Section>
            )}
            {/* WEDDING GIFT */}
            <Section id="gift" bg={ivory}>
              <div className="text-center">
                <Reveal>
                  <div className="text-[10px] tracking-[0.5em] uppercase text-[#b89a5e]">
                    Wedding Gift
                  </div>
                  <p className="mx-auto mt-4 max-w-md text-sm text-[#3b2a20]/75">
                    Restu dan doa adalah hadiah terbaik. Namun, jika ingin memberikan tanda kasih,
                    silakan melalui rekening berikut.
                  </p>
                </Reveal>
              </div>
              <div className="mt-10 grid gap-4 md:grid-cols-2">
                {p.accounts.map((a, i) => (
                  <Reveal key={i} delay={i * 0.1}>
                    <div className="pd-paper-card rounded-2xl bg-white p-6 ring-1 ring-[#b89a5e]/20 shadow-[0_18px_50px_-30px_rgba(58,40,20,0.4)]">
                      <div className="text-[10px] tracking-[0.4em] uppercase text-[#b89a5e]">
                        {a.bank}
                      </div>
                      <div className="mt-3 font-display text-3xl tracking-wide">{a.number}</div>
                      <div className="mt-1 text-sm text-[#3b2a20]/70">a/n {a.name}</div>
                      <button
                        onClick={async () => {
                          try {
                            await navigator.clipboard.writeText(a.number);
                            setCopied(a.number);
                          } catch {
                            setCopied("error");
                          }
                        }}
                        className="mt-4 inline-flex items-center gap-2 rounded-full bg-[#231811] px-4 py-2 text-[11px] tracking-widest uppercase text-white"
                      >
                        <Copy size={12} />{" "}
                        {copied === a.number
                          ? "Disalin!"
                          : copied === "error"
                            ? "Gagal menyalin, coba lagi"
                            : "Salin Rekening"}
                      </button>
                    </div>
                  </Reveal>
                ))}
              </div>

              {p.giftAddress && (
                <Reveal delay={0.2}>
                  <div className="pd-paper-card mx-auto mt-10 max-w-md rounded-2xl border border-dashed border-[#b89a5e]/40 bg-white/60 p-5 text-center text-sm text-[#3b2a20]/80">
                    <div className="text-[10px] tracking-[0.4em] uppercase text-[#b89a5e]">
                      Kirim Kado
                    </div>
                    <p className="mt-3">{p.giftAddress}</p>
                  </div>
                </Reveal>
              )}

              {/* Gift registry carousel */}
              {p.giftRegistry && p.giftRegistry.length > 0 && (
                <div className="mt-14">
                  <Reveal>
                    <div className="text-center">
                      <div className="text-[10px] tracking-[0.5em] uppercase text-[#b89a5e]">
                        Gift Registry
                      </div>
                      <p className="mx-auto mt-3 max-w-md text-sm text-[#3b2a20]/75">
                        Pilihan kado yang kami impikan untuk rumah baru kami.
                      </p>
                    </div>
                  </Reveal>
                  <div className="relative mt-8">
                    <div className="overflow-hidden">
                      <motion.div
                        className="flex"
                        animate={{ x: `-${registryIdx * 100}%` }}
                        transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
                      >
                        {p.giftRegistry.map((g, i) => (
                          <div key={i} className="w-full shrink-0 px-2">
                            <div className="pd-paper-card mx-auto max-w-xs rounded-2xl bg-white p-4 ring-1 ring-[#b89a5e]/20 shadow-[0_18px_40px_-30px_rgba(0,0,0,0.4)]">
                              <img
                                src={g.image}
                                alt={g.title}
                                className="aspect-square w-full rounded-xl object-cover"
                              />
                              <div className="mt-4 text-center font-display text-lg">{g.title}</div>
                              <div className="text-center text-sm text-[#b89a5e]">{g.price}</div>
                            </div>
                          </div>
                        ))}
                      </motion.div>
                    </div>
                    <button
                      aria-label="Kado sebelumnya"
                      disabled={registryIdx === 0}
                      onClick={() => setRegistryIdx((i) => Math.max(0, i - 1))}
                      className="absolute left-0 top-1/2 grid h-9 w-9 -translate-y-1/2 place-items-center rounded-full bg-white shadow ring-1 ring-black/5"
                    >
                      <ChevronLeft size={16} />
                    </button>
                    <button
                      aria-label="Kado berikutnya"
                      disabled={registryIdx >= p.giftRegistry.length - 1}
                      onClick={() =>
                        setRegistryIdx((i) => Math.min(p.giftRegistry!.length - 1, i + 1))
                      }
                      className="absolute right-0 top-1/2 grid h-9 w-9 -translate-y-1/2 place-items-center rounded-full bg-white shadow ring-1 ring-black/5"
                    >
                      <ChevronRight size={16} />
                    </button>
                    <div className="mt-4 flex justify-center gap-1.5">
                      {p.giftRegistry.map((_, i) => (
                        <span
                          key={i}
                          className={`h-1.5 rounded-full transition-all ${
                            i === registryIdx ? "w-6 bg-[#b89a5e]" : "w-1.5 bg-[#b89a5e]/30"
                          }`}
                        />
                      ))}
                    </div>
                  </div>
                </div>
              )}
            </Section>

            {/* THANK YOU */}
            <Section id="closing" bg={ink} className="text-[#f6efe4]">
              <div className="text-center">
                <Reveal>
                  <div className="text-[10px] tracking-[0.5em] uppercase text-[#b89a5e]">
                    Thank You
                  </div>
                  <p className="mx-auto mt-5 max-w-md text-sm opacity-80">
                    Merupakan suatu kebahagiaan dan kehormatan bagi kami apabila Bapak/Ibu/Saudara/i
                    berkenan hadir di hari bahagia kami.
                  </p>
                </Reveal>
                <Reveal delay={0.2}>
                  <div className="mt-10 font-script text-6xl leading-none md:text-7xl">
                    {p.groom}
                  </div>
                  <div className="my-2 font-script text-2xl italic opacity-80">&</div>
                  <div className="font-script text-6xl leading-none md:text-7xl">{p.bride}</div>
                </Reveal>
                <Reveal delay={0.4}>
                  <div className="mt-12 text-[10px] tracking-[0.4em] uppercase opacity-50">
                    Digital Wedding Invitation © {new Date().getFullYear()}
                  </div>
                  <div className="mt-1 text-[10px] tracking-[0.4em] uppercase opacity-70">
                    {displayTemplateBrand(p.brand)}
                  </div>
                </Reveal>
              </div>
              <div className="h-20" />
            </Section>
          </div>
        </DeliaPhotoContext.Provider>
      </div>
    </MotionConfig>
  );
}
