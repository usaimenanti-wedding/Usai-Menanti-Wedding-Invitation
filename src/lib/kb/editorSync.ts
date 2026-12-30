import { useEffect, useState } from "react";
import { toast } from "sonner";
import { useBuilder } from "@/builder/store";
import type { PageDoc } from "@/builder/types";
import { demoStore } from "@/lib/data/client";
import * as api from "./api";
import { buildTemplateElements } from "./catalog";
import type { Invitation } from "./types";

function pageFromInvitation(i: Invitation): PageDoc {
  const saved = i.content as unknown as Partial<PageDoc> | null;
  return {
    ...(saved?.elements ? saved : { elements: buildTemplateElements(i.template_slug) }),
    id: i.id,
    slug: i.slug,
    title: i.title,
    templateId: i.template_slug,
    published: i.status === "published",
    updatedAt: Date.now(),
  } as PageDoc;
}
/** Bind one invitation to the existing IndexedDB editor; flush pending edits on exit. */
export function useCloudPage(invitationId: string) {
  const [ready, setReady] = useState(false);
  const [missing, setMissing] = useState(false);
  const [saving, setSaving] = useState(false);
  useEffect(() => {
    let cancelled = false;
    let unsubscribe = () => {};
    let timer: ReturnType<typeof setTimeout> | undefined;
    let pending: PageDoc | undefined;
    let signature = "";
    let localOnly = false;
    setReady(false);
    setMissing(false);
    const flush = async () => {
      if (!pending || localOnly) return;
      const page = pending;
      pending = undefined;
      if (!cancelled) setSaving(true);
      try {
        await api.updateInvitation(invitationId, {
          content: page as unknown as never,
          title: page.title,
        });
        signature = JSON.stringify(page);
      } catch (e) {
        pending = page;
        toast.error(e instanceof Error ? e.message : "Perubahan belum tersimpan.");
      } finally {
        if (!cancelled) setSaving(false);
      }
    };
    (async () => {
      try {
        const i = await api.getInvitation(invitationId);
        await useBuilder.getState().hydrate();
        if (cancelled) return;
        const state = useBuilder.getState();
        if (i) {
          const page = pageFromInvitation(i);
          useBuilder.setState({
            pages: [page, ...state.pages.filter((p) => p.id !== invitationId)],
            currentId: invitationId,
            history: [],
            future: [],
          });
          signature = JSON.stringify(page);
        } else if (
          demoStore.identity()?.role === "admin" &&
          state.pages.some((p) => p.id === invitationId)
        ) {
          localOnly = true;
          useBuilder.setState({ currentId: invitationId, history: [], future: [] });
        } else {
          setMissing(true);
          setReady(true);
          return;
        }
        unsubscribe = useBuilder.subscribe((s) => {
          const page = s.pages.find((p) => p.id === invitationId);
          if (!page || JSON.stringify(page) === signature || localOnly) return;
          pending = structuredClone(page);
          if (timer) clearTimeout(timer);
          timer = setTimeout(flush, 500);
        });
        setReady(true);
      } catch (e) {
        if (!cancelled) {
          setMissing(true);
          setReady(true);
          toast.error(e instanceof Error ? e.message : "Gagal memuat editor.");
        }
      }
    })();
    return () => {
      cancelled = true;
      unsubscribe();
      if (timer) clearTimeout(timer);
      void flush();
    };
  }, [invitationId]);
  return { ready, missing, saving };
}
