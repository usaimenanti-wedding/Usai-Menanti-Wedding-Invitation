// Shared wishes/RSVP store, persisted per invitation slug in localStorage.
export interface Wish {
  name: string;
  message: string;
  attendance?: string;
  guests?: number;
  ts: number;
}

const EVENT = "kb:wishes-changed";

export function wishesKey(slug?: string): string {
  let s = slug;
  if (!s && typeof window !== "undefined") {
    const m = window.location.pathname.match(/^\/u\/([^/]+)/);
    s = m?.[1] || "editor";
  }
  return `kb-wishes:${s || "editor"}`;
}

export function loadWishes(slug?: string): Wish[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(wishesKey(slug));
    const arr = raw ? JSON.parse(raw) : [];
    return Array.isArray(arr) ? arr : [];
  } catch {
    return [];
  }
}

export function addWish(wish: Omit<Wish, "ts">, slug?: string): Wish[] {
  const list = [{ ...wish, ts: Date.now() }, ...loadWishes(slug)];
  try {
    window.localStorage.setItem(wishesKey(slug), JSON.stringify(list.slice(0, 200)));
  } catch { /* ignore */ }
  window.dispatchEvent(new CustomEvent(EVENT));
  return list;
}

export function subscribeWishes(cb: () => void): () => void {
  window.addEventListener(EVENT, cb);
  window.addEventListener("storage", cb);
  return () => {
    window.removeEventListener(EVENT, cb);
    window.removeEventListener("storage", cb);
  };
}

export function relativeTime(ts: number): string {
  const diff = Date.now() - ts;
  const m = Math.floor(diff / 60000);
  if (m < 1) return "Baru saja";
  if (m < 60) return `${m} menit lalu`;
  const h = Math.floor(m / 60);
  if (h < 24) return `${h} jam lalu`;
  const d = Math.floor(h / 24);
  if (d < 30) return `${d} hari lalu`;
  const mo = Math.floor(d / 30);
  return `${mo} bulan lalu`;
}
