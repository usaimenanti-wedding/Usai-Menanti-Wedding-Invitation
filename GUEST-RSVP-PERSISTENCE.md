# Konfirmasi dan QR tamu yang tersimpan

Semua undangan publik memakai GuestActions yang sama. Saat dibuka kembali, komponen membaca konfirmasi dari server dengan token tautan personal. Tamu tidak harus mengirim RSVP lagi untuk melihat barcode yang sama. Ini berlaku untuk Hadir, Tidak hadir, serta paket tanpa guestbook (status tetap pulih tanpa QR).

Untuk tautan umum tanpa identitas tamu, UUID bukti pengiriman disimpan di localStorage per undangan dan dikirim ke server untuk membaca kembali respons anonim miliknya. Bukti bukan nama atau ID tamu. Pemulihan pada perangkat/browser lain memerlukan tautan personal; menghapus data browser dapat menghilangkan bukti untuk tautan umum. Akses penyimpanan yang diblokir tidak menggagalkan konfirmasi. sessionStorage menjadi cadangan, dan bukti sesi lama dimigrasi jika masih tersedia.

Endpoint POST rsvp-state hanya mengembalikan status/nama/jumlah orang dan tiket terkait. Token tamu wajib cocok dengan undangan; bukti pengiriman anonim tidak dapat mengambil respons yang terikat tamu. Hasil memakai Cache-Control no-store. Tidak ada akses daftar tamu atau identitas operator. Respons yang dihapus pemilik tidak dipulihkan dari status lokal yang usang. QR tetap mengikuti entitlement guestbook yang aktif.

Selama pemulihan, form tidak ditampilkan. Gangguan jaringan memberi tombol Muat ulang konfirmasi. Pengiriman ulang dengan bukti yang sama tetap idempoten. Komponen membaca status aktual dari hasil server, bukan sekadar status tombol yang ditekan. Ucapan tetap tersimpan pada server dan ditampilkan melalui daftar ucapan yang sudah ada.

Pengujian meliputi restart Application/repository, QR yang identik, konfirmasi tanpa QR, Tidak hadir, bukti anonim, isolasi token, pencabutan respons, cache HTTP, penyimpanan lintas sesi, migrasi bukti lama, dan penyimpanan yang diblokir. Pengujian browser menggunakan komponen sebenarnya dengan adaptor sementara untuk respons simulasi: tekan Hadir, lihat QR, muat ulang, dan QR langsung muncul tanpa form. Halaman/adaptor pemeriksaan dihapus; tidak ada data pelanggan yang diubah.
