import { completeGuestbookReturn } from "@/lib/commerce/guestbook-return";
import { selectActiveInvitation } from "@/lib/kb/activeInvitation";
import { orderAuthMode } from "@/lib/commerce/authFlow";
import { useEffect, useState } from "react";
import { createFileRoute, Link, useSearch } from "@tanstack/react-router";
import { motion } from "framer-motion";
import { toast } from "sonner";
import {
  commerce,
  orderToken,
  type CommerceUser,
  type Order,
  type Entitlement,
} from "@/lib/commerce/client";
import { syncPurchases } from "@/lib/commerce/fulfill";
import { dataClient } from "@/lib/data/client";

import { BrandLogo } from "@/components/BrandLogo";

interface AuthSearch {
  redirect?: string;
  template?: string;
  order?: string;
}

export const Route = createFileRoute("/auth")({
  validateSearch: (search: Record<string, unknown>): AuthSearch => ({
    order: typeof search.order === "string" ? search.order : undefined,
    redirect: typeof search["redirect"] === "string" ? search["redirect"] : undefined,
    template: typeof search["template"] === "string" ? search["template"] : undefined,
  }),
  head: () => ({
    meta: [
      { title: "Masuk — Usai Menanti" },
      {
        name: "description",
        content: "Masuk atau daftar untuk mengelola undangan pernikahan digitalmu.",
      },
      { property: "og:title", content: "Masuk — Usai Menanti" },
      { property: "og:description", content: "Kelola undangan, tamu, dan RSVP dalam satu dasbor." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: AuthPage,
});

function safePath(value: string | undefined): string {
  if (
    !value ||
    !value.startsWith("/") ||
    value.startsWith("//") ||
    value.includes("\\") ||
    Array.from(value).some((c) => c.charCodeAt(0) < 32)
  )
    return "/dashboard";
  return value;
}

function AuthPage() {
  const search = useSearch({ from: "/auth" });
  const [mode, setMode] = useState<"login" | "register">("login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");
  const [busy, setBusy] = useState(false);

  const destination = search.order
    ? `/checkout/${encodeURIComponent(search.order)}`
    : safePath(search.redirect);
  const [paidOrder, setPaidOrder] = useState<Order | null>(null);
  const [orderError, setOrderError] = useState("");
  const [authNotice, setAuthNotice] = useState("");
  useEffect(() => {
    setPaidOrder(null);
    setOrderError("");
    setAuthNotice("");
    setMode("login");
    if (!search.order) return;
    let active = true;
    commerce<Order>("/orders/" + search.order, undefined, orderToken(search.order))
      .then((o) => {
        if (!active) return;
        if (o.status !== "paid") throw new Error("Pembayaran belum terverifikasi.");
        setPaidOrder(o);
        setEmail(o.email);
        setMode(orderAuthMode(o));
      })
      .catch((e) => {
        if (active) setOrderError(e.message);
      });
    return () => {
      active = false;
    };
  }, [search.order]);

  useEffect(() => {
    const { data: sub } = dataClient.auth.onAuthStateChange((_e, session) => {
      if (session && !search.order) window.location.replace(destination);
    });
    dataClient.auth.getSession().then(({ data }) => {
      if (data.session && !search.order) window.location.replace(destination);
    });
    return () => sub.subscription.unsubscribe();
  }, [destination, search.order]);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    try {
      if (mode === "register" && !paidOrder)
        throw new Error("Pilih template dan selesaikan pembayaran sebelum membuat akun.");
      if (
        mode === "login" &&
        !search.order &&
        ["user@example.test", "admin@example.test"].includes(email)
      ) {
        const { error } = await dataClient.auth.signInWithPassword({ email, password });
        if (error) throw error;
        window.location.replace(destination);
        return;
      }
      const result = await commerce<{ user: CommerceUser }>(
        mode === "register" ? "/auth/register" : "/auth/login",
        mode === "register"
          ? { orderId: search.order, token: orderToken(search.order!), email, password, name }
          : { email, password },
      );
      let purchased: Entitlement | null = null;
      let latestOrder: Order | null = null;
      let alreadyClaimed = paidOrder?.claimed ?? false;
      if (search.order && paidOrder) {
        const latest = await commerce<Order>(
          "/orders/" + search.order,
          undefined,
          orderToken(search.order),
        );
        latestOrder = latest;
        if (latest.status !== "paid") throw new Error("Pembayaran belum terverifikasi.");
        alreadyClaimed = latest.claimed;
        if (latest.kind === "template")
          purchased = await commerce<Entitlement>(
            "/orders/" + search.order + "/claim",
            {},
            orderToken(search.order),
          );
      }
      const purchases = await commerce<{ entitlements: Entitlement[] }>("/purchases");
      if (latestOrder?.kind === "upgrade") {
        await completeGuestbookReturn(latestOrder, result.user, purchases.entitlements, {
          sync: syncPurchases,
          select: selectActiveInvitation,
          invalidate: async () => {},
        });
        window.location.replace("/dashboard/guestbook");
        return;
      }
      await syncPurchases(result.user, purchases.entitlements);
      window.location.replace(
        purchased
          ? (alreadyClaimed ? "/dashboard/edit/" : "/onboarding/") + purchased.invitationId
          : destination,
      );
    } catch (err) {
      if (mode === "register" && (err as { status?: number })?.status === 409) {
        setMode("login");
        setPaidOrder((current) => (current ? { ...current, requiresLogin: true } : current));
        setPassword("");
        setAuthNotice(
          "Email ini sudah memiliki akun. Masuk dengan kata sandi akun sebelumnya untuk melanjutkan pembelian ini.",
        );
      }
      toast.error(err instanceof Error ? err.message : "Terjadi kesalahan.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <main className="grid min-h-screen bg-gradient-luxe lg:grid-cols-2">
      <div className="hidden flex-col justify-between border-r border-border bg-card p-12 lg:flex">
        <BrandLogo />
        <div>
          <p className="flex items-center gap-3 text-[9px] font-semibold uppercase tracking-[.2em] text-muted-foreground">
            <span className="h-px w-6 bg-primary" /> Dasbor undangan
          </p>
          <h2 className="mt-5 max-w-sm text-4xl font-semibold leading-tight">
            Satu tempat untuk seluruh persiapan hari bahagiamu.
          </h2>
          <p className="mt-4 max-w-sm text-sm text-muted-foreground">
            Kelola undangan, daftar tamu, konfirmasi kehadiran, ucapan, dan statistik kunjungan
            secara real-time.
          </p>
        </div>
        <p className="text-xs text-muted-foreground">© {new Date().getFullYear()} Usai Menanti</p>
      </div>

      <div className="grid place-items-center px-5 py-16">
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          className="w-full max-w-sm rounded-3xl border border-border bg-card p-8 shadow-luxe"
        >
          <div className="lg:hidden">
            <BrandLogo />
          </div>
          <h1 className="mt-6 text-2xl font-semibold lg:mt-0">
            {mode === "login" ? "Masuk ke dasbormu" : "Buat akun baru"}
          </h1>
          <p className="mt-2 text-sm text-muted-foreground">
            {mode === "login"
              ? "Lanjutkan mengelola undangan pernikahanmu."
              : "Mulai siapkan undangan digital dalam hitungan menit."}
          </p>

          <p className="my-5 rounded-xl bg-secondary p-3 text-sm">
            {paidOrder?.claimed
              ? "Pembelian ini sudah terhubung ke akunmu. Masuk dengan email dan kata sandi sebelumnya untuk membuka undangan; tidak perlu daftar atau membeli ulang."
              : paidOrder?.requiresLogin
                ? "Email pembelian ini sudah memiliki akun. Masuk dengan kata sandi sebelumnya; template baru akan ditambahkan ke akun yang sama."
                : paidOrder
                  ? `Pembayaran ${paidOrder.email} sudah terverifikasi. Gunakan email yang sama untuk mengaitkan template pembelian.`
                  : "Pendaftaran tersedia setelah pembayaran template. Sudah memiliki akun pembelian? Masuk di sini."}
          </p>

          {authNotice && (
            <p role="status" className="mb-4 text-sm">
              {authNotice}
            </p>
          )}
          {orderError && (
            <p role="alert" className="mb-4 text-sm text-red-700">
              {orderError}
            </p>
          )}
          <form onSubmit={handleSubmit} className="space-y-3">
            {mode === "register" ? (
              <input
                value={name}
                onChange={(e) => setName(e.target.value)}
                aria-label="Nama lengkap"
                required
                autoComplete="name"
                placeholder="Nama lengkap"
                className="w-full rounded-xl border border-border bg-background px-4 py-3 text-sm outline-none focus:border-primary"
              />
            ) : null}
            <input
              aria-label="Email"
              autoComplete="email"
              type="email"
              required
              readOnly={!!paidOrder}
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Email"
              className="w-full rounded-xl border border-border bg-background px-4 py-3 text-sm outline-none focus:border-primary"
            />
            <input
              aria-label="Kata sandi"
              autoComplete={mode === "register" ? "new-password" : "current-password"}
              type="password"
              required
              minLength={mode === "register" ? 10 : 1}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Kata sandi"
              className="w-full rounded-xl border border-border bg-background px-4 py-3 text-sm outline-none focus:border-primary"
            />
            <button
              type="submit"
              disabled={busy || (!!search.order && !paidOrder)}
              className="w-full rounded-full bg-foreground px-5 py-3 text-sm font-medium text-background transition hover:bg-primary disabled:opacity-60"
            >
              {busy ? "Memproses…" : mode === "login" ? "Masuk" : "Daftar"}
            </button>
          </form>

          {paidOrder && orderAuthMode(paidOrder) === "login" ? (
            <p className="mt-5 text-center text-sm text-muted-foreground">
              Satu akun dapat menyimpan beberapa pembelian template.
            </p>
          ) : (
            <p className="mt-5 text-center text-sm text-muted-foreground">
              {mode === "login" ? "Belum punya akun?" : "Sudah punya akun?"}{" "}
              {paidOrder ? (
                <button
                  onClick={() => setMode(mode === "login" ? "register" : "login")}
                  className="font-medium text-foreground underline underline-offset-4"
                >
                  {mode === "login" ? "Daftar" : "Masuk"}
                </button>
              ) : (
                <Link to="/templates" className="underline">
                  Pilih template & bayar
                </Link>
              )}
            </p>
          )}
          <p className="mt-6 text-center text-xs text-muted-foreground">
            <Link to="/" className="underline underline-offset-4">
              Kembali ke beranda
            </Link>
          </p>
        </motion.div>
      </div>
    </main>
  );
}
