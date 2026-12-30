import { useContext, useEffect, useRef, useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { ArrowDown, ArrowRight, BookOpen, CalendarDays, Check, Copy, Heart, Home, MapPin, Music2, Pause, MessageCircle, Users, X } from "lucide-react";
import { GuestName } from "@/components/public/GuestName";
import { PublicGuestActionsContext, usePreviewView, usePreviewViewChange, usePublicActions } from "@/components/public/PreviewView";
import type { AyuDimasProps } from "./AyuDimas";
import "./SatuTim.css";

const media = "/template-photos/satu-tim/";
export const defaultSatuTimProps: AyuDimasProps = {
  groom: "Farhan", bride: "Talitha", groomFull: "Farhan Aditya Kusuma", brideFull: "Talitha Zahra Maharani",
  groomParents: "Putra Bapak Jatmiko Kusuma\ndan Ibu Sekar Wening", brideParents: "Putri Bapak Damar Pranoto\ndan Ibu Raras Puspitasari",
  sideImage: media + "walk-crest-original-v5.png", coverImage: media + "hero-crest-original-v5.png", heroBgImage: media + "hero-crest-original-v5.png", quoteImage: media + "candid-crest-original-v5.png",
  groomPhoto: media + "hero-crest-original-v5.png", bridePhoto: media + "candid-crest-original-v5.png",
  dateLong: "14 Februari 2027", targetDate: "2027-02-14T08:00:00+07:00",
  quote: "Bersamamu, aku menemukan tempat untuk pulang.",
  saveTheDateQuote: "Dari banyak jalan yang bisa kita pilih, terima kasih telah memilih berjalan bersamaku.",
  ayat: "Dan di antara tanda-tanda kekuasaan-Nya ialah Dia menciptakan untukmu pasangan hidup dari jenismu sendiri supaya kamu mendapat ketenangan hati dan dijadikan-Nya kasih sayang di antara kamu.", ayatRef: "QS. Ar-Rum: 21",
  stories: [
    { chapter: "01 / PERTEMUAN", title: "Dari percakapan sederhana", text: "Kita bertemu tanpa rencana besar. Sebuah percakapan kecil menjadi awal dari banyak cerita yang ingin terus kita ulang." },
    { chapter: "02 / PERJALANAN", title: "Belajar menjadi satu tim", text: "Kita belajar bahwa bersama bukan berarti selalu sama. Ada mendengar, ada mengalah, dan ada tangan yang tetap menggenggam." },
    { chapter: "03 / SELAMANYA", title: "Memilih rumah yang sama", text: "Kini, dengan restu keluarga, kita bersiap melangkah ke perjalanan berikutnya. Bukan sekadar hari bahagia, tetapi kehidupan yang ingin kita bangun berdua." },
  ],
  akad: { date: "Minggu, 14 Februari 2027", time: "08.00–10.00 WIB", venue: "Lokasi akad", address: "Bandung, Jawa Barat · Alamat lengkap diatur oleh mempelai", mapsUrl: "" },
  resepsi: { date: "Minggu, 14 Februari 2027", time: "11.00–15.00 WIB", venue: "Lokasi resepsi", address: "Bandung, Jawa Barat · Alamat lengkap diatur oleh mempelai", mapsUrl: "" },
  gallery: [media + "hero-crest-original-v5.png", media + "seated-quiet-v6.jpg", media + "run-wide-identity-v12.jpg"], galleryQuote: "Hal-hal kecil yang ingin kita kenang lama.",
  accounts: [], wishes: [
    { name: "Naufal & Annisa", time: "Contoh", text: "Barakallahu lakuma wa baraka ‘alaikuma wa jama‘a bainakuma fi khair. Semoga menjadi keluarga yang sakinah, mawaddah, dan penuh rahmah." },
    { name: "Rizky Pradana", time: "Contoh", text: "Selamat menempuh perjalanan baru! Semoga selalu kompak sebagai satu tim, saling mendukung dalam setiap musim kehidupan. 💙" },
    { name: "Alya Safitri", time: "Contoh", text: "Semoga rumah kalian dipenuhi tawa, obrolan hangat, dan hal-hal kecil yang membuat kalian terus jatuh cinta setiap hari." },
    { name: "Keluarga Wicaksana", time: "Contoh", text: "Turut berbahagia atas pernikahan kalian. Semoga Allah melimpahkan keberkahan, kesehatan, dan ketenteraman untuk keluarga yang baru dibangun." },
  ], giftAddress: "", giftName: "", musicSrc: "/template-audio/satu-tim/ini-abadi.mp3", musicTitle: "Yura Yunita & Perunggu — Ini Abadi (Live Session)", brand: "Usai Menanti",
};
const navigation = [ { id: "beranda", label: "Beranda", Icon: Home }, { id: "mempelai", label: "Mempelai", Icon: Users }, { id: "cerita", label: "Cerita", Icon: BookOpen }, { id: "acara", label: "Acara", Icon: CalendarDays }, { id: "ucapan", label: "Ucapan", Icon: MessageCircle } ];
function safeUrl(value?: string) { return value && (/^https?:\/\//i.test(value) || /^\/(?!\/)/.test(value)) ? value : undefined; }

export function SatuTim({ data = {}, editing = false }: { data?: Partial<AyuDimasProps>; editing?: boolean }) {
  const p = { ...defaultSatuTimProps, ...data, akad: { ...defaultSatuTimProps.akad, ...data.akad }, resepsi: { ...defaultSatuTimProps.resepsi, ...data.resepsi } };
  const view = usePreviewView(), setView = usePreviewViewChange(), publicActions = usePublicActions() && !editing;
  const reduced = useReducedMotion();
  const guestActions = useContext(PublicGuestActionsContext);
  const [opened, setOpened] = useState(false), [active, setActive] = useState("beranda"), [photo, setPhoto] = useState(0), [playing, setPlaying] = useState(false), [notice, setNotice] = useState("");
  const scroll = useRef<HTMLDivElement>(null), audio = useRef<HTMLAudioElement>(null), dialog = useRef<HTMLDialogElement>(null);
  const open = view ? view === "content" : editing || opened;
  useEffect(() => {
    const id = "satu-tim-fonts";
    if (document.getElementById(id)) return;
    const link = document.createElement("link");
    link.id = id; link.rel = "stylesheet";
    link.href = "https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,400;0,500;0,600;1,400;1,500&family=DM+Sans:wght@400;500;600&display=swap";
    document.head.appendChild(link);
  }, []);
  const gallery = p.gallery.filter(Boolean);
  const hero = p.coverImage || p.heroBgImage;
  const reveal = { initial: reduced || editing ? false as const : { opacity: 0, y: 24 }, whileInView: { opacity: 1, y: 0 }, viewport: { once: true, amount: 0.15, root: scroll }, transition: { duration: 0.75 } };
  useEffect(() => {
    const root = scroll.current;
    if (!root || !open) return;
    const observer = new IntersectionObserver(entries => { for (const e of entries) if (e.isIntersecting) setActive(e.target.id); }, { root, rootMargin: "-15% 0px -55% 0px" });
    root.querySelectorAll('[data-st-section]').forEach(el => observer.observe(el));
    let frame = 0;
    const update = () => { if (frame || reduced) return; frame = requestAnimationFrame(() => { root.style.setProperty('--st-parallax', Math.min(root.scrollTop * .12, 100) + 'px'); root.style.setProperty('--st-progress', String(root.scrollTop / Math.max(1, root.scrollHeight - root.clientHeight))); frame = 0; }); };
    root.addEventListener('scroll', update, { passive: true });
    return () => { observer.disconnect(); root.removeEventListener('scroll', update); cancelAnimationFrame(frame); };
  }, [open, reduced]);
  useEffect(() => {
    const root = scroll.current;
    if (!root || !open || reduced || editing) return;
    let frame = 0, target = root.scrollTop, last = 0;
    const stop = () => { cancelAnimationFrame(frame); frame = 0; last = 0; };
    const animate = (time: number) => {
      const dt = Math.min(40, last ? time - last : 16.7); last = time;
      const distance = target - root.scrollTop;
      root.scrollTop += distance * (1 - Math.pow(.82, dt / 16.7));
      if (Math.abs(distance) < .8) { root.scrollTop = target; frame = 0; last = 0; return; }
      frame = requestAnimationFrame(animate);
    };
    const wheel = (event: WheelEvent) => {
      if (event.ctrlKey || event.metaKey || event.shiftKey || Math.abs(event.deltaX) > Math.abs(event.deltaY)) return;
      const el = event.target instanceof Element ? event.target : null;
      if (el?.closest('input,textarea,select,dialog,[data-native-scroll],#guest-actions ul')) return;
      if (!event.deltaY) return;
      event.preventDefault();
      if (!frame) target = root.scrollTop;
      const delta = event.deltaY * (event.deltaMode === 1 ? 18 : event.deltaMode === 2 ? root.clientHeight : 1);
      target = Math.max(0, Math.min(root.scrollHeight - root.clientHeight, target + Math.max(-260, Math.min(260, delta))));
      if (!frame) frame = requestAnimationFrame(animate);
    };
    root.addEventListener('wheel', wheel, { passive: false });
    root.addEventListener('pointerdown', stop); root.addEventListener('touchstart', stop, { passive: true }); root.addEventListener('keydown', stop);
    return () => { stop(); root.removeEventListener('wheel', wheel); root.removeEventListener('pointerdown', stop); root.removeEventListener('touchstart', stop); root.removeEventListener('keydown', stop); };
  }, [open, reduced, editing]);
  useEffect(() => { if (!open || editing) { audio.current?.pause(); setPlaying(false); } }, [open, editing]);
  useEffect(() => { if (!notice) return; const t = setTimeout(() => setNotice(""), 4000); return () => clearTimeout(t); }, [notice]);
  const go = (id: string) => { const root = scroll.current, target = root?.querySelector<HTMLElement>('#' + id); if (root && target) root.scrollTo({ top: target.offsetTop, behavior: reduced ? "instant" : "smooth" }); };
  const play = async () => { try { await audio.current?.play(); } catch { setNotice("Tekan tombol musik untuk memutar lagu."); } };
  const enter = () => { setOpened(true); setView?.("content"); if (!editing && p.musicSrc) void play(); };
  const rsvp = () => go('ucapan');
  const copy = async (value: string) => { try { await navigator.clipboard.writeText(value); setNotice("Nomor rekening tersalin."); } catch { setNotice("Silakan salin nomor rekening secara manual."); } };
  const showPhoto = (index: number) => { setPhoto(index); dialog.current?.showModal(); };
  return <div className={`st-invitation${open && !reduced && !editing ? " st-smooth-enabled" : ""}`} ref={scroll} style={{ height: editing ? "100%" : "100dvh" }}>
    <div className="st-reading-progress" aria-hidden="true"/><audio ref={audio} src={safeUrl(p.musicSrc)} loop preload="none" onPlay={() => setPlaying(true)} onPause={() => setPlaying(false)} onError={() => setNotice("Musik belum dapat dimuat.")} />
    {!open ? <section className="st-cover" aria-label="Sampul undangan">
      <picture className="st-cover-photo"><source media="(max-width: 760px)" srcSet={p.sideImage || hero}/><img src={hero} alt={`${p.groom} dan ${p.bride} memakai jersey biru`} /></picture>
      <div className="st-shade" /><span className="st-monogram">{p.groom[0]}<i>/</i>{p.bride[0]}</span>
      <motion.div initial={reduced ? false : { opacity: 0, y: 22 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: .9 }} className="st-cover-copy"><span className="st-eyebrow">THE WEDDING OF</span><h1>{p.groom}<em>&amp; {p.bride}</em></h1><p className="st-date">{p.dateLong}</p><div className="st-recipient"><GuestName label="Kepada Yth." placeholder={p.guestName || "Tamu Undangan"} /></div><button className="st-button" onClick={enter}>Buka Undangan <ArrowRight size={18} /></button><span className="st-cover-caption">Sebuah cerita, untuk kita kenang selamanya.</span></motion.div>
      <figure className="st-cover-print"><img src={p.quoteImage || hero} alt="Momen berdua"/><figcaption>our favourite place, together.</figcaption></figure>
    </section> : <>
      <section id="beranda" data-st-section className="st-hero">
        <picture className="st-hero-photo"><source media="(max-width: 760px)" srcSet={p.sideImage || p.heroBgImage || hero}/><img src={p.heroBgImage || hero} alt={`${p.groom} dan ${p.bride}`} fetchPriority="high" /></picture><div className="st-shade"/>
        <span className="st-monogram">{p.groom[0]}<i>/</i>{p.bride[0]}</span><span className="st-edition">A LOVE STORY / {new Date(p.targetDate).getFullYear() || "2027"}</span>
        <motion.div {...reveal} className="st-hero-copy"><span className="st-eyebrow">THE WEDDING OF</span><h1>{p.groom}<em>&amp; {p.bride}</em></h1><p className="st-date">{p.dateLong}</p><p className="st-hero-note">Dua hati. Satu tim. Selamanya.</p><button className="st-scroll" onClick={() => go('mempelai')} aria-label="Lihat mempelai"><ArrowDown size={20}/></button></motion.div>
        <figure className="st-hero-print"><img src={p.quoteImage || hero} alt="Kenangan berdua"/><figcaption>the beginning of our forever.</figcaption></figure>
      </section>
      <section className="st-intro st-paper"><motion.div {...reveal} className="st-intro-text"><span className="st-eyebrow">SATU TIM, SATU TUJUAN</span><blockquote>“{p.quote}”</blockquote><span className="st-small-line"/></motion.div><div className="st-album-pair">{[p.quoteImage || hero, gallery[2] || hero].map((src,i) => <motion.figure {...reveal} key={i} className={`st-print st-print-${i}`}><img src={src} alt={i ? "Berjalan bersama" : "Tertawa bersama"} loading="lazy"/><figcaption>{i ? 'choosing you, every day.' : 'a little moment, a lifetime of meaning.'}</figcaption></motion.figure>)}</div></section>
      <section id="mempelai" data-st-section className="st-couple st-paper"><motion.div {...reveal} className="st-section-heading"><span className="st-eyebrow">DENGAN RESTU DAN DOA</span><h2>Kita, dalam satu cerita.</h2><p>{p.ayat}</p><small>{p.ayatRef}</small></motion.div><div className="st-couple-grid"><motion.figure {...reveal} className="st-couple-image"><img src={p.sideImage || hero} alt="Pasangan mempelai" loading="lazy"/><figcaption>HOME IS A PERSON, AND MINE IS YOU.</figcaption></motion.figure><div className="st-names">{[{short:p.groom,name:p.groomFull,parents:p.groomParents,label:"THE GROOM"},{short:p.bride,name:p.brideFull,parents:p.brideParents,label:"THE BRIDE"}].map((person,i) => <motion.div {...reveal} className="st-person" key={person.label}><span className="st-eyebrow">{person.label}</span><h3>{person.short}</h3><p className="st-fullname">{person.name}</p><p className="st-parents">{person.parents}</p>{i===0 && <span className="st-amp">&amp;</span>}</motion.div>)}</div></div></section>
      <section id="cerita" data-st-section className="st-story"><div className="st-story-banner"><img src={p.quoteImage || hero} alt="Kenangan bersama" loading="lazy"/><div/><motion.header {...reveal}><span className="st-eyebrow">EVERY LITTLE THING LED ME TO YOU</span><h2>Cerita Kita</h2><p>Pertemuan yang menjadi perjalanan.</p></motion.header></div><div className="st-story-list">{p.stories.map((story,i) => <motion.article {...reveal} key={i}><span className="st-story-number">0{i+1}</span><div><span className="st-eyebrow">{story.chapter}</span><h3>{story.title}</h3><p>{story.text}</p></div></motion.article>)}</div></section>
      <section id="acara" data-st-section className="st-events st-paper"><motion.header {...reveal} className="st-section-heading"><span className="st-eyebrow">SAVE OUR DATE</span><h2>Hari Bahagia</h2><p>{p.saveTheDateQuote}</p></motion.header><div className="st-event-grid">{[p.akad,p.resepsi].map((event,i)=><motion.article {...reveal} key={i} className="st-event"><span className="st-eyebrow">0{i+1} / {i?'THE CELEBRATION':'THE PROMISE'}</span><h3>{i?'Resepsi':'Akad Nikah'}</h3><span className="st-event-rule"/><p>{event.date || p.dateLong}</p><strong>{event.time}</strong><h4>{event.venue}</h4><p>{event.address}</p>{safeUrl(event.mapsUrl) && <a className="st-outline" href={safeUrl(event.mapsUrl)} target="_blank" rel="noopener noreferrer"><MapPin size={15}/>Lihat Lokasi<ArrowRight size={15}/></a>}</motion.article>)}</div>{safeUrl(p.calendarUrl) && <a className="st-calendar" href={safeUrl(p.calendarUrl)} target="_blank" rel="noopener noreferrer"><CalendarDays size={16}/>Simpan di kalender</a>}</section>
      <section className="st-gallery st-paper"><motion.header {...reveal} className="st-section-heading"><span className="st-eyebrow">OUR LITTLE ALBUM</span><h2>Yang Ingin Kita Kenang</h2><p>{p.galleryQuote}</p></motion.header><div className="st-gallery-grid">{gallery.map((src,i)=><motion.button {...reveal} key={i} onClick={()=>showPhoto(i)} aria-label={`Buka foto ${i+1}`}><img src={src} alt={`Kenangan ${p.groom} dan ${p.bride} ${i+1}`} loading="lazy"/><span>0{i+1} / a moment with you <ArrowRight size={16}/></span></motion.button>)}</div></section>
      <section id="rsvp" data-st-section className="st-rsvp"><motion.div {...reveal}><span className="st-eyebrow">YOU ARE PART OF OUR STORY</span><h2>Sampai jumpa<br/><em>di hari bahagia.</em></h2><p>Kehadiran dan doa restu Anda akan melengkapi cerita kami.</p><button className="st-button st-light-button" onClick={rsvp} disabled={!publicActions || !guestActions?.rsvpEnabled}><Check size={17}/>Konfirmasi Kehadiran</button>{!publicActions && <small>Formulir tersedia pada undangan yang diterbitkan.</small>}</motion.div></section>
      {(!guestActions || guestActions.wishesEnabled || guestActions.rsvpEnabled) && <section id="ucapan" data-st-section className="st-wishes st-paper">
        <motion.header {...reveal} className="st-section-heading"><span className="st-eyebrow">WORDS WE WILL KEEP</span><h2>Ucapan &amp; Doa</h2><p>Sepotong doa dari Anda, bagian indah dari cerita kami.</p></motion.header>
        {guestActions ? guestActions.content : <><div className="st-wish-preview"><div className="st-wish-note"><Heart size={25}/><h3>Untuk perjalanan<br/><em>yang baru dimulai.</em></h3><p>Tulis harapan baik dan doa untuk {p.groom} &amp; {p.bride}.</p><small>Ini pratinjau. Ucapan dapat dikirim pada undangan yang diterbitkan.</small></div><form onSubmit={e=>e.preventDefault()} aria-label="Pratinjau formulir ucapan"><label>Nama Anda<input name="wish-name" placeholder="Tuliskan nama Anda" autoComplete="name" maxLength={200}/></label><label>Ucapan &amp; doa<textarea name="wish-message" placeholder="Semoga perjalanan kalian selalu dipenuhi kebahagiaan…" rows={4} maxLength={2000}/></label><button className="st-button" disabled><MessageCircle size={16}/>Kirim Ucapan</button><p className="st-preview-help">Pengiriman dinonaktifkan pada preview.</p></form></div><div className="st-sample-wishes"><header><span className="st-eyebrow">DOA DARI ORANG TERDEKAT</span><p>{p.wishes.length} contoh ucapan · hanya untuk preview</p></header><ul aria-label="Contoh ucapan tamu">{p.wishes.map((wish,i)=><li key={i}><span className="st-wish-avatar" aria-hidden="true">{wish.name.trim().charAt(0)}</span><div><h3>{wish.name}</h3><p>{wish.text}</p><span className="st-wish-sample-tag">Contoh ucapan</span></div><Heart className="st-wish-heart" size={16}/></li>)}</ul></div></>}
      </section>}
      {(p.accounts.length>0 || p.giftAddress) && <section className="st-gifts st-paper"><header className="st-section-heading"><span className="st-eyebrow">A LITTLE LOVE</span><h2>Tanda Kasih</h2><p>Doa Anda adalah hadiah terindah bagi kami.</p></header><div className="st-gift-grid">{p.accounts.map((account,i)=><article key={i}><span className="st-eyebrow">{account.bank}</span><strong>{account.number}</strong><p>{account.name}</p><button className="st-outline" onClick={()=>copy(account.number)}><Copy size={14}/>Salin nomor</button></article>)}</div>{p.giftAddress && <p className="st-gift-address">{p.giftName}<br/>{p.giftAddress}</p>}</section>}
      <footer className="st-footer"><span className="st-eyebrow">OUR FOREVER STARTS HERE</span><h2>{p.groom} &amp; {p.bride}</h2><p>Terima kasih telah menjadi bagian dari perjalanan kami.</p></footer>
      <nav className="st-nav" aria-label="Navigasi undangan">{navigation.filter(item => item.id !== "ucapan" || !guestActions || guestActions.wishesEnabled || guestActions.rsvpEnabled).map(({id,label,Icon})=><button key={id} aria-current={active===id?'location':undefined} onClick={()=>go(id)}><Icon size={18}/><span>{label}</span></button>)}</nav>
    </>}
    {open && p.musicSrc && !editing && <button className="st-music" aria-label={playing?'Jeda musik':'Putar musik'} onClick={()=>playing?audio.current?.pause():void play()}>{playing?<Pause size={17}/>:<Music2 size={17}/>}</button>}
    {notice && <p className="st-notice" role="status">{notice}</p>}
    <dialog ref={dialog} className="st-lightbox" onClick={e=>{if(e.target===e.currentTarget)dialog.current?.close();}} onKeyDown={e=>{if(e.key==='ArrowRight')setPhoto(x=>(x+1)%gallery.length);if(e.key==='ArrowLeft')setPhoto(x=>(x+gallery.length-1)%gallery.length);}}><button className="st-close" onClick={()=>dialog.current?.close()} aria-label="Tutup galeri"><X/></button>{gallery.length>0 && <img src={gallery[photo]} alt={`Foto ${photo+1}`}/>}<div><button onClick={()=>setPhoto(x=>(x+gallery.length-1)%gallery.length)}>Sebelumnya</button><span>{photo+1} / {gallery.length}</span><button onClick={()=>setPhoto(x=>(x+1)%gallery.length)}>Berikutnya</button></div></dialog>
  </div>;
}
