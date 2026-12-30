import { createFileRoute, Link } from "@tanstack/react-router";
import { EditorShell } from "@/builder/editor/EditorShell";
import { AdminGate } from "@/components/admin/AdminGate";
import { useCloudPage } from "@/lib/kb/editorSync";

export const Route = createFileRoute("/admin_/editor/$id")({
  head: () => ({
    meta: [
      { title: "Editor — Usai Menanti" },
      { name: "description", content: "Editor visual undangan digital Usai Menanti." },
      { property: "og:title", content: "Editor — Usai Menanti" },
      { property: "og:description", content: "Editor visual undangan digital Usai Menanti." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
      { name: "robots", content: "noindex,nofollow" },
    ],
  }),
  ssr: false,
  component: () => <AdminGate><EditorPage /></AdminGate>,
});

function EditorPage() {
  const { id } = Route.useParams();
  const { ready, missing, saving } = useCloudPage(id);

  if (!ready) {
    return (
      <div className="grid min-h-screen place-items-center text-foreground/60">Memuat editor…</div>
    );
  }

  if (missing) {
    return (
      <div className="grid min-h-screen place-items-center px-5 text-center">
        <div>
          <h1 className="text-xl font-semibold">Undangan tidak ditemukan</h1>
          <p className="mt-2 text-sm text-muted-foreground">
            Undangan ini mungkin sudah dihapus atau bukan milik akunmu.
          </p>
          <Link
            to="/dashboard/invitations"
            className="mt-6 inline-flex rounded-full bg-foreground px-6 py-2.5 text-sm font-medium text-background"
          >
            Kembali ke Undangan Saya
          </Link>
        </div>
      </div>
    );
  }

  return (
    <>
      <EditorShell pageId={id} />
      {saving ? (
        <div className="pointer-events-none fixed bottom-4 right-4 z-[90] rounded-full bg-foreground/90 px-4 py-2 text-xs text-background">
          Menyimpan ke cloud…
        </div>
      ) : null}
    </>
  );
}
