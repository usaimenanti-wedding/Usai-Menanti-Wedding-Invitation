import { useEffect, useRef, useState, type RefObject } from "react";
import {
  BookHeart,
  Calendar,
  Camera,
  ChevronLeft,
  ChevronRight,
  Gift,
  Home,
  Users,
  X,
} from "lucide-react";

export function deliaCalendarUrl(target: string, names: string, venue: string, address: string) {
  // Floating invitation times are expressed in the venue's Indonesian timezone.
  const parsed = new Date(/(Z|[+-]\d{2}:?\d{2})$/.test(target) ? target : target + "+07:00");
  const params = new URLSearchParams({
    action: "TEMPLATE",
    text: `Pernikahan ${names}`,
    location: `${venue}, ${address}`,
  });
  if (Number.isFinite(parsed.getTime())) {
    const format = (d: Date) =>
      d
        .toISOString()
        .replace(/[-:]/g, "")
        .replace(/\.\d{3}/, "");
    params.set("dates", `${format(parsed)}/${format(new Date(+parsed + 2 * 3600000))}`);
  }
  return `https://www.google.com/calendar/render?${params}`;
}

export function DeliaNav({
  root,
  navigate,
  embedded,
  gallery,
  stories,
  guestActions,
}: {
  root: RefObject<HTMLDivElement | null>;
  navigate: (id: string) => void;
  embedded: boolean;
  gallery: boolean;
  stories: boolean;
  guestActions: boolean;
}) {
  const [active, setActive] = useState("opening");
  const items = [
    { id: "opening", label: "Awal", icon: Home },
    { id: "mempelai", label: "Mempelai", icon: Users },
    ...(stories ? [{ id: "story", label: "Kisah", icon: BookHeart }] : []),
    { id: "event", label: "Acara", icon: Calendar },
    ...(gallery ? [{ id: "gallery", label: "Galeri", icon: Camera }] : []),
    ...(guestActions ? [{ id: "rsvp", label: "Ucapan", icon: BookHeart }] : []),
    { id: "gift", label: "Hadiah", icon: Gift },
  ];
  useEffect(() => {
    const element = root.current;
    if (!element) return;
    let frame = 0;
    const update = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        const top = embedded ? element.getBoundingClientRect().top : 0;
        const chapters = Array.from(
          element.querySelectorAll<HTMLElement>(
            "section:is(#opening,#mempelai,#story,#event,#gallery,#rsvp,#gift)",
          ),
        );
        const current = chapters
          .filter(
            (chapter) =>
              chapter.getBoundingClientRect().top <=
              top + (embedded ? element.clientHeight : window.innerHeight) * 0.35,
          )
          .at(-1);
        if (current) setActive(current.id);
      });
    };
    const surface = embedded ? element : window;
    surface.addEventListener("scroll", update, { passive: true });
    update();
    return () => {
      surface.removeEventListener("scroll", update);
      cancelAnimationFrame(frame);
    };
  }, [root, embedded]);
  return (
    <nav className={`pd-nav ${embedded ? "pd-nav-embedded" : ""}`} aria-label="Navigasi undangan">
      <div>
        {items.map(({ id, label, icon: Icon }) => (
          <a
            key={id}
            href={`#${id}`}
            aria-current={active === id ? "location" : undefined}
            onClick={(e) => {
              e.preventDefault();
              navigate(id);
            }}
          >
            <Icon size={17} />
            <span>{label}</span>
          </a>
        ))}
      </div>
    </nav>
  );
}

export function DeliaGallery({ photos }: { photos: string[] }) {
  const [index, setIndex] = useState<number | null>(null);
  const dialog = useRef<HTMLDialogElement>(null),
    trigger = useRef<HTMLButtonElement | null>(null);
  const touch = useRef(0);
  useEffect(() => {
    const el = dialog.current;
    if (index !== null && el && !el.open) el.showModal();
    if (index === null && el?.open) {
      el.close();
      trigger.current?.focus({ preventScroll: true });
    }
  }, [index]);
  const step = (offset: number) =>
    setIndex((current) =>
      current === null ? null : (current + offset + photos.length) % photos.length,
    );
  return (
    <>
      <div className="pd-gallery-grid">
        {photos.map((src, i) => (
          <button
            key={`${src}-${i}`}
            aria-label={`Lihat foto ${i + 1}`}
            onClick={(e) => {
              trigger.current = e.currentTarget;
              setIndex(i);
            }}
          >
            <img src={src} alt={`Momen pernikahan ${i + 1}`} loading="lazy" />
            <span>{String(i + 1).padStart(2, "0")} / Our moment</span>
          </button>
        ))}
      </div>
      <dialog
        ref={dialog}
        className="pd-lightbox"
        aria-label="Galeri foto pernikahan"
        onCancel={() => setIndex(null)}
        onClose={() => setIndex(null)}
        onClick={(e) => {
          if (e.target === e.currentTarget) setIndex(null);
        }}
        onKeyDown={(e) => {
          if (e.key === "ArrowRight") step(1);
          if (e.key === "ArrowLeft") step(-1);
        }}
        onTouchStart={(e) => {
          touch.current = e.touches[0].clientX;
        }}
        onTouchEnd={(e) => {
          const delta = e.changedTouches[0].clientX - touch.current;
          if (Math.abs(delta) > 50) step(delta > 0 ? -1 : 1);
        }}
      >
        <button
          className="pd-lightbox-close"
          aria-label="Tutup galeri"
          onClick={() => setIndex(null)}
        >
          <X />
        </button>
        {index !== null && (
          <>
            <img src={photos[index]} alt={`Momen pernikahan ${index + 1}`} />
            <div className="pd-lightbox-controls">
              <button aria-label="Foto sebelumnya" onClick={() => step(-1)}>
                <ChevronLeft />
              </button>
              <span aria-live="polite">
                {index + 1} / {photos.length}
              </span>
              <button aria-label="Foto berikutnya" onClick={() => step(1)}>
                <ChevronRight />
              </button>
            </div>
          </>
        )}
      </dialog>
    </>
  );
}

type Wish = { name: string; text: string; time: string };
export function DeliaGuestForm({
  preview,
  onWish,
}: {
  preview: boolean;
  onWish: (wish: Wish) => void;
}) {
  const [done, setDone] = useState(false),
    [attendance, setAttendance] = useState("");
  return (
    <div className="pd-guest">
      <div>
        <span className="pd-eyebrow">With love</span>
        <h2 className="font-script">Hadir & berbagi doa</h2>
        <p>Kabar kehadiran dan doa baik Anda akan melengkapi kebahagiaan kami.</p>
        <p className="pd-form-note">
          {preview
            ? "Mode contoh — kiriman hanya tampil selama pratinjau ini."
            : "Formulir akan aktif pada undangan yang sudah terhubung."}
        </p>
      </div>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          if (!preview || done) return;
          const data = new FormData(e.currentTarget);
          const text = String(data.get("wish") || "").trim();
          if (text)
            onWish({ name: String(data.get("name")).trim(), text, time: "Baru saja · Contoh" });
          setDone(true);
        }}
      >
        <fieldset disabled={!preview || done}>
          <legend className="sr-only">Konfirmasi kehadiran dan ucapan</legend>
          <label>
            Nama
            <input
              name="name"
              required
              maxLength={80}
              autoComplete="name"
              placeholder="Nama Anda"
            />
          </label>
          <label>
            Kehadiran
            <select
              name="attendance"
              required
              value={attendance}
              onChange={(e) => setAttendance(e.target.value)}
            >
              <option value="" disabled>
                Pilih kehadiran
              </option>
              <option>Hadir</option>
              <option>Tidak hadir</option>
              <option>Masih ragu</option>
            </select>
          </label>
          {attendance === "Hadir" && (
            <label>
              Jumlah tamu
              <select name="guests" defaultValue="1">
                <option value="1">1 orang</option>
                <option value="2">2 orang</option>
              </select>
            </label>
          )}
          <label>
            Ucapan & doa
            <textarea
              name="wish"
              rows={4}
              maxLength={1000}
              placeholder="Tuliskan doa untuk kedua mempelai…"
            />
          </label>
          <button type="submit">
            Kirim konfirmasi & ucapan <BookHeart size={16} />
          </button>
        </fieldset>
        <p role="status">
          {done
            ? "Terima kasih. Contoh konfirmasi ditampilkan; ucapan Anda tersedia di bawah."
            : ""}
        </p>
      </form>
    </div>
  );
}
