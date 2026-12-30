# Sekar Pendopo

Template baru Usai Menanti, kategori **Heritage**, slug `sekar-pendopo`. Referensi suasana: https://momentus.id/preview/adat-jawa. Layout dan aset dibuat sendiri; tidak mengambil gambar, musik, logo, atau kode dari situs referensi.

## Desain dan penggunaan

Palet gading, cokelat soga, hijau teduh dan aksen keemasan. Sampul, poster desktop dan pembuka disusun dari aset transparan terpisah, bukan satu gambar utuh. Isi undangan menggunakan halaman editorial yang lapang: salam dan ayat, profil Dyah & Wiratama, tanggal/countdown dan acara, cerita, album, tanda kasih opsional, konfirmasi kehadiran/ucapan, serta penutup.

Dua daun pintu berengsel membuka sendiri dengan rotasi perspektif. Latar bergerak perlahan; bangunan masuk bertahap; cabang kamboja dan tiga daun pisang bergoyang dengan durasi berbeda; masing-masing teratai mengapung dan mekar lembut, riak air meluas dan kelopak jatuh. Gunungan digambar bertahap, potret bernapas dengan zoom kecil, serta setiap bagian memiliki transisi masuk saat terlihat. Animasi panggung dijeda ketika tidak terlihat. Scroll memakai pengendali halus dengan sentuhan native pada ponsel. Pengaturan reduced motion dihormati. Navigasi bawah mengikuti bagian yang terlihat. Album mendukung pembesaran, tombol sebelumnya/berikutnya, panah keyboard, Escape, dan pengembalian fokus. Tidak ada lagu bawaan; pengguna dapat mengunggah musik sendiri melalui editor.

Terintegrasi pada katalog, Website Studio, builder, editor pembeli, server pembelian dan izin personalisasi. Nama, foto sampul/latar, profil mempelai, cerita, ayat, keluarga, tanggal/zona waktu, acara, tautan Maps manual, warna terkurasi, galeri, rekening, penutup dan musik dapat diedit. Tata letak dilindungi. Bagian rekening disembunyikan hingga data diisi. Formulir RSVP/ucapan pada undangan terbit memakai layanan Guestbook yang ada; pratinjau menggunakan formulir nonaktif. Nama, tanggal, lokasi dan kisah merupakan contoh dan harus disesuaikan pemilik undangan.

## Aset asli dan prompt set

Aset raster awal dan sembilan lapisan tambahan dibuat menggunakan **built-in image_gen**, disimpan pada `public/template-media/sekar-pendopo/`. JPEG website quality 86 berasal dari hasil generasi, sedangkan ornamen PNG mempertahankan transparansi. Potret adalah foto demo sintetis, masing-masing mempelai difoto sendirian.

| Berkas | Brief prompt |
|---|---|
| `pendopo-v1.jpg` | Lukisan watercolor/gouache vertikal 2:3: joglo Jawa Tengah dengan tiang jati, pintu taman berukir terbuka, kolam teratai, kamboja dan daun pisang. Soga, sage, ivory, ochre. Bagian atas lapang untuk tipografi. Tekstur kertas katun, cahaya pagi, tanpa manusia, teks atau watermark. |
| `melati-v1.png` | Ornamen watercolor transparan di sudut kiri bawah: cabang melati kecil, daun pisang melengkung, bunga cempaka peach pucat, sage dan ivory. Tepi potongan bersih, ruang kanan atas kosong, tanpa vas atau tipografi. |
| `dyah-v1.jpg` | Potret dokumenter wanita Jawa Indonesia berusia sekitar 27 tahun, kebaya ivory berlapis opaque, hijab cream, untaian melati, batik cokelat. Berdiri sendiri santai di beranda jati, senyum kecil, melihat cahaya di luar kamera. Detail kulit dan kain, grain halus, lensa 85 mm. |
| `wiratama-v1.jpg` | Potret dokumenter pria Jawa Indonesia sekitar 29 tahun, beskap cokelat, blangkon Yogyakarta, kain batik. Berdiri sendiri di halaman rumah tua dekat kamboja, tangan di ledge batu, senyum spontan ke luar kamera. Cahaya tropis lembut, detail kulit alami dan kain. |
| `gunungan-v1.svg` | Ornamen garis gunungan dibuat langsung sebagai vektor; sama dengan komponen dekoratif pada halaman. |

Thumbnail `public/template-thumbnails/sekar-pendopo-v1.svg` menggunakan lukisan pendopo aktual, tipografi Sekar Pendopo dan kredit Usai Menanti. Paket aset terpisah: `../sekar-pendopo-assets.zip`.

## Verifikasi

65 pengujian terkait perubahan lapisan dan pembuka lulus, termasuk edit/simpan/publish, izin pemilik, pembelian simulasi terisolasi, metadata, tanggal dan zona waktu, scroll serta pemasangan formulir server. Typecheck, lint berkas template baru dan build Hostinger diperiksa. Tampilan desktop dan ponsel 390 × 844 diperiksa pada browser; pembuka, navigasi, album, Escape dan fokus berfungsi. Tidak ada pembelian nyata atau deployment publik dilakukan.

Pratinjau lokal: http://localhost:8080/template-preview/sekar-pendopo

## Lapisan aktif v2 — prompt set dan pemakaian

Semua berkas berikut disimpan di `public/template-media/sekar-pendopo/`. Dibuat melalui **built-in image_gen** menggunakan lukisan awal sebagai referensi gaya. Aset PNG mempertahankan alpha asli; tidak dipotong secara programatis.

| Berkas | Brief prompt dan gerakan |
|---|---|
| `garden-backdrop-v2.jpg` | Hapus arsitektur, pintu, tanaman depan dan teratai dari lukisan awal. Sisakan kertas ivory, pepohonan jauh samar, kabut dan halaman batu. Latar berdenyut sangat perlahan dan kabut bergerak terpisah. |
| `pendopo-cutout-v2.png` | Pisahkan pendopo lengkap dengan atap, tiang, interior dan tangga, tanpa gerbang/pepohonan/latar. Transparansi juga pada bukaan antartiang. Bangunan masuk dengan fade dan pergeseran kecil. |
| `gate-leaf-v2.png` | Satu daun pintu jati berukir tampak depan, engsel kiri, tanpa pilar/bangunan/tanaman. Daun kanan dicerminkan saat render, sehingga kedua sisi berputar sendiri dari engsel. |
| `kamboja-branch-v2.png` | Satu cabang kamboja dengan bunga ivory-peach dan daun sage, seluruh cabang utuh, background transparan. Dua instans cabang memiliki arah serta durasi ayunan berbeda. |
| `banana-leaf-v2.png` | Satu daun pisang dan tangkainya yang melengkung, watercolor sage/ochre, seluruh bentuk utuh dan transparan. Tiga instans daun masing-masing berayun sendiri. |
| `lotus-v2.png` | Satu bunga teratai ivory-peach dengan tangkai pendek dan satu daun, tanpa air/kolam/latar. Tiga instans bunga memiliki gerak apung dan siklus mekar lembut terpisah. |

Riak air dan kelopak kecil dibuat sebagai bentuk CSS terpisah. Potret mempelai tetap menggunakan aset sebelumnya. Ilustrasi pendopo pada album dan dialog juga dirender sebagai susunan lapisan hidup. URL demo lama `pendopo-v1.jpg` dikenali sebagai penanda untuk scene baru; foto unggahan pelanggan tetap dipertahankan. Gambar utuh v1 menjadi arsip dan thumbnail statis, bukan sumber gambar panggung aktif.

Susunan adegan: `SekarScene.tsx`, peta aset: `SekarScene.data.ts`, koreografi: `SekarScene.css`. Paket aset terpisah diperbarui berisi lapisan v2, kedua potret, ornamen gunungan, serta dokumentasi ini. Tidak ada musik tambahan.

## Pembuka dan bunga penuh v3

Sampul dan pembuka isi memenuhi viewport. Kolom poster desktop dihapus agar isi undangan juga memakai lebar halaman, dengan isi teks dan foto dibatasi agar nyaman dibaca.

Urutan masuk aset dijalankan setelah gambar siap: pendopo masuk selama 2,2 detik, gerbang menyusul dengan delay 0,72 detik dan animasi 1,5 detik, kemudian bunga dan ornamen bertahap. Dua daun pintu tidak lagi tampil mendadak. Tombol baru aktif setelah urutan awal siap.

Saat tombol ditekan, satu urutan terkunci mencegah klik ganda: engsel membuka selama 1,9 detik; pada 0,65 detik kamera mulai maju selama 2,6 detik menuju pusat celah pintu, hingga skala 4,4; lapisan warna kertas menyambung ke halaman isi pada akhir urutan. Posisi scroll dikembalikan ke atas saat mulai dan selesai. Kamera dan pintu dipertahankan pada posisi akhir sampai sampul selesai memudar, sehingga tidak ada gerakan balik. Reduced motion memakai perpindahan singkat.

Tiga aset tambahan dibuat menggunakan **built-in image_gen** dengan cabang kamboja v2 sebagai referensi gaya; semua disalin sebagai PNG alpha asli ke `public/template-media/sekar-pendopo/`:

| Aset | Prompt brief |
|---|---|
| `floral-spray-v3.png` | Satu rangkaian watercolor vertikal 2:3 berisi 8–12 bunga melati, cempaka peach dan kamboja ivory, sedikit daun sage, batang ochre; bersih transparan di antara bunga, tanpa vas, arsitektur atau latar kertas. |
| `frangipani-bloom-v3.png` | Satu bunga kamboja lima kelopak ivory dengan pusat kuning hangat, tampak depan tiga perempat, tanpa batang atau daun, transparan, tekstur watercolor, margin utuh. |
| `jasmine-strand-v3.png` | Satu ronce melati menggantung vertikal, kuntum dan beberapa bunga terbuka, tassel kecil di bawah, watercolor ivory/ochre, seluruh ronce utuh pada latar transparan. |

Rangkaian bunga menghiasi sisi bawah dan sudut atas; bunga satuan bergerak dalam siklus berbeda, ronce melati berayun dari titik gantung, serta cabang, daun dan teratai mempertahankan gerakan mandiri. Paket aset unduhan diperbarui dengan ketiga berkas ini dan dokumentasinya.

Pemeriksaan akhir di browser memperlihatkan kamera bergerak hingga skala sekitar 3,98 pada pertengahan akhir transisi, dengan scroll tetap 0, lalu sampai ke halaman isi. Sampul memakai overflow clip ketika tertutup agar pemulihan posisi browser dan pemfokusan tombol tidak menggeser panggung.

Koreksi tepi latar: gambar latar yang dibuat lebih lebar untuk animasi kini tidak dibatasi max-width global 100%. Tekstur tetap menutup sisi kiri/kanan pada seluruh siklus geraknya, termasuk saat reduced motion aktif.

Teratai foreground utama dipindahkan dari tengah (48%) ke tepi kiri (2%) dan diperkecil agar tangga serta jalur masuk tetap terbuka, termasuk selama zoom pembuka.

Komposisi mobile hingga 600px mempertahankan semua elemen: rangkaian utama 30% lebar panggung, delapan bunga satuan diperkecil, cabang ditata pada ketinggian berbeda, tiga daun dan tiga teratai diatur pada tepi bawah, serta empat ronce dan dua sudut floral tetap ditampilkan. Tidak ada elemen dekoratif yang disembunyikan khusus mobile. Area tengah pendopo tetap lapang, seluruh animasi dipertahankan. Desktop memakai komposisi sebelumnya.

Daun pisang mobile ditata berakar pada sudut bawah: dua daun kanan berbagi pangkal di tepi kanan bawah, daun kiri dicerminkan di tepi kiri bawah. Titik ayun dipindahkan ke pangkal tangkai (85% 97%) agar batang tidak tampak melayang atau terlepas saat bergerak. Ketiga daun tetap ditampilkan.

Ikon gunungan diganti dengan SVG unggahan pengguna `Sekar_Pendopo_Gunungan.svg`, disalin tanpa perubahan ke `public/template-media/sekar-pendopo/gunungan-v2.svg`. Seluruh ikon pada template dan thumbnail memakai geometri serta warna #C9B47D dari file tersebut. Panjang path pada komponen dinormalisasi untuk animasi garis yang utuh dan halus. Aset gunungan v1 tetap menjadi arsip proyek, paket aset aktif memakai v2.

Bingkai foto kedua mempelai memakai ornamen SVG baru `public/template-media/sekar-pendopo/portrait-frame-jawa-v1.svg`: lengkung berlapis, sulur, detail kawung dan mahkota kecil warna emas. Ornamen ditempatkan di tepi foto, terpisah dari lapisan foto agar tidak ikut terpotong atau membesar saat animasi. Ukuran padding disesuaikan khusus mobile.

Kartu jadwal Akad Nikah dan Resepsi memakai bingkai kapsul ivory dengan ornamen sulur, kawung, dan mahkota emas pada aset terpisah `event-frame-jawa-v1.svg`. Siluet pendopo dan rangkaian floral lembut berada di lapisan bawah. Dua kartu berdampingan pada desktop, tersusun vertikal di mobile. Tanggal, waktu, tempat dan alamat tetap mengikuti data editor; tombol Lihat lokasi memakai tautan Maps pelanggan dan pesan penundaan tampil bila tautan belum diisi. Pemeriksaan tampilan dilakukan pada desktop dan 390 × 844; typecheck serta delapan tes Sekar Pendopo lulus.

## Bunga realistis pada kartu jadwal v4

Rangkaian pudar pada kartu Akad Nikah dan Resepsi diganti dengan bunga fotografis yang mengelilingi tepi bingkai. Dua aset PNG alpha baru dibuat memakai built-in image_gen dan disimpan di `public/template-media/sekar-pendopo/`:

- `event-floral-spray-v4.png`: prompt florist botanical photography, satu spray melengkung vertikal mawar ivory, kamboja, melati, magnolia peach dan daun olive, detail kelopak natural, warm diffused light, latar transparan asli, tanpa teks, bingkai atau arsitektur.
- `event-rose-v4.png`: prompt satu garden rose ivory dengan tepian peach cream, satu kuncup dan dua daun sage, fotografi botani natural, sudut depan tiga perempat, latar transparan asli, tanpa teks atau vas.

Setiap kartu memiliki enam spray terpisah pada tepi atas, samping, dan bawah, plus tiga mawar foreground. Arah, durasi 7–14 detik, fase ayun dan gerak napas tiap lapisan berbeda. Animasi berhenti ketika kartu di luar area pandang dan mengikuti reduced motion. Gunungan, sulur, kawung, pendopo, data editor dan tautan Maps dipertahankan. Layout diperiksa pada desktop serta 390 × 844, tanpa overflow horizontal; tanggal dibatasi pada area tengah agar bebas dari bunga.

Bunga sisi v5: `public/template-media/sekar-pendopo/event-floral-straight-v5.png` dibuat melalui built-in image_gen dengan referensi spray v4. Prompt: pertahankan fotografi botani mawar ivory, kamboja, melati, magnolia peach, daun olive dan pencahayaan hangat; luruskan menjadi satu garland panjang vertikal dengan sumbu sejajar, lebar konsisten, ujung tegak, tanpa lengkung S, kait, teks atau latar. Aset PNG alpha baru menggantikan dua potongan melengkung di tiap sisi dengan satu rangkaian panjang. Sisi kiri dan kanan sejajar tanpa rotasi, memakai animasi napas 2px/1.2% agar posisi tetap rapi. Bunga atas, bawah, mawar foreground dan ornamen Jawa dipertahankan. Desktop dan 390 × 844 diperiksa tanpa overflow horizontal.

Penyesuaian ukuran bunga responsif: garland samping dan mawar diperkecil, seluruh lapisan floral diposisikan di dalam bingkai dengan batas kapsul inset 8px. Bunga atas dan bawah diperkecil dan dijauhkan dari label serta alamat. Tablet hingga 1000px memakai satu kolom lebar nyaman; mobile mempertahankan seluruh jenis ornamen dengan skala lebih kecil. Pemeriksaan visual pada 320×740, 390×844, 768×1024, dan 1024×768 menunjukkan bunga berada di dalam bingkai dan tidak ada overflow horizontal; animasi tetap aktif.

Koreksi sesuai arahan pengguna: hanya garland panjang kiri/kanan yang diperkecil (24% desktop/tablet, 23% mobile) dan diposisikan sejajar garis vertikal bingkai. Rangkaian atas/bawah dikembalikan ke ukuran v5 (38%/40%), mawar foreground ke 24%/23% dengan posisi pada tepi bingkai. Batas kapsul tetap menjaga bunga tidak keluar; label prosesi diberi jarak dari ujung bunga atas. Pemeriksaan visual desktop 1280×900, tablet 768×1024 dan mobile 390×844 dilakukan.

Penyetelan akhir: garland sisi diperbesar sedikit dari 24% ke 26% pada desktop/tablet dan 23% ke 25% pada mobile. Offset sisi digeser 1% ke luar untuk mempertahankan sumbu di garis bingkai. Bunga atas/bawah serta mawar foreground tidak berubah.

## Koreografi tiap elemen

`SekarMotion.ts` dan `SekarMotion.css` menggantikan fade seluruh section yang seragam dengan pengungkapan per elemen. Efek sekali saat elemen masuk viewport scroll undangan: tirai judul, tracking label, sapuan teks, fokus kutipan, foto terungkap dari atas, gerak kiri/kanan profil, kartu acara perspektif berlawanan, kalender bertahap, garis terbentang, SVG gunungan digambar, ornamen mekar, bab cerita bergantian, shutter kiri/kanan album, formulir unfold dan penutup bloom. Sampul mempertahankan pintu/kamera dengan beat judul, tanggal, nama tamu dan tombol terpisah. Foto lightbox memakai transisi saat berganti.

Observer memakai root scroll undangan, threshold 0.04, jeda bertahap dibatasi 180–420ms sesuai kelompok, durasi mayoritas 0.9–1.5 detik. Bunga tetap berayun pada anak lapisan setelah entrance; geometri bingkai dan posisi bunga tidak diubah. Foliage mempertahankan opacity 0.4 dan ayun lembut. Fokus keyboard langsung membuka ancestor animasi. Cleanup menghapus atribut, style dan observer. SSR, browser tanpa IntersectionObserver, mode edit, serta reduced motion menampilkan isi tanpa menunggu efek; pengaturan reduced motion juga membatalkan clip/transform pada CSS.

Validasi: typecheck dan delapan tes Sekar Pendopo lulus, `build:hostinger` berhasil. Pratinjau browser diperiksa dari sampul hingga Salam, profil, Acara, cerita, album, perpindahan foto, formulir dan footer; mobile 390×844 tidak overflow horizontal dan tidak memiliki elemen pending yang tertinggal dalam viewport. Guestbook, data pelanggan, kontrol album dan animasi pintu tetap berfungsi.
