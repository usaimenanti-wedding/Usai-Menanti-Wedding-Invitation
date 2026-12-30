import { useState, type ReactNode } from "react";
import { Link, useNavigate, useRouterState } from "@tanstack/react-router";
import {
  BarChart3,
  CalendarCheck,
  QrCode,
  Heart,
  HelpCircle,
  LayoutGrid,
  LogOut,
  Mail,
  Menu,
  Send,
  Settings,
  Users,
  X,
} from "lucide-react";
import { useQueryClient } from "@tanstack/react-query";
import { dataClient } from "@/lib/data/client";
import { BrandLogo } from "@/components/BrandLogo";
import { useAuth } from "@/hooks/useAuth";
import { cn } from "@/lib/utils";

const NAV = [
  { to: "/dashboard", label: "Overview", icon: LayoutGrid, exact: true },
  { to: "/dashboard/invitations", label: "Undangan", icon: Mail },
  { to: "/dashboard/guests", label: "Tamu", icon: Users },
  { to: "/dashboard/rsvp", label: "RSVP", icon: CalendarCheck },
  { to: "/dashboard/purchases", label: "Pembelian", icon: Mail },
  { to: "/dashboard/guestbook", label: "Guestbook QR", icon: QrCode },
  { to: "/dashboard/broadcast", label: "Broadcast", icon: Send },
  { to: "/dashboard/wishes", label: "Ucapan", icon: Heart },
  { to: "/dashboard/analytics", label: "Analitik", icon: BarChart3 },
  { to: "/dashboard/settings", label: "Pengaturan", icon: Settings },
] as const;

const MOBILE_NAV = [
  { to: "/dashboard", label: "Home", icon: LayoutGrid, exact: true },
  { to: "/dashboard/guests", label: "Tamu", icon: Users },
  { to: "/dashboard/rsvp", label: "RSVP", icon: CalendarCheck },
  { to: "/dashboard/broadcast", label: "Broadcast", icon: Send },
  { to: "/dashboard/settings", label: "Akun", icon: Settings },
] as const;

function useActive() {
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  return (to: string, exact?: boolean) =>
    exact ? pathname === to || pathname === `${to}/` : pathname.startsWith(to);
}

export function DashboardLayout({ children }: { children: ReactNode }) {
  const [drawer, setDrawer] = useState(false);
  const isActive = useActive();
  const { displayName, user } = useAuth();
  const navigate = useNavigate();
  const qc = useQueryClient();

  async function signOut() {
    await qc.cancelQueries();
    qc.clear();
    await dataClient.auth.signOut();
    navigate({ to: "/auth", replace: true });
  }

  const sidebar = (
    <div className="flex h-full flex-col gap-1 p-4">
      <div className="px-2 py-3">
        <Link to="/" onClick={() => setDrawer(false)}>
          <BrandLogo />
        </Link>
      </div>
      <nav className="mt-2 flex-1 space-y-1">
        {NAV.map((item) => {
          const Icon = item.icon;
          const active = isActive(item.to, "exact" in item ? item.exact : false);
          return (
            <Link
              key={item.to}
              to={item.to}
              onClick={() => setDrawer(false)}
              className={cn(
                "flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm transition",
                active
                  ? "bg-foreground text-background"
                  : "text-muted-foreground hover:bg-secondary hover:text-foreground",
              )}
            >
              <Icon size={17} />
              {item.label}
            </Link>
          );
        })}
      </nav>
      <div className="space-y-1 border-t border-border pt-3">
        <Link
          to="/dashboard/help"
          onClick={() => setDrawer(false)}
          className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm text-muted-foreground transition hover:bg-secondary hover:text-foreground"
        >
          <HelpCircle size={17} /> Bantuan
        </Link>
        <div className="flex items-center gap-3 rounded-xl px-3 py-2.5">
          <div className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-secondary text-xs font-semibold uppercase text-primary">
            {displayName.slice(0, 2)}
          </div>
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-medium">{displayName}</p>
            <p className="truncate text-[11px] text-muted-foreground">{user?.email}</p>
          </div>
          <button
            onClick={signOut}
            aria-label="Keluar"
            className="rounded-lg p-1.5 text-muted-foreground transition hover:bg-secondary hover:text-destructive"
          >
            <LogOut size={16} />
          </button>
        </div>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-background">
      <aside className="fixed inset-y-0 left-0 z-40 hidden w-64 border-r border-border bg-card lg:block">
        {sidebar}
      </aside>

      {/* mobile top bar */}
      <header className="sticky top-0 z-30 flex items-center justify-between gap-3 border-b border-border bg-card/90 px-4 py-3 backdrop-blur lg:hidden">
        <button
          onClick={() => setDrawer(true)}
          aria-label="Buka menu"
          className="rounded-lg p-2 hover:bg-secondary"
        >
          <Menu size={18} />
        </button>
        <BrandLogo />
        <div className="grid h-8 w-8 place-items-center rounded-full bg-secondary text-[11px] font-semibold uppercase text-primary">
          {displayName.slice(0, 2)}
        </div>
      </header>

      {drawer ? (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div
            className="absolute inset-0 bg-ink/50 backdrop-blur-sm"
            onClick={() => setDrawer(false)}
          />
          <div className="absolute inset-y-0 left-0 w-72 border-r border-border bg-card">
            <button
              onClick={() => setDrawer(false)}
              aria-label="Tutup menu"
              className="absolute right-3 top-4 rounded-lg p-2 hover:bg-secondary"
            >
              <X size={16} />
            </button>
            {sidebar}
          </div>
        </div>
      ) : null}

      <main className="px-4 pb-28 pt-6 sm:px-6 lg:ml-64 lg:px-10 lg:pb-16 lg:pt-10">
        <div className="mx-auto w-full max-w-6xl space-y-8">{children}</div>
      </main>

      {/* mobile bottom navigation */}
      <nav className="fixed inset-x-0 bottom-0 z-30 grid grid-cols-5 border-t border-border bg-card/95 backdrop-blur lg:hidden">
        {MOBILE_NAV.map((item) => {
          const Icon = item.icon;
          const active = isActive(item.to, "exact" in item ? item.exact : false);
          return (
            <Link
              key={item.to}
              to={item.to}
              className={cn(
                "flex min-h-[58px] flex-col items-center justify-center gap-1 text-[10px] transition",
                active ? "text-primary" : "text-muted-foreground",
              )}
            >
              <Icon size={18} />
              {item.label}
            </Link>
          );
        })}
      </nav>
    </div>
  );
}
