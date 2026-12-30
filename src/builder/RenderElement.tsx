import { SekarPendopo } from "./templates/SekarPendopo";
import { HeningAntara } from "./templates/HeningAntara";
import { paletteScope, templatePaletteCss } from "@/lib/kb/templatePersonalization";
import { TamanCerita } from "./templates/TamanCerita";
import { PremiumRomanceInvitation } from "./templates/PremiumRomanceInvitation";
import { IvoryBotanicalInvitation } from "./templates/IvoryBotanicalInvitation";
import { GardenInvitation } from "./templates/GardenInvitation";
import { PassportInvitation } from "./templates/PassportInvitation";
import { Sela } from "./templates/Sela";
import { SatuTim } from "./templates/SatuTim";
import { NewspaperInvitation } from "./templates/NewspaperInvitation";
import { PinviteIslamicModern } from "./templates/PinviteIslamicModern";
import { PinviteMinimalModern } from "./templates/PinviteMinimalModern";
import { PinviteJewelTones } from "./templates/PinviteJewelTones";
import { ImportedHtmlInvitation } from "./templates/ImportedHtmlInvitation";
import WeddingInvitation from "./templates/WeddingInvitation";
import PinviteUltraMewah from "./templates/PinviteUltraMewah";
import { PinviteLumen } from "./templates/PinviteLumen";
import { isPinviteTemplate } from "@/builder/types";
import { PinviteBotanical } from "./templates/PinviteBotanical";
import { PinviteCinematic } from "./templates/PinviteCinematic";
import { Heritage } from "./templates/Heritage";
import { IslamicLuxury } from "./templates/IslamicLuxury";
import { usePreviewView } from "@/components/public/PreviewView";
import { PinviteMinimalis } from "./templates/PinviteMinimalis";
import { PinviteDianiCinematic } from "./templates/PinviteDianiCinematic";
import { GuestName } from "@/components/public/GuestName";
import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { Copy, MapPin } from "lucide-react";
import type { ElementNode } from "./types";
import { animationProps, animStyleAt, styleToCss } from "./registry";
import { PinviteDelia } from "./templates/PinviteDelia";
import { AyuDimas } from "./templates/AyuDimas";
import { useDeviceMode } from "./DeviceContext";
import { effectiveStyle, useBuilder } from "./store";
import { addWish, loadWishes, relativeTime, subscribeWishes } from "./wishes";

function hideClasses(n: ElementNode) {
  const a = n.advanced;
  return [
    a.hideDesktop ? "lg:hidden" : "",
    a.hideTablet ? "md:max-lg:hidden" : "",
    a.hideMobile ? "max-md:hidden" : "",
    a.customClass ?? "",
  ].join(" ");
}

function Countdown({ target, p = {} }: { target: string; p?: any }) {
  const [now, setNow] = useState<number | null>(null);
  useEffect(() => {
    setNow(Date.now());
    const t = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(t);
  }, []);
  const diff = now === null ? 0 : Math.max(0, new Date(target).getTime() - now);
  const d = Math.floor(diff / 86400000);
  const h = Math.floor((diff % 86400000) / 3600000);
  const m = Math.floor((diff % 3600000) / 60000);
  const s = Math.floor((diff % 60000) / 1000);
  const items = [{ v: d, l: p.labelDays || "Hari" }, { v: h, l: p.labelHours || "Jam" }, { v: m, l: p.labelMinutes || "Menit" }, { v: s, l: p.labelSeconds || "Detik" }];
  return (
    <div
      style={{
        display: "grid",
        gridTemplateColumns: `repeat(${p.columns ?? 4}, minmax(0,1fr))`,
        gap: p.gap ?? 16,
        maxWidth: p.maxWidth ?? 576,
        marginInline: "auto",
      }}
    >
      {items.map((it) => (
        <div
          key={it.l}
          style={{
            minWidth: 0,
            borderRadius: p.boxRadius ?? 16,
            background: p.boxBg || "rgba(255,255,255,0.7)",
            border: `${p.boxBorderWidth ?? 1}px solid ${p.boxBorderColor || "rgba(201,165,90,0.3)"}`,
            padding: `${p.boxPadY ?? 16}px ${p.boxPadX ?? 12}px`,
            textAlign: "center",
          }}
        >
          <div className="font-display" style={{ fontSize: p.numberSize ?? 32, color: p.numberColor || "var(--ink)" }}>
            {String(it.v).padStart(2, "0")}
          </div>
          <div style={{ marginTop: 4, fontSize: p.labelSize ?? 10, letterSpacing: "0.25em", textTransform: "uppercase", color: p.labelColor || "rgba(58,40,20,0.6)" }}>
            {it.l}
          </div>
        </div>
      ))}
    </div>
  );
}

function EventCard({ p, accent }: { p: any; accent: string }) {
  const ac = p.accent || accent;
  return (
    <div
      style={{
        maxWidth: p.maxWidth ?? 448,
        marginInline: "auto",
        borderRadius: p.cardRadius ?? 24,
        background: p.cardBg || "rgba(255,255,255,0.7)",
        border: `${p.cardBorderWidth ?? 1}px solid ${p.cardBorderColor || "rgba(201,165,90,0.3)"}`,
        padding: p.cardPadding ?? 32,
        textAlign: "center",
      }}
    >
      <div style={{ fontSize: p.titleSize ?? 10, letterSpacing: "0.3em", textTransform: "uppercase", color: ac }}>{p.title}</div>
      <div className="font-display" style={{ marginTop: 12, fontSize: p.dateSize ?? 30, color: p.textColor || "var(--ink)" }}>{p.date}</div>
      <div style={{ marginTop: 4, fontSize: p.bodySize ?? 14, color: p.textColor || "rgba(58,40,20,0.7)" }}>{p.time}</div>
      <div style={{ marginTop: 16, fontSize: p.bodySize ?? 14, color: p.textColor || "rgba(58,40,20,0.8)" }}>{p.venue}</div>
      {p.mapsUrl && (
        <a
          href={p.mapsUrl}
          target="_blank"
          rel="noreferrer"
          className="mt-5 inline-flex items-center gap-2 rounded-full px-4 py-2 text-xs"
          style={{ background: p.mapsBg || "var(--ink)", color: p.mapsColor || "#fff" }}
        >
          <MapPin size={14} /> {p.mapsLabel || "Lihat Lokasi"}
        </a>
      )}
    </div>
  );
}


function useWishes() {
  const [list, setList] = useState(() => loadWishes());
  useEffect(() => subscribeWishes(() => setList(loadWishes())), []);
  return list;
}

function GuestBook({ p = {} }: { p?: any }) {
  const preview = usePreviewView() !== null;
  const [name, setName] = useState(""); const [msg, setMsg] = useState("");
  const list = useWishes();
  return (
    <div className="mx-auto max-w-lg">
      <form onSubmit={(e) => { e.preventDefault(); if (preview || !name || !msg) return;
          addWish({ name, message: msg }); setName(""); setMsg(""); }}
        className="rounded-3xl bg-white/70 backdrop-blur ring-1 ring-[var(--gold)]/30 p-6 shadow-soft text-left">
        <input value={name} onChange={(e) => setName(e.target.value)} placeholder="Nama"
          className="w-full rounded-xl bg-white/80 px-4 py-3 text-sm ring-1 ring-[var(--gold)]/20 outline-none" />
        <textarea value={msg} onChange={(e) => setMsg(e.target.value)} placeholder="Ucapan & doa…" rows={3}
          className="mt-3 w-full rounded-xl bg-white/80 px-4 py-3 text-sm ring-1 ring-[var(--gold)]/20 outline-none" />
        <button disabled={preview} className="mt-3 w-full rounded-full bg-foreground text-background py-3 text-sm">Kirim Ucapan</button>
      </form>
      <WishList list={list} accent={p.accent} />
    </div>
  );
}

function WishList({ list, accent }: { list: ReturnType<typeof useWishes>; accent?: string }) {
  if (!list.length) return null;
  return (
    <div className="mt-5 space-y-3 text-left">
      {list.map((w) => (
        <div key={w.ts + w.name} className="rounded-2xl bg-white/60 ring-1 ring-[var(--gold)]/20 px-4 py-3 flex gap-3">
          <div
            className="grid h-9 w-9 shrink-0 place-items-center rounded-full text-sm font-semibold text-white"
            style={{ background: accent || "var(--gold)" }}
          >
            {w.name.trim().charAt(0).toUpperCase() || "?"}
          </div>
          <div className="min-w-0 flex-1">
            <div className="flex items-baseline justify-between gap-2">
              <div className="text-sm font-semibold truncate">{w.name}</div>
              <div className="text-[10px] uppercase tracking-widest text-foreground/40 shrink-0">{relativeTime(w.ts)}</div>
            </div>
            {w.attendance && <div className="text-[10px] uppercase tracking-widest" style={{ color: accent || "var(--gold)" }}>{w.attendance}</div>}
            <div className="text-sm text-foreground/70 mt-0.5">{w.message}</div>
          </div>
        </div>
      ))}
    </div>
  );
}

function Rsvp({ nextTargetId, p = {} }: { nextTargetId?: string; p?: any }) {
  const preview = usePreviewView() !== null;
  const [done, setDone] = useState(false);
  const [name, setName] = useState("");
  const [msg, setMsg] = useState("");
  const [attend, setAttend] = useState("");
  const [guests, setGuests] = useState("");
  const submit = () => {
    if (preview) return;
    if (name.trim()) addWish({ name: name.trim(), message: msg.trim(), attendance: attend || undefined, guests: guests ? Number(guests) : undefined });
    setDone(true);
    setTimeout(scrollNext, 250);
  };
  const scrollNext = () => {
    // Prefer explicit target, else scroll to the next top-level element after this RSVP.
    const targetId = nextTargetId;
    let target: HTMLElement | null = null;
    if (targetId) target = document.getElementById(targetId) || document.querySelector(`[data-el-id="${targetId}"]`);
    if (!target) {
      const self = document.activeElement?.closest?.("[data-el-id]") as HTMLElement | null;
      if (self && self.nextElementSibling) target = self.nextElementSibling as HTMLElement;
    }
    target?.scrollIntoView({ behavior: "smooth", block: "start" });
  };
  if (done) return (
    <div className="mx-auto max-w-md rounded-3xl bg-white/70 backdrop-blur p-8 ring-1 ring-[var(--gold)]/30 text-center">
      <div className="font-display text-2xl">Terima kasih 🤍</div>
      <p className="mt-2 text-sm text-foreground/70">Konfirmasimu telah kami terima.</p>
      <button onClick={scrollNext} className="mt-5 rounded-full bg-gradient-to-r from-[var(--gold)] to-[var(--rose)] text-white px-6 py-2.5 text-xs">Lanjut ke informasi pernikahan</button>
    </div>
  );
  return (
    <form onSubmit={(e) => { e.preventDefault(); submit(); }}
      className="mx-auto max-w-md rounded-3xl bg-white/70 backdrop-blur p-6 ring-1 ring-[var(--gold)]/30 text-left shadow-soft">
      <input placeholder={p.nameLabel || "Nama lengkap"} required value={name} onChange={(e) => setName(e.target.value)}
        className="w-full rounded-xl bg-white/80 px-4 py-3 text-sm ring-1 ring-[var(--gold)]/20 outline-none" />
      {p.showMessage !== false && (
        <textarea placeholder={p.messageLabel || "Ucapan & doa…"} rows={3} value={msg} onChange={(e) => setMsg(e.target.value)}
          className="mt-3 w-full rounded-xl bg-white/80 px-4 py-3 text-sm ring-1 ring-[var(--gold)]/20 outline-none" />
      )}
      <select required value={attend} onChange={(e) => setAttend(e.target.value)}
        className="mt-3 w-full rounded-xl bg-white/80 px-4 py-3 text-sm ring-1 ring-[var(--gold)]/20 outline-none">
        <option value="">-- Kehadiran --</option><option>Hadir</option><option>Tidak Hadir</option>
      </select>
      <input type="number" min={1} placeholder="Jumlah tamu" value={guests} onChange={(e) => setGuests(e.target.value)}
        className="mt-3 w-full rounded-xl bg-white/80 px-4 py-3 text-sm ring-1 ring-[var(--gold)]/20 outline-none" />
      <button disabled={preview} className="mt-4 w-full rounded-full bg-gradient-to-r from-[var(--gold)] to-[var(--rose)] text-white py-3 text-sm">
        {p.submitLabel || "Konfirmasi Kehadiran"}
      </button>
    </form>
  );
}

function WeddingGift({ accounts }: { accounts: { bank: string; number: string; name: string }[] }) {
  return (
    <div className="mx-auto grid max-w-lg gap-3">
      {accounts.map((a, i) => (
        <div key={i} className="rounded-3xl bg-white/70 backdrop-blur ring-1 ring-[var(--gold)]/30 p-5 text-left shadow-soft">
          <div className="text-[10px] tracking-[0.3em] uppercase text-[var(--gold)]">{a.bank}</div>
          <div className="mt-1 font-display text-2xl">{a.number}</div>
          <div className="text-sm text-foreground/70">a/n {a.name}</div>
          <button onClick={() => navigator.clipboard?.writeText(a.number)}
            className="mt-3 inline-flex items-center gap-2 rounded-full bg-foreground text-background px-3 py-1.5 text-xs">
            <Copy size={12} /> Salin Rekening
          </button>
        </div>
      ))}
    </div>
  );
}

function AudioBg({ src, autoplay, loop }: { src: string; autoplay?: boolean; loop?: boolean }) {
  const [playing, setPlaying] = useState(false);
  const ref = (el: HTMLAudioElement | null) => {
    if (!el) return;
    if (autoplay && !playing) {
      el.play().then(() => setPlaying(true)).catch(() => {});
    }
  };
  if (!src) return null;
  return (
    <div className="fixed bottom-6 left-6 z-40">
      <audio ref={ref} src={src} loop={loop} preload="auto" />
      <button
        onClick={() => {
          const el = document.querySelector("audio") as HTMLAudioElement | null;
          if (!el) return;
          if (el.paused) { el.play(); setPlaying(true); } else { el.pause(); setPlaying(false); }
        }}
        className="grid h-12 w-12 place-items-center rounded-full bg-white/80 backdrop-blur ring-1 ring-[var(--gold)]/30 shadow-luxe text-[var(--gold)]"
        title={playing ? "Pause music" : "Play music"}
      >
        {playing ? "❚❚" : "♪"}
      </button>
    </div>
  );
}

export function RenderElement({ node, editing = false }: { node: ElementNode; editing?: boolean }) {
  const device = useDeviceMode();
  const preview = useBuilder((s) => s.preview);
  const scrub = editing && (preview.scrubbing || preview.playing);
  const scrubTime = preview.time;
  const style = effectiveStyle(node, device);
  const css = styleToCss(style);
  const anim = animationProps(node);
  const cls = hideClasses(node);
  const p = node.props;

  let inner: React.ReactNode = null;

  switch (node.type) {
    case "guest-name":
      inner = <GuestName label={p.label} placeholder={p.placeholder} />;
      break;
    case "heading": {
      const Tag = (p.tag || "h2") as any;
      inner = <Tag style={{ margin: 0 }}>{p.text}</Tag>;
      break;
    }
    case "paragraph":
      inner = <p style={{ margin: 0, maxWidth: 640, marginInline: "auto" }}>{p.text}</p>;
      break;
    case "button": {
      const action = p.action || (p.url && p.url !== "#" ? "url" : "open-invitation");
      const handleClick = (e: React.MouseEvent) => {
        if (editing) { e.preventDefault(); return; }
        if (action === "open-invitation") {
          e.preventDefault();
          window.dispatchEvent(new CustomEvent("kb:open-invitation", { detail: { target: p.targetSectionId || null } }));
        } else if (action === "scroll" && p.targetSectionId) {
          e.preventDefault();
          document.getElementById(p.targetSectionId)?.scrollIntoView({ behavior: "smooth" });
        }
      };
      inner = (
        <a
          href={action === "url" ? p.url || "#" : "#"}
          target={action === "url" && p.newTab ? "_blank" : undefined}
          rel="noreferrer"
          onClick={handleClick}
          style={{
            display: "inline-flex",
            width: "100%",
            height: "100%",
            minHeight: 0,
            minWidth: 0,
            alignItems: "center",
            justifyContent: style.textAlign === "left" ? "flex-start" : style.textAlign === "right" ? "flex-end" : "center",
            gap: 8,
            boxSizing: "border-box",
            background: style.background,
            color: style.color,
            borderRadius: style.radiusCorners ? style.radiusCorners.map((n) => `${n}px`).join(" ") : style.borderRadius,
            border: style.borderWidth ? `${style.borderWidth}px solid ${style.borderColor || "currentColor"}` : undefined,
            fontSize: style.fontSize,
            fontWeight: style.fontWeight,
            letterSpacing: style.letterSpacing ? `${style.letterSpacing}px` : undefined,
            textTransform: (style.textTransform && style.textTransform !== "none" ? style.textTransform : undefined) as any,
            lineHeight: style.lineHeight ?? 1.2,
            padding: `${p.padY ?? 10}px ${p.padX ?? 20}px`,
            textDecoration: "none",
            whiteSpace: p.wrap ? "normal" : "nowrap",
            overflow: "hidden",
          }}
        >
          {p.icon ? <span style={{ fontSize: "1em" }}>{p.icon}</span> : null}
          <span style={{ minWidth: 0, overflow: "hidden", textOverflow: "ellipsis" }}>{p.text}</span>
        </a>
      );
      break;
    }
    case "divider":
      inner = <div className="mx-auto h-px max-w-xs bg-gradient-to-r from-transparent via-[var(--gold)]/60 to-transparent" />;
      break;
    case "spacer":
      inner = <div style={{ height: p.height || 40 }} />;
      break;
    case "image": {
      const shape: string = p.shape || "rect";
      const radius =
        shape === "circle" ? "50%" :
        shape === "oval" ? "50% / 50%" :
        shape === "squircle" ? "28%" :
        style.radiusCorners ? style.radiusCorners.map((n) => `${n}px`).join(" ") :
        `${style.borderRadius ?? 0}px`;
      const clip =
        shape === "diamond" ? "polygon(50% 0,100% 50%,50% 100%,0 50%)" :
        shape === "hexagon" ? "polygon(25% 0,75% 0,100% 50%,75% 100%,25% 100%,0 50%)" :
        shape === "arch" ? "inset(0 round 50% 50% 0 0)" :
        undefined;
      inner = (
        <div
          style={{
            width: "100%",
            height: "100%",
            minHeight: p.src ? undefined : 120,
            overflow: "hidden",
            borderRadius: radius,
            clipPath: clip,
            border: style.borderWidth ? `${style.borderWidth}px solid ${style.borderColor || "var(--gold)"}` : undefined,
            background: "rgba(0,0,0,0.04)",
          }}
        >
          {p.src ? (
            <img
              src={p.src}
              alt={p.alt || ""}
              draggable={false}
              style={{
                width: "100%",
                height: "100%",
                display: "block",
                objectFit: (p.fit || "cover") as any,
                objectPosition: `${p.focalX ?? 50}% ${p.focalY ?? 50}%`,
                transform: `scale(${p.zoom ?? 1}) translate(${p.offsetX ?? 0}px, ${p.offsetY ?? 0}px)`,
                filter: p.grayscale ? "grayscale(1)" : undefined,
              }}
            />
          ) : (
            <div className="grid h-full w-full place-items-center text-xs text-foreground/40">Pilih foto →</div>
          )}
        </div>
      );
      break;
    }

    case "decoration": {
      const align = p.align || "center";
      const justify = align === "left" ? "flex-start" : align === "right" ? "flex-end" : "center";
      inner = (
        <div style={{ display: "flex", justifyContent: justify, pointerEvents: "none" }}>
          {p.src ? (
            <img
              src={p.src}
              alt=""
              style={{
                width: p.width || 220,
                maxWidth: "100%",
                transform: `translate(${p.offsetX || 0}px, ${p.offsetY || 0}px) rotate(${p.rotate || 0}deg) scaleX(${p.flip ? -1 : 1})`,
                opacity: p.opacity ?? 1,
                userSelect: "none",
              }}
              draggable={false}
            />
          ) : (
            <div className="text-xs text-foreground/40 italic">Pilih dekorasi dari Library →</div>
          )}
        </div>
      );
      break;
    }
    case "video":
      inner = p.src ? (
        <video
          src={p.src}
          poster={p.poster || undefined}
          autoPlay={p.autoplay}
          loop={p.loop}
          muted={p.muted}
          controls={p.controls}
          playsInline
          className="mx-auto block w-full max-w-3xl"
          style={{ borderRadius: style.borderRadius }}
        />
      ) : (
        <div className="mx-auto max-w-3xl aspect-video grid place-items-center rounded-3xl bg-white/40 ring-1 ring-dashed ring-[var(--gold)]/40 text-foreground/40 text-sm">
          Pilih video dari Library →
        </div>
      );
      break;
    case "audio-bg":
      // No inline render; rely on global AudioBg in preview. In editor show a placeholder card.
      if (editing) {
        inner = (
          <div className="mx-auto max-w-md rounded-2xl bg-white/60 ring-1 ring-[var(--gold)]/30 px-5 py-4 text-center text-sm">
            🎵 Musik Background — {p.src ? "siap diputar" : "pilih audio dari Library"}
            <div className="mt-1 text-[10px] uppercase tracking-widest text-foreground/50">Tampil sebagai tombol play di pojok saat preview</div>
          </div>
        );
      } else {
        inner = <AudioBg src={p.src} autoplay={p.autoplay} loop={p.loop} />;
      }
      break;
    case "gallery":
      inner = (
        <div className="mx-auto grid gap-3 max-w-3xl" style={{ gridTemplateColumns: `repeat(${p.columns || 2}, minmax(0,1fr))` }}>
          {(p.images || []).map((src: string, i: number) => (
            <img key={i} src={src} alt="" className="aspect-square w-full object-cover rounded-2xl" />
          ))}
        </div>
      );
      break;
    case "hero-couple":
      inner = (
        <div className="relative mx-auto h-full w-full max-w-full overflow-hidden rounded-3xl">
          <img src={p.image} alt="" className="absolute inset-0 h-full w-full object-cover" />
          <div className="absolute inset-0 bg-gradient-to-b from-black/30 via-black/40 to-black/70" />
          <div className="relative px-6 py-24 text-center text-white">
            <div className="text-[10px] tracking-[0.4em] uppercase">{p.tagline}</div>
            <div className="mt-6 font-display text-5xl md:text-7xl">
              {p.groom} <em className="italic opacity-80">&</em> {p.bride}
            </div>
            <div className="mt-4 text-sm tracking-[0.3em] uppercase opacity-90">{p.date}</div>
            {p.showRecipient && <div className="mt-8"><GuestName /></div>}
          </div>
        </div>
      );
      break;
    case "profil-mempelai": {
      const shape: string = p.photoShape || "circle";
      const size = p.photoSize ?? 176;
      const photoRadius =
        shape === "circle" ? "50%" :
        shape === "oval" ? "50% / 40%" :
        shape === "squircle" ? "28%" :
        `${p.photoRadius ?? 0}px`;
      const photoClip =
        shape === "diamond" ? "polygon(50% 0,100% 50%,50% 100%,0 50%)" :
        shape === "hexagon" ? "polygon(25% 0,75% 0,100% 50%,75% 100%,25% 100%,0 50%)" :
        shape === "arch" ? "inset(0 round 50% 50% 0 0)" :
        undefined;
      const ringW = p.ringWidth ?? 4;
      const ringColor = p.ringColor || "rgba(201,165,90,0.4)";
      const layout = p.layout || "side";
      inner = (
        <div
          style={{
            display: "grid",
            gridTemplateColumns: layout === "stack" ? "1fr" : "1fr 1fr",
            gap: p.gap ?? 32,
            maxWidth: p.maxWidth ?? 768,
            marginInline: "auto",
          }}
        >
          {[{ name: p.groomName, parents: p.groomParents, photo: p.groomPhoto },
            { name: p.brideName, parents: p.brideParents, photo: p.bridePhoto }].map((m, i) => (
            <div key={i} style={{ textAlign: "center" }}>
              <div
                style={{
                  width: size,
                  height: shape === "oval" ? size * 1.2 : size,
                  marginInline: "auto",
                  overflow: "hidden",
                  borderRadius: photoRadius,
                  clipPath: photoClip,
                  border: ringW ? `${ringW}px solid ${ringColor}` : undefined,
                  background: p.photoBg || "rgba(0,0,0,0.04)",
                  boxSizing: "border-box",
                }}
              >
                {m.photo && (
                  <img
                    src={m.photo}
                    alt={m.name}
                    draggable={false}
                    style={{
                      width: "100%",
                      height: "100%",
                      display: "block",
                      objectFit: (p.photoFit || "cover") as any,
                      objectPosition: `${p.focalX ?? 50}% ${p.focalY ?? 50}%`,
                    }}
                  />
                )}
              </div>
              <div
                className="font-display"
                style={{ marginTop: p.nameGap ?? 20, fontSize: p.nameSize ?? 30, color: p.nameColor || style.color, fontWeight: p.nameWeight ?? undefined }}
              >
                {m.name}
              </div>
              <div style={{ marginTop: 8, fontSize: p.parentsSize ?? 14, color: p.parentsColor || "rgba(58,40,20,0.6)" }}>
                {m.parents}
              </div>
            </div>
          ))}
        </div>
      );
      break;
    }

    case "countdown": inner = <Countdown target={p.targetDate} p={p} />; break;
    case "event-akad": inner = <EventCard p={p} accent="var(--gold)" />; break;
    case "event-resepsi": inner = <EventCard p={p} accent="var(--rose)" />; break;
    case "story-timeline":
      inner = (
        <div className="mx-auto max-w-xl text-left">
          <ol className="relative ml-4 border-l border-[var(--gold)]/40">
            {(p.items || []).map((it: any, i: number) => (
              <li key={i} className="mb-8 ml-6">
                <span className="absolute -left-2 mt-1 h-3 w-3 rounded-full bg-[var(--gold)]" />
                <div className="text-[10px] tracking-[0.3em] uppercase text-[var(--gold)]">{it.date}</div>
                <div className="mt-1 font-display text-2xl">{it.title}</div>
                <p className="mt-1 text-sm text-foreground/70">{it.text}</p>
              </li>
            ))}
          </ol>
        </div>
      );
      break;
    case "wedding-gift": inner = <WeddingGift accounts={p.accounts || []} />; break;
    case "rsvp":
      inner = (<><div className="mb-6 text-center font-display text-3xl">{p.title}</div><Rsvp nextTargetId={p.nextTargetId} p={p} /></>);
      break;
    case "guestbook":
      inner = (<><div className="mb-6 text-center font-display text-3xl">{p.title}</div><GuestBook p={p} /></>);
      break;
    case "maps":
      inner = (
        <div className="mx-auto max-w-3xl overflow-hidden rounded-3xl ring-1 ring-[var(--gold)]/30">
          <iframe src={p.embedUrl} className="aspect-video w-full" loading="lazy" referrerPolicy="no-referrer-when-downgrade" />
        </div>
      );
      break;
    case "love-story":
    case "doa":
      inner = <p style={{ margin: 0, maxWidth: 640, marginInline: "auto" }}>{p.text}</p>;
      break;
    case "section":
      inner = <div className="text-center text-foreground/50">{p.children}</div>;
      break;
    case "template-pinvite-islamic-modern":
    case "template-pinvite-minimal-modern":
    case "template-pinvite-jewel-tones":
    case "template-pinvite-joglo":
    case "template-pinvite-diani-putih":
    case "template-ivory-botanical":
    case "template-premium-romance":
    case "template-taman-cerita":
    case "template-garden":
    case "template-paspor-dua-hati":
    case "template-surat-kabar-v16":
    case "template-warta-dua-hati":
    case "template-sekar-pendopo":
    case "template-hening-antara":
    case "template-sela":
    case "template-satu-tim":
    case "template-pinvite-adrian-clara":
    case "template-pinvite-ultra-mewah":
    case "template-pinvite-lumen":
    case "template-pinvite-botanical":
    case "template-pinvite-cinematic":
    case "template-pinvite-heritage":
    case "template-heritage":
    case "template-pinvite-islamic-luxury":
    case "template-islamic-luxury":
    case "template-pinvite-minimalis":
    case "template-pinvite-diani-cinematic":
    case "template-pinvite-diani":
    case "template-ayu-dimas": {
      inner = (
        <div
          data-canvas-scroll="1"
          className="relative w-full"
          style={
            editing
              ? { height: "100%", overflowY: "auto", overflowX: "hidden", border: "1px dashed var(--gold)", overscrollBehavior: "contain", pointerEvents: "auto" }
              : undefined
          }
        >
          {node.type === "template-pinvite-islamic-modern" ? <PinviteIslamicModern data={p.data || {}} editing={editing} /> :
            node.type === "template-pinvite-minimal-modern" ? <PinviteMinimalModern data={p.data || {}} editing={editing} /> :
            node.type === "template-pinvite-jewel-tones" ? <PinviteJewelTones data={p.data || {}} editing={editing} /> :
            node.type === "template-pinvite-joglo" ? <ImportedHtmlInvitation variant="joglo" data={p.data} editing={editing} /> :
            node.type === "template-pinvite-diani-putih" ? <ImportedHtmlInvitation variant="diani-putih" data={p.data} editing={editing} /> :
            node.type === "template-ivory-botanical" ? <IvoryBotanicalInvitation data={p.data} editing={editing} /> :
            node.type === "template-premium-romance" ? <PremiumRomanceInvitation data={p.data} editing={editing} /> :
            node.type === "template-taman-cerita" ? <TamanCerita data={p.data} editing={editing} /> :
            node.type === "template-garden" ? <GardenInvitation data={p.data} editing={editing} /> :
            node.type === "template-paspor-dua-hati" ? <PassportInvitation data={p.data} editing={editing} /> :
            node.type === "template-surat-kabar-v16" ? <NewspaperInvitation variant="v16" data={p.data} editing={editing} /> :
            node.type === "template-warta-dua-hati" ? <NewspaperInvitation data={p.data} editing={editing} /> :
            node.type === "template-sekar-pendopo" ? <SekarPendopo data={p.data} editing={editing} /> :
            node.type === "template-hening-antara" ? <HeningAntara data={p.data} editing={editing} /> :
            node.type === "template-sela" ? <Sela data={p.data} editing={editing} /> :
            node.type === "template-satu-tim" ? <SatuTim data={p.data} editing={editing} /> :
            node.type === "template-pinvite-adrian-clara" ? <WeddingInvitation data={p.data} editing={editing} /> :
            node.type === "template-pinvite-ultra-mewah" ? <PinviteUltraMewah data={p.data} editing={editing} /> :
            node.type === "template-pinvite-lumen" ? <PinviteLumen data={p.data || {}} editing={editing} /> :
            node.type === "template-pinvite-botanical" ? <PinviteBotanical data={p.data || {}} editing={editing} /> :
            node.type === "template-pinvite-cinematic" ? <PinviteCinematic data={p.data || {}} editing={editing} /> :
            (node.type === "template-heritage" || node.type === "template-pinvite-heritage") ? <Heritage data={p.data || {}} editing={editing} /> :
            (node.type === "template-islamic-luxury" || node.type === "template-pinvite-islamic-luxury") ? <IslamicLuxury data={p.data || {}} editing={editing} /> :
            node.type === "template-pinvite-minimalis"
            ? <PinviteMinimalis data={p.data || {}} editing={editing} />
            : node.type === "template-pinvite-diani-cinematic"
            ? <PinviteDianiCinematic data={p.data || {}} editing={editing} />
            : (node.type === "template-ayu-dimas" || node.type === "template-pinvite-diani")
            ? <AyuDimas data={p.data || {}} editing={editing} />
            : <PinviteDelia data={p.data || {}} editing={editing} />}
        </div>
      );
      break;
    }
    case "template-pinvite": {
      inner = (
        <div
          data-canvas-scroll="1"
          className="relative w-full"
          style={
            editing
              ? { height: "100%", overflowY: "hidden", overflowX: "hidden", border: "1px dashed var(--gold)", overscrollBehavior: "contain", pointerEvents: "auto" }
              : undefined
          }
        >
          <PinviteDelia data={p.data || {}} editing={editing} />
        </div>
      );
      break;
    }
    case "frame": {
      const w = p.fullpage ? "100%" : `${p.width || 390}px`;
      const h = p.fullpage ? "100vh" : `${p.height || 720}px`;
      const bg = p.bgImage
        ? `url(${p.bgImage}) center/${p.bgFit || "cover"} no-repeat, ${p.bgColor || "#fff"}`
        : (p.bgColor || "#fff");
      inner = (
        <div
          style={{
            position: "relative",
            width: w,
            height: h,
            margin: "0 auto",
            background: bg,
            border: p.borderWidth ? `${p.borderWidth}px solid ${p.borderColor || "#c9a55a"}` : undefined,
            borderRadius: style.borderRadius,
            overflow: p.overflow || "hidden",
            boxShadow: p.shadow ? "0 30px 60px -20px rgba(58,40,20,0.25)" : undefined,
          }}
        >
          {(node.children || []).map((c) => {
            const cp = c.pos || { x: 0, y: 0, w: 200, h: 0, z: 1, rotate: 0 };
            return (
              <div
                key={c.id}
                style={{
                  position: "absolute",
                  left: cp.x,
                  top: cp.y,
                  width: cp.w,
                  height: cp.h ? cp.h : undefined,
                  transform: cp.rotate ? `rotate(${cp.rotate}deg)` : undefined,
                  zIndex: cp.z ?? 1,
                }}
              >
                <RenderElement node={c} editing={editing} />
              </div>
            );
          })}
        </div>
      );
      break;
    }
  }

  const personalizationScope = paletteScope(node.type, p.data?.palette);
  const personalizationCss = templatePaletteCss(node.type, p.data?.palette);
  const personalization = personalizationCss ? <style>{personalizationCss}</style> : null;

  // Re-trigger animation on advanced change so editor shows live preview
  const animKey = editing ? JSON.stringify(node.advanced) : undefined;
  const anim2 = node.advanced.animation ?? "none";
  // Loop animations should always animate (no scroll gate).
  const isLoop = ["float", "sway", "pulse", "shake", "wobble", "glow"].includes(anim2);
  const boxed = ["button", "image", "frame", "video"].includes(node.type) || isPinviteTemplate(node.type);
  const wrapCss: React.CSSProperties = boxed
    ? { ...css, width: "100%", height: "100%", boxSizing: "border-box", padding: node.type === "button" || node.type === "image" || isPinviteTemplate(node.type) ? 0 : (css as any).padding }
    : css;

  // Timeline scrubbing: render the exact frozen state at the playhead time.
  if (scrub) {
    return (
      <div data-el-id={node.id} data-kb-palette={personalizationScope} style={{ ...wrapCss, ...animStyleAt(node, scrubTime) }} className={cls}>
        {personalization}{inner}
      </div>
    );
  }

  return (
    <motion.div
      key={animKey}
      data-el-id={node.id}
      data-kb-palette={personalizationScope}
      style={wrapCss}
      className={cls}
      initial={anim.initial}
      whileInView={editing || isLoop ? undefined : anim.animate}
      animate={editing || isLoop ? anim.animate : undefined}
      viewport={{ once: false, amount: 0.15, margin: "0px 0px -10% 0px" }}
      transition={anim.transition}
    >

      {personalization}{inner}
    </motion.div>
  );
}
