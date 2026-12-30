import { displayTemplateBrand } from "@/lib/kb/catalogMetadata";
import { GuestName } from "@/components/public/GuestName";
import { usePreviewView, usePreviewViewChange, usePublicActions } from "@/components/public/PreviewView";
import "./PinviteDianiCinematic.css";
import { useEffect, useRef, useState, useId } from "react";
import { motion, AnimatePresence, MotionConfig, useReducedMotion } from "framer-motion";
import {
  Copy,
  MapPin,
  Calendar,
  Pause,
  Play,
  Camera as Instagram,
  Camera,
  Radio,
  Check,
} from "lucide-react";

/* ────────────────────────────────────────────────────────────────
   Template "Diani & Dimas" — konsep pinvite.id/diani-dimas
   Cover full screen → Buka Undangan → layout split:
   foto mempelai FIXED di kiri (tidak ikut scroll),
   kolom kanan berisi seluruh informasi undangan yang bisa discroll.
   ──────────────────────────────────────────────────────────────── */

export type Wish = { name: string; time: string; text: string };
export type RsvpSubmission = { requestId: string; name: string; text: string; attendance: "Hadir" | "Tidak Hadir" | "Masih Ragu"; guests: number };
/** Resolve only after a durable server commit. Never put service-role keys in the browser. */
export interface InvitationBackend {
  submit: (entry: RsvpSubmission) => Promise<void>;
  listWishes: () => Promise<Wish[]>;
  subscribe?: (refresh: () => void) => (() => void);
}

export interface PinviteDianiCinematicProps {
  guestName?: string;
  coverImage?: string;
  sideImage?: string;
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
  ayat?: string;
  ayatRef?: string;
  quote?: string;
  quoteImage?: string;
  stories: { chapter: string; title: string; text: string }[];
  saveTheDateQuote?: string;
  calendarUrl?: string;
  akad: { date: string; time: string; venue: string; address: string; mapsUrl: string };
  resepsi: { date: string; time: string; venue: string; address: string; mapsUrl: string };
  dresscodeColors?: string[];
  photoboothUrl?: string;
  liveStream?: { date: string; time: string; url: string };
  wishes: { name: string; time: string; text: string }[];
  gallery: string[];
  galleryVideoUrl?: string;
  heroImages?: string[];
  giftWhatsApp?: string;
  galleryQuote?: string;
  accounts: { bank: string; number: string; name: string }[];
  giftAddress?: string;
  giftName?: string;
  giftRegistry?: { image: string; title: string; price: string }[];
  musicSrc?: string;
  musicTitle?: string;
  brand?: string;
  heroBgImage?: string;
}

export const defaultPinviteDianiCinematicProps: PinviteDianiCinematicProps = {
  guestName: "Tamu Undangan",
  coverImage:
    "https://images.unsplash.com/photo-1520854221256-17451cc331bf?q=80&w=2670&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D",
  sideImage:
    "https://images.unsplash.com/photo-1520854221256-17451cc331bf?q=80&w=2670&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D",
  groom: "Dimas",
  bride: "Diani",
  heroBgImage:
    "https://images.unsplash.com/photo-1630198908899-fc1226ddbac4?q=80&w=1377&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D",
  groomFull: "Dimas Sagara Adhiyaksa",
  brideFull: "Diani Alisha Nadhifa",
  groomParents: "Anak pertama dari\nNama Bapak\n& Nama Ibu",
  brideParents: "Anak kedua dari\nNama Ayah\n& Nama Ibu",
  groomIg: "dimasyaksa",
  brideIg: "dianifa",
  groomPhoto:
    "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=1000&q=80",
  bridePhoto:
    "https://images.pexels.com/photos/18404276/pexels-photo-18404276.jpeg?_gl=1*7a93r1*_ga*MjAxODEwOTQ1Ni4xNzkwNDA4MDY4*_ga_8JE65Q40S6*czE3OTA0MTE2NjAkbzIkZzEkdDE3OTA0MTE2NzYkajQ0JGwwJGgw",
  dateLong: "28 February 2027",
  targetDate: "2027-02-28T08:00:00+07:00",
  ayat:
    "Dan di antara tanda-tanda kekuasaan-Nya ialah Dia menciptakan untukmu pasangan hidup dari jenismu sendiri supaya kamu mendapat ketenangan hati dan dijadikan-Nya kasih sayang di antara kamu. Sesungguhnya pada yang demikian itu benar-benar terdapat tanda-tanda bagi kaum yang berfikir.",
  ayatRef: "QS. Ar-rum : 21",
  quote:
    "“My heart is stronger now that you're in it.” - The Secret World Of Arrietty",
  quoteImage:
    "https://images.unsplash.com/photo-1465495976277-4387d4b0b4c6?w=1400&q=80",
  stories: [
    {
      chapter: "Chapter 1",
      title: "The First Spark",
      text:
        "Semuanya dimulai dari sebuah ketidaksengajaan. Sebuah sapaan singkat atau tatapan mata yang tak sengaja bertemu. Di babak ini, bintang-bintang mulai bergeser, menyusun skenario pertemuan yang nantinya akan mengubah hidup kita selamanya.",
    },
    {
      chapter: "Chapter 2",
      title: "The Journey",
      text:
        "Bukan tentang seberapa cepat kita sampai, tapi tentang siapa yang bertahan di samping kita saat badai datang. Di chapter ini, kita belajar tentang kompromi, tawa yang dibagi, dan air mata yang menguatkan.",
    },
    {
      chapter: "Chapter 3",
      title: "The Proposal",
      text:
        "Hingga akhirnya, rasa ragu berganti menjadi keyakinan mutlak. Di titik ini, kita memutuskan untuk berhenti mencari dan mulai membangun — sebuah janji suci yang kini telah nyata.",
    },
  ],
  saveTheDateQuote:
    "“Pernikahan adalah ibadah, dan setiap ibadah bermuara pada cinta-Nya sebagai tujuan. Sudah sewajarnya setiap upaya meraih cinta-Nya dilakukan dengan sukacita.”",
  calendarUrl:
    "https://www.google.com/calendar/render?action=TEMPLATE&text=The+Wedding+of+Diani+%26+Dimas&dates=20270228T080000/20270228T130000",
  akad: {
    date: "Sunday, 28 February 2027",
    time: "08.00 - 10.00 WIB",
    venue: "Harris Convention Hall",
    address:
      "Jl. Bulevar Bar. No.JA, Marga Mulya, Kec. Bekasi Utara, Kota Bekasi, Jawa Barat 17142",
    mapsUrl: "https://maps.app.goo.gl/RFGghA9JKs57ejos6",
  },
  resepsi: {
    date: "Sunday, 28 February 2027",
    time: "11.00 - 13.00 WIB",
    venue: "Harris Convention Hall",
    address:
      "Jl. Bulevar Bar. No.JA, Marga Mulya, Kec. Bekasi Utara, Kota Bekasi, Jawa Barat 17142",
    mapsUrl: "https://maps.app.goo.gl/RFGghA9JKs57ejos6",
  },
  dresscodeColors: ["#1b1a1f", "#3b3a42", "#6c6a63", "#a9a396", "#d8cfbf"],
  photoboothUrl: undefined,
  liveStream: { date: "Sunday, 28 February 2027", time: "08.00 - 13.00 WIB", url: "" },
  wishes: [
    { name: "Nanda", time: "7 months", text: "Selamat atas langkah barunya. Semoga kalian selalu menjadi versi terbaik dari diri sendiri saat bersama-sama." },
    { name: "Keke", time: "7 months", text: "Selamat menempuh hidup baru. Semoga cinta kalian menjadi penyejuk hati bagi satu sama lain di kala lelah." },
    { name: "Fina & Agam", time: "7 months", text: "congratssss bestiee, semoga happy terus!" },
    { name: "Ghani & Vita", time: "7 months", text: "Selamattt semoga banyak kebahagiaan buat Diani dan Dimas!!" },
  ],
  gallery: [
    "https://images.unsplash.com/photo-1519741497674-611481863552?w=1200",
    "https://images.unsplash.com/photo-1606800052052-a08af7148866?w=1200",
    "https://images.unsplash.com/photo-1511285560929-80b456fea0bc?w=1200",
    "https://images.unsplash.com/photo-1525258946800-98cfd641d0de?w=1200",
    "https://images.unsplash.com/photo-1519225421980-715cb0215aed?w=1200",
    "https://images.unsplash.com/photo-1606216794074-735e91aa2c92?w=1200",
  ],
  galleryQuote:
    "“I was created in time to fill your time, and I use all the time in my life to love you.”",
  accounts: [
    { bank: "BCA", number: "572570XXXX", name: "Dimas Sagara Adhiyaksa" },
    { bank: "BSI", number: "451234567XXXXX", name: "Diani Alisha Nadhifa" },
  ],
  giftName: "Diani Alisha Nadhifa",
  giftAddress:
    "Summarecon, Cluster Bluebell No. 11, Harapan Mulya, Kec. Medan Satria, Kota Bekasi 17143",
  giftRegistry: [
    { image: "https://images.unsplash.com/photo-1505693416388-ac5ce068fe85?w=600", title: "Lemari", price: "Rp799.000" },
    { image: "https://images.unsplash.com/photo-1556910103-1c02745aae4d?w=600", title: "Dispenser", price: "Rp999.000" },
    { image: "https://images.unsplash.com/photo-1595428774223-ef52624120d2?w=600", title: "Handuk", price: "Rp249.000" },
  ],
  musicSrc: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3",
  musicTitle: "Cinematic Background",
  brand: "Usai Menanti",
};

/* ── helpers ───────────────────────────────────────────────────── */

function useCountdown(target: string) {
  const [now, setNow] = useState(Date.now());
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
  };
}

function Reveal({ children, delay = 0, y = 22 }: { children: React.ReactNode; delay?: number; y?: number }) {
  return (
    <motion.div
      initial={{ opacity: 0, y }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.25 }}
      transition={{ duration: 0.85, delay, ease: [0.22, 1, 0.36, 1] }}
    >
      {children}
    </motion.div>
  );
}

function Eyebrow({ children }: { children: React.ReactNode }) {
  return (
    <div className="text-[10px] uppercase tracking-[0.42em] text-white/55">{children}</div>
  );
}

function Panel({ id, children, className = "" }: { id?: string; children: React.ReactNode; className?: string }) {
  return (
    <section id={id} tabIndex={-1} className={`pinvite-panel px-7 py-20 md:px-14 ${className}`}>
      {children}
    </section>
  );
}

const NAV = [
  { id: "awal", label: "Pembuka" },
  { id: "mempelai", label: "Bride & Groom" },
  { id: "story", label: "Kisah" },
  { id: "event", label: "Wedding Event" },
  { id: "rsvp", label: "RSVP" },
  { id: "gallery", label: "Gallery" },
  { id: "gift", label: "Gift" },
];

/* ── cover ─────────────────────────────────────────────────────── */

function Cover({ p, onOpen, editing = false}: { p: PinviteDianiCinematicProps; onOpen: () => void; editing?: boolean; }) {
  return (
    <motion.div
      exit={{ opacity: 0, scale: 1.04 }}
      transition={{ duration: 0.9, ease: [0.7, 0, 0.3, 1] }}
      role="region" aria-label="Sampul undangan" className={`${editing ? "absolute" : "fixed"} inset-0 z-[80] overflow-hidden bg-black`}
    >
      <img fetchPriority="high" src={p.coverImage} alt="" className="absolute inset-0 h-full w-full object-cover opacity-80" />
      <div className="absolute inset-0 bg-gradient-to-b from-black/75 via-black/35 to-black/90" />
      <div className="relative flex h-full flex-col items-center justify-between px-6 py-14 text-center text-white">
        <Reveal>
          <div className="space-y-3">
            <div className="text-[10px] uppercase tracking-[0.5em] text-white/70">The Wedding of</div>
            <div className="font-display text-5xl md:text-6xl">
              {p.bride} &amp; {p.groom}
            </div>
            <div className="text-[11px] uppercase tracking-[0.45em] text-white/70">{p.dateLong}</div>
          </div>
        </Reveal>

        <Reveal delay={0.35}>
          <div className="space-y-4">
            <GuestName placeholder={p.guestName} />
            <p className="mx-auto max-w-sm text-[13px] leading-relaxed text-white/70">
              Tanpa mengurangi rasa hormat, kami mengundang anda untuk menghadiri acara pernikahan kami.
            </p>
            <button
              onClick={onOpen}
              className="mt-2 inline-flex items-center gap-2 rounded-full bg-white/10 px-8 py-3 text-sm text-white ring-1 ring-sky-300/70 backdrop-blur transition hover:bg-white/20"
            >
              Buka Undangan
            </button>
          </div>
        </Reveal>
      </div>
    </motion.div>
  );
}

/* ── music + menu ──────────────────────────────────────────────── */

function MusicButton({
  playing,
  onToggle,
  title,
  editing = false,
}: {
  playing: boolean;
  onToggle: () => void;
  title?: string;
  editing?: boolean;
}) {
  return (
    <button
      type="button"
      onClick={onToggle}
      title={title}
      aria-label={playing ? "Jeda musik" : "Putar musik"}
      className={`${editing ? "absolute" : "fixed"} bottom-6 right-6 z-[70] grid h-12 w-12 place-items-center rounded-full bg-white/10 text-white ring-1 ring-white/25 backdrop-blur transition hover:bg-white/20`}
    >
      {playing ? <Pause size={16} /> : <Play size={16} />}
    </button>
  );
}

function NavMenu({ scroller }: { scroller: React.RefObject<HTMLDivElement | null> }) {
  const [active, setActive] = useState("awal");
  const reduce = useReducedMotion();
  useEffect(() => {
    const root = scroller.current;
    if (!root) return;
    const update = () => {
      const edge = root.getBoundingClientRect().top + root.clientHeight * .35;
      let next = "awal";
      root.querySelectorAll<HTMLElement>("section[id]").forEach(el => {
        if (el.getBoundingClientRect().top <= edge) next = el.id;
      });
      setActive(next);
    };
    root.addEventListener("scroll", update, { passive: true }); update();
    return () => root.removeEventListener("scroll", update);
  }, [scroller]);
  return <nav className="pinvite-nav" aria-label="Bagian undangan">{NAV.map(n =>
    <button key={n.id} type="button" aria-current={active === n.id ? "location" : undefined}
      onClick={() => {
        const root = scroller.current;
        const el = root?.querySelector<HTMLElement>(`#${n.id}`);
        if (root && el) {
          root.scrollTo({ top: root.scrollTop + el.getBoundingClientRect().top - root.getBoundingClientRect().top,
            behavior: reduce ? "auto" : "smooth" });
          el.focus({ preventScroll: true });
        }
      }}>{n.label}</button>)}</nav>;
}

/* ── content blocks ────────────────────────────────────────────── */

function CoupleCard({ role, name, parents, ig, photo }: { role: string; name: string; parents: string; ig?: string; photo: string }) {
  return (
    <Reveal>
      <div className="overflow-hidden rounded-3xl bg-white/[0.04] ring-1 ring-white/10">
        <img loading="lazy" decoding="async" src={photo} alt={name} className="h-72 w-full object-cover" />
        <div className="space-y-3 p-7">
          <Eyebrow>{role}</Eyebrow>
          <div className="font-display text-3xl text-white">{name}</div>
          <div className="h-px w-16 bg-white/25" />
          <p className="whitespace-pre-line text-[13px] leading-relaxed text-white/60">{parents}</p>
          {ig && (
            <a
              href={`https://instagram.com/${ig}`}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-2 rounded-full bg-white/10 px-4 py-1.5 text-xs text-white/80 ring-1 ring-white/15"
            >
              <Instagram size={13} /> {ig}
            </a>
          )}
        </div>
      </div>
    </Reveal>
  );
}

function EventCard({ title, e }: { title: string; e: PinviteDianiCinematicProps["akad"] }) {
  return (
    <Reveal>
      <div className="space-y-3 rounded-3xl bg-white/[0.04] p-7 ring-1 ring-white/10">
        <Eyebrow>{title}</Eyebrow>
        <div className="text-sm text-white/80">{e.date}</div>
        <div className="font-display text-3xl text-white">{e.time}</div>
        <div className="text-sm text-white/80">{e.venue}</div>
        <p className="text-[12px] leading-relaxed text-white/55">{e.address}</p>
        <a
          href={e.mapsUrl}
          target="_blank"
          rel="noreferrer"
          className="inline-flex items-center gap-2 rounded-full bg-white/10 px-5 py-2 text-xs text-white ring-1 ring-white/20 transition hover:bg-white/20"
        >
          <MapPin size={13} /> Buka Maps
        </a>
      </div>
    </Reveal>
  );
}

function RsvpForm({ backend, editing, onRefresh }: { backend?: InvitationBackend; editing: boolean; onRefresh: () => Promise<void> }) {
  const id = useId();
  const [busy, setBusy] = useState(false);
  const [status, setStatus] = useState("");
  const [attendance, setAttendance] = useState<RsvpSubmission["attendance"]>("Hadir");
  const request = useRef<string | null>(null);
  const inFlight = useRef(false);
  const enabled = !!backend && !editing;
  return <form className="pinvite-form space-y-4 rounded-3xl bg-white/[0.04] p-7 ring-1 ring-white/20"
    onChange={() => { if (!inFlight.current) request.current = null; }}
    onSubmit={async ev => {
      ev.preventDefault();
      if (!backend || editing || inFlight.current) return;
      const form = ev.currentTarget;
      const values = new FormData(form);
      const name = String(values.get("name") || "").trim();
      const text = String(values.get("text") || "").trim();
      if (!name) { setStatus("Nama wajib diisi."); return; }
      request.current ??= crypto.randomUUID();
      const entry: RsvpSubmission = { requestId: request.current, name, text, attendance,
        guests: attendance === "Hadir" ? Number(values.get("guests")) : 0 };
      inFlight.current = true; setBusy(true); setStatus("");
      try {
        await backend.submit(entry);
        setStatus("Konfirmasi berhasil tersimpan. Terima kasih!");
        request.current = null; form.reset(); setAttendance("Hadir");
        void onRefresh();
      } catch { setStatus("Belum berhasil menyimpan. Coba kirim kembali; isian tetap tersedia."); }
      finally { inFlight.current = false; setBusy(false); }
    }}>
    <p className="text-sm text-white/80">{editing ? "Pratinjau editor — pengiriman dinonaktifkan." : !backend ? "Konfirmasi belum tersedia. Hubungkan backend untuk mengaktifkan pengiriman." : "Konfirmasi disimpan oleh penyelenggara. Ucapan dapat tampil untuk tamu lain."}</p>
    <fieldset disabled={!enabled || busy} className="space-y-3">
      <label htmlFor={`${id}-name`}>Nama</label>
      <input id={`${id}-name`} name="name" required maxLength={100} autoComplete="name" />
      <label htmlFor={`${id}-text`}>Ucapan &amp; doa (opsional, ditampilkan kepada tamu)</label>
      <textarea id={`${id}-text`} name="text" rows={3} maxLength={2000} />
      <label htmlFor={`${id}-attendance`}>Kehadiran</label>
      <select id={`${id}-attendance`} name="attendance" value={attendance} onChange={e => setAttendance(e.target.value as RsvpSubmission["attendance"])}>
        {["Hadir", "Tidak Hadir", "Masih Ragu"].map(v => <option key={v}>{v}</option>)}
      </select>
      {attendance === "Hadir" && <><label htmlFor={`${id}-guests`}>Jumlah tamu</label><select id={`${id}-guests`} name="guests"><option value="1">1 Orang</option><option value="2">2 Orang</option></select></>}
      <button type="submit" className="w-full rounded-full bg-white px-6 py-3 text-black">{busy ? "Menyimpan…" : "Kirim konfirmasi"}</button>
    </fieldset>
    <p role="status" className="text-sm">{status}</p>
  </form>;
}

function Wishes({ initial, backend, editing }: { initial: Wish[]; backend?: InvitationBackend; editing: boolean }) {
  const [wishes, setWishes] = useState(initial);
  const [error, setError] = useState("");
  const mounted = useRef(false);
  const refresh = async () => {
    if (!backend || editing) return;
    try { const list = await backend.listWishes(); if (mounted.current) { setWishes(list); setError(""); } }
    catch { if (mounted.current) setError("Ucapan terbaru belum dapat dimuat."); }
  };
  useEffect(() => {
    mounted.current = true; setWishes(initial);
    void refresh();
    const off = !editing ? backend?.subscribe?.(() => { void refresh(); }) : undefined;
    return () => { mounted.current = false; off?.(); };
  }, [backend, editing, initial]);
  return <><RsvpForm backend={backend} editing={editing} onRefresh={refresh} />
    <h2 className="text-center font-display text-3xl">Wishes</h2>
    <p role="status">{error}</p>
    {error && <button type="button" onClick={() => void refresh()}>Muat ulang ucapan</button>}
    {!wishes.length && <p>Belum ada ucapan.</p>}
    <div className="pinvite-wishes space-y-3">{wishes.map((w, i) => <article key={`${w.name}-${i}`} className="rounded-2xl bg-white/[0.04] p-5 ring-1 ring-white/15">
      <h3>{w.name}</h3><small>{w.time}</small><p className="whitespace-pre-wrap break-words">{w.text}</p>
    </article>)}</div></>;
}

function CopyRow({ label, value, sub }: { label: string; value: string; sub?: string }) {
  const [done, setDone] = useState(false);
  const [error, setError] = useState("");
  return (
    <div className="space-y-2 rounded-3xl bg-white/[0.04] p-6 ring-1 ring-white/10">
      <Eyebrow>{label}</Eyebrow>
      <div className="font-display text-2xl text-white">{value}</div>
      {sub && <div className="text-[13px] text-white/60">{sub}</div>}
      <button
        onClick={async () => {
          try { await navigator.clipboard.writeText(value); setDone(true); setError(""); }
          catch { setDone(false); setError("Tidak dapat menyalin. Pilih dan salin teks di atas secara manual."); }
        }}
        className="inline-flex items-center gap-2 rounded-full bg-white/10 px-4 py-1.5 text-xs text-white ring-1 ring-white/20"
      >
        {done ? <Check size={13} /> : <Copy size={13} />} {done ? "Tersalin" : "Salin"}
      </button>
      <p role="status" className="text-sm">{error}</p>
    </div>
  );
}

/* ── main invitation content (scrollable column) ───────────────── */

function Content({ p, editing = false, backend }: { p: PinviteDianiCinematicProps; editing?: boolean; backend?: InvitationBackend }) {
  const publicActions = usePublicActions();
  const c = useCountdown(p.targetDate);
  const [lightbox, setLightbox] = useState<string | null>(null);

  return (
    <>
      <Panel 
        id="awal" 
        className={`relative flex flex-col justify-center overflow-hidden ${editing ? "min-h-full" : "min-h-screen"}`}
      >
        {/* Background Image Khusus */}
        <HeroSlides images={p.heroImages?.length ? p.heroImages : [p.heroBgImage || p.coverImage || ""]} />

        {/* Overlay Hitam Dominan */}
        <div className="pinvite-overlay pointer-events-none absolute inset-0 bg-gradient-to-b from-[#0c0b0a]/90 via-[#0c0b0a]/85 to-[#0c0b0a]" />

        {/* Konten Teks */}
        <div className="relative z-10 space-y-6">
          <Reveal>
            <div className="space-y-3 text-center">
              <Eyebrow>The Wedding of</Eyebrow>
              <h1 className="font-display text-4xl text-white md:text-5xl">
                {p.bride} &amp; {p.groom}
              </h1>
              <div className="text-[11px] uppercase tracking-[0.42em] text-white/60">
                {p.dateLong}
              </div>
            </div>
          </Reveal>

          <Reveal delay={0.2}>
            <p className="mx-auto mt-6 max-w-md text-center text-[13px] leading-relaxed text-white/75">
              {p.ayat}
            </p>
            <div className="mt-4 text-center text-xs font-medium text-white/90">
              {p.ayatRef}
            </div>
          </Reveal>
        </div>
      </Panel>

      {p.quote && (
        <Panel className="pinvite-quote bg-white/[0.02]">
          {p.quoteImage && <img loading="lazy" decoding="async" src={p.quoteImage} alt="" className="pinvite-panel-photo" />}
          <Reveal>
            <p className="text-center font-display text-2xl leading-relaxed text-white/85">{p.quote}</p>
            <div className="mt-4 text-center text-sm text-white/55">
              {p.bride} &amp; {p.groom}
            </div>
          </Reveal>
        </Panel>
      )}

      <Panel id="mempelai" className="space-y-6">
        <Reveal>
          <div className="text-center">
            <Eyebrow>Bride &amp; Groom</Eyebrow>
          </div>
        </Reveal>
        <CoupleCard role="The Bride" name={p.brideFull} parents={p.brideParents} ig={p.brideIg} photo={p.bridePhoto} />
        <CoupleCard role="The Groom" name={p.groomFull} parents={p.groomParents} ig={p.groomIg} photo={p.groomPhoto} />
      </Panel>

      <Panel id="story" className="pinvite-story space-y-6 bg-white/[0.02]">
        <Reveal>
          <div className="text-center font-display text-3xl text-white">Journey of Love</div>
        </Reveal>
        {p.stories.map((s, i) => (
          <Reveal key={i} delay={0.05 * i}>
            <div className="rounded-3xl bg-white/[0.04] p-6 ring-1 ring-white/10">
              <Eyebrow>{s.chapter}</Eyebrow>
              <div className="mt-2 font-display text-2xl text-white">{s.title}</div>
              <p className="mt-3 text-[13px] leading-relaxed text-white/60">{s.text}</p>
            </div>
          </Reveal>
        ))}
      </Panel>

      <Panel id="event" className="space-y-6">
        {p.heroBgImage && <img loading="lazy" decoding="async" src={p.heroBgImage} alt="" className="pinvite-panel-photo" />}
        <Reveal>
          <div className="text-center">
            <div className="font-display text-3xl text-white">Save The Date</div>
            {p.saveTheDateQuote && (
              <p className="mx-auto mt-4 max-w-md text-[13px] leading-relaxed text-white/60">{p.saveTheDateQuote}</p>
            )}
          </div>
        </Reveal>
        <Reveal>
          <div className="grid grid-cols-4 gap-3">
            {[
              { v: c.d, l: "Days" },
              { v: c.h, l: "Hours" },
              { v: c.m, l: "Minutes" },
              { v: c.s, l: "Seconds" },
            ].map((b) => (
              <div key={b.l} className="rounded-2xl bg-white/[0.05] py-4 text-center ring-1 ring-white/10">
                <div className="font-display text-2xl text-white">{String(b.v).padStart(2, "0")}</div>
                <div className="mt-1 text-[9px] uppercase tracking-[0.25em] text-white/50">{b.l}</div>
              </div>
            ))}
          </div>
        </Reveal>
        {p.calendarUrl && (
          <div className="text-center">
            <a
              href={p.calendarUrl}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-2 rounded-full bg-white px-6 py-3 text-xs uppercase tracking-[0.2em] text-black"
            >
              <Calendar size={14} /> Save The Date
            </a>
          </div>
        )}
        <EventCard title="Akad" e={p.akad} />
        <EventCard title="Resepsi" e={p.resepsi} />
      </Panel>

      {!!p.dresscodeColors?.length && (
        <Panel className="bg-white/[0.02]">
          <Reveal>
            <div className="text-center font-display text-3xl text-white">A Guide to Dress Code</div>
            <p className="mx-auto mt-3 max-w-md text-center text-[13px] text-white/60">
              Kami dengan hormat menganjurkan para tamu untuk mengenakan warna-warna ini pada hari istimewa kami.
            </p>
            <div className="mt-6 flex flex-wrap justify-center gap-3">
              {p.dresscodeColors.map((col) => (
                <span key={col} role="img" aria-label={`Warna ${col}`} title={col} className="h-12 w-12 rounded-full ring-1 ring-white/25" style={{ background: col }} />
              ))}
            </div>
          </Reveal>
        </Panel>
      )}

      {(p.photoboothUrl || p.liveStream?.url) && (
        <Panel className="space-y-6">
          {p.photoboothUrl && (
            <Reveal>
              <div className="rounded-3xl bg-white/[0.04] p-7 text-center ring-1 ring-white/10">
                <div className="font-display text-2xl text-white">Virtual Photobooth</div>
                <p className="mt-2 text-[13px] text-white/60">Bagikan kebahagiaan Anda dengan berfoto menggunakan bingkai eksklusif acara ini.</p>
                <a href={p.photoboothUrl} target="_blank" rel="noreferrer" className="mt-4 inline-flex items-center gap-2 rounded-full bg-white/10 px-5 py-2 text-xs text-white ring-1 ring-white/20">
                  <Camera size={13} /> Mulai Berfoto
                </a>
              </div>
            </Reveal>
          )}
          {p.liveStream?.url && (
            <Reveal>
              <div className="rounded-3xl bg-white/[0.04] p-7 text-center ring-1 ring-white/10">
                <div className="font-display text-2xl text-white">Wedding Live Streaming</div>
                <div className="mt-2 text-sm text-white/75">{p.liveStream.date}</div>
                <div className="text-sm text-white/75">{p.liveStream.time}</div>
                <p className="mt-2 text-[13px] text-white/60">Momen bahagia prosesi pernikahan akan kami tayangkan secara virtual.</p>
                <a href={p.liveStream.url} target="_blank" rel="noreferrer" className="mt-4 inline-flex items-center gap-2 rounded-full bg-white/10 px-5 py-2 text-xs text-white ring-1 ring-white/20">
                  <Radio size={13} /> Live Streaming
                </a>
              </div>
            </Reveal>
          )}
        </Panel>
      )}

      <Panel id="rsvp" className="space-y-6 bg-white/[0.02]">
        <Reveal>
          <div className="text-center">
            <div className="font-display text-3xl text-white">RSVP</div>
            <p className="mx-auto mt-3 max-w-md text-[13px] text-white/60">
              Bagi tamu undangan yang akan hadir, silakan kirimkan konfirmasi kehadiran melalui form berikut.
            </p>
          </div>
        </Reveal>
        {publicActions ? <a href="#guest-actions" className="inline-block rounded-full border border-white/40 px-5 py-3 underline">Konfirmasi kehadiran & ucapan</a> : <Wishes initial={p.wishes} backend={backend} editing={editing} />}
      </Panel>

      <Panel id="gallery" className="space-y-6">
        <Reveal>
          <div className="text-center font-display text-3xl text-white">Gallery</div>
          {p.galleryQuote && <p className="mx-auto mt-3 max-w-md text-center text-[13px] italic text-white/55">{p.galleryQuote}</p>}
        </Reveal>
        {p.galleryVideoUrl && <video controls preload="none" playsInline className="w-full rounded-2xl" aria-label="Video pernikahan" src={p.galleryVideoUrl} />}
        <div className="grid grid-cols-2 gap-3">
          {p.gallery.map((src, i) => (
            <Reveal key={i} delay={0.03 * i}>
              <button aria-label={`Buka foto ${i + 1}`} onClick={() => setLightbox(src)} className="block w-full overflow-hidden rounded-2xl">
                <img loading="lazy" decoding="async" src={src} alt={`Foto galeri ${i + 1}`} className="aspect-[3/4] w-full object-cover transition duration-700 hover:scale-105" />
              </button>
            </Reveal>
          ))}
        </div>
      </Panel>

      <Panel id="gift" className="space-y-4 bg-white/[0.02]">
        <Reveal>
          <div className="text-center">
            <div className="font-display text-3xl text-white">Wedding Gift</div>
            <p className="mx-auto mt-3 max-w-md text-[13px] text-white/60">
              Tanpa mengurangi rasa hormat, bagi tamu yang ingin mengirimkan hadiah dapat mengirimkannya melalui:
            </p>
          </div>
        </Reveal>
        {p.accounts.map((a) => (
          <Reveal key={a.number}>
            <CopyRow label={a.bank} value={a.number} sub={a.name} />
          </Reveal>
        ))}
        {p.giftAddress && (
          <Reveal>
            <CopyRow label="Kirim Hadiah" value={p.giftAddress} sub={p.giftName} />
          </Reveal>
        )}
        {p.giftWhatsApp && <GiftConfirmation phone={p.giftWhatsApp} />}
        {!!p.giftRegistry?.length && (
          <div className="grid grid-cols-3 gap-3 pt-2">
            {p.giftRegistry.map((g) => (
              <div key={g.title} className="overflow-hidden rounded-2xl bg-white/[0.04] ring-1 ring-white/10">
                <img loading="lazy" decoding="async" src={g.image} alt={g.title} className="aspect-square w-full object-cover" />
                <div className="p-3 text-center">
                  <div className="text-xs text-white/80">{g.title}</div>
                  <div className="text-[11px] text-white/50">{g.price}</div>
                </div>
              </div>
            ))}
          </div>
        )}
      </Panel>

      <Panel className="text-center">
        <Reveal>
          <div className="font-display text-3xl text-white">Thank You For Your Attendance</div>
          <p className="mx-auto mt-4 max-w-md text-[13px] leading-relaxed text-white/60">
            Merupakan suatu kebahagiaan dan kehormatan bagi kami apabila Bapak/Ibu/Saudara/i berkenan hadir di hari bahagia kami.
          </p>
          <div className="mt-8 font-display text-4xl text-white">
            {p.bride} &amp; {p.groom}
          </div>
          <div className="mt-10 text-[10px] uppercase tracking-[0.35em] text-white/35">
            Digital Wedding Invitation · {displayTemplateBrand(p.brand)}
          </div>
        </Reveal>
      </Panel>

      <GalleryDialog src={lightbox} gallery={p.gallery} onChange={setLightbox} />
    </>
  );
}

function HeroSlides({ images }: { images: string[] }) {
  const [index, setIndex] = useState(0);
  const selected = index % images.length;
  return <div className="pinvite-slides">
    <img src={images[selected]} alt="" decoding="async" />
    {images.length > 1 && <div className="pinvite-slide-controls" aria-label="Foto pembuka">
      {images.map((_, i) => <button type="button" key={i} aria-label={`Tampilkan foto ${i + 1}`} aria-pressed={selected === i} onClick={() => setIndex(i)}>{i + 1}</button>)}
    </div>}
  </div>;
}

function GiftConfirmation({ phone }: { phone: string }) {
  const id = useId();
  const [name, setName] = useState("");
  const [gift, setGift] = useState("");
  if (!/^\d{8,15}$/.test(phone)) return null;
  const message = `Halo, saya ${name.trim()}. Ingin mengonfirmasi hadiah: ${gift.trim()}.`;
  return <div className="pinvite-form space-y-3">
    <h3>Konfirmasi hadiah</h3>
    <label htmlFor={`${id}-sender`}>Nama pengirim</label><input id={`${id}-sender`} value={name} maxLength={100} onChange={e => setName(e.target.value)} />
    <label htmlFor={`${id}-gift`}>Keterangan hadiah</label><input id={`${id}-gift`} value={gift} maxLength={300} onChange={e => setGift(e.target.value)} />
    <p className="text-sm">Buka WhatsApp lalu periksa dan kirim pesan ke penyelenggara.</p>
    {name.trim() && gift.trim() && <a className="inline-block rounded-full bg-white px-6 py-3 text-black" href={`https://wa.me/${phone}?text=${encodeURIComponent(message)}`} target="_blank" rel="noreferrer">Konfirmasi via WhatsApp</a>}
  </div>;
}

function GalleryDialog({ src, gallery, onChange }: { src: string | null; gallery: string[]; onChange: (src: string | null) => void }) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const dialog = ref.current;
    if (src && dialog && !dialog.open) dialog.showModal();
    if (!src && dialog?.open) dialog.close();
  }, [src]);
  const move = (delta: number) => {
    if (src && gallery.length) onChange(gallery[(gallery.indexOf(src) + delta + gallery.length) % gallery.length]);
  };
  return <dialog ref={ref} aria-label="Galeri foto" className="pinvite-lightbox" onCancel={() => onChange(null)}
    onClick={e => { if (e.target === e.currentTarget) onChange(null); }}
    onKeyDown={e => { if (e.key === "ArrowRight") move(1); if (e.key === "ArrowLeft") move(-1); }}>
    <button type="button" autoFocus onClick={() => onChange(null)}>Tutup ×</button>
    {src && <img src={src} alt={`Foto pernikahan ${gallery.indexOf(src) + 1}`} />}
    <div><button type="button" onClick={() => move(-1)}>← Sebelumnya</button><span aria-live="polite">{src ? gallery.indexOf(src) + 1 : 0} / {gallery.length}</span><button type="button" onClick={() => move(1)}>Berikutnya →</button></div>
  </dialog>;
}

/* ── root ──────────────────────────────────────────────────────── */

export function PinviteDianiCinematic({ data, editing = false, backend }: { data?: Partial<PinviteDianiCinematicProps>; editing?: boolean; backend?: InvitationBackend }) {
  const p: PinviteDianiCinematicProps = { ...defaultPinviteDianiCinematicProps, ...(data || {}), akad: {...defaultPinviteDianiCinematicProps.akad, ...data?.akad}, resepsi: {...defaultPinviteDianiCinematicProps.resepsi, ...data?.resepsi} };
  const previewView = usePreviewView();
  const changePreviewView = usePreviewViewChange();
  const embedded = editing || !!previewView;
  const [localOpened, setLocalOpened] = useState(false);
  const opened = previewView ? previewView === "content" : localOpened;
  const setOpened = (next: boolean) => {
    if (previewView && changePreviewView) changePreviewView(next ? "content" : "cover");
    else setLocalOpened(next);
  };
  const [playing, setPlaying] = useState(false);
  const [musicError, setMusicError] = useState("");
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const scroller = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (scroller.current) scroller.current.inert = !opened;
    if (opened) scroller.current?.focus({ preventScroll: true });
  }, [opened]);
  useEffect(() => {
    if ((!opened || embedded) && audioRef.current) audioRef.current.pause();
  }, [opened, embedded]);

  // 1. Memaksa play secara synchronous saat tombol klik ditekan
  const handleOpenInvitation = () => {
    setOpened(true);
    const el = audioRef.current;
    if (el && !embedded) {
      el.muted = false; // Memastikan audio tidak di-mute
      el.currentTime = 0; // Reset ke awal
      const playPromise = el.play();
      if (playPromise !== undefined) {
        playPromise
          .then(() => {
            setPlaying(true); setMusicError("");
          })
          .catch(() => {
            setMusicError("Musik belum dapat diputar. Coba tombol putar musik.");
          });
      }
    }
  };

  const toggleMusic = () => {
    const el = audioRef.current;
    if (!el) return;

    if (el.paused) {
      el.play()
        .then(() => { setPlaying(true); setMusicError(""); })
        .catch(() => setMusicError("Musik tidak dapat diputar. Silakan coba lagi."));
    } else {
      el.pause();
      setPlaying(false);
    }
  };


  return (
    <MotionConfig reducedMotion="user"><div style={previewView ? {height:"100dvh",position:"relative",overflow:"hidden"} : undefined} className={`pinvite ${embedded ? "pinvite-editor" : "pinvite-public"} relative w-full bg-[#0c0b0a] text-white ${embedded ? "flex h-full min-h-0 flex-col overflow-hidden" : ""}`}>
      {editing && !previewView && (
        <div className="relative z-[90] flex shrink-0 items-center gap-1 border-b border-white/15 bg-[#0c0b0a]/95 px-2 py-1 text-[10px] uppercase tracking-widest backdrop-blur">
          <button
            type="button"
            onPointerDown={(e) => e.stopPropagation()}
            onClick={() => setOpened(false)}
            className={`rounded-full px-2 py-0.5 ${!opened ? "bg-white text-[#0c0b0a]" : "text-white/70 hover:bg-white/10"}`}
          >Cover</button>
          <button
            type="button"
            onPointerDown={(e) => e.stopPropagation()}
            onClick={() => setOpened(true)}
            className={`rounded-full px-2 py-0.5 ${opened ? "bg-white text-[#0c0b0a]" : "text-white/70 hover:bg-white/10"}`}
          >Isi Undangan</button>
        </div>
      )}
      {/* 2. Tag Audio disesuaikan */}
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

      {/* Foto samping adalah bagian dari tata letak publik; di editor konten memakai lebar kanvas penuh. */}
      {!embedded && <div className="fixed inset-y-0 left-0 z-0 w-full lg:w-[58%]">
        <img src={p.sideImage} alt="" className="h-full w-full object-cover" />
        <div className="absolute inset-0 bg-gradient-to-r from-black/45 via-black/25 to-[#0c0b0a] lg:to-[#0c0b0a]/95" />
        <div className="absolute bottom-10 left-8 hidden lg:block">
          <div className="text-[10px] uppercase tracking-[0.45em] text-white/60">The Wedding of</div>
          <div className="mt-2 font-display text-5xl text-white">
            {p.bride} &amp; {p.groom}
          </div>
        </div>
      </div>}

      {/* Kolom informasi */}
      <div
        ref={scroller}
        tabIndex={-1}
        role="main"
        aria-label="Isi undangan"
        className={embedded
          ? "pinvite-scroll relative z-10 min-h-0 w-full flex-1 overflow-y-auto overscroll-contain bg-[#0c0b0a]"
          : "pinvite-scroll relative z-10 ml-auto w-full bg-[#0c0b0a]/95 lg:w-[45%]"}
      >
        <Content p={p} editing={embedded} backend={backend} />
      </div>

      {/* Kontrol Navigasi & Musik */}
      {opened && (
        <>
          <NavMenu scroller={scroller} />
          {p.musicSrc && !embedded && <MusicButton playing={playing} onToggle={toggleMusic} title={p.musicTitle} editing={editing} />}
        </>
      )}

      {opened && musicError && <p role="status" className="pinvite-audio-status">{musicError}</p>}
      {/* Cover Layer */}
      <AnimatePresence>
        {!opened && <Cover p={p} onOpen={handleOpenInvitation} editing={embedded} />}
      </AnimatePresence>
    </div></MotionConfig>
  );
}