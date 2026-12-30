import { Sheet, SheetContent, SheetTitle, SheetDescription } from "@/components/ui/sheet";
import { AdminNavigationContext } from "@/components/admin/AdminNavigation";
import { useEffect, useState } from "react";
import { createFileRoute, Link, Outlet, useRouterState } from "@tanstack/react-router";
import { useQueryClient } from "@tanstack/react-query";
import {
  Globe,
  LayoutGrid,
  LogOut,
  Menu,
  PanelLeftClose,
  PenTool,
  Users,
  ExternalLink,
} from "lucide-react";
import { dataClient } from "@/lib/data/client";
import { AdminGate } from "@/components/admin/AdminGate";
import { BrandLogo } from "@/components/BrandLogo";
import { useAuth } from "@/hooks/useAuth";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/admin")({
  ssr: false,
  head: () => ({
    meta: [
      { title: "Panel Admin — Usai Menanti" },
      {
        name: "description",
        content: "Panel admin Usai Menanti untuk mengelola website, template, dan pengguna.",
      },
      { property: "og:title", content: "Panel Admin — Usai Menanti" },
      {
        property: "og:description",
        content: "Panel admin Usai Menanti untuk mengelola website, template, dan pengguna.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
      { name: "robots", content: "noindex,nofollow" },
    ],
  }),
  component: () => (
    <AdminGate>
      <AdminLayout />
    </AdminGate>
  ),
});

const NAV = [
  { to: "/admin", label: "Ringkasan", icon: LayoutGrid, exact: true },
  { to: "/admin/users", label: "Pengguna", icon: Users },
  { to: "/admin/landing", label: "Website & Katalog", icon: Globe },
  { to: "/admin/workspace", label: "Editor Workspace", icon: PenTool },
] as const;

function AdminLayout() {
  const [open, setOpen] = useState(false);
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const studio = pathname.replace(/\/$/, "") === "/admin/landing";
  const [studioSidebar, setStudioSidebar] = useState(false);
  const [generalSidebar, setGeneralSidebar] = useState(true);
  const [desktop, setDesktop] = useState(
    () => typeof window !== "undefined" && window.matchMedia("(min-width: 1024px)").matches,
  );
  useEffect(() => {
    const media = window.matchMedia("(min-width: 1024px)");
    const update = () => {
      setDesktop(media.matches);
      setOpen(false);
    };
    media.addEventListener("change", update);
    return () => media.removeEventListener("change", update);
  }, []);
  const sidebarVisible = studio ? studioSidebar : generalSidebar;
  const expanded = desktop ? sidebarVisible : open;
  const toggleSidebar = () => {
    if (!desktop) setOpen((value) => !value);
    else if (studio) setStudioSidebar((value) => !value);
    else setGeneralSidebar((value) => !value);
  };
  const { user } = useAuth();
  const qc = useQueryClient();

  async function signOut() {
    await qc.cancelQueries();
    qc.clear();
    await dataClient.auth.signOut();
  }

  const side = (
    <div className="flex h-full flex-col p-4">
      <div className="flex items-center gap-2 px-2 py-3">
        <Link to="/admin" className="min-w-0 flex-1" aria-label="Ringkasan admin Usai Menanti">
          <BrandLogo />
        </Link>
        <button
          type="button"
          onClick={toggleSidebar}
          aria-label="Sembunyikan sidebar admin"
          className="grid h-8 w-8 shrink-0 place-items-center rounded-lg text-muted-foreground transition hover:bg-secondary hover:text-foreground"
        >
          <PanelLeftClose size={18} />
        </button>
      </div>
      <p className="mt-2 px-3 text-[9px] font-semibold uppercase tracking-[.2em] text-primary">
        Panel Admin
      </p>
      <nav
        aria-label="Navigasi panel admin"
        className="mt-3 min-h-0 flex-1 space-y-1 overflow-y-auto"
      >
        {NAV.map((n) => {
          const active =
            "exact" in n ? pathname === n.to || pathname === "/admin/" : pathname.startsWith(n.to);
          const Icon = n.icon;
          return (
            <Link
              key={n.to}
              to={n.to}
              onClick={() => setOpen(false)}
              className={cn(
                "flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm transition",
                active
                  ? "bg-foreground text-background"
                  : "text-muted-foreground hover:bg-secondary hover:text-foreground",
              )}
            >
              <Icon size={17} /> {n.label}
            </Link>
          );
        })}
        <a
          href="/"
          target="_blank"
          rel="noreferrer"
          className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm text-muted-foreground hover:bg-secondary"
        >
          <ExternalLink size={17} /> Lihat website
        </a>
      </nav>
      <div className="flex items-center gap-3 border-t border-border px-3 pt-3">
        <p className="min-w-0 flex-1 truncate text-xs text-muted-foreground">{user?.email}</p>
        <button
          onClick={signOut}
          aria-label="Keluar"
          className="rounded-lg p-1.5 text-muted-foreground hover:bg-secondary hover:text-destructive"
        >
          <LogOut size={16} />
        </button>
      </div>
    </div>
  );

  return (
    <AdminNavigationContext.Provider
      value={{
        expanded,
        controls: desktop ? "admin-sidebar" : "admin-drawer",
        toggle: toggleSidebar,
      }}
    >
      <div
        className={studio ? "h-dvh overflow-hidden bg-background" : "min-h-screen bg-background"}
      >
        {sidebarVisible && (
          <aside
            id="admin-sidebar"
            className="fixed inset-y-0 left-0 z-40 hidden w-64 border-r border-border bg-card lg:block"
          >
            {side}
          </aside>
        )}
        {!studio && (
          <header
            className={cn(
              "sticky top-0 z-30 flex items-center justify-between border-b border-border bg-card/90 px-4 py-3 backdrop-blur",
              sidebarVisible && "lg:hidden",
            )}
          >
            <button
              onClick={toggleSidebar}
              aria-label="Tampilkan sidebar admin"
              aria-expanded={expanded}
              aria-controls={desktop ? "admin-sidebar" : "admin-drawer"}
              className="rounded-lg p-2 hover:bg-secondary"
            >
              <Menu size={18} />
            </button>
            <BrandLogo />
            <span className="w-8" />
          </header>
        )}
        <Sheet open={open && !desktop} onOpenChange={setOpen}>
          <SheetContent
            id="admin-drawer"
            side="left"
            className="w-72 max-w-[90vw] bg-card p-0 [&>button]:hidden"
          >
            <SheetTitle className="sr-only">Panel Admin Usai Menanti</SheetTitle>
            <SheetDescription className="sr-only">
              Navigasi ringkasan, pengguna, website dan workspace.
            </SheetDescription>
            {side}
          </SheetContent>
        </Sheet>
        {studio ? (
          <main
            className="h-dvh min-w-0 overflow-hidden bg-background"
            style={{
              marginLeft: desktop && sidebarVisible ? 256 : 0,
              width: desktop && sidebarVisible ? "calc(100% - 256px)" : "100%",
            }}
          >
            <Outlet />
          </main>
        ) : (
          <main
            className={cn(
              "px-4 pb-16 pt-6 sm:px-6 lg:px-10 lg:pt-10",
              sidebarVisible && "lg:ml-64",
            )}
          >
            <div className="mx-auto w-full max-w-[1800px] space-y-8">
              <Outlet />
            </div>
          </main>
        )}
      </div>
    </AdminNavigationContext.Provider>
  );
}
