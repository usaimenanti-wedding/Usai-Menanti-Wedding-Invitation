import { PublicActionsContext, PublicGuestActionsContext } from "./PreviewView";
import { useEffect, useState } from "react";
import { Link } from "@tanstack/react-router";
import { dataClient } from "@/lib/data/client";
import { getPublicGuest, type PublicInvitation } from "@/lib/kb/public.functions";
import { readSettings } from "@/lib/kb/types";
import { personalGuestKey } from "@/lib/kb/guestAccess";
import { InvitationRenderer } from "@/components/public/InvitationRenderer";
import { GuestActions } from "@/components/public/GuestActions";
import { supportsEmbeddedGuestActions } from "./embeddedGuestActions";
import type { PageDoc } from "@/builder/types";
import { GuestNameContext } from "./GuestName";

export function Missing() {
  return (
    <div className="grid min-h-screen place-items-center bg-[var(--cream)] p-6 text-center">
      <div>
        <h1 className="font-display text-4xl">Undangan tidak ditemukan</h1>
        <p className="mt-2 text-foreground/60">
          Periksa kembali tautan yang kamu buka, atau hubungi mempelai.
        </p>
        <Link
          to="/"
          className="mt-6 inline-flex rounded-full bg-foreground px-5 py-2 text-sm text-background"
        >
          Kembali
        </Link>
      </div>
    </div>
  );
}

type El = NonNullable<PageDoc["elements"]>[number];

function stripLocalInteractive(elements: El[]): El[] {
  return elements
    .filter((el) => el.type !== "rsvp" && el.type !== "guestbook")
    .map((el) =>
      el.children ? { ...el, children: stripLocalInteractive(el.children as El[]) } : el,
    );
}

export function PublicInvitationPage({
  invitation,
  guestKey,
}: {
  invitation: PublicInvitation;
  guestKey?: string;
}) {
  const settings = readSettings(invitation.settings ? JSON.parse(invitation.settings) : null);
  const [guestId, setGuestId] = useState<string | null>(null);
  const [guestName, setGuestName] = useState("");
  const [accessKey, setAccessKey] = useState<string | undefined>(guestKey);
  useEffect(() => {
    setAccessKey(personalGuestKey(guestKey, window.location.search, window.location.hash));
    // Template section navigation may replace the hash; keep the verified link
    // credential in memory until a different guest address is opened.
    const refresh = () => {
      if (new URLSearchParams(window.location.hash.slice(1)).has("k"))
        setAccessKey(personalGuestKey(guestKey, window.location.search, window.location.hash));
    };
    window.addEventListener("hashchange", refresh);
    return () => window.removeEventListener("hashchange", refresh);
  }, [guestKey, invitation.id]);

  // Resolve the personal guest token (?to=...) and record the visit once.
  useEffect(() => {
    setGuestId(null);
    setGuestName("");
    const token = accessKey;
    let cancelled = false;

    if (token) {
      getPublicGuest({ data: { invitationId: invitation.id, key: token } })
        .then((data) => {
          if (!cancelled && data) {
            setGuestId(data.id);
            setGuestName(data.name);
          }
        })
        .catch(() => null);
    }

    const seenKey = `kb_view_${invitation.id}`;
    if (invitation.source !== "api" && !sessionStorage.getItem(seenKey)) {
      sessionStorage.setItem(seenKey, "1");
      dataClient
        .from("invitation_views")
        .insert({
          invitation_id: invitation.id,
          referrer: document.referrer || null,
          device: window.innerWidth < 768 ? "mobile" : "desktop",
          browser: navigator.userAgent.slice(0, 120),
        })
        .then(({ error }) => {
          if (error) sessionStorage.removeItem(seenKey);
        });
    }

    return () => {
      cancelled = true;
    };
  }, [invitation.id, invitation.source, accessKey]);

  const raw = invitation.content ? (JSON.parse(invitation.content) as PageDoc) : null;
  // The template's own RSVP/guestbook blocks only store data locally, so we drop
  // them and render the cloud-backed versions below instead.
  const page = raw ? { ...raw, elements: stripLocalInteractive(raw.elements ?? []) } : null;

  const embeddedActions = supportsEmbeddedGuestActions(page?.elements);
  const guestActions = (
    <GuestActions
      serverSlug={invitation.source === "api" ? invitation.slug : undefined}
      guestToken={accessKey}
      invitationId={invitation.id}
      guestId={guestId}
      guestName={guestName}
      rsvpEnabled={settings.rsvpEnabled}
      guestbookEnabled={settings.guestbookEnabled}
      wishesEnabled={settings.wishesEnabled}
    />
  );

  return (
    <main className="invitation-theme min-h-screen overflow-x-hidden bg-[var(--cream)]">
      {page?.elements?.length ? (
        <GuestNameContext.Provider value={guestName}>
          <PublicActionsContext.Provider value={true}>
            <PublicGuestActionsContext.Provider
              value={
                embeddedActions
                  ? {
                      content: guestActions,
                      wishesEnabled: settings.wishesEnabled,
                      rsvpEnabled: settings.rsvpEnabled,
                    }
                  : null
              }
            >
              <InvitationRenderer page={page} />
            </PublicGuestActionsContext.Provider>
          </PublicActionsContext.Provider>
        </GuestNameContext.Provider>
      ) : (
        <div className="grid min-h-[60vh] place-items-center px-6 text-center">
          <div>
            <h1 className="font-display text-4xl">
              {invitation.groom_name && invitation.bride_name
                ? `${invitation.groom_name} & ${invitation.bride_name}`
                : invitation.title}
            </h1>
            <p className="mt-2 text-foreground/60">Undangan ini masih dalam penyusunan.</p>
          </div>
        </div>
      )}

      {!embeddedActions && guestActions}

      {!page?.elements.some((element) => element.type === "template-pinvite-lumen") && (
        <footer className="py-10 text-center text-[10px] uppercase tracking-[0.3em] text-foreground/40">
          Made with ♥ on{" "}
          <Link to="/" className="underline">
            Usai Menanti
          </Link>
        </footer>
      )}
    </main>
  );
}
