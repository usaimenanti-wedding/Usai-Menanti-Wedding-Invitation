import { useMemo, useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Copy, Download, Plus, QrCode, Search, Trash2, Upload, Users, X } from "lucide-react";
import { QRCodeCanvas } from "qrcode.react";
import { toast } from "sonner";
import * as api from "@/lib/kb/api";
import { useActiveInvitation, useGuests, useRsvp } from "@/lib/kb/hooks";
import { guestUrl, RSVP_LABEL } from "@/lib/kb/types";
import type { Guest } from "@/lib/kb/types";
import { downloadCsv, guestsToCsv, parseGuestCsv } from "@/lib/kb/messages";
import {
  ConfirmDialog,
  EmptyState,
  PageHeader,
  Panel,
  SkeletonRows,
  StatusBadge,
} from "@/components/dashboard/primitives";
import { InvitationSwitcher } from "@/components/dashboard/InvitationSwitcher";

export const Route = createFileRoute("/_authenticated/dashboard/guests")({
  head: () => ({
    meta: [
      { title: "Manajemen Tamu — Usai Menanti" },
      { name: "description", content: "Kelola nama tamu, QR-Code, dan tautan undangan personal." },
      { property: "og:title", content: "Manajemen Tamu — Usai Menanti" },
      {
        property: "og:description",
        content: "Kelola nama tamu, QR-Code, dan tautan undangan personal.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: GuestsPage,
});

function GuestsPage() {
  const { invitation, invitations, setActiveId } = useActiveInvitation();
  const { data: guests, isLoading } = useGuests(invitation?.id);
  const { data: rsvp } = useRsvp(invitation?.id);
  const qc = useQueryClient();

  const [query, setQuery] = useState("");
  const [group, setGroup] = useState("all");
  const [status, setStatus] = useState("all");
  const [selected, setSelected] = useState<string[]>([]);
  const [showImport, setShowImport] = useState(false);
  const [confirmBulk, setConfirmBulk] = useState(false);

  const invalidate = () => qc.invalidateQueries({ queryKey: ["guests", invitation?.id] });

  const addMutation = useMutation({
    mutationFn: (input: api.GuestInput) => api.addGuest(invitation!.id, input),
    onSuccess: () => {
      invalidate();
      toast.success("Tamu ditambahkan.");
    },
    onError: (e: Error) => toast.error(e.message),
  });

  const importMutation = useMutation({
    mutationFn: (rows: api.GuestInput[]) => api.addGuests(invitation!.id, rows),
    onSuccess: (count) => {
      invalidate();
      setShowImport(false);
      toast.success(`${count} tamu berhasil diimpor.`);
    },
    onError: (e: Error) => toast.error(e.message),
  });

  const deleteMutation = useMutation({
    mutationFn: (ids: string[]) => api.deleteGuests(ids),
    onSuccess: () => {
      invalidate();
      setSelected([]);
      setConfirmBulk(false);
      toast.success("Tamu dihapus.");
    },
    onError: (e: Error) => toast.error(e.message),
  });

  const rows = guests ?? [];
  const groups = useMemo(() => Array.from(new Set(rows.map((g) => g.group_name))).sort(), [rows]);

  const filtered = rows.filter((g) => {
    const matchQuery =
      !query ||
      g.name.toLowerCase().includes(query.toLowerCase()) ||
      (g.phone ?? "").includes(query);
    const matchGroup = group === "all" || g.group_name === group;
    const matchStatus = status === "all" || g.rsvp_status === status;
    return matchQuery && matchGroup && matchStatus;
  });

  const rsvpPax = new Map<string, { pax: number; at: string }>();
  for (const r of rsvp ?? [])
    if (r.guest_id) rsvpPax.set(r.guest_id, { pax: r.pax, at: r.created_at });

  if (!invitation) {
    return (
      <div className="space-y-6">
        <PageHeader eyebrow="Tamu" title="Manajemen Tamu" />
        <EmptyState
          icon={<Users size={20} />}
          title="Buat undangan dulu"
          description="Daftar tamu tersedia setelah kamu membuat undangan."
          actionLabel="Pilih Template"
          to="/templates"
        />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Tamu"
        title="Manajemen Tamu"
        description="Tambahkan tamu, kelompokkan, dan salin tautan undangan personal mereka."
        action={
          <>
            <button
              onClick={() => setShowImport(true)}
              className="inline-flex items-center gap-2 rounded-full border border-border px-4 py-2.5 text-sm transition hover:bg-secondary"
            >
              <Upload size={15} /> Impor CSV
            </button>
            <button
              onClick={() =>
                downloadCsv(
                  `tamu-${invitation.slug}.csv`,
                  guestsToCsv(
                    rows.map((g) => ({
                      ...g,
                      rsvpPax: rsvpPax.get(g.id)?.pax,
                      rsvpAt: rsvpPax.get(g.id)?.at ?? null,
                    })),
                  ),
                )
              }
              className="inline-flex items-center gap-2 rounded-full border border-border px-4 py-2.5 text-sm transition hover:bg-secondary"
            >
              <Download size={15} /> Ekspor
            </button>
          </>
        }
      />

      <InvitationSwitcher
        invitation={invitation}
        invitations={invitations}
        onChange={setActiveId}
      />

      <GuestForm
        invitationSlug={invitation.slug}
        onSubmit={(input) => addMutation.mutateAsync(input)}
        pending={addMutation.isPending}
      />

      <Panel>
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
          <div className="relative flex-1">
            <Search
              size={15}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground"
            />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Cari nama atau nomor…"
              className="w-full rounded-xl border border-border bg-background py-2.5 pl-9 pr-3 text-sm outline-none focus:border-primary"
            />
          </div>
          <select
            value={group}
            onChange={(e) => setGroup(e.target.value)}
            className="rounded-xl border border-border bg-background px-3 py-2.5 text-sm outline-none focus:border-primary"
          >
            <option value="all">Semua grup</option>
            {groups.map((g) => (
              <option key={g} value={g}>
                {g}
              </option>
            ))}
          </select>
          <select
            value={status}
            onChange={(e) => setStatus(e.target.value)}
            className="rounded-xl border border-border bg-background px-3 py-2.5 text-sm outline-none focus:border-primary"
          >
            <option value="all">Semua status</option>
            <option value="pending">{RSVP_LABEL.pending}</option>
            <option value="hadir">{RSVP_LABEL.hadir}</option>
            <option value="tidak_hadir">{RSVP_LABEL.tidak_hadir}</option>
          </select>
        </div>

        {selected.length ? (
          <div className="mt-4 flex items-center justify-between rounded-xl bg-secondary px-4 py-2.5 text-sm">
            <span>{selected.length} tamu dipilih</span>
            <button
              onClick={() => setConfirmBulk(true)}
              className="inline-flex items-center gap-2 text-destructive"
            >
              <Trash2 size={14} /> Hapus
            </button>
          </div>
        ) : null}

        <div className="mt-4">
          {isLoading ? (
            <SkeletonRows />
          ) : filtered.length === 0 ? (
            <p className="py-10 text-center text-sm text-muted-foreground">
              {rows.length
                ? "Tidak ada tamu yang cocok dengan filter."
                : "Belum ada tamu ditambahkan."}
            </p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[640px] text-sm">
                <thead>
                  <tr className="border-b border-border text-left text-[10px] uppercase tracking-[.14em] text-muted-foreground">
                    <th className="w-8 py-3">
                      <input
                        type="checkbox"
                        checked={selected.length === filtered.length && filtered.length > 0}
                        onChange={(e) =>
                          setSelected(e.target.checked ? filtered.map((g) => g.id) : [])
                        }
                      />
                    </th>
                    <th className="py-3">Nama</th>
                    <th className="py-3">Grup</th>
                    <th className="py-3">Pax</th>
                    <th className="py-3">Status</th>
                    <th className="py-3 text-right">Aksi</th>
                  </tr>
                </thead>
                <tbody>
                  {filtered.map((g) => (
                    <GuestRow
                      key={g.id}
                      guest={g}
                      slug={invitation.slug}
                      checked={selected.includes(g.id)}
                      onCheck={(v) =>
                        setSelected((s) => (v ? [...s, g.id] : s.filter((id) => id !== g.id)))
                      }
                      onDelete={() => deleteMutation.mutate([g.id])}
                    />
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </Panel>

      {showImport ? (
        <ImportDialog
          onClose={() => setShowImport(false)}
          onImport={(rowsToAdd) => importMutation.mutate(rowsToAdd)}
          pending={importMutation.isPending}
        />
      ) : null}

      <ConfirmDialog
        open={confirmBulk}
        title={`Hapus ${selected.length} tamu?`}
        description="Tindakan ini tidak dapat dibatalkan."
        confirmLabel="Hapus"
        destructive
        onCancel={() => setConfirmBulk(false)}
        onConfirm={() => deleteMutation.mutate(selected)}
      />
    </div>
  );
}

function GuestRow({
  guest,
  slug,
  checked,
  onCheck,
  onDelete,
}: {
  guest: Guest;
  slug: string;
  checked: boolean;
  onCheck: (v: boolean) => void;
  onDelete: () => void;
}) {
  const [qr, setQr] = useState(false);
  const [editingLink, setEditingLink] = useState(false);
  const [customLink, setCustomLink] = useState(guest.slug ?? "");
  const [savingLink, setSavingLink] = useState(false);
  const qc = useQueryClient();
  async function saveLink(e: React.FormEvent) {
    e.preventDefault();
    setSavingLink(true);
    try {
      await api.updateGuest(guest.id, { slug: customLink.trim().toLowerCase() });
      await qc.invalidateQueries({ queryKey: ["guests", guest.invitation_id] });
      setEditingLink(false);
      toast.success("Tautan tamu diperbarui. Tautan sebelumnya tetap berlaku.");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Tautan belum dapat disimpan.");
    } finally {
      setSavingLink(false);
    }
  }
  return (
    <tr className="border-b border-border/60 last:border-0">
      <td className="py-3">
        <input type="checkbox" checked={checked} onChange={(e) => onCheck(e.target.checked)} />
      </td>
      <td className="py-3">
        <p className="font-medium">{guest.name}</p>
        {guest.phone ? <p className="text-xs text-muted-foreground">{guest.phone}</p> : null}
        <p className="text-[11px] text-muted-foreground/80">
          /{slug}/{guest.slug ?? guest.token}
        </p>
        <button
          type="button"
          onClick={() => {
            setCustomLink(guest.slug ?? "");
            setEditingLink(!editingLink);
          }}
          className="mt-1 text-xs underline underline-offset-4"
        >
          {editingLink ? "Batal" : "Ubah tautan"}
        </button>
        {editingLink && (
          <form onSubmit={saveLink} className="mt-3 max-w-sm space-y-2">
            <label className="block text-xs">
              Tautan custom untuk {guest.name}
              <input
                aria-label={`Tautan custom untuk ${guest.name}`}
                value={customLink}
                onChange={(e) => setCustomLink(e.target.value)}
                maxLength={60}
                placeholder="keluarga-pak-ahmad"
                className="mt-1 w-full rounded-lg border border-border bg-background px-3 py-2 text-sm"
              />
            </label>
            <p className="text-xs text-muted-foreground">
              Huruf, angka, dan tanda hubung. Kosongkan untuk memakai nama tamu.
            </p>
            <button
              disabled={savingLink}
              className="rounded-full bg-foreground px-4 py-2 text-xs text-background disabled:opacity-50"
            >
              {savingLink ? "Menyimpan…" : "Simpan tautan"}
            </button>
          </form>
        )}
      </td>
      <td className="py-3 text-muted-foreground">{guest.group_name}</td>
      <td className="py-3 tabular-nums">{guest.pax}</td>
      <td className="py-3">
        <StatusBadge status={guest.rsvp_status} />
      </td>
      <td className="py-3">
        <div className="flex justify-end gap-2">
          <button
            title="QR-Code tamu"
            onClick={() => setQr(true)}
            className="rounded-full border border-border p-2 transition hover:bg-secondary"
          >
            <QrCode size={13} />
          </button>
          {qr && (
            <GuestQrDialog
              guest={guest}
              url={guestUrl(slug, guest.slug ?? guest.token, guest.token)}
              onClose={() => setQr(false)}
            />
          )}
          <button
            title="Salin tautan personal"
            onClick={() => {
              navigator.clipboard.writeText(guestUrl(slug, guest.slug ?? guest.token, guest.token));
              toast.success(`Tautan untuk ${guest.name} disalin.`);
            }}
            className="rounded-full border border-border p-2 transition hover:bg-secondary"
          >
            <Copy size={13} />
          </button>
          <button
            title="Hapus tamu"
            onClick={onDelete}
            className="rounded-full border border-border p-2 text-destructive transition hover:bg-destructive/10"
          >
            <Trash2 size={13} />
          </button>
        </div>
      </td>
    </tr>
  );
}

function GuestForm({
  onSubmit,
  pending,
  invitationSlug,
}: {
  onSubmit: (input: api.GuestInput) => Promise<unknown>;
  pending: boolean;
  invitationSlug: string;
}) {
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [groupName, setGroupName] = useState("");
  const [pax, setPax] = useState(1);
  const [customLink, setCustomLink] = useState("");

  return (
    <Panel>
      <h2 className="text-sm font-semibold">Tambah tamu</h2>
      <form
        onSubmit={async (e) => {
          e.preventDefault();
          if (!name.trim()) return;
          try {
            await onSubmit({
              name,
              phone,
              group_name: groupName,
              pax,
              slug: customLink.trim().toLowerCase(),
            });
          } catch {
            return;
          }
          setName("");
          setPhone("");
          setPax(1);
          setCustomLink("");
        }}
        className="mt-4 grid gap-3 sm:grid-cols-[minmax(0,2fr)_minmax(0,1.5fr)_minmax(0,1.2fr)_80px_auto]"
      >
        <input
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="Nama tamu"
          className="rounded-xl border border-border bg-background px-3 py-2.5 text-sm outline-none focus:border-primary"
        />
        <input
          value={phone}
          onChange={(e) => setPhone(e.target.value)}
          placeholder="08xxxxxxxxxx"
          className="rounded-xl border border-border bg-background px-3 py-2.5 text-sm outline-none focus:border-primary"
        />
        <input
          value={groupName}
          onChange={(e) => setGroupName(e.target.value)}
          placeholder="Grup (Keluarga…)"
          className="rounded-xl border border-border bg-background px-3 py-2.5 text-sm outline-none focus:border-primary"
        />
        <input
          type="number"
          min={1}
          value={pax}
          onChange={(e) => setPax(Number(e.target.value))}
          className="rounded-xl border border-border bg-background px-3 py-2.5 text-sm outline-none focus:border-primary"
        />
        <button
          type="submit"
          disabled={pending}
          className="inline-flex items-center justify-center gap-2 rounded-full bg-foreground px-5 py-2.5 text-sm font-medium text-background transition hover:bg-primary disabled:opacity-60"
        >
          <Plus size={15} /> Tambah
        </button>
        <div className="sm:col-span-full">
          <label className="text-xs font-medium">
            Tautan custom <span className="font-normal text-muted-foreground">(opsional)</span>
            <div className="mt-2 flex items-center rounded-xl border border-border bg-background px-3 py-2.5">
              <span className="shrink-0 text-sm text-muted-foreground">/{invitationSlug}/</span>
              <input
                aria-label="Tautan custom tamu baru"
                value={customLink}
                onChange={(e) => setCustomLink(e.target.value)}
                maxLength={60}
                placeholder="keluarga-pak-ahmad"
                className="min-w-0 flex-1 bg-transparent text-sm outline-none"
              />
            </div>
          </label>
          <p className="mt-1 text-xs text-muted-foreground">
            Kosongkan untuk memakai nama tamu. Gunakan huruf, angka, dan tanda hubung.
          </p>
        </div>
      </form>
    </Panel>
  );
}

function ImportDialog({
  onClose,
  onImport,
  pending,
}: {
  onClose: () => void;
  onImport: (rows: api.GuestInput[]) => void;
  pending: boolean;
}) {
  const [text, setText] = useState("");
  const parsed = parseGuestCsv(text);

  return (
    <div className="fixed inset-0 z-[80] grid place-items-center bg-ink/50 p-4 backdrop-blur-sm">
      <div className="w-full max-w-lg rounded-2xl border border-border bg-card p-6 shadow-luxe">
        <h3 className="text-lg font-semibold">Impor daftar tamu</h3>
        <p className="mt-2 text-sm text-muted-foreground">
          Tempel data dengan format: <code>Nama, Telepon, Grup, Pax, Catatan</code> — satu tamu per
          baris.
        </p>
        <textarea
          value={text}
          onChange={(e) => setText(e.target.value)}
          rows={8}
          placeholder={
            "Budi Santoso, 081234567890, Keluarga, 2\nSiti Aminah, 081298765432, Teman, 1"
          }
          className="mt-4 w-full rounded-xl border border-border bg-background p-3 font-mono text-xs outline-none focus:border-primary"
        />
        <input
          type="file"
          accept=".csv,text/csv"
          onChange={async (e) => {
            const file = e.target.files?.[0];
            if (file) setText(await file.text());
          }}
          className="mt-3 w-full text-xs text-muted-foreground"
        />
        <p className="mt-3 text-xs text-muted-foreground">{parsed.length} tamu terdeteksi.</p>
        <div className="mt-6 flex justify-end gap-2">
          <button onClick={onClose} className="rounded-full border border-border px-4 py-2 text-sm">
            Batal
          </button>
          <button
            disabled={!parsed.length || pending}
            onClick={() => onImport(parsed)}
            className="rounded-full bg-foreground px-4 py-2 text-sm font-medium text-background disabled:opacity-60"
          >
            Impor {parsed.length || ""}
          </button>
        </div>
      </div>
    </div>
  );
}

function GuestQrDialog({
  guest,
  url,
  onClose,
}: {
  guest: Guest;
  url: string;
  onClose: () => void;
}) {
  const id = `qr-${guest.id}`;
  const download = () => {
    const canvas = document.getElementById(id) as HTMLCanvasElement | null;
    if (!canvas) return;
    const a = document.createElement("a");
    a.href = canvas.toDataURL("image/png");
    a.download = `qr-${guest.slug ?? guest.name}.png`;
    a.click();
  };
  return (
    <div
      className="fixed inset-0 z-50 grid place-items-center bg-foreground/40 p-4 text-left"
      onClick={onClose}
    >
      <div
        className="w-full max-w-sm rounded-3xl border border-border bg-card p-6 shadow-xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between">
          <div>
            <p className="text-xs uppercase tracking-widest text-muted-foreground">QR-Code Tamu</p>
            <h3 className="mt-1 text-lg font-semibold">{guest.name}</h3>
          </div>
          <button onClick={onClose} className="rounded-full p-1 hover:bg-secondary">
            <X size={16} />
          </button>
        </div>
        <div className="mt-5 grid place-items-center rounded-2xl bg-background p-5">
          <QRCodeCanvas id={id} value={url} size={220} marginSize={2} level="M" />
        </div>
        <p className="mt-3 break-all text-center text-xs text-muted-foreground">{url}</p>
        <div className="mt-5 flex gap-2">
          <button
            onClick={download}
            className="inline-flex flex-1 items-center justify-center gap-2 rounded-full bg-foreground px-4 py-2 text-xs font-medium text-background hover:bg-primary"
          >
            <Download size={14} /> Unduh QR
          </button>
          <button
            onClick={() => {
              navigator.clipboard.writeText(url);
              toast.success("Tautan disalin.");
            }}
            className="inline-flex flex-1 items-center justify-center gap-2 rounded-full border border-border px-4 py-2 text-xs hover:bg-secondary"
          >
            <Copy size={14} /> Salin tautan
          </button>
        </div>
      </div>
    </div>
  );
}
