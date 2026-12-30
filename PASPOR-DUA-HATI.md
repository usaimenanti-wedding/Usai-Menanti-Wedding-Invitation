# Paspor Dua Hati — Raka & Alya

Ditambahkan sebagai template baru dengan slug `paspor-dua-hati`. Sumber: file HTML PasporDuaHati_Raka&Alya.html dari pengguna. Template lain tetap tersedia.

## Integrasi

- Mempertahankan desain paspor hijau, sampul buka buku, halaman visa, cap, latar parallax, itinerari, ketentuan, galeri enam foto, hadiah, musik, dan penutup. Mode gulir mengikuti default file sumber.
- Sepuluh gambar serta satu MP3 bawaan diekstrak menjadi aset lokal di public/template-media/paspor-dua-hati. Font Google memerlukan internet.
- Sampul katalog menggunakan tangkapan tampilan sampul yang sebenarnya.
- Nama, keluarga, foto, tanggal, lokasi, peta, jadwal, busana, FAQ, galeri, hadiah, musik, dan penutup bisa diubah melalui editor konten.
- Nama penerima mengikuti konteks tamu undangan. Isi undangan tidak bisa dipilih selama sampul masih tertutup.
- RSVP dan ucapan diarahkan ke formulir platform pada undangan terbit. Preview tidak mengirim data dan menampilkan contoh ucapan. Penyimpanan demo localStorage serta kolom permintaan lagu lokal tidak digunakan.
- Dialog galeri mendukung foto berikut/sebelum, Escape, swipe, serta pembatasan fokus.
- Tautan indeks ditangani di dalam dokumen agar tidak memuat preview bersarang. Salin hadiah melalui perantara clipboard aplikasi.
- Musik dimulai setelah tombol buka, dengan kontrol putar/jeda. Autoplay tetap mengikuti izin browser. Musik editor dinonaktifkan.

## Validasi

Typecheck, 36 tes aplikasi, validasi skrip dan aset lokal, serta build produksi berhasil. Preview diperiksa pada desktop 1280×720 dan ponsel 390×844: sampul, halaman data, indeks foto, dialog foto berikutnya dan Escape, contoh ucapan, serta status pemutaran musik. Dua error awal integrasi formulir sudah diperbaiki; tidak muncul error baru pada pengujian setelah perbaikan. Pengiriman RSVP produksi tidak dilakukan.

Preview lokal: http://127.0.0.1:8080/template-preview/paspor-dua-hati
