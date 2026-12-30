# Audit personalisasi template untuk pembeli

Tanggal: 15 Desember 2026. Cakupan: 13 template aktif pada katalog saat audit.

## Hasil

Semua template aktif mempunyai isian nama mempelai, nama lengkap, keluarga, informasi acara, dan media pada editor pelanggan. Pelanggan mengubah isi melalui `/dashboard/edit/:id`; tidak tersedia pengubahan struktur, posisi, tipografi, atau susunan bagian. Endpoint penyimpanan juga menolak perubahan struktur pada dokumen template aktif yang sudah dibuat.

| Template | Nama & keluarga | Foto sampul, mempelai & galeri | Foto latar yang dipakai desain | Pilihan warna |
|---|---|---|---|---|
| Mekar Cerita | Ya | Ya | Sampul, pendamping, kutipan, pembuka, foto bab cerita | Asli / Forest / Rose / Navy |
| Janji Joglo | Ya | Ya | Sampul, foto samping, slideshow pembuka, kutipan | Asli / Forest / Rose / Navy |
| Sela Monokrom | Ya | Ya | Sampul, ponsel, pembuka, kutipan | Dikunci: monokrom |
| Janji Satu Tim | Ya | Ya | Sampul, pembuka, pendamping, cerita | Dikunci: identitas biru jersey |
| Rona Ivory | Ya | Ya | Sampul, pembuka, kutipan | Asli / Forest / Rose / Navy |
| Laras Abadi | Ya | Ya | Sampul, ponsel, pembuka, kutipan | Asli / Forest / Rose / Navy |
| Rimbun Kasih | Ya | Ya | Sampul dan pembuka | Asli / Forest / Rose / Navy |
| Senja Sinema | Ya | Ya | Sampul dan pembuka, masing-masing desktop & ponsel | Asli / Forest / Rose / Navy |
| Pusaka Cinta | Ya | Ya | Sampul dan foto yang digunakan kembali oleh bagian lain | Asli / Forest / Rose / Navy |
| Sakinah Melayu | Ya | Ya | Sampul dan foto yang digunakan kembali oleh bagian lain | Asli / Forest / Rose / Navy |
| Ruang Berdua | Ya | Ya | Sampul dan foto yang digunakan kembali oleh bagian lain | Dikunci: hitam-putih |
| Bingkai Rasa | Ya | Ya | Isian tersendiri untuk 12 bagian, satu foto per latar | Asli / Forest / Rose / Navy |
| Cahaya Janji | Ya | Ya | Sampul, pendamping, pembuka, kutipan | Asli / Forest / Rose / Navy |

“Pilihan warna” berarti aksen warna terkurasi sesuai rancangan, bukan alat untuk mewarnai setiap bagian secara bebas. Foto, bunga raster, tekstur, dan logo jersey tidak diwarnai ulang. Desain asli tetap menjadi pilihan bawaan. Foto unggahan pada template monokrom tetap mengikuti pengolahan hitam-putih template.

## Perbaikan dalam audit ini

- Mendaftarkan Mekar Cerita dan Sela Monokrom pada validasi pembelian dan pembuatan undangan; sebelumnya kedua slug belum didukung backend.
- Melengkapi isian foto pembuka, slideshow, foto ponsel, dan foto latar per bagian Bingkai Rasa.
- Menghapus isian kosong untuk properti yang memang tidak tersedia dalam data template.
- Menambahkan pilihan aksen warna pada 10 template; menampilkan alasan penguncian pada tiga tema dengan identitas tetap.
- Memperbarui foto ponsel Senja Sinema saat sampul utama diganti, selama foto ponsel belum dibuat khusus oleh pelanggan.
- Menyelaraskan nama singkat dan nama lengkap otomatis selama nama lengkap belum dibuat khusus.
- Menyimpan perubahan saja tanpa membekukan seluruh data contoh ke dokumen pelanggan.
- Menyelaraskan perubahan nama, cover, tanggal, dan venue dari editor dengan metadata/dashboard; halaman publik membaca metadata terbaru.
- Membuka panel pratinjau untuk layar kecil, memperbarui nilai isian yang saling terhubung, serta memberi tombol coba lagi saat penyimpanan gagal.
- Mengurutkan permintaan simpan agar respons lama tidak menimpa perubahan baru.
- Membatasi perubahan melalui model isian; server menolak perubahan struktur dan pilihan palet di luar daftar. Tema tetap menolak palet berwarna, walaupun permintaan dikirim langsung ke endpoint update.
- Mengoreksi teks katalog yang sebelumnya menjanjikan perubahan seluruh desain dan urutan bagian.

## Verifikasi

- `npm run typecheck`: lulus.
- `npm run build`: lulus.
- `npm test`: 36 pengujian repository lulus.
- `node --test tests/*.test.mjs`: 171 pengujian lulus.
- Di dalamnya terdapat 43 pemeriksaan personalisasi baru: model isian semua template, penggantian foto ponsel, latar per bagian, nama yang terhubung, palet, dan dokumen iframe.
- Untuk masing-masing 13 template: transaksi simulasi → klaim hak pembelian → pembuatan undangan → edit nama/foto/palet yang diizinkan → simpan → terbitkan ke repository sementara → baca kembali dokumen publik. Seluruhnya lulus.
- Render komponen publik diuji menggunakan data nama dan sampul pelanggan; Rona Ivory diuji melalui pembentuk dokumen iframe yang sama dengan runtime.
- Hak akses pemilik, penolakan perubahan layout, penolakan palet tak dikenal, serta penguncian warna diuji melalui Application sebenarnya.
- Pengujian server menggunakan repository sementara dan transaksi simulasi. Tidak membuat pembayaran nyata atau mengubah data undangan pelanggan.
- Browser lokal memastikan dashboard dilindungi halaman login. Belum dilakukan sesi pembeli melalui UI browser karena tidak ada sesi pelanggan yang sedang masuk; ini bukan klaim uji pembayaran produksi atau uji visual setiap kombinasi warna/perangkat.

## Batas personalisasi

Pelanggan dapat mengganti foto pada slot yang disediakan, bukan menambah/menghapus atau menyusun ulang bagian template. Ornamen bunga, ilustrasi, logo, animasi, dan grading foto merupakan bagian rancangan. Nama atau foto yang tampil berulang dalam satu template mengambil sumber data yang sama bila rancangan memang memakai sumber bersama. Penguncian server membandingkan dengan struktur dokumen yang telah dibuat; audit ini tidak mengganti mekanisme provisioning menjadi katalog template otoritatif di server.
