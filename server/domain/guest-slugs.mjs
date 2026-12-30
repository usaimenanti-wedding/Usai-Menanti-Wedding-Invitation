/** Stable public aliases; opaque tokens remain valid for previously shared links. */
export function assignGuestSlugs(guests) {
  const used = new Map();
  for (const g of guests) {
    if (!used.has(g.invitation_id)) used.set(g.invitation_id, new Set());
    if (g.slug) used.get(g.invitation_id).add(g.slug);
    for (const alias of g.slug_aliases || []) used.get(g.invitation_id).add(alias);
    used.get(g.invitation_id).add(g.token);
  }
  for (const g of guests) {
    if (g.slug) continue;
    const base =
      String(g.name || "tamu")
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "")
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-|-$/g, "")
        .slice(0, 60)
        .replace(/-$/, "") || "tamu";
    const taken = used.get(g.invitation_id);
    let alias = base,
      suffix = 2;
    while (taken.has(alias)) alias = `${base}-${suffix++}`;
    g.slug = alias;
    taken.add(alias);
  }
}
export function findGuest(guests, invitationId, key) {
  return guests.find(
    (g) =>
      g.invitation_id === invitationId &&
      (g.token === key || g.slug === key || g.slug_aliases?.includes(key)),
  );
}
export function setGuestSlug(guests, guest, input) {
  const fail = (message) => {
    throw Object.assign(Error(message), { status: 400 });
  };
  if (typeof input !== "string" || input.length > 60) fail("Tautan custom maksimal 60 karakter.");
  const custom = input.trim().toLowerCase();
  if (custom && !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(custom))
    fail("Gunakan huruf, angka, dan tanda hubung untuk tautan custom.");
  const base =
    custom ||
    String(guest.name)
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "")
      .slice(0, 60)
      .replace(/-$/, "") ||
    "tamu";
  const taken = (key) =>
    guests.some(
      (g) =>
        g.id !== guest.id &&
        g.invitation_id === guest.invitation_id &&
        (g.slug === key || g.token === key || g.slug_aliases?.includes(key)),
    );
  let next = base,
    suffix = 2;
  if (custom && taken(next)) fail("Tautan ini sudah dipakai tamu lain. Pilih tautan berbeda.");
  while (taken(next)) next = `${base}-${suffix++}`;
  if (guest.slug && guest.slug !== next)
    guest.slug_aliases = [...new Set([...(guest.slug_aliases || []), guest.slug])];
  guest.slug = next;
}
