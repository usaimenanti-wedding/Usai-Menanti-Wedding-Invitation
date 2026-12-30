import { useContext, useEffect, useRef, useState, useCallback } from "react";
import { AnimatePresence, motion, useInView, useReducedMotion } from "framer-motion";
import {
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  CalendarDays,
  Check,
  Copy,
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
import { displayTemplateBrand } from "@/lib/kb/catalogMetadata";
import { useBotanicalScroll } from "./BotanicalScroll";
import { defaultSekarPendopoProps, type SekarPendopoProps } from "./SekarPendopo.data";
import { SekarScene, SekarBotanicalAccent } from "./SekarScene";
import { SEKAR_OPENING, isBuiltInSekarScene } from "./SekarScene.data";
import "./SekarPendopo.css";
import { useSekarMotion } from "./SekarMotion";

const safe = (url?: string) =>
  url && (/^https?:\/\//i.test(url) || /^\/(?!\/)/.test(url)) ? url : undefined;
const sections = [
  { id: "sp-salam", label: "Salam" },
  { id: "sp-mempelai", label: "Mempelai" },
  { id: "sp-acara", label: "Acara" },
  { id: "sp-album", label: "Kenangan" },
  { id: "sp-doa", label: "Doa" },
];
function Gunungan({ small = false }: { small?: boolean }) {
  return (
    <svg
      className={`sp-gunungan ${small ? "sp-gunungan-small" : ""}`}
      viewBox="301 190 900 1200"
      fill="none"
      aria-hidden="true"
    >
      <g stroke="#C9B47D" strokeWidth="13" strokeLinecap="round" strokeLinejoin="round">
        <path
          pathLength="1"
          d="M751 265 C724 338 655 424 584 519 C483 654 393 805 382 957 C371 1082 472 1207 611 1229 H891 C1030 1207 1131 1082 1120 957 C1109 805 1019 654 918 519 C847 424 778 338 751 265 Z"
        />
        <path
          pathLength="1"
          d="M751 439 V1229 M751 608 L860 721 M751 711 L597 853 M751 800 L965 993 M751 905 L544 1027"
        />
        <path
          pathLength="1"
          d="M682 1155 V1020 C682 976 711 941 751 941 C791 941 820 976 820 1020 V1155"
        />
        <path pathLength="1" d="M513 1155 H989 M611 1229 V1315 H891 V1229" />
      </g>
    </svg>
  );
}
function EventFlowers() {
  const ref = useRef<HTMLDivElement>(null);
  const visible = useInView(ref, { margin: "100px" });
  const reduceMotion = useReducedMotion();
  return (
    <div
      ref={ref}
      className="sp-event-living-flowers"
      data-running={visible && !reduceMotion}
      aria-hidden="true"
    >
      {["left", "right", "crown", "base"].map((position) => (
        <span key={position} className={`sp-event-spray sp-event-spray-${position}`}>
          <img
            src={`/template-media/sekar-pendopo/${position === "left" || position === "right" ? "event-floral-straight-v5.png" : "event-floral-spray-v4.png"}`}
            alt=""
            loading="lazy"
          />
        </span>
      ))}
      {["upper-left", "lower-right", "base-left"].map((position) => (
        <span key={position} className={`sp-event-rose sp-event-rose-${position}`}>
          <img src="/template-media/sekar-pendopo/event-rose-v4.png" alt="" loading="lazy" />
        </span>
      ))}
    </div>
  );
}
function Countdown({ target }: { target: string }) {
  const [now, setNow] = useState<number | null>(null);
  useEffect(() => {
    setNow(Date.now());
    const timer = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(timer);
  }, []);
  const remaining = now === null ? 0 : Math.max(0, (Date.parse(target) || 0) - now);
  return (
    <div className="sp-countdown" aria-label="Hitung mundur menuju acara">
      {[
        Math.floor(remaining / 86400000),
        Math.floor(remaining / 3600000) % 24,
        Math.floor(remaining / 60000) % 60,
        Math.floor(remaining / 1000) % 60,
      ].map((n, i) => (
        <div key={i}>
          <b>{String(n).padStart(2, "0")}</b>
          <span>{["Hari", "Jam", "Menit", "Detik"][i]}</span>
        </div>
      ))}
    </div>
  );
}
export function SekarPendopo({
  data = {},
  editing = false,
}: {
  data?: Partial<SekarPendopoProps>;
  editing?: boolean;
}) {
  const p = {
    ...defaultSekarPendopoProps,
    ...data,
    akad: { ...defaultSekarPendopoProps.akad, ...data.akad },
    resepsi: { ...defaultSekarPendopoProps.resepsi, ...data.resepsi },
  };
  const view = usePreviewView(),
    changeView = usePreviewViewChange(),
    isPublic = usePublicActions(),
    guestActions = useContext(PublicGuestActionsContext),
    reduced = useReducedMotion();
  const root = useRef<HTMLDivElement>(null),
    audio = useRef<HTMLAudioElement>(null),
    dialog = useRef<HTMLDialogElement>(null);
  const [opened, setOpened] = useState(editing),
    [photo, setPhoto] = useState<number | null>(null),
    [playing, setPlaying] = useState(false),
    [notice, setNotice] = useState(""),
    [copied, setCopied] = useState("");
  const [active, setActive] = useState("sp-salam");
  const [entering, setEntering] = useState(false),
    [sceneReady, setSceneReady] = useState(false);
  const entryLock = useRef(false);
  const markReady = useCallback(() => setSceneReady(true), []);
  const open = view ? view === "content" : opened;
  const go = useBotanicalScroll(root, true, open);
  useSekarMotion(root, open && !editing && !reduced);
  const gallery = p.gallery.filter((src) => !!safe(src)),
    accounts = p.accounts.filter((a) => a.bank && a.number);
  const hasGuestSection =
    !isPublic || (!!guestActions && (guestActions.rsvpEnabled || guestActions.wishesEnabled));
  const nav = sections.filter(
    (s) => (s.id !== "sp-doa" || hasGuestSection) && (s.id !== "sp-album" || gallery.length > 0),
  );
  useEffect(() => {
    const player = audio.current;
    return () => {
      player?.pause();
    };
  }, []);
  useEffect(() => {
    if (!notice) return;
    const timer = setTimeout(() => setNotice(""), 3500);
    return () => clearTimeout(timer);
  }, [notice]);
  useEffect(() => {
    const surface = root.current;
    if (!surface || !open) return;
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) if (entry.isIntersecting) setActive(entry.target.id);
      },
      { root: surface, rootMargin: "-10% 0px -65% 0px", threshold: 0 },
    );
    surface.querySelectorAll("main > section[id]").forEach((section) => observer.observe(section));
    return () => observer.disconnect();
  }, [open]);
  const hasPhoto = photo !== null;
  useEffect(() => {
    if (hasPhoto && !dialog.current?.open) dialog.current?.showModal();
    else if (!hasPhoto && dialog.current?.open) dialog.current?.close();
  }, [hasPhoto]);
  const play = async () => {
    try {
      await audio.current?.play();
    } catch {
      setNotice("Ketuk tombol musik untuk memutar.");
    }
  };
  const begin = () => {
    if (entryLock.current || !sceneReady) return;
    entryLock.current = true;
    root.current?.scrollTo({ top: 0, behavior: "instant" });
    setEntering(true);
    if (p.musicSrc) void play();
  };
  useEffect(() => {
    if (!entering) return;
    const timer = setTimeout(
      () => {
        if (changeView) changeView("content");
        else setOpened(true);
        root.current?.scrollTo({ top: 0 });
        setEntering(false);
        entryLock.current = false;
      },
      reduced ? 100 : SEKAR_OPENING.completeMs,
    );
    return () => clearTimeout(timer);
  }, [entering, changeView, reduced]);
  const copy = async (number: string) => {
    try {
      await navigator.clipboard.writeText(number);
      setCopied(number);
      setNotice("Nomor rekening berhasil disalin.");
    } catch {
      setNotice("Belum dapat menyalin. Silakan pilih nomor rekening secara manual.");
    }
  };
  const foliage = <SekarBotanicalAccent />;
  // Individual choreography replaces the former identical section fade.
  const reveal = { initial: false as const };
  return (
    <div
      ref={root}
      className={`sp-invitation ${open ? "sp-open" : ""} ${editing ? "sp-editing" : ""}`}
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
      <AnimatePresence
        initial={false}
        onExitComplete={() => {
          setEntering(false);
          entryLock.current = false;
        }}
      >
        {!open && (
          <motion.div
            className="sp-cover"
            key="cover"
            initial={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: reduced ? 0 : 0.4 }}
          >
            <SekarScene image={p.coverImage} gates entering={entering} onReady={markReady} />
            <motion.div
              className="sp-entry-veil"
              initial={false}
              animate={{ opacity: entering ? 1 : 0 }}
              transition={{
                duration: reduced ? 0 : SEKAR_OPENING.veilDuration,
                delay: entering && !reduced ? SEKAR_OPENING.veilDelay : 0,
              }}
            />
            <div className="sp-cover-frame" />
            <motion.div
              className="sp-cover-title"
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: entering ? 0 : 1, y: entering ? -20 : 0 }}
              transition={{ duration: reduced ? 0 : 0.8, delay: entering ? 0 : 0.25 }}
            >
              <span className="sp-eyebrow">Pahargyan · Undangan Pernikahan</span>
              <Gunungan small />
              <h1>
                {p.bride}
                <i>&</i>
                {p.groom}
              </h1>
              <p className="sp-date">{p.dateLong}</p>
            </motion.div>
            <motion.div
              className="sp-cover-guest"
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: entering ? 0 : 1, y: entering ? 20 : 0 }}
              transition={{ duration: reduced ? 0 : 0.65, delay: entering ? 0 : 0.65 }}
            >
              <span>Kepada yang kami hormati,</span>
              <div className="sp-guest-name">
                <GuestName label="" placeholder={p.guestName} />
              </div>
              <button
                type="button"
                className="sp-button"
                onClick={begin}
                disabled={entering || !sceneReady}
                aria-busy={entering || !sceneReady}
              >
                {!sceneReady
                  ? "Menyiapkan undangan…"
                  : entering
                    ? "Membuka undangan…"
                    : "Buka undangan"}{" "}
                <ArrowRight size={17} />
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
      <motion.main
        className="sp-pages"
        inert={!open}
        initial={false}
        animate={{ opacity: open ? 1 : 0 }}
        transition={{ duration: reduced ? 0 : 0.75 }}
      >
        <motion.section {...reveal} id="sp-salam" tabIndex={-1} className="sp-opening sp-section">
          <div className="sp-opening-art">
            <SekarScene image={p.heroBgImage} />
            <div className="sp-opening-caption">
              <span className="sp-eyebrow">DENGAN DOA & RESTU</span>
              <h2>
                Berakar pada kasih.
                <br />
                <i>Bertemu dalam janji.</i>
              </h2>
            </div>
          </div>
          <div className="sp-opening-copy">
            <Gunungan small />
            <p className="sp-arab" lang="ar" dir="rtl">
              {p.ayatArab}
            </p>
            <blockquote>“{p.ayat}”</blockquote>
            <span className="sp-eyebrow">{p.ayatRef}</span>
            <p>{p.quote}</p>
            <button type="button" className="sp-text-button" onClick={() => go("sp-mempelai")}>
              Mengenal mempelai <ArrowDown size={16} />
            </button>
          </div>
        </motion.section>
        <motion.section {...reveal} id="sp-mempelai" tabIndex={-1} className="sp-section sp-couple">
          <span className="sp-eyebrow">01 / YANG AKAN MENGIKAT JANJI</span>
          <h2>Pinanganten</h2>
          <p className="sp-intro">
            Dengan memohon rahmat Allah ﷻ dan restu keluarga, kami bermaksud menyelenggarakan
            pernikahan putra-putri kami.
          </p>
          <div className="sp-portraits">
            {[
              {
                photo: p.bridePhoto,
                full: p.brideFull,
                parents: p.brideParents,
                label: "Mempelai wanita",
              },
              {
                photo: p.groomPhoto,
                full: p.groomFull,
                parents: p.groomParents,
                label: "Mempelai pria",
              },
            ].map((person, i) => (
              <article key={person.label}>
                <div className="sp-portrait">
                  <img
                    className="sp-portrait-photo"
                    src={safe(person.photo)}
                    alt={person.full}
                    loading="lazy"
                  />
                  <img
                    className="sp-portrait-ornament"
                    src="/template-media/sekar-pendopo/portrait-frame-jawa-v1.svg"
                    alt=""
                    aria-hidden="true"
                    loading="lazy"
                  />
                  <span>0{i + 1}</span>
                </div>
                <small className="sp-eyebrow">{person.label}</small>
                <h3>{person.full}</h3>
                <p className="sp-parents">{person.parents}</p>
              </article>
            ))}
          </div>
          {foliage}
        </motion.section>
        <motion.section {...reveal} id="sp-acara" tabIndex={-1} className="sp-section sp-events">
          <Gunungan small />
          <span className="sp-eyebrow">02 / DINTEN INGKANG SAE</span>
          <h2>
            Hari baik
            <br />
            <i>untuk sebuah janji.</i>
          </h2>
          <p>{p.dateLong}</p>
          <Countdown target={p.targetDate} />
          <div className="sp-event-list">
            {[
              { event: p.akad, title: "Akad Nikah" },
              { event: p.resepsi, title: "Resepsi" },
            ].map(({ event, title }, i) => (
              <article key={title} className="sp-event-card">
                <div className="sp-event-card-art" aria-hidden="true">
                  <img
                    className="sp-event-pendopo"
                    src="/template-media/sekar-pendopo/pendopo-cutout-v2.png"
                    alt=""
                    loading="lazy"
                  />
                </div>
                <EventFlowers />
                <img
                  className="sp-event-frame"
                  src="/template-media/sekar-pendopo/event-frame-jawa-v1.svg"
                  alt=""
                  aria-hidden="true"
                  loading="lazy"
                />
                <div className="sp-event-content">
                  <span className="sp-event-number">0{i + 1} / PROSESI PERNIKAHAN</span>
                  <Gunungan small />
                  <h3>{title}</h3>
                  <span className="sp-event-divider" aria-hidden="true" />
                  <p className="sp-event-date">{event.date}</p>
                  <p className="sp-event-time">{event.time}</p>
                  <MapPin className="sp-event-pin" size={27} strokeWidth={1.4} aria-hidden="true" />
                  <h4>{event.venue}</h4>
                  <p className="sp-event-address">{event.address}</p>
                  {safe(event.mapsUrl) ? (
                    <a
                      className="sp-map-link"
                      href={safe(event.mapsUrl)}
                      target="_blank"
                      rel="noreferrer"
                    >
                      <MapPin size={15} /> Lihat lokasi <ArrowUpRight size={15} />
                    </a>
                  ) : (
                    <span className="sp-location-pending">Tautan lokasi akan diinformasikan</span>
                  )}
                </div>
              </article>
            ))}
          </div>
          {safe(p.calendarUrl) && (
            <a
              className="sp-button sp-button-light"
              href={safe(p.calendarUrl)}
              target="_blank"
              rel="noreferrer"
            >
              <CalendarDays size={16} /> Simpan tanggal
            </a>
          )}
        </motion.section>
        {p.stories.length > 0 && (
          <motion.section {...reveal} className="sp-section sp-story">
            <span className="sp-eyebrow">03 / LEMBAR PERJALANAN</span>
            <h2>
              Wiwitaning
              <br />
              <i>katresnan.</i>
            </h2>
            <p className="sp-translation">Awal tumbuhnya kasih.</p>
            <div>
              {p.stories.map((s, i) => (
                <article key={i}>
                  <span className="sp-story-dot" />
                  <small className="sp-eyebrow">{s.chapter}</small>
                  <h3>{s.title}</h3>
                  <p>{s.text}</p>
                </article>
              ))}
            </div>
          </motion.section>
        )}
        {gallery.length > 0 && (
          <motion.section {...reveal} id="sp-album" tabIndex={-1} className="sp-section sp-album">
            <span className="sp-eyebrow">04 / POTRET & SUASANA</span>
            <h2>Ronce kenangan.</h2>
            <p>{p.galleryQuote}</p>
            <div className="sp-album-grid">
              {gallery.map((src, i) => (
                <button
                  type="button"
                  key={i}
                  className={i % 3 === 2 ? "sp-photo-wide" : ""}
                  aria-label={`Buka foto ${i + 1}`}
                  onClick={() => setPhoto(i)}
                >
                  {isBuiltInSekarScene(src) ? (
                    <div className="sp-album-scene">
                      <SekarScene image={src} />
                    </div>
                  ) : (
                    <img
                      src={src}
                      alt={`Kenangan ${p.bride} dan ${p.groom}, foto ${i + 1}`}
                      loading="lazy"
                    />
                  )}
                  <span>
                    {String(i + 1).padStart(2, "0")} <ArrowUpRight size={16} />
                  </span>
                </button>
              ))}
            </div>
          </motion.section>
        )}
        {(accounts.length > 0 || p.giftAddress) && (
          <motion.section {...reveal} className="sp-section sp-gifts">
            <span className="sp-eyebrow">TANDA KASIH</span>
            <h2>
              Doa adalah
              <br />
              <i>hadiah terindah.</i>
            </h2>
            <p>
              Apabila berkenan memberikan tanda kasih, kami menerimanya dengan penuh rasa terima
              kasih.
            </p>
            {accounts.map((a, i) => (
              <article key={i}>
                <strong>{a.bank}</strong>
                <p className="sp-account-number">{a.number}</p>
                <p>{a.name}</p>
                <button
                  type="button"
                  className="sp-text-button"
                  onClick={() => void copy(a.number)}
                >
                  {copied === a.number ? <Check size={15} /> : <Copy size={15} />} Salin nomor
                  rekening
                </button>
              </article>
            ))}
            {p.giftAddress && <p className="sp-parents">{p.giftAddress}</p>}
          </motion.section>
        )}
        {hasGuestSection && (
          <motion.section {...reveal} id="sp-doa" tabIndex={-1} className="sp-section sp-guest">
            <span className="sp-eyebrow">05 / SAMPAIKAN KABAR BAIK</span>
            <h2>
              Rawuh &<br />
              <i>pangestu.</i>
            </h2>
            <p>Konfirmasikan kehadiran dan titipkan doa untuk langkah baru kami.</p>
            {isPublic ? (
              guestActions?.content
            ) : (
              <div className="sp-demo-form">
                <label>
                  Nama lengkap
                  <input disabled placeholder="Nama Anda" />
                </label>
                <label>
                  Konfirmasi kehadiran
                  <select disabled defaultValue="">
                    <option value="">Pilih kehadiran</option>
                  </select>
                </label>
                <label>
                  Ucapan dan doa
                  <textarea disabled placeholder="Tuliskan doa terbaik Anda" />
                </label>
                <p>
                  Formulir aktif pada undangan yang diterbitkan. Konfirmasi dan QR tersimpan melalui
                  Guestbook.
                </p>
              </div>
            )}
          </motion.section>
        )}
        <footer className="sp-section sp-footer">
          <Gunungan />
          <span className="sp-eyebrow">MATUR NUWUN</span>
          <h2>
            {p.bride}
            <i>&</i>
            {p.groom}
          </h2>
          <p>{p.closingText}</p>
          <span className="sp-footer-line" />
          <small>{displayTemplateBrand(p.brand)} · Sebuah janji, seumur cerita.</small>
          {foliage}
        </footer>
      </motion.main>
      {open && (
        <nav className="sp-nav" aria-label="Bagian undangan">
          {nav.map((s, i) => (
            <button
              key={s.id}
              type="button"
              aria-current={active === s.id ? "location" : undefined}
              onClick={() => go(s.id)}
            >
              <span>0{i + 1}</span>
              {s.label}
            </button>
          ))}
        </nav>
      )}
      {open && p.musicSrc && (
        <button
          type="button"
          className="sp-music"
          title={p.musicTitle}
          aria-label={playing ? "Jeda musik" : "Putar musik"}
          onClick={() => {
            if (playing) audio.current?.pause();
            else void play();
          }}
        >
          {playing ? <Pause size={17} /> : <Play size={17} />}
        </button>
      )}
      <div className="sp-notice" role="status">
        {notice}
      </div>
      <dialog
        ref={dialog}
        className="sp-lightbox"
        aria-label="Album foto"
        onClose={() => setPhoto(null)}
        onClick={(event) => {
          if (event.target === event.currentTarget) setPhoto(null);
        }}
        onKeyDown={(event) => {
          if (photo === null) return;
          if (event.key === "ArrowRight") setPhoto((photo + 1) % gallery.length);
          if (event.key === "ArrowLeft") setPhoto((photo - 1 + gallery.length) % gallery.length);
        }}
      >
        <button
          type="button"
          className="sp-lightbox-close"
          aria-label="Tutup foto"
          onClick={() => setPhoto(null)}
        >
          <X />
        </button>
        {photo !== null &&
          (isBuiltInSekarScene(gallery[photo]) ? (
            <div className="sp-lightbox-scene">
              <SekarScene image={gallery[photo]} />
            </div>
          ) : (
            <img
              key={gallery[photo]}
              src={gallery[photo]}
              alt={`Foto ${photo + 1} dari ${gallery.length}`}
            />
          ))}
        <div className="sp-lightbox-controls">
          <button
            type="button"
            aria-label="Foto sebelumnya"
            onClick={() =>
              setPhoto(photo === null ? 0 : (photo - 1 + gallery.length) % gallery.length)
            }
          >
            <ArrowLeft />
          </button>
          <span>
            {photo === null ? 0 : photo + 1} / {gallery.length}
          </span>
          <button
            type="button"
            aria-label="Foto berikutnya"
            onClick={() => setPhoto(photo === null ? 0 : (photo + 1) % gallery.length)}
          >
            <ArrowRight />
          </button>
        </div>
      </dialog>
    </div>
  );
}
