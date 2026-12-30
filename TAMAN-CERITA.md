# Taman Cerita

Template baru dengan konsep buku kenangan berbunga, terinspirasi nuansa romantis Joglo. Joglo dan Garden tetap tersedia sebagai template tersendiri.

## Preview

`/template-preview/taman-cerita`

## Desain dan pengalaman

- Ivory, blush, muted rose, dan sage; ilustrasi bunga transparan beresolusi tinggi, palet krem dan peach asli dari Garden dengan saturasi dan kontras sedikit dipertegas khusus Taman Cerita.
- Sampul, prolog, lima bab perjalanan cinta dengan foto per bab, kutipan, profil mempelai, acara, galeri, ucapan, dan penutup.
- Pembuka memakai dua daun pintu floral dengan engsel kiri/kanan dan perspektif. Pintu terbuka selama 2 detik; konten siap di belakangnya dan menerima fokus setelah pembuka selesai.
- Wheel mouse dan trackpad vertikal memakai gerakan inertia berbasis waktu, dengan batas jarak dan pembatalan pada sentuhan, keyboard, atau navigasi. Area gulir bertingkat, input, pinch zoom, sentuhan, dan reduced motion mempertahankan perilaku native. Navigasi memakai easing 0,85–1,55 detik.
- Enam kuntum pada setiap rangkaian memiliki lapisan kelopak terpisah: mekar dan menutup perlahan dalam siklus berulang 14 detik, dengan jeda 0,65 detik antar-kuntum dan jeda saat terbuka penuh. Rangkaian lengkap kini mengayun lembut kanan-kiri dalam siklus 10–13 detik, dengan titik tumpu dan fase berbeda; mekar per kuntum berjalan independen. Lapisan dasar memakai gambar khusus daun saja, tanpa sisa kelopak statis. Setiap kuntum kini memakai sel sprite transparan yang utuh dan terpisah, tanpa clipping perkiraan dari buket gabungan. Tidak ada kelopak tetangga atau daun dalam lapisan animasi. Loop dijeda di luar layar dan dilanjutkan ketika kembali terlihat, tanpa mengulang dari nol.
- foto utama melakukan zoom, foto cerita/profil bergeser sangat halus. Animasi dekorasi di luar layar dijeda. Preferensi reduced motion dihormati.
- Suasana lokal di dekat rangkaian besar: serbuk sari kecil melayang dalam siklus berbeda, cahaya hangat bergerak perlahan, serta dua kelopak kecil dengan lintasan dan putaran berlapis. Daun/batang mengikuti ayunan rangkaian, tanpa animasi terpisah yang mengubah bentuknya. Efek ambient disembunyikan pada dekorasi foto kecil, dikurangi di mobile, dijeda di luar layar, dan dihilangkan untuk reduced motion.
- Galeri dialog dengan foto utuh, kontrol sebelumnya/berikutnya, keyboard, dan pengembalian fokus.
- Musik lokal “You’re Still the One” mulai dari detik ke-3 setelah tombol buka diklik, sama dengan Joglo; dapat dijeda.
- Form kehadiran dan ucapan publik menggunakan GuestActions platform satu kali, di dalam area scroll undangan. Submit terhubung ke layanan undangan dan daftar ucapan dimuat ulang setelah kiriman sukses.
- Preview memiliki dua formulir demo yang dapat dicoba (nama, hadir/tidak hadir, jumlah tamu, ucapan). Tiga contoh ucapan tersedia; ucapan uji tampil langsung di atasnya. Demo diberi label jelas, hanya memakai state sementara, dan tidak mengirim data ke mempelai.
- Akad dan resepsi memakai lokasi Masjid Istiqamah Bandung sesuai permintaan pengguna. Peta Google Maps tertanam, tombol Maps dan petunjuk arah tersedia. Peta tidak menangkap scroll sampai tombol Aktifkan peta dipilih.

## Isi demo

Laras & Bagas merupakan data contoh. Tujuh foto generatif khusus menampilkan pasangan fiktif Indonesia dengan satu acuan wajah: foto utama, potret Laras, potret Bagas, berjalan, duduk, momen merapikan kerah, dan detail buket/tangan. Busana ivory dan taupe serta latar taman-konservatori dibuat konsisten. Latar foto tidak mengklaim sebagai Masjid Istiqamah atau tempat nyata tertentu. Aset JPEG berkualitas 88 disiapkan untuk web; foto asli template Joglo tetap utuh. Prompt lengkap ada di public/template-media/taman-cerita/PHOTO-NOTES.md. Cerita, foto bab, nama keluarga, lokasi acara, dan musik dapat diganti lewat editor konten. Alamat: Jl. Taman Citarum, Citarum, Bandung Wetan, Kota Bandung, Jawa Barat 40115. Alamat diverifikasi pada https://www.yayasanistiqamah.org/ dan peta diperiksa di browser. Tautan Maps mengikuti https://developers.google.com/maps/documentation/urls/get-started. Hadiah tersembunyi sampai rekening/alamat diisi.

## Validasi

- `node --test tests/taman-cerita-ui.test.mjs`: 9 tes lulus.
- `node --test tests/infrastructure.test.mjs`: penyimpanan ucapan dan RSVP, idempotensi, serta pengaturan fitur diuji menggunakan repository sementara.
- `npm run typecheck`: lulus.
- `npm run build`: lulus.
- Pemeriksaan browser desktop 1280×720 dan mobile 390×844; sampul, cerita, navigasi, galeri, musik.
