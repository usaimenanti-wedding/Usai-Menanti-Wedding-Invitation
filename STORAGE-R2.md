# Penyimpanan media Cloudflare R2

Alur: browser pemilik → API (cookie login, hak pembelian/admin, tipe/ukuran/kuota) → URL PUT bertanda tangan 120 detik → browser upload langsung ke R2 → API memeriksa HEAD → URL HTTPS disimpan di konten undangan. Pengunjung memutar musik/video dan melihat gambar dari domain media R2. Supabase hanya menyimpan metadata media dan dokumen undangan; tidak ada file biner/base64 baru dari upload.

## Konfigurasi oleh pemilik

1. Buat bucket R2 khusus media undangan publik. Jangan campur dokumen pribadi, identitas, pembayaran, atau backup.
2. Buat token S3 Object Read & Write dibatasi ke bucket tersebut. Isi R2_ACCOUNT_ID, R2_ACCESS_KEY_ID, R2_SECRET_ACCESS_KEY, R2_BUCKET, R2_PUBLIC_BASE_URL di `.env.commerce` backend. Jangan gunakan awalan VITE_, jangan kirim key ke browser atau commit Git.
3. Hubungkan custom domain seperti `media.domain-anda.com` ke bucket; isi URL HTTPS itu sebagai R2_PUBLIC_BASE_URL. URL PUT menggunakan endpoint S3 R2, URL pemutaran memakai custom domain.
4. Terapkan CORS bucket, ganti origin contoh dengan alamat situs sebenarnya:

```json
[{"AllowedOrigins":["http://10.33.35.215:8080","https://domain-anda.com"],"AllowedMethods":["PUT","GET","HEAD"],"AllowedHeaders":["Content-Type"],"ExposeHeaders":["ETag","Content-Length","Content-Range","Accept-Ranges"],"MaxAgeSeconds":3600}]
```

5. Restart proses `npm run dev -- --host 0.0.0.0 --port 8080 --strictPort`. Login akun server; akun demo tidak berhak upload. Coba upload, simpan undangan, lalu buka di browser lain dan uji audio/video serta seek.

## Implementasi

- `server/media.mjs`: SDK S3 resmi, random key, validasi, reservasi kuota, HEAD verifikasi. Session dan origin memakai gerbang API yang sudah ada.
- `/api/commerce/app/media/prepare` POST; `/complete` POST; `/media` GET hanya media milik akun login.
- Dashboard pelanggan memeriksa pembelian dan kepemilikan undangan; upload library editor khusus admin server.
- Metadata di `kb_private_state.data.media`; tidak memerlukan tabel/migrasi SQL baru. Mode JSON memakai kontrak data sama.
- Library browser tetap cache metadata untuk kompatibilitas; `dataUrl` pada AssetMeta kini berisi URL R2. Media siap juga dapat dimuat dari server di browser lain.
- Batas gambar 8 MiB, audio 50 MiB, video 100 MiB; kuota akun 1 GiB/200 file termasuk pending. SVG/HTML dan format di luar allowlist ditolak.
- Tombol hapus library hanya menghapus cache lokal, tidak menghapus objek R2 yang mungkin masih dipakai undangan. Reload dapat menampilkan kembali media server.

## Batas yang masih perlu ditangani

- Belum ada kredensial R2 pada pekerjaan ini; pengujian menggunakan adapter palsu, belum uji bucket/CORS/playback nyata.
- Media bucket ini publik bagi siapa pun yang memiliki URL, termasuk media draft. Untuk media privat gunakan bucket lain + Worker otorisasi; jangan menganggap CORS sebagai kontrol akses.
- Metadata MIME dan ukuran diverifikasi, belum pemindaian malware atau pemeriksaan isi/codec. R2 tidak mengubah codec/resolusi video; gunakan MP4/H.264 yang kompatibel browser dan kompres sebelum upload.
- Belum ada multipart/resume atau transcoding. Untuk video besar/streaming adaptif evaluasi Cloudflare Stream terpisah.
- Upload gagal meninggalkan reservasi pending dan mungkin objek yatim; tetap mengurangi kuota. Sebelum produksi perlu job rekonsiliasi/pembersihan pending yang melewati masa signed URL, serta penghapusan media dengan pemeriksaan referensi. Jangan hapus manual objek yang masih digunakan.
- URL PUT dapat dipakai ulang sampai 120 detik; ukuran dan Content-Type ditandatangani. Jangan pasang cache immutable jangka panjang sebelum masa itu berlalu.
- Media base64 lama tidak otomatis diunggah ulang. Unggah file asal kembali lewat kontrol Upload lalu simpan halaman. Backup lokal lama tetap dipertahankan.
- Metadata masih mengikuti repository singleton JSON Supabase saat ini; normalisasi tabel media dan kuota transaksional layak dilakukan bila skala bertambah.

Referensi: https://developers.cloudflare.com/r2/api/s3/presigned-urls/ , https://developers.cloudflare.com/r2/buckets/cors/ , https://developers.cloudflare.com/r2/buckets/public-buckets/

## Validasi perubahan

TypeScript dan build lulus. 88 tes lulus: 34 repository, 22 infrastruktur, 21 pembayaran, 4 admin-auth, dan 7 media. Tes media memakai adapter palsu serta penandatangan SDK sungguhan dengan key uji lokal; tidak mengunggah file ke layanan nyata. Lint terarah pada modul media/backend lulus.

`npm audit` melaporkan 11 kerentanan pada dependensi proyek (1 moderate, 4 high, 6 critical), meliputi TanStack Start dan dependensi turunannya, Vite, zod, launch-editor, shell-quote, source-map-js, fast-uri. Tidak ada temuan pada SDK R2 yang ditambahkan. Upgrade framework dan validasi kompatibilitas masih diperlukan sebelum produksi; tidak dilakukan upgrade besar otomatis dalam perubahan penyimpanan ini.
