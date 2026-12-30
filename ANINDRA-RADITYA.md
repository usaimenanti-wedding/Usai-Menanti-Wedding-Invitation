# Anindra & Raditya — penyempurnaan

Template yang sama diperbarui; slug lama pinvite-ultra-mewah dipertahankan agar tautan dan undangan tersimpan tetap kompatibel.

## Hasil

- Layout editorial ivory dan tinta hijau gelap, foto besar, garis tipis, serta Baskervville / DM Sans.
- Lima foto lokal lengkap: pasangan utama, potret wanita, potret pria, pasangan duduk, dan pasangan vertikal. Seluruh busana wanita menggunakan garis leher tinggi yang menutup area dada, tanpa hijab. Foto merupakan pasangan fiktif hasil generasi AI, bukan dokumentasi orang nyata.
- Potret dan foto pasangan menggunakan karakter, busana, serta lokasi arsitektur modern yang konsisten. Pemotongan ponsel diperbaiki agar wajah terlihat di atas teks.
- Hero fade-in, reveal teks per bagian, parallax foto ringan berbasis scroll pasif, smooth anchor navigation, dan dukungan reduced motion. Tidak membajak wheel atau swipe pengguna.
- Navbar bawah mengikuti scroll, galeri dialog lima foto dengan kontrol berikut/sebelum dan Escape, cerita, jadwal, serta ucapan.
- Formulir tamu server diletakkan sekali di bagian ucapan; pengaturan RSVP/ucapan dihormati. Preview menampilkan contoh ucapan tanpa berpura-pura mengirim.
- Semua data mempelai, keluarga, foto, acara, galeri, hadiah, dan musik dapat diedit. Lokasi acara bawaan masih placeholder; tidak mengklaim venue fiktif sebagai tempat nyata. Tidak ada musik default baru yang dipilih.

## Aset foto

public/template-media/anindra-raditya/{couple,bride,groom,quiet,mobile}-v1.jpg
public/template-covers/anindra-raditya-v2.jpg

Set foto berasal dari generasi sebelumnya melalui image_gen mode generate/edit. Arahan: pasangan fiktif Indonesia dengan tekstur kulit alami, ekspresi santai, pria mengenakan setelan charcoal double-breasted, wanita tanpa hijab mengenakan gaun ivory dengan garis leher boat-neck tinggi dan opak hingga tulang selangka; arsitektur limestone/kaca modern tropis, cahaya sore natural. Variasi: pasangan berjalan landscape, potret wanita menghadap kamera, potret pria menghadap kamera, pasangan duduk di bangku batu, serta pasangan berjalan portrait. Pada tahap ini aset yang selesai sebelumnya dipasang dan dikonversi ke JPEG; tidak ada generasi baru.

## Verifikasi

- Typecheck dan build produksi berhasil.
- 36 tes aplikasi + 11 tes antarmuka Anindra/Sela/Satu Tim lulus. Empat tes Anindra diulang setelah penyesuaian terakhir dan lulus.
- Browser: 1280×720, 820×1180, 390×844, dan 375×667. Sampul dan wajah, hero, profil, navigasi, galeri berikut/Escape, serta contoh ucapan diperiksa. Tidak ada error console.
- Pengiriman formulir produksi dan perubahan database tidak dilakukan.

Preview: http://127.0.0.1:8080/template-preview/pinvite-ultra-mewah

## Revisi potret candid — 3 Desember 2026

Potret profil dan galeri kini menggunakan bride-candid-v2.jpg serta groom-candid-v2.jpg. Mode edit melalui image_gen dengan potret masing-masing sebagai referensi. Arahan: pertahankan identitas, lokasi limestone/kaca, cahaya natural, gaun ivory boat-neck tinggi dan setelan charcoal; ubah wanita menjadi tiga perempat, tertawa kecil sambil menyelipkan rambut di telinga dan melihat ke kanan, pria melangkah santai sambil menoleh ke kiri dan merapikan manset. Wajah tidak menatap kamera; pertahankan tekstur kulit dan hindari retouch plastik. Hasil diperiksa, lalu dikonversi JPEG dan dipasang. Potret lama disimpan sebagai versi sebelumnya.

### Raditya cool v3
Potret pria pada profil dan galeri diganti groom-cool-v3.jpg. Image_gen mode edit, referensi groom-candid-v2.jpg. Arahan: pertahankan wajah, setelan, lokasi, cahaya dan tekstur kulit; ekspresi tenang dengan senyum tipis tertutup, melihat ke kiri, pose tiga perempat santai dengan satu tangan di saku dan satu memegang tepi jas. Hasil diperiksa sebelum dipasang; versi sebelumnya disimpan.

## Musik dan pengalaman sinematik — 3 Desember 2026

- MP3 pengguna Thank God I Found You disalin utuh ke public/template-media/anindra-raditya/thank-god-i-found-you.mp3. Tidak menggunakan YouTube. Dimulai dari awal setelah Buka undangan, loop dan kontrol jeda/lanjut.
- Volume masuk perlahan menuju 65% selama 1,8 detik; setiap nilai dibatasi pada rentang 0–1. Dukungan volume tetap mengikuti browser.
- Transisi sampul 620 ms, hero masuk bertahap, easing reveal diperhalus, teks utama muncul berurutan.
- Gerak kamera halus 22–24 detik pada foto sampul/hero/momen, dipisahkan dari parallax saat scroll. Foto tetap foto animasi, bukan video gerakan tubuh/wajah. Kontainer foto dibatasi agar tidak meluber ke section lain.
- Reduced motion menonaktifkan animasi serta transisi; layout dan aset pasangan tetap konsisten.
- Verifikasi browser desktop dan ponsel: musik benar-benar berjalan (readyState 4 dan waktu bertambah), jeda/lanjut berhasil, animasi foto aktif, tidak ada error setelah perbaikan fade-in.

## Smooth scrolling
Roda mouse dan trackpad menggunakan interpolasi berbasis waktu sekitar 105 ms dengan requestAnimationFrame. Sentuhan, keyboard, form, dialog dan area scroll bersarang mengikuti perilaku native. Navigasi menghentikan interpolasi sebelumnya sebelum smooth anchor. Reduced motion dan editor tidak memakai interpolasi. Browser diuji: gulir manual, navbar ke galeri, buka/tutup dialog; tidak ada error. Typecheck, empat tes Anindra, dan build berhasil.

## Foto keenam — memberikan bunga
Ditambahkan flowers-kneeling-v1.jpg ke galeri. Image_gen mode edit dengan couple-v1.jpg sebagai referensi: identitas pasangan, busana dan lokasi dipertahankan; pria berlutut satu kaki memberikan buket putih-ivory, wanita menyambut sambil tersenyum, foto candid tubuh penuh vertikal 4:5 dengan gaun boat-neck tinggi. Hasil diperiksa lalu dikonversi JPEG. Layout enam foto disesuaikan agar foto baru tetap vertikal dan pose tidak terpotong.

Revisi foto keenam: flowers-surprise-v2.jpg menggantikan versi awal. Mode image_gen edit: hanya pose wanita diubah menjadi berdiri tegak santai, satu tangan menutup mulut dengan senyum mata karena terkejut senang, tangan lain di sisi gaun; pria, buket, identitas, busana dan lokasi dipertahankan. Versi ini diperiksa sebelum dipasang.

### Foto bunga: posisi dekat dan sudut taman
Foto keenam kini flowers-garden-v3.jpg. Image_gen mode edit dengan flowers-surprise-v2.jpg sebagai referensi: identitas dan busana sama, wanita berdiri sangat dekat di sisi lutut depan pria, satu tangan menutup mulut dan tangan lain menyentuh dekat buket; pria berlutut dengan siku ditekuk. Framing lebih rapat, tubuh utuh. Latar dipindah ke lorong sisi taman gedung yang sama, kolom limestone kiri, pohon kamboja dan tanaman kanan, bukan fasad kaca yang sama. Hasil diperiksa sebelum dikonversi JPEG dan dipasang.

### Foto bunga v4: tubuh wanita menghadap depan
Foto keenam flowers-front-v4.jpg. Image_gen edit referensi flowers-garden-v3.jpg: bahu dan pinggul wanita menghadap kamera, tubuh tegak tanpa kemiringan, kepala saja menoleh lembut ke pria, satu tangan menutup mulut. Pertahankan identitas, gaun tertutup, pria berlutut, buket, jarak dekat dan sudut taman. Arahan fotografi dokumenter dengan tekstur kulit alami dan ekspresi tidak berlebihan. Hasil diperiksa sebelum dikonversi JPEG dan dipasang.

### Foto bunga v5: menghadap pria dan kamera lebih jauh
Foto keenam flowers-facing-v5.jpg. Image_gen mode edit referensi flowers-front-v4.jpg: seluruh tubuh wanita menghadap pria (bukan kamera), berdiri tegak, satu tangan menutup mulut dan tangan lain dekat buket. Kamera mundur untuk framing medium-wide tubuh penuh dengan ruang di atas kepala dan paving di sekitar kaki. Identitas, busana, pose pria berlutut dan sisi taman dipertahankan. Hasil diperiksa sebelum dipasang.

### Foto bunga v6: gestur sebelum menerima bunga
Foto keenam flowers-candid-v6.jpg. Image_gen mode edit referensi flowers-facing-v5.jpg: wanita menghadap pria dengan setengah langkah kecil mendekat, lutut dan bahu rileks, jari baru terangkat dekat sudut bibir, senyum tetap terlihat, tangan lain belum menyentuh buket. Pria tetap berlutut dengan senyum lembut. Identitas, busana tertutup, framing medium-wide dan sudut taman dipertahankan. Hasil visual diperiksa sebelum dipasang.

### Foto bunga v7: konsistensi wajah
Foto keenam flowers-consistent-v7.jpg. Image_gen mode edit menggunakan tiga referensi: flowers-candid-v6.jpg untuk adegan, bride-v1.jpg dan groom-v1.jpg sebagai acuan wajah langsung. Arahan mempertahankan pose/komposisi/latar dan memperbaiki pergeseran bentuk pipi, mata, hidung, senyum, rahang dan stubble sesuai potret awal dengan adaptasi sudut samping dan tekstur kulit alami. Hasil diperiksa sebagai lebih mendekati referensi; bukan jaminan identik piksel.

## Penghapusan foto bunga
Atas permintaan pengguna, foto pemberian bunga terakhir dihapus dari daftar galeri. Galeri kembali menjadi lima foto sebelumnya. Aset versi lama tidak lagi ditampilkan.
