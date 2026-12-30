> Pembaruan admin server: Supabase Auth dan sinkronisasi workspace kini tersedia. Lihat ADMIN-SERVER.md; catatan lama yang menyebut workspace belum tersinkron hanya berlaku untuk admin demo. Akun demo tetap lokal.

# Arsitektur data Usai Menanti

Fondasi diterapkan langsung di invitation-canvas-main-payment. Tidak ada proyek versi baru, kredensial, atau koneksi Supabase produksi yang dibuat. Mode aktif bawaan: JSON pada server lokal. Integrasi Supabase telah disiapkan sebagai adapter dan migrasi SQL untuk dikonfigurasi sendiri oleh Reza.

## Jalur data

```mermaid
flowchart LR
  A[Admin / Pemilik] --> B[Backend API + sesi server]
  B --> R[Repository adapter]
  R --> J[JSON lokal server]
  R --> S[Supabase: opsi konfigurasi]
  B --> P[Publish: snapshot JSON publik]
  P --> V[Website pengunjung]
  V -->|RSVP / Ucapan| B
  O[Petugas pemilik] -->|Check-in| B
  X[Xendit test] -->|Webhook terverifikasi| B
```

Browser tidak memakai Supabase SDK, service key, ataupun public key. Publik membaca JSON dari endpoint milik aplikasi. Key Supabase hanya dipakai di server. JSON publik bukan dump database.

## Yang sudah berjalan

| Bagian | Jalur |
|---|---|
| Pembelian + akun | API commerce; ledger dan sesi pada JSON server |
| Provision undangan pembelian | Grant pembayaran server → dokumen server; template wajib sesuai grant |
| Editor undangan pembelian | API update dengan ownership, validasi template, dan hak Guestbook; cache lokal editor tetap ada |
| Publikasi | API → perubahan privat + snapshot publik dalam satu commit repository |
| Membaca undangan | Website → API JSON publik; tidak ada identitas pemilik, daftar tamu atau pembayaran |
| RSVP + ucapan undangan server | Website → API → repository server |
| QR + check-in pembelian | API; token acak, pemeriksaan pemilik dan pembayaran, konfirmasi eksplisit, idempoten |
| Tamu, RSVP, ucapan pada dashboard pembelian | Pembacaan/operasi dasar melalui API pemilik |
| Konten landing | API baca JSON publik; publish API hanya admin ID yang diizinkan server |
| Admin role backend | APP_ADMIN_IDS, bukan role yang dikirim browser |

JSON publik memuat identitas acara yang memang ditampilkan: judul, nama mempelai, lokasi, template, konten dan pengaturan publik. Konten desain adalah informasi publik yang diisi pemilik; jangan memasukkan kredensial/data privat ke teks/props desain. Guestbook receipt publik tidak menampilkan identitas operator atau response_id privat.

Saat ubah undangan terbit, snapshot diperbarui. Mengubah slug menghapus snapshot slug sebelumnya. Draft/arsip/hapus mencabut JSON publik. Endpoint memeriksa status aktif sebelum 304, memakai ETag dan `max-age=0, must-revalidate`. **CDN belum dipasang**, dan dokumen sekarang dikirim dari API; cache CDN dengan TTL/invalidasi harus dikonfigurasi saat memilih hosting.

## Memilih penyimpanan

Salin `.env.commerce.example` ke `.env.commerce` di folder yang sama bila diperlukan. Jangan masukkan file berisi secret ke Git, ZIP, browser, atau chat.

Mode lokal, tidak membutuhkan Supabase:

```dotenv
DATA_REPOSITORY=json
COMMERCE_ORIGIN=http://127.0.0.1:5178
```

Dua file server terpisah:
- `.commerce/data.json`: akun, hash kata sandi, sesi, tagihan dan grant pembelian.
- `.commerce/application.json`: undangan, tamu, RSVP, ucapan, tiket dan snapshot publik.

File tidak disimpan di direktori public dan tidak dibundel ke frontend. Hak baca file dibatasi saat pembuatan. Repository JSON mendukung satu proses API; jangan menjalankan beberapa instance yang menulis file yang sama.

Mode adapter Supabase (baru aktif setelah diisi sendiri):

```dotenv
DATA_REPOSITORY=supabase
SUPABASE_URL=https://PROJECT.supabase.co
SUPABASE_SECRET_KEY=ISI_SECRET_KEY_SERVER_SENDIRI
APP_ADMIN_IDS=UUID_AKUN_ADMIN_SERVER
```

Legacy `SUPABASE_SERVICE_ROLE_KEY` tersedia sebagai alternatif secret key. Pilih salah satu; jangan isi public/anon/publishable key ke variabel secret. **Tidak memerlukan public key di frontend untuk arsitektur ini.** Key baru sb_secret dikirim server melalui header apikey; service_role JWT lama juga memakai Authorization server. Mode Supabase tanpa konfigurasi lengkap gagal dengan jelas, tanpa diam-diam berpindah ke JSON.

1. Cadangkan data dan pilih proyek Supabase yang benar.
2. Periksa dan jalankan sendiri `supabase/migrations/20261024_private_repository.sql`.
3. Isi environment server, restart `npm run commerce`.
4. Jalankan uji staging dengan akun dan pembayaran test. Tidak ada proses yang otomatis mengunggah JSON lokal ke Supabase; adapter yang baru diarahkan ke database dimulai dari state database tersebut. Siapkan migrasi data terpisah jika data lokal ingin dipindahkan.
5. APP_ADMIN_IDS menggunakan ID akun pembelian dari server, bukan email/role dari browser. Masuk ulang setelah mengubah daftar admin.

Migrasi SQL membuat tabel privat `kb_private_state`, RLS aktif tanpa akses anon/authenticated, dan fungsi CAS `kb_commit_state` yang hanya dapat dijalankan service_role. CAS menolak penulisan dengan revision lama. Tidak ada kebijakan yang memberikan browser akses langsung ke tabel privat.

**Adapter Supabase belum diuji pada proyek Supabase sungguhan**: tidak ada key yang dipakai atau migrasi yang dijalankan pada pengerjaan ini. Pengujian adapter memakai fixture HTTP. Migrasi dan izin tetap perlu diverifikasi setelah konfigurasi staging.

## Menjalankan

```sh
npm ci
npm run commerce
```

Terminal lain:

```sh
npm run dev -- --host 127.0.0.1 --port 5178
```

API tetap pada `/api/commerce`, sehingga cookie HttpOnly yang sama bisa digunakan untuk endpoint aplikasi `/api/commerce/app/...`. POST memeriksa origin, sesi dibaca dari cookie server, input dibatasi, dan ada pembatasan jumlah request. Tidak menerima user_id/role/nominal pembayaran dari browser sebagai otoritas.

Reverse proxy development sudah tersedia. Untuk hosting, arahkan `/api/commerce` ke proses Node API melalui reverse proxy HTTPS pada origin yang sama. Build frontend Cloudflare tidak otomatis meng-host layanan Node atau file JSON persisten. Jangan menyimpan secret pada awalan VITE_.

## Endpoint utama

| Metode | Jalur sesudah /api/commerce | Akses |
|---|---|---|
| GET | /app/public/landing | Publik, JSON landing |
| GET | /app/public/invitations/:slug | Publik, snapshot JSON + ETag |
| GET | /app/public/invitations/:slug/guest?token=... | Hanya nama/ID untuk token tamu acak |
| POST | /app/public/invitations/:slug/rsvp | Publik, validasi + submission UUID untuk retry |
| GET/POST | /app/public/invitations/:slug/wishes | Publik, ucapan tidak disembunyikan |
| GET | /app/public/tickets/:token | Receipt untuk pemegang token, data minimum |
| GET | /app/private/invitations | Pemilik/admin server |
| GET | /app/private/invitations/:id | Data dashboard milik akun |
| POST | /app/private/invitations/:id/provision | Harus memiliki grant pembelian |
| POST | /app/private/invitations/:id/update | Pemilik, whitelist field |
| POST | /app/private/invitations/:id/publish | Pemilik, published/draft/archived |
| POST | /app/private/invitations/:id/delete | Pemilik, hapus snapshot + data turunan |
| POST | /app/private/invitations/:id/guests | Pemilik, tambah tamu |
| POST | /app/private/records/:table/:id/update atau delete | Pemilik; hanya guests/rsvps/wishes yang diizinkan |
| GET/POST | /app/private/check-in/:token | Pemilik/admin; POST mengonfirmasi sekali |
| POST | /app/admin/landing | Admin dari APP_ADMIN_IDS |

## Batasan tahap arsitektur ini

- Ini fondasi yang dapat dijalankan, **belum seluruh aplikasi menjadi backend produksi**. Daftar undangan dan editor masih mempunyai cache/proyeksi browser; perubahan dasar pada proyek pembelian disimpan lewat API. Demo lama tetap lokal. Baca publik memprioritaskan API; fallback ke demo browser hanya pada development, bukan build produksi.
- Halaman pengelolaan pengguna admin warisan, analitik kunjungan, sebagian pengaturan yang masih memakai dataClient langsung, dan workspace builder lama belum seluruhnya dipindahkan. Jangan menganggap semua tombol admin/dataClient sekarang mengakses Supabase. Modul manajemen akun/blocking produksi dan upload Storage belum dibuat.
- Ledger pembayaran dan sesi masih JSON server pada kedua mode. Mengganti DATA_REPOSITORY ke supabase memindahkan repository konten aplikasi saja. Supabase Auth belum diaktifkan. Untuk beberapa instance dan pembayaran live, ledger/auth harus memakai persistence transaksional bersama juga.
- Adapter Supabase tahap awal memakai satu dokumen JSONB privat versioned untuk mempertahankan kontrak dan CAS. Ini memudahkan mengganti adapter tanpa mengubah UI; bukan desain tabel final untuk trafik besar. Normalisasi tabel per entitas, indeks, transaksi grant/pembayaran/RSVP, pagination, quota, backup dan observability diperlukan sebelum skala produksi.
- Belum ada CDN aktif, invalidasi CDN, verifikasi email, reset password, anti-bot, rate limit terdistribusi, refund/revokasi otomatis, atau uji sandbox Xendit nyata. Koneksi Supabase saja belum berarti siap menerima pembayaran live.
- Import banyak tamu berjalan per baris di API, belum satu transaksi batch. Konflik CAS disajikan sebagai kegagalan yang perlu dimuat ulang, bukan ditimpa diam-diam.
- Jangan gunakan akun fixture demo bawaan atau mode mock sebagai autentikasi produksi. Role Supabase RLS tidak otomatis menggantikan pengecekan owner di API karena service key memang berhak tinggi.

## Verifikasi

- 32 tes repository warisan, 21 tes commerce, 21 tes arsitektur: 74 lulus.
- Tes arsitektur meliputi: owner/admin guard, publish/draft/rename/hapus, penyaringan JSON, rollback persistensi, CAS conflict, paid Guestbook, receipt minimum, check-in sekali, endpoint privat, serta adapter Supabase tanpa jaringan sungguhan.
- Uji HTTP lokal tanpa cookie: JSON publik/RSVP/QR berhasil; endpoint privat ditolak.
- Uji browser: beli simulasi paket lengkap → daftar → provision server → onboarding → publish dari dashboard → baca undangan → Hadir menghasilkan QR server → QR tampil di dashboard → check-in melalui API berhasil.
- TypeScript dan build produksi lulus. Lint terarah diverifikasi pada modul frontend integrasi baru; bukan klaim seluruh kode warisan bebas peringatan.

## Berkas utama

- server/data/repository.mjs — kontrak repository, JSON dan Supabase adapter.
- server/domain/application.mjs — ownership, hak pembelian, publikasi JSON, RSVP dan check-in.
- server/application-http.mjs — controller endpoint publik/privat/admin.
- src/lib/data/application-api.ts — akses HTTP frontend tanpa key database.
- supabase/migrations/20261024_private_repository.sql — migrasi manual untuk Supabase.

## Pemeriksaan workspace admin demo

Alamat LAN 10.33.35.215:8080 menjalankan folder proyek utama yang sama. Workspace admin demo (/admin/workspace) masih memakai IndexedDB/localStorage per origin dan per browser. Key Supabase tidak memindahkan data tersebut otomatis. Penanda penyimpanan lokal dan tombol ekspor cadangan telah ditambahkan. Untuk mengambil data lama, ekspor dari browser yang masih memuat data itu. Sinkronisasi workspace admin ke server masih memerlukan akun admin server berizin dan migrasi dokumen, bukan login demo bawaan.

Daftar dan detail undangan akun pembelian sekarang dibaca ulang dari API, serta identitas dapat dipulihkan dari sesi server pada browser yang sama setelah tab dimuat ulang. Cache browser diperbarui tanpa menghapus dokumen lama yang belum dimigrasikan. Pemeriksaan regresi repository: 33 tes lulus, TypeScript dan build lulus.

## Pembaruan 25 Oktober 2026: media Cloudflare R2

Upload editor dan dashboard kini memakai `src/lib/data/media.ts` → endpoint media server → presigned PUT langsung R2 → HEAD verifikasi. Musik/video/gambar baru tidak disimpan di Supabase Storage atau sebagai base64 oleh kontrol Upload. Supabase tetap menyimpan metadata `data.media` dan URL pada konten. Konfigurasi, batas, media lama dan pekerjaan produksi: lihat [STORAGE-R2.md](STORAGE-R2.md). Catatan lama yang menyebut upload belum tersedia digantikan oleh implementasi ini; koneksi R2 nyata masih menunggu konfigurasi pemilik.
