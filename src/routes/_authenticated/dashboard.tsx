import { createFileRoute, Outlet } from "@tanstack/react-router";
import { DashboardLayout } from "@/components/dashboard/DashboardLayout";

export const Route = createFileRoute("/_authenticated/dashboard")({
  head: () => ({
    meta: [
      { title: "Dasbor — Usai Menanti" },
      { name: "description", content: "Kelola undangan, tamu, RSVP, dan analitik undanganmu." },
      { property: "og:title", content: "Dasbor — Usai Menanti" },
      { property: "og:description", content: "Kelola undangan, tamu, RSVP, dan analitik undanganmu." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
      { name: "robots", content: "noindex,nofollow" },
    ],
  }),
  component: () => (
    <DashboardLayout>
      <Outlet />
    </DashboardLayout>
  ),
});
