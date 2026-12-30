# Website Studio

Buka `/admin/landing` melalui menu **Website & Katalog**. Akun admin server menyimpan konten melalui API admin; akun `demo-` hanya menyimpan di browser dan diberi penanda yang jelas.

## Alur editor

- Tujuh panel: sampul, pengalaman, katalog, testimoni, ajakan, footer/kontak, serta identitas/susunan.
- Live preview memakai halaman landing yang sama, bukan tiruan gambar. Ukuran viewport asli: mobile 390×844, tablet 768×1024, desktop 1440×960. Preview diskalakan tanpa mengubah breakpoint desain.
- Klik judul/area bagian dalam preview untuk memilih panel edit. Navigasi panel juga mengarahkan preview ke bagian tersebut. Tersedia mode preview diperbesar.
- Perubahan draf tidak mengubah query konten publik dan tidak diterbitkan sebelum **Simpan ke website**.
- Draf dipulihkan dari sessionStorage per akun bila versi dasar masih sesuai. **Batalkan perubahan** kembali ke versi tersimpan; **Reset draf** memuat bawaan dan meminta konfirmasi.
- Editor mengingatkan ketika menutup halaman dengan perubahan yang belum disimpan. Browser yang menonaktifkan storage tetap bisa mengedit dan menyimpan melalui server.

## Konten

Judul, deskripsi, tombol, pengumuman, foto utama/pendamping/ajakan, logo terang/gelap, nama brand, label navigasi, fitur pengalaman, ilustrasi nama/tanggal, testimoni/rating, footer, sosial, email, WhatsApp dan tiga warna utama tersedia di editor. Bagian pengalaman/katalog/testimoni/ajakan dapat diurutkan atau disembunyikan. Sampul dan footer tetap menjadi awal/akhir halaman.

Foto dapat dimasukkan sebagai URL atau diunggah menggunakan layanan media R2 yang sudah ada (memerlukan konfigurasi R2 dan hak admin). File bukan base64 di dokumen landing. Batas editor 10 MB per gambar. Mengganti gambar tidak menghapus file media lama secara otomatis.

Demo landing kini memilih template aktif dari katalog melalui panel sampul, menggantikan demo lama yang sudah dihapus dari katalog.

## Katalog

Semua 14 template terdaftar ditampilkan dengan thumbnail, nama, kategori, deskripsi, visibilitas, pilihan tampil di landing, urutan, dan preview interaktif. Desain yang disembunyikan bisa ditambahkan kembali menggunakan pemilih di panel katalog. Daftar publik `/templates`, detail, dan label pilihan checkout mengikuti metadata tersimpan. Slug/template dasar tetap stabil agar undangan pelanggan tidak kehilangan keterkaitan.

Ini mengelola desain yang sudah terdaftar di aplikasi. Memasukkan mesin template baru/HTML baru belum menjadi fitur impor katalog; template baru tetap perlu didaftarkan sebagai desain yang bisa dirender dan didukung pembelian. Workspace editor undangan tetap dapat dibuka dari panel katalog.

Visibilitas mengatur penemuan dalam daftar, bukan mencabut hak pembelian atau undangan lama. Harga per desain sekarang dapat diedit pada bagian **Harga jual (IDR)**: harga template dan harga total paket Template + Guestbook QR. Biaya upgrade mengikuti selisih keduanya. Harga checkout ditentukan server dari katalog tersimpan. Mengedit teks promosi saja tidak mengubah nominal transaksi.

## Penyimpanan dan validasi

API `/app/admin/landing` tetap memerlukan admin yang diverifikasi server. Schema server membatasi field, ukuran dokumen, tipe, jumlah item, warna, rating, URL, kategori dan slug template; penolakan tidak menimpa versi sebelumnya. API publik hanya membaca konten tersimpan. Konten lama digabung dengan default baru agar kompatibel.

Preview memakai pesan parent/iframe dengan pemeriksaan origin dan sumber window. Preview tidak menyimpan atau menerbitkan perubahan.

## Verifikasi

- 270 pengujian `.test.mjs` lolos, termasuk validasi/kompatibilitas landing, katalog, publikasi dengan otorisasi admin, penyimpanan lintas instance dan penolakan perubahan tidak valid secara atomik.
- Typecheck dan build produksi.
- Browser: perubahan judul langsung, semua ukuran perangkat, visibilitas dan preview katalog, simpan akun demo, pemulihan draf sesudah refresh, klik bagian untuk edit, serta admin mobile 390px tanpa overflow horizontal.
- Upload R2 dan publikasi memakai akun admin asli tidak dijalankan selama QA. Pengujian penyimpanan server menggunakan repository terisolasi; data publik produksi tidak diganti dengan contoh QA.

## Studio layar penuh dan identitas Usai Menanti

Route `/admin/landing` menggunakan shell layar penuh tersendiri. Sidebar admin umum diganti dengan header logo Usai Menanti dan tombol kembali ke panel admin. Shell mengikuti ukuran viewport (100dvh); navigasi bagian, editor dan preview memiliki area gulir sendiri.

Warna antarmuka studio menggunakan token brand yang sama dengan aplikasi: ivory/cream, ink, champagne dan gold. Pengaturan warna landing di dalam draf tetap hanya memengaruhi preview website, bukan identitas antarmuka admin.

Preview menyesuaikan skala berdasarkan lebar dan tinggi area kerja tanpa mengubah ukuran viewport simulasi. Pada ponsel, tombol Lihat preview/Kembali mengedit berpindah di antara panel agar tetap menggunakan seluruh layar.

Verifikasi browser: studio dan halaman sama-sama 1280×720 pada desktop dan 390×844 pada ponsel, tanpa overflow halaman. Preview ponsel tampil proporsional di area kerja; panel editor tetap dapat digulir.

## Sidebar admin yang dapat disembunyikan

Navigasi admin tetap tersedia dalam Website Studio melalui tombol Tampilkan/Sembunyikan sidebar admin di kiri atas. Sidebar Website Studio awalnya tersembunyi agar area kerja penuh; menu admin lainnya awalnya terlihat pada desktop. Tampilan sidebar dapat diubah tanpa memuat ulang editor atau mengubah draf.

Pada desktop sidebar memakai 256px dan studio menyesuaikan sisa lebar layar. Container query menjaga susunan panel tetap sesuai ketika sidebar ditampilkan di layar desktop kecil. Pada ponsel sidebar menggunakan drawer dengan penguncian fokus dan dapat ditutup melalui tombol, area luar, atau Escape. Menu navigasi menutup drawer setelah dipilih.

Verifikasi browser: tampil/sembunyi desktop 1280px, layout pada 1024px dengan sidebar terbuka, drawer ponsel 390px, dan kembali ke studio selebar viewport setelah sidebar disembunyikan.


## Harga katalog

Buka Katalog template → cari desain → Edit → Harga jual (IDR). Tersedia Harga template dan Template + Guestbook QR (total), dengan informasi biaya upgrade otomatis. Setelah Simpan ke website, metadata harga dipakai oleh kartu katalog, detail desain, pemilih paket, checkout, dan layar upgrade Guestbook. Harga bawaan tetap Rp99.000/Rp125.000 untuk desain lama yang belum memiliki pengaturan harga. Teks penawaran bawaan otomatis menyesuaikan harga; teks promosi khusus tetap menjadi isi yang ditentukan admin.

Harga harus berupa rupiah bulat, minimal Rp1.000 dan maksimal Rp100.000.000. Paket QR wajib minimal Rp1.000 lebih tinggi dari harga template. Validasi diterapkan pada editor dan server. Harga yang dikirim klien bukan sumber nominal pembayaran; server membaca katalog dari repository. Bila harga berubah sebelum checkout, nilai perkiraan yang berbeda ditolak dengan pesan untuk memuat ulang. Kegagalan membaca harga tidak membuat invoice.

Tagihan menyimpan nominal saat dibuat. Pembaruan harga tidak mengubah tagihan lama, percobaan ulang pesanan yang sama, atau hak pembelian sebelumnya. Alias template lama mengikuti harga desain yang sama. Perubahan harga di draf preview tidak diterbitkan otomatis.

Verifikasi tambahan: 276 pengujian berhasil, termasuk harga berbeda per desain, validasi angka/rentang, nominal pesanan dari server, penyimpanan harga, upgrade sesuai selisih, invoice lama tetap, kegagalan repository, serta percobaan ulang bersamaan yang hanya membuat satu invoice. Browser memeriksa harga pada draf Sela Rp110.000 dan paket Rp145.000 menghasilkan upgrade Rp35.000 di preview, lalu draf pengujian dibatalkan tanpa mengganti harga publik.


## Duplikat gratis

Ditambahkan **Mekar Cerita — Gratis** (`mekar-cerita-gratis`), menggunakan desain floral Mekar Cerita dengan identitas katalog, thumbnail bertanda Gratis, dan ID pembelian tersendiri. Harga bawaan template dan paket Guestbook QR sama-sama Rp0. Harga serta dokumen Mekar Cerita asli tidak diubah. Katalog tersimpan yang lama tetap menampilkan duplikat ini melalui default registri; admin dapat menyembunyikan atau mengubah harganya seperti desain lain.

Rp0 sekarang valid untuk harga template; paket yang seluruhnya gratis menggunakan pasangan harga 0/0. Untuk harga nonzero batas minimal Rp1.000 tetap berlaku dan paket QR minimal Rp1.000 di atas template. Nominal negatif, pecahan, dan harga di luar batas tetap ditolak.

Pesanan dengan nominal nol **yang dihitung server dari katalog** langsung ditandai aktif dengan mode `free`, tanpa membuat sesi Midtrans/Xendit. Pengguna tetap harus memakai email yang sama untuk masuk/membuat akun dan mengklaim template. Status dan CTA menjelaskan bahwa tidak ada pembayaran. Upgrade gratis juga dapat mengaktifkan Guestbook untuk pemilik entitlement yang tepat. Hak akses dan personalisasi tetap melalui pemeriksaan yang sama.

Verifikasi: 279 pengujian berhasil termasuk aktivasi Rp0 tanpa memanggil gateway, penolakan token/orang lain, klaim berulang idempoten, harga asli tetap, dan bidang edit duplikat. Browser memeriksa halaman detail dan checkout Rp0 tanpa membuat transaksi atau akun pengujian di data publik.

## Sampel pengujian payment gateway

Atas permintaan pengujian gateway, duplikat tersebut sekarang bernama **Mekar Cerita — Sample**. Harga template Rp1.000, paket dengan Guestbook QR Rp2.000, upgrade Rp1.000. Slug internal `mekar-cerita-gratis` dipertahankan agar tautan dan pembelian yang sudah ada tidak putus. Thumbnail juga memakai label TEST Rp1.000. Harga Mekar Cerita asli tetap.

Nominal positif memakai jalur Midtrans Sandbox biasa, bukan jalur `free`. Pemeriksaan repository menunjukkan belum ada override harga duplikat tersimpan, sehingga harga bawaan yang baru berlaku tanpa mengganti konten landing lain. Pesanan Rp0 yang sudah dibuat tetap memakai nominal semula; pengujian gateway memerlukan checkout/pesanan baru.

Pengujian unit memastikan payload Snap dan item detail berjumlah 1.000, status tetap pending sampai pembayaran diverifikasi, serta URL sandbox dibuat. Browser memastikan checkout menampilkan total Rp1.000 dan tombol Konfirmasi & buat tagihan. Tidak ada pembayaran sungguhan atau transaksi eksternal pengujian dibuat oleh agen.
