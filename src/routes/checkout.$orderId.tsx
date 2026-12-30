import { useQueryClient } from "@tanstack/react-query";
import { completeGuestbookReturn } from "@/lib/commerce/guestbook-return";
import { selectActiveInvitation } from "@/lib/kb/activeInvitation";
import { useCallback, useEffect, useRef, useState } from "react";
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { BrandLogo } from "@/components/BrandLogo";
import {
  commerce,
  orderToken,
  type Order,
  type Entitlement,
  type CommerceUser,
} from "@/lib/commerce/client";
import { syncPurchases } from "@/lib/commerce/fulfill";
import { useCatalogItem } from "@/lib/kb/landingCatalog";
import { rupiah } from "@/lib/kb/pricing";
export const Route = createFileRoute("/checkout/$orderId")({
  // Provider redirect query strings are never proof of payment.
  validateSearch: () => ({}),
  component: Invoice,
});
function Invoice() {
  const { orderId } = Route.useParams(),
    navigate = useNavigate();
  const [order, setOrder] = useState<Order | null>(null),
    [error, setError] = useState(""),
    [busy, setBusy] = useState(false);
  const qc = useQueryClient();
  const autoAttempted = useRef<string | null>(null);
  const mounted = useRef(true);
  const currentOrderId = useRef(orderId);
  currentOrderId.current = orderId;
  useEffect(() => {
    mounted.current = true;
    return () => {
      mounted.current = false;
    };
  }, []);
  const template = useCatalogItem(order?.templateSlug ?? "");
  const refresh = useCallback(async () => {
    try {
      const next = await commerce<Order>("/orders/" + orderId, undefined, orderToken(orderId));
      if (!mounted.current || currentOrderId.current !== orderId) return;
      setOrder(next);
      setError("");
    } catch (e) {
      if (mounted.current && currentOrderId.current === orderId)
        setError(e instanceof Error ? e.message : "Tagihan tidak tersedia.");
    }
  }, [orderId]);
  useEffect(() => {
    setOrder(null);
    void refresh();
    const timer = setInterval(() => void refresh(), 6000);
    const onFocus = () => void refresh();
    const onVisible = () => {
      if (document.visibilityState === "visible") void refresh();
    };
    window.addEventListener("focus", onFocus);
    document.addEventListener("visibilitychange", onVisible);
    return () => {
      clearInterval(timer);
      window.removeEventListener("focus", onFocus);
      document.removeEventListener("visibilitychange", onVisible);
    };
  }, [refresh]);
  const finish = useCallback(
    async (verified: Order) => {
      if (verified.status !== "paid") return;
      setBusy(true);
      setError("");
      try {
        const { user } = await commerce<{ user: CommerceUser | null }>("/auth/me");
        if (!mounted.current || currentOrderId.current !== verified.id) return;
        if (!user) {
          navigate({ to: "/auth", search: { order: orderId, redirect: "/checkout/" + orderId } });
          return;
        }
        if (verified.kind === "template") {
          const grant = await commerce<Entitlement>(
            "/orders/" + verified.id + "/claim",
            {},
            orderToken(verified.id),
          );
          const purchases = await commerce<{ entitlements: Entitlement[] }>("/purchases");
          await syncPurchases(user, purchases.entitlements);
          await qc.invalidateQueries({ queryKey: ["invitations"] });
          if (!mounted.current) return;
          if (verified.claimed)
            navigate({ to: "/dashboard/edit/$id", params: { id: grant.invitationId } });
          else navigate({ to: "/onboarding/$id", params: { id: grant.invitationId } });
        } else {
          const purchases = await commerce<{ entitlements: Entitlement[] }>("/purchases");
          await completeGuestbookReturn(verified, user, purchases.entitlements, {
            sync: syncPurchases,
            select: (id) => {
              if (mounted.current) selectActiveInvitation(id);
            },
            invalidate: () => qc.invalidateQueries({ queryKey: ["invitations"] }),
          });
          if (mounted.current) navigate({ to: "/dashboard/guestbook", replace: true });
        }
      } catch (e) {
        setError(e instanceof Error ? e.message : "Pembelian belum dapat dibuka.");
      } finally {
        setBusy(false);
      }
    },
    [orderId, navigate, qc],
  );
  useEffect(() => {
    if (
      order?.kind !== "upgrade" ||
      order.id !== orderId ||
      order.status !== "paid" ||
      autoAttempted.current === order.id
    )
      return;
    autoAttempted.current = order.id;
    void finish(order);
  }, [order, orderId, finish]);
  async function simulate(result: string) {
    setBusy(true);
    try {
      setOrder(
        await commerce<Order>("/orders/" + orderId + "/simulate", { result }, orderToken(orderId)),
      );
    } catch (e) {
      setError(e instanceof Error ? e.message : "Simulasi gagal.");
    } finally {
      setBusy(false);
    }
  }
  const paid = order?.status === "paid";
  return (
    <main className="min-h-screen bg-background px-5 py-12">
      <div className="mx-auto max-w-xl">
        <BrandLogo />
        <div className="mt-10 rounded-3xl border border-border bg-card p-6 sm:p-8">
          <p className="text-xs uppercase tracking-widest text-muted-foreground">
            Tagihan Usai Menanti
          </p>
          <h1 className="mt-3 text-3xl font-semibold">
            {!order
              ? error
                ? "Tagihan belum dapat dibuka."
                : "Memuat tagihan…"
              : order.kind === "upgrade"
                ? paid
                  ? "Guestbook berhasil dibayar."
                  : "Menunggu konfirmasi upgrade."
                : paid
                  ? "Pembayaran terverifikasi."
                  : "Selesaikan pembayaranmu."}
          </h1>
          {order && (
            <>
              <p className="mt-5 text-sm">
                {order.kind === "upgrade" ? "Upgrade Guestbook QR" : template?.name}
                <br />
                {order.kind === "template" &&
                  (order.plan === "guestbook" ? "Template + Guestbook QR" : "Template undangan")}
              </p>
              <p className="mt-4 text-4xl font-semibold">{rupiah(order.amount)}</p>
              <p className="mt-3 break-all text-xs text-muted-foreground">
                No. {order.id}
                <br />
                {order.email}
              </p>
              <p role="status" className="mt-5 rounded-xl bg-secondary p-3 text-sm">
                {paid
                  ? order.amount === 0
                    ? "Gratis — tanpa pembayaran"
                    : "Lunas"
                  : order.status === "pending"
                    ? "Menunggu pembayaran"
                    : order.status === "review"
                      ? "Perlu pemeriksaan tagihan oleh admin"
                      : order.status === "expired"
                        ? "Tagihan kedaluwarsa"
                        : "Tagihan dibatalkan"}
              </p>
              {!paid && (
                <p className="mt-3 text-xs text-muted-foreground">
                  Batas waktu: {new Date(order.expiresAt).toLocaleString("id-ID")}. Kembali dari
                  halaman pembayaran belum berarti lunas; status diperiksa di server.
                </p>
              )}
              {order.status === "pending" && order.checkoutUrl && (
                <a
                  href={order.checkoutUrl}
                  className="mt-6 block rounded-full bg-foreground p-3 text-center text-background"
                >
                  {order.mode === "midtrans-sandbox"
                    ? "Bayar melalui Midtrans (Sandbox)"
                    : "Bayar melalui Xendit (test)"}
                </a>
              )}
              {order.status === "pending" && order.mode === "mock" && (
                <div className="mt-6 rounded-2xl border border-dashed border-primary p-4">
                  <p className="text-sm font-medium">Simulasi pembayaran lokal</p>
                  <p className="mt-1 text-xs text-muted-foreground">
                    Tidak ada uang yang ditagihkan. Tombol ini hanya tersedia dalam mode simulasi.
                  </p>
                  <button
                    disabled={busy}
                    onClick={() => simulate("paid")}
                    className="mt-4 w-full rounded-full bg-foreground p-3 text-sm text-background"
                  >
                    Simulasikan pembayaran berhasil
                  </button>
                  <button
                    disabled={busy}
                    onClick={() => simulate("expired")}
                    className="mt-3 text-xs underline"
                  >
                    Simulasikan kedaluwarsa
                  </button>
                </div>
              )}
              {paid && (
                <button
                  disabled={busy}
                  onClick={() => order && void finish(order)}
                  className="mt-6 w-full rounded-full bg-foreground p-3 text-background"
                >
                  {busy
                    ? order.kind === "upgrade"
                      ? "Membuka Guestbook…"
                      : "Menyiapkan undangan…"
                    : order.kind === "upgrade"
                      ? "Buka Guestbook QR"
                      : order.claimed
                        ? "Buka undangan pembelian"
                        : "Lanjut ke akun & undangan"}
                </button>
              )}
              {["expired", "canceled"].includes(order.status) && order.kind === "upgrade" && (
                <Link to="/dashboard/guestbook" className="mt-5 inline-block underline">
                  Kembali & buat tagihan upgrade baru
                </Link>
              )}
              {["expired", "canceled"].includes(order.status) && order.kind === "template" && (
                <Link
                  to="/checkout"
                  search={{ template: order.templateSlug, plan: order.plan }}
                  className="mt-5 inline-block underline"
                >
                  Pilih paket & buat tagihan baru
                </Link>
              )}
            </>
          )}
          {error && (
            <div role="alert" className="mt-4 space-y-3 text-sm">
              <p className="text-red-700">{error}</p>
              {!order && (
                <>
                  <p className="text-muted-foreground">
                    Buka tagihan dari browser dan alamat website yang dipakai saat checkout. Jika
                    sudah memiliki akun, masuk dengan email tagihan untuk membuka pembelian.
                  </p>
                  <Link
                    to="/auth"
                    search={{ order: orderId, redirect: "/checkout/" + orderId }}
                    className="inline-block underline"
                  >
                    Masuk ke akun pembelian
                  </Link>
                </>
              )}
            </div>
          )}
          <button onClick={refresh} className="mt-5 text-xs underline">
            Periksa status pembayaran
          </button>
        </div>
        {order?.kind === "upgrade" ? (
          <Link to="/dashboard/guestbook" className="mt-6 block text-sm underline">
            Kembali ke Guestbook
          </Link>
        ) : (
          <Link to="/templates" className="mt-6 block text-sm underline">
            Kembali ke katalog
          </Link>
        )}
      </div>
    </main>
  );
}
