# Scrolling halaman utama

Halaman beranda memakai pengendali animasi yang sudah digunakan pada undangan Botanical untuk seluruh dokumen, mulai hero hingga footer. Roda mouse/trackpad vertikal dihaluskan dengan animasi berbasis waktu; sentuhan, keyboard, scrollbar, pinch zoom, bidang input, area scroll bersarang, dan dialog tetap memakai perilaku native. Animasi berhenti jika pengguna menyentuh layar, menekan tombol navigasi, menyeret scrollbar, membuka dialog, berpindah halaman, atau memilih pengurangan gerakan.

Tautan bagian pada menu, CTA, panah hero, dan footer berbagi pengendali yang sama. Tujuan diberi jarak tinggi navigasi + 16px agar judul tidak tertutup header. Bagian Pengalaman memakai tepat tinggi navigasi (88px) tanpa celah tambahan, agar latarnya memenuhi ruang layar di bawah header. Hash URL tetap diperbarui dan fokus keyboard mengikuti bagian tujuan. Perubahan dibatasi pada halaman utama; editor dan undangan pelanggan tidak memasang pengendali baru.

Browser: tautan Lihat Template dan Testimoni menunjukkan posisi antara selama animasi lalu berhenti pada sekitar 104px dari atas viewport, kembali ke #top mencapai 0px, dan demo dapat dibuka/ditutup. Pengendali yang dipakai memiliki pengujian untuk akumulasi wheel, pergantian arah, pembatalan, batas dokumen, input cepat, serta preferensi reduced motion.

Bagian Pengalaman memiliki tinggi minimum satu viewport dikurangi header. Teks dan mockup dipusatkan secara vertikal; mockup menyesuaikan tinggi layar desktop. Pada ponsel konten boleh memanjang agar tidak terpotong. Browser desktop 1280×720 terverifikasi: top 88px, tinggi 632px, bottom 720px. Ponsel 390×844: satu kolom, tidak ada overflow horizontal, konten tetap utuh.
