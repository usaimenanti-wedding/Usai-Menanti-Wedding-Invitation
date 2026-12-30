import { displayTemplateBrand } from "@/lib/kb/catalogMetadata";
import { useEffect, useRef, useState, type RefObject } from "react";
import { AnimatePresence, motion, useReducedMotion, useScroll, useTransform } from "framer-motion";
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog";
import {
  ArrowDown,
  ArrowUpRight,
  CalendarDays,
  ChevronLeft,
  ChevronRight,
  MapPin,
  Menu,
  Music2,
} from "lucide-react";
import { GuestName } from "@/components/public/GuestName";
import {
  usePreviewView,
  usePreviewViewChange,
  usePublicActions,
} from "@/components/public/PreviewView";
import { defaultPinviteMinimalisProps, type PinviteMinimalisProps } from "./PinviteMinimalis";
import "./PinviteLumen.css";

export const defaultPinviteLumenProps = {
  ...defaultPinviteMinimalisProps,
  groom: "Raka",
  bride: "Alya",
  groomFull: "Raka Adinata",
  brideFull: "Alya Prameswari",
  dateLong: "Minggu, 24 Oktober 2027",
  dateShort: "24.10",
  year: "2027",
  targetDate: "2027-10-24T08:00:00+07:00",
  coverImage: "https://images.unsplash.com/photo-1520854221256-17451cc331bf?w=1600&q=85",
  coverVideo: "",
  gallery: [
    "https://images.unsplash.com/photo-1519741497674-611481863552?auto=format&fit=crop&w=1280&q=82",
    "https://images.unsplash.com/photo-1563292674-a6d442bbc4a4?auto=format&fit=crop&w=960&q=82",
    ...defaultPinviteMinimalisProps.gallery.slice(1),
  ],
  sideImage: "https://images.unsplash.com/photo-1519741497674-611481863552?w=1600&q=85",
  storyQuote: "Ada pertemuan yang nyaris terlupa. Ada pula yang diam-diam mengubah arah pulang.",
  saveTheDateQuote:
    "Jika waktu bisa kami simpan, kami ingin menyimpan hari itu bersama orang-orang yang kami sayangi.",
  galleryQuote:
    "Kelak, ketika hari ini tinggal kenangan, biarkan foto-foto ini mengingatkan kami betapa dekatnya kami pernah berdiri.",
  quote:
    "Bila tahun-tahun mengubah banyak hal, semoga kami tetap tahu jalan pulang kepada satu sama lain.",
  brand: "Usai Menanti",
  akad: {
    date: "Minggu, 24 Oktober 2027",
    time: "08.00 WIB",
    venue: "Taman Sore",
    address: "Bandung, Jawa Barat",
    mapsUrl: "",
  },
  resepsi: {
    date: "Minggu, 24 Oktober 2027",
    time: "11.00–14.00 WIB",
    venue: "Taman Sore",
    address: "Bandung, Jawa Barat",
    mapsUrl: "",
  },
  accounts: [{ bank: "", number: "", name: "" }],
  giftAddress: "",
  musicSrc: "",
};

function webUrl(value?: string) {
  if (!value) return undefined;
  try {
    const url = new URL(value);
    return url.protocol === "https:" || url.protocol === "http:" ? url.href : undefined;
  } catch {
    return undefined;
  }
}

function Countdown({ target }: { target: string }) {
  const [now, setNow] = useState<number>();
  const date = Date.parse(target);
  useEffect(() => {
    if (!Number.isFinite(date)) return;
    const tick = () => setNow(Date.now());
    tick();
    if (date <= Date.now()) return;
    const timer = window.setInterval(tick, 1000);
    return () => window.clearInterval(timer);
  }, [date]);
  if (!Number.isFinite(date) || (now !== undefined && now >= date)) return null;
  const seconds = now === undefined ? undefined : Math.max(0, Math.floor((date - now) / 1000));
  const units = [
    { label: "Hari", value: seconds === undefined ? undefined : Math.floor(seconds / 86400) },
    { label: "Jam", value: seconds === undefined ? undefined : Math.floor(seconds / 3600) % 24 },
    { label: "Menit", value: seconds === undefined ? undefined : Math.floor(seconds / 60) % 60 },
  ];
  return (
    <div className="lumen-countdown" aria-label="Hitung mundur menuju pernikahan">
      {units.map(({ label, value }) => (
        <div key={label}>
          <strong>{value === undefined ? "–" : String(value).padStart(2, "0")}</strong>
          <span>{label}</span>
        </div>
      ))}
    </div>
  );
}

function ScrollPhoto({
  src,
  container,
  still,
  eager = false,
}: {
  src: string;
  container?: RefObject<HTMLDivElement | null>;
  still: boolean;
  eager?: boolean;
}) {
  const target = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({
    target,
    container,
    offset: ["start end", "end start"],
  });
  const y = useTransform(scrollYProgress, [0, 1], ["-10%", "10%"]);

  return (
    <div ref={target} className="lumen-scroll-photo" aria-hidden="true">
      <motion.img
        src={src}
        alt=""
        loading={eager ? "eager" : "lazy"}
        className={still ? undefined : "lumen-scroll-photo-moving"}
        style={still ? undefined : { y }}
      />
    </div>
  );
}

const lumenSectionSelector =
  ".lumen-content > :is(section, .lumen-verse, .lumen-photo-quote, .lumen-rsvp, footer)";
const lumenTextSelector = [
  ":scope > :is(h2, p, cite, blockquote, details, .lumen-countdown, .lumen-calendar, .lumen-swatches, .lumen-primary)",
  ".lumen-event-grid > article, .lumen-portraits > article",
  ".lumen-story li",
  ".lumen-rsvp > div > :is(h3, p)",
].join(", ");

function useLumenScroll(
  root: RefObject<HTMLDivElement | null>,
  preview: boolean,
  enabled: boolean,
) {
  useEffect(() => {
    const invitation = root.current;
    if (!invitation || !enabled) return;
    const viewport = preview ? invitation : null;
    const scroller = viewport ?? window;
    const sections = Array.from(invitation.querySelectorAll<HTMLElement>(lumenSectionSelector));
    const targets = sections.flatMap((section) =>
      Array.from(section.querySelectorAll<HTMLElement>(lumenTextSelector)),
    );
    const viewportTop = () => viewport?.getBoundingClientRect().top ?? 0;
    const viewportHeight = () => viewport?.clientHeight ?? window.innerHeight;
    const scrollPosition = () => viewport?.scrollTop ?? window.scrollY;
    const observer = new IntersectionObserver(
      (entries) => {
        for (const { target, isIntersecting } of entries) {
          if (!isIntersecting) continue;
          target.classList.replace("lumen-text-pending", "lumen-text-arriving");
          observer.unobserve(target);
        }
      },
      { root: viewport, rootMargin: "0px 0px -10% 0px" },
    );
    const bottom = viewportTop() + viewportHeight();
    for (const target of targets) {
      if (
        target.classList.contains("lumen-text-arriving") ||
        target.getBoundingClientRect().top < bottom
      )
        continue;
      target.classList.add("lumen-text-pending");
      observer.observe(target);
    }

    let wheelTimer: number | undefined;
    let lastWheel = -Infinity;
    let travel = 0;
    let sampleStart = 0;
    let fast = false;
    let origin = 0;
    const stopAssist = () => {
      window.clearTimeout(wheelTimer);
      lastWheel = -Infinity;
    };
    const onWheel = (event: WheelEvent) => {
      window.clearTimeout(wheelTimer);
      if (
        event.defaultPrevented ||
        event.ctrlKey ||
        event.metaKey ||
        event.shiftKey ||
        event.deltaY <= 0 ||
        Math.abs(event.deltaX) > Math.abs(event.deltaY) ||
        (event.target instanceof Element && event.target.closest("dialog, [role=dialog], textarea"))
      ) {
        stopAssist();
        return;
      }
      const now = performance.now();
      if (now - lastWheel > 140) {
        origin = scrollPosition();
        sampleStart = now;
        travel = 0;
        fast = false;
      }
      lastWheel = now;
      if (now - sampleStart > 120) {
        sampleStart = now;
        travel = 0;
      }
      const unit = event.deltaMode === 1 ? 16 : event.deltaMode === 2 ? viewportHeight() : 1;
      travel += event.deltaY * unit;
      fast ||= travel >= viewportHeight() * 0.45;
      if (!fast) return;

      // Preserve the browser's momentum and align only if it lands near a boundary.
      wheelTimer = window.setTimeout(() => {
        const current = scrollPosition();
        const top = viewportTop();
        const tolerance = Math.min(72, viewportHeight() * 0.1);
        if (current - origin < viewportHeight() * 0.35) return;
        const offsets = sections.map((section) => section.getBoundingClientRect().top - top);
        const nearest = offsets.reduce(
          (best, offset) => (Math.abs(offset) < Math.abs(best) ? offset : best),
          Infinity,
        );
        if (Math.abs(nearest) > 2 && Math.abs(nearest) <= tolerance) {
          scroller.scrollTo({ top: current + nearest, behavior: "smooth" });
        }
      }, 150);
    };

    invitation.addEventListener("wheel", onWheel, { passive: true });
    window.addEventListener("pointerdown", stopAssist, { passive: true });
    window.addEventListener("keydown", stopAssist);
    return () => {
      observer.disconnect();
      stopAssist();
      invitation.removeEventListener("wheel", onWheel);
      window.removeEventListener("pointerdown", stopAssist);
      window.removeEventListener("keydown", stopAssist);
      for (const target of targets) target.classList.remove("lumen-text-pending");
    };
  }, [root, preview, enabled]);
}

export function PinviteLumen({
  data,
  editing = false,
}: {
  data?: Partial<PinviteMinimalisProps & { sideImage: string; storyQuote: string }>;
  editing?: boolean;
}) {
  const defaults = defaultPinviteLumenProps;
  const p = {
    ...defaults,
    ...data,
    akad: { ...defaults.akad, ...data?.akad },
    resepsi: { ...defaults.resepsi, ...data?.resepsi },
  };
  const view = usePreviewView();
  const changeView = usePreviewViewChange();
  const publicActions = usePublicActions();
  const [localOpen, setLocalOpen] = useState(editing);
  const reduceMotion = useReducedMotion();
  const [photoIndex, setPhotoIndex] = useState<number | null>(null);
  const [slideDirection, setSlideDirection] = useState(1);
  const galleryTrigger = useRef<HTMLButtonElement | null>(null);
  const photos = p.gallery?.filter(Boolean) ?? [];
  const activePhoto = photoIndex === null ? undefined : photos[photoIndex];
  const movePhoto = (delta: number) => {
    if (photos.length < 2) return;
    setSlideDirection(delta);
    setPhotoIndex((index) => ((index ?? 0) + delta + photos.length) % photos.length);
  };
  const [music, setMusic] = useState(false);
  const audio = useRef<HTMLAudioElement>(null);
  const root = useRef<HTMLDivElement>(null);
  const photoScroll = { container: view ? root : undefined, still: editing || !!reduceMotion };
  const intro = useRef<HTMLHeadingElement>(null);
  const focusIntro = useRef(false);
  const opened = view ? view === "content" : localOpen;
  useLumenScroll(root, !!view, opened && !editing && !reduceMotion && photoIndex === null);
  const accounts = p.accounts?.filter((account) => account.number.trim()) ?? [];
  const coverPhoto = p.coverImage || defaults.coverImage;
  const eventStart = Date.parse(p.targetDate);
  const calendar = Number.isFinite(eventStart)
    ? (webUrl(p.calendarUrl) ??
      "https://calendar.google.com/calendar/render?" +
        new URLSearchParams({
          action: "TEMPLATE",
          text: `Pernikahan ${p.bride} & ${p.groom}`,
          dates: [eventStart, eventStart + 6 * 3600000]
            .map((time) => new Date(time).toISOString().replace(/[-:]|\.\d{3}/g, ""))
            .join("/"),
          location: [p.akad.venue, p.akad.address].filter(Boolean).join(", "),
        }))
    : webUrl(p.calendarUrl);
  const photoBooth = webUrl(p.photoboothUrl);
  const dressColors = p.dresscodeColors?.filter((color) => /^#[0-9a-f]{6}$/i.test(color)) ?? [];
  useEffect(() => {
    if (opened && focusIntro.current) {
      if (view && root.current) root.current.scrollTop = 0;
      else root.current?.scrollIntoView({ block: "start", behavior: "instant" });
      intro.current?.focus({ preventScroll: true });
      focusIntro.current = false;
    }
  }, [opened, view]);

  const open = (next: boolean) => {
    focusIntro.current = next;
    if (view && changeView) changeView(next ? "content" : "cover");
    else setLocalOpen(next);
  };

  return (
    <div ref={root} className={`invitation-theme lumen ${view ? "lumen-preview" : ""}`}>
      <link
        rel="stylesheet"
        href="https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,500;0,600;1,500&family=DM+Sans:wght@400;500;600&display=swap"
        precedence="default"
      />
      {editing && !view && (
        <div className="lumen-editor-bar">
          <button type="button" onClick={() => open(false)} aria-pressed={!opened}>
            Sampul
          </button>
          <button type="button" onClick={() => open(true)} aria-pressed={opened}>
            Isi
          </button>
        </div>
      )}
      <div className={editing ? "lumen-layout" : "lumen-layout lumen-layout-split"}>
        {!editing && (
          <aside className="lumen-side" aria-hidden="true">
            <img src={p.sideImage || coverPhoto} alt="" fetchPriority="high" />
            <div className="lumen-side-caption">
              <p className="lumen-kicker">The Wedding of</p>
              <p className="lumen-side-names">
                {p.bride} &amp; {p.groom}
              </p>
            </div>
          </aside>
        )}
        <div className="lumen-content">
          <AnimatePresence initial={false} mode="popLayout">
            {!opened && (
              <motion.div
                key="cover"
                className="lumen-cover"
                role="region"
                aria-label="Sampul undangan"
                exit={reduceMotion ? { opacity: 0 } : { opacity: 0.12, y: "-100%" }}
                transition={{ duration: reduceMotion ? 0 : 0.68, ease: [0.7, 0, 0.25, 1] }}
              >
                <div className="lumen-cover-title">
                  <p className="lumen-kicker">The Wedding of</p>
                  <h1>
                    {p.bride}
                    <span>
                      <i>&amp;</i> {p.groom}
                    </span>
                  </h1>
                  <p className="lumen-cover-date">{p.dateLong}</p>
                </div>
                <div className="lumen-cover-copy">
                  <GuestName label="Yth. Bapak/Ibu/Saudara/i" placeholder={p.guestName} />
                  <p className="lumen-cover-message">
                    Dengan penuh sukacita, kami mengundang Anda merayakan hari pernikahan kami.
                  </p>
                  <button
                    className="lumen-primary lumen-open"
                    type="button"
                    onClick={() => open(true)}
                  >
                    Buka Undangan <ArrowUpRight size={15} aria-hidden="true" />
                  </button>
                </div>
                <figure className="lumen-cover-photo">
                  {p.coverVideo ? (
                    <video
                      src={p.coverVideo}
                      poster={coverPhoto}
                      muted
                      playsInline
                      autoPlay={!reduceMotion}
                      loop
                      aria-hidden="true"
                    />
                  ) : (
                    <img src={coverPhoto} alt="" fetchPriority="high" />
                  )}
                </figure>
              </motion.div>
            )}
          </AnimatePresence>
          {opened && (
            <>
              <nav className="lumen-nav" aria-label="Bagian undangan">
                <details>
                  <summary aria-label="Menu undangan">
                    <Menu size={19} aria-hidden="true" />
                  </summary>
                  <div
                    onClick={(event) => {
                      if (event.target instanceof Element && event.target.closest("a")) {
                        event.currentTarget.closest("details")?.removeAttribute("open");
                      }
                    }}
                  >
                    <a href="#lumen-pembuka">Pembuka</a>
                    <a href="#lumen-mempelai">Mempelai</a>
                    <a href="#lumen-acara">Acara</a>
                    <a href="#lumen-galeri">Galeri</a>
                    <a href={publicActions ? "#guest-actions" : "#lumen-rsvp"}>RSVP</a>
                  </div>
                </details>
              </nav>
              <header className="lumen-intro" id="lumen-pembuka">
                <ScrollPhoto {...photoScroll} src={p.quoteImage || coverPhoto} eager />
                <p className="lumen-kicker">The Wedding of</p>
                <h1 ref={intro} tabIndex={-1}>
                  {p.bride}
                  <span>
                    <i>&amp;</i> {p.groom}
                  </span>
                </h1>
                <p className="lumen-intro-date">{p.dateLong}</p>
                <a
                  className="lumen-scroll-cue"
                  href="#lumen-mempelai"
                  aria-label="Lanjut ke profil mempelai"
                >
                  <ArrowDown size={18} aria-hidden="true" />
                </a>
                {p.musicSrc && (
                  <>
                    <audio
                      ref={audio}
                      src={p.musicSrc}
                      loop
                      preload="none"
                      onPause={() => setMusic(false)}
                      onPlay={() => setMusic(true)}
                    />
                    <button
                      className="lumen-outline"
                      type="button"
                      aria-pressed={music}
                      onClick={() => {
                        if (music) audio.current?.pause();
                        else void audio.current?.play().catch(() => setMusic(false));
                      }}
                    >
                      <Music2 size={15} aria-hidden="true" /> {music ? "Jeda musik" : "Putar musik"}
                    </button>
                  </>
                )}
              </header>
              {p.ayat && (
                <blockquote className="lumen-verse">
                  <span aria-hidden="true">✦</span>
                  <p>{p.ayat}</p>
                  <cite>{p.ayatRef}</cite>
                </blockquote>
              )}
              <section className="lumen-section lumen-couple" id="lumen-mempelai">
                <h2>Kedua Mempelai</h2>
                <div className="lumen-portraits">
                  {[
                    {
                      name: p.brideFull,
                      image: p.bridePhoto,
                      parents: p.brideParents,
                      role: "Mempelai wanita",
                    },
                    {
                      name: p.groomFull,
                      image: p.groomPhoto,
                      parents: p.groomParents,
                      role: "Mempelai pria",
                    },
                  ].map((person) => (
                    <article key={person.name}>
                      {person.image && (
                        <img src={person.image} alt={person.name} loading="lazy" decoding="async" />
                      )}
                      <div className="lumen-portrait-caption">
                        <p className="lumen-kicker">{person.role}</p>
                        <h3>{person.name}</h3>
                        <p>{person.parents}</p>
                      </div>
                    </article>
                  ))}
                </div>
              </section>
              {!!p.stories?.length && (
                <section className="lumen-section lumen-story lumen-photo-panel">
                  <ScrollPhoto {...photoScroll} src={photos[0] || coverPhoto} />
                  <h2>Perjalanan Kami</h2>
                  {p.storyQuote?.trim() && (
                    <blockquote className="lumen-inline-quote">{p.storyQuote}</blockquote>
                  )}
                  <ol>
                    {p.stories.map((story, i) => (
                      <li key={i}>
                        <span className="lumen-story-number">{String(i + 1).padStart(2, "0")}</span>
                        <div>
                          <h3>{story.title}</h3>
                          <p>{story.text}</p>
                        </div>
                      </li>
                    ))}
                  </ol>
                </section>
              )}
              <section className="lumen-section lumen-events lumen-photo-panel" id="lumen-acara">
                <ScrollPhoto {...photoScroll} src={p.sideImage || coverPhoto} />
                <h2>Save the Date</h2>
                <p className="lumen-section-lead">{p.dateLong}</p>
                {p.saveTheDateQuote?.trim() && (
                  <blockquote className="lumen-inline-quote">{p.saveTheDateQuote}</blockquote>
                )}
                <Countdown target={p.targetDate} />
                {calendar && (
                  <a
                    className="lumen-outline lumen-calendar"
                    href={calendar}
                    target="_blank"
                    rel="noreferrer"
                  >
                    <CalendarDays size={16} /> Simpan tanggal
                  </a>
                )}
                <div className="lumen-event-grid">
                  {[
                    { title: "Akad nikah", event: p.akad },
                    { title: "Resepsi", event: p.resepsi },
                  ].map(({ title, event: e }) => {
                    const map =
                      webUrl(e.mapsUrl) ??
                      "https://www.google.com/maps/search/?api=1&query=" +
                        encodeURIComponent(e.venue + " " + e.address);
                    return (
                      <article className="lumen-event" key={title}>
                        <CalendarDays size={20} aria-hidden="true" />
                        <h3>{title}</h3>
                        <p>
                          {e.date} · {e.time}
                        </p>
                        <strong>{e.venue}</strong>
                        <p>{e.address}</p>
                        <a className="lumen-outline" href={map} target="_blank" rel="noreferrer">
                          <MapPin size={15} aria-hidden="true" /> Buka peta{" "}
                          <ArrowUpRight size={14} aria-hidden="true" />
                        </a>
                      </article>
                    );
                  })}
                </div>
              </section>
              {!!dressColors.length && (
                <section className="lumen-attire">
                  <p className="lumen-kicker">Panduan tamu</p>
                  <h2>Dress Code</h2>
                  <div className="lumen-swatches">
                    {dressColors.map((color, index) => (
                      <span
                        key={index}
                        style={{ backgroundColor: color }}
                        aria-label={`Warna ${color}`}
                        role="img"
                      />
                    ))}
                  </div>
                </section>
              )}
              {photoBooth && (
                <section className="lumen-attire">
                  <h2>Photo Booth</h2>
                  <a className="lumen-outline" href={photoBooth} target="_blank" rel="noreferrer">
                    Buka photo booth <ArrowUpRight size={16} />
                  </a>
                </section>
              )}
              <section className="lumen-section lumen-gallery-section" id="lumen-galeri">
                <h2>Momen Kami</h2>
                {p.galleryQuote?.trim() && (
                  <blockquote className="lumen-inline-quote">{p.galleryQuote}</blockquote>
                )}
                <div className="lumen-gallery">
                  {photos.map((photo, index) => (
                    <button
                      key={index}
                      type="button"
                      onClick={(event) => {
                        galleryTrigger.current = event.currentTarget;
                        setPhotoIndex(index);
                      }}
                      aria-label={`Perbesar foto ${index + 1}`}
                    >
                      <img
                        src={photo}
                        alt={`Foto galeri ${index + 1}`}
                        loading="lazy"
                        decoding="async"
                      />
                      <span aria-hidden="true">
                        <ArrowUpRight size={16} />
                      </span>
                    </button>
                  ))}
                </div>
                <Dialog
                  open={!!activePhoto}
                  onOpenChange={(open) => {
                    if (!open) setPhotoIndex(null);
                  }}
                >
                  <DialogContent
                    aria-describedby={undefined}
                    className="lumen-gallery-dialog w-[calc(100%-2rem)] max-w-4xl gap-3 border-white/20 bg-[#191919] p-4 text-white"
                    onCloseAutoFocus={(event) => {
                      if (galleryTrigger.current?.isConnected) {
                        event.preventDefault();
                        galleryTrigger.current.focus({ preventScroll: true });
                      }
                    }}
                    onKeyDown={(event) => {
                      if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
                      event.preventDefault();
                      movePhoto(event.key === "ArrowLeft" ? -1 : 1);
                    }}
                  >
                    <DialogTitle className="pr-10 text-sm" aria-live="polite">
                      Galeri · {(photoIndex ?? 0) + 1} / {photos.length}
                    </DialogTitle>
                    <div className="lumen-slide">
                      <AnimatePresence initial={false} custom={slideDirection}>
                        {activePhoto && (
                          <motion.img
                            key={photoIndex}
                            src={activePhoto}
                            alt={`Foto pasangan ${(photoIndex ?? 0) + 1}`}
                            draggable={false}
                            custom={slideDirection}
                            variants={{
                              enter: (direction: number) => ({
                                x: reduceMotion ? 0 : direction * 52,
                                opacity: 0,
                              }),
                              center: { x: 0, opacity: 1 },
                              exit: (direction: number) => ({
                                x: reduceMotion ? 0 : direction * -52,
                                opacity: 0,
                              }),
                            }}
                            initial="enter"
                            animate="center"
                            exit="exit"
                            transition={{
                              duration: reduceMotion ? 0 : 0.33,
                              ease: [0.22, 1, 0.36, 1],
                            }}
                            onPanEnd={(_, info) => {
                              if (
                                Math.abs(info.offset.x) > 45 &&
                                Math.abs(info.offset.x) > Math.abs(info.offset.y)
                              ) {
                                movePhoto(info.offset.x < 0 ? 1 : -1);
                              }
                            }}
                          />
                        )}
                      </AnimatePresence>
                    </div>
                    {photos.length > 1 && (
                      <div className="flex justify-between">
                        <button
                          type="button"
                          className="inline-flex min-h-11 items-center gap-1 px-2 text-sm"
                          onClick={() => movePhoto(-1)}
                        >
                          <ChevronLeft size={16} /> Sebelumnya
                        </button>
                        <button
                          type="button"
                          className="inline-flex min-h-11 items-center gap-1 px-2 text-sm"
                          onClick={() => movePhoto(1)}
                        >
                          Berikutnya <ChevronRight size={16} />
                        </button>
                      </div>
                    )}
                  </DialogContent>
                </Dialog>
              </section>
              {p.quote && (
                <div className="lumen-photo-quote">
                  <ScrollPhoto {...photoScroll} src={p.quoteImage || photos[2] || coverPhoto} />
                  <blockquote className="lumen-inline-quote">{p.quote}</blockquote>
                </div>
              )}
              <div className="lumen-rsvp" id="lumen-rsvp">
                <div>
                  <h3>Apakah kamu bisa hadir?</h3>
                  <p>Konfirmasi kehadiran untuk membantu kami menyiapkan tempat.</p>
                </div>
                {publicActions ? (
                  <a className="lumen-primary" href="#guest-actions">
                    Konfirmasi hadir <ArrowUpRight size={16} aria-hidden="true" />
                  </a>
                ) : (
                  <p className="lumen-preview-note">
                    RSVP tersedia pada undangan yang diterbitkan.
                  </p>
                )}
              </div>
              {(!!accounts.length || p.giftAddress) && (
                <section className="lumen-section">
                  <details>
                    <summary>Hadiah pernikahan</summary>
                    {accounts.map((a, i) => (
                      <p key={i}>
                        {a.bank} · {a.number} · {a.name}
                      </p>
                    ))}
                    {p.giftAddress && <p>{p.giftAddress}</p>}
                  </details>
                </section>
              )}
              <footer className="lumen-footer lumen-photo-panel">
                <ScrollPhoto
                  {...photoScroll}
                  src={p.quoteImage || photos.at(-1) || p.sideImage || coverPhoto}
                />
                <p className="lumen-kicker">Terima kasih</p>
                <p>Kehadiran dan doa Anda menjadi bagian dari hari bahagia kami.</p>
                <h2>
                  {p.bride} <i>&amp;</i> {p.groom}
                </h2>
                <p>{displayTemplateBrand(p.brand)}</p>
              </footer>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
