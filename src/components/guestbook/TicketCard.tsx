import { useRef } from "react";
import { QRCodeCanvas } from "qrcode.react";
import { Download } from "lucide-react";
import { checkInUrl, type GuestbookTicket } from "@/lib/kb/guestbook";

export function TicketCard({ ticket }: { ticket: GuestbookTicket }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const url = checkInUrl(ticket.token);
  const download = () => {
    if (!canvas.current) return;
    const link = document.createElement("a");
    link.href = canvas.current.toDataURL("image/png");
    link.download = `guestbook-${ticket.id}.png`;
    link.click();
  };
  return (
    <div
      className="mt-5 rounded-2xl border border-border bg-white p-4 sm:p-6 text-center text-foreground"
      role="status"
    >
      <h3 className="text-lg font-semibold">QR kehadiranmu siap</h3>
      <p className="mt-2 text-sm">
        {ticket.name} · {ticket.pax} orang
      </p>
      <div className="mx-auto my-5 w-fit max-w-full rounded-xl bg-white p-3">
        <QRCodeCanvas
          ref={canvas}
          value={url}
          size={220}
          style={{ maxWidth: "100%", height: "auto" }}
          level="M"
          marginSize={4}
          title={`QR check-in untuk ${ticket.name}`}
        />
      </div>
      <p className="mx-auto max-w-xs text-xs leading-relaxed text-muted-foreground">
        Simpan QR ini dan tunjukkan ke petugas saat tiba di acara. QR baru dianggap check-in setelah
        dikonfirmasi petugas.
      </p>
      <button
        type="button"
        onClick={download}
        className="mt-4 inline-flex min-h-11 items-center gap-2 rounded-full bg-foreground px-5 py-2 text-sm text-background"
      >
        <Download size={15} />
        Simpan QR-Code
      </button>
      {ticket.checked_in_at && (
        <p className="mt-3 text-xs text-emerald-700">Kehadiran sudah dicatat.</p>
      )}
    </div>
  );
}
