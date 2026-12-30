# Sela — Seno & Kalina

Template monokrom baru untuk Usai Menanti. Slug `sela`, komponen `template-sela`. Dibuat 2 Desember 2026.

## Desain dan perilaku

- Cover dan hero memenuhi layar. Foto latar pada pembuka, profil, cerita, acara, kolase, ucapan dan penutup.
- Arsitektur vila tropis kontemporer: dinding putih bersih, beton halus, kaca tinggi dan taman. Lokasi ilustratif, bukan klaim tempat nyata.
- Pasangan fiktif Indonesia: Seno Prabaswara dan Kalina Saraswati. Wanita tanpa hijab. Lima foto hasil generasi AI, dengan identitas serta busana konsisten; bukan dokumentasi orang nyata.
- Tipografi Italiana dan Manrope; hitam arang, putih tulang dan abu-abu.
- Parallax tipis, reveal saat scroll, navigasi bawah dan perpindahan halus. Reduced motion mengurangi animasi.
- Kolase memiliki dialog foto, tombol sebelum/berikutnya, keyboard panah dan Escape.
- Formulir publik memakai PublicGuestActionsContext agar fitur RSVP/ucapan tersambung ke layanan utama dan tampil sekali. Pengaturan fitur dihormati. Preview menampilkan contoh ucapan saja.
- Musik dapat diisi melalui editor; tidak memasang lagu template lain secara otomatis. Tautan kalender tersedia. Lokasi dan rekening contoh tidak dianggap data acara nyata; tautan peta baru muncul jika diisi.

## Integrasi

Terdaftar pada registry, types, renderer, template catalog, ikon, editor konten, ukuran canvas, serta deteksi template mandiri. Editor mengisi data bawaan Sela, bukan nama pasangan template lain.

## Aset

`public/template-media/sela/`: couple-v1.jpg, mobile-v1.jpg, groom-v1.jpg, bride-v1.jpg, quiet-v1.jpg. Cover katalog `public/template-covers/sela-v1.jpg`.

Dibuat memakai alat gambar bawaan. Prompt final: foto dokumenter monokrom pasangan Indonesia dengan ciri wajah khas, ekspresi candid, pori kulit dan grain alami; wanita berambut hitam sebahu tanpa hijab dengan dress ivory, pria berjas hitam dan kemeja putih tanpa dasi; lokasi vila tropis kontemporer bersih, portal persegi, kaca tinggi dan taman, tanpa bangunan kolonial/antik. Foto turunan mempertahankan identitas, busana, cahaya dan lokasi: potret individu menghadap kamera, pasangan duduk pada bangku beton dengan ruang arsitektural di kiri, serta framing potret penuh khusus ponsel.

## Validasi

Typecheck lulus. 36 pengujian utama dan 7 pengujian UI (4 Sela, 3 Satu Tim) lulus. Browser diperiksa pada 1280×720, 820×1180 dan 390×844: cover, hero, potret, navigasi acara, kolase, dialog foto dan contoh ucapan. Tidak ada overflow horizontal pada ponsel/tablet. Produksi/database tidak diubah.


## Pembaruan scroll dan musik — 16 Desember 2026

Roda mouse dan perpindahan menu menggunakan pengendali scroll bertahap yang sama dengan Botanical. Sentuhan, keyboard, area formulir/ucapan yang dapat digulir, dan reduced motion tetap ditangani. MP3 pengguna dipasang sebagai musik bawaan pada `/template-media/sela/nothings-gonna-change-my-love-for-you.mp3`, mulai dari detik ke-3 setelah tombol buka undangan ditekan, berulang, dengan tombol jeda/putar. Musik tidak otomatis diputar pada editor.

Sepuluh pengujian Sela/pengendali scroll lulus; typecheck dan build lulus. Browser memverifikasi MP3 bermain tanpa error, navigasi Acara bergerak dari posisi antara ke tujuan dengan offset 12px, dan tombol Jeda menghentikan pemutaran. Hash berkas MP3 sama dengan lampiran pengguna. Tidak mengubah isi undangan pelanggan yang tersimpan; pengaturan musik eksplisit pelanggan tetap diutamakan.

Pemutaran ulang kembali ke detik ke-3 melalui event ended. Melanjutkan musik setelah jeda mempertahankan posisi terakhir.
