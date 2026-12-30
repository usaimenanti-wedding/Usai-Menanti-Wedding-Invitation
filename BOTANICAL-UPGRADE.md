# Botanical — penyempurnaan UI dan UX

Identitas hijau sage, ivory, tipografi Cormorant Garamond, dan bingkai foto lengkung dipertahankan.

- Sampul dua kolom pada layar lebar dan komposisi ringkas pada ponsel, dengan ilustrasi dedaunan vektor.
- Tata letak dan ukuran mengikuti lebar undangan, termasuk saat tampil di panel pratinjau.
- Navigasi bawah Pembuka, Mempelai, Cerita, Acara, Galeri, dan Ucapan; bagian aktif mengikuti scroll. Cerita tidak muncul jika datanya kosong.
- Perpindahan bagian memakai animasi ease-in-out yang terukur. Scroll mouse/trackpad memiliki perlambatan lembut, sementara sentuhan layar tetap menggunakan perilaku native. Preferensi pengurangan gerakan dihormati.
- Foto utama memiliki gerakan zoom perlahan. Kartu mempelai dan galeri menggunakan variasi bingkai lengkung.
- Kartu acara menampilkan hierarki tempat, tanggal, jam, alamat, dan tombol Maps yang lebih jelas.
- Galeri tetap mendukung pembesar foto, tombol sebelumnya/berikutnya, tombol arah keyboard, dan Escape.
- Formulir demo hanya aktif pada pratinjau katalog. Ucapan contoh langsung tampil, tidak disimpan atau dikirim ke server; halaman publik tetap memakai jalur formulir platform yang sudah tersedia.
- Nama, foto, data acara, musik, dan struktur data lama tetap kompatibel.

Validasi: typecheck dan production build berhasil; empat pengujian perilaku Botanical lulus. Pemeriksaan visual dilakukan pada desktop dan ponsel 390 × 844, termasuk pembesar galeri, navigasi, ucapan demo, dan posisi navigasi tetap pada halaman publik.

## Pasangan dan foto Indonesia

Contoh pasangan sekarang Mahesa Adyatama & Lintang Apsari, dengan informasi orang tua yang diperbarui. Enam foto generatif pasangan fiktif Indonesia menggunakan satu acuan wajah dan busana: foto bersama, potret masing-masing, candid berjalan, candid duduk, dan detail buket/cincin. Seluruh foto pernikahan menggunakan aset lokal di `public/template-media/botanical/`, termasuk thumbnail katalog dan editor. Latar pembuka menampilkan komposisi lebar pada desktop dan komposisi potret pada permukaan sempit agar kedua wajah tetap masuk bingkai. Prompt, sumber, dan provenance ada di `public/template-media/botanical/PHOTO-NOTES.md`.

## Penyempurnaan smooth scrolling

Pengendali scroll khusus Botanical menangani permukaan pratinjau serta halaman publik. Respons wheel dihaluskan dengan interpolasi berbasis waktu; perpindahan navbar dan tautan pembuka berbagi animasi 700–1350 ms. Pergantian arah, input baru, sentuhan, keyboard, dan klik scrollbar membatalkan gerakan sebelumnya. Formulir, dialog foto, video, dan area scroll bersarang tetap menerima input native. Saat preferensi reduced motion aktif, wheel tetap native dan navigasi berpindah langsung. Tidak ada perubahan foto, nama, atau konsep visual.

Validasi: 10 pengujian Botanical lulus, typecheck dan production build berhasil. Scroll mouse, pembalikan arah, dan transisi navbar diperiksa pada browser.

## Perapihan ornamen daun

Setiap daun kini berakar tepat pada simpul batang SVG yang kontinu. Tulang daun berjalan dari pangkal hingga ujung, dengan ujung dan sambungan garis membulat. Posisi ornamen sampul diatur ulang agar tidak terpotong sisi layar atau melintasi tulisan dan tombol. Ornamen kanan lebih kecil pada ponsel. Diperiksa pada desktop dan ponsel 390 × 844; typecheck, empat pengujian UI Botanical, dan production build berhasil.

Ornamen kanan sampul dikoreksi menjadi tegak dengan pencerminan horizontal: batang di bawah dan pucuk di atas. Lebarnya disesuaikan supaya pucuk tidak tertutup tombol. Build berhasil dan hasil diperiksa di browser.

### Musik Rimbun Kasih

Musik bawaan menggunakan file terlampir “Kahitna feat. Monita Tahalea — Titik Nadir”, disimpan di `public/template-audio/rimbun-kasih/titik-nadir.mp3`. Musik dimulai dari awal setelah tamu membuka undangan, berulang, dan dapat dijeda melalui tombol musik. Pilihan musik pengguna tetap dapat menggantikan musik bawaan.

Musik dan kontrol putar/jeda juga aktif di pratinjau template setelah tombol buka diklik; mode editor tetap senyap.
