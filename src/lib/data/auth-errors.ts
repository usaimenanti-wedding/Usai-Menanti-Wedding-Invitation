/** Distinguish service availability from rejected credentials, without exposing provider internals. */
export function adminLoginError(error: unknown): string {
  const status = (error as { status?: number } | null)?.status;
  if (status === 401) return "Email, kata sandi, atau izin admin server tidak sesuai.";
  if (status === 403) return "Alamat website ini belum diizinkan untuk login. Hubungi pengelola.";
  if (status === 429) return "Terlalu banyak percobaan login. Tunggu sebentar lalu coba lagi.";
  return "Layanan login belum tersedia. Coba lagi sebentar atau hubungi pengelola.";
}
