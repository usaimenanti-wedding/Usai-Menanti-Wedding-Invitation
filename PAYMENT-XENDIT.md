> Gateway pilihan terbaru: Midtrans Sandbox. Ikuti [PAYMENT-MIDTRANS.md](PAYMENT-MIDTRANS.md) untuk konfigurasi baru. Dokumen ini dipertahankan sebagai referensi adapter Xendit lama.

> Pembaruan infrastruktur: jalur undangan pembelian, publikasi, RSVP dan check-in kini tersedia di API server. Sebagian catatan localStorage di bawah adalah kondisi sebelum pembaruan ini. Baca ARSITEKTUR-DATA.md sebagai acuan arsitektur terbaru. Ledger pembayaran masih JSON server.

# Pembayaran Usai Menanti — implementasi test

Proyek pribadi Reza, terpisah dari Satu Langkah. Fondasi tetap invitation-canvas-main. Diani lama dan Diani Cinematic tetap terpisah, Cinematic tetap urutan ketiga.

## Alur yang diterapkan

1. Pilih template di landing/katalog. Tidak diminta login.
2. Pilih template Rp99.000 atau template + Guestbook QR Rp125.000 TOTAL.
3. Konfirmasi nama dan email tagihan. Nama/email bukan pembuatan akun. Email maksimum 50 karakter mengikuti skema Payment Session saat implementasi.
4. Server membuat pesanan dengan harga tetap. Status awal menunggu pembayaran; belum ada undangan atau hak Guestbook.
5. Dalam mode Xendit test, server membuat Payment Session PAY/PAYMENT_LINK, ID/IDR, lalu halaman tagihan menawarkan tautan checkout Xendit test. Dalam mode mock, tombol simulasi ditandai jelas dan tidak menagih uang.
6. Webhook yang sah memicu pemeriksaan ulang Session dari API Xendit. Nominal, mata uang, reference_id, session_id, tipe PAY dan payment_id harus cocok. Kembali ke success URL atau mengirim status paid dari browser tidak membuat tagihan lunas.
7. Setelah lunas, pengguna baru membuat akun memakai email tagihan. Pengguna lama masuk dengan akun pembelian, atau langsung mengklaim bila sudah masuk. Satu order hanya menghasilkan satu hak dan satu ID undangan; klaim ulang tidak menggandakan undangan.
8. Desain pembelian terkunci. Membeli desain lain di dashboard membuat order dan undangan lain, tanpa mengganti desain sebelumnya.
9. Paket Rp99.000 membuka tagihan upgrade Rp26.000 dari dashboard Guestbook. Hak tetap terkunci saat pending, kedaluwarsa, atau dibatalkan. Setelah pelunasan dan sinkronisasi, QR aktif pada undangan yang sama. Paket Rp125.000 langsung menyertakan Guestbook; upgrade ulang ditolak.
10. Riwayat pesanan, pemulihan hak pembelian, dan akses tagihan tersedia di dashboard Pembelian.

## Menjalankan lokal

Gunakan Node.js 22.18+ dan npm. `npm ci` terlebih dahulu. Buka dua terminal di folder proyek:

```sh
npm run commerce
```

```sh
npm run dev -- --host 127.0.0.1 --port 5178
```

API commerce di 127.0.0.1:8788, diproksikan oleh Vite melalui /api/commerce. Mode default mock. Contoh konfigurasi kosong tersedia pada `.env.commerce.example`; salin ke `.env.commerce` hanya jika perlu mengganti konfigurasi. File rahasia dan ledger tidak masuk ZIP.

Order/akun/session/hak pembelian tersimpan di `.commerce/data.json` pada server lokal. Kata sandi di-hash dengan scrypt dan salt acak, session server disimpan sebagai hash token dan dikirim melalui cookie HttpOnly/SameSite. Tidak mengubah autentikasi demo menjadi akun pembelian: akun demo bawaan tetap hanya untuk inspeksi editor/admin lama, dan tidak dapat mengklaim tagihan melalui identitas browser.

Editor, RSVP, daftar tamu dan konten undangan masih memakai repository mock localStorage. Hak pembelian server diproyeksikan ke editor lokal setelah login/klaim/pemulihan. Ketika berpindah browser, pembelian dapat dipulihkan setelah login, tetapi perubahan isi undangan yang hanya disimpan di browser sebelumnya tidak ikut tersalin.

## Mengaktifkan Xendit test

1. Siapkan akun Xendit dan API secret key TEST dengan izin Payment Session yang sesuai. Jangan kirim secret melalui chat dan jangan memakai awalan VITE_ untuk secret.
2. Pada `.env.commerce`, isi PAYMENT_MODE=xendit-test, XENDIT_SECRET_KEY, XENDIT_WEBHOOK_TOKEN, serta COMMERCE_ORIGIN sesuai origin aplikasi. Implementasi menolak mode live dan key produksi.
3. Sediakan URL HTTPS staging yang dapat diakses Xendit. Pasang reverse proxy /api/commerce ke layanan Node di loopback. Atur origin frontend secara tepat. Proxy Vite hanya untuk development, bukan konfigurasi build produksi.
4. Daftarkan URL webhook `https://DOMAIN-STAGING/api/commerce/webhook` pada pengaturan Xendit untuk event Payment Session. Isi verification token yang sesuai di server, restart layanan.
5. Uji checkout memakai metode pembayaran test resmi Xendit. Pastikan webhook selesai, pembayaran dapat direkonsiliasi melalui GET Session, dan pembelian hanya diberikan sekali. Secret/header tidak ditulis ke log maupun frontend.

API reference: [Create Session](https://docs.xendit.co/apidocs/create-session), [Get Session](https://docs.xendit.co/apidocs/get-session), [Payment Session webhook](https://docs.xendit.co/apidocs/webhook-notification-sent-defined-webhook-url-updates-payment-session). Dokumentasi diperiksa 20 Oktober 2026. Adapter mengikuti format customer individual_detail dan reference_id alfanumerik.

**Belum ada transaksi ke Xendit sungguhan pada pengerjaan ini.** Tidak ada kredensial tersedia/digunakan. Pengujian adapter memakai respons fixture; uji sandbox akun merchant dan webhook internet masih harus dijalankan setelah konfigurasi staging.

## Verifikasi

- `npm test`: 32 tes repository lulus, termasuk penguncian template, referensi pembelian, dan penolakan membuka Guestbook melalui perubahan settings biasa.
- `npm run test:commerce`: 21 tes lulus: harga server, guest checkout, idempotensi, unpaid claim/registration, capability salah, email akun, login/logout, paket lengkap, pembelian kedua, upgrade pemilik, kedaluwarsa, persistensi JSON, validasi callback, payload Xendit, respons timeout dan pembayaran duplikat.
- `npm run typecheck` dan `npm run build`: lulus.
- ESLint terarah pada modul commerce frontend dan halaman yang diubah: lulus. Bukan klaim seluruh lint warisan bersih.
- Browser: template Rp99.000 tanpa login → tagihan → simulasi lunas → daftar akun → undangan Elegant; Guestbook terkunci → tagihan Rp26.000 → simulasi lunas → Guestbook aktif; riwayat menunjukkan kedua tagihan. Pembelian Rp125.000 Diani Cinematic pada akun sama menghasilkan undangan kedua yang terpisah.

## Risiko tersisa dan finalisasi sebelum pembayaran nyata

1. **Pindahkan konten dan semua operasi undangan/RSVP/Guestbook ke backend bersama.** Penguncian editor mock dapat diubah lewat alat developer/localStorage. Ledger pembayaran sudah di server, tetapi hak belum ditegakkan pada seluruh operasi data produksi. JSON lokal satu proses bukan penyimpanan transaksi multi-instance. Jangan mengaktifkan pembayaran live dengan editor mock.
2. Gunakan database transaksi/repository server dengan unique constraints untuk provider payment_id, order, hak, dan claim. Tambahkan transaksi/locking, backup, pemulihan kegagalan tulis, dan rekonsiliasi terjadwal. File JSON saat ini memakai atomic rename dan antrean request per proses saja.
3. Aktifkan verifikasi email, pemulihan kata sandi, dan pengiriman tagihan/tautan klaim melalui email. Capability sebelum akun saat ini disimpan di sessionStorage browser; jika hilang sebelum daftar, belum ada pemulihan mandiri. Jangan mengandalkan kesamaan teks email sebagai verifikasi kepemilikan email pada produksi.
4. Selesaikan uji Xendit sandbox nyata di staging HTTPS: paid, expired, cancel, webhook ulang/terlambat, browser ditutup, perangkat berbeda, gangguan API. Callback terlambat dapat mengubah expired menjadi paid bila Xendit memastikan pembayaran valid; paid tidak diturunkan oleh callback expired.
5. Tambahkan antrean/retry gateway, rekonsiliasi order berstatus review, dan panel bantuan/admin pembayaran. Jika pembuatan Session timeout, order ditandai review dan tidak dibuat ulang otomatis dengan token yang sama untuk menghindari duplikasi. Periksa di Xendit sebelum menawarkan pembayaran ulang.
6. Siapkan kebijakan harga/biaya gateway/pajak, masa aktif undangan, refund, pembayaran dobel, dan kontak bantuan. Refund/dispute/revokasi otomatis belum diimplementasikan. Harga produk tetap 99.000/125.000/26.000; belum menambahkan biaya ke pelanggan.
7. Audit izin server, session/CSRF, rate limit terdistribusi, log yang menyamarkan data, cookie Secure pada HTTPS, dan akses admin sebelum live. Build frontend default Cloudflare tidak otomatis menjalankan layanan Node commerce ini; hosting API perlu layanan Node persisten atau port adapter ke runtime server yang dipilih.
8. Data demo/undangan lama tidak otomatis dianggap sudah dibayar. Hak Guestbook yang sudah ada pada demo warisan tetap data demo. Gunakan pembelian simulasi baru untuk menguji penguncian pembelian.

## File penting

- server/commerce.mjs: ledger JSON, harga, sesi Xendit, rekonsiliasi, auth, dan hak pembelian.
- server/index.mjs: API Node, cookie, pembatasan request, pemeriksaan origin, antrean proses.
- src/lib/commerce: akses API dan proyeksi hak ke editor lokal.
- src/routes/checkout*: pilihan paket dan tagihan.
- src/routes/auth.tsx: pendaftaran sesudah pembayaran dan login pembelian.
- dashboard.purchases.tsx / dashboard.guestbook.tsx: riwayat, template tambahan, dan upgrade berbayar.

Patch disiapkan terhadap versi invitation-canvas-main-guestbook. Gunakan ZIP lengkap jika tidak yakin versi lokalnya. Dependensi tidak bertambah, scripts baru tersedia pada package.json.
