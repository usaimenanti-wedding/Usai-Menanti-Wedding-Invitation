import { useEffect, useMemo, useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { Copy, Send, Sparkles } from "lucide-react";
import { toast } from "sonner";
import { useActiveInvitation, useGuests } from "@/lib/kb/hooks";
import { guestUrl, invitationUrl } from "@/lib/kb/types";
import {
  buildMessageContext,
  buildCustomMessage,
  DEFAULT_CUSTOM_MESSAGE,
  MESSAGE_TEMPLATES,
  whatsappHref,
} from "@/lib/kb/messages";
import { CustomMessageEditor } from "@/components/dashboard/CustomMessageEditor";
import type { MessageTone } from "@/lib/kb/messages";
import { EmptyState, PageHeader, Panel } from "@/components/dashboard/primitives";
import { InvitationSwitcher } from "@/components/dashboard/InvitationSwitcher";

export const Route = createFileRoute("/_authenticated/dashboard/broadcast")({
  head: () => ({
    meta: [
      { title: "Pesan Undangan Personal — Usai Menanti" },
      { name: "description", content: "Siapkan pesan dan tautan personal untuk tamu undangan." },
      { property: "og:title", content: "Pesan Undangan Personal — Usai Menanti" },
      {
        property: "og:description",
        content: "Siapkan pesan dan tautan personal untuk tamu undangan.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: BroadcastPage,
});

function BroadcastPage() {
  const { invitation, invitations, setActiveId } = useActiveInvitation();
  const { data: guests } = useGuests(invitation?.id);
  const [tone, setTone] = useState<MessageTone>("hangat");
  const [group, setGroup] = useState("all");
  const [draft, setDraft] = useState({ id: "", text: DEFAULT_CUSTOM_MESSAGE });
  useEffect(() => {
    const id = invitation?.id ?? "";
    let text = DEFAULT_CUSTOM_MESSAGE;
    try {
      text = localStorage.getItem(`kb-broadcast-draft:${id}`) ?? text;
    } catch {
      /* Storage can be unavailable in private browsing. */
    }
    setDraft({ id, text });
  }, [invitation?.id]);
  const customText = draft.id === invitation?.id ? draft.text : DEFAULT_CUSTOM_MESSAGE;
  const updateDraft = (text: string) => {
    if (!invitation) return;
    setDraft({ id: invitation.id, text });
    try {
      localStorage.setItem(`kb-broadcast-draft:${invitation.id}`, text);
    } catch {
      /* The in-memory draft remains usable. */
    }
  };

  const rows = guests ?? [];
  const groups = useMemo(() => Array.from(new Set(rows.map((g) => g.group_name))).sort(), [rows]);
  const filtered = rows.filter((g) => group === "all" || g.group_name === group);
  const template = MESSAGE_TEMPLATES.find((t) => t.id === tone) ?? MESSAGE_TEMPLATES[1];
  const build = (context: ReturnType<typeof buildMessageContext>) =>
    tone === "custom" ? buildCustomMessage(customText, context) : template.build(context);

  if (!invitation) {
    return (
      <div className="space-y-6">
        <PageHeader eyebrow="Broadcast" title="Pesan Undangan" />
        <EmptyState
          icon={<Send size={20} />}
          title="Belum ada undangan"
          description="Buat undangan terlebih dahulu untuk menyiapkan pesan broadcast."
          actionLabel="Pilih Template"
          to="/templates"
        />
      </div>
    );
  }

  const previewGuest = filtered[0];
  const preview = build(
    buildMessageContext(
      invitation,
      previewGuest?.name ?? "Nama Tamu",
      previewGuest
        ? guestUrl(invitation.slug, previewGuest.slug ?? previewGuest.token, previewGuest.token)
        : invitationUrl(invitation.slug),
    ),
  );

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Broadcast"
        title="Pesan Undangan Personal"
        description="Setiap tamu mendapat nama dan tautan pribadinya sendiri — tinggal kirim lewat WhatsApp."
      />

      <InvitationSwitcher
        invitation={invitation}
        invitations={invitations}
        onChange={setActiveId}
      />

      <div className="grid gap-4 xl:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)]">
        <Panel>
          <h2 className="flex items-center gap-2 text-sm font-semibold">
            <Sparkles size={15} className="text-primary" /> Pilih gaya bahasa
          </h2>
          <div className="mt-4 space-y-2">
            {MESSAGE_TEMPLATES.map((t) => (
              <button
                key={t.id}
                type="button"
                aria-pressed={tone === t.id}
                onClick={() => setTone(t.id)}
                className={`w-full rounded-xl border p-4 text-left transition ${
                  tone === t.id ? "border-primary bg-primary/5" : "border-border hover:bg-secondary"
                }`}
              >
                <p className="text-sm font-medium">{t.name}</p>
                <p className="mt-1 text-xs text-muted-foreground">{t.description}</p>
              </button>
            ))}
            <button
              type="button"
              aria-pressed={tone === "custom"}
              onClick={() => setTone("custom")}
              className={`w-full rounded-xl border p-4 text-left transition ${tone === "custom" ? "border-primary bg-primary/5" : "border-border hover:bg-secondary"}`}
            >
              <p className="text-sm font-medium">Custom</p>
              <p className="mt-1 text-xs text-muted-foreground">
                Tulis dengan bahasa sendiri, dengan nama dan tautan personal otomatis.
              </p>
            </button>
          </div>
          {tone === "custom" && <CustomMessageEditor value={customText} onChange={updateDraft} />}

          <div className="mt-5">
            <label className="text-[10px] font-semibold uppercase tracking-[.16em] text-muted-foreground">
              Filter grup
            </label>
            <select
              value={group}
              onChange={(e) => setGroup(e.target.value)}
              className="mt-2 w-full rounded-xl border border-border bg-background px-3 py-2.5 text-sm outline-none focus:border-primary"
            >
              <option value="all">Semua grup ({rows.length})</option>
              {groups.map((g) => (
                <option key={g} value={g}>
                  {g} ({rows.filter((r) => r.group_name === g).length})
                </option>
              ))}
            </select>
          </div>
        </Panel>

        <Panel>
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-semibold">Pratinjau pesan</h2>
            <button
              disabled={!preview}
              onClick={() => {
                navigator.clipboard.writeText(preview);
                toast.success("Pesan disalin.");
              }}
              className="inline-flex items-center gap-2 text-xs text-muted-foreground underline underline-offset-4"
            >
              <Copy size={13} /> Salin
            </button>
          </div>
          <pre
            aria-live="polite"
            className="mt-4 max-h-[36rem] overflow-auto whitespace-pre-wrap break-words rounded-xl border border-border bg-background p-4 font-sans text-sm leading-relaxed"
          >
            {preview || "Tulis pesan terlebih dahulu untuk melihat pratinjau."}
          </pre>
          {previewGuest && (
            <p className="mt-3 text-xs text-muted-foreground">
              Contoh untuk {previewGuest.name}. Setiap tamu akan mendapat pesan dan tautannya
              sendiri.
            </p>
          )}
        </Panel>
      </div>

      <Panel>
        <h2 className="text-sm font-semibold">Kirim ke tamu ({filtered.length})</h2>
        {filtered.length === 0 ? (
          <p className="mt-4 text-sm text-muted-foreground">
            Belum ada tamu pada grup ini. Tambahkan tamu di halaman Manajemen Tamu.
          </p>
        ) : (
          <ul className="mt-4 space-y-2">
            {filtered.map((g) => {
              const message = build(
                buildMessageContext(
                  invitation,
                  g.name,
                  guestUrl(invitation.slug, g.slug ?? g.token, g.token),
                ),
              );
              return (
                <li
                  key={g.id}
                  className="flex flex-wrap items-center gap-3 rounded-xl border border-border bg-background px-4 py-3"
                >
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-medium">{g.name}</p>
                    <p className="text-xs text-muted-foreground">
                      {g.phone || "Tanpa nomor"} · {g.group_name}
                    </p>
                  </div>
                  <button
                    disabled={!message}
                    onClick={() => {
                      navigator.clipboard.writeText(message);
                      toast.success(`Pesan untuk ${g.name} disalin.`);
                    }}
                    className="rounded-full border border-border p-2 transition hover:bg-secondary"
                    title="Salin pesan"
                  >
                    <Copy size={13} />
                  </button>
                  <a
                    href={message ? whatsappHref(g.phone, message) : undefined}
                    aria-disabled={!message}
                    onClick={(e) => {
                      if (!message) e.preventDefault();
                    }}
                    target="_blank"
                    rel="noreferrer"
                    className={`inline-flex items-center gap-2 rounded-full bg-foreground px-4 py-2 text-xs font-medium text-background transition hover:bg-primary ${!message ? "cursor-not-allowed opacity-45" : ""}`}
                  >
                    <Send size={13} /> WhatsApp
                  </a>
                </li>
              );
            })}
          </ul>
        )}
      </Panel>
    </div>
  );
}
