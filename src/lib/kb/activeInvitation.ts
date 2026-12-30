const ACTIVE_KEY = "kb_active_invitation";
let remembered: string | null = null;
export function readActiveInvitation() {
  try {
    return window.localStorage.getItem(ACTIVE_KEY) ?? remembered;
  } catch {
    return remembered;
  }
}
export function selectActiveInvitation(id: string) {
  remembered = id;
  try {
    window.localStorage.setItem(ACTIVE_KEY, id);
  } catch {
    /* active selection remains available in this tab */
  }
}
