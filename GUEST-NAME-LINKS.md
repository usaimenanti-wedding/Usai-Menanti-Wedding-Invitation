# Tautan personal dengan nama tamu

Alamat tamu memakai /nama-mempelai/nama-tamu, misalnya /agung-delia/ahmad. Nama dinormalisasi menjadi huruf kecil dan tanda hubung. Nama kembar pada undangan yang sama memakai angka mulai 2; undangan berbeda boleh memakai nama yang sama. Alias tersimpan tetap dipertahankan saat nama tampilan diedit.

Tamu baru langsung memperoleh alias. Data lama tanpa alias diberi alias deterministik saat dibaca dan disimpan pada mutasi berikutnya. Data proyek saat ini sudah dimigrasikan; token dan ID tamu lama dipertahankan sehingga tautan sebelumnya tetap berfungsi. Tampilan daftar tamu, salin tautan, QR tautan dan broadcast sudah memakai field slug yang sama.

Nama bukan bukti akses ke QR yang telah terbit. Pemulihan melalui alias nama memerlukan submission key dari perangkat konfirmasi. Menebak alias atau mengirim ulang RSVP dengan key berbeda tidak mengembalikan QR. Tautan token lama tetap memakai perilaku pemulihan sebelumnya.

Validasi: 292 pengujian lulus, typecheck dan build produksi lulus. Browser membuka /agung-delia/ahmad dan menampilkan sapaan Ahmad. Tes mencakup nama kembar, alias lama, ganti nama, kompatibilitas token, pemulihan QR dengan receipt dan penolakan pengambilan QR lewat tebakan nama.

## Tautan custom

Pengguna dapat mengisi suffix saat menambah tamu dan mengubahnya lewat tombol Ubah tautan pada baris tamu. Kolom kosong memilih nama otomatis. Format maksimal 60 karakter, huruf ASCII/angka/tanda hubung, tanpa slash atau query. Validasi duplikasi berlaku di server dalam lingkup undangan, termasuk alias historis dan token tamu lain. Pengguna lain tidak dapat mengubahnya.

Saat diganti, alias sebelumnya disimpan agar tautan yang sudah dibagikan tetap berlaku. QR masuk acara, ID tamu dan RSVP tidak dibuat ulang. Alias lama tetap diperlakukan sebagai alamat yang dapat dibaca; pemulihan QR masih memerlukan receipt perangkat sebagaimana alias nama. Kolom form tidak dikosongkan jika penyimpanan gagal.

Verifikasi: 294 pengujian lulus, typecheck, lint berkas UI/helper terkait, dan build produksi lulus. Tes tambahan meliputi pembuatan custom, penggantian, kembali ke nama otomatis, kompatibilitas alamat sebelumnya, batas format, duplikasi dan otorisasi pemilik. Pemeriksaan browser native terhalang hasil tangkapan kosong, sehingga validasi visual akhir form belum dapat dipastikan dari browser.

## Pemulihan QR lintas browser

Tautan yang disalin dari daftar tamu, QR tautan undangan, dan pesan broadcast sekarang menyertakan credential personal yang sudah ada dalam fragment `#k=...`. Path tetap menggunakan alias custom/nama. UUID token dikodekan base64url 22 karakter (encoding, bukan enkripsi). Fragment tidak dikirim sebagai bagian permintaan navigasi HTTP maupun Referer; frontend memakai token hasil decode untuk endpoint RSVP yang sudah mengotorisasi token personal. Token baru tidak dibuat dan QR tidak diterbitkan ulang.

Pemilik harus menyalin ulang tautan dari dashboard. Alamat nama tanpa fragment tetap dapat menampilkan undangan dan memulihkan receipt pada perangkat asal, tetapi tidak memberikan QR kepada orang yang hanya menebak nama. Link token lama dan parameter `?to=` tetap didukung. Simpan tautan lengkap, termasuk fragment, untuk pemulihan di perangkat lain.

Pemeriksaan nyata: konfirmasi dan ticket Ahmad sudah ada di Supabase. Browser pengujian terpisah membuka link personal lengkap dan menampilkan Konfirmasi hadir sudah tersimpan serta QR kehadiranmu siap tanpa mengirim RSVP baru.

Verifikasi terbaru: 296 pengujian lulus, typecheck dan build produksi lulus. Tes integrasi membuka ulang repository melalui instance aplikasi baru tanpa browser storage atau submission key, memulihkan token QR yang sama, dan memastikan jumlah RSVP/ticket tetap satu. Lint tidak menghasilkan error (dua warning dependensi useMemo yang sudah ada pada daftar tamu/broadcast).
