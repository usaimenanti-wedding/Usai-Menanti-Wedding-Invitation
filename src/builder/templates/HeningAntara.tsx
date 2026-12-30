import { displayTemplateBrand } from "@/lib/kb/catalogMetadata";
import { useContext, useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import {
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  CalendarDays,
  Check,
  Copy,
  Film,
  MapPin,
  Pause,
  Play,
  X,
} from "lucide-react";
import { GuestName } from "@/components/public/GuestName";
import {
  PublicGuestActionsContext,
  usePreviewView,
  usePreviewViewChange,
  usePublicActions,
} from "@/components/public/PreviewView";
import { useBotanicalScroll } from "./BotanicalScroll";
import { defaultHeningAntaraProps, type HeningAntaraProps } from "./HeningAntara.data";
import "./HeningAntara.css";

const chapters = [
  { id: "ha-awal", label: "Prolog" },
  { id: "ha-kita", label: "Mempelai" },
  { id: "ha-kisah", label: "Cerita" },
  { id: "ha-acara", label: "Acara" },
  { id: "ha-album", label: "Album" },
  { id: "ha-doa", label: "Kehadiran" },
];
const safe = (url?: string) =>
  url && (/^https?:\/\//i.test(url) || /^\/(?!\/)/.test(url)) ? url : undefined;
function Countdown({ target }: { target: string }) {
  const [now, setNow] = useState<number | null>(null);
  useEffect(() => {
    setNow(Date.now());
    const timer = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(timer);
  }, []);
  const distance = now === null ? 0 : Math.max(0, (new Date(target).getTime() || 0) - now);
  return (
    <div className="ha-countdown" aria-label="Hitung mundur menuju acara">
      {[
        Math.floor(distance / 86400000),
        Math.floor(distance / 3600000) % 24,
        Math.floor(distance / 60000) % 60,
        Math.floor(distance / 1000) % 60,
      ].map((n, i) => (
        <div key={i}>
          <span>{String(n).padStart(2, "0")}</span>
          <small>{["Hari", "Jam", "Menit", "Detik"][i]}</small>
        </div>
      ))}
    </div>
  );
}

export function HeningAntara({
  data = {},
  editing = false,
}: {
  data?: Partial<HeningAntaraProps>;
  editing?: boolean;
}) {
  const p = {
    ...defaultHeningAntaraProps,
    ...data,
    akad: { ...defaultHeningAntaraProps.akad, ...data.akad },
    resepsi: { ...defaultHeningAntaraProps.resepsi, ...data.resepsi },
  };
  // Upgrade only built-in demo references; personal uploads remain untouched.
  const currentPhoto = (url?: string) => {
    const media = "/template-media/hening-antara/";
    const replacements: Record<string, string> = {
      "bersama-v1.jpg": "humaira-courtyard-walk-v1.jpg",
      "jeda-v1.jpg": "rasyid-hills-walk-v1.jpg",
      "jeda-v2.jpg": "rasyid-hills-walk-v1.jpg",
      "humaira-v1.jpg": "humaira-courtyard-v1.jpg",
      "humaira-v2.jpg": "humaira-courtyard-v1.jpg",
      "perjalanan-v1.jpg": "landscape-solo-v1.jpg",
    };
    if (!url?.startsWith(media)) return url;
    const replacement = replacements[url.slice(media.length)];
    return replacement ? media + replacement : url;
  };
  p.coverImage = currentPhoto(p.coverImage);
  p.heroBgImage = currentPhoto(p.heroBgImage);
  p.bridePhoto = currentPhoto(p.bridePhoto)!;
  p.quoteImage = currentPhoto(p.quoteImage);
  p.closingPhoto = currentPhoto(p.closingPhoto);
  p.gallery = p.gallery.map((url) => currentPhoto(url)!);
  const view = usePreviewView(),
    changeView = usePreviewViewChange(),
    publicActions = usePublicActions(),
    actions = useContext(PublicGuestActionsContext),
    reduced = useReducedMotion();
  const root = useRef<HTMLDivElement>(null),
    modal = useRef<HTMLDialogElement>(null),
    audio = useRef<HTMLAudioElement>(null),
    album = useRef<HTMLDivElement>(null);
  const [opened, setOpened] = useState(editing),
    [active, setActive] = useState("ha-awal"),
    [photo, setPhoto] = useState<number | null>(null),
    [playing, setPlaying] = useState(false),
    [notice, setNotice] = useState("");
  const open = view ? view === "content" : opened;
  const go = useBotanicalScroll(root, true, open);
  const gallery = p.gallery.filter((url) => !!safe(url));
  const accounts = p.accounts.filter((a) => a.bank && a.number);
  const hasGuestSection =
    !publicActions || (!!actions && (actions.rsvpEnabled || actions.wishesEnabled));
  const nav = chapters.filter((c) => c.id !== "ha-doa" || hasGuestSection);
  useEffect(() => {
    const surface = root.current;
    if (!surface || !open) return;
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) if (entry.isIntersecting) setActive(entry.target.id);
      },
      { root: surface, rootMargin: "-15% 0px -65% 0px" },
    );
    surface.querySelectorAll("[data-ha-scene]").forEach((section) => observer.observe(section));
    return () => observer.disconnect();
  }, [open, hasGuestSection]);
  useEffect(() => {
    if (!notice) return;
    const timeout = setTimeout(() => setNotice(""), 3200);
    return () => clearTimeout(timeout);
  }, [notice]);
  const photoOpen = photo !== null;
  useEffect(() => {
    const dialog = modal.current;
    if (!dialog) return;
    if (photoOpen && !dialog.open) dialog.showModal();
    if (!photoOpen && dialog.open) dialog.close();
  }, [photoOpen]);
  useEffect(() => {
    const player = audio.current;
    return () => {
      player?.pause();
    };
  }, []);
  const play = async () => {
    try {
      await audio.current?.play();
    } catch {
      setNotice("Ketuk tombol musik untuk mulai memutar.");
    }
  };
  const begin = () => {
    if (changeView) changeView("content");
    else setOpened(true);
    root.current?.scrollTo({ top: 0, behavior: "instant" });
    if (p.musicSrc) void play();
  };
  const copy = async (text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setNotice("Nomor rekening berhasil disalin.");
    } catch {
      setNotice("Silakan salin nomor rekening secara manual.");
    }
  };
  const reveal = {
    initial: editing || reduced ? (false as const) : { opacity: 0, y: 24 },
    whileInView: { opacity: 1, y: 0 },
    viewport: { root, once: true, amount: 0.12 },
    transition: { duration: 0.8, ease: [0.22, 1, 0.36, 1] as [number, number, number, number] },
  };
  const stepPhoto = (delta: number) =>
    setPhoto((i) => (i === null ? null : (i + delta + gallery.length) % gallery.length));
  return (
    <div
      ref={root}
      className={`ha-invitation invitation-theme ${editing ? "ha-editing" : ""}`}
      style={editing ? { height: "100%" } : undefined}
    >
      {p.musicSrc && (
        <audio
          ref={audio}
          src={safe(p.musicSrc)}
          loop
          preload="none"
          onPlay={() => setPlaying(true)}
          onPause={() => setPlaying(false)}
        />
      )}
      {editing && !view && (
        <div className="ha-editor-switch">
          <button type="button" onClick={() => setOpened(false)}>
            Sampul
          </button>
          <span>Pratinjau isi undangan</span>
        </div>
      )}
      <AnimatePresence>
        {!open && (
          <motion.div
            className="ha-cover"
            initial={{ opacity: 1 }}
            exit={reduced ? { opacity: 0 } : { opacity: 0, clipPath: "inset(50% 0 50% 0)" }}
            transition={{ duration: reduced ? 0 : 1.05, ease: [0.76, 0, 0.24, 1] }}
          >
            <img
              className="ha-cover-image"
              src={safe(p.coverImage)}
              alt={`Foto sampul undangan ${p.groom} dan ${p.bride}`}
              fetchPriority="high"
            />
            <div className="ha-cover-shade" />
            <div className="ha-cover-top">
              <span>
                <Film size={14} /> A story of two
              </span>
              <span>{p.dateLong}</span>
            </div>
            <div className="ha-cover-title">
              <span className="ha-eyebrow">Dengan izin Allah ﷻ</span>
              <h1>
                <span>{p.groom}</span>
                <em>&</em>
                <span>{p.bride}</span>
              </h1>
              <p>Sebuah awal. Sebuah perjalanan. Selamanya.</p>
            </div>
            <div className="ha-cover-bottom">
              <div className="ha-recipient">
                <GuestName placeholder={p.guestName} label="Untuk Anda yang kami nantikan" />
              </div>
              <button type="button" className="ha-button ha-button-light" onClick={begin}>
                <Play size={15} /> Buka cerita kami <ArrowUpRight size={18} />
              </button>
              <small>Undangan pernikahan · {displayTemplateBrand(p.brand)}</small>
            </div>
            <div className="ha-cover-edge" aria-hidden="true" />
          </motion.div>
        )}
      </AnimatePresence>
      <div inert={!open} aria-hidden={!open}>
        <section id="ha-awal" tabIndex={-1} data-ha-scene className="ha-prologue">
          <header className="ha-film-header">
            <span>
              <Film size={15} /> Hening di Antara
            </span>
            <span>01 / Prolog</span>
          </header>
          <div className="ha-prologue-layout">
            <motion.div {...reveal}>
              <span className="ha-eyebrow">Pertemuan yang menjadi rumah</span>
              <h2>
                Di antara
                <br />
                segala cerita,
                <br />
                <em>ada kita.</em>
              </h2>
              <p>{p.quote}</p>
              <button type="button" className="ha-text-button" onClick={() => go("ha-kita")}>
                Mulai perjalanan <ArrowDown size={17} />
              </button>
            </motion.div>
            <figure>
              <img
                src={safe(p.heroBgImage || p.coverImage)}
                alt="Potret solo dalam suasana alam terbuka"
              />
              <figcaption>
                <span>
                  {p.groom} & {p.bride}
                </span>
                <span>{p.dateLong}</span>
              </figcaption>
            </figure>
          </div>
          <div className="ha-scripture">
            <div lang="ar" dir="rtl">
              {p.ayatArab}
            </div>
            <p>“{p.ayat}”</p>
            <span className="ha-eyebrow">{p.ayatRef}</span>
          </div>
        </section>
        <section id="ha-kita" tabIndex={-1} data-ha-scene className="ha-section ha-couple">
          <div className="ha-section-heading">
            <span className="ha-eyebrow">02 / Pemeran utama</span>
            <h2>
              Dua nama.
              <br />
              <em>Satu tujuan.</em>
            </h2>
            <p>
              Dengan memohon rahmat Allah ﷻ dan restu kedua orang tua, kami mengundang Anda untuk
              menjadi bagian dari hari bahagia kami.
            </p>
          </div>
          <div className="ha-portraits">
            {[
              {
                label: "Mempelai pria",
                name: p.groomFull,
                parents: p.groomParents,
                src: p.groomPhoto,
                ig: p.groomIg,
              },
              {
                label: "Mempelai wanita",
                name: p.brideFull,
                parents: p.brideParents,
                src: p.bridePhoto,
                ig: p.brideIg,
              },
            ].map((person, i) => (
              <motion.article key={i} {...reveal} className="ha-person">
                <div className="ha-contact-print">
                  <img src={safe(person.src)} alt={person.name} loading="lazy" />
                  <span>
                    0{i + 1} — {person.label}
                  </span>
                </div>
                <h3>{person.name}</h3>
                <p>{person.parents}</p>
                {person.ig && (
                  <a
                    target="_blank"
                    rel="noreferrer"
                    href={`https://www.instagram.com/${encodeURIComponent(person.ig.replace(/^@/, ""))}`}
                  >
                    Instagram <ArrowUpRight size={14} />
                  </a>
                )}
              </motion.article>
            ))}
          </div>
        </section>
        <section id="ha-kisah" tabIndex={-1} data-ha-scene className="ha-story">
          <div className="ha-story-image">
            <img
              src={safe(p.quoteImage || p.heroBgImage)}
              alt="Foto suasana untuk kisah pernikahan"
              loading="lazy"
            />
            <span className="ha-eyebrow">03 / Adegan yang membawa kita ke sini</span>
          </div>
          <div className="ha-story-grid">
            {p.stories.map((story, i) => (
              <motion.article key={i} {...reveal}>
                <span className="ha-eyebrow">{story.chapter}</span>
                <h3>{story.title}</h3>
                <p>{story.text}</p>
              </motion.article>
            ))}
          </div>
        </section>
        <section id="ha-acara" tabIndex={-1} data-ha-scene className="ha-section ha-event">
          <div className="ha-event-heading">
            <div>
              <span className="ha-eyebrow">04 / Hari yang kita nantikan</span>
              <h2>
                Saat doa
                <br />
                <em>menjadi nyata.</em>
              </h2>
            </div>
            <div>
              <span className="ha-event-date">{p.dateLong}</span>
              <Countdown target={p.targetDate} />
              {safe(p.calendarUrl) && (
                <a
                  className="ha-text-button"
                  href={safe(p.calendarUrl)}
                  target="_blank"
                  rel="noreferrer"
                >
                  <CalendarDays size={17} /> Simpan tanggal <ArrowUpRight size={16} />
                </a>
              )}
            </div>
          </div>
          <div className="ha-event-list">
            {[
              { ...p.akad, label: "Akad nikah" },
              { ...p.resepsi, label: "Resepsi" },
            ].map((event, i) => (
              <motion.article key={i} {...reveal}>
                <span className="ha-event-number">0{i + 1}</span>
                <div>
                  <h3>{event.label}</h3>
                  <p>{event.date}</p>
                  <strong>{event.time}</strong>
                </div>
                <div>
                  <h4>{event.venue}</h4>
                  <p>{event.address}</p>
                  {safe(event.mapsUrl) ? (
                    <a href={safe(event.mapsUrl)} target="_blank" rel="noreferrer">
                      <MapPin size={15} /> Petunjuk lokasi <ArrowUpRight size={15} />
                    </a>
                  ) : (
                    <span className="ha-location-note">Lokasi akan diinformasikan</span>
                  )}
                </div>
              </motion.article>
            ))}
          </div>
        </section>
        <section id="ha-album" tabIndex={-1} data-ha-scene className="ha-section ha-album">
          <div className="ha-album-heading">
            <div>
              <span className="ha-eyebrow">05 / Potongan kenangan</span>
              <h2>
                Yang ingin
                <br />
                <em>kita simpan.</em>
              </h2>
            </div>
            <div className="ha-album-aside">
              <p>{p.galleryQuote}</p>
              <div>
                <button
                  type="button"
                  aria-label="Geser album ke kiri"
                  onClick={() =>
                    album.current?.scrollBy({
                      left: -(album.current.clientWidth * 0.75),
                      behavior: reduced ? "instant" : "smooth",
                    })
                  }
                >
                  <ArrowLeft size={20} />
                </button>
                <button
                  type="button"
                  aria-label="Geser album ke kanan"
                  onClick={() =>
                    album.current?.scrollBy({
                      left: album.current.clientWidth * 0.75,
                      behavior: reduced ? "instant" : "smooth",
                    })
                  }
                >
                  <ArrowRight size={20} />
                </button>
              </div>
            </div>
          </div>
          <div ref={album} className="ha-filmstrip" data-native-scroll>
            {gallery.map((src, i) => (
              <button
                type="button"
                key={i}
                className={`ha-frame ha-frame-${i % 3}`}
                aria-label={`Buka foto ${i + 1}`}
                onClick={() => setPhoto(i)}
              >
                <img
                  src={src}
                  alt={`Album undangan ${p.groom} dan ${p.bride}, foto ${i + 1}`}
                  loading="lazy"
                />
                <span>
                  <span>FRAME / {String(i + 1).padStart(2, "0")}</span>
                  <ArrowUpRight size={18} />
                </span>
              </button>
            ))}
          </div>
        </section>
        {hasGuestSection && (
          <section id="ha-doa" tabIndex={-1} data-ha-scene className="ha-section ha-guest-section">
            <div className="ha-guest-intro">
              <span className="ha-eyebrow">06 / Anda, bagian dari cerita ini</span>
              <h2>
                Sampai bertemu.
                <br />
                <em>Dengan doa yang baik.</em>
              </h2>
              <p>
                Kehadiran Anda akan melengkapi kebahagiaan kami. Titipkan doa dan kabarkan rencana
                kehadiran Anda.
              </p>
            </div>
            <div className="ha-guest-content">
              {publicActions && actions ? (
                actions.content
              ) : (
                <div className="ha-preview-form">
                  <span className="ha-eyebrow">Pratinjau kehadiran & ucapan</span>
                  <label>
                    Nama lengkap
                    <input disabled placeholder="Nama tamu undangan" />
                  </label>
                  <label>
                    Konfirmasi kehadiran
                    <select disabled>
                      <option>Pilih kehadiran</option>
                    </select>
                  </label>
                  <label>
                    Ucapan dan doa
                    <textarea disabled placeholder="Tulis doa baik Anda…" rows={3} />
                  </label>
                  <p>
                    Formulir aktif pada undangan yang diterbitkan. Konfirmasi dan QR tamu tersimpan
                    melalui layanan Guestbook.
                  </p>
                  {p.wishes.map((wish, i) => (
                    <blockquote key={i}>
                      <p>{wish.text}</p>
                      <cite>
                        {wish.name} · {wish.time}
                      </cite>
                    </blockquote>
                  ))}
                </div>
              )}
            </div>
          </section>
        )}
        {(accounts.length > 0 || p.giftAddress) && (
          <section className="ha-section ha-gifts">
            <div>
              <span className="ha-eyebrow">Tanda kasih</span>
              <h2>
                Doa Anda,
                <br />
                <em>hadiah terindah.</em>
              </h2>
            </div>
            <div>
              {accounts.map((account, i) => (
                <article key={i}>
                  <span className="ha-eyebrow">{account.bank}</span>
                  <h3>{account.number}</h3>
                  <p>a.n. {account.name}</p>
                  <button
                    type="button"
                    className="ha-text-button"
                    onClick={() => void copy(account.number)}
                  >
                    <Copy size={15} /> Salin rekening
                  </button>
                </article>
              ))}
              {p.giftAddress && (
                <article>
                  <span className="ha-eyebrow">Alamat kirim kado</span>
                  <p>{p.giftAddress}</p>
                </article>
              )}
            </div>
          </section>
        )}
        <footer className="ha-finale">
          <img src={safe(p.closingPhoto || p.heroBgImage || p.coverImage)} alt="" loading="lazy" />
          <div>
            <span className="ha-eyebrow">Cerita ini baru dimulai</span>
            <h2>
              {p.groom}
              <em>&</em>
              {p.bride}
            </h2>
            <p>{p.closingText}</p>
            <span className="ha-finale-salam">Wassalamu’alaikum warahmatullahi wabarakatuh</span>
            <small>{displayTemplateBrand(p.brand)} / Sebuah kisah, untuk selamanya.</small>
          </div>
        </footer>
      </div>
      {open && (
        <nav aria-label="Adegan undangan" className="ha-chapter-nav">
          {nav.map((chapter, i) => (
            <button
              type="button"
              key={chapter.id}
              onClick={() => go(chapter.id)}
              aria-current={active === chapter.id ? "location" : undefined}
            >
              <span>{String(i + 1).padStart(2, "0")}</span>
              <span>{chapter.label}</span>
            </button>
          ))}
        </nav>
      )}
      {open && p.musicSrc && (
        <button
          type="button"
          className="ha-music"
          aria-label={playing ? "Jeda musik" : "Putar musik"}
          onClick={() => {
            if (playing) audio.current?.pause();
            else void play();
          }}
        >
          {playing ? <Pause size={16} /> : <Play size={16} />}
        </button>
      )}
      <div role="status" className={`ha-toast ${notice ? "is-visible" : ""}`}>
        {notice && (
          <>
            <Check size={16} />
            {notice}
          </>
        )}
      </div>
      <dialog
        ref={modal}
        className="ha-lightbox"
        aria-label="Album foto pernikahan"
        onCancel={() => setPhoto(null)}
        onClose={() => setPhoto(null)}
        onClick={(e) => {
          if (e.target === e.currentTarget) setPhoto(null);
        }}
        onKeyDown={(e) => {
          if (e.key === "ArrowLeft") stepPhoto(-1);
          if (e.key === "ArrowRight") stepPhoto(1);
        }}
      >
        <button
          type="button"
          className="ha-lightbox-close"
          aria-label="Tutup foto"
          onClick={() => setPhoto(null)}
        >
          <X size={23} />
        </button>
        {photo !== null && (
          <img
            src={gallery[photo % gallery.length]}
            alt={`Foto ${photo + 1} dari ${gallery.length}`}
          />
        )}
        <div className="ha-lightbox-controls">
          <button type="button" aria-label="Foto sebelumnya" onClick={() => stepPhoto(-1)}>
            <ArrowLeft size={20} />
          </button>
          <span aria-live="polite">
            {photo === null ? 0 : photo + 1} / {gallery.length}
          </span>
          <button type="button" aria-label="Foto berikutnya" onClick={() => stepPhoto(1)}>
            <ArrowRight size={20} />
          </button>
        </div>
      </dialog>
    </div>
  );
}
