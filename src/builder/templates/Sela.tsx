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
import { useBotanicalScroll } from "./BotanicalScroll";
import "./Sela.css";
const media = "/template-media/sela/";
export const defaultSelaProps: AyuDimasProps = {
  groom: "Seno",
  bride: "Kalina",
  groomFull: "Seno Prabaswara",
  brideFull: "Kalina Saraswati",
  groomParents: "Putra Bapak Baskara Prabaswara\ndan Ibu Mira Pramesthi",
  brideParents: "Putri Bapak Danendra Wijaya\ndan Ibu Ratih Saraswati",
  coverImage: media + "couple-v1.jpg",
  heroBgImage: media + "couple-v1.jpg",
  sideImage: media + "mobile-v1.jpg",
  quoteImage: media + "quiet-v1.jpg",
  bridePhoto: media + "bride-v1.jpg",
  groomPhoto: media + "groom-v1.jpg",
  dateLong: "18 Juli 2027",
  targetDate: "2027-07-18T08:00:00+07:00",
  calendarUrl:
    "https://www.google.com/calendar/render?action=TEMPLATE&text=Pernikahan+Seno+%26+Kalina&dates=20270718T010000Z/20270718T070000Z",
  quote: "Di antara riuh dunia, aku memilih tenang bersamamu.",
  ayat: "Ada pertemuan yang tidak mengubah dunia, tetapi mengubah cara kita melihatnya.",
  ayatRef: "Sepotong catatan tentang kita",
  stories: [
    {
      chapter: "01 / PERTEMUAN",
      title: "Sebuah sore, sebuah awal.",
      text: "Kita berkenalan lewat percakapan yang tidak ingin segera diakhiri. Tentang lagu, kota yang ingin dikunjungi, dan hal-hal kecil yang ternyata kita sukai bersama.",
    },
    {
      chapter: "02 / PERJALANAN",
      title: "Pelan-pelan menjadi rumah.",
      text: "Dari banyak hari biasa, tumbuh keinginan untuk terus bersama. Kita belajar mendengar, memberi ruang, dan kembali saling menemukan setelah hari yang panjang.",
    },
    {
      chapter: "03 / SELAMANYA",
      title: "Dan kita memilih tinggal.",
      text: "Dengan restu keluarga, kami memilih melanjutkan cerita ini. Bukan karena semua hari akan mudah, tetapi karena kami ingin menjalaninya berdua.",
    },
  ],
  akad: {
    date: "Minggu, 18 Juli 2027",
    time: "08.00–10.00 WIB",
    venue: "Lokasi akad",
    address: "Bandung, Jawa Barat · Alamat lengkap menyusul",
    mapsUrl: "",
  },
  resepsi: {
    date: "Minggu, 18 Juli 2027",
    time: "11.00–14.00 WIB",
    venue: "Lokasi resepsi",
    address: "Bandung, Jawa Barat · Alamat lengkap menyusul",
    mapsUrl: "",
  },
  gallery: [
    media + "couple-v1.jpg",
    media + "bride-v1.jpg",
    media + "quiet-v1.jpg",
    media + "groom-v1.jpg",
  ],
  galleryQuote: "Yang singkat di mata, tinggal lama di ingatan.",
  wishes: [
    {
      name: "Dara & Kevin",
      time: "Contoh",
      text: "Semoga selalu menemukan alasan untuk tertawa bersama, bahkan di hari paling biasa.",
    },
    {
      name: "Keluarga Adiwangsa",
      time: "Contoh",
      text: "Selamat menempuh hidup baru. Semoga rumah kalian dipenuhi kasih dan ketenteraman.",
    },
    {
      name: "Tania",
      time: "Contoh",
      text: "Bahagia selalu, Seno dan Kalina. Senang bisa menjadi bagian kecil dari cerita kalian.",
    },
  ],
  accounts: [],
  giftAddress: "",
  giftName: "",
  musicSrc: media + "nothings-gonna-change-my-love-for-you.mp3",
  musicTitle: "Nothing's Gonna Change My Love For You — Music Travel Love ft. Bugoy Drilon",
  brand: "Usai Menanti",
};
const links = [
  { id: "awal", label: "Awal", Icon: Heart },
  { id: "mempelai", label: "Kita", Icon: Users },
  { id: "acara", label: "Acara", Icon: CalendarDays },
  { id: "galeri", label: "Album", Icon: Images },
  { id: "ucapan", label: "Ucapan", Icon: MessageCircle },
];
const safe = (url?: string) =>
  url && (/^https?:\/\//i.test(url) || /^\/(?!\/)/.test(url)) ? url : undefined;
export function Sela({
  data = {},
  editing = false,
}: {
  data?: Partial<AyuDimasProps>;
  editing?: boolean;
}) {
  const p = {
    ...defaultSelaProps,
    ...data,
    akad: { ...defaultSelaProps.akad, ...data.akad },
    resepsi: { ...defaultSelaProps.resepsi, ...data.resepsi },
  };
  const view = usePreviewView(),
    setView = usePreviewViewChange(),
    publicActions = usePublicActions() && !editing,
    actions = useContext(PublicGuestActionsContext),
    reduce = useReducedMotion();
  const [opened, setOpened] = useState(false),
    [active, setActive] = useState("awal"),
    [photo, setPhoto] = useState(0),
    [playing, setPlaying] = useState(false),
    [notice, setNotice] = useState("");
  const root = useRef<HTMLDivElement>(null),
    dialog = useRef<HTMLDialogElement>(null),
    audio = useRef<HTMLAudioElement>(null);
  const open = view ? view === "content" : editing || opened,
    gallery = p.gallery.filter(Boolean),
    hero = p.heroBgImage || p.coverImage;
  const go = useBotanicalScroll(root, true, open);
  useEffect(() => {
    if (document.getElementById("sela-fonts")) return;
    const l = document.createElement("link");
    l.id = "sela-fonts";
    l.rel = "stylesheet";
    l.href =
      "https://fonts.googleapis.com/css2?family=Manrope:wght@400;500;600&family=Italiana&display=swap";
    document.head.appendChild(l);
  }, []);
  useEffect(() => {
    const el = root.current;
    if (!el || !open) return;
    let frame = 0;
    const update = () => {
      if (frame) return;
      frame = requestAnimationFrame(() => {
        el.querySelectorAll<HTMLElement>(".sela-scene").forEach((section) => {
          const y = section.getBoundingClientRect().top - el.getBoundingClientRect().top;
          section.style.setProperty(
            "--drift",
            reduce ? "0px" : Math.max(-70, Math.min(70, -y * 0.09)) + "px",
          );
        });
        frame = 0;
      });
    };
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) if (e.isIntersecting) setActive(e.target.id);
      },
      { root: el, rootMargin: "-20% 0px -55% 0px" },
    );
    el.querySelectorAll("[data-sela]").forEach((s) => io.observe(s));
    el.addEventListener("scroll", update, { passive: true });
    update();
    return () => {
      io.disconnect();
      el.removeEventListener("scroll", update);
      cancelAnimationFrame(frame);
    };
  }, [open, reduce]);
  const reveal = {
    initial: editing || reduce ? (false as const) : { opacity: 0, y: 28 },
    whileInView: { opacity: 1, y: 0 },
    viewport: { root, once: true, amount: 0.15 },
    transition: { duration: 0.9 },
  };
  const bg = (src?: string, mobile?: string) => (
    <div className="sela-background" aria-hidden="true">
      <picture>
        {mobile && <source media="(max-width:760px)" srcSet={mobile} />}
        <img src={src || hero} alt="" loading="lazy" />
      </picture>
      <span />
    </div>
  );
  const copy = async (text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setNotice("Nomor disalin.");
    } catch {
      setNotice("Silakan salin nomor yang tertera.");
    }
  };
  const play = async () => {
    try {
      const el = audio.current;
      if (!el) return;
      if (el.readyState >= 1 && el.duration > 3 && (el.currentTime < 3 || el.ended)) el.currentTime = 3;
      await el.play();
    } catch {
      setNotice("Ketuk tombol musik untuk memutar.");
    }
  };
  const begin = () => {
    setOpened(true);
    setView?.("content");
    if (p.musicSrc && !editing) void play();
  };
  const remaining = Math.max(0, new Date(p.targetDate).getTime() - Date.now());
  return (
    <div ref={root} className={`sela ${editing ? "sela-editing" : ""}`}>
      {p.musicSrc && !editing && (
        <audio
          ref={audio}
          src={safe(p.musicSrc)}
          preload="none"
          onLoadedMetadata={e => { if (e.currentTarget.duration > 3) e.currentTarget.currentTime = 3; }}
          onEnded={() => void play()}
          onPlay={() => setPlaying(true)}
          onPause={() => setPlaying(false)}
        />
      )}
      {!open ? (
        <section className="sela-cover sela-scene">
          {bg(p.coverImage, p.sideImage)}
          <div className="sela-running">
            <span>SELA / A LOVE STORY</span>
            <span>{p.dateLong}</span>
          </div>
          <div className="sela-cover-title">
            <span className="sela-label">THE WEDDING OF</span>
            <h1>
              {p.groom}
              <i>&amp; {p.bride}</i>
            </h1>
            <p>Sebuah jeda. Sebuah janji. Selamanya.</p>
          </div>
          <div className="sela-cover-bottom">
            <div>
              <span className="sela-label">KEPADA YTH.</span>
              <div className="sela-recipient">
                <GuestName label="" placeholder={p.guestName || "Tamu Undangan"} />
              </div>
            </div>
            <button onClick={begin}>
              Buka cerita kita <ArrowUpRight size={19} />
            </button>
          </div>
        </section>
      ) : (
        <>
          <section id="awal" data-sela className="sela-scene sela-hero">
            {bg(hero, p.sideImage)}
            <div className="sela-running">
              <span>SELA / 01</span>
              <span>{p.dateLong}</span>
            </div>
            <motion.div {...reveal} className="sela-hero-copy">
              <span className="sela-label">THIS IS WHERE OUR FOREVER BEGINS</span>
              <h1>
                {p.groom}
                <i>&amp; {p.bride}</i>
              </h1>
              <div className="sela-hero-line">
                <p>{p.dateLong}</p>
                <button onClick={() => go("pembuka")} aria-label="Jelajahi undangan">
                  <ArrowDown />
                </button>
              </div>
            </motion.div>
            <span className="sela-vertical">A FEW MOMENTS / A WHOLE LIFETIME</span>
          </section>
          <section id="pembuka" className="sela-scene sela-intro">
            {bg(p.quoteImage)}
            <motion.div {...reveal} className="sela-quote">
              <span className="sela-label">DI ANTARA BANYAK HAL</span>
              <blockquote>“{p.quote}”</blockquote>
              <p>{p.ayat}</p>
              <small>{p.ayatRef}</small>
            </motion.div>
            <span className="sela-folio">02 / SEBUAH JEDA</span>
          </section>
          <div id="mempelai" data-sela>
            {[
              {
                name: p.groomFull,
                short: p.groom,
                parents: p.groomParents,
                src: p.groomPhoto,
                label: "THE GROOM",
              },
              {
                name: p.brideFull,
                short: p.bride,
                parents: p.brideParents,
                src: p.bridePhoto,
                label: "THE BRIDE",
              },
            ].map((person, i) => (
              <section className={`sela-scene sela-person person-${i}`} key={person.label}>
                {bg(person.src)}
                <motion.div {...reveal} className="sela-person-copy">
                  <span className="sela-label">
                    {person.label} / 0{i + 3}
                  </span>
                  <h2>{person.short}</h2>
                  <h3>{person.name}</h3>
                  <p>{person.parents}</p>
                </motion.div>
              </section>
            ))}
          </div>
          <section id="cerita" className="sela-scene sela-story">
            {bg(p.quoteImage)}
            <div className="sela-story-head">
              <span className="sela-label">CATATAN KECIL TENTANG KITA</span>
              <h2>
                Tak semua hal besar
                <br />
                dimulai dengan riuh.
              </h2>
            </div>
            <div className="sela-story-list">
              {p.stories.map((story, i) => (
                <motion.article {...reveal} key={i}>
                  <span className="sela-label">{story.chapter}</span>
                  <h3>{story.title}</h3>
                  <p>{story.text}</p>
                </motion.article>
              ))}
            </div>
          </section>
          <section id="acara" data-sela className="sela-scene sela-events">
            {bg(gallery[0] || hero)}
            <motion.header {...reveal}>
              <span className="sela-label">SAVE OUR DATE</span>
              <h2>
                Di hari ini,
                <br />
                <i>kita bertemu.</i>
              </h2>
              <p>{p.dateLong}</p>
              {remaining > 0 && (
                <small>
                  Menanti {Math.ceil(remaining / 86400000)} hari menuju cerita berikutnya.
                </small>
              )}
            </motion.header>
            <div className="sela-event-grid">
              {[p.akad, p.resepsi].map((event, i) => (
                <motion.article {...reveal} key={i}>
                  <span className="sela-label">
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
                    <a href={safe(event.mapsUrl)} target="_blank" rel="noreferrer">
                      <MapPin size={16} />
                      Lihat lokasi <ArrowUpRight size={16} />
                    </a>
                  )}
                </motion.article>
              ))}
            </div>
            {safe(p.calendarUrl) && (
              <a
                className="sela-text-link"
                href={safe(p.calendarUrl)}
                target="_blank"
                rel="noreferrer"
              >
                Simpan tanggal <ArrowUpRight size={16} />
              </a>
            )}
          </section>
          <section id="galeri" data-sela className="sela-scene sela-album">
            {bg(p.quoteImage)}
            <motion.header {...reveal}>
              <span className="sela-label">FRAGMENTS OF US / 06</span>
              <h2>
                Yang ingin
                <br />
                <i>kita simpan.</i>
              </h2>
              <p>{p.galleryQuote}</p>
            </motion.header>
            <div className="sela-collage">
              {gallery.map((src, i) => (
                <motion.button
                  {...reveal}
                  key={i}
                  onClick={() => {
                    setPhoto(i);
                    dialog.current?.showModal();
                  }}
                  aria-label={`Buka foto ${i + 1}`}
                >
                  <img
                    src={src}
                    loading="lazy"
                    alt={`Kenangan ${p.groom} dan ${p.bride}, ${i + 1}`}
                  />
                  <span>
                    FIG. {String(i + 1).padStart(2, "0")} <ArrowUpRight size={17} />
                  </span>
                </motion.button>
              ))}
            </div>
          </section>
          {(!actions || actions.rsvpEnabled || actions.wishesEnabled) && (
            <section id="ucapan" data-sela className="sela-scene sela-wishes">
              {bg(p.coverImage)}
              <motion.header {...reveal}>
                <span className="sela-label">YOUR WORDS, OUR KEEPSAKE</span>
                <h2>
                  Sepatah doa.
                  <br />
                  <i>Begitu berarti.</i>
                </h2>
              </motion.header>
              {publicActions && actions ? (
                actions.content
              ) : (
                <>
                  <p className="sela-preview-note">
                    Formulir kehadiran dan ucapan aktif pada undangan yang diterbitkan.
                  </p>
                  <ul className="sela-wish-list">
                    {p.wishes.map((wish, i) => (
                      <li key={i}>
                        <span className="sela-label">{wish.name} / CONTOH UCAPAN</span>
                        <p>{wish.text}</p>
                      </li>
                    ))}
                  </ul>
                </>
              )}
            </section>
          )}
          {(p.accounts.length > 0 || p.giftAddress) && (
            <section className="sela-scene sela-gifts">
              {bg(p.quoteImage)}
              <h2>Tanda kasih.</h2>
              <p>Doa Anda adalah hadiah terindah untuk kami.</p>
              <div className="sela-event-grid">
                {p.accounts.map((a, i) => (
                  <article key={i}>
                    <span className="sela-label">{a.bank}</span>
                    <h3>{a.number}</h3>
                    <p>{a.name}</p>
                    <button onClick={() => void copy(a.number)}>
                      <Copy size={16} />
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
          <footer className="sela-scene sela-end">
            {bg(p.quoteImage)}
            <motion.div {...reveal}>
              <span className="sela-label">SAMPAI BERTEMU DI HARI BAHAGIA</span>
              <h2>
                {p.groom}
                <i>&amp; {p.bride}</i>
              </h2>
              <p>Terima kasih telah menjadi bagian dari cerita kami.</p>
              <small>{displayTemplateBrand(p.brand)}</small>
            </motion.div>
          </footer>
          <nav className="sela-nav" aria-label="Navigasi undangan">
            {links
              .filter(
                (l) =>
                  l.id !== "ucapan" || !actions || actions.wishesEnabled || actions.rsvpEnabled,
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
          className="sela-music"
          aria-label={playing ? "Jeda musik" : "Putar musik"}
          onClick={() => (playing ? audio.current?.pause() : void play())}
        >
          {playing ? <Pause size={18} /> : <Music2 size={18} />}
        </button>
      )}
      {notice && (
        <p className="sela-notice" role="status" onClick={() => setNotice("")}>
          {notice}
        </p>
      )}
      <dialog
        ref={dialog}
        className="sela-lightbox"
        onClick={(e) => {
          if (e.target === e.currentTarget) dialog.current?.close();
        }}
        onKeyDown={(e) => {
          if (e.key === "ArrowRight") setPhoto((x) => (x + 1) % gallery.length);
          if (e.key === "ArrowLeft") setPhoto((x) => (x + gallery.length - 1) % gallery.length);
        }}
      >
        <button
          className="sela-close"
          aria-label="Tutup galeri"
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
