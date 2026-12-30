# Stabilitas sesi dashboard

15 Desember 2026.

## Penyebab yang ditemukan

Pengecekan rutin `GET /auth/me` memakai jatah yang sama dengan percobaan login: 15 permintaan per menit per IP. Beberapa komponen dan pemeriksaan navigasi memanggil endpoint ini sendiri-sendiri. `restoredSession` kemudian mengembalikan `null` untuk seluruh kegagalan, termasuk 429 dan gangguan jaringan. Penjaga halaman memperlakukan hasil itu sebagai logout. Pembaruan penyimpanan browser juga dapat memicu pemberitahuan autentikasi dan pemuatan ulang query meskipun akun tidak berubah.

Login admin Supabase yang berhasil ditukar menjadi cookie sesi aplikasi HttpOnly. Perbaikan ini bekerja pada pengelolaan sesi aplikasi tersebut dan tidak mengganti konfigurasi/proyek Supabase.

## Perbaikan

- Pembatasan percobaan kredensial tetap 15 per menit per IP, terpisah dari pengecekan sesi dan operasi dashboard. Kuota dashboard menggunakan ID pengguna yang diverifikasi server; cookie palsu tidak memberikan kuota pengguna baru.
- Pengecekan sesi bersamaan memakai satu permintaan; hasil valid digunakan selama 30 detik.
- Sesi tampilan yang sudah dikenal dipertahankan pada 429, gangguan jaringan, dan gangguan layanan. Endpoint data tetap memeriksa cookie dan hak akses pada server; cache tampilan tidak memberikan hak baru.
- Jawaban server bahwa sesi tidak ada, atau respons 401 pada pemeriksaan sesi, menghapus proyeksi akun. Respons lama diabaikan setelah logout/pergantian akun.
- Respons 429 menyertakan `Retry-After`. Client menunggu sesuai header dan tidak terus menembak endpoint yang sedang dibatasi.
- GET identik yang bersamaan memakai satu transport. Penulisan tidak dicoba ulang otomatis.
- Query tidak mengulang otomatis kesalahan autentikasi, validasi, hak akses, atau pembatasan permintaan; cache pendek mengurangi pemuatan ulang dan refetch saat fokus jendela dimatikan.
- Perubahan profil memperbarui tampilan tanpa menghapus seluruh cache dashboard. Perubahan data biasa tidak dianggap perubahan sesi.
- Navigasi dan panel admin menampilkan gangguan sementara beserta pilihan coba lagi, bukan mengarahkan pengguna ke formulir login karena kegagalan jaringan.
- Menghapus pengiriman logout ganda dari panel dashboard/admin.

## Verifikasi

- Typecheck dan build lulus.
- 190 pengujian `.test.mjs` dan 36 pengujian repository lulus.
- Di antaranya: 30 pemeriksaan sesi bersamaan hanya mengirim satu permintaan; 429/jaringan/503 mempertahankan sesi; sesi tidak valid dibersihkan; respons setelah logout/pergantian akun diabaikan; kuota login tetap membatasi percobaan kredensial; GET digabung dan Retry-After ditaati.
- Setelah layanan localhost dijalankan ulang, 25 permintaan nyata berturut-turut ke `/auth/me` semuanya menjawab HTTP 200, tanpa memodifikasi akun/pembelian/undangan.
- Verifikasi HTTP tersebut tidak memakai kredensial pelanggan dan bukan klaim pengujian sesi Supabase pelanggan secara langsung.

Layanan tetap menggunakan batas umur sesi sebelumnya. Gangguan sementara tidak memperpanjang masa berlaku cookie atau mengabaikan pemeriksaan hak akses server.
