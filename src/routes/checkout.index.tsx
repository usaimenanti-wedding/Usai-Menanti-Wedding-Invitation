import { useEffect, useRef, useState } from "react";
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { BrandLogo } from "@/components/BrandLogo";
import { PackageSelector } from "@/components/guestbook/TemplatePrice";
import { useTemplatePrices, useCatalogItem } from "@/lib/kb/landingCatalog";
import { rupiah, planPrice, type InvitationPlan } from "@/lib/kb/pricing";
import { commerce, startOrder, newOrderToken, type CommerceUser } from "@/lib/commerce/client";
export const Route = createFileRoute("/checkout/")({
  validateSearch: (s: Record<string, unknown>): { template?: string; plan?: InvitationPlan } => ({
    template: typeof s.template === "string" ? s.template : undefined,
    plan: s.plan === "guestbook" ? "guestbook" : "template",
  }),
  component: Checkout,
});
function Checkout() {
  const search = Route.useSearch(),
    item = useCatalogItem(search.template || "");
  const prices = useTemplatePrices(item?.slug);
  const navigate = useNavigate();
  const [plan, setPlan] = useState<InvitationPlan>(search.plan || "template"),
    [email, setEmail] = useState(""),
    [name, setName] = useState(""),
    [account, setAccount] = useState<CommerceUser | null>(null),
    [busy, setBusy] = useState(false),
    [error, setError] = useState("");
  const retry = useRef<{ key: string; token: string } | null>(null);
  useEffect(() => {
    commerce<{ user: CommerceUser | null }>("/auth/me")
      .then(({ user }) => {
        if (user) {
          setAccount(user);
          setEmail(user.email);
          setName(user.name);
        }
      })
      .catch(() => {});
  }, []);
  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!item) return;
    setBusy(true);
    setError("");
    try {
      const key = item.slug + plan + email + name;
      if (retry.current?.key !== key) retry.current = { key, token: newOrderToken() };
      const order = await startOrder(
        { templateSlug: item.slug, plan, email, name, expectedAmount: planPrice(plan, prices) },
        retry.current.token,
      );
      navigate({ to: "/checkout/$orderId", params: { orderId: order.id } });
    } catch (e) {
      setError(e instanceof Error ? e.message : "Tagihan gagal dibuat.");
    } finally {
      setBusy(false);
    }
  }
  return (
    <main className="min-h-screen bg-background px-5 py-12">
      <div className="mx-auto max-w-3xl">
        <BrandLogo />
        <p className="mt-10 text-xs uppercase tracking-widest text-muted-foreground">
          {planPrice(plan, prices) === 0
            ? "1 Pilih template · 2 Aktifkan gratis · 3 Masuk atau buat akun"
            : "1 Pilih paket · 2 Bayar · 3 Buat akun"}
        </p>
        <h1 className="mt-3 text-3xl font-semibold">Satu langkah menuju kisah kalian.</h1>
        {!item ? (
          <p className="mt-6">
            Pilih template terlebih dahulu.{" "}
            <Link to="/templates" className="underline">
              Buka katalog
            </Link>
          </p>
        ) : (
          <form
            onSubmit={submit}
            className="mt-8 rounded-3xl border border-border bg-card p-6 sm:p-8"
          >
            <div className="flex items-center gap-5">
              <img src={item.cover} alt={item.name} className="h-24 w-20 rounded-xl object-cover" />
              <div>
                <p className="text-xs text-muted-foreground">TEMPLATE PILIHAN</p>
                <h2 className="mt-2 text-xl font-semibold">{item.name}</h2>
                <Link to="/templates" className="text-xs underline">
                  Pilih desain lain sebelum membayar
                </Link>
              </div>
            </div>
            <PackageSelector slug={item.slug} value={plan} onChange={setPlan} />
            <label className="mt-6 block text-sm">
              Nama pada tagihan
              <input
                required
                maxLength={100}
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="mt-2 w-full rounded-xl border border-border bg-background p-3"
              />
            </label>
            <label className="mt-6 block text-sm">
              Email untuk tagihan dan akun
              <input
                type="email"
                required
                maxLength={50}
                value={email}
                readOnly={!!account}
                onChange={(e) => setEmail(e.target.value)}
                className="mt-2 w-full rounded-xl border border-border bg-background p-3"
              />
            </label>
            <p className="mt-2 text-xs text-muted-foreground">
              {account
                ? "Pembelian akan ditambahkan ke akun ini."
                : planPrice(plan, prices) === 0
                  ? "Tidak ada pembayaran. Lanjutkan dengan membuat akun atau masuk memakai email yang sama."
                  : "Belum perlu daftar. Setelah lunas, buat akun dengan email yang sama atau masuk jika sudah memiliki akun."}
            </p>
            <div className="mt-6 border-t border-border pt-5">
              <div className="flex justify-between font-semibold">
                <span>Total pembayaran</span>
                <span>{rupiah(planPrice(plan, prices))}</span>
              </div>
              <p className="mt-3 text-xs leading-relaxed text-muted-foreground">
                Template yang sudah dibeli tidak dapat diganti. Kamu dapat membeli desain lain dari
                dashboard. Guestbook dapat ditambahkan kemudian dengan{" "}
                {rupiah(prices.guestbook - prices.template)} sesuai harga paket yang berlaku.
              </p>
            </div>
            {error && (
              <p role="alert" className="mt-4 text-sm text-red-700">
                {error}
              </p>
            )}
            <button
              disabled={busy}
              className="mt-6 w-full rounded-full bg-foreground p-3 text-background disabled:opacity-50"
            >
              {busy
                ? "Membuat tagihan…"
                : planPrice(plan, prices) === 0
                  ? "Aktifkan template gratis"
                  : "Konfirmasi & buat tagihan"}
            </button>
          </form>
        )}
      </div>
    </main>
  );
}
