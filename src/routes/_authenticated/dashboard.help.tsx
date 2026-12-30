import { useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { ChevronDown, LifeBuoy, Mail, MessageCircleQuestion } from "lucide-react";
import { PageHeader, Panel } from "@/components/dashboard/primitives";

export const Route = createFileRoute("/_authenticated/dashboard/help")({
  head: () => ({ meta: [
    { title: "Bantuan Undangan — Usai Menanti" },
    { name: "description", content: "Temukan jawaban untuk pengelolaan undangan digital." },
    { property: "og:title", content: "Bantuan Undangan — Usai Menanti" },
    { property: "og:description", content: "Temukan jawaban untuk pengelolaan undangan digital." },
    { property: "og:type", content: "website" },
    { name: "twitter:card", content: "summary" },
  ] }),
  component: HelpPage,
});

const FAQ = [
  {
    q: "Bagaimana cara membuat undangan pertama saya?",
    a: "Buka halaman Template, pilih desain yang paling sesuai, lalu klik “Gunakan Template”. Undangan langsung dibuat dan kamu diarahkan ke editor untuk menyesuaikan nama, tanggal, dan foto.",
  },
  {
    q: "Kapan undangan bisa dibuka tamu?",
    a: "Setelah kamu menekan tombol Publikasikan pada halaman Undangan Saya. Sebelum itu, undangan berstatus draft dan hanya bisa dilihat olehmu.",
  },
  {
    q: "Apa bedanya tautan biasa dan tautan personal tamu?",
    a: "Tautan biasa dapat dibagikan ke siapa saja. Tautan personal berisi kode unik sehingga nama tamu langsung tampil di undangan dan konfirmasi kehadirannya tercatat otomatis.",
  },
  {
    q: "Bagaimana cara mengirim undangan ke banyak tamu?",
    a: "Tambahkan tamu di halaman Manajemen Tamu (bisa impor dari CSV), lalu buka halaman Broadcast. Pilih gaya bahasa, dan kirim satu per satu lewat WhatsApp dengan pesan yang sudah dipersonalisasi.",
  },
  {
    q: "Bisakah saya menyembunyikan ucapan tertentu?",
    a: "Bisa. Di halaman Ucapan & Doa, tekan ikon mata pada ucapan yang ingin disembunyikan. Ucapan tersebut tidak akan tampil di halaman undangan.",
  },
  {
    q: "Apakah data tamu saya aman?",
    a: "Ya. Setiap data hanya bisa diakses oleh pemilik undangan yang sedang masuk. Tamu hanya dapat melihat undangan yang sudah dipublikasikan.",
  },
];

function HelpPage() {
  const [open, setOpen] = useState<number | null>(0);

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Bantuan"
        title="Pusat Bantuan"
        description="Panduan singkat untuk memaksimalkan undangan digitalmu."
      />

      <div className="grid gap-4 lg:grid-cols-3">
        <Panel>
          <LifeBuoy size={18} className="text-primary" />
          <h2 className="mt-3 text-sm font-semibold">Langkah cepat</h2>
          <ol className="mt-3 space-y-2 text-sm text-muted-foreground">
            <li>1. Pilih template</li>
            <li>2. Lengkapi detail acara</li>
            <li>3. Tambahkan daftar tamu</li>
            <li>4. Publikasikan & bagikan</li>
          </ol>
          <Link
            to="/templates"
            className="mt-5 inline-flex rounded-full bg-foreground px-5 py-2.5 text-sm font-medium text-background transition hover:bg-primary"
          >
            Mulai sekarang
          </Link>
        </Panel>

        <Panel className="lg:col-span-2">
          <h2 className="flex items-center gap-2 text-sm font-semibold">
            <MessageCircleQuestion size={16} className="text-primary" /> Pertanyaan umum
          </h2>
          <div className="mt-4 divide-y divide-border">
            {FAQ.map((item, i) => (
              <div key={item.q} className="py-3">
                <button
                  onClick={() => setOpen(open === i ? null : i)}
                  className="flex w-full items-center justify-between gap-3 text-left text-sm font-medium"
                >
                  {item.q}
                  <ChevronDown
                    size={15}
                    className={`shrink-0 text-muted-foreground transition ${open === i ? "rotate-180" : ""}`}
                  />
                </button>
                {open === i ? (
                  <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{item.a}</p>
                ) : null}
              </div>
            ))}
          </div>
        </Panel>
      </div>

      <Panel>
        <h2 className="flex items-center gap-2 text-sm font-semibold">
          <Mail size={16} className="text-primary" /> Masih butuh bantuan?
        </h2>
        <p className="mt-2 text-sm text-muted-foreground">
          Tim kami siap membantu persiapan hari bahagiamu.
        </p>
        <a
          href="mailto:halo@kisahberdua.id"
          className="mt-4 inline-flex rounded-full border border-border px-5 py-2.5 text-sm transition hover:bg-secondary"
        >
          halo@kisahberdua.id
        </a>
      </Panel>
    </div>
  );
}
