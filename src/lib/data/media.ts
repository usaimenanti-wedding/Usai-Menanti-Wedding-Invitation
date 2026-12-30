import { commerce } from "@/lib/commerce/client";
/** Files travel directly to R2; only metadata crosses the application API. */
export async function uploadMedia(file: File, invitationId?: string) {
  const prepared = await commerce<{ id: string; uploadUrl: string; type: string }>(
    "/app/media/prepare",
    {
      name: file.name,
      type: file.type,
      size: file.size,
      invitationId,
    },
  );
  const result = await fetch(prepared.uploadUrl, {
    method: "PUT",
    headers: { "Content-Type": prepared.type },
    body: file,
  });
  if (!result.ok) throw new Error("Upload ke R2 gagal. Periksa koneksi dan konfigurasi CORS.");
  return commerce<{ id: string; url: string }>("/app/media/complete", { id: prepared.id });
}
