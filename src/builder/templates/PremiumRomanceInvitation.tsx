import { useContext, useEffect, useMemo, useRef, useState } from "react";
import { GuestNameContext } from "@/components/public/GuestName";
import { usePreviewView, usePublicActions } from "@/components/public/PreviewView";
import { resolveGuestName } from "@/lib/kb/guestCover";
import premiumRomanceHtml from "./html/premium-romance.html?raw";
import premiumRomanceDefaults from "./html/premium-romance.json";
export const defaultPremiumRomanceProps = premiumRomanceDefaults;
type PremiumRomanceInvitationData = Partial<typeof premiumRomanceDefaults>;

export function PremiumRomanceInvitation({
  editing = false,
  data,
}: {
  editing?: boolean;
  data?: PremiumRomanceInvitationData;
}) {
  const frame = useRef<HTMLIFrameElement>(null);
  const [queryGuest, setQueryGuest] = useState("");
  const [pageUrl, setPageUrl] = useState("");
  const guest = useContext(GuestNameContext);
  const view = usePreviewView();
  const publicActions = usePublicActions() && !editing;
  const defaults = premiumRomanceDefaults;

  useEffect(() => {
    setQueryGuest(new URLSearchParams(window.location.search).get("to") ?? "");
    setPageUrl(window.location.href);
  }, []);

  useEffect(() => {
    const onMessage = async (event: MessageEvent) => {
      if (event.source !== frame.current?.contentWindow) return;
      const message = event.data;
      if (message?.type === "kb-html-rsvp" && publicActions) {
        document.getElementById("guest-actions")?.scrollIntoView({ block: "start" });
      }
      if (
        message?.type === "kb-html-copy" &&
        typeof message.requestId === "string" &&
        typeof message.value === "string" &&
        message.value.length <= 4096
      ) {
        let ok = false;
        try {
          await navigator.clipboard.writeText(message.value);
          ok = true;
        } catch {
          // The template retains selectable text when clipboard access is unavailable.
        }
        frame.current?.contentWindow?.postMessage(
          { type: "kb-html-copy-result", requestId: message.requestId, ok },
          "*",
        );
      }
    };
    window.addEventListener("message", onMessage);
    return () => window.removeEventListener("message", onMessage);
  }, [publicActions]);

  const documentHtml = useMemo(() => {
    const content = {
      ...defaults,
      ...data,
      akad: { ...defaults.akad, ...data?.akad },
      resepsi: { ...defaults.resepsi, ...data?.resepsi },

    };
    if (editing) content.musicSrc = "";
    const serialized = JSON.stringify({
      data: content,
      guestName: resolveGuestName(guest ?? (queryGuest || "Tamu Undangan")),
      publicActions,
      pageUrl,
      open: view === "content" || (editing && !view),
    }).replace(/</g, "\\u003c");
    const source = premiumRomanceHtml;
    return source.replace("<script>", "<script>window.KB_INVITATION=" + serialized + ";\n");
  }, [defaults, data, editing, guest, queryGuest, publicActions, view, pageUrl]);

  return (
    <iframe
      ref={frame}
      title="Undangan Premium Romance"
      sandbox="allow-scripts allow-popups allow-popups-to-escape-sandbox allow-downloads"
      allow="autoplay"
      srcDoc={documentHtml}
      style={{
        display: "block",
        width: "100%",
        height: editing ? "100%" : "100dvh",
        border: 0,
      }}
    />
  );
}
