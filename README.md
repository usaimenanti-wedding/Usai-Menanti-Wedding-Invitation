> SEO brand dan domain utama: **https://usaimenanti.com**. Baca [SEO-CONFIGURATION.md](SEO-CONFIGURATION.md) untuk Search Console, sitemap dan konfigurasi staging.

> Brand website kini **Usai Menanti**. Identitas data, domain, dan email yang sudah dikonfigurasi tetap dipertahankan.

> Target hosting utama: Hostinger Business **Node.js Web App**. Baca [DEPLOYMENT-HOSTINGER.md](./DEPLOYMENT-HOSTINGER.md). Build: `npm run build:hostinger`; start: `npm start`. Ledger transaksi proyek sudah memakai Supabase. [Adapter Workers](./DEPLOYMENT-WORKERS.md) tetap tersedia sebagai alternatif.

> Menjalankan proyek: `npm run dev -- --host 0.0.0.0 --port 8080 --strictPort` kini menyalakan API dan website bersama. Biarkan proses ini berjalan selama menggunakan website.

> Admin server dan workspace Supabase: lihat ADMIN-SERVER.md. Pengecekan SQL read-only tersedia di supabase/admin-account-check.sql.

> Arsitektur data: backend API + snapshot JSON publik + adapter JSON/Supabase telah ditambahkan. Baca ARSITEKTUR-DATA.md untuk konfigurasi sendiri dan batasan tahap ini.

> Folder kerja utama: invitation-canvas-main-payment. Semua pembaruan selanjutnya diterapkan langsung di folder ini. Gambar template memakai cuplikan asli; lihat TEMPLATE-COVERS.md.

> Pembaruan terbaru: checkout sebelum daftar, template terkunci, dan upgrade Guestbook Rp26.000. Mode simulasi dan integrasi Midtrans Sandbox; baca PAYMENT-MIDTRANS.md untuk konfigurasi. Adapter Xendit test lama tetap tersedia untuk pesanan lama.

> Pembaruan terbaru: semua template Rp99.000; template + Guestbook QR Rp125.000 total. Lihat `HARGA-GUESTBOOK.md`.

> Pembaruan terbaru: hero modern ink gelap dan section pengalaman cream telah diterapkan. Lihat `LANDING-MODERN.md`.

> Pembaruan terbaru: Diani lama dipertahankan dan Diani Cinematic ditambahkan sebagai template ketiga. Lihat `DIANI-CINEMATIC.md`.

# Usai Menanti — integrasi invitation-canvas-main

Proyek pribadi Reza, terpisah dari Satu Langkah. Fondasi tetap `invitation-canvas-main`; fitur riset diintegrasikan secara selektif.

## Jalankan lokal

Gunakan Node.js 22.19 atau lebih baru dan npm (lihat `.nvmrc`). Dari direktori ini:

```sh
npm ci
npm run dev
```

Buka alamat lokal yang ditampilkan. Tidak memerlukan `.env`, Supabase, akun cloud, atau kredensial asli.

- Pengguna demo: `user@example.test`, kata sandi demo `demo123`.
- Admin demo: `admin@example.test`, kata sandi demo `demo123`.
- Pendaftaran membuat identitas demo biasa. Kata sandi pendaftaran tidak disimpan; login demo berikutnya tetap memakai `demo123`.
- Semua akun ini adalah fixture publik. Jangan memasukkan informasi, kata sandi, atau data tamu asli.

## Halaman

| Area | Rute |
|---|---|
| Landing | `/` |
| Katalog & detail | `/templates`, `/templates/$slug` |
| Login demo | `/auth` |
| Dashboard pengguna | `/dashboard` dan anak rutenya |
| Onboarding | `/onboarding/$id` |
| Admin | `/admin`, `/admin/users`, `/admin/users/$id`, `/admin/landing`, `/admin/workspace` |
| Editor kanvas admin | `/admin/editor/$id` |
| Undangan terbit pada browser ini | `/$slug`, `/$slug/$guest` |
| Pratinjau kanvas lama | `/u/$slug` |

## Verifikasi

```sh
npm run typecheck
npm test
npm run build
npm run lint
```

TypeScript, 17 tes kontrak repository, dan build lulus. Lint belum bersih; lihat `LAPORAN-INTEGRASI.md` dan log di `verification/`. Jangan menganggap hasil ini telah siap produksi.

## Lapisan data

`src/lib/data/client.ts` menyediakan adapter lokal dengan operasi query, autentikasi demo, notifikasi perubahan, validasi, dan pemeriksaan pemilik/admin. Skema baris ada pada `schema.ts`; fixture JSON ada pada `seed.json`. UI dan hook memakai facade lokal, tanpa SDK atau koneksi Supabase.

Data undangan, tamu, RSVP, ucapan, landing dan identitas demo tersimpan sebagai JSON pada localStorage `kb_mock_database_v1`. Sesi demo ada pada sessionStorage `kb_mock_session_v1`. Editor kanvas utama tetap memakai IndexedDB (`kb_pages_v1`) dengan fallback localStorage.

`src/lib/kb/api.ts` adalah facade fitur. `admin.functions.ts` dan `public.functions.ts` pada versi ini adalah fungsi lokal biasa, bukan endpoint server. Nama file dipertahankan untuk memudahkan pemetaan migrasi. File SQL lama dalam `supabase/` hanya referensi arsip; tidak dijalankan dan bukan backend aktif.

## Batas demo yang wajib dipahami

Data hanya tersedia pada origin/browser yang sama. Menyalin tautan ke ponsel/perangkat lain tidak membawa datanya. Login dan role demo dapat diubah melalui penyimpanan browser; pemeriksaan akses lokal berguna untuk simulasi UI, bukan keamanan produksi. Jangan menerbitkan aplikasi ini untuk data nyata.

Unggah media cloud, OAuth/email konfirmasi, undangan privat/password, dan transaksi/pembayaran belum tersedia. Adapter menolak unggah serta pengaturan privat/password secara eksplisit. Editor kanvas lokal lama tetap mendukung berkas melalui IndexedDB; itu tidak mengubahnya menjadi layanan berbagi media.

Gambar, musik, font, tautan sosial, contoh rekening/alamat, harga, testimoni dan statistik pemasaran dari template merupakan konten contoh bawaan. Verifikasi hak penggunaan serta ganti seluruhnya sebelum peluncuran. Broadcast hanya membantu menyiapkan tautan/pesan WhatsApp; tidak ada pengiriman otomatis dalam pengerjaan ini.

## Rencana backend

Ganti implementasi adapter/facade dengan API server tanpa mengimpor SDK database ke UI. Server harus memvalidasi sesi dan role, menegakkan kepemilikan setiap operasi, memilih kolom publik secara eksplisit, menerapkan transaksi/constraint slug dan RSVP, rate limit, serta penyimpanan media dengan batas ukuran/tipe. Password/privasi harus ditegakkan server. Tambahkan tes integrasi API dan E2E lintas pengguna/perangkat sebelum mengaktifkan backend.

Gunakan `package-lock.json` sebagai lockfile resmi. Lockfile Bun lama dihapus agar tidak memakai dependensi yang berbeda. Tidak ada migrasi produksi atau deployment yang dilakukan.

### Media R2 (25 Oktober 2026)

Upload musik, video dan gambar dari editor/dashboard menggunakan Cloudflare R2, dengan otorisasi API server. Isi konfigurasi R2 khusus backend pada `.env.commerce`, lalu restart layanan. Panduan lengkap: [STORAGE-R2.md](STORAGE-R2.md). Uji media: `npm run test:media`.

### Template Pinvite Minimalis

Template baru `pinvite-minimalis` sudah terhubung ke builder, katalog, editor konten, halaman publik dan validasi pembelian. Detail koneksi: [TEMPLATE-MINIMALIS.md](TEMPLATE-MINIMALIS.md). Template lama tetap tersedia. Restart layanan yang masih berjalan saat memperbarui source agar checkout mengenali slug baru.
