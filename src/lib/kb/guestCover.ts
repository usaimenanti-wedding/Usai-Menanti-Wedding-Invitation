import { isPinviteTemplate } from "@/builder/types";
import type { ElementNode, PageDoc } from "@/builder/types";

export const GUEST_GREETING = "YTH. BAPAK/IBU/SAUDARA/I :";
export const GUEST_PLACEHOLDER = "Tamu Undangan";

export function resolveGuestName(name?: string | null): string {
  return name?.trim() || GUEST_PLACEHOLDER;
}

function containsRecipient(nodes: ElementNode[]): boolean {
  return nodes.some((node) => node.type === "guest-name" || containsRecipient(node.children ?? []));
}

/** Backfill the Cover at render time, without changing a saved template layout. */
export function withGuestCover(page: PageDoc): PageDoc {
  const cover = page.sections?.find((section) => section.kind === "cover") ?? page.sections?.[0];
  const belongsToCover = (node: ElementNode) => !cover || (node.sectionId ?? page.sections?.[0]?.id) === cover.id;
  const coverNodes = page.elements.filter(belongsToCover);
  if (containsRecipient(coverNodes) || coverNodes.some((node) => isPinviteTemplate(node.type))) return page;
  const host = coverNodes.find((node) => node.type === "hero-couple" || node.type === "frame");
  const recipient: ElementNode = {
    id: `guest-cover-${page.id}`, type: "guest-name",
    props: { label: GUEST_GREETING, placeholder: GUEST_PLACEHOLDER },
    style: { textAlign: "center", paddingX: 16, paddingY: 12, fontSize: 20 },
    advanced: { animation: "none" }, sectionId: cover?.id,
  };
  if (host?.type === "hero-couple") {
    return { ...page, elements: page.elements.map((node) => node.id === host.id ? { ...node, props: { ...node.props, showRecipient: true } } : node) };
  }
  if (host?.type === "frame") {
    const width = Number(host.props.width) || host.pos?.w || 420;
    const height = Number(host.props.height) || host.pos?.h || 820;
    recipient.pos = { x: 16, y: height * 0.72, w: Math.max(1, width - 32), h: 0, z: 10 };
    recipient.style.color = "var(--primary-foreground)";
    return { ...page, elements: page.elements.map((node) => node.id === host.id ? { ...node, children: [...(node.children ?? []), recipient] } : node) };
  }
  if (page.canvas || coverNodes.some((node) => node.pos)) {
    const y = Math.max(0, ...coverNodes.map((node) => (node.pos?.y ?? 0) + (node.pos?.h || 80)));
    recipient.pos = { x: 0, y, w: page.canvas?.width ?? 420, h: 100, z: 10 };
    return { ...page, canvas: page.canvas ? { ...page.canvas, height: Math.max(page.canvas.height, y + 100) } : undefined, elements: [...page.elements, recipient] };
  }
  return { ...page, elements: [recipient, ...page.elements] };
}
/** Remove only the legacy auto-generated opener beside a self-contained Pinvite template. */
export function withoutGeneratedPinviteOpener(page: PageDoc): PageDoc {
  if (!page.elements.some(el => isPinviteTemplate(el.type))) return page;
  const elements = page.elements.filter(el => !(el.type === "guest-name" && el.id === `guest-cover-${page.id}`) && !(el.type === "button" && el.props?.text === "Buka Undangan" && el.props?.action === "open-invitation" && el.props?.url === "#" && el.props?.newTab === false && el.pos?.h === 52 && el.pos?.z === 10 && el.advanced?.durationMs === 700 && el.advanced?.delay === 300 && el.advanced?.easing === "ease-out"));
  return elements.length === page.elements.length ? page : { ...page, elements };
}
