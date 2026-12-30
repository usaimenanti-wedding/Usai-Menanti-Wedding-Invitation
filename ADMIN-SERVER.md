# Admin server Usai Menanti

Akun admin@kisahberdua.com dibuat pada Supabase Auth. Kata sandi diverifikasi oleh Supabase Auth, tidak disimpan sebagai teks biasa, tidak disalin ke SQL/source code, dan tidak disimpan pada mirror akun aplikasi. UUID akun diizinkan melalui APP_ADMIN_IDS pada environment backend. Email login diarahkan ke Supabase Auth melalui SUPABASE_ADMIN_EMAILS. Token Supabase tidak dikirim ke browser; aplikasi memakai cookie sesi HttpOnly sendiri.

Buka http://10.33.35.215:8080/admin/workspace. Keluar dari admin demo terlebih dahulu, kemudian masuk memakai akun admin server. Gunakan kata sandi yang ditentukan sendiri. Supabase URL dan secret tetap berada di .env.commerce yang dikecualikan dari Git/ZIP.

SQL Editor tidak digunakan untuk mengisi auth.users/encrypted_password secara manual. Berkas supabase/admin-account-check.sql tersedia untuk pengecekan read-only akun dan jumlah workspace. Pembuatan akun dilakukan melalui Supabase Auth Admin API agar identitas dan hash kata sandi dikelola oleh Auth.

## Workspace lintas browser

- Admin server memuat workspace dari repository server (Supabase pada konfigurasi sekarang).
- Halaman baru dan perubahan halaman server disimpan kembali melalui API admin. Perubahan dari browser lain diperiksa memakai revision; versi lama ditolak, tidak menimpa diam-diam.
- Dokumen workspace berada pada kb_private_state → main → data.workspace. Ini terpisah dari undangan pelanggan berbayar pada data.invitations.
- Halaman yang dipublikasikan dapat dibaca publik lewat /u/slug dan JSON publik. Draft hanya dapat dipratinjau oleh sesi admin server.
- Data admin demo lama tetap lokal. Di browser yang memiliki data lama, ekspor cadangan terlebih dahulu, keluar dari akun demo, lalu masuk akun server. Tombol Pindahkan halaman lokal ke server mengunggah halaman lokal yang belum berada di server secara eksplisit.
- Halaman lokal dengan ID yang sama dengan versi server mengikuti versi server saat memuat ulang. Cadangan IndexedDB kb_workspace_local_backup_v1 dibuat sebelum penggabungan. Jangan menghapus data browser sebelum memverifikasi pemindahan.
- Media base64 yang membuat dokumen lebih besar dari 1 MB ditolak dengan pesan kesalahan. Gunakan URL media; upload Supabase Storage belum diimplementasikan.
- Impor dilakukan per halaman; jika ada sebagian gagal, periksa pesan/status dan coba setelah menyelesaikan konflik. Perubahan tetap memiliki cadangan lokal.

## Verifikasi

Login akun admin yang diminta berhasil di browser. Dokumen uji bernama Uji Sinkronisasi Admin Sementara tersimpan ke Supabase dan diverifikasi dari proses terpisah. Dokumen ini draft pengujian, bukan undangan pelanggan. Pengujian workspace mencakup pemuatan pada instance baru, izin admin, publish, penolakan konflik dan penghapusan. Pengujian auth memastikan akun Supabase harus berada di allowlist dan kata sandi/access token/refresh token tidak masuk ledger aplikasi.

33 tes repository + 21 commerce + 22 infrastruktur + 3 admin-auth = 79 tes lulus; TypeScript dan build lulus.

## Batasan

Sesi aplikasi admin masih memakai ledger JSON server yang sudah ada (bukan sesi stateless multi-instance). Perubahan kata sandi/penonaktifan di Supabase tidak otomatis mencabut seluruh sesi aplikasi yang sudah terbit; sesi aplikasi berakhir atau harus dicabut di backend. Manajemen pengguna admin warisan tetap perlu migrasi terpisah. Jangan menganggap seluruh sistem sudah siap produksi hanya karena login dan workspace tersambung. Untuk produksi gunakan HTTPS, persistence sesi bersama dan kebijakan revokasi sesi.

## Jika form login gagal meskipun akun benar

Website Vite membutuhkan API Node di port 8788. Bila API berhenti, Supabase Auth tidak dapat dihubungi oleh form login. Pesan kesalahan kini membedakan kredensial yang ditolak dari layanan yang belum tersedia, origin yang belum diizinkan, dan pembatasan percobaan.

Dari folder proyek, gunakan satu proses pengembangan:

```sh
npm run dev -- --host 0.0.0.0 --port 8080 --strictPort
```

Perintah ini menyalakan API bila belum aktif, menunggu kesiapan, lalu menyalakan Vite. Jika API milik proses ini berhenti, website juga dihentikan. Jika memakai API yang sudah aktif, pemeriksaan kesehatan akan menghentikan website apabila API terputus. Menutup terminal/proses tetap akan menghentikan layanan lokal. `npm run dev:frontend` hanya untuk menjalankan frontend secara terpisah bila API dikelola sendiri.

Pemeriksaan kegagalan login 24 Oktober: frontend aktif, API tidak berjalan. API dipulihkan tanpa mereset kata sandi atau mengubah izin akun.
