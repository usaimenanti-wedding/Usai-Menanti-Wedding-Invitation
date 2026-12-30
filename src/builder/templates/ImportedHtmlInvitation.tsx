import { displayTemplateBrand } from "@/lib/kb/catalogMetadata";
import { templatePaletteCss } from "@/lib/kb/templatePersonalization";
import { useContext, useEffect, useMemo, useRef, useState } from "react";
import { GuestNameContext } from "@/components/public/GuestName";
import { usePreviewView, usePublicActions } from "@/components/public/PreviewView";
import { resolveGuestName } from "@/lib/kb/guestCover";
import jogloHtml from "./html/joglo.html?raw";
import putihHtml from "./html/diani-putih.html?raw";
import jogloDefaults from "./html/joglo.json";
import putihDefaults from "./html/diani-putih.json";

export const defaultJogloProps = jogloDefaults;
export const defaultDianiPutihProps = putihDefaults;
type ImportedInvitationData = Partial<typeof jogloDefaults> & { palette?: string };

export function ImportedHtmlInvitation({
  variant,
  editing = false,
  data,
}: {
  variant: "joglo" | "diani-putih";
  editing?: boolean;
  data?: ImportedInvitationData;
}) {
  const frame = useRef<HTMLIFrameElement>(null);
  const [queryGuest, setQueryGuest] = useState("");
  const guest = useContext(GuestNameContext);
  const view = usePreviewView();
  const publicActions = usePublicActions() && !editing;
  const defaults = variant === "joglo" ? jogloDefaults : putihDefaults;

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
      liveStream: { ...defaults.liveStream, ...data?.liveStream },
      t: { ...defaults.t, ...data?.t },
      rsvpEndpoint: "",
    };
    content.brand = displayTemplateBrand(content.brand);
    if (editing) content.musicSrc = "";
    if (data?.monogram === undefined && (data?.bride || data?.groom)) {
      content.monogram = "";
    }
    const serialized = JSON.stringify({
      data: content,
      guestName: resolveGuestName(guest ?? (queryGuest || content.guestName)),
      publicActions,
      open: view === "content" || (editing && !view),
    }).replace(/</g, "\\u003c");
    const source = variant === "joglo" ? jogloHtml : putihHtml;
    return source.replace("</head>", `<style>${templatePaletteCss("template-pinvite-joglo", data?.palette, true)}</style></head>`).replace("<script>", "<script>window.KB_INVITATION=" + serialized + ";\n");
  }, [defaults, data, editing, guest, queryGuest, publicActions, view, variant]);

  return (
    <iframe
      ref={frame}
      title={variant === "joglo" ? "Undangan Joglo" : "Undangan Diani Dimas Minimalis Putih"}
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
