import { useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { applicationApi } from "@/lib/data/application-api";
import { confirmCheckIn, getCheckInTicket, getPublicTicket } from "@/lib/kb/guestbook";
import { BrandLogo } from "@/components/BrandLogo";

export const Route = createFileRoute("/_authenticated/check-in/$token")({ component: CheckInPage });
function CheckInPage() {
  const { token } = Route.useParams();
  const qc = useQueryClient();
  const [message, setMessage] = useState("");
  const ticket = useQuery({
    queryKey: ["check-in", token],
    queryFn: () =>
      getPublicTicket(token) ? getCheckInTicket(token) : applicationApi.inspectTicket(token),
    retry: false,
  });
  const confirm = async () => {
    try {
      const result = getPublicTicket(token)
        ? confirmCheckIn(token)
        : {
            ticket: await applicationApi.checkIn(token),
            alreadyCheckedIn: !!ticket.data?.checked_in_at,
          };
      setMessage(
        result.alreadyCheckedIn ? "Tamu sudah check-in sebelumnya." : "Check-in berhasil dicatat.",
      );
      qc.invalidateQueries({ queryKey: ["check-in", token] });
      qc.invalidateQueries({ queryKey: ["guestbook"] });
    } catch (e) {
      setMessage(e instanceof Error ? e.message : "Gagal mencatat check-in.");
    }
  };
  return (
    <main className="grid min-h-screen place-items-center bg-background px-5 py-12">
      <div className="w-full max-w-md rounded-3xl border border-border bg-card p-7 shadow-soft">
        <BrandLogo />
        <h1 className="mt-7 text-2xl font-semibold">Check-in Guestbook</h1>
        {ticket.isPending ? (
          <p className="mt-4">Memeriksa QR…</p>
        ) : ticket.error ? (
          <p className="mt-4 text-sm text-destructive">{ticket.error.message}</p>
        ) : ticket.data ? (
          <div className="mt-5">
            <h2 className="text-xl font-semibold">{ticket.data.name}</h2>
            <p className="mt-2 text-sm">{ticket.data.pax} orang · RSVP Hadir</p>
            <p className="mt-3 text-sm text-muted-foreground">
              {ticket.data.checked_in_at
                ? `Sudah check-in pada ${new Date(ticket.data.checked_in_at).toLocaleString("id-ID")}`
                : "Belum check-in. Pastikan identitas tamu sebelum mencatat kedatangan."}
            </p>
            <button
              onClick={confirm}
              disabled={!!ticket.data.checked_in_at}
              className="mt-5 min-h-12 w-full rounded-full bg-foreground px-5 text-sm text-background disabled:opacity-50"
            >
              Konfirmasi check-in
            </button>
          </div>
        ) : null}
        {message && (
          <p role="status" className="mt-4 text-sm">
            {message}
          </p>
        )}
        <Link to="/dashboard/guestbook" className="mt-6 inline-block text-sm underline">
          Kembali ke guestbook
        </Link>
      </div>
    </main>
  );
}
