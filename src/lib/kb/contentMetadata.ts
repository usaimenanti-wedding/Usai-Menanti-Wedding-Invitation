import { isPinviteTemplate } from "@/builder/types";
import type { PageDoc, ElementNode } from "@/builder/types";
import type { Invitation } from "./types";
/** Keep event metadata and template values in step when onboarding/settings change. */
export function syncContentMetadata(
  content: Invitation["content"],
  patch: Partial<Invitation>,
): Invitation["content"] {
  if (!content || typeof content !== "object" || Array.isArray(content)) return content;
  const page = structuredClone(content) as unknown as PageDoc;
  if (!Array.isArray(page.elements)) return content;
  const visit = (nodes: ElementNode[]): ElementNode[] =>
    nodes.map((el) => {
      const p = { ...el.props };
      if (isPinviteTemplate(el.type)) {
        const d = { ...p.data };
        if (patch.groom_name !== undefined) {
          d.groom = patch.groom_name ?? "";
          d.groomFull = patch.groom_name ?? "";
        }
        if (patch.bride_name !== undefined) {
          d.bride = patch.bride_name ?? "";
          d.brideFull = patch.bride_name ?? "";
        }
        if (patch.venue !== undefined) {
          d.akad = { ...d.akad, venue: patch.venue ?? "" };
          d.resepsi = { ...d.resepsi, venue: patch.venue ?? "" };
        }
        if (patch.wedding_date) {
          d.targetDate = patch.wedding_date;
          d.dateLong = new Date(patch.wedding_date).toLocaleDateString("id-ID", {
            dateStyle: "full",
            timeZone: "Asia/Jakarta",
          });
        }
        p.data = d;
      } else {
        if (patch.groom_name !== undefined)
          for (const key of ["groom", "groomName"]) if (key in p) p[key] = patch.groom_name ?? "";
        if (patch.bride_name !== undefined)
          for (const key of ["bride", "brideName"]) if (key in p) p[key] = patch.bride_name ?? "";
        if (patch.venue !== undefined && "venue" in p) p.venue = patch.venue ?? "";
        if (patch.wedding_date && "targetDate" in p) p.targetDate = patch.wedding_date;
      }
      return { ...el, props: p, ...(el.children ? { children: visit(el.children) } : {}) };
    });
  page.elements = visit(page.elements);
  if (patch.title !== undefined) page.title = patch.title;
  if (patch.slug !== undefined) page.slug = patch.slug;
  if (patch.status !== undefined) page.published = patch.status === "published";
  return page as unknown as Invitation["content"];
}

/** Customer editor changes also refresh dashboard labels and public share metadata. */
export function metadataFromContent(content: Invitation["content"]): Partial<Invitation> {
  if (!content || typeof content!=="object" || Array.isArray(content)) return {};
  const page=content as unknown as PageDoc;
  const node=page.elements?.find(el=>isPinviteTemplate(el.type));
  const d=node?.props.data;if(!d)return {};
  const patch:Partial<Invitation>={};
  if(typeof d.groom==="string")patch.groom_name=d.groom;
  if(typeof d.bride==="string")patch.bride_name=d.bride;
  if(typeof d.coverImage==="string")patch.cover_image=d.coverImage;
  if(typeof d.targetDate==="string")patch.wedding_date=d.targetDate;
  if(typeof d.akad?.venue==="string")patch.venue=d.akad.venue;
  return patch;
}
