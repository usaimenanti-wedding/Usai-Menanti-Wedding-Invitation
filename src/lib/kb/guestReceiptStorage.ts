/** Durable across browser restarts; all storage access is optional (private browsing, quota). */
export function readGuestReceipt(key: string): string | null {
  try { const value = localStorage.getItem(key); if (value) return value; } catch { /* unavailable */ }
  try {
    const value = sessionStorage.getItem(key);
    if (value) { try { localStorage.setItem(key, value); } catch { /* session fallback */ } }
    return value;
  } catch { return null; }
}
export function saveGuestReceipt(key: string, value: string) {
  try { localStorage.setItem(key, value); } catch { /* session fallback */ }
  try { sessionStorage.setItem(key, value); } catch { /* the server still holds the response */ }
}
export function guestReceiptKey(invitationId: string, guestToken?: string, guestId?: string | null) {
  return `kb_guest_response_${invitationId}_${guestToken || guestId || "anonymous"}`;
}
