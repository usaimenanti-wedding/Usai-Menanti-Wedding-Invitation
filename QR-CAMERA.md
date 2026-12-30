# Mode kamera Guestbook QR

Periksa QR tamu menyediakan Mode kamera dan Tempel kode. Kamera baru diminta setelah Buka kamera ditekan. Kamera belakang diprioritaskan, dengan tombol Ganti kamera dan Hentikan kamera. Pembaca jsQR 1.4.0 dimuat saat diperlukan dan mendekode frame di perangkat; aplikasi tidak merekam atau mengunggah video.

Setelah QR terbaca, semua track kamera dihentikan dan hasil diteruskan ke pemeriksaan tiket yang sudah ada. QR harus milik undangan aktif. Pemindaian tidak otomatis mencatat check-in; petugas tetap memeriksa nama/jumlah orang dan menekan Konfirmasi check-in. Tombol dibatasi selama pemeriksaan/pencatatan. QR yang sudah check-in tetap ditandai dan tidak dapat dikonfirmasi ulang dari tampilan.

Kamera ditutup saat komponen dilepas, mode/undangan diganti, tab tersembunyi, atau stream terputus. Permintaan kamera yang terlambat selesai setelah ditutup langsung melepaskan stream. Izin ditolak, kamera tidak ditemukan, kamera sibuk, browser tanpa kamera, atau koneksi tidak aman mendapat pesan dengan langkah lanjutan. Produksi memerlukan HTTPS dan izin kamera browser; localhost dapat digunakan untuk pengembangan.

Pengujian: decoder membaca QR yang dibuat qrcode.react, gambar kosong tidak dianggap QR, pelepasan semua track, pesan kesalahan, dan validasi kode tiket. Browser diuji dengan aliran video dari canvas sintetis (tanpa mengakses kamera fisik): QR terbaca dan semua track sudah berstatus ended pada callback. Halaman simulasi dihapus sesudah pengujian. Kamera fisik belum diuji pada perangkat pengguna.

Referensi: [getUserMedia](https://developer.mozilla.org/en-US/docs/Web/API/MediaDevices/getUserMedia) dan [jsQR](https://www.npmjs.com/package/jsqr).
