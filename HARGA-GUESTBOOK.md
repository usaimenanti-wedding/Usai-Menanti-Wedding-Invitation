# Harga template dan Guestbook QR

Proyek pribadi Reza — Usai Menanti.

## Perubahan
- Semua template Rp99.000. Template + Guestbook QR Rp125.000 TOTAL (selisih Rp26.000).
- Harga tampil di kartu landing, katalog, detail template, dan pemilih template admin. Pilihan paket diteruskan saat login dan membuat undangan.
- Section Harga Paket beserta tautan navigasinya dihapus. Flag lama pada data landing tetap dikenali untuk kompatibilitas, tetapi tidak dirender.
- Diani lama tetap tersedia. pinvite-diani-cinematic tetap template ketiga; kedua komponen desain dipertahankan.
- RSVP Hadir pada undangan terbit yang mengaktifkan Guestbook menghasilkan tiket QR secara otomatis setelah penyimpanan berhasil. Tidak hadir dan paket dasar tidak menerbitkan QR.
- QR dapat disimpan sebagai PNG dan dipulihkan setelah memuat ulang halaman pada sesi browser yang sama.
- Dashboard Guestbook menampilkan tiket, jumlah check-in, jumlah orang, pilihan paket, dan pemeriksaan kode dari scanner.
- Kamera ponsel dapat membuka tautan QR; halaman check-in meminta login pemilik/admin dan konfirmasi petugas. Kamera scanner internal belum tersedia.

## Cara mencoba
1. Pilih template, pilih Template + Guestbook QR Rp125.000 total, masuk dengan akun demo lokal yang tercantum pada halaman auth.
2. Lengkapi undangan dan publikasikan di dashboard Undangan.
3. Buka tautan publik undangan, isi nama/jumlah orang dan tekan Hadir. QR muncul setelah data tersimpan.
4. Buka dashboard Guestbook, pilih Periksa pada tiket, lalu Konfirmasi check-in. Membuka tautan saja tidak mencatat kedatangan.
5. Untuk scanner eksternal, tempel URL/kode hasil pembacaan di panel Periksa QR. QR untuk acara lain ditolak.

## Perbaikan bug
- Redirect login kini mempertahankan pilihan Guestbook dalam query URL; sebelumnya navigasi dapat menggandakan parameter dan kembali ke paket dasar.
- RSVP, status tamu, dan tiket QR disimpan dalam satu snapshot sehingga kegagalan penyimpanan tidak meninggalkan data sebagian.
- Check-in berulang tidak menggandakan kedatangan; pembacaan QR tidak mengubah status.
- Tiket ditolak ketika RSVP/undangan dihapus, undangan tidak terbit, Guestbook dimatikan, atau pemilik tidak cocok.
- Penghapusan undangan mendukung data lokal versi lama yang belum memiliki tabel tiket.
- Slug check-in dicadangkan agar tidak bertabrakan dengan undangan publik.

## Verifikasi
- 29 pengujian repository/service lulus, termasuk isolasi pemilik, rollback penyimpanan, paket dasar, QR, otorisasi dan check-in berulang.
- TypeScript lulus. Build produksi lulus.
- ESLint terarah pada semua modul Guestbook baru lulus; ini bukan klaim seluruh lint warisan bersih.
- Uji browser berhasil: pilih paket Rp125.000 → login → buat undangan → publikasikan → Hadir → QR → pemeriksaan → check-in berhasil dan tombol dinonaktifkan.
- Landing diverifikasi menampilkan harga pada semua kartu dan tanpa section Harga Paket.

## Batasan yang tersisa
Data tetap JSON/mock pada localStorage browser. Belum ada pembayaran atau validasi pembelian di server. Tidak memakai kredensial atau database produksi. QR lintas perangkat belum operasional karena perangkat lain tidak memiliki data lokal yang sama. Operasional acara nyata memerlukan repository backend bersama, autentikasi dan otorisasi server, serta validasi pembayaran. Tiket baru diterbitkan untuk RSVP baru; RSVP lama tidak diisi ulang otomatis. Alur Guestbook memakai tautan undangan terbit /slug, bukan preview desain /u/slug.

## Patch
Patch dibuat terhadap invitation-canvas-main-modern. Salin file patch sesuai struktur dan hapus src/components/Pricing.tsx bila memperbarui folder lama. ZIP lengkap sudah menghapus file tersebut. Dependensi tidak berubah; jalankan npm ci sebelum npm run dev.
