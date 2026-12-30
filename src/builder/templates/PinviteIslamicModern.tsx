import { usePublicActions } from "@/components/public/PreviewView";
import { usePreviewView, usePreviewViewChange } from "@/components/public/PreviewView";
import { GuestName } from "@/components/public/GuestName";
import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Copy,
  MapPin,
  Calendar,
  Heart,
  Instagram,
  ChevronLeft,
  ChevronRight,
  X,
  Navigation,
  ArrowUp,
  Send,
  Check,
  Play,
  Gift,
  Eye,
  EyeOff,
} from "lucide-react";

type Ev = { date: string; time: string; venue: string; address: string; mapsUrl: string };
type Wish = {
  name: string;
  time: string;
  text: string;
  emoji?: string;
  status?: "approved" | "pending" | "hidden";
  reactions?: Record<string, number>;
};

export interface PinviteProps {
  guestName?: string;
  coverImage?: string;
  coverVideo?: string;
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
  dateShort: string;
  year: string;
  targetDate: string;
  ayat?: string;
  ayatArab?: string;
  ayatRef?: string;
  intro?: string;
  stories: { title: string; text: string }[];
  akad: Ev;
  resepsi: Ev;
  gallery: { src: string; cat: "Prewedding" | "Portrait" | "Candid" }[];
  galleryVideo?: { poster: string; src: string };
  rsvpDeadline: string; // ISO date
  wishes: Wish[];
  accounts: { bank: string; number: string; name: string }[];
  qris?: string;
  giftAddress?: string;
  closingText?: string;
  doa?: string;
  closingPhoto?: string;
}

export const defaultPinviteIslamicModernProps: PinviteProps = {
  guestName: "Tamu Undangan",
  coverImage: "https://images.unsplash.com/photo-1519741497674-611481863552?w=1600&q=80",
  groom: "Gilang",
  bride: "Delia",
  groomFull: "Gilang Baskara, S.T.",
  brideFull: "Delia Yasmine, S.Ds.",
  groomParents: "Putra pertama dari\nBapak Herri Susanto\n&\nIbu Herlina",
  brideParents: "Putri pertama dari\nBapak Burhanudin\n&\nIbu Fatmawati",
  groomIg: "gilangbs",
  brideIg: "dellys",
  groomPhoto: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=900&q=80",
  bridePhoto: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=900&q=80",
  dateLong: "Minggu, 28 Februari 2027",
  dateShort: "28 · 02 · 2027",
  year: "2027",
  targetDate: "2027-02-28T08:00:00",
  ayatArab:
    "وَمِنْ ءَايَٰتِهِۦٓ أَنْ خَلَقَ لَكُم مِّنْ أَنفُسِكُمْ أَزْوَٰجًا لِّتَسْكُنُوٓا۟ إِلَيْهَا وَجَعَلَ بَيْنَكُم مَّوَدَّةً وَرَحْمَةً",
  ayat: "Dan di antara tanda-tanda kekuasaan-Nya ialah Dia menciptakan pasangan untukmu dari jenismu sendiri, agar kamu merasa tenteram kepadanya, dan dijadikan-Nya di antaramu rasa kasih dan sayang.",
  ayatRef: "Q.S. Ar-Rum: 21",
  intro:
    "Dengan memohon rahmat dan ridha Allah SWT, kami mengundang Bapak/Ibu/Saudara/i untuk menghadiri dan memberikan doa restu pada pernikahan kami.",
  stories: [
    {
      title: "How We Met",
      text: "Bermula dari satu acara kajian kampus, dua orang asing saling bertukar salam dan tak menyangka takdir sedang bekerja.",
    },
    {
      title: "Our First Date",
      text: "Secangkir kopi, obrolan panjang tentang mimpi, dan senja yang terasa terlalu singkat di sebuah kedai kecil.",
    },
    {
      title: "The Proposal",
      text: "Dengan restu keluarga dan bismillah, Gilang datang membawa niat baik untuk meminang Delia.",
    },
    {
      title: "Our Wedding",
      text: "Kini kami melangkah ke jenjang yang sakral, dan ingin berbagi kebahagiaan bersama Anda.",
    },
  ],
  akad: {
    date: "Minggu, 28 Februari 2027",
    time: "08.00 – 10.00 WIB",
    venue: "Masjid Agung Al-Ikhlas",
    address: "Jl. Asia Afrika No. 12, Bandung, Jawa Barat",
    mapsUrl: "https://maps.google.com/?q=Masjid+Agung+Bandung",
  },
  resepsi: {
    date: "Minggu, 28 Februari 2027",
    time: "11.00 – 14.00 WIB",
    venue: "Grand Ballroom Savoy",
    address: "Jl. Braga No. 45, Bandung, Jawa Barat",
    mapsUrl: "https://maps.google.com/?q=Braga+Bandung",
  },
  gallery: [
    {
      src: "https://images.unsplash.com/photo-1511285560929-80b456fea0bc?w=800&q=80",
      cat: "Prewedding",
    },
    {
      src: "https://images.unsplash.com/photo-1519225421980-715cb0215aed?w=800&q=80",
      cat: "Portrait",
    },
    {
      src: "https://images.unsplash.com/photo-1465495976277-4387d4b0b4c6?w=800&q=80",
      cat: "Candid",
    },
    {
      src: "https://images.unsplash.com/photo-1523438885200-e635ba2c371e?w=800&q=80",
      cat: "Prewedding",
    },
    {
      src: "https://images.unsplash.com/photo-1537633552985-df8429e8048b?w=800&q=80",
      cat: "Portrait",
    },
    {
      src: "https://images.unsplash.com/photo-1469371670807-013ccf25f16a?w=800&q=80",
      cat: "Candid",
    },
  ],
  galleryVideo: {
    poster: "https://images.unsplash.com/photo-1583939003579-730e3918a45a?w=1200&q=80",
    src: "",
  },
  rsvpDeadline: "2027-02-20",
  wishes: [
    {
      name: "Keluarga Besar Hasan",
      time: "2 jam lalu",
      text: "Barakallahu lakuma wa baraka alaikuma wa jama'a bainakuma fi khair.",
      emoji: "🤲",
      status: "approved",
      reactions: { "❤️": 4, "🤲": 7 },
    },
    {
      name: "Rina & Fajar",
      time: "1 hari lalu",
      text: "Semoga sakinah, mawaddah, warahmah. Bahagia selalu!",
      emoji: "❤️",
      status: "approved",
      reactions: { "❤️": 3 },
    },
  ],
  accounts: [
    { bank: "BCA", number: "1234567890", name: "Gilang Baskara" },
    { bank: "Mandiri", number: "9876543210", name: "Delia Yasmine" },
  ],
  qris: "",
  giftAddress: "Jl. Dago Asri No. 8, Coblong, Bandung 40135 (a.n. Delia Yasmine)",
  closingText:
    "Merupakan kehormatan dan kebahagiaan bagi kami apabila Bapak/Ibu/Saudara/i berkenan hadir dan memberikan doa restu.",
  doa: "Barakallahu lakuma wa baraka 'alaikuma wa jama'a bainakuma fii khair.",
  closingPhoto: "https://images.unsplash.com/photo-1519741497674-611481863552?w=1200&q=80",
};

const C = {
  ink: "#0A1F1C",
  deep: "#10302B",
  teal: "#2F8F83",
  gold: "#D8B77C",
  sand: "#F5EFE4",
  paper: "#FBF8F2",
};
const serif = "'Cormorant Garamond', Georgia, serif";
const sans = "'Plus Jakarta Sans', system-ui, sans-serif";
const arab = "'Amiri', 'Traditional Arabic', serif";
const pattern = `url("data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='64' height='64'><g fill='none' stroke='%23D8B77C' stroke-opacity='.13'><rect x='16' y='16' width='32' height='32'/><rect x='16' y='16' width='32' height='32' transform='rotate(45 32 32)'/><circle cx='32' cy='32' r='6'/></g></svg>")`;

function useCountdown(target: string) {
  const calc = () => {
    const diff = Math.max(0, Date.parse(target) - Date.now() || 0);
    return {
      d: Math.floor(diff / 864e5),
      h: Math.floor(diff / 36e5) % 24,
      m: Math.floor(diff / 6e4) % 60,
      s: Math.floor(diff / 1e3) % 60,
    };
  };
  const [t, setT] = useState({ d: 0, h: 0, m: 0, s: 0 });
  useEffect(() => {
    setT(calc());
    const i = setInterval(() => setT(calc()), 1000);
    return () => clearInterval(i);
  }, [target]);
  return t;
}

const Reveal = ({
  children,
  delay = 0,
  className = "",
}: {
  children: any;
  delay?: number;
  className?: string;
}) => (
  <motion.div
    className={className}
    initial={{ opacity: 0, y: 28 }}
    whileInView={{ opacity: 1, y: 0 }}
    viewport={{ once: true, margin: "-60px" }}
    transition={{ duration: 0.8, delay, ease: "easeOut" }}
  >
    {children}
  </motion.div>
);

const Label = ({ n, children, light }: { n: string; children: any; light?: boolean }) => (
  <div className="text-center">
    <div className="text-[10px] font-semibold tracking-[0.45em]" style={{ color: C.gold }}>
      {n}
    </div>
    <h2
      className="mt-2 text-4xl leading-none"
      style={{ fontFamily: serif, color: light ? C.sand : C.ink }}
    >
      {children}
    </h2>
    <div className="mx-auto mt-4 flex items-center justify-center gap-2">
      <span className="h-px w-10" style={{ background: C.gold }} />
      <span className="h-1.5 w-1.5 rotate-45" style={{ background: C.gold }} />
      <span className="h-px w-10" style={{ background: C.gold }} />
    </div>
  </div>
);

const Sec = ({ id, dark, children }: { id: string; dark?: boolean; children: any }) => (
  <section
    id={id}
    className="relative overflow-hidden px-6 py-20"
    style={
      dark
        ? { background: C.ink, backgroundImage: pattern, color: C.sand }
        : { background: C.paper, color: C.ink }
    }
  >
    <div className="relative mx-auto max-w-md">{children}</div>
  </section>
);

const Btn = ({
  href,
  onClick,
  children,
  solid = false,
}: {
  href?: string;
  onClick?: () => void;
  children: any;
  solid?: boolean;
}) => {
  const cls =
    "inline-flex items-center justify-center gap-2 rounded-full px-5 py-2.5 text-[11px] font-semibold uppercase tracking-widest transition active:scale-95";
  const st = solid
    ? { background: C.gold, color: C.ink }
    : { border: `1px solid ${C.gold}`, color: C.gold };
  return href ? (
    <a
      href={href}
      target={href.startsWith("#") ? undefined : "_blank"}
      rel="noreferrer"
      className={cls}
      style={st}
    >
      {children}
    </a>
  ) : (
    <button onClick={onClick} className={cls} style={st}>
      {children}
    </button>
  );
};

function Cover({
  p,
  onOpen,
  embedded,
}: {
  p: PinviteProps;
  onOpen: () => void;
  embedded?: boolean;
}) {
  return (
    <motion.div
      className={`${embedded ? "absolute" : "fixed"} inset-0 z-[80] overflow-hidden text-center`}
      style={{ background: C.ink }}
      exit={{ y: "-100%" }}
      transition={{ duration: 0.9, ease: "easeInOut" }}
    >
      {p.coverVideo ? (
        <video
          src={p.coverVideo}
          autoPlay
          muted
          loop
          playsInline
          className="absolute inset-0 h-full w-full object-cover opacity-60"
        />
      ) : (
        <img
          src={p.coverImage}
          alt=""
          className="absolute inset-0 h-full w-full object-cover opacity-60"
        />
      )}
      <div
        className="absolute inset-0"
        style={{
          background: `linear-gradient(180deg, ${C.ink}99 0%, ${C.ink}33 40%, ${C.ink} 100%)`,
        }}
      />
      <div className="absolute inset-0" style={{ backgroundImage: pattern }} />
      <div
        className="relative z-10 mx-auto flex h-full max-w-md flex-col items-center justify-between px-8 py-14"
        style={{ color: C.sand }}
      >
        <div>
          <div style={{ fontFamily: arab }} className="text-2xl">
            بسم الله الرحمن الرحيم
          </div>
          <div className="mt-3 text-[10px] tracking-[0.5em]" style={{ color: C.gold }}>
            THE WEDDING OF
          </div>
        </div>
        <div>
          <h1 className="text-6xl leading-[0.95]" style={{ fontFamily: serif }}>
            {p.groom}
          </h1>
          <div className="my-2 text-3xl italic" style={{ fontFamily: serif, color: C.gold }}>
            &amp;
          </div>
          <h1 className="text-6xl leading-[0.95]" style={{ fontFamily: serif }}>
            {p.bride}
          </h1>
          <div className="mt-6 text-xs tracking-[0.35em]" style={{ color: C.gold }}>
            {p.dateShort}
          </div>
        </div>
        <div className="w-full rounded-3xl border border-white/15 bg-white/10 p-5 backdrop-blur-md">
          <div className="text-[10px] uppercase tracking-[0.3em] opacity-70">Kepada Yth.</div>
          <div className="mt-1 text-xl" style={{ fontFamily: serif }}>
            <GuestName />
          </div>
          <button
            onClick={onOpen}
            className="mt-4 w-full rounded-full py-3 text-xs font-bold uppercase tracking-[0.3em] transition active:scale-95"
            style={{ background: C.gold, color: C.ink }}
          >
            Buka Undangan
          </button>
        </div>
      </div>
    </motion.div>
  );
}

export function PinviteIslamicModern({
  data,
  editing = false,
}: {
  data?: Partial<PinviteProps>;
  editing?: boolean;
}) {
  const publicActions = usePublicActions();
  const p: PinviteProps = {
    ...defaultPinviteIslamicModernProps,
    ...(data || {}),
    akad: { ...defaultPinviteIslamicModernProps.akad, ...data?.akad },
    resepsi: { ...defaultPinviteIslamicModernProps.resepsi, ...data?.resepsi },
  };
  const previewView = usePreviewView();
  const changePreviewView = usePreviewViewChange();
  const [opened, setOpenedState] = useState(editing);
  const setOpened = (v: boolean) => {
    if (previewView && changePreviewView) changePreviewView(v ? "content" : "cover");
    else setOpenedState(v);
  };
  useEffect(() => {
    if (previewView) setOpenedState(previewView === "content");
  }, [previewView]);
  useEffect(() => {
    if (editing || previewView) return;
    if (opened) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = previous;
    };
  }, [opened, editing, previewView]);

  const { d, h, m, s } = useCountdown(p.targetDate);
  const [filter, setFilter] = useState("Semua");
  const [lb, setLb] = useState<number | null>(null);
  const [video, setVideo] = useState(false);
  const [copied, setCopied] = useState<string | null>(null);
  const fmt = (n: number) => String(n).padStart(2, "0");
  const copy = (t: string, k: string) => {
    navigator.clipboard?.writeText(t);
    setCopied(k);
    setTimeout(() => setCopied(null), 1800);
  };
  const gal = p.gallery.filter((g) => filter === "Semua" || g.cat === filter);

  const calUrl = () => {
    const st = new Date(p.targetDate),
      en = new Date(st.getTime() + 6 * 36e5);
    if (!Number.isFinite(st.getTime()) || !Number.isFinite(en.getTime())) return undefined;
    const f = (x: Date) => x.toISOString().replace(/[-:]|\.\d{3}/g, "");
    return `https://calendar.google.com/calendar/render?action=TEMPLATE&text=${encodeURIComponent(`Pernikahan ${p.groom} & ${p.bride}`)}&dates=${f(st)}/${f(en)}&location=${encodeURIComponent(p.akad.venue + ", " + p.akad.address)}`;
  };
  const dir = (e: Ev) =>
    `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(e.venue + " " + e.address)}`;

  const EventCard = ({ title, e }: { title: string; e: Ev }) => (
    <div className="rounded-[2rem] border border-white/10 bg-white/5 p-7 text-center backdrop-blur">
      <div className="text-3xl" style={{ fontFamily: serif, color: C.gold }}>
        {title}
      </div>
      <div className="mt-4 text-sm">{e.date}</div>
      <div className="text-sm opacity-70">{e.time}</div>
      <div className="mx-auto my-4 h-px w-12" style={{ background: C.gold }} />
      <div className="text-lg" style={{ fontFamily: serif }}>
        {e.venue}
      </div>
      <p className="mx-auto mt-1 max-w-[16rem] text-xs leading-relaxed opacity-70">{e.address}</p>
      <div className="mt-5 flex flex-wrap justify-center gap-2">
        <Btn href={e.mapsUrl} solid>
          <MapPin size={14} />
          Google Maps
        </Btn>
        <Btn href={dir(e)}>
          <Navigation size={14} />
          Petunjuk Arah
        </Btn>
      </div>
    </div>
  );

  const Person = ({
    photo,
    full,
    parents,
    ig,
    role,
  }: {
    photo: string;
    full: string;
    parents: string;
    ig?: string;
    role: string;
  }) => (
    <Reveal className="text-center">
      <div
        className="mx-auto h-80 w-60 overflow-hidden rounded-t-[999px] rounded-b-3xl p-1.5"
        style={{ border: `1px solid ${C.gold}` }}
      >
        <img
          src={photo}
          alt={full}
          className="h-full w-full rounded-t-[999px] rounded-b-2xl object-cover"
        />
      </div>
      <div className="mt-5 text-[10px] tracking-[0.4em]" style={{ color: C.gold }}>
        {role}
      </div>
      <h3 className="mt-1 text-3xl" style={{ fontFamily: serif }}>
        {full}
      </h3>
      <p className="mt-2 whitespace-pre-line text-xs leading-relaxed opacity-70">{parents}</p>
      {ig && (
        <a
          href={`https://instagram.com/${ig}`}
          target="_blank"
          rel="noreferrer"
          className="mt-3 inline-flex items-center gap-1.5 text-xs"
          style={{ color: C.gold }}
        >
          <Instagram size={14} />@{ig}
        </a>
      )}
    </Reveal>
  );

  return (
    <div
      className="relative"
      style={{
        background: C.paper,
        fontFamily: sans,
        minHeight: editing ? "100%" : previewView ? undefined : "100vh",
        ...(previewView === "cover" ? { height: "100dvh", overflow: "hidden" } : {}),
      }}
    >
      <style>{`@keyframes tick{0%{transform:translateY(-35%);opacity:0}100%{transform:none;opacity:1}} .tick{animation:tick .5s ease-out}
      @keyframes floaty{0%,100%{transform:translateY(0)}50%{transform:translateY(-6px)}} .floaty{animation:floaty 4s ease-in-out infinite}`}</style>

      {editing && (
        <div className="sticky top-0 z-[90] flex gap-1 border-b bg-white/90 px-3 py-2 text-[10px] uppercase tracking-widest backdrop-blur">
          <button
            onClick={() => setOpened(false)}
            className="rounded-full px-3 py-1"
            style={!opened ? { background: C.ink, color: C.gold } : {}}
          >
            Cover
          </button>
          <button
            onClick={() => setOpened(true)}
            className="rounded-full px-3 py-1"
            style={opened ? { background: C.ink, color: C.gold } : {}}
          >
            Isi Undangan
          </button>
        </div>
      )}

      <AnimatePresence>
        {!opened && (
          <Cover p={p} onOpen={() => setOpened(true)} embedded={editing || !!previewView} />
        )}
      </AnimatePresence>

      {/* 02 Salam Pembuka */}
      <Sec id="salam" dark>
        <Reveal className="text-center">
          <div className="text-3xl" style={{ fontFamily: arab, color: C.gold }}>
            بسم الله الرحمن الرحيم
          </div>
          <p className="mt-6 text-sm italic opacity-80" style={{ fontFamily: serif, fontSize: 18 }}>
            Assalamu'alaikum Warahmatullahi Wabarakatuh
          </p>
          <p className="mx-auto mt-6 max-w-xs text-xs leading-relaxed opacity-70">{p.intro}</p>
          <div className="mx-auto mt-10 rounded-[2rem] border border-white/10 bg-white/5 p-7">
            <p
              className="text-2xl leading-[2.2]"
              dir="rtl"
              style={{ fontFamily: arab, color: C.gold }}
            >
              {p.ayatArab}
            </p>
            <p className="mt-5 text-xs italic leading-relaxed opacity-80">“{p.ayat}”</p>
            <p
              className="mt-3 text-[10px] font-semibold tracking-[0.3em]"
              style={{ color: C.gold }}
            >
              {p.ayatRef}
            </p>
          </div>
        </Reveal>
      </Sec>

      {/* 03 Profil */}
      <Sec id="mempelai">
        <Label n="03 · MEMPELAI">Bride &amp; Groom</Label>
        <div className="mt-12 space-y-14">
          <Person
            photo={p.groomPhoto}
            full={p.groomFull}
            parents={p.groomParents}
            ig={p.groomIg}
            role="MEMPELAI PRIA"
          />
          <div className="text-center text-5xl italic" style={{ fontFamily: serif, color: C.gold }}>
            &amp;
          </div>
          <Person
            photo={p.bridePhoto}
            full={p.brideFull}
            parents={p.brideParents}
            ig={p.brideIg}
            role="MEMPELAI WANITA"
          />
        </div>
      </Sec>

      {/* 04 Countdown */}
      <Sec id="countdown" dark>
        <Label n="04 · COUNTDOWN" light>
          Menuju Hari Bahagia
        </Label>
        <Reveal className="mt-10 grid grid-cols-4 gap-2.5 text-center">
          {[
            ["Hari", d],
            ["Jam", h],
            ["Menit", m],
            ["Detik", s],
          ].map(([l, v]: any) => (
            <div
              key={l}
              className="rounded-2xl border border-white/10 bg-white/5 py-5 backdrop-blur"
            >
              <div key={v} className="tick text-3xl" style={{ fontFamily: serif, color: C.gold }}>
                {fmt(v)}
              </div>
              <div className="mt-1 text-[9px] uppercase tracking-widest opacity-60">{l}</div>
            </div>
          ))}
        </Reveal>
        <p className="mt-8 text-center text-sm opacity-80">{p.dateLong}</p>
        <div className="mt-5 text-center">
          {calUrl() && (
            <Btn href={calUrl()} solid>
              <Calendar size={14} />
              Simpan ke Kalender
            </Btn>
          )}
        </div>
      </Sec>

      {/* 05 Detail Acara */}
      <Sec id="acara" dark>
        <Label n="05 · DETAIL ACARA" light>
          Akad &amp; Resepsi
        </Label>
        <div className="mt-10 space-y-5">
          <Reveal>
            <EventCard title="Akad Nikah" e={p.akad} />
          </Reveal>
          <Reveal delay={0.1}>
            <EventCard title="Resepsi" e={p.resepsi} />
          </Reveal>
        </div>
      </Sec>

      {/* 06 Love Story */}
      <Sec id="story">
        <Label n="06 · LOVE STORY">Perjalanan Kami</Label>
        <div className="relative mt-12 pl-8">
          <div
            className="absolute bottom-2 left-[11px] top-2 w-px"
            style={{ background: `linear-gradient(${C.gold}, transparent)` }}
          />
          {p.stories.map((s, i) => (
            <Reveal key={i} delay={0.05} className="relative mb-9">
              <span
                className="absolute -left-8 top-1 flex h-6 w-6 items-center justify-center rounded-full text-[10px] font-bold"
                style={{ background: C.ink, color: C.gold }}
              >
                {i + 1}
              </span>
              <h3 className="text-2xl" style={{ fontFamily: serif }}>
                {s.title}
              </h3>
              <p className="mt-1 text-xs leading-relaxed opacity-70">{s.text}</p>
            </Reveal>
          ))}
        </div>
      </Sec>

      {/* 07 Gallery */}
      <Sec id="gallery" dark>
        <Label n="07 · GALLERY" light>
          Momen Kami
        </Label>
        <div className="mt-8 flex flex-wrap justify-center gap-2">
          {["Semua", "Prewedding", "Portrait", "Candid"].map((c) => (
            <button
              key={c}
              onClick={() => setFilter(c)}
              className="rounded-full px-4 py-1.5 text-[10px] uppercase tracking-widest"
              style={
                filter === c
                  ? { background: C.gold, color: C.ink }
                  : { border: `1px solid ${C.gold}66`, color: C.gold }
              }
            >
              {c}
            </button>
          ))}
        </div>
        {p.galleryVideo && (
          <button
            onClick={() => setVideo(true)}
            className="relative mt-8 block h-48 w-full overflow-hidden rounded-3xl"
          >
            <img src={p.galleryVideo.poster} alt="" className="h-full w-full object-cover" />
            <span className="absolute inset-0 flex items-center justify-center bg-black/40">
              <span
                className="floaty flex h-14 w-14 items-center justify-center rounded-full"
                style={{ background: C.gold, color: C.ink }}
              >
                <Play size={22} />
              </span>
            </span>
            <span className="absolute bottom-3 left-4 text-[10px] uppercase tracking-widest">
              Video Cinematic
            </span>
          </button>
        )}
        <div className="mt-4 columns-2 gap-3">
          {gal.map((g, i) => (
            <button
              key={g.src}
              onClick={() => setLb(i)}
              className="mb-3 block w-full overflow-hidden rounded-2xl"
            >
              <img
                src={g.src}
                alt={g.cat}
                loading="lazy"
                className={`w-full object-cover transition duration-500 hover:scale-105 ${i % 3 === 0 ? "h-60" : "h-40"}`}
              />
            </button>
          ))}
        </div>
      </Sec>

      <Sec id="rsvp">
        <Label n="08 · RSVP">Konfirmasi Kehadiran</Label>
        <div className="mt-6 text-center">
          {publicActions ? (
            <Btn href="#guest-actions" solid>
              Konfirmasi Kehadiran &amp; Ucapan
            </Btn>
          ) : (
            <p className="text-sm opacity-70">Formulir tersedia setelah undangan diterbitkan.</p>
          )}
        </div>
      </Sec>

      {/* 09 Gift */}
      <Sec id="gift" dark>
        <Label n="09 · WEDDING GIFT" light>
          Tanda Kasih
        </Label>
        <p className="mx-auto mt-5 max-w-xs text-center text-xs opacity-70">
          Doa restu Anda sudah cukup bagi kami. Namun bila berkenan memberi tanda kasih, dapat
          melalui:
        </p>
        <div className="mt-8 space-y-4">
          {p.accounts.map((a) => (
            <Reveal key={a.number} className="rounded-3xl p-6">
              <div
                className="rounded-3xl p-6"
                style={{ background: `linear-gradient(135deg, ${C.teal}, ${C.deep})` }}
              >
                <div className="text-[10px] font-bold tracking-[0.35em]" style={{ color: C.gold }}>
                  {a.bank}
                </div>
                <div className="mt-3 text-2xl tracking-widest" style={{ fontFamily: serif }}>
                  {a.number}
                </div>
                <div className="mt-1 text-xs opacity-70">a.n. {a.name}</div>
                <div className="mt-4">
                  <Btn onClick={() => copy(a.number, a.number)}>
                    {copied === a.number ? <Check size={14} /> : <Copy size={14} />}
                    {copied === a.number ? "Tersalin" : "Salin Rekening"}
                  </Btn>
                </div>
              </div>
            </Reveal>
          ))}
          {p.qris && (
            <div className="rounded-3xl bg-white p-5 text-center">
              <img src={p.qris} alt="QRIS" className="mx-auto h-48 w-48 object-contain" />
            </div>
          )}
          {p.giftAddress && (
            <div className="rounded-3xl border border-white/10 bg-white/5 p-6 text-center">
              <Gift className="mx-auto" size={20} color={C.gold} />
              <div className="mt-2 text-[10px] tracking-[0.3em]" style={{ color: C.gold }}>
                KIRIM KADO FISIK
              </div>
              <p className="mt-2 text-xs leading-relaxed opacity-80">{p.giftAddress}</p>
              <div className="mt-3">
                <Btn onClick={() => copy(p.giftAddress!, "addr")}>
                  {copied === "addr" ? <Check size={14} /> : <Copy size={14} />}Salin Alamat
                </Btn>
              </div>
            </div>
          )}
        </div>
      </Sec>

      {/* 11 Closing */}
      <section
        id="closing"
        className="relative overflow-hidden px-6 pb-14 pt-24 text-center"
        style={{ background: C.ink, color: C.sand }}
      >
        <img
          src={p.closingPhoto}
          alt=""
          className="absolute inset-0 h-full w-full object-cover opacity-25"
        />
        <div
          className="absolute inset-0"
          style={{ background: `linear-gradient(${C.ink}, ${C.ink}99 40%, ${C.ink})` }}
        />
        <Reveal className="relative mx-auto max-w-sm">
          <div className="text-[10px] tracking-[0.45em]" style={{ color: C.gold }}>
            TERIMA KASIH
          </div>
          <p className="mt-5 text-xs leading-relaxed opacity-80">{p.closingText}</p>
          <p
            className="mt-6 text-sm italic"
            style={{ fontFamily: serif, fontSize: 18, color: C.gold }}
          >
            {p.doa}
          </p>
          <p className="mt-6 text-xs opacity-80">Wassalamu'alaikum Warahmatullahi Wabarakatuh</p>
          <h2 className="mt-8 text-5xl leading-tight" style={{ fontFamily: serif }}>
            {p.groom}
            <span className="mx-2 italic" style={{ color: C.gold }}>
              &amp;
            </span>
            {p.bride}
          </h2>
          <Heart className="mx-auto mt-5" size={16} color={C.gold} fill={C.gold} />
          <button
            onClick={() =>
              document.getElementById("salam")?.scrollIntoView({ behavior: "smooth" }) ||
              window.scrollTo({ top: 0, behavior: "smooth" })
            }
            className="mt-10 inline-flex items-center gap-2 rounded-full border px-5 py-2.5 text-[11px] uppercase tracking-widest"
            style={{ borderColor: C.gold, color: C.gold }}
          >
            <ArrowUp size={14} />
            Kembali ke Atas
          </button>
        </Reveal>
      </section>

      {/* Lightbox & video */}
      {lb !== null && gal[lb] && (
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center bg-black/95"
          onClick={() => setLb(null)}
        >
          <button className="absolute right-5 top-5 text-white">
            <X />
          </button>
          <button
            className="absolute left-3 text-white"
            onClick={(e) => {
              e.stopPropagation();
              setLb((lb - 1 + gal.length) % gal.length);
            }}
          >
            <ChevronLeft size={32} />
          </button>
          <img
            src={gal[lb].src.replace("w=800", "w=1600")}
            alt=""
            className="max-h-[85vh] max-w-[90vw] rounded-lg object-contain"
            onClick={(e) => e.stopPropagation()}
          />
          <button
            className="absolute right-3 text-white"
            onClick={(e) => {
              e.stopPropagation();
              setLb((lb + 1) % gal.length);
            }}
          >
            <ChevronRight size={32} />
          </button>
        </div>
      )}
      {video && (
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center bg-black/95 p-4"
          onClick={() => setVideo(false)}
        >
          <button className="absolute right-5 top-5 text-white">
            <X />
          </button>
          {p.galleryVideo?.src ? (
            <video
              src={p.galleryVideo.src}
              controls
              autoPlay
              className="max-h-[80vh] w-full max-w-md rounded-xl"
              onClick={(e) => e.stopPropagation()}
            />
          ) : (
            <p className="text-sm text-white/70">Isi galleryVideo.src dengan URL video.</p>
          )}
        </div>
      )}
    </div>
  );
}

export default PinviteIslamicModern;
