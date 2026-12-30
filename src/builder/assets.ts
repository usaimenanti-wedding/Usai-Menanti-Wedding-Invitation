import { commerce } from "@/lib/commerce/client";
import { uploadMedia } from "@/lib/data/media";
import { create } from "zustand";
import { get as idbGet, set as idbSet, del as idbDel, keys as idbKeys } from "idb-keyval";

export type AssetKind = "image" | "video" | "audio";

export interface AssetMeta {
  id: string;
  name: string;
  kind: AssetKind;
  mime: string;
  size: number;
  dataUrl: string; // Legacy field name; new assets contain an R2 HTTPS URL only.
  createdAt: number;
}

const INDEX_KEY = "__kb_asset_index__";

async function loadAll(): Promise<AssetMeta[]> {
  const ks = await idbKeys();
  const ids = ks.filter((k) => typeof k === "string" && k !== INDEX_KEY) as string[];
  const items: AssetMeta[] = [];
  for (const id of ids) {
    const v = await idbGet(id);
    if (v && (v as AssetMeta).id) items.push(v as AssetMeta);
  }
  return items.sort((a, b) => b.createdAt - a.createdAt);
}

function kindOf(mime: string): AssetKind | null {
  if (mime.startsWith("image/")) return "image";
  if (mime.startsWith("video/")) return "video";
  if (mime.startsWith("audio/")) return "audio";
  return null;
}

interface AssetState {
  assets: AssetMeta[];
  loading: boolean;
  hydrate: () => Promise<void>;
  upload: (file: File) => Promise<AssetMeta | null>;
  remove: (id: string) => Promise<void>;
}

export const useAssets = create<AssetState>((set, get) => ({
  assets: [],
  loading: false,
  hydrate: async () => {
    if (typeof window === "undefined") return;
    set({ loading: true });
    try {
      const all = await loadAll();
      const remote = await commerce<
        { id: string; name: string; type: string; size: number; url: string; createdAt: string }[]
      >("/app/media").catch(() => []);
      const converted = remote.map((m) => ({
        id: m.id,
        name: m.name,
        kind: kindOf(m.type)!,
        mime: m.type,
        size: m.size,
        dataUrl: m.url,
        createdAt: Date.parse(m.createdAt),
      }));
      set({ assets: [...converted, ...all.filter((m) => !converted.some((r) => r.id === m.id))] });
    } finally {
      set({ loading: false });
    }
  },
  upload: async (file) => {
    const kind = kindOf(file.type);
    if (!kind) return null;
    const remote = await uploadMedia(file);
    const meta: AssetMeta = {
      id: remote.id,
      name: file.name,
      kind,
      mime: file.type,
      size: file.size,
      dataUrl: remote.url,
      createdAt: Date.now(),
    };
    await idbSet(meta.id, meta);
    set({ assets: [meta, ...get().assets] });
    return meta;
  },
  remove: async (id) => {
    await idbDel(id);
    set({ assets: get().assets.filter((a) => a.id !== id) });
  },
}));
