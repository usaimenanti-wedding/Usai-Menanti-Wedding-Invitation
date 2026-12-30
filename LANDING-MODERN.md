# Landing modern Usai Menanti

Tanggal: 19 Oktober 2026. Implementasi berdasarkan mockup hero ink gelap + section pengalaman cream yang disetujui Reza.

## Perubahan

- Hero: judul sans-serif dua baris, preview desktop dan ponsel di latar, overlay gelap, tombol Lihat Template dan Coba Demo.
- Section pengalaman: judul “Indah saat dibuka. Mudah saat digunakan.”, tiga manfaat singkat, serta ilustrasi undangan dan dashboard dalam dua ponsel.
- Navigasi: identitas KB tetap; versi terang pada hero gelap, versi ink pada latar cream setelah scroll. Menu ponsel mendukung Escape dan atribut aksesibilitas.
- Demo: modal Diani Cinematic yang bisa dibuka tanpa login. Komponen dimuat saat diperlukan; Escape menutup modal dan mengembalikan fokus. Formulir nonaktif pada demo.
- Perubahan teks/gambar hero melalui admin tetap tersedia. Gambar hero dipakai juga pada ilustrasi ponsel. Angka pemasaran bawaan tidak lagi ditampilkan pada hero; kontrol angka yang tidak terpakai di panel landing disembunyikan. Skema data lama tetap kompatibel.
- Palet cream/champagne/gold/ink dan logo KB dipertahankan. Tidak ada dependensi baru.
- Diani lama dan Diani Cinematic tetap terpisah. Komponen dan registry template tidak diubah; cinematic tetap urutan ketiga.
- Katalog, harga, testimoni, CTA dan footer mempertahankan implementasi sebelumnya. Klaim dan konten contoh di bagian lama tetap perlu peninjauan sebelum produksi.

## Perbedaan dari ilustrasi

Hasil memakai foto hero lokal yang sudah ada pada proyek, bukan foto pasangan sintetis dalam mockup. Bingkai perangkat dan ilustrasi dashboard dibangun dalam HTML/CSS, bukan gambar screenshot aplikasi atau data pengguna nyata. Caption menandai contoh tampilan. Foto dapat diganti melalui admin landing. Demo memuat komponen Diani Cinematic yang sebenarnya.

## Menjalankan

Dari root proyek: `npm ci` lalu `npm run dev`. Tidak memerlukan `.env` atau kredensial. Panduan data demo dan batas produksi tetap mengikuti README.

Jika browser sudah mempunyai konten hero tersimpan dari versi lama, teks lama tetap dipertahankan. Sesuaikan judul/deskripsi/tombol pada `/admin/landing` untuk memakai copy baru; perubahan tidak menimpa data yang sudah disimpan secara diam-diam.

## Verifikasi

- TypeScript: lulus.
- Build production: lulus, dengan warning bundler bawaan yang tidak menghentikan build.
- Tes repository: 18/18 lulus.
- Lint seluruh file TS/TSX yang diubah: 0 error, 1 warning Fast Refresh karena provider dan hook berada pada file yang sama. Lint seluruh proyek sebelumnya belum bersih; tidak mengklaim seluruh proyek bebas warning/error lint.
- Browser desktop: hero, navigasi setelah scroll, section pengalaman, tombol demo, cover ke isi, Escape dan pemulihan fokus terverifikasi.
- Browser 390×844 dan 320×740: layout hero/menu diperiksa, document scrollWidth sama dengan clientWidth pada kedua ukuran; tidak ditemukan overflow horizontal. Ukuran judul khusus layar kecil disesuaikan setelah pemeriksaan.
- Semua tautan anchor landing pada konfigurasi bawaan menemukan target section.
- File template Diani lama, cinematic, registry, katalog, kartu template, paket harga dan testimoni dibandingkan byte-per-byte dengan versi sebelumnya dan tetap identik.

Tidak ada deployment atau koneksi database produksi. Pratinjau ini tetap memakai mock JSON lokal.
