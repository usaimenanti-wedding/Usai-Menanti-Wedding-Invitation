# Cuplikan template asli

Delapan kartu memakai cuplikan sampul dari komponen template asli, bukan ilustrasi stok. Gambar JPEG 480 × 600 disimpan lokal di public/template-covers (sekitar 240 KB total). Nama/kategori/gambar landing kini memakai katalog yang sama dengan halaman detail, checkout, rekomendasi dan dashboard.

Diani lama dan Diani Cinematic tetap terpisah, dan Cinematic tetap urutan ketiga. Bila sampul terlihat mirip, itu mengikuti desain asli yang memang menggunakan foto/susunan sampul serupa. Komponen desain dan alur pembayaran tidak diubah.

Route /template-preview/SLUG menampilkan cuplikan sampul menggunakan renderer yang sama, data contoh template, dan mode cover. Animasi elemen builder dimatikan pada route khusus ini agar cuplikan stabil. Route ini bukan undangan pembeli dan tidak mengirim RSVP atau membuat data.

Untuk memperbarui gambar setelah mengubah desain: jalankan proyek, buka /template-preview/SLUG pada viewport 480 × 600, tunggu gambar/font dan animasi internal selesai, lalu ambil screenshot JPEG dan ganti berkas sesuai slug. Jangan memakai ilustrasi pengganti.

Verifikasi: TypeScript dan build lulus; ESLint pada modul kartu/katalog/preview lulus. Delapan gambar landing diperiksa di browser dan semuanya berhasil dimuat. Harga Rp99.000/Rp125.000 tetap. ZIP tidak menyertakan ledger pembayaran, akun uji, secret, atau node_modules. Ini perubahan visual sehingga pengujian pembayaran tidak diulang.

Patch terhadap invitation-canvas-main-payment. Salin sesuai struktur, lalu jalankan ulang aplikasi. Folder kerja utama tetap invitation-canvas-main-payment, dengan port default 5178. Semua pembaruan diterapkan langsung pada folder ini.
