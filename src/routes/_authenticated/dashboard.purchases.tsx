import { useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { commerce, type CommerceUser, type Entitlement, type Order } from "@/lib/commerce/client";
import { syncPurchases } from "@/lib/commerce/fulfill";
import { getCatalogItem } from "@/lib/kb/catalog";
import { rupiah } from "@/lib/kb/pricing";
export const Route = createFileRoute("/_authenticated/dashboard/purchases")({
  component: Purchases,
});
function Purchases() {
  const [message, setMessage] = useState("");
  const query = useQuery({
    queryKey: ["purchases"],
    queryFn: async () => commerce<{ orders: Order[]; entitlements: Entitlement[] }>("/purchases"),
  });
  async function restore() {
    try {
      const { user } = await commerce<{ user: CommerceUser | null }>("/auth/me");
      if (!user) throw new Error("Masuk dengan akun pembelian dahulu.");
      const data = await query.refetch();
      if (data.data) {
        await syncPurchases(user, data.data.entitlements);
        setMessage("Undangan dan hak Guestbook disinkronkan dari pembelian.");
      }
    } catch (e) {
      setMessage(e instanceof Error ? e.message : "Sinkronisasi gagal.");
    }
  }
  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-semibold">Pembelian</h1>
      <p className="text-sm text-muted-foreground">
        Satu pembelian untuk satu undangan dengan template tetap. Beli desain lain untuk membuat
        undangan baru.
      </p>
      <div className="flex flex-wrap gap-3">
        <Link
          to="/templates"
          className="rounded-full bg-foreground px-5 py-3 text-sm text-background"
        >
          Pilih dan beli template lain
        </Link>
        <button onClick={restore} className="rounded-full border border-border px-5 py-3 text-sm">
          Pulihkan hak pembelian
        </button>
      </div>
      {message && (
        <p role="status" className="text-sm">
          {message}
        </p>
      )}
      {query.error && <p role="alert">{query.error.message}</p>}
      {query.data?.entitlements.map((e) => (
        <div key={e.id} className="rounded-2xl border border-border bg-card p-5">
          <h2 className="font-semibold">{getCatalogItem(e.templateSlug)?.name}</h2>
          <p className="mt-2 text-sm">
            Template terkunci · {e.guestbook ? "Guestbook aktif" : "Paket template"}
          </p>
          <Link
            to="/dashboard/edit/$id"
            params={{ id: e.invitationId }}
            className="mt-4 inline-block text-sm underline"
          >
            Edit undangan
          </Link>
        </div>
      ))}
      <h2 className="text-lg font-semibold">Riwayat tagihan</h2>
      {query.data?.orders.length === 0 && <p>Belum ada tagihan.</p>}
      {query.data?.orders.map((o) => (
        <div key={o.id} className="rounded-xl border border-border p-4">
          <p className="text-sm">
            {o.kind === "upgrade" ? "Upgrade Guestbook" : getCatalogItem(o.templateSlug)?.name} ·{" "}
            {rupiah(o.amount)}
          </p>
          <p className="mt-1 text-xs text-muted-foreground">
            {o.status === "paid"
              ? "Lunas"
              : o.status === "pending"
                ? "Menunggu pembayaran"
                : o.status}
          </p>
          <Link
            to="/checkout/$orderId"
            params={{ orderId: o.id }}
            className="mt-3 inline-block text-sm underline"
          >
            Lihat tagihan
          </Link>
        </div>
      ))}
    </div>
  );
}
