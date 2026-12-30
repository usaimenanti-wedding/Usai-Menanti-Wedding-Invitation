export function stopCameraStream(stream: Pick<MediaStream, "getTracks"> | null) {
  stream?.getTracks().forEach(track => track.stop());
}
export function cameraErrorMessage(error: unknown): string {
  const name = (error as { name?: string })?.name;
  if (name === "NotAllowedError" || name === "PermissionDeniedError") return "Akses kamera belum diizinkan. Izinkan kamera pada pengaturan browser, lalu coba lagi, atau gunakan mode Tempel kode.";
  if (name === "NotFoundError" || name === "DevicesNotFoundError") return "Kamera tidak ditemukan. Sambungkan kamera atau gunakan mode Tempel kode.";
  if (name === "NotReadableError" || name === "TrackStartError") return "Kamera sedang digunakan aplikasi lain atau tidak dapat dibuka. Tutup aplikasi tersebut, lalu coba lagi.";
  if (name === "InsecureContext") return "Kamera memerlukan koneksi HTTPS. Buka alamat website yang aman atau gunakan mode Tempel kode.";
  if (name === "UnsupportedCamera") return "Browser ini belum mendukung kamera. Gunakan browser terbaru atau mode Tempel kode.";
  return "Kamera belum dapat memindai. Coba buka kembali kamera atau gunakan mode Tempel kode.";
}
