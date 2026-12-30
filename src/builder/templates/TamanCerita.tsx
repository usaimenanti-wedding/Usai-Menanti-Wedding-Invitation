import { displayTemplateBrand } from "@/lib/kb/catalogMetadata";
import { useContext, useEffect, useRef, useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import {
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  BookOpen,
  CalendarDays,
  Copy,
  Heart,
  Images,
  MessageCircle,
  Music2,
  Pause,
  X,
} from "lucide-react";
import { GuestName } from "@/components/public/GuestName";
import {
  PublicGuestActionsContext,
  usePreviewView,
  usePreviewViewChange,
  usePublicActions,
} from "@/components/public/PreviewView";
import type { AyuDimasProps } from "./AyuDimas";
import "./TamanCerita.css";
import { TamanCeritaMap } from "./TamanCeritaMap";
import { TamanCeritaGuestPreview } from "./TamanCeritaGuestPreview";
import { TamanCeritaFlowers } from "./TamanCeritaFlowers";
export interface TamanCeritaProps extends AyuDimasProps {
  musicStart: number;
  storyPhotos: string[];
  opening: string;
  closingText: string;
}
const photos = "/template-media/taman-cerita/";
export const defaultTamanCeritaProps: TamanCeritaProps = {
  groom: "Bagas",
  bride: "Laras",
  groomFull: "Bagas Mahendra Putra",
  brideFull: "Laras Ayuningtyas",
  groomParents: "Putra Bapak Arief Mahendra\ndan Ibu Wulan Pertiwi",
  brideParents: "Putri Bapak Danu Prasetya\ndan Ibu Ratna Ayuningtyas",
  coverImage: photos + "couple-garden-v1.jpg",
  heroBgImage: photos + "walk-garden-v1.jpg",
  sideImage: photos + "couple-garden-v1.jpg",
  quoteImage: photos + "seated-garden-v1.jpg",
  groomPhoto: photos + "groom-garden-v1.jpg",
  bridePhoto: photos + "bride-garden-v1.jpg",
  dateLong: "19 September 2027",
  targetDate: "2027-09-19T08:00:00+07:00",
  opening:
    "Sebelum sampai pada hari ini, ada begitu banyak hari biasa. Percakapan yang sederhana, perjalanan yang tak selalu mudah, dan dua orang yang pelan-pelan belajar saling memilih. Inilah sedikit cerita kami.",
  quote: "Beberapa cerita tumbuh pelan. Lalu, tanpa kita sadari, menjadi seluruh kehidupan.",
  ayat: "Dan di antara tanda-tanda kekuasaan-Nya ialah Dia menciptakan untukmu pasangan hidup dari jenismu sendiri supaya kamu mendapat ketenangan hati.",
  ayatRef: "QS. Ar-Rum: 21",
  stories: [
    {
      chapter: "01 / SEPTEMBER 2019",
      title: "Dari satu sapaan.",
      text: "Kami bertemu di acara pernikahan seorang teman. Bagas membantu mencarikan kursi, Laras memulai percakapan tentang lagu yang sedang diputar. Tidak ada rencana besar malam itu, hanya dua orang yang ternyata betah berbincang.",
    },
    {
      chapter: "02 / HARI-HARI BERIKUTNYA",
      title: "Yang kecil, yang tinggal.",
      text: "Pesan singkat sepulang kerja, rekomendasi buku, dan cerita tentang hari yang melelahkan. Kami mulai mengenal kebiasaan masing-masing. Di antara hal-hal sederhana itu, tumbuh keinginan untuk terus saling berkabar.",
    },
    {
      chapter: "03 / TAHUN-TAHUN BERSAMA",
      title: "Belajar berjalan beriringan.",
      text: "Ada masa ketika jadwal dan jarak membuat pertemuan tidak mudah. Kami belajar mengutarakan yang dirasakan, mendengar tanpa buru-buru menjawab, dan memberi ruang. Ternyata mencintai juga berarti bersedia belajar, berkali-kali.",
    },
    {
      chapter: "04 / DENGAN RESTU KELUARGA",
      title: "Sebuah pertanyaan. Sebuah iya.",
      text: "Di ruang tamu yang dipenuhi keluarga, kami membicarakan langkah berikutnya. Ada suara yang sedikit bergetar, ada senyum yang sulit disembunyikan. Hari itu, keinginan untuk bersama menemukan bentuknya: sebuah janji.",
    },
    {
      chapter: "05 / 19 SEPTEMBER 2027",
      title: "Bab yang ingin kami tulis bersama.",
      text: "Kami tidak tahu persis seperti apa hari-hari di depan. Tetapi kami tahu dengan siapa kami ingin menjalaninya. Dengan restu orang tua dan doa orang-orang terkasih, kami mengundang Anda menjadi bagian dari awal cerita ini.",
    },
  ],
  storyPhotos: [
    photos + "couple-garden-v1.jpg",
    photos + "quiet-garden-v1.jpg",
    photos + "walk-garden-v1.jpg",
    photos + "details-garden-v1.jpg",
    photos + "seated-garden-v1.jpg",
  ],
  akad: {
    date: "Minggu, 19 September 2027",
    time: "08.00–10.00 WIB",
    venue: "Masjid Istiqamah Bandung",
    address: "Jl. Taman Citarum, Citarum, Bandung Wetan, Kota Bandung, Jawa Barat 40115",
    mapsUrl:
      "https://www.google.com/maps/search/?api=1&query=Masjid%20Istiqamah%20Bandung%20Jl.%20Taman%20Citarum",
  },
  resepsi: {
    date: "Minggu, 19 September 2027",
    time: "11.00–14.00 WIB",
    venue: "Masjid Istiqamah Bandung",
    address: "Jl. Taman Citarum, Citarum, Bandung Wetan, Kota Bandung, Jawa Barat 40115",
    mapsUrl:
      "https://www.google.com/maps/search/?api=1&query=Masjid%20Istiqamah%20Bandung%20Jl.%20Taman%20Citarum",
  },
  gallery: [
    photos + "walk-garden-v1.jpg",
    photos + "seated-garden-v1.jpg",
    photos + "quiet-garden-v1.jpg",
    photos + "bride-garden-v1.jpg",
    photos + "groom-garden-v1.jpg",
    photos + "details-garden-v1.jpg",
  ],
  galleryQuote: "Hari-hari yang ingin kami ingat lama.",
  wishes: [
    {
      name: "Nisa & Damar",
      time: "Contoh",
      text: "Semoga selalu ada waktu untuk saling mendengar dan tempat untuk pulang. Bahagia selalu, Laras dan Bagas.",
    },
    {
      name: "Keluarga Pranata",
      time: "Contoh",
      text: "Selamat menempuh hidup baru. Semoga menjadi keluarga yang penuh kasih, tenteram, dan diberkahi Allah.",
    },
    {
      name: "Dita Wulandari",
      time: "Contoh",
      text: "Turut bahagia melihat cerita kalian sampai di sini. Semoga bab-bab berikutnya dipenuhi kebaikan.",
    },
  ],
  accounts: [],
  giftAddress: "",
  giftName: "",
  musicSrc: "/template-media/joglo/youre-still-the-one.mp3",
  musicTitle: "You're Still The One",
  musicStart: 3,
  brand: "Usai Menanti",
  closingText:
    "Terima kasih sudah membaca sepotong cerita kami. Kehadiran dan doa baik Anda akan menjadi bagian yang selalu kami kenang.",
};
const nav = [
  { id: "pembuka", label: "Awal", Icon: Heart },
  { id: "cerita", label: "Cerita", Icon: BookOpen },
  { id: "acara", label: "Acara", Icon: CalendarDays },
  { id: "galeri", label: "Galeri", Icon: Images },
  { id: "ucapan", label: "Ucapan", Icon: MessageCircle },
];
function safe(value?: string) {
  return value && /^(https?:\/\/|\/(?!\/))/i.test(value) ? value : undefined;
}
function Floral({ className = "" }: { className?: string }) {
  return (
    <div className={`tc-floral ${className}`} aria-hidden="true">
      <TamanCeritaFlowers variant="corner" className="tc-flower-top" />
      <TamanCeritaFlowers className="tc-flower-bottom" />
    </div>
  );
}
function Divider() {
  return (
    <div className="tc-divider" aria-hidden="true">
      <span />
      <Heart size={12} />
      <span />
    </div>
  );
}
export function TamanCerita({
  data = {},
  editing = false,
}: {
  data?: Partial<TamanCeritaProps>;
  editing?: boolean;
}) {
  const p = {
    ...defaultTamanCeritaProps,
    ...data,
    akad: { ...defaultTamanCeritaProps.akad, ...data.akad },
    resepsi: { ...defaultTamanCeritaProps.resepsi, ...data.resepsi },
  };
  const view = usePreviewView(),
    setView = usePreviewViewChange(),
    live = usePublicActions() && !editing,
    actions = useContext(PublicGuestActionsContext),
    reduced = useReducedMotion();
  const [opening, setOpening] = useState(false);
  const scrollFrame = useRef<number>(0);
  const wheelFrame = useRef<number>(0);
  const [opened, setOpened] = useState(false),
    [active, setActive] = useState("pembuka"),
    [photo, setPhoto] = useState(0),
    [playing, setPlaying] = useState(false),
    [notice, setNotice] = useState("");
  const root = useRef<HTMLDivElement>(null),
    dialog = useRef<HTMLDialogElement>(null),
    audio = useRef<HTMLAudioElement>(null),
    opener = useRef<HTMLElement | null>(null);
  const open = view ? view === "content" : editing || opened,
    gallery = p.gallery.filter((url) => safe(url)),
    showWishes = !live || !actions || actions.rsvpEnabled || actions.wishesEnabled;
  const reveal = {
    initial: reduced || editing ? (false as const) : { opacity: 0, y: 20 },
    whileInView: { opacity: 1, y: 0 },
    viewport: { root, once: true, amount: 0.12 },
    transition: { duration: 0.8 },
  };
  useEffect(() => {
    if (document.getElementById("taman-cerita-fonts")) return;
    const el = document.createElement("link");
    el.id = "taman-cerita-fonts";
    el.rel = "stylesheet";
    el.href =
      "https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,400;0,500;0,600;1,400;1,500&family=DM+Sans:wght@400;500;600&display=swap";
    document.head.appendChild(el);
  }, []);
  useEffect(() => {
    if (!open || !root.current) return;
    const r = root.current;
    const io = new IntersectionObserver(
      (es) =>
        es.forEach((e) => {
          if (e.isIntersecting) setActive(e.target.id);
        }),
      { root: r, rootMargin: "-10% 0px -65% 0px" },
    );
    r.querySelectorAll("[data-tc-section]").forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, [open, showWishes]);
  useEffect(() => {
    if (!notice) return;
    const t = setTimeout(() => setNotice(""), 3000);
    return () => clearTimeout(t);
  }, [notice]);
  useEffect(() => () => audio.current?.pause(), []);
  useEffect(() => {
    if (!opening) return;
    const timer = setTimeout(
      () => {
        setOpening(false);
        root.current?.focus({ preventScroll: true });
      },
      reduced ? 0 : 2300,
    );
    return () => clearTimeout(timer);
  }, [opening, reduced]);
  useEffect(() => {
    if (!open || !root.current) return;
    const scroller = root.current;
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) =>
          entry.target.classList.toggle("tc-in-view", entry.isIntersecting),
        );
      },
      { root: scroller, rootMargin: "80px" },
    );
    scroller
      .querySelectorAll(
        ".tc-flower-top, .tc-flower-bottom, .tc-photo-flowers, .tc-person-photo img, .tc-story-photo > img:first-child, .tc-hero-photo img",
      )
      .forEach((el) => observer.observe(el));
    const interrupt = () => cancelAnimationFrame(scrollFrame.current);
    scroller.addEventListener("wheel", interrupt, { passive: true });
    scroller.addEventListener("touchstart", interrupt, { passive: true });
    scroller.addEventListener("keydown", interrupt);
    return () => {
      observer.disconnect();
      interrupt();
      scroller.removeEventListener("wheel", interrupt);
      scroller.removeEventListener("touchstart", interrupt);
      scroller.removeEventListener("keydown", interrupt);
    };
  }, [open]);
  useEffect(() => {
    if (!open || editing || reduced || !root.current) return;
    const scroller = root.current;
    let destination = scroller.scrollTop;
    let lastTime = 0;
    const stop = () => {
      cancelAnimationFrame(wheelFrame.current);
      wheelFrame.current = 0;
      destination = scroller.scrollTop;
    };
    const step = (now: number) => {
      const dt = lastTime ? Math.min(40, now - lastTime) : 16;
      lastTime = now;
      destination = Math.min(
        Math.max(0, scroller.scrollHeight - scroller.clientHeight),
        destination,
      );
      const distance = destination - scroller.scrollTop;
      if (Math.abs(distance) < 0.4) {
        scroller.scrollTop = destination;
        wheelFrame.current = 0;
        return;
      }
      scroller.scrollTop += distance * (1 - Math.exp(-dt / 95));
      wheelFrame.current = requestAnimationFrame(step);
    };
    const wheel = (event: WheelEvent) => {
      if (
        event.ctrlKey ||
        event.metaKey ||
        event.shiftKey ||
        Math.abs(event.deltaX) > Math.abs(event.deltaY) ||
        !event.deltaY
      )
        return;
      let element = event.target instanceof Element ? event.target : null;
      if (element?.closest("textarea,select,input,[contenteditable=true],[data-native-scroll]"))
        return;
      // Nested scroll areas retain native input, including guest message lists.
      while (element && element !== scroller) {
        const style = getComputedStyle(element);
        if (
          /(auto|scroll)/.test(style.overflowY) &&
          element.scrollHeight > element.clientHeight + 1 &&
          (event.deltaY > 0
            ? element.scrollTop + element.clientHeight < element.scrollHeight - 1
            : element.scrollTop > 0)
        )
          return;
        element = element.parentElement;
      }
      const unit = event.deltaMode === 1 ? 18 : event.deltaMode === 2 ? scroller.clientHeight : 1;
      const limit = Math.max(160, scroller.clientHeight * 0.7);
      const delta = Math.max(-limit, Math.min(limit, event.deltaY * unit));
      if (!wheelFrame.current) destination = scroller.scrollTop;
      const next = Math.max(
        0,
        Math.min(scroller.scrollHeight - scroller.clientHeight, destination + delta),
      );
      if (next === destination && !wheelFrame.current) return;
      event.preventDefault();
      destination = next;
      if (!wheelFrame.current) {
        lastTime = 0;
        wheelFrame.current = requestAnimationFrame(step);
      }
    };
    scroller.addEventListener("wheel", wheel, { passive: false });
    scroller.addEventListener("touchstart", stop, { passive: true });
    scroller.addEventListener("pointerdown", stop, { passive: true });
    scroller.addEventListener("keydown", stop);
    return () => {
      stop();
      scroller.removeEventListener("wheel", wheel);
      scroller.removeEventListener("touchstart", stop);
      scroller.removeEventListener("pointerdown", stop);
      scroller.removeEventListener("keydown", stop);
    };
  }, [open, editing, reduced]);
  const jump = (id: string) => {
    cancelAnimationFrame(wheelFrame.current);
    wheelFrame.current = 0;
    const scroller = root.current,
      target = scroller?.querySelector<HTMLElement>(`#${id}`);
    if (!scroller || !target) return;
    cancelAnimationFrame(scrollFrame.current);
    const from = scroller.scrollTop;
    const to = Math.min(
      scroller.scrollHeight - scroller.clientHeight,
      Math.max(0, from + target.getBoundingClientRect().top - scroller.getBoundingClientRect().top),
    );
    if (reduced) {
      scroller.scrollTop = to;
      return;
    }
    const duration = Math.min(1550, 850 + Math.abs(to - from) * 0.045);
    const started = performance.now();
    const step = (now: number) => {
      const t = Math.min(1, (now - started) / duration);
      const ease = t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
      scroller.scrollTop = from + (to - from) * ease;
      if (t < 1) scrollFrame.current = requestAnimationFrame(step);
    };
    scrollFrame.current = requestAnimationFrame(step);
  };
  const seekMusicStart = () => {
    const a = audio.current;
    const offset = Math.max(0, Number(p.musicStart) || 0);
    if (a && a.currentTime < offset) a.currentTime = offset;
  };
  const start = () => {
    if (opening) return;
    setOpening(true);
    setOpened(true);
    setView?.("content");
    if (audio.current && safe(p.musicSrc)) {
      seekMusicStart();
      audio.current.volume = 0.45;
      void audio.current
        .play()
        .then(() => setPlaying(true))
        .catch(() => setNotice("Ketuk tombol musik untuk memutar."));
    }
  };
  const toggleMusic = () => {
    const a = audio.current;
    if (!a) return;
    if (a.paused) {
      seekMusicStart();
      a.volume = 0.45;
      void a
        .play()
        .then(() => setPlaying(true))
        .catch(() => setNotice("Musik belum dapat diputar."));
    } else {
      a.pause();
      setPlaying(false);
    }
  };
  const openPhoto = (i: number) => {
    opener.current = document.activeElement as HTMLElement;
    setPhoto(i);
    dialog.current?.showModal();
  };
  const closePhoto = () => {
    dialog.current?.close();
    opener.current?.focus();
  };
  const copy = async (value: string) => {
    try {
      await navigator.clipboard.writeText(value);
      setNotice("Nomor rekening disalin.");
    } catch {
      setNotice("Salin nomor rekening yang tertera secara manual.");
    }
  };
  return (
    <div className={`tc-invitation ${open ? "tc-open" : ""} ${opening ? "tc-opening" : ""}`}>
      <audio
        ref={audio}
        src={safe(p.musicSrc)}
        loop
        preload="none"
        onLoadedMetadata={seekMusicStart}
        onTimeUpdate={seekMusicStart}
        onPlay={seekMusicStart}
        onPause={() => setPlaying(false)}
      />
      {(!open || opening) && (
        <div className="tc-cover" aria-hidden={opening || undefined} inert={opening || undefined}>
          <div className="tc-cover-doors" aria-hidden="true">
            <div className="tc-door tc-door-left">
              <div className="tc-cover-floral tc-door-decoration">
                <TamanCeritaFlowers variant="corner" className="tc-flower-top" />
              </div>
            </div>
            <div className="tc-door tc-door-right">
              <div className="tc-cover-floral tc-door-decoration">
                <TamanCeritaFlowers className="tc-flower-bottom" />
              </div>
            </div>
          </div>
          <div className="tc-cover-inner">
            <span className="tc-overline">SEBUAH CERITA, SEBUAH SELAMANYA</span>
            <div className="tc-cover-photo">
              <img
                src={safe(p.coverImage)}
                alt={`${p.bride} dan ${p.groom}`}
                fetchPriority="high"
              />
              <TamanCeritaFlowers className="tc-photo-flowers" />
            </div>
            <h1>
              {p.bride}
              <i>&</i>
              {p.groom}
            </h1>
            <p className="tc-date">{p.dateLong}</p>
            <div className="tc-recipient">
              <GuestName label="Kepada yang terkasih," />
            </div>
            <button className="tc-button" onClick={start}>
              Buka cerita kami <ArrowRight size={17} />
            </button>
            <p className="tc-cover-note">Dengan senang hati, kami mengundangmu.</p>
          </div>
        </div>
      )}
      {open && (
        <div className="tc-scroll" ref={root} tabIndex={-1} inert={opening || undefined}>
          <header id="pembuka" data-tc-section className="tc-hero">
            <Floral />
            <div className="tc-hero-inner">
              <span className="tc-overline">THE WEDDING OF</span>
              <div className="tc-hero-photo">
                <img
                  src={safe(p.heroBgImage || p.coverImage)}
                  alt={`${p.bride} & ${p.groom}`}
                  fetchPriority="high"
                />
              </div>
              <h1>
                {p.bride}
                <i>&</i>
                {p.groom}
              </h1>
              <p className="tc-date">{p.dateLong}</p>
              <button className="tc-read" onClick={() => jump("cerita")}>
                Baca cerita kami <ArrowDown size={16} />
              </button>
            </div>
          </header>
          <section className="tc-prologue tc-section">
            <Floral />
            <motion.div className="tc-prologue-inner" {...reveal}>
              <span className="tc-overline">PROLOG</span>
              <h2>
                Setiap cerita punya
                <br />
                <em>tempat bermula.</em>
              </h2>
              <Divider />
              <p className="tc-letter">{p.opening}</p>
              <span className="tc-signature">
                {p.bride} & {p.groom}
              </span>
            </motion.div>
          </section>
          <section id="cerita" data-tc-section className="tc-story">
            <div className="tc-story-title">
              <span className="tc-overline">DARI SEBUAH SAPAAN, HINGGA SEBUAH JANJI</span>
              <h2>
                Halaman-halaman <em>kita.</em>
              </h2>
              <p>Gulir pelan. Ada banyak hal kecil di perjalanan ini.</p>
            </div>
            {p.stories.map((story, i) => (
              <article key={i} className={`tc-chapter tc-chapter-${i % 2}`}>
                <Floral />
                <div className="tc-chapter-grid">
                  <motion.figure {...reveal} className="tc-story-photo">
                    <img
                      src={safe(
                        p.storyPhotos[i] ||
                          p.gallery[i % Math.max(1, p.gallery.length)] ||
                          p.coverImage,
                      )}
                      alt={`Kenangan ${p.bride} dan ${p.groom}, bab ${i + 1}`}
                      loading="lazy"
                    />
                    <figcaption>sepotong kenangan / {String(i + 1).padStart(2, "0")}</figcaption>
                    <TamanCeritaFlowers className="tc-photo-flowers" />
                  </motion.figure>
                  <motion.div className="tc-chapter-copy" {...reveal}>
                    <span className="tc-chapter-number" aria-hidden="true">
                      {String(i + 1).padStart(2, "0")}
                    </span>
                    <span className="tc-overline">{story.chapter}</span>
                    <h3>{story.title}</h3>
                    <Divider />
                    <p>{story.text}</p>
                    <span className="tc-running-note">
                      {i === p.stories.length - 1
                        ? "dan cerita ini akan terus tumbuh…"
                        : "bersambung ke halaman berikutnya"}
                    </span>
                  </motion.div>
                </div>
              </article>
            ))}
          </section>
          <section className="tc-quote">
            <Floral />
            <motion.div {...reveal}>
              <span className="tc-overline">CATATAN DI TEPI HALAMAN</span>
              <blockquote>{p.quote}</blockquote>
              <Divider />
              <p>{p.ayat}</p>
              <small>{p.ayatRef}</small>
            </motion.div>
          </section>
          <section className="tc-couple tc-section">
            <Floral />
            <div className="tc-heading">
              <span className="tc-overline">DUA NAMA DALAM SATU CERITA</span>
              <h2>
                Yang saling <em>memilih.</em>
              </h2>
            </div>
            <div className="tc-couple-grid">
              {[
                {
                  name: p.brideFull,
                  parents: p.brideParents,
                  photo: p.bridePhoto,
                  role: "Mempelai wanita",
                },
                {
                  name: p.groomFull,
                  parents: p.groomParents,
                  photo: p.groomPhoto,
                  role: "Mempelai pria",
                },
              ].map((c) => (
                <motion.article key={c.role} {...reveal}>
                  <div className="tc-person-photo">
                    <img src={safe(c.photo)} alt={c.name} loading="lazy" />
                  </div>
                  <span className="tc-overline">{c.role}</span>
                  <h3>{c.name}</h3>
                  <p>{c.parents}</p>
                </motion.article>
              ))}
            </div>
          </section>
          <section id="acara" data-tc-section className="tc-events tc-section">
            <Floral />
            <div className="tc-heading">
              <span className="tc-overline">DAN KAMU, BAGIAN DARI HARI INI</span>
              <h2>
                Mari menjadi <em>saksi.</em>
              </h2>
              <p>{p.dateLong}</p>
            </div>
            <div className="tc-event-grid">
              {[p.akad, p.resepsi].map((e, i) => (
                <motion.article {...reveal} key={i}>
                  <span className="tc-overline">{i ? "02 / PERAYAAN" : "01 / JANJI SUCI"}</span>
                  <h3>{i ? "Resepsi" : "Akad nikah"}</h3>
                  <Divider />
                  <p>{e.date}</p>
                  <strong>{e.time}</strong>
                  <h4>{e.venue}</h4>
                  <p>{e.address}</p>
                  <TamanCeritaMap event={e} label={i ? "resepsi" : "akad nikah"} />
                </motion.article>
              ))}
            </div>
            {safe(p.calendarUrl) && (
              <a
                className="tc-button tc-calendar"
                href={safe(p.calendarUrl)}
                target="_blank"
                rel="noopener noreferrer"
              >
                <CalendarDays size={16} />
                Simpan tanggal
              </a>
            )}
          </section>
          <section id="galeri" data-tc-section className="tc-gallery tc-section">
            <Floral />
            <div className="tc-heading">
              <span className="tc-overline">BEBERAPA HAL TAK BUTUH BANYAK KATA</span>
              <h2>
                Disimpan dalam <em>ingatan.</em>
              </h2>
              <p>{p.galleryQuote}</p>
            </div>
            <div className="tc-gallery-grid">
              {gallery.map((src, i) => (
                <motion.button
                  {...reveal}
                  key={i}
                  aria-label={`Buka foto ${i + 1}`}
                  onClick={() => openPhoto(i)}
                >
                  <img src={src} alt={`Kenangan ${i + 1}`} loading="lazy" />
                  <span>
                    {String(i + 1).padStart(2, "0")} / lihat kenangan <ArrowRight size={16} />
                  </span>
                </motion.button>
              ))}
            </div>
          </section>
          {showWishes && (
            <section id="ucapan" data-tc-section className="tc-wishes tc-section">
              <Floral />
              <div className="tc-heading">
                <span className="tc-overline">TINGGALKAN SEPOTONG DOA</span>
                <h2>
                  Halaman dari <em>kamu.</em>
                </h2>
                <p>Doa baikmu akan menjadi bagian dari cerita kami.</p>
              </div>
              {live ? (
                actions ? (
                  <div className="tc-live-actions">{actions.content}</div>
                ) : (
                  <p className="tc-form-status">Formulir kehadiran dan ucapan belum tersedia.</p>
                )
              ) : (
                <TamanCeritaGuestPreview wishes={p.wishes} />
              )}
            </section>
          )}
          {(p.accounts.length > 0 || p.giftAddress) && (
            <section className="tc-gifts tc-section">
              <Floral />
              <div className="tc-heading">
                <span className="tc-overline">TANDA KASIH</span>
                <h2>
                  Dengan sepenuh <em>hati.</em>
                </h2>
                <p>Doa dan kehadiranmu sudah lebih dari cukup.</p>
              </div>
              <div className="tc-account-grid">
                {p.accounts.map((a, i) => (
                  <article key={i}>
                    <span>{a.bank}</span>
                    <strong>{a.number}</strong>
                    <p>a.n. {a.name}</p>
                    <button onClick={() => copy(a.number)} className="tc-text-link">
                      <Copy size={15} />
                      Salin nomor
                    </button>
                  </article>
                ))}
              </div>
              {p.giftAddress && (
                <p className="tc-gift-address">
                  {p.giftName}
                  <br />
                  {p.giftAddress}
                </p>
              )}
            </section>
          )}
          <footer className="tc-closing tc-section">
            <Floral />
            <span className="tc-overline">INI BUKAN HALAMAN TERAKHIR</span>
            <h2>
              Cerita terbaik,
              <br />
              <em>masih di depan.</em>
            </h2>
            <p>{p.closingText}</p>
            <Divider />
            <span className="tc-signature">
              {p.bride} & {p.groom}
            </span>
            <small>{p.dateLong}</small>
            <span className="tc-credit">{displayTemplateBrand(p.brand)}</span>
          </footer>
        </div>
      )}
      {open && (
        <nav className="tc-nav" aria-label="Navigasi Taman Cerita">
          {nav
            .filter((n) => n.id !== "ucapan" || showWishes)
            .map(({ id, label, Icon }) => (
              <button
                key={id}
                aria-label={label}
                aria-current={active === id ? "location" : undefined}
                onClick={() => jump(id)}
              >
                <Icon size={17} />
                <span>{label}</span>
              </button>
            ))}
        </nav>
      )}
      {open && safe(p.musicSrc) && (
        <button
          className="tc-music"
          aria-label={playing ? "Jeda musik" : "Putar musik"}
          aria-pressed={playing}
          onClick={toggleMusic}
        >
          {playing ? <Pause size={17} /> : <Music2 size={17} />}
        </button>
      )}
      <dialog
        ref={dialog}
        className="tc-lightbox"
        aria-label="Galeri Taman Cerita"
        onCancel={() => opener.current?.focus()}
        onKeyDown={(e) => {
          if (e.key === "ArrowRight") setPhoto((i) => (i + 1) % gallery.length);
          if (e.key === "ArrowLeft") setPhoto((i) => (i - 1 + gallery.length) % gallery.length);
        }}
      >
        <button className="tc-lb-close" aria-label="Tutup galeri" onClick={closePhoto}>
          <X />
        </button>
        {gallery.length > 0 && (
          <img src={gallery[photo]} alt={`Foto ${photo + 1} dari ${gallery.length}`} />
        )}
        <div className="tc-lb-controls">
          <button
            aria-label="Foto sebelumnya"
            onClick={() => setPhoto((i) => (i - 1 + gallery.length) % gallery.length)}
          >
            <ArrowLeft size={19} />
          </button>
          <span>
            {photo + 1} / {gallery.length}
          </span>
          <button
            aria-label="Foto berikutnya"
            onClick={() => setPhoto((i) => (i + 1) % gallery.length)}
          >
            <ArrowRight size={19} />
          </button>
        </div>
      </dialog>
      {notice && (
        <div className="tc-toast" role="status">
          {notice}
        </div>
      )}
    </div>
  );
}
