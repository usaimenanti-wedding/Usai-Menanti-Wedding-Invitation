import { useTemplatePrices } from "@/lib/kb/landingCatalog";
import { rupiah } from "@/lib/kb/pricing";
import { useEffect, useRef, useState } from "react";
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Camera, ClipboardPaste, Loader2, QrCode } from "lucide-react";
import { CameraQrScanner } from "@/components/guestbook/CameraQrScanner";
import { toast } from "sonner";
import { useActiveInvitation } from "@/lib/kb/hooks";
import { readSettings } from "@/lib/kb/types";
import { applicationApi } from "@/lib/data/application-api";
import { dataClient, demoStore } from "@/lib/data/client";
import {
  listGuestbookTickets,
  getCheckInTicket,
  confirmCheckIn,
  parseGuestbookCode,
  type GuestbookTicket,
} from "@/lib/kb/guestbook";
import { commerce, startOrder, type Entitlement } from "@/lib/commerce/client";

import { InvitationSwitcher } from "@/components/dashboard/InvitationSwitcher";
import { EmptyState, PageHeader, Panel } from "@/components/dashboard/primitives";

export const Route = createFileRoute("/_authenticated/dashboard/guestbook")({
  component: GuestbookPage,
});
function GuestbookPage() {
  const { invitation, invitations, setActiveId, isLoading } = useActiveInvitation();
  const record = demoStore.load().tables.invitations.find((i) => i.id === invitation?.id);
  const purchased = !!(record?.purchase_order_id || record?.server_record);
  const prices = useTemplatePrices(invitation?.template_slug);
  const upgradePrice = prices.guestbook - prices.template;
  const enabled = readSettings(invitation?.settings).guestbookEnabled;
  const navigate = useNavigate();
  const [code, setCode] = useState("");
  const [selected, setSelected] = useState<GuestbookTicket | null>(null);
  const [saving, setSaving] = useState(false);
  const [mode, setMode] = useState<"manual" | "camera">("manual");
  const [checking, setChecking] = useState(false);
  const [checkingIn, setCheckingIn] = useState(false);
  const [lookupError, setLookupError] = useState("");
  const lookupVersion = useRef(0);
  const activeInvitation = useRef(invitation?.id);
  activeInvitation.current = invitation?.id;
  const qc = useQueryClient();
  useEffect(() => {
    setSelected(null);
    setCode("");
    setMode("manual");
    setChecking(false);
    setLookupError("");
    lookupVersion.current++;
  }, [invitation?.id, enabled]);
  const key = ["guestbook", invitation?.id];
  const tickets = useQuery({
    queryKey: key,
    queryFn: async () =>
      purchased
        ? (await applicationApi.invitation(invitation!.id)).tickets
        : listGuestbookTickets(invitation!.id),
    enabled: !!invitation && enabled,
    refetchInterval: 5000,
  });
  useEffect(() => {
    const channel = dataClient
      .channel("guestbook-refresh")
      .on("local-change", {}, () => {
        qc.invalidateQueries({ queryKey: ["guestbook"] });
      })
      .subscribe();
    return () => dataClient.removeChannel(channel);
  }, [qc]);
  async function upgrade() {
    if (!invitation) return;
    setSaving(true);
    try {
      const { entitlements } = await commerce<{ entitlements: Entitlement[] }>("/purchases");
      const ent = entitlements.find((e) => e.invitationId === invitation.id);
      if (!ent)
        throw new Error(
          "Undangan demo lama belum memiliki pembelian. Beli template melalui katalog terlebih dahulu.",
        );
      const order = await startOrder({
        kind: "upgrade",
        entitlementId: ent.id,
        expectedAmount: upgradePrice,
      });
      navigate({ to: "/checkout/$orderId", params: { orderId: order.id } });
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Tagihan upgrade gagal dibuat.");
    } finally {
      setSaving(false);
    }
  }
  const inspect = async (value: string) => {
    const version = ++lookupVersion.current;
    const invitationId = invitation?.id;
    setSelected(null);
    setLookupError("");
    setChecking(true);
    try {
      const t = purchased
        ? await applicationApi.inspectTicket(parseGuestbookCode(value))
        : getCheckInTicket(parseGuestbookCode(value));
      if (version !== lookupVersion.current || invitationId !== activeInvitation.current) return;
      if (t.invitation_id !== invitationId) throw Error("QR berasal dari undangan lain.");
      setSelected(t);
    } catch (e) {
      if (version !== lookupVersion.current || invitationId !== activeInvitation.current) return;
      const message = e instanceof Error ? e.message : "QR tidak valid.";
      setLookupError(message);
      toast.error(message);
    } finally {
      if (version === lookupVersion.current) setChecking(false);
    }
  };
  const lookup = (e: React.FormEvent) => {
    e.preventDefault();
    void inspect(code);
  };
  const checkIn = async () => {
    if (!selected || !invitation || checkingIn) return;
    const invitationId = invitation.id;
    setCheckingIn(true);
    try {
      const r = purchased
        ? {
            ticket: await applicationApi.checkIn(selected.token),
            alreadyCheckedIn: !!selected.checked_in_at,
          }
        : confirmCheckIn(selected.token, invitation.id);
      if (invitationId !== activeInvitation.current) return;
      setSelected(r.ticket);
      qc.invalidateQueries({ queryKey: key });
      toast.success(
        r.alreadyCheckedIn ? "Tamu ini sudah check-in sebelumnya." : "Check-in berhasil dicatat.",
      );
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Check-in gagal.");
    } finally {
      setCheckingIn(false);
    }
  };
  if (isLoading) return <p>Memuat guestbook…</p>;
  if (!invitation)
    return (
      <EmptyState
        title="Belum ada undangan"
        description="Pilih template terlebih dahulu untuk mengelola guestbook."
      />
    );
  const rows = tickets.data ?? [];
  const checked = rows.filter((t) => t.checked_in_at);
  return (
    <div className="space-y-6">
      <PageHeader
        title="Guestbook QR"
        description="Kelola QR dari RSVP dan catat kedatangan tamu."
      />
      <InvitationSwitcher
        invitation={invitation}
        invitations={invitations}
        onChange={setActiveId}
      />
      <Panel>
        <h2 className="font-semibold">{enabled ? "Guestbook QR aktif" : "Buka Guestbook QR"}</h2>
        <p className="mt-3 text-sm text-muted-foreground">
          {enabled
            ? "Sudah termasuk dalam pembelian undangan ini."
            : `Tambahkan ${rupiah(upgradePrice)} untuk upgrade Guestbook QR. Fitur terbuka setelah pembayaran terverifikasi.`}
        </p>
        {!enabled && (
          <button
            disabled={saving}
            onClick={upgrade}
            className="mt-4 rounded-full bg-foreground px-6 py-3 text-sm text-background"
          >
            {saving ? "Membuat tagihan…" : `Upgrade Guestbook · ${rupiah(upgradePrice)}`}
          </button>
        )}
        <Link to="/dashboard/purchases" className="mt-4 block text-xs underline">
          Lihat riwayat pembayaran
        </Link>
      </Panel>
      {!enabled ? (
        <Panel>
          <p className="text-sm text-muted-foreground">
            Guestbook terkunci. Selesaikan pembayaran upgrade untuk menerima QR setelah tamu menekan
            Hadir.
          </p>
        </Panel>
      ) : (
        <>
          <div className="grid gap-3 sm:grid-cols-3">
            {[
              ["QR diterbitkan", rows.length],
              ["Sudah check-in", checked.length],
              ["Orang sudah tiba", checked.reduce((n, t) => n + t.pax, 0)],
            ].map(([label, count]) => (
              <Panel key={label}>
                <p className="text-xs text-muted-foreground">{label}</p>
                <strong className="mt-2 block text-2xl">{count}</strong>
              </Panel>
            ))}
          </div>
          <Panel>
            <h2 className="font-semibold">Periksa QR tamu</h2>
            <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
              Pilih kamera untuk memindai langsung, atau tempel tautan/kode dari scanner. Periksa
              detail tamu sebelum mencatat kedatangan.
            </p>
            <div className="mt-4 flex flex-wrap gap-2" aria-label="Mode periksa QR">
              <button
                type="button"
                aria-pressed={mode === "camera"}
                disabled={checkingIn}
                onClick={() => setMode("camera")}
                className={`inline-flex min-h-11 items-center gap-2 rounded-full border px-4 py-2 text-sm ${mode === "camera" ? "border-foreground bg-foreground text-background" : "border-border"}`}
              >
                <Camera size={16} />
                Mode kamera
              </button>
              <button
                type="button"
                aria-pressed={mode === "manual"}
                disabled={checkingIn}
                onClick={() => setMode("manual")}
                className={`inline-flex min-h-11 items-center gap-2 rounded-full border px-4 py-2 text-sm ${mode === "manual" ? "border-foreground bg-foreground text-background" : "border-border"}`}
              >
                <ClipboardPaste size={16} />
                Tempel kode
              </button>
            </div>
            {mode === "camera" ? (
              <CameraQrScanner
                key={invitation.id}
                disabled={checking || checkingIn}
                onStart={() => {
                  setSelected(null);
                  setLookupError("");
                }}
                onDetected={(value) => {
                  setCode(value);
                  void inspect(value);
                }}
              />
            ) : (
              <form onSubmit={lookup} className="mt-4 flex flex-col gap-3 sm:flex-row">
                <input
                  aria-label="Tautan atau kode QR tamu"
                  required
                  value={code}
                  onChange={(e) => setCode(e.target.value)}
                  placeholder="Tempel tautan / kode QR"
                  className="min-w-0 flex-1 rounded-xl border border-border bg-background px-4 py-3 text-sm"
                />
                <button
                  disabled={checking || checkingIn}
                  className="min-h-11 rounded-full bg-foreground px-5 text-sm text-background disabled:opacity-50"
                >
                  Periksa QR
                </button>
              </form>
            )}
            {checking && (
              <p
                role="status"
                className="mt-4 flex items-center gap-2 text-sm text-muted-foreground"
              >
                <Loader2 size={15} className="animate-spin" />
                Memeriksa QR tamu…
              </p>
            )}
            {lookupError && (
              <p role="alert" className="mt-4 text-sm text-destructive">
                {lookupError}
              </p>
            )}
            {selected && (
              <div className="mt-5 rounded-2xl bg-secondary p-4">
                <p className="font-semibold">
                  {selected.name} · {selected.pax} orang
                </p>
                <p className="mt-2 text-sm">
                  {selected.checked_in_at
                    ? `Sudah check-in: ${new Date(selected.checked_in_at).toLocaleString("id-ID")}`
                    : "Konfirmasi hadir sudah tersimpan. Tamu belum check-in."}
                </p>
                <button
                  onClick={checkIn}
                  disabled={!!selected.checked_in_at || checkingIn}
                  className="mt-4 min-h-11 rounded-full bg-foreground px-5 text-sm text-background disabled:opacity-50"
                >
                  {checkingIn ? "Mencatat kedatangan…" : "Konfirmasi check-in"}
                </button>
              </div>
            )}
          </Panel>
          <Panel>
            <h2 className="font-semibold">Daftar QR kehadiran</h2>
            {tickets.error && (
              <p className="mt-3 text-sm text-destructive">{tickets.error.message}</p>
            )}
            <ul className="mt-4 divide-y divide-border">
              {rows.map((t) => (
                <li key={t.id} className="flex flex-wrap items-center justify-between gap-3 py-4">
                  <div>
                    <p className="text-sm font-medium">
                      {t.name} · {t.pax} orang
                    </p>
                    <p className="mt-1 text-xs text-muted-foreground">
                      {t.checked_in_at ? "Sudah check-in" : "Belum check-in"}
                    </p>
                  </div>
                  <Link
                    to="/check-in/$token"
                    params={{ token: t.token }}
                    className="inline-flex min-h-11 items-center gap-2 rounded-full border border-border px-4 text-xs"
                  >
                    <QrCode size={15} />
                    Periksa
                  </Link>
                </li>
              ))}
            </ul>
            {!rows.length && (
              <p className="mt-4 text-sm text-muted-foreground">
                QR akan muncul setelah tamu mengirim RSVP Hadir pada undangan yang sudah
                dipublikasikan.
              </p>
            )}
          </Panel>
        </>
      )}
    </div>
  );
}
