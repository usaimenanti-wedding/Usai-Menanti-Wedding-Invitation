import { displayTemplateBrand } from "@/lib/kb/catalogMetadata";
import { usePublicActions } from "@/components/public/PreviewView";
import { GuestName } from "@/components/public/GuestName";
import { usePreviewView, usePreviewViewChange } from "@/components/public/PreviewView";
import { useEffect, useRef, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Copy,
  MapPin,
  Calendar,
  Pause,
  Play,
  Instagram,
  X,
  Menu,
  Camera,
  Radio,
  Check,
} from "lucide-react";

/* ────────────────────────────────────────────────────────────────
   Template "Ayu & Dimas" — undangan sinematik Usai Menanti
   Cover full screen → Buka Undangan → layout split:
   foto mempelai FIXED di kiri (tidak ikut scroll),
   kolom kanan berisi seluruh informasi undangan yang bisa discroll.
   ──────────────────────────────────────────────────────────────── */

export interface AyuDimasProps {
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

export const defaultAyuDimasProps: AyuDimasProps = {
  guestName: "Tamu Undangan",
  coverImage: "/template-photos/ayu-dimas/couple.jpg",
  sideImage: "/template-photos/ayu-dimas/couple.jpg",
  groom: "Dimas",
  bride: "Ayu",
  heroBgImage: "/template-photos/ayu-dimas/walk.jpg",
  groomFull: "Dimas Sagara Adhiyaksa",
  brideFull: "Ayu Alisha Nadhifa",
  groomParents: "Anak pertama dari\nNama Bapak\n& Nama Ibu",
  brideParents: "Anak kedua dari\nNama Ayah\n& Nama Ibu",
  groomIg: "",
  brideIg: "",
  groomPhoto: "/template-photos/ayu-dimas/groom.jpg",
  bridePhoto: "/template-photos/ayu-dimas/bride.jpg",
  dateLong: "28 February 2027",
  targetDate: "2027-02-28T08:00:00",
  ayat:
    "Dan di antara tanda-tanda kekuasaan-Nya ialah Dia menciptakan untukmu pasangan hidup dari jenismu sendiri supaya kamu mendapat ketenangan hati dan dijadikan-Nya kasih sayang di antara kamu. Sesungguhnya pada yang demikian itu benar-benar terdapat tanda-tanda bagi kaum yang berfikir.",
  ayatRef: "QS. Ar-rum : 21",
  quote:
    "“My heart is stronger now that you're in it.” - The Secret World Of Arrietty",
  quoteImage: "/template-photos/ayu-dimas/walk.jpg",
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
    "https://www.google.com/calendar/render?action=TEMPLATE&text=The+Wedding+of+Ayu+%26+Dimas&dates=20270228T080000/20270228T130000",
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
  photoboothUrl: "#",
  liveStream: { date: "Sunday, 28 February 2027", time: "08.00 - 13.00 WIB", url: "#" },
  wishes: [
    { name: "Nanda", time: "7 months", text: "Selamat atas langkah barunya. Semoga kalian selalu menjadi versi terbaik dari diri sendiri saat bersama-sama." },
    { name: "Keke", time: "7 months", text: "Selamat menempuh hidup baru. Semoga cinta kalian menjadi penyejuk hati bagi satu sama lain di kala lelah." },
    { name: "Fina & Agam", time: "7 months", text: "congratssss bestiee, semoga happy terus!" },
    { name: "Ghani & Vita", time: "7 months", text: "Selamattt semoga banyak kebahagiaan buat Ayu dan Dimas!!" },
  ],
  gallery: [
    "/template-photos/ayu-dimas/couple.jpg",
    "/template-photos/ayu-dimas/walk.jpg",
    "/template-photos/ayu-dimas/bride.jpg",
    "/template-photos/ayu-dimas/groom.jpg",
  ],
  galleryQuote:
    "“I was created in time to fill your time, and I use all the time in my life to love you.”",
  accounts: [
    { bank: "BCA", number: "572570XXXX", name: "Dimas Sagara Adhiyaksa" },
    { bank: "BSI", number: "451234567XXXXX", name: "Ayu Alisha Nadhifa" },
  ],
  giftName: "Ayu Alisha Nadhifa",
  giftAddress:
    "Summarecon, Cluster Bluebell No. 11, Harapan Mulya, Kec. Medan Satria, Kota Bekasi 17143",
  giftRegistry: [
    { image: "https://images.unsplash.com/photo-1505693416388-ac5ce068fe85?w=600", title: "Lemari", price: "Rp799.000" },
    { image: "https://images.unsplash.com/photo-1556910103-1c02745aae4d?w=600", title: "Dispenser", price: "Rp999.000" },
    { image: "https://images.unsplash.com/photo-1595428774223-ef52624120d2?w=600", title: "Handuk", price: "Rp249.000" },
  ],
  musicSrc: "/template-audio/ayu-dimas/bergema-sampai-selamanya.m4a",
  musicTitle: "Nadhif Basalamah — Bergema Sampai Selamanya",
  brand: "Usai Menanti",
};

/* ── helpers ───────────────────────────────────────────────────── */

function useCountdown(target: string) {
  const [now, setNow] = useState<number | null>(null);
  useEffect(() => {
    setNow(Date.now());
    const t = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(t);
  }, []);
  const diff = Math.max(0, new Date(target).getTime() - (now ?? new Date(target).getTime()));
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
    <section id={id} className={`px-7 py-20 md:px-14 ${className}`}>
      {children}
    </section>
  );
}

const NAV = [
  { id: "awal", label: "Pembuka" },
  { id: "mempelai", label: "Bride & Groom" },
  { id: "event", label: "Wedding Event" },
  { id: "rsvp", label: "RSVP" },
  { id: "gallery", label: "Gallery" },
  { id: "gift", label: "Gift" },
];

/* ── cover ─────────────────────────────────────────────────────── */

function Cover({ p, onOpen, editing = false}: { p: AyuDimasProps; onOpen: () => void; editing?: boolean; }) {
  return (
    <motion.div
      exit={{ opacity: 0, scale: 1.04 }}
      transition={{ duration: 0.9, ease: [0.7, 0, 0.3, 1] }}
      className={`${editing ? "absolute" : "fixed"} inset-0 z-[80] overflow-hidden bg-black`}
    >
      <img src={p.coverImage} alt="" className="absolute inset-0 h-full w-full object-cover opacity-80" />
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
            <GuestName />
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
  const [open, setOpen] = useState(false);
  const go = (id: string) => {
    setOpen(false);
    const root = scroller.current;
    const el = root?.querySelector(`#${id}`) as HTMLElement | null;
    if (el && root) root.scrollTo({ top: el.offsetTop - 12, behavior: "smooth" });
    else el?.scrollIntoView({ behavior: "smooth" });
  };
  return (
    <>
      <button
        onClick={() => setOpen(true)}
        aria-label="Menu undangan"
        className="fixed right-6 top-6 z-[70] grid h-12 w-12 place-items-center rounded-2xl bg-white/10 text-white ring-1 ring-white/25 backdrop-blur transition hover:bg-white/20"
      >
        <Menu size={18} />
      </button>
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[80] bg-black/85 backdrop-blur-sm"
          >
            <button onClick={() => setOpen(false)} className="absolute right-6 top-6 grid h-12 w-12 place-items-center rounded-2xl text-white ring-1 ring-white/25">
              <X size={18} />
            </button>
            <nav className="flex h-full flex-col items-center justify-center gap-6">
              {NAV.map((n, i) => (
                <motion.button
                  key={n.id}
                  initial={{ opacity: 0, y: 16 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.05 * i }}
                  onClick={() => go(n.id)}
                  className="font-display text-3xl text-white/80 transition hover:text-white"
                >
                  {n.label}
                </motion.button>
              ))}
            </nav>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}

/* ── content blocks ────────────────────────────────────────────── */

function CoupleCard({ role, name, parents, ig, photo }: { role: string; name: string; parents: string; ig?: string; photo: string }) {
  return (
    <Reveal>
      <div className="mx-auto w-full max-w-[480px] overflow-hidden rounded-3xl bg-white/[0.04] ring-1 ring-white/10">
        <img src={photo} alt={name} className="block aspect-[4/5] w-full object-cover object-top" />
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

function EventCard({ title, e }: { title: string; e: AyuDimasProps["akad"] }) {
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

function RsvpForm() {
  const [sent, setSent] = useState(false);
  return sent ? (
    <div className="rounded-3xl bg-white/[0.04] p-7 text-center text-sm text-white/70 ring-1 ring-white/10">
      Terima kasih, konfirmasi kehadiran kamu sudah kami terima.
    </div>
  ) : (
    <form
      onSubmit={(ev) => {
        ev.preventDefault();
        setSent(true);
      }}
      className="space-y-3 rounded-3xl bg-white/[0.04] p-7 ring-1 ring-white/10"
    >
      {["Nama", "Ucapan & Doa"].map((l) =>
        l === "Nama" ? (
          <input key={l} required placeholder="Nama" className="w-full rounded-xl bg-white/5 px-4 py-3 text-sm text-white placeholder:text-white/35 outline-none ring-1 ring-white/15 focus:ring-white/40" />
        ) : (
          <textarea key={l} rows={3} placeholder="Ucapan & Doa" className="w-full rounded-xl bg-white/5 px-4 py-3 text-sm text-white placeholder:text-white/35 outline-none ring-1 ring-white/15 focus:ring-white/40" />
        ),
      )}
      <select className="w-full rounded-xl bg-white/5 px-4 py-3 text-sm text-white outline-none ring-1 ring-white/15">
        {["Hadir", "Tidak Hadir", "Masih Ragu"].map((o) => (
          <option key={o} className="text-black">{o}</option>
        ))}
      </select>
      <select className="w-full rounded-xl bg-white/5 px-4 py-3 text-sm text-white outline-none ring-1 ring-white/15">
        {["1 Orang", "2 Orang"].map((o) => (
          <option key={o} className="text-black">{o}</option>
        ))}
      </select>
      <button className="w-full rounded-full bg-white px-6 py-3 text-sm text-black transition hover:bg-white/90">Kirim</button>
    </form>
  );
}

function CopyRow({ label, value, sub }: { label: string; value: string; sub?: string }) {
  const [done, setDone] = useState(false);
  return (
    <div className="space-y-2 rounded-3xl bg-white/[0.04] p-6 ring-1 ring-white/10">
      <Eyebrow>{label}</Eyebrow>
      <div className="font-display text-2xl text-white">{value}</div>
      {sub && <div className="text-[13px] text-white/60">{sub}</div>}
      <button
        onClick={() => {
          navigator.clipboard?.writeText(value);
          setDone(true);
          setTimeout(() => setDone(false), 1600);
        }}
        className="inline-flex items-center gap-2 rounded-full bg-white/10 px-4 py-1.5 text-xs text-white ring-1 ring-white/20"
      >
        {done ? <Check size={13} /> : <Copy size={13} />} {done ? "Tersalin" : "Salin"}
      </button>
    </div>
  );
}

/* ── main invitation content (scrollable column) ───────────────── */

function Content({ p, editing = false }: { p: AyuDimasProps; editing?: boolean }) {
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
        <img 
          src={p.heroBgImage || p.coverImage} 
          alt="Hero Background" 
          className="absolute inset-0 h-full w-full object-cover" 
        />

        {/* Overlay Hitam Dominan */}
        <div className="absolute inset-0 bg-gradient-to-b from-[#0c0b0a]/90 via-[#0c0b0a]/85 to-[#0c0b0a]" />

        {/* Konten Teks */}
        <div className="relative z-10 space-y-6">
          <Reveal>
            <div className="space-y-3 text-center">
              <Eyebrow>The Wedding of</Eyebrow>
              <div className="font-display text-4xl text-white md:text-5xl">
                {p.bride} &amp; {p.groom}
              </div>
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
        <Panel className="bg-white/[0.02]">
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

      <Panel className="space-y-6 bg-white/[0.02]">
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
            <div className="mt-6 flex justify-center gap-3">
              {p.dresscodeColors.map((col) => (
                <span key={col} className="h-12 w-12 rounded-full ring-1 ring-white/25" style={{ background: col }} />
              ))}
            </div>
          </Reveal>
        </Panel>
      )}

      {(p.photoboothUrl || p.liveStream) && (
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
          {p.liveStream && (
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

      {publicActions ? <div id="rsvp" className="p-6 text-center"><a href="#guest-actions" className="underline">Konfirmasi kehadiran & ucapan</a></div> : (
      <Panel id="rsvp" className="space-y-6 bg-white/[0.02]">
        <Reveal>
          <div className="text-center">
            <div className="font-display text-3xl text-white">RSVP</div>
            <p className="mx-auto mt-3 max-w-md text-[13px] text-white/60">
              Bagi tamu undangan yang akan hadir, silakan kirimkan konfirmasi kehadiran melalui form berikut.
            </p>
          </div>
        </Reveal>
        <Reveal><RsvpForm /></Reveal>
        <Reveal>
          <div className="text-center font-display text-2xl text-white">Wishes</div>
        </Reveal>
        <div className="space-y-3">
          {p.wishes.map((w, i) => (
            <Reveal key={i} delay={0.04 * i}>
              <div className="rounded-2xl bg-white/[0.04] p-5 ring-1 ring-white/10">
                <div className="flex items-baseline justify-between">
                  <div className="text-sm text-white">{w.name}</div>
                  <div className="text-[10px] uppercase tracking-widest text-white/40">{w.time}</div>
                </div>
                <p className="mt-2 text-[13px] leading-relaxed text-white/60">{w.text}</p>
              </div>
            </Reveal>
          ))}
        </div>
      </Panel>
      )}

      <Panel id="gallery" className="space-y-6">
        <Reveal>
          <div className="text-center font-display text-3xl text-white">Gallery</div>
          {p.galleryQuote && <p className="mx-auto mt-3 max-w-md text-center text-[13px] italic text-white/55">{p.galleryQuote}</p>}
        </Reveal>
        <div className="grid grid-cols-2 gap-3">
          {p.gallery.map((src, i) => (
            <Reveal key={i} delay={0.03 * i}>
              <button onClick={() => setLightbox(src)} className="block w-full overflow-hidden rounded-2xl">
                <img src={src} alt="" className="aspect-[3/4] w-full object-cover transition duration-700 hover:scale-105" />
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
        {!!p.giftRegistry?.length && (
          <div className="grid grid-cols-3 gap-3 pt-2">
            {p.giftRegistry.map((g) => (
              <div key={g.title} className="overflow-hidden rounded-2xl bg-white/[0.04] ring-1 ring-white/10">
                <img src={g.image} alt={g.title} className="aspect-square w-full object-cover" />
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

      <AnimatePresence>
        {lightbox && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setLightbox(null)}
            className="fixed inset-0 z-[95] grid place-items-center bg-black/90 p-6"
          >
            <img src={lightbox} alt="" className="max-h-[85vh] max-w-full rounded-2xl object-contain" />
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}

/* ── root ──────────────────────────────────────────────────────── */

export function AyuDimas({ data, editing = false }: { data?: Partial<AyuDimasProps>; editing?: boolean }) {
  const p: AyuDimasProps = { ...defaultAyuDimasProps, ...(data || {}),
    musicSrc: !data?.musicSrc || data.musicSrc === "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3" ? defaultAyuDimasProps.musicSrc : data.musicSrc,
    musicTitle: !data?.musicSrc || data.musicSrc === "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3" ? defaultAyuDimasProps.musicTitle : data.musicTitle,
    akad: {...defaultAyuDimasProps.akad, ...data?.akad}, resepsi: {...defaultAyuDimasProps.resepsi, ...data?.resepsi} };
  const previewView = usePreviewView();
  const changePreviewView = usePreviewViewChange();
  const [localOpened, setLocalOpened] = useState(false);
  const opened = previewView ? previewView === "content" : localOpened;
  const setOpened = (next: boolean) => { if (previewView && changePreviewView) changePreviewView(next ? "content" : "cover"); else setLocalOpened(next); };
  const [playing, setPlaying] = useState(false);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const scroller = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!opened || editing) audioRef.current?.pause();
  }, [opened, editing]);

  // 1. Memaksa play secara synchronous saat tombol klik ditekan
  const handleOpenInvitation = () => {
    setOpened(true);
    const el = audioRef.current;
    if (el && !editing) {
      el.muted = false; // Memastikan audio tidak di-mute
      el.currentTime = 0; // Reset ke awal
      const playPromise = el.play();
      if (playPromise !== undefined) {
        playPromise
          .then(() => {
            setPlaying(true);
          })
          .catch((err) => {
            console.error("Gagal memutar lagu:", err);
          });
      }
    }
  };

  const toggleMusic = () => {
    const el = audioRef.current;
    if (!el) return;

    if (el.paused) {
      el.play()
        .then(() => setPlaying(true))
        .catch((err) => console.error("Gagal toggle play:", err));
    } else {
      el.pause();
      setPlaying(false);
    }
  };


  return (
    <div style={previewView ? { position: "relative", height: "100dvh", overflow: "hidden" } : undefined} className={`relative w-full bg-[#0c0b0a] text-white ${editing || !!previewView ? "flex h-full min-h-0 flex-col overflow-hidden" : ""}`}>
      {editing && (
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
          preload="metadata"
          playsInline // PENTING: Untuk iOS Safari agar tidak mentok
          onPlay={() => setPlaying(true)}
          onPause={() => setPlaying(false)}
          onError={(e) => {
    console.error("URL Musik tidak valid atau tidak dapat dimuat:", p.musicSrc);
    setPlaying(false);
  }}
        />
      )}

      {/* Foto samping adalah bagian dari tata letak publik; di editor konten memakai lebar kanvas penuh. */}
      {!editing && !previewView && <div className="fixed inset-y-0 left-0 z-0 w-full lg:w-[58%]">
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
        className={(editing || !!previewView)
          ? "relative z-10 min-h-0 w-full flex-1 overflow-y-auto overscroll-contain bg-[#0c0b0a]"
          : "relative z-10 ml-auto w-full bg-[#0c0b0a]/92 backdrop-blur-sm lg:w-[42%]"}
      >
        <Content p={p} editing={editing || !!previewView} />
      </div>

      {/* Kontrol Navigasi & Musik */}
      {opened && (
        <>
          {!editing && !previewView && <NavMenu scroller={scroller} />}
          {!editing && <MusicButton playing={playing} onToggle={toggleMusic} title={p.musicTitle} editing={editing} />}
        </>
      )}

      {/* Cover Layer */}
      <AnimatePresence>
        {!opened && <Cover p={p} onOpen={handleOpenInvitation} editing={editing || !!previewView} />}
      </AnimatePresence>
    </div>
  );
}