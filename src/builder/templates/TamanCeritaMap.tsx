import { useState } from "react";
import { ArrowRight, MapPin, Navigation } from "lucide-react";

type Location = { venue: string; address: string; mapsUrl?: string };
export function tamanCeritaMapLinks(event: Location) {
  let direct: URL | null = null;
  try {
    const url = new URL(event.mapsUrl || "");
    if (
      url.protocol === "https:" &&
      ["www.google.com", "google.com", "maps.google.com", "maps.app.goo.gl", "goo.gl"].includes(
        url.hostname,
      ) &&
      (url.hostname === "maps.app.goo.gl" ||
        url.pathname.startsWith("/maps") ||
        url.hostname === "maps.google.com")
    )
      direct = url;
  } catch {
    /* Generate a Google Maps search from the configured venue and address. */
  }
  const address = /akan diatur|belum diatur|alamat lengkap akan/i.test(event.address)
    ? ""
    : event.address.trim();
  const venue = /^lokasi (akad|resepsi)$/i.test(event.venue.trim()) ? "" : event.venue.trim();
  const query =
    direct?.searchParams.get("query") ||
    direct?.searchParams.get("q") ||
    [venue, address].filter(Boolean).join(", ");
  const encoded = encodeURIComponent(query);
  return {
    search:
      direct?.href ||
      (query ? `https://www.google.com/maps/search/?api=1&query=${encoded}` : undefined),
    directions: query ? `https://www.google.com/maps/dir/?api=1&destination=${encoded}` : undefined,
    embed: query ? `https://www.google.com/maps?q=${encoded}&output=embed` : undefined,
  };
}
export function TamanCeritaMap({ event, label }: { event: Location; label: string }) {
  const links = tamanCeritaMapLinks(event),
    [interactive, setInteractive] = useState(false);
  if (!links.search) return null;
  return (
    <div className="tc-location">
      {links.embed && (
        <div className="tc-map-frame">
          <iframe
            src={links.embed}
            title={`Peta ${label} — ${event.venue}`}
            loading="lazy"
            referrerPolicy="no-referrer-when-downgrade"
            allowFullScreen
            tabIndex={interactive ? 0 : -1}
            style={{ pointerEvents: interactive ? "auto" : "none" }}
          />
          <button
            type="button"
            className="tc-map-toggle"
            aria-pressed={interactive}
            onClick={() => setInteractive((v) => !v)}
          >
            <MapPin size={12} />
            {interactive ? "Selesai melihat peta" : "Aktifkan peta"}
          </button>
        </div>
      )}
      <div className="tc-map-links">
        <a href={links.search} target="_blank" rel="noopener noreferrer">
          <MapPin size={14} />
          Google Maps
          <ArrowRight size={13} />
        </a>
        {links.directions && (
          <a href={links.directions} target="_blank" rel="noopener noreferrer">
            <Navigation size={14} />
            Petunjuk arah
          </a>
        )}
      </div>
    </div>
  );
}
