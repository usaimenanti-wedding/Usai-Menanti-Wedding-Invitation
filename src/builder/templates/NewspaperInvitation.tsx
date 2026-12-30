import { useContext, useEffect, useMemo, useRef, useState } from "react";
import { GuestNameContext } from "@/components/public/GuestName";
import { usePreviewView, usePublicActions } from "@/components/public/PreviewView";
import { resolveGuestName } from "@/lib/kb/guestCover";
import newspaperHtml from "./html/warta-dua-hati.html?raw";
import newspaperDefaults from "./html/warta-dua-hati.json";
import clippingPhoto from "./html/warta-clipping.json";
import newspaperV16Html from "./html/surat-kabar-v16.html?raw";
import newspaperV16Defaults from "./html/surat-kabar-v16.json";
export const defaultNewspaperV16Props = newspaperV16Defaults;
export const defaultNewspaperProps = newspaperDefaults;
type ImportedInvitationData = Partial<typeof newspaperDefaults>;

export function NewspaperInvitation({
  editing = false,
  variant = "classic",
  data,
}: {
  editing?: boolean;
  variant?: "classic" | "v16";
  data?: ImportedInvitationData;
}) {
  const frame = useRef<HTMLIFrameElement>(null);
  const [queryGuest, setQueryGuest] = useState("");
  const [customClippingPhoto, setCustomClippingPhoto] = useState("");
  const guest = useContext(GuestNameContext);
  const view = usePreviewView();
  const publicActions = usePublicActions() && !editing;
  const defaults = variant === "v16" ? newspaperV16Defaults : newspaperDefaults;

  useEffect(() => {
    let active = true;
    setCustomClippingPhoto("");
    const url = data?.heroPhoto;
    if (!url) return;
    if (url.startsWith("data:image/")) { setCustomClippingPhoto(url); return; }
    const abort = new AbortController();
    fetch(url, { signal: abort.signal }).then(response => {
      if (!response.ok) throw new Error("Photo unavailable");
      return response.blob();
    }).then(blob => {
      if (!blob.type.startsWith("image/")) return;
      const reader = new FileReader();
      reader.onload = () => { if (active) setCustomClippingPhoto(String(reader.result)); };
      reader.readAsDataURL(blob);
    }).catch(() => { /* The clipping remains usable without a photo if CORS blocks it. */ });
    return () => { active = false; abort.abort(); };
  }, [data?.heroPhoto]);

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
      clippingPhoto: data?.heroPhoto ? customClippingPhoto : clippingPhoto,
      guestName: resolveGuestName(guest ?? (queryGuest || "Tamu Undangan")),
      publicActions,
      open: view === "content" || (editing && !view),
    }).replace(/</g, "\\u003c");
    const source = variant === "v16" ? newspaperV16Html : newspaperHtml;
    return source.replace("<script>", "<script>window.KB_INVITATION=" + serialized + ";\n");
  }, [defaults, data, editing, guest, queryGuest, publicActions, view, customClippingPhoto, variant]);

  return (
    <iframe
      ref={frame}
      title={variant === "v16" ? "Undangan Surat Kabar V16" : "Undangan Warta Dua Hati"}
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
