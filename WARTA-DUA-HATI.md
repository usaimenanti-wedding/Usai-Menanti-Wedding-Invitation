# Warta Dua Hati — integrasi template

Sumber: Undangan_Diani_Dimas_SuratKabar_V10.html milik pengguna.
Template baru: `warta-dua-hati`, elemen `template-warta-dua-hati`, kategori Editorial.

## Perubahan
- Ditambahkan ke katalog, registry, renderer, editor konten/media, ikon, ukuran kanvas, whitelist checkout, dan validasi template pembelian.
- HTML ditampilkan dalam iframe terisolasi agar gaya surat kabar tidak mengubah halaman utama. Nama tamu mengikuti konteks undangan.
- Foto dan MP3 bawaan disimpan sebagai aset lokal. Musik diputar setelah interaksi pengguna; tidak menggunakan YouTube.
- Cover katalog menggunakan tangkapan cover asli template.
- Nama, keluarga, foto, rubrik, galeri, acara, amplop digital, dan musik tersedia dalam editor.
- Navigasi bagian tetap berada di dalam iframe. Galeri mendukung sebelumnya/berikutnya. Kliping nama tamu menghasilkan PNG.
- RSVP diarahkan ke formulir tamu Usai Menanti. QR demo berbasis nama dihapus; QR check-in mengikuti entitlement Guestbook sistem.
- Penyimpanan RSVP dan permintaan lagu berbasis localStorage pada HTML sumber dihapus. Permintaan lagu belum memiliki layanan penyimpanan, sehingga formulirnya diganti keterangan kontrol musik.
- Ucapan contoh hanya ditampilkan pada preview. Pada undangan publik, ucapan tamu berada pada formulir platform.
- Harga tetap Rp99.000 atau Rp125.000 total dengan Guestbook QR, sesuai sistem yang ada.

## Verifikasi
- TypeScript: lolos.
- Build produksi: lolos.
- Tes repository: 36 lolos.
- Tes commerce dan infrastructure: 48 lolos, termasuk dua tes baru untuk checkout dan penguncian template surat kabar.
- Browser: cover pada 390×844, isi desktop 1280px, lebar mobile tanpa overflow horizontal, navigasi profil, galeri foto berikutnya, musik setelah pembukaan, dan pembuatan kliping PNG diuji. Tidak ditemukan error console pada pemeriksaan browser.

## Batasan
- Pembayaran dan penyimpanan produksi tidak dijalankan pada pengerjaan ini. Uji publikasi/RSVP/QR produksi masih mengikuti konfigurasi server yang dipasang pemilik.
- Font eksternal mengikuti Google Fonts dari HTML sumber; tersedia font cadangan saat offline.
- Foto pengganti untuk kliping memerlukan izin CORS dari penyedia foto; bila terblokir, kliping tetap dibuat tanpa foto.
- Nama, cerita, rekening, alamat, foto, dan musik demo berasal dari HTML sumber; periksa dan ganti sebelum publikasi untuk pelanggan.

## Penyempurnaan editorial — 1 Desember 2026

- Tata letak koran diperbarui dengan masthead Fraunces, isi Newsreader, label IBM Plex Mono, garis cetak, indeks rubrik, dan aksen merah bata.
- Cover dua kolom pada desktop, alur satu kolom pada ponsel, serta penyesuaian layar pendek.
- Tiga foto baru pasangan fiktif Indonesia: candid berdua, potret pengantin wanita, dan potret pengantin pria. Aset ini dihasilkan dengan AI dalam gaya dokumenter hitam-putih; bukan dokumentasi pasangan nyata.
- Foto galeri, profil, cover katalog, dan kliping memakai aset baru yang konsisten. Foto detail cincin dipertahankan.
- Navigasi melekat, animasi masuk, dan tanya jawab interaktif dipulihkan. Motto bisa disunting melalui pengaturan konten.
- Kliping merupakan kenangan, bukan tiket atau bukti kehadiran. RSVP dan ucapan tetap mengikuti layanan undangan utama; preview tidak mengirim formulir.
- Verifikasi: typecheck dan 36 pengujian lulus; browser desktop 1280×720 dan ponsel 390×844 diperiksa, termasuk galeri dan pembuatan kliping.

Nama contoh diperbarui menjadi Laras Kirana Maheswari & Bima Arya Pradipta, beserta nama keluarga, cerita, kalender, dan penerima hadiah.
