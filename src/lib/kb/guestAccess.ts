/** Carry the existing personal token in a fragment, outside the readable path.
 * Fragments are not included in HTTP requests or Referer headers. */
export function guestAccessFragment(token?: string) {
  if (!token || !/^[a-f0-9]{8}-(?:[a-f0-9]{4}-){3}[a-f0-9]{12}$/i.test(token)) return "";
  const bytes = token.replaceAll("-", "").match(/../g)!;
  const encoded = btoa(bytes.map((byte) => String.fromCharCode(parseInt(byte, 16))).join(""))
    .replaceAll("+", "-")
    .replaceAll("/", "_")
    .replace(/=+$/, "");
  return `#k=${encoded}`;
}
export function personalGuestKey(pathKey?: string, search = "", hash = "") {
  const encoded = new URLSearchParams(hash.replace(/^#/, "")).get("k");
  if (encoded && /^[a-zA-Z0-9_-]{22}$/.test(encoded)) {
    try {
      const bytes = atob(encoded.replaceAll("-", "+").replaceAll("_", "/") + "==");
      if (bytes.length === 16) {
        const hex = Array.from(bytes, (byte) =>
          byte.charCodeAt(0).toString(16).padStart(2, "0"),
        ).join("");
        return `${hex.slice(0, 8)}-${hex.slice(8, 12)}-${hex.slice(12, 16)}-${hex.slice(16, 20)}-${hex.slice(20)}`;
      }
    } catch {
      /* invalid fragment falls back to the readable address */
    }
  }
  return pathKey || new URLSearchParams(search).get("to") || undefined;
}
