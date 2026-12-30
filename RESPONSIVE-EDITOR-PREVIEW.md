# Preview perangkat pada editor pelanggan

15 Desember 2026.

Pratinjau editor kini memakai iframe dengan viewport nyata, sehingga media query, `vw`, `vh`, gambar responsif, posisi fixed, dan template HTML bersarang mengikuti perangkat pilihan, bukan ukuran layar dashboard.

- Bawaan: Mobile 390 × 844.
- Tablet: 768 × 1024.
- Desktop: 1440 × 900.
- Frame diperkecil secara proporsional agar muat di panel; viewport di dalamnya tidak ikut dipersempit. Batas `max-width:100%` global pada iframe ditimpa secara khusus.
- Tombol Lihat Preview dan Perbesar membuka dialog yang lebih luas. Pilihan perangkat, Cover/Isi, dan nama tamu dipertahankan.
- Perubahan dokumen dikirim langsung dari editor tanpa harus menunggu simpan atau mengambil ulang dokumen pelanggan dari server.
- Jalur `/editor-preview` hanya menerima dokumen dari parent frame dengan origin, source window, dan channel acak yang cocok. Dokumen tidak dimasukkan ke URL atau SSR; membuka jalur ini sendiri tidak memuat undangan pribadi.
- Ukuran perangkat hanya memengaruhi pratinjau; tidak mengubah layout dokumen yang disimpan atau undangan publik.

Verifikasi browser memakai komponen yang sama dengan editor dan data contoh Mekar Cerita, tanpa mengubah undangan pelanggan:

- Viewport benar-benar 390 / 768 / 1440 piksel di dalam frame.
- Pembaruan nama dan tamu tampil langsung.
- Perpindahan Cover/Isi dan tombol Buka cerita kami tersambung ke kontrol induk.
- Dialog perbesar dapat dibuka dan ditutup.
- Halaman pemeriksaan sementara dihapus setelah verifikasi.

Pengujian otomatis memeriksa ukuran, perhitungan skala, validasi payload, pembatasan pengirim pesan, dan integrasi kontrol editor. Pengujian ini tidak merupakan audit visual seluruh template pada seluruh ukuran perangkat.
