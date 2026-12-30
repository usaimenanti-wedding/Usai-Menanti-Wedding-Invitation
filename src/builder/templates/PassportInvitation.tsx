import { useContext, useEffect, useMemo, useRef, useState } from "react";
import { GuestNameContext } from "@/components/public/GuestName";
import { usePreviewView, usePublicActions } from "@/components/public/PreviewView";
import { resolveGuestName } from "@/lib/kb/guestCover";
import passportHtml from "./html/paspor-dua-hati.html?raw";
import passportDefaults from "./html/paspor-dua-hati.json";
export const defaultPassportProps = passportDefaults;
type PassportInvitationData = Partial<typeof passportDefaults>;

export function PassportInvitation({
  editing = false,
  data,
}: {
  editing?: boolean;
  data?: PassportInvitationData;
}) {
  const frame = useRef<HTMLIFrameElement>(null);
  const [queryGuest, setQueryGuest] = useState("");
  const guest = useContext(GuestNameContext);
  const view = usePreviewView();
  const publicActions = usePublicActions() && !editing;
  const defaults = passportDefaults;

  useEffect(() => {
    setQueryGuest(new URLSearchParams(window.location.search).get("to") ?? "");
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
      open: view === "content" || (editing && !view),
    }).replace(/</g, "\\u003c");
    const source = passportHtml;
    return source.replace("<script>", "<script>window.KB_INVITATION=" + serialized + ";\n");
  }, [defaults, data, editing, guest, queryGuest, publicActions, view]);

  return (
    <iframe
      ref={frame}
      title="Undangan Paspor Dua Hati"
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
