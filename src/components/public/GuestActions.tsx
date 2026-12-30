import { applicationApi } from "@/lib/data/application-api";
import { TicketCard } from "@/components/guestbook/TicketCard";
import { getPublicTicket, getSavedDemoRsvp, submitPublicRsvp, type GuestbookTicket } from "@/lib/kb/guestbook";
import { useEffect, useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Heart, Loader2, Send } from "lucide-react";
import { toast } from "sonner";
import { dataClient } from "@/lib/data/client";
import { guestReceiptKey, readGuestReceipt, saveGuestReceipt } from "@/lib/kb/guestReceiptStorage";
import { relativeTime } from "@/lib/kb/types";

interface Props {
  serverSlug?: string;
  guestToken?: string;
  invitationId: string;
  guestId: string | null;
  guestName: string;
  rsvpEnabled: boolean;
  wishesEnabled: boolean;
  guestbookEnabled: boolean;
}

/** RSVP + wishes block appended to every published invitation. */
export function GuestActions({
  serverSlug,
  guestToken,
  invitationId,
  guestId,
  guestName,
  rsvpEnabled,
  wishesEnabled,
  guestbookEnabled,
}: Props) {
  const qc = useQueryClient();
  const [name, setName] = useState(guestName);
  const [ticket, setTicket] = useState<GuestbookTicket | null>(null);
  const [attendance, setAttendance] = useState<"hadir" | "tidak_hadir" | null>(null);
  const [pax, setPax] = useState(1);
  const [message, setMessage] = useState("");
  const [sending, setSending] = useState(false);
  const [done, setDone] = useState(false);
  const [restoring, setRestoring] = useState(true);
  const [restoreError, setRestoreError] = useState(false);
  const [restoreAttempt, setRestoreAttempt] = useState(0);
  const [wishName, setWishName] = useState(guestName);
  const [wishText, setWishText] = useState("");
  const [sendingWish, setSendingWish] = useState(false);

  useEffect(() => {
    setName(guestName);
    setWishName(guestName);
  }, [guestName]);

  const receiptKey = guestReceiptKey(invitationId, guestToken, guestId);
  useEffect(() => {
    let cancelled = false;
    setDone(false);
    setTicket(null);
    setAttendance(null);
    setRestoring(true);
    setRestoreError(false);
    const legacyKey = guestToken && !guestId ? receiptKey : `kb_guestbook_receipt_${invitationId}_${guestId || "anonymous"}`;
    const restore = async () => {
      const submissionKey = readGuestReceipt(receiptKey + "_submission") || readGuestReceipt(legacyKey + "_submission") || undefined;
      if (submissionKey) saveGuestReceipt(receiptKey + "_submission", submissionKey);
      let saved;
      if (serverSlug) {
        saved = guestToken || submissionKey
          ? await applicationApi.publicRsvpState(serverSlug, { guestToken, submissionKey }) : null;
      } else {
        saved = getSavedDemoRsvp(invitationId, guestId, readGuestReceipt(receiptKey + "_response"));
      }
      // Migrate old tab-only QR receipts when no response identity was stored yet.
      if (!saved) {
        const token = readGuestReceipt(receiptKey) || readGuestReceipt(legacyKey);
        if (token && guestbookEnabled) {
          try {
            const ticket = serverSlug ? await applicationApi.publicReceipt(token) : getPublicTicket(token);
            if (ticket?.invitation_id === invitationId && (serverSlug || ticket.guest_id === guestId))
              saved = { response: { status: "hadir", name: ticket.name, pax: ticket.pax }, ticket };
          } catch (error) {
            if ((error as { status?: number }).status !== 404) throw error;
          }
        }
      }
      if (cancelled || !saved) return;
      setAttendance(saved.response.status === "hadir" ? "hadir" : "tidak_hadir");
      if ("name" in saved.response && typeof saved.response.name === "string") setName(saved.response.name);
      if ("pax" in saved.response && typeof saved.response.pax === "number") setPax(saved.response.pax);
      setTicket(guestbookEnabled ? saved.ticket : null);
      setDone(true);
      if (saved.ticket) saveGuestReceipt(receiptKey, saved.ticket.token);
    };
    void restore().catch(() => { if (!cancelled) setRestoreError(true); })
      .finally(() => { if (!cancelled) setRestoring(false); });
    return () => { cancelled = true; };
  }, [receiptKey, invitationId, guestId, guestToken, guestbookEnabled, serverSlug, restoreAttempt]);

  const wishes = useQuery({
    queryKey: ["public-wishes", invitationId],
    queryFn: async () => {
      if (serverSlug) return applicationApi.publicWishes(serverSlug);
      const { data, error } = await dataClient
        .from("wishes")
        .select("id, name, message, created_at")
        .eq("invitation_id", invitationId)
        .eq("hidden", false)
        .order("created_at", { ascending: false })
        .limit(50);
      if (error) throw error;
      return data ?? [];
    },
    enabled: wishesEnabled,
    refetchInterval: serverSlug ? 15000 : false,
  });

  useEffect(() => {
    if (!wishesEnabled || serverSlug) return;
    const channel = dataClient
      .channel(`public-wishes-${invitationId}`)
      .on(
        "postgres_changes",
        {
          event: "*",
          schema: "public",
          table: "wishes",
          filter: `invitation_id=eq.${invitationId}`,
        },
        () => qc.invalidateQueries({ queryKey: ["public-wishes", invitationId] }),
      )
      .subscribe();
    return () => {
      dataClient.removeChannel(channel);
    };
  }, [invitationId, wishesEnabled, qc, serverSlug]);

  async function submitRsvp(e: React.FormEvent) {
    e.preventDefault();
    if (sending || restoring || restoreError) return;
    if (!name.trim()) {
      toast.error("Isi nama kamu terlebih dahulu.");
      return;
    }
    const submitted = (e.nativeEvent as SubmitEvent).submitter as HTMLButtonElement | null;
    const status = submitted?.value === "tidak_hadir" ? "tidak_hadir" : "hadir";
    setSending(true);
    try {
      const submissionKey = receiptKey + "_submission";
      let key = readGuestReceipt(submissionKey);
      if (!key) {
        key = crypto.randomUUID();
        saveGuestReceipt(submissionKey, key);
      }
      const result = serverSlug
        ? await applicationApi.submitRsvp(serverSlug, {
            name: name.trim(),
            status,
            pax: status === "hadir" ? Math.min(100, Math.max(1, Math.floor(pax) || 1)) : 0,
            message: message.trim() || null,
            guestToken,
            submissionKey: key,
          })
        : await submitPublicRsvp({
            invitation_id: invitationId,
            guest_id: guestId,
            name: name.trim(),
            status,
            pax: status === "hadir" ? Math.min(100, Math.max(1, Math.floor(pax) || 1)) : 0,
            message: message.trim() || null,
          });
      setTicket(result.ticket);
      setAttendance(result.response.status === "hadir" ? "hadir" : "tidak_hadir");
      saveGuestReceipt(receiptKey + "_response", result.response.id);
      setDone(true);
      if (result.ticket) saveGuestReceipt(receiptKey, result.ticket.token);
      toast.success("Terima kasih atas konfirmasinya!");
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Gagal mengirim konfirmasi. Coba lagi ya.",
      );
    } finally {
      setSending(false);
    }
  }

  async function submitWish(e: React.FormEvent) {
    e.preventDefault();
    if (!wishName.trim() || !wishText.trim()) return;
    setSendingWish(true);
    try {
      if (serverSlug) {
        await applicationApi.submitWish(serverSlug, {
          name: wishName.trim(),
          message: wishText.trim(),
        });
        setWishText("");
        await qc.invalidateQueries({ queryKey: ["public-wishes", invitationId] });
        toast.success("Ucapan terkirim.");
        return;
      }
      const { error } = await dataClient.from("wishes").insert({
        invitation_id: invitationId,
        guest_id: guestId,
        name: wishName.trim(),
        message: wishText.trim(),
      });
      if (error) throw error;
      setWishText("");
      await qc.invalidateQueries({ queryKey: ["public-wishes", invitationId] });
      toast.success("Ucapanmu terkirim. Terima kasih!");
    } catch {
      toast.error("Gagal mengirim ucapan. Coba lagi ya.");
    } finally {
      setSendingWish(false);
    }
  }

  if (!rsvpEnabled && !wishesEnabled) return null;

  return (
    <section id="guest-actions" className="invitation-theme bg-[var(--cream)] px-5 py-14">
      <div className="mx-auto grid max-w-2xl gap-6">
        {rsvpEnabled ? (
          <div className="rounded-3xl border border-[var(--champagne)] bg-white/70 p-6 backdrop-blur">
            <h2 className="font-display text-2xl">Konfirmasi Kehadiran</h2>
            {restoring ? <p role="status" className="mt-4 flex items-center gap-2 text-sm text-muted-foreground"><Loader2 size={16} className="animate-spin"/>Memeriksa konfirmasi yang tersimpan…</p> : restoreError ? <div role="alert" className="mt-4 text-sm"><p>Konfirmasi sebelumnya belum dapat dimuat. Coba lagi agar tidak perlu mengisi ulang.</p><button type="button" onClick={() => setRestoreAttempt(n => n + 1)} className="mt-3 min-h-11 rounded-full border border-border px-5 py-2">Muat ulang konfirmasi</button></div> : done ? (
              <div>
                <p className="mt-3 text-sm text-foreground/70">
                  {attendance === "hadir"
                    ? "Terima kasih. Konfirmasi hadir sudah tersimpan."
                    : "Terima kasih sudah mengabarkan bahwa kamu belum bisa hadir."}
                </p>
                {ticket && <TicketCard ticket={ticket} />}
              </div>
            ) : (
              <form onSubmit={submitRsvp} className="mt-4 space-y-3">
                {guestbookEnabled && (
                  <p className="text-sm text-muted-foreground">
                    Isi namamu, lalu pilih Hadir untuk langsung menerima QR-Code guestbook.
                  </p>
                )}
                <label className="block text-sm">
                  Nama kamu
                  <input
                    required
                    maxLength={200}
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    autoComplete="name"
                    className="mt-1 w-full rounded-xl border border-[var(--champagne)] bg-white px-4 py-3 text-sm outline-none"
                  />
                </label>
                <label className="block text-sm">
                  Jumlah orang jika hadir
                  <input
                    type="number"
                    min={1}
                    max={100}
                    required
                    value={pax}
                    onChange={(e) => setPax(Number(e.target.value))}
                    className="mt-1 w-full rounded-xl border border-[var(--champagne)] bg-white px-4 py-3 text-sm outline-none"
                  />
                </label>
                <label className="block text-sm">
                  Pesan singkat (opsional)
                  <textarea
                    value={message}
                    maxLength={2000}
                    onChange={(e) => setMessage(e.target.value)}
                    rows={2}
                    className="mt-1 w-full rounded-xl border border-[var(--champagne)] bg-white px-4 py-3 text-sm outline-none"
                  />
                </label>
                <div className="grid grid-cols-2 gap-3">
                  <button
                    type="submit"
                    name="attendance"
                    value="hadir"
                    disabled={sending}
                    className="inline-flex min-h-12 items-center justify-center gap-2 rounded-full bg-[var(--ink)] px-4 py-3 text-sm text-[var(--cream)] disabled:opacity-60"
                  >
                    {sending ? <Loader2 size={15} className="animate-spin" /> : <Heart size={15} />}
                    Hadir
                  </button>
                  <button
                    type="submit"
                    name="attendance"
                    value="tidak_hadir"
                    formNoValidate
                    disabled={sending}
                    className="min-h-12 rounded-full border border-border px-4 py-3 text-sm disabled:opacity-60"
                  >
                    Tidak hadir
                  </button>
                </div>
              </form>
            )}
          </div>
        ) : null}

        {wishesEnabled ? (
          <div className="rounded-3xl border border-[var(--champagne)] bg-white/70 p-6 backdrop-blur">
            <h2 className="font-display text-2xl">Ucapan & Doa</h2>
            <form onSubmit={submitWish} className="mt-4 space-y-3">
              <input
                aria-label="Nama pengirim ucapan"
                maxLength={200}
                value={wishName}
                onChange={(e) => setWishName(e.target.value)}
                placeholder="Nama kamu"
                className="w-full rounded-xl border border-[var(--champagne)] bg-white px-4 py-3 text-sm outline-none"
              />
              <textarea
                aria-label="Ucapan dan doa"
                maxLength={2000}
                value={wishText}
                onChange={(e) => setWishText(e.target.value)}
                rows={3}
                placeholder="Tulis ucapan dan doamu…"
                className="w-full rounded-xl border border-[var(--champagne)] bg-white px-4 py-3 text-sm outline-none"
              />
              <button
                disabled={sendingWish}
                className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-[var(--ink)] px-6 py-3 text-sm text-[var(--cream)] disabled:opacity-60"
              >
                {sendingWish ? <Loader2 size={15} className="animate-spin" /> : <Send size={15} />}
                Kirim Ucapan
              </button>
            </form>

            {wishes.isLoading && <p className="mt-5 text-sm" role="status">Memuat ucapan…</p>}
            {wishes.isError && <div className="mt-5 text-sm" role="alert">Ucapan belum dapat dimuat. <button type="button" className="underline" onClick={() => void wishes.refetch()}>Coba lagi</button></div>}
            <ul aria-label="Ucapan tamu" aria-live="polite" aria-relevant="additions text" className="mt-6 max-h-96 space-y-3 overflow-y-auto pr-1">
              {(wishes.data ?? []).map((w) => (
                <li
                  key={w.id}
                  className="rounded-2xl border border-[var(--champagne)] bg-white p-4"
                >
                  <div className="flex items-center justify-between gap-2">
                    <p className="truncate text-sm font-medium">{w.name}</p>
                    <span className="shrink-0 text-[11px] text-foreground/50">
                      {relativeTime(w.created_at)}
                    </span>
                  </div>
                  <p className="mt-1 text-sm text-foreground/70">{w.message}</p>
                </li>
              ))}
              {wishes.data && wishes.data.length === 0 ? (
                <li className="py-4 text-center text-sm text-foreground/50">
                  Jadilah yang pertama mengirim ucapan.
                </li>
              ) : null}
            </ul>
          </div>
        ) : null}
      </div>
    </section>
  );
}
