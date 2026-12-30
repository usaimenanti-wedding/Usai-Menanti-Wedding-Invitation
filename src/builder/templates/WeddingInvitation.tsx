import { displayTemplateBrand } from "@/lib/kb/catalogMetadata";
import { templatePaletteCss } from "@/lib/kb/templatePersonalization";
import { useContext, useEffect, useMemo, useRef, useState } from "react";
import { GuestNameContext } from "@/components/public/GuestName";
import { usePreviewView, usePublicActions } from "@/components/public/PreviewView";
import { resolveGuestName } from "@/lib/kb/guestCover";
import templateHtml from "./html/adrian-clara.html?raw";
import defaults from "./html/adrian-clara.json";

export const defaultAdrianClaraProps = defaults;
export function buildWeddingDocument(config: Record<string, unknown>, palette?: string) {
  const serialized=JSON.stringify({ ...config, brand: displayTemplateBrand(typeof config.brand === "string" ? config.brand : undefined) }).replace(/</g,"\\u003c");
  return templateHtml.replace("</head>", `<style>${templatePaletteCss("template-pinvite-adrian-clara", palette, true)}</style></head>`).replace("<script>", "<script>const config=" + serialized + ";\n");
}

export default function WeddingInvitation({
  editing = false,
  data,
}: {
  editing?: boolean;
  data?: Partial<typeof defaults> & { palette?: string };
}) {
  const frame = useRef<HTMLIFrameElement>(null);
  const [location, setLocation] = useState({ url: "", guest: "" });
  const guest = useContext(GuestNameContext);
  const view = usePreviewView();
  const publicActions = usePublicActions() && !editing;

  useEffect(() => {
    setLocation({
      url: window.location.href,
      guest: new URLSearchParams(window.location.search).get("to") ?? "",
    });
  }, []);

  useEffect(() => {
    const onMessage = async (event: MessageEvent) => {
      if (event.source !== frame.current?.contentWindow) return;
      if (event.data === "kb-adrian-clara-rsvp" && publicActions) {
        document.getElementById("guest-actions")?.scrollIntoView({ block: "start" });
      }
      if (event.data?.type !== "kb-adrian-share" || typeof event.data.requestId !== "string") {
        return;
      }
      let ok = false;
      const title = (data?.groom ?? defaults.groom) + " & " + (data?.bride ?? defaults.bride);
      try {
        if (navigator.share) {
          await navigator.share({ title, url: window.location.href });
        } else {
          await navigator.clipboard.writeText(window.location.href);
        }
        ok = true;
      } catch {
        // A copy fallback also supports browsers that restrict share from an iframe message.
        try {
          await navigator.clipboard.writeText(window.location.href);
          ok = true;
        } catch {
          // The template displays a manual copy instruction.
        }
      }
      frame.current?.contentWindow?.postMessage(
        { type: "kb-adrian-result", requestId: event.data.requestId, ok },
        "*",
      );
    };
    window.addEventListener("message", onMessage);
    return () => window.removeEventListener("message", onMessage);
  }, [publicActions, data?.groom, data?.bride]);

  const doc = useMemo(() => {
    const content = {
      ...defaults,
      ...data,
      akad: { ...defaults.akad, ...data?.akad },
      resepsi: { ...defaults.resepsi, ...data?.resepsi },
      musicSrc: editing ? "" : (data?.musicSrc ?? defaults.musicSrc),
    };
    const config = {
      url: location.url,
      data: content,
      couple: content.groom + " & " + content.bride,
      guest: resolveGuestName(guest ?? location.guest),
      open: view === "content" || (editing && !view),
      publicActions,
    };
    return buildWeddingDocument(config, data?.palette);
  }, [data, editing, guest, location, publicActions, view]);

  return (
    <iframe
      ref={frame}
      title="Undangan Adrian dan Clara"
      sandbox="allow-scripts allow-popups allow-popups-to-escape-sandbox allow-downloads"
      allow="autoplay"
      srcDoc={location.url ? doc : undefined}
      style={{ display: "block", width: "100%", height: editing ? "100%" : "100dvh", border: 0 }}
    />
  );
}
