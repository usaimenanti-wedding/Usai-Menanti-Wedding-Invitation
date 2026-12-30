import { displayTemplateBrand } from "@/lib/kb/catalogMetadata";
import { useContext, useEffect, useRef, useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import {
  ArrowDown,
  ArrowUpRight,
  CalendarDays,
  Copy,
  Heart,
  Images,
  MapPin,
  MessageCircle,
  Music2,
  Pause,
  Users,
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
import "./AnindraRaditya.css";

const media = "/template-media/anindra-raditya/";
/** Retained export name so existing invitations and editor imports remain compatible. */
export const defaultUltraMewahNames: AyuDimasProps = {
  bride: "Anindra",
  groom: "Raditya",
  brideFull: "Anindra Kirana, S.Ars.",
  groomFull: "Raditya Pramana, M.T.",
  brideParents: "Putri kedua Bapak Dr. H. Suryo Kusumo\ndan Ibu Hj. Endang Rahayu",
  groomParents: "Putra pertama Bapak H. Bambang Pramana\ndan Ibu Hj. Ratna Juwita",
  coverImage: media + "couple-v1.jpg",
  heroBgImage: media + "couple-v1.jpg",
  sideImage: media + "mobile-v1.jpg",
  quoteImage: media + "quiet-v1.jpg",
  bridePhoto: media + "bride-candid-v2.jpg",
  groomPhoto: media + "groom-cool-v3.jpg",
  dateLong: "28 Mei 2028",
  targetDate: "2028-05-28T08:00:00+07:00",
  quote: "Ada banyak hal yang ingin kami lihat. Semuanya, bersama.",
  ayat: "Dan di antara tanda-tanda kekuasaan-Nya ialah Dia menciptakan untukmu pasangan hidup dari jenismu sendiri supaya kamu mendapat ketenangan hati dan dijadikan-Nya kasih sayang di antara kamu.",
  ayatRef: "QS. Ar-Rum: 21",
  calendarUrl:
    "https://www.google.com/calendar/render?action=TEMPLATE&text=Pernikahan+Anindra+%26+Raditya&dates=20280528T010000Z/20280528T143000Z",
  stories: [
    {
      chapter: "2021 / PERTEMUAN",
      title: "Percakapan yang berlanjut.",
      text: "Kami bertemu di sebuah pameran arsitektur di Jakarta. Berawal dari membicarakan ruang dan cahaya, percakapan itu berlanjut menjadi banyak sore yang ingin kami habiskan bersama.",
    },
    {
      chapter: "2023 / BERSAMA",
      title: "Mengenal, tanpa terburu-buru.",
      text: "Kami belajar bahwa kedekatan tumbuh dari hal-hal sederhana: mendengar cerita setelah bekerja, memberi ruang untuk mimpi, dan hadir saat dibutuhkan.",
    },
    {
      chapter: "2027 / LAMARAN",
      title: "Satu keputusan, dua keluarga.",
      text: "Di hadapan keluarga, kami menyampaikan keinginan untuk melanjutkan perjalanan bersama. Restu mereka menjadi awal dari persiapan hari bahagia ini.",
    },
  ],
  akad: {
    date: "Minggu, 28 Mei 2028",
    time: "08.00–10.00 WIB",
    venue: "Lokasi akad",
    address: "Jakarta Selatan · Alamat lengkap diatur oleh mempelai",
    mapsUrl: "",
  },
  resepsi: {
    date: "Minggu, 28 Mei 2028",
    time: "19.00–21.30 WIB",
    venue: "Lokasi resepsi",
    address: "Jakarta Selatan · Alamat lengkap diatur oleh mempelai",
    mapsUrl: "",
  },
  gallery: [
    media + "couple-v1.jpg",
    media + "bride-candid-v2.jpg",
    media + "quiet-v1.jpg",
    media + "groom-cool-v3.jpg",
    media + "mobile-v1.jpg",
  ],
  galleryQuote: "Sebagian momen cukup sederhana untuk menjadi istimewa.",
  wishes: [
    {
      name: "Nadia & Arman",
      time: "Contoh",
      text: "Semoga selalu punya waktu untuk saling mendengar dan rumah yang dipenuhi tawa. Bahagia selalu!",
    },
    {
      name: "Keluarga Wibisana",
      time: "Contoh",
      text: "Selamat menempuh hidup baru. Semoga keluarga kalian dilimpahi kasih, ketenteraman, dan keberkahan.",
    },
    {
      name: "Sahabat Studio",
      time: "Contoh",
      text: "Dari obrolan soal ruang sampai membangun rumah bersama. Ikut senang melihat perjalanan kalian.",
    },
  ],
  accounts: [],
  giftAddress: "",
  giftName: "",
  musicSrc: media + "thank-god-i-found-you.mp3",
  musicTitle: "",
  brand: "Usai Menanti",
};
const nav = [
  { id: "home", label: "Awal", Icon: Heart },
  { id: "couple", label: "Mempelai", Icon: Users },
  { id: "event", label: "Acara", Icon: CalendarDays },
  { id: "gallery", label: "Galeri", Icon: Images },
  { id: "rsvp", label: "Ucapan", Icon: MessageCircle },
];
function safe(value?: string) {
  return value && (/^https?:\/\//i.test(value) || /^\/(?!\/)/.test(value)) ? value : undefined;
}
export default function PremiumInvitation({
  editing = false,
  data = {},
}: {
  editing?: boolean;
  data?: Partial<AyuDimasProps>;
}) {
  const p = {
    ...defaultUltraMewahNames,
    ...data,
    akad: { ...defaultUltraMewahNames.akad, ...data.akad },
    resepsi: { ...defaultUltraMewahNames.resepsi, ...data.resepsi },
  };
  const view = usePreviewView(),
    setView = usePreviewViewChange(),
    live = usePublicActions() && !editing,
    actions = useContext(PublicGuestActionsContext),
    reduce = useReducedMotion();
  const [opening, setOpening] = useState(false);
  const openingTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const volumeFrame = useRef(0);
  const stopScroll = useRef<(() => void) | null>(null);
  useEffect(
    () => () => {
      if (openingTimer.current) clearTimeout(openingTimer.current);
      cancelAnimationFrame(volumeFrame.current);
    },
    [],
  );
  const [opened, setOpened] = useState(false),
    [active, setActive] = useState("home"),
    [photo, setPhoto] = useState(0),
    [playing, setPlaying] = useState(false),
    [notice, setNotice] = useState("");
  const root = useRef<HTMLDivElement>(null),
    dialog = useRef<HTMLDialogElement>(null),
    audio = useRef<HTMLAudioElement>(null);
  const open = view ? view === "content" : editing || opened,
    gallery = p.gallery.filter(Boolean),
    hero = p.heroBgImage || p.coverImage;
  const [days, setDays] = useState<number | null>(null);
  useEffect(() => {
    const tick = () =>
      setDays(
        Number.isFinite(Date.parse(p.targetDate))
          ? Math.max(0, Math.ceil((Date.parse(p.targetDate) - Date.now()) / 86400000))
          : null,
      );
    tick();
    const timer = setInterval(tick, 60000);
    return () => clearInterval(timer);
  }, [p.targetDate]);
  useEffect(() => {
    if (document.getElementById("ar-fonts")) return;
    const link = document.createElement("link");
    link.id = "ar-fonts";
    link.rel = "stylesheet";
    link.href =
      "https://fonts.googleapis.com/css2?family=Baskervville:ital@0;1&family=DM+Sans:wght@400;500;600&family=Pinyon+Script&display=swap";
    document.head.appendChild(link);
  }, []);
  useEffect(() => {
    const el = root.current;
    if (!el || !open) return;
    const io = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) if (entry.isIntersecting) setActive(entry.target.id);
      },
      { root: el, rootMargin: "-20% 0px -50% 0px" },
    );
    el.querySelectorAll("[data-ar]").forEach((s) => io.observe(s));
    return () => io.disconnect();
  }, [open]);
  useEffect(() => {
    const el = root.current;
    if (!el || !open || reduce || editing) return;
    const layers = Array.from(el.querySelectorAll<HTMLElement>(".ar-home-photo, .ar-moment-photo"));
    let frame = 0;
    const paint = () => {
      frame = 0;
      const bounds = el.getBoundingClientRect();
      for (const layer of layers) {
        const section = layer.parentElement!;
        const rect = section.getBoundingClientRect();
        if (rect.bottom < bounds.top || rect.top > bounds.bottom) continue;
        const distance = bounds.top - rect.top;
        layer.style.transform = `translate3d(0,${Math.max(-55, Math.min(55, distance * 0.1))}px,0) scale(1.10)`;
      }
    };
    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(paint);
    };
    paint();
    el.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    return () => {
      cancelAnimationFrame(frame);
      el.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
      layers.forEach((layer) => {
        layer.style.transform = "";
      });
    };
  }, [open, reduce, editing]);
  useEffect(() => {
    const el = root.current;
    if (!el || !open || editing || reduce) return;
    let frame = 0,
      destination = el.scrollTop,
      previous = 0;
    const stop = () => {
      cancelAnimationFrame(frame);
      frame = 0;
      destination = el.scrollTop;
      previous = 0;
    };
    stopScroll.current = stop;
    const tick = (now: number) => {
      const dt = previous ? Math.min(64, now - previous) : 16;
      previous = now;
      destination = Math.max(0, Math.min(el.scrollHeight - el.clientHeight, destination));
      const gap = destination - el.scrollTop;
      if (Math.abs(gap) < 0.8) {
        el.scrollTop = destination;
        frame = 0;
        previous = 0;
        return;
      }
      el.scrollTop += gap * (1 - Math.exp(-dt / 105));
      frame = requestAnimationFrame(tick);
    };
    const wheel = (event: WheelEvent) => {
      if (event.ctrlKey || Math.abs(event.deltaX) > Math.abs(event.deltaY) || dialog.current?.open)
        return;
      let node = event.target instanceof HTMLElement ? event.target : null;
      if (node?.closest("input,textarea,select,[contenteditable=true]")) return;
      while (node && node !== el) {
        if (
          node.scrollHeight > node.clientHeight + 1 &&
          /auto|scroll/.test(getComputedStyle(node).overflowY)
        )
          return;
        node = node.parentElement;
      }
      if (!event.cancelable) return;
      event.preventDefault();
      if (!frame) destination = el.scrollTop;
      const unit = event.deltaMode === 1 ? 18 : event.deltaMode === 2 ? el.clientHeight : 1;
      destination = Math.max(
        0,
        Math.min(el.scrollHeight - el.clientHeight, destination + event.deltaY * unit),
      );
      if (!frame) frame = requestAnimationFrame(tick);
    };
    const behavior = el.style.scrollBehavior;
    el.style.scrollBehavior = "auto";
    el.addEventListener("wheel", wheel, { passive: false });
    el.addEventListener("touchstart", stop, { passive: true });
    el.addEventListener("pointerdown", stop, { passive: true });
    el.addEventListener("keydown", stop);
    return () => {
      stop();
      stopScroll.current = null;
      el.style.scrollBehavior = behavior;
      el.removeEventListener("wheel", wheel);
      el.removeEventListener("touchstart", stop);
      el.removeEventListener("pointerdown", stop);
      el.removeEventListener("keydown", stop);
    };
  }, [open, editing, reduce]);
  const reveal = {
    initial: editing || reduce ? (false as const) : { opacity: 0, y: 22 },
    whileInView: { opacity: 1, y: 0 },
    viewport: { root, once: true, amount: 0.12 },
    transition: { duration: 1, ease: [0.22, 1, 0.36, 1] as const },
  };
  const go = (id: string) => {
    stopScroll.current?.();
    root.current
      ?.querySelector<HTMLElement>(`#${id}`)
      ?.scrollIntoView({ behavior: reduce ? "instant" : "smooth", block: "start" });
  };
  const play = async () => {
    try {
      const track = audio.current;
      if (!track) return;
      cancelAnimationFrame(volumeFrame.current);
      track.volume = 0;
      await track.play();
      setNotice("");
      const start = performance.now();
      const fade = (now: number) => {
        if (track.paused) return;
        const progress = Math.max(0, Math.min(1, (now - start) / 1800));
        track.volume = 0.65 * progress;
        if (progress < 1) volumeFrame.current = requestAnimationFrame(fade);
      };
      volumeFrame.current = requestAnimationFrame(fade);
    } catch {
      setNotice("Ketuk musik untuk memutar lagu.");
    }
  };
  const begin = () => {
    if (opening) return;
    if (p.musicSrc && !editing) void play();
    const enter = () => {
      setOpened(true);
      setView?.("content");
      setOpening(false);
    };
    if (reduce || editing) {
      enter();
      return;
    }
    setOpening(true);
    openingTimer.current = setTimeout(enter, 620);
  };
  const copy = async (value: string) => {
    try {
      await navigator.clipboard.writeText(value);
      setNotice("Nomor berhasil disalin.");
    } catch {
      setNotice("Silakan salin nomor yang tertera.");
    }
  };
  const picture = (className: string, eager = false, image = hero) => (
    <picture className={className}>
      {p.sideImage && <source media="(max-width:760px)" srcSet={p.sideImage} />}
      <img
        src={image}
        alt={`${p.bride} dan ${p.groom}`}
        loading={eager ? "eager" : "lazy"}
        fetchPriority={eager ? "high" : "auto"}
      />
    </picture>
  );
  return (
    <div ref={root} className={`ar ${editing ? "ar-editing" : ""} ${opening ? "ar-opening" : ""}`}>
      {p.musicSrc && !editing && (
        <audio
          ref={audio}
          src={safe(p.musicSrc)}
          preload="none"
          loop
          onPlay={() => setPlaying(true)}
          onPause={() => setPlaying(false)}
          onError={() => {
            setPlaying(false);
            setNotice("Musik belum dapat dimuat. Ketuk tombol musik untuk mencoba lagi.");
          }}
        />
      )}
      {!open ? (
        <section className="ar-cover">
          {picture("ar-cover-photo", true, p.coverImage || hero)}
          <div className="ar-cover-panel">
            <div className="ar-cover-top">
              <span className="ar-label">A WEDDING INVITATION</span>
              <span className="ar-label">{p.dateLong}</span>
            </div>
            <div className="ar-cover-names">
              <span className="ar-label">DENGAN PENUH RASA SYUKUR</span>
              <h1>
                {p.bride}
                <span className="ar-script">&amp;</span>
                {p.groom}
              </h1>
              <p>
                Untuk sebuah perjalanan
                <br />
                yang ingin kami jalani berdua.
              </p>
            </div>
            <div className="ar-recipient">
              <span className="ar-label">KEPADA YTH.</span>
              <GuestName label="" placeholder={p.guestName || "Tamu Undangan"} />
              <button className="ar-solid" onClick={begin} disabled={opening} aria-busy={opening}>
                Buka undangan <ArrowUpRight size={18} />
              </button>
            </div>
            <span className="ar-cover-foot ar-label">
              WITH LOVE, {p.bride[0]} &amp; {p.groom[0]}
            </span>
          </div>
        </section>
      ) : (
        <>
          <motion.section
            id="home"
            data-ar
            className="ar-home"
            initial={reduce || editing ? false : { opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.85 }}
          >
            {picture("ar-home-photo", true)}
            <div className="ar-home-shade" />
            <div className="ar-home-top">
              <span>
                {p.bride[0]} <i>/</i> {p.groom[0]}
              </span>
              <span className="ar-label">THE WEDDING / {p.dateLong}</span>
            </div>
            <motion.div {...reveal} className="ar-home-copy">
              <span className="ar-label">A DAY TO REMEMBER</span>
              <h1>
                {p.bride} <span>&amp;</span>
                <br />
                {p.groom}
              </h1>
              <div>
                <p>{p.dateLong}</p>
                <button aria-label="Jelajahi undangan" onClick={() => go("intro")}>
                  <ArrowDown size={20} />
                </button>
              </div>
            </motion.div>
          </motion.section>
          <section id="intro" className="ar-intro ar-section">
            <motion.div {...reveal}>
              <span className="ar-label">DUA ORANG / SATU PERJALANAN</span>
              <h2>{p.quote}</h2>
            </motion.div>
            <motion.div {...reveal} className="ar-intro-note">
              <span className="ar-small-mark">&amp;</span>
              <p>{p.ayat}</p>
              <small>{p.ayatRef}</small>
            </motion.div>
          </section>
          <section id="couple" data-ar className="ar-section ar-couple">
            <header className="ar-heading">
              <span className="ar-label">THE TWO OF US / 01</span>
              <h2>
                Mengenal
                <br />
                <i>kedua mempelai.</i>
              </h2>
            </header>
            <div className="ar-people">
              {[
                {
                  name: p.brideFull,
                  parents: p.brideParents,
                  src: p.bridePhoto,
                  label: "THE BRIDE",
                },
                {
                  name: p.groomFull,
                  parents: p.groomParents,
                  src: p.groomPhoto,
                  label: "THE GROOM",
                },
              ].map((person, i) => (
                <motion.figure {...reveal} key={person.label}>
                  <div className="ar-portrait">
                    <img src={person.src} alt={person.name} loading="lazy" />
                  </div>
                  <figcaption>
                    <span className="ar-label">
                      0{i + 1} / {person.label}
                    </span>
                    <h3>{person.name}</h3>
                    <p>{person.parents}</p>
                  </figcaption>
                </motion.figure>
              ))}
            </div>
          </section>
          <section className="ar-moment">
            <picture className="ar-moment-photo">
              <img src={p.quoteImage || hero} loading="lazy" alt="Momen tenang berdua" />
            </picture>
            <motion.div {...reveal}>
              <span className="ar-label">OUR KIND OF FOREVER</span>
              <p>
                Di antara banyak rencana,
                <br />
                <i>kamu yang paling ingin kujaga.</i>
              </p>
            </motion.div>
          </section>
          <section id="event" data-ar className="ar-section ar-events">
            <motion.header {...reveal}>
              <span className="ar-label">YOU ARE INVITED / 02</span>
              <h2>
                Waktu
                <br />
                <i>untuk merayakan.</i>
              </h2>
              <p>{p.dateLong}</p>
              {days !== null && (
                <small>
                  {days > 0 ? `${days} hari menuju hari bahagia.` : "Hari bahagia telah tiba."}
                </small>
              )}
              {safe(p.calendarUrl) && (
                <a className="ar-link" href={safe(p.calendarUrl)} target="_blank" rel="noreferrer">
                  Simpan tanggal <ArrowUpRight size={16} />
                </a>
              )}
            </motion.header>
            <div className="ar-event-list">
              {[p.akad, p.resepsi].map((event, i) => (
                <motion.article {...reveal} key={i}>
                  <span className="ar-label">
                    0{i + 1} / {i ? "THE CELEBRATION" : "THE PROMISE"}
                  </span>
                  <h3>{i ? "Resepsi" : "Akad Nikah"}</h3>
                  <p>
                    {event.date}
                    <br />
                    {event.time}
                  </p>
                  <h4>{event.venue}</h4>
                  <p>{event.address}</p>
                  {safe(event.mapsUrl) && (
                    <a
                      className="ar-link"
                      href={safe(event.mapsUrl)}
                      target="_blank"
                      rel="noreferrer"
                    >
                      <MapPin size={15} />
                      Lihat lokasi <ArrowUpRight size={15} />
                    </a>
                  )}
                </motion.article>
              ))}
            </div>
          </section>
          <section id="story" className="ar-section ar-story">
            <div className="ar-story-photo">
              <img src={p.quoteImage || hero} alt="Kenangan bersama" loading="lazy" />
              <span className="ar-label">A FEW CHAPTERS OF US</span>
            </div>
            <div className="ar-story-copy">
              <header className="ar-heading">
                <span className="ar-label">OUR STORY / 03</span>
                <h2>
                  Begini,
                  <br />
                  <i>cerita bermula.</i>
                </h2>
              </header>
              {p.stories.map((story, i) => (
                <motion.article {...reveal} key={i}>
                  <span className="ar-label">{story.chapter}</span>
                  <h3>{story.title}</h3>
                  <p>
                    {story.text.replace(/Anindra|Raditya/g, (n) =>
                      n === "Anindra" ? p.bride : p.groom,
                    )}
                  </p>
                </motion.article>
              ))}
            </div>
          </section>
          <section id="gallery" data-ar className="ar-section ar-gallery">
            <motion.header {...reveal} className="ar-heading ar-gallery-heading">
              <div>
                <span className="ar-label">THE ALBUM / 04</span>
                <h2>
                  Sedikit momen.
                  <br />
                  <i>Banyak kenangan.</i>
                </h2>
              </div>
              <p>{p.galleryQuote}</p>
            </motion.header>
            <div className={`ar-collage ${gallery.length === 6 ? "ar-collage-six" : ""}`}>
              {gallery.map((src, i) => (
                <motion.button
                  {...reveal}
                  key={i}
                  aria-label={`Buka foto ${i + 1}`}
                  onClick={() => {
                    setPhoto(i);
                    dialog.current?.showModal();
                  }}
                >
                  <img src={src} loading="lazy" alt={`Foto ${p.bride} dan ${p.groom}, ${i + 1}`} />
                  <span className="ar-label">
                    FIG. {String(i + 1).padStart(2, "0")}
                    <ArrowUpRight size={16} />
                  </span>
                </motion.button>
              ))}
            </div>
          </section>
          {(!actions || actions.rsvpEnabled || actions.wishesEnabled) && (
            <section id="rsvp" data-ar className="ar-section ar-wishes">
              <motion.header {...reveal} className="ar-heading">
                <span className="ar-label">A NOTE FROM YOU / 05</span>
                <h2>
                  Kehadiran dan doa,
                  <br />
                  <i>berarti bagi kami.</i>
                </h2>
              </motion.header>
              {live && actions ? (
                actions.content
              ) : (
                <>
                  <p className="ar-preview-note">
                    Konfirmasi kehadiran dan pengiriman ucapan tersedia pada undangan yang
                    diterbitkan.
                  </p>
                  <ul className="ar-wish-list">
                    {p.wishes.map((wish, i) => (
                      <li key={i}>
                        <span className="ar-label">{wish.name} / CONTOH</span>
                        <p>{wish.text}</p>
                      </li>
                    ))}
                  </ul>
                </>
              )}
            </section>
          )}
          {(p.accounts.length > 0 || p.giftAddress) && (
            <section className="ar-section ar-gifts">
              <header className="ar-heading">
                <span className="ar-label">A LITTLE KINDNESS</span>
                <h2>Tanda kasih.</h2>
                <p>Doa dan kehadiran Anda adalah hadiah terindah bagi kami.</p>
              </header>
              <div className="ar-account-list">
                {p.accounts.map((a, i) => (
                  <article key={i}>
                    <span className="ar-label">{a.bank}</span>
                    <h3>{a.number}</h3>
                    <p>{a.name}</p>
                    <button className="ar-link" onClick={() => void copy(a.number)}>
                      <Copy size={15} />
                      Salin nomor
                    </button>
                  </article>
                ))}
              </div>
              {p.giftAddress && (
                <p>
                  {p.giftName}
                  <br />
                  {p.giftAddress}
                </p>
              )}
            </section>
          )}
          <footer className="ar-end">
            <span className="ar-label">UNTIL WE CELEBRATE TOGETHER</span>
            <h2>
              {p.bride}
              <span className="ar-script">&amp;</span>
              {p.groom}
            </h2>
            <p>
              Terima kasih telah menjadi bagian
              <br />
              dari hari yang begitu berarti bagi kami.
            </p>
            <small>{displayTemplateBrand(p.brand)}</small>
          </footer>
          <nav className="ar-nav" aria-label="Navigasi undangan">
            {nav
              .filter(
                (n) => n.id !== "rsvp" || !actions || actions.rsvpEnabled || actions.wishesEnabled,
              )
              .map(({ id, label, Icon }) => (
                <button
                  key={id}
                  onClick={() => go(id)}
                  aria-current={active === id ? "location" : undefined}
                >
                  <Icon size={17} />
                  <span>{label}</span>
                </button>
              ))}
          </nav>
        </>
      )}
      {open && p.musicSrc && !editing && (
        <button
          className="ar-music"
          aria-label={playing ? "Jeda musik" : "Putar musik"}
          onClick={() => (playing ? audio.current?.pause() : void play())}
        >
          {playing ? <Pause size={18} /> : <Music2 size={18} />}
        </button>
      )}
      {notice && (
        <p className="ar-notice" role="status" onClick={() => setNotice("")}>
          {notice}
        </p>
      )}
      <dialog
        ref={dialog}
        className="ar-lightbox"
        aria-label="Galeri foto mempelai"
        onClick={(e) => {
          if (e.target === e.currentTarget) dialog.current?.close();
        }}
        onKeyDown={(e) => {
          if (e.key === "ArrowRight") setPhoto((x) => (x + 1) % gallery.length);
          if (e.key === "ArrowLeft") setPhoto((x) => (x + gallery.length - 1) % gallery.length);
        }}
      >
        <button
          aria-label="Tutup galeri"
          className="ar-close"
          onClick={() => dialog.current?.close()}
        >
          <X />
        </button>
        {gallery[photo] && <img src={gallery[photo]} alt={`Foto ${photo + 1}`} />}
        <div>
          <button onClick={() => setPhoto((x) => (x + gallery.length - 1) % gallery.length)}>
            Sebelumnya
          </button>
          <span>
            {photo + 1} / {gallery.length}
          </span>
          <button onClick={() => setPhoto((x) => (x + 1) % gallery.length)}>Berikutnya</button>
        </div>
      </dialog>
    </div>
  );
}
