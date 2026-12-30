import { useState, type ReactNode } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Loader2, Lock, ShieldCheck } from "lucide-react";
import { adminLoginError } from "@/lib/data/auth-errors";
import { commerce, type CommerceUser } from "@/lib/commerce/client";
import { dataClient, importCommerceUser } from "@/lib/data/client";
import { useAuth } from "@/hooks/useAuth";
import { BrandLogo } from "@/components/BrandLogo";
import { adminCheck } from "@/lib/kb/admin.functions";

/** Shows the admin login until the signed-in account is verified as admin on the server. */
export function AdminGate({ children }: { children: ReactNode }) {
  const { user, loading } = useAuth();
  const check = adminCheck;
  const role = useQuery({
    queryKey: ["admin-check", user?.id],
    queryFn: () => check(),
    enabled: !!user,
    staleTime: 5 * 60_000,
  });

  if (loading || (user && role.isLoading)) {
    return (
      <div className="grid min-h-screen place-items-center text-muted-foreground">
        <Loader2 className="animate-spin" />
      </div>
    );
  }
  if (!user) return <AdminLogin />;
  if (role.isError && !role.data) return (
    <div className="grid min-h-screen place-items-center p-6"><div role="status" className="max-w-sm space-y-4 text-center">
      <h1 className="text-xl font-semibold">Koneksi dashboard sementara terganggu</h1>
      <p>Sesi akunmu tetap tersimpan. Tunggu sebentar, lalu periksa koneksi kembali.</p>
      <button onClick={()=>void role.refetch()} disabled={role.isFetching} className="rounded-full bg-foreground px-5 py-3 text-background">Coba lagi</button>
    </div></div>
  );
  if (!role.data?.isAdmin) return <AdminLogin denied email={user.email ?? ""} />;
  return <>{children}</>;
}

function AdminLogin({ denied, email: signedEmail }: { denied?: boolean; email?: string }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const qc = useQueryClient();

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError(null);
    try {
      if (email.trim() === "admin@example.test") {
        const { error } = await dataClient.auth.signInWithPassword({
          email: email.trim(),
          password,
        });
        if (error) throw Object.assign(error, { status: 401 });
      } else {
        const { user } = await commerce<{ user: CommerceUser }>("/auth/login", {
          email: email.trim(),
          password,
        });
        importCommerceUser(user);
        if (user.role !== "admin")
          throw Object.assign(new Error("Akun belum memiliki izin admin server."), { status: 401 });
      }
      qc.invalidateQueries({ queryKey: ["admin-check"] });
    } catch (error) {
      setError(adminLoginError(error));
    } finally {
      setBusy(false);
    }
  }

  async function switchAccount() {
    await dataClient.auth.signOut();
    qc.clear();
  }

  return (
    <div className="grid min-h-screen place-items-center bg-background px-5">
      <div className="w-full max-w-sm rounded-2xl border border-border bg-card p-8 shadow-soft">
        <BrandLogo />
        <p className="mt-8 flex items-center gap-2 text-[10px] font-semibold uppercase tracking-[.2em] text-primary">
          <ShieldCheck size={14} /> Panel Admin
        </p>
        <h1 className="mt-2 text-2xl font-semibold">Masuk sebagai admin</h1>
        <p className="mt-3 text-xs">
          Masuk menggunakan akun admin server. Akun admin demo hanya menyimpan data di browser.
        </p>
        {denied ? (
          <div className="mt-6 space-y-4">
            <p className="rounded-xl bg-destructive/10 p-3 text-sm text-destructive">
              Akun {signedEmail} tidak memiliki akses admin.
            </p>
            <button
              onClick={switchAccount}
              className="w-full rounded-full bg-foreground py-3 text-sm font-medium text-background"
            >
              Ganti akun
            </button>
          </div>
        ) : (
          <form onSubmit={submit} className="mt-6 space-y-3">
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Email admin"
              autoComplete="username"
              className="w-full rounded-xl border border-border bg-background px-4 py-3 text-sm outline-none focus:border-primary"
            />
            <input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Kata sandi"
              autoComplete="current-password"
              className="w-full rounded-xl border border-border bg-background px-4 py-3 text-sm outline-none focus:border-primary"
            />
            {error ? <p className="text-xs text-destructive">{error}</p> : null}
            <button
              disabled={busy}
              className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-foreground py-3 text-sm font-medium text-background transition hover:bg-primary disabled:opacity-60"
            >
              {busy ? <Loader2 size={15} className="animate-spin" /> : <Lock size={15} />} Masuk
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
