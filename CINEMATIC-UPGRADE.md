# Cinematic — penyempurnaan layout, UI dan UX

Identitas hitam #0B0B0B, ivory #F5F0E8, champagne #C6A56B, foto layar penuh, Cormorant Garamond, dan aksen Pinyon Script dipertahankan. Nama, foto, musik, tanggal, dan struktur data lama tetap dapat digunakan.

- Sampul seperti poster film: tanggal dan header yang jelas, nama besar, sapaan penerima satu kali, dan tombol utama dengan area tekan yang nyaman. Komposisi menyesuaikan lebar permukaan undangan.
- Pembuka layar penuh dengan zoom foto dan parallax lembut yang mengikuti scroll di pratinjau maupun halaman publik. Hitung mundur dipusatkan pada bagian acara.
- Cerita disusun per bab dengan hierarki, jarak dan garis pembatas yang konsisten; foto cerita opsional tetap didukung.
- Potret mempelai menggunakan bingkai champagne, jarak seimbang dan posisi crop yang lebih aman untuk wajah.
- Kartu acara lebih mudah dipindai dengan tombol Maps/kalender yang jelas.
- Galeri berupa susunan foto berukuran bervariasi. Pembesar menggunakan dialog native dengan fokus terkurung, Escape, panah keyboard, kontrol sebelumnya/berikutnya dan swipe horizontal.
- Navigasi bawah tersedia dalam pratinjau dan halaman publik, mengikuti bagian aktif dan menampilkan progres bacaan. Tautan bagian cerita/galeri/ucapan yang tidak tersedia disembunyikan.
- Scroll wheel lembut dan transisi bagian menggunakan pengendali scroll yang sudah diuji pada Botanical; sentuhan, kontrol formulir, dialog, dan preferensi reduced motion tetap dihormati.
- Pratinjau memiliki RSVP/ucapan demo di memori, dengan keterangan jelas bahwa data tidak dikirim. Halaman publik memakai formulir server platform langsung di bab ucapan; formulir tidak ditambahkan dua kali. Pengaturan RSVP/ucapan tetap dihormati.
- Kontras tombol editor dan pesan status musik diperbaiki.

Validasi: typecheck dan production build berhasil. Sebanyak 23 pengujian Cinematic, pengendali scroll, Taman Cerita dan kontrak template yang dihapus lulus. Pemeriksaan browser mencakup desktop dan ponsel 390 × 844, navigasi, batas horizontal layout, pembesar galeri, Escape dan pengiriman ucapan demo.

Tombol Buka Undangan diperkecil menjadi lebar mengikuti isinya (sekitar 218 px pada konfigurasi default), tinggi minimum 46 px, dan padding lebih ringkas. Tidak lagi memenuhi lebar kolom. Ukuran diperiksa di browser; build berhasil.

Posisi tombol Buka Undangan diratakan ke kanan, sejajar dengan ujung kolom teks pengantar. Ukuran ringkas dipertahankan. Posisi diperiksa di browser dan build berhasil.

## Pasangan dan foto Indonesia

Data contoh diganti menjadi Tirta Naratama & Kinanti Puspaningrum, dengan informasi orang tua dan nama penerima hadiah yang selaras. Tautan Instagram contoh lama dikosongkan. Keenam foto merupakan pasangan fiktif Indonesia yang dibuat menggunakan generator gambar bawaan: foto pasangan, potret masing-masing, candid berjalan, candid duduk dan detail buket/cincin. Foto lebar dipakai di desktop, sedangkan foto pasangan potret dipakai untuk sampul/pembuka pada permukaan sempit. Crop galeri disesuaikan agar kepala tidak terpotong. Semua foto pernikahan dan thumbnail katalog/editor memakai aset lokal di `public/template-media/cinematic-indonesia/`. Prompt dan provenance ada di `PHOTO-NOTES.md` dalam folder yang sama.

Field opsional `coverPortraitImage` dan `heroPortraitImage` tetap menghormati foto kustom dari undangan lama. Validasi: typecheck, sembilan pengujian dan build berhasil; tampilan desktop serta ponsel 390 × 844 diperiksa di browser.

14 Desember 2026: foto detail galeri direvisi menjadi Kinanti menggandeng lengan Tirta. Aset aktif sekarang `details-linked-v2.jpg`; busana, buket dan pencahayaan dipertahankan. Foto baru dibuat dengan generator gambar bawaan; prompt ada di PHOTO-NOTES.md. Build berhasil dan foto diverifikasi dalam galeri/lightbox.
