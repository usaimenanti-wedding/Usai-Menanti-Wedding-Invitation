import { templateMetadata } from "@/lib/kb/catalogMetadata";
import type { ElementNode } from "@/builder/types";
import { useEffect, useState } from "react";
import { createFileRoute, notFound } from "@tanstack/react-router";
import { buildTemplateElements, getCatalogItem } from "@/lib/kb/catalog";
import { InvitationRenderer } from "@/components/public/InvitationRenderer";
import {
  PreviewViewContext,
  PreviewViewChangeContext,
  type PreviewView,
} from "@/components/public/PreviewView";
export const Route = createFileRoute("/template-preview/$slug")({
  loader: ({ params }) => {
    const item = getCatalogItem(params.slug);
    if (!item) throw notFound();
    return {
      id: "catalog-" + item.slug,
      slug: item.slug,
      title: item.name,
      description: item.description,
      category: item.category,
      templateId: item.slug,
      elements: still(buildTemplateElements(item.slug)),
      published: false,
      updatedAt: 0,
    };
  },
  head: ({ loaderData }) => ({
    meta: loaderData ? templateMetadata({ name: loaderData.title, description: loaderData.description, category: loaderData.category }, true) : [{ title: "Pratinjau template — Usai Menanti" }, { name: "robots", content: "noindex" }],
  }),
  component: TemplatePreview,
});
function still(nodes: ElementNode[]): ElementNode[] {
  return nodes.map((node) => ({
    ...node,
    advanced: { ...node.advanced, animation: "none" },
    children: node.children ? still(node.children) : undefined,
  }));
}
function TemplatePreview() {
  useEffect(() => {
    const html = document.documentElement;
    const previous = html.style.overscrollBehavior;
    html.style.overscrollBehavior = "none";
    return () => {
      html.style.overscrollBehavior = previous;
    };
  }, []);
  const page = Route.useLoaderData();
  const [view, setView] = useState<PreviewView>("cover");
  return (
    <main aria-label={`Pratinjau asli ${page.title}`}>
      <PreviewViewContext.Provider value={view}>
        <PreviewViewChangeContext.Provider value={setView}>
          <InvitationRenderer page={page} />
        </PreviewViewChangeContext.Provider>
      </PreviewViewContext.Provider>
    </main>
  );
}
