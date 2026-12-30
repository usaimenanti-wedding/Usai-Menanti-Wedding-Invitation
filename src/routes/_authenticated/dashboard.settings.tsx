import { useEffect, useState } from "react";
import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Loader2, LogOut, Save } from "lucide-react";
import { toast } from "sonner";
import { dataClient } from "@/lib/data/client";
import * as api from "@/lib/kb/api";
import { useAuth } from "@/hooks/useAuth";
import { useActiveInvitation } from "@/lib/kb/hooks";
import { readSettings } from "@/lib/kb/types";
import type { InvitationSettings } from "@/lib/kb/types";
import { EmptyState, PageHeader, Panel } from "@/components/dashboard/primitives";
import { InvitationSwitcher } from "@/components/dashboard/InvitationSwitcher";

export const Route = createFileRoute("/_authenticated/dashboard/settings")({
  head: () => ({ meta: [
    { title: "Pengaturan Undangan — Usai Menanti" },
    { name: "description", content: "Kelola akun dan pengaturan undanganmu." },
    { property: "og:title", content: "Pengaturan Undangan — Usai Menanti" },
    { property: "og:description", content: "Kelola akun dan pengaturan undanganmu." },
    { property: "og:type", content: "website" },
    { name: "twitter:card", content: "summary" },
  ] }),
  component: SettingsPage,
});

function SettingsPage() {
  const { user, displayName } = useAuth();
  const { invitation, invitations, setActiveId } = useActiveInvitation();
  const qc = useQueryClient();
  const navigate = useNavigate();

  const [title, setTitle] = useState("");
  const [groom, setGroom] = useState("");
  const [bride, setBride] = useState("");
  const [date, setDate] = useState("");
  const [venue, setVenue] = useState("");
  const [settings, setSettings] = useState<InvitationSettings>(readSettings(null));
  const [fullName, setFullName] = useState("");

  useEffect(() => {
    if (!invitation) return;
    setTitle(invitation.title);
    setGroom(invitation.groom_name ?? "");
    setBride(invitation.bride_name ?? "");
    setDate(invitation.wedding_date ? invitation.wedding_date.slice(0, 16) : "");
    setVenue(invitation.venue ?? "");
    setSettings(readSettings(invitation.settings));
  }, [invitation]);

  useEffect(() => setFullName(displayName), [displayName]);

  const save = useMutation({
    mutationFn: () =>
      api.updateInvitation(invitation!.id, {
        title: title.trim() || "Undangan Baru",
        groom_name: groom.trim() || null,
        bride_name: bride.trim() || null,
        wedding_date: date ? new Date(date).toISOString() : null,
        venue: venue.trim() || null,
        settings: settings as unknown as never,
      }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["invitations"] });
      toast.success("Pengaturan undangan tersimpan.");
    },
    onError: (e: Error) => toast.error(e.message),
  });

  const saveProfile = useMutation({
    mutationFn: async () => {
      const { error } = await dataClient
        .from("profiles")
        .update({ full_name: fullName.trim() })
        .eq("id", user!.id);
      if (error) throw error;
    },
    onSuccess: () => toast.success("Profil diperbarui."),
    onError: (e: Error) => toast.error(e.message),
  });

  async function signOut() {
    await qc.cancelQueries();
    qc.clear();
    await dataClient.auth.signOut();
    navigate({ to: "/auth", replace: true });
  }

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Pengaturan"
        title="Pengaturan"
        description="Atur detail acara dan akunmu. Fitur undangan privat memerlukan backend dan belum tersedia pada demo."
      />

      {invitation ? (
        <>
          <InvitationSwitcher invitation={invitation} invitations={invitations} onChange={setActiveId} />

          <Panel>
            <h2 className="text-sm font-semibold">Detail acara</h2>
            <div className="mt-4 grid gap-3 sm:grid-cols-2">
              <Field label="Judul undangan" value={title} onChange={setTitle} />
              <Field label="Lokasi acara" value={venue} onChange={setVenue} placeholder="Gedung, kota" />
              <Field label="Nama mempelai pria" value={groom} onChange={setGroom} />
              <Field label="Nama mempelai wanita" value={bride} onChange={setBride} />
              <div className="sm:col-span-2">
                <label className="text-[10px] font-semibold uppercase tracking-[.16em] text-muted-foreground">
                  Tanggal & waktu acara
                </label>
                <input
                  type="datetime-local"
                  value={date}
                  onChange={(e) => setDate(e.target.value)}
                  className="mt-2 w-full rounded-xl border border-border bg-background px-3 py-2.5 text-sm outline-none focus:border-primary"
                />
              </div>
            </div>
          </Panel>

          <Panel>
            <h2 className="text-sm font-semibold">Privasi & fitur</h2>
            <div className="mt-4 space-y-3">
              <Toggle
                label="Aktifkan RSVP"
                description="Tamu dapat mengonfirmasi kehadiran langsung dari undangan."
                checked={settings.rsvpEnabled}
                onChange={(v) => setSettings((s) => ({ ...s, rsvpEnabled: v }))}
              />
              <Toggle
                label="Aktifkan ucapan & doa"
                description="Tamu dapat menuliskan ucapan pada halaman undangan."
                checked={settings.wishesEnabled}
                onChange={(v) => setSettings((s) => ({ ...s, wishesEnabled: v }))}
              />
              <Toggle
                label="Undangan privat"
                description="Hanya tamu dengan tautan personal yang bisa membuka undangan."
                checked={settings.isPrivate}
                onChange={(v) => setSettings((s) => ({ ...s, isPrivate: v }))}
              />
            </div>
            <button
              onClick={() => save.mutate()}
              disabled={save.isPending}
              className="mt-6 inline-flex items-center gap-2 rounded-full bg-foreground px-5 py-2.5 text-sm font-medium text-background transition hover:bg-primary disabled:opacity-60"
            >
              {save.isPending ? <Loader2 size={15} className="animate-spin" /> : <Save size={15} />}
              Simpan perubahan
            </button>
          </Panel>
        </>
      ) : (
        <EmptyState
          title="Belum ada undangan"
          description="Pengaturan acara tersedia setelah kamu membuat undangan."
          actionLabel="Pilih Template"
          to="/templates"
        />
      )}

      <Panel>
        <h2 className="text-sm font-semibold">Akun</h2>
        <div className="mt-4 grid gap-3 sm:grid-cols-2">
          <Field label="Nama lengkap" value={fullName} onChange={setFullName} />
          <div>
            <label className="text-[10px] font-semibold uppercase tracking-[.16em] text-muted-foreground">
              Email
            </label>
            <input
              value={user?.email ?? ""}
              readOnly
              className="mt-2 w-full rounded-xl border border-border bg-muted/40 px-3 py-2.5 text-sm text-muted-foreground outline-none"
            />
          </div>
        </div>
        <div className="mt-6 flex flex-wrap gap-2">
          <button
            onClick={() => saveProfile.mutate()}
            disabled={saveProfile.isPending}
            className="inline-flex items-center gap-2 rounded-full bg-foreground px-5 py-2.5 text-sm font-medium text-background transition hover:bg-primary disabled:opacity-60"
          >
            <Save size={15} /> Simpan profil
          </button>
          <button
            onClick={signOut}
            className="inline-flex items-center gap-2 rounded-full border border-border px-5 py-2.5 text-sm transition hover:bg-secondary"
          >
            <LogOut size={15} /> Keluar
          </button>
        </div>
      </Panel>
    </div>
  );
}

function Field({
  label,
  value,
  onChange,
  placeholder,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  placeholder?: string;
}) {
  return (
    <div>
      <label className="text-[10px] font-semibold uppercase tracking-[.16em] text-muted-foreground">
        {label}
      </label>
      <input
        value={value}
        placeholder={placeholder}
        onChange={(e) => onChange(e.target.value)}
        className="mt-2 w-full rounded-xl border border-border bg-background px-3 py-2.5 text-sm outline-none focus:border-primary"
      />
    </div>
  );
}

function Toggle({
  label,
  description,
  checked,
  onChange,
}: {
  label: string;
  description: string;
  checked: boolean;
  onChange: (v: boolean) => void;
}) {
  return (
    <label className="flex cursor-pointer items-start gap-3 rounded-xl border border-border bg-background p-4">
      <input
        type="checkbox"
        checked={checked}
        onChange={(e) => onChange(e.target.checked)}
        className="mt-1 h-4 w-4 accent-[var(--gold)]"
      />
      <span>
        <span className="block text-sm font-medium">{label}</span>
        <span className="mt-0.5 block text-xs text-muted-foreground">{description}</span>
      </span>
    </label>
  );
}
