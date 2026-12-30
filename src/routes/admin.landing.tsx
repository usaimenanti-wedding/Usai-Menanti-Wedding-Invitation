import { createFileRoute } from "@tanstack/react-router";
import { LandingStudio } from "@/components/admin/LandingStudio";

export const Route = createFileRoute("/admin/landing")({
  head: () => ({
    meta: [
      { title: "Landing Page — Admin Usai Menanti" },
      { name: "description", content: "Atur teks, gambar, dan bagian halaman utama Usai Menanti." },
      { property: "og:title", content: "Landing Page — Admin Usai Menanti" },
      {
        property: "og:description",
        content: "Atur teks, gambar, dan bagian halaman utama Usai Menanti.",
      },
      { name: "robots", content: "noindex,nofollow" },
    ],
  }),
  component: LandingAdmin,
});

function LandingAdmin() {
  return <LandingStudio />;
}
