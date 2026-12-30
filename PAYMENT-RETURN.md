# Pemulihan return pembayaran

Penyebab kejadian: callback Sandbox tersimpan memakai IP jaringan lama (`10.33.35.215`) sementara komputer berpindah ke jaringan lain. Aplikasi pada localhost tetap berjalan, tetapi alamat IP lama tidak dapat dijangkau.

Perbaikan:

- Konfigurasi komputer proyek menggunakan localhost:8080.
- Pesanan baru menyimpan returnOrigin dari header Origin yang sudah disetujui server; input returnOrigin dari klien tidak dipakai. Midtrans dan Xendit memakai alamat tersebut untuk callback.
- Origin di luar allowlist tetap ditolak; tidak ada wildcard atau pelonggaran otorisasi.
- Callback tidak memasukkan token tagihan. Status di query URL tidak mengubah status pembayaran.
- Receipt checkout memiliki cadangan lintas tab pada origin yang sama selama 24 jam. Receipt session lama dimigrasikan saat dibaca. Storage yang diblokir tidak menyebabkan pembuatan tagihan gagal di sisi UI.
- Halaman tagihan menampilkan pesan akses/pemulihan saat gagal, bukan terus menampilkan Memuat tagihan.

Pesanan yang dilaporkan sudah dikonfirmasi COMPLETED melalui API Midtrans, dicocokkan nominal dan identitas transaksinya, lalu status lokal disinkronkan melalui handler rekonsiliasi yang sama menjadi paid. Tidak ada pembayaran baru, grant manual, atau akun baru dibuat. Callback lama di Midtrans tetap berisi URL lama; pesanan lama harus dilanjutkan melalui alamat lokal yang benar di browser/tab checkout awal.

Verifikasi: 284 pengujian berhasil; tambahan mencakup return origin yang tepat, penolakan origin asing, token tidak tampil dalam callback, migrasi receipt lama, akses di tab baru, kedaluwarsa dan storage diblokir. Typecheck dan build produksi berhasil. Browser memastikan halaman return pada localhost dapat dirender; browser pengujian yang tidak memiliki receipt tetap ditolak sebagaimana mestinya.

## Return upgrade Guestbook

- Setelah respons server menyatakan upgrade `paid`, invoice otomatis menyinkronkan pembelian, memilih invitationId dari entitlement upgrade milik akun tersebut, menyegarkan data dasbor, lalu membuka `/dashboard/guestbook`.
- Setelah login, upgrade tidak lagi dikirim ke endpoint claim pembelian template. Tujuan akhirnya tetap Guestbook.
- Status diperiksa ulang ketika tab mendapat fokus/kembali terlihat dan secara berkala. Query callback tidak dianggap bukti pembayaran. Tombol kembali pada invoice upgrade mengarah ke Guestbook.
- Sinkronisasi gagal tetap menampilkan pesan dan tombol coba lagi; tidak membuka fitur tanpa entitlement Guestbook aktif.
- Verifikasi: 287 pengujian lulus, typecheck, lint berkas terkait, dan build produksi lulus. Pengujian baru memastikan undangan yang benar dipilih setelah sinkronisasi dan menolak order pending, jenis pembelian salah, pemilik salah, atau entitlement belum aktif.

Catatan pengujian manual terbaru: halaman Snap upgrade menampilkan Payment successful, tetapi GET Status resmi untuk nomor order yang sama mengembalikan status_code 404, Transaction doesn't exist. Status lokal tetap pending. Ini belum dapat direkonsiliasi tanpa transaksi resmi yang cocok; tidak ada aktivasi manual atau pembayaran ulang dilakukan. Browser pengujian terpisah tidak memiliki sesi/receipt akun sehingga halaman invoice menolak akses sebagaimana mestinya. Perlu mencocokkan Transaction ID di dashboard Midtrans Sandbox dengan order upgrade tersebut.

## Pemulihan transfer bank BI-SNAP

Dashboard merchant Sandbox memperlihatkan order upgrade yang dilaporkan sudah Settlement. Transaction ID di parameter detail dashboard berbeda dari order ID merchant. GET Status dengan Transaction ID mengembalikan Settlement IDR 1000, sedangkan GET Status dengan order ID merchant mengembalikan 404. Respons bank transfer ini juga mengisi order_id dengan Transaction ID provider.

- Server mendukung `midtransTransactionId` yang terikat di data order privat. Field ini tidak diterima dari checkout/callback klien.
- Respons tetap harus cocok nominal, mata uang dan identitas transaksi; order_id alternatif hanya diterima bila sama dengan reference yang sudah terikat oleh operator server.
- Webhook yang lolos pemeriksaan signature dapat memakai transaction_id sebagai lookup, tetapi reference webhook yang belum terikat tidak boleh menukar identitas order. Signature legacy tidak mencakup transaction_id, sehingga reference tersebut sendiri tidak menjadi bukti hubungan order.
- Untuk kasus ini operator mencocokkan order dengan Transaction ID langsung di dashboard merchant terautentikasi, memeriksa Settlement melalui API resmi, lalu menggunakan applySession yang sama untuk merekonsiliasi order. Guestbook entitlement dan project di Supabase kini aktif; isi undangan dipastikan tetap utuh. Tidak ada pembayaran baru.
- Browser akun pembeli sudah memperlihatkan `/dashboard/guestbook`, undangan terkait terpilih dan label **Guestbook QR aktif**.
- Layanan lokal tidak memiliki endpoint webhook publik. Pembayaran BI-SNAP baru yang hanya dapat ditemukan memakai Transaction ID masih memerlukan mapping provider yang terpercaya (atau rekonsiliasi operator) sampai integrasi notifikasi BI-SNAP lengkap tersedia. Jangan menjadikan parameter query callback atau transaction_id dari klien sebagai mapping terpercaya.

Verifikasi terbaru: 290 pengujian lulus; typecheck, lint berkas terkait, dan build produksi lulus. Tambahan pengujian mencakup reference server yang benar, penolakan reference webhook milik transaksi lain, dan mismatch nominal/identitas.
