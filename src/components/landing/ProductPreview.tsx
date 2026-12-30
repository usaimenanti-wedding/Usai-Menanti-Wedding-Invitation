import { DEFAULT_LANDING, useLandingContent } from "@/lib/kb/siteContent";
import { Check, ChevronRight, Menu, Plus, Search } from "lucide-react";
import hero from "@/assets/hero.jpg";

type Props = { kind?: "invitation" | "dashboard"; image?: string; className?: string };
/** Illustrative product artwork: no personal records or live metrics are exposed. */
export function ProductPreview({ kind = "invitation", image, className = "" }: Props) {
  const c = useLandingContent().data ?? DEFAULT_LANDING;
  return (
    <div className={`kb-device ${className}`} aria-hidden="true">
      <div className="kb-device-camera" />
      {kind === "invitation" ? (
        <div className="kb-invitation-screen">
          <img
            src={image || hero}
            alt=""
            width={390}
            height={780}
            loading="lazy"
            decoding="async"
          />
          <div className="kb-invitation-shade" />
          <div className="kb-screen-top">
            <span>U M</span>
            <Menu size={12} />
          </div>
          <div className="kb-invitation-copy">
            <span className="kb-invitation-eyebrow">THE WEDDING OF</span>
            <span className="kb-couple-name">{c.product.couple}</span>
            <span className="kb-invitation-date">{c.product.date}</span>
          </div>
          <div className="kb-invitation-recipient">
            <span>Kepada Yth.</span>
            <strong>{c.product.recipient}</strong>
            <span className="kb-screen-button">
              {c.product.openLabel} <ChevronRight size={11} />
            </span>
          </div>
        </div>
      ) : (
        <div className="kb-dashboard-screen">
          <div className="kb-dashboard-brand">
            U M <span>{c.brand.name}</span>
            <Menu size={12} />
          </div>
          <strong className="kb-dashboard-title">Dasbor Undangan</strong>
          <p>{c.product.couple}</p>
          <div className="kb-dashboard-tabs">
            <span>Tamu</span>
            <span>RSVP</span>
            <span>Ucapan</span>
          </div>
          <div className="kb-dashboard-search">
            <Search size={11} /> Cari nama tamu...
          </div>
          <div className="kb-dashboard-list-label">
            Daftar tamu <Plus size={12} />
          </div>
          {[
            ["AP", "Anisa Putri", "Hadir"],
            ["RP", "Rizky Pratama", "Hadir"],
            ["DL", "Dewi Lestari", "Menunggu"],
            ["AF", "Ahmad Fauzi", "Tidak hadir"],
            ["SN", "Sinta Nurhayati", "Hadir"],
          ].map(([initial, name, status]) => (
            <div className="kb-guest-preview" key={name}>
              <span className="kb-guest-avatar">{initial}</span>
              <span>
                {name}
                <small>Undangan personal</small>
              </span>
              <span
                className={`kb-guest-status ${status === "Hadir" ? "is-confirmed" : status === "Menunggu" ? "is-pending" : "is-declined"}`}
              >
                {status === "Hadir" && <Check size={8} />}
                {status}
              </span>
            </div>
          ))}
          <div className="kb-dashboard-note">Semua cerita, dalam satu tempat.</div>
        </div>
      )}
      <div className="kb-device-home" />
    </div>
  );
}

export function DesktopInvitation({ image }: { image?: string }) {
  const c = useLandingContent().data ?? DEFAULT_LANDING;
  return (
    <div className="kb-desktop-device" aria-hidden="true">
      <div className="kb-desktop-screen">
        <img
          src={image || hero}
          alt=""
          width={1000}
          height={650}
          decoding="async"
          fetchPriority="high"
        />
        <div className="kb-desktop-shade" />
        <span className="kb-desktop-brand">{c.brand.name}</span>
        <div className="kb-desktop-copy">
          <span>THE WEDDING OF</span>
          <strong>{c.product.couple}</strong>
          <span>{c.product.dateLong}</span>
        </div>
        <span className="kb-desktop-caption">{c.product.caption}</span>
      </div>
      <div className="kb-desktop-keyboard" />
    </div>
  );
}
