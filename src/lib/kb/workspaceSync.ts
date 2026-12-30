import { useSyncExternalStore } from "react";
import { applicationApi } from "@/lib/data/application-api";
import { demoStore } from "@/lib/data/client";
import type { PageDoc } from "@/builder/types";
import { toast } from "sonner";
let status = "Belum terhubung";
const listeners = new Set<() => void>();
const revisions = new Map<string, number>(),
  signatures = new Map<string, string>();
let queue = Promise.resolve(),
  connected = false,
  loading: Promise<PageDoc[]> | null = null;
const admin = () => {
  const actor = demoStore.identity();
  return actor?.role === "admin" && !actor.id.startsWith("demo-");
};
const notify = (s: string) => {
  status = s;
  listeners.forEach((fn) => fn());
};
export function useWorkspaceSyncStatus() {
  return useSyncExternalStore(
    (cb) => {
      listeners.add(cb);
      return () => {
        listeners.delete(cb);
      };
    },
    () => status,
    () => status,
  );
}
export async function loadServerWorkspace(): Promise<PageDoc[] | null> {
  if (!admin()) return null;
  if (loading) return loading;
  loading = (async () => {
    try {
      await queue;
      const rows = await applicationApi.workspace();
      revisions.clear();
      signatures.clear();
      for (const row of rows) {
        revisions.set(row.page.id, row.revision);
        signatures.set(row.page.id, JSON.stringify(row.page));
      }
      connected = true;
      notify("Terhubung ke server");
      return rows.map((r) => r.page);
    } catch (e) {
      connected = false;
      notify("Gagal terhubung ke server");
      throw e;
    } finally {
      loading = null;
    }
  })();
  return loading;
}
export function registerWorkspacePage(id: string) {
  if (admin() && connected) revisions.set(id, 0);
}
export function isServerWorkspacePage(id: string) {
  return revisions.has(id);
}
export function pushWorkspace(pages: PageDoc[]): Promise<void> {
  if (!admin() || !connected) return Promise.resolve();
  const snapshot = structuredClone(pages);
  const job = queue.then(async () => {
    notify("Menyimpan ke server…");
    try {
      for (const page of snapshot) {
        if (!revisions.has(page.id) || signatures.get(page.id) === JSON.stringify(page)) continue;
        const row = await applicationApi.saveWorkspace(page, revisions.get(page.id) || null);
        revisions.set(page.id, row.revision);
        signatures.set(page.id, JSON.stringify(page));
      }
      for (const [id, rev] of [...revisions])
        if (!snapshot.some((p) => p.id === id) && rev > 0) {
          await applicationApi.deleteWorkspace(id, rev);
          revisions.delete(id);
          signatures.delete(id);
        }
      notify("Tersimpan di server");
    } catch (e) {
      notify("Belum tersimpan di server");
      toast.error(e instanceof Error ? e.message : "Sinkronisasi gagal.");
      throw e;
    }
  });
  queue = job.catch(() => {});
  return job;
}
export async function importWorkspace(pages: PageDoc[]) {
  if (!admin() || !connected) throw new Error("Masuk dengan admin server terlebih dahulu.");
  for (const page of pages) if (!revisions.has(page.id)) registerWorkspacePage(page.id);
  await pushWorkspace(pages);
}
