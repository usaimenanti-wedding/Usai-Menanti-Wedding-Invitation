/** Supabase Auth password validation stays on the backend. Passwords/tokens are never persisted here. */
export async function loginSupabaseAdmin(input, { url, key, adminIds, commerce, fetcher = fetch }) {
  const denied = () => {
    throw Object.assign(Error("Email, kata sandi, atau akses admin tidak sesuai."), {
      status: 401,
    });
  };
  if (
    !url ||
    !key ||
    typeof input.password !== "string" ||
    input.password.length > 128 ||
    typeof input.email !== "string"
  )
    return denied();
  const origin = new URL(url);
  if (origin.protocol !== "https:") return denied();
  const headers = { apikey: key, "Content-Type": "application/json" };
  if (!key.startsWith("sb_secret_")) headers.Authorization = "Bearer " + key;
  const response = await fetcher(origin.origin + "/auth/v1/token?grant_type=password", {
    method: "POST",
    headers,
    body: JSON.stringify({ email: input.email.trim().toLowerCase(), password: input.password }),
    signal: AbortSignal.timeout(15000),
  });
  if (response.status === 429)
    throw Object.assign(Error("Terlalu banyak percobaan login. Coba lagi sebentar."), {
      status: 429,
    });
  if (response.status >= 500)
    throw Object.assign(Error("Layanan autentikasi belum tersedia."), { status: 503 });
  if (!response.ok) return denied();
  const data = await response.json();
  const authUser = data.user;
  if (
    !authUser?.id ||
    !adminIds.has(authUser.id) ||
    authUser.email?.toLowerCase() !== input.email.trim().toLowerCase()
  )
    return denied();
  let mirror = commerce.state.users.find((u) => u.id === authUser.id);
  if (!mirror) {
    mirror = {
      id: authUser.id,
      email: authUser.email.toLowerCase(),
      name: authUser.user_metadata?.full_name || "Admin Usai Menanti",
      authProvider: "supabase",
    };
    commerce.state.users.push(mirror);
  }
  mirror.authProvider = "supabase";
  // Supabase access/refresh tokens are discarded. App session uses its existing HttpOnly cookie.
  return commerce.session(mirror);
}
