# Konfigurasi Midtrans Sandbox — Usai Menanti

Integrasi menggunakan Snap Redirect. Client Key dan Snap.js tidak diperlukan untuk alur ini. Mode Production belum diaktifkan. Belum ada transaksi ke akun Midtrans sungguhan pada pengerjaan ini; pengujian menggunakan respons simulasi API.

## 1. Akun dan mode

Daftar/masuk di https://dashboard.midtrans.com/ dan pilih lingkungan Sandbox. Sandbox digunakan untuk simulasi; transaksi asli menunggu aktivasi merchant Production. Ikuti pengajuan bisnis sesuai data usaha sebenarnya.

## 2. Ambil kredensial Sandbox

Buka Settings → Access Keys → Payment. Simpan Server Key Sandbox dan Signature Secret Key. Untuk Server Key baru, berikan Snap Checkout Write dan Core API Read sesuai kebutuhan pembuatan checkout dan pemeriksaan transaksi. Server Key biasanya diawali SB-. Jangan memakai key Production atau meletakkan rahasia dalam variabel VITE_.

Dokumentasi Midtrans yang diperiksa 16 Desember 2026 menyebut bahwa sejak 28 Oktober 2026 Signature Secret Key terpisah dari Server Key. Gunakan nilai Signature Secret Key untuk verifikasi signature notifikasi. Pada akun warisan nilai awalnya mungkin sama; konfirmasikan melalui dashboard, jangan mengasumsikan nilainya.

Referensi: https://docs.midtrans.com/docs/access-keys

## 3. Isi konfigurasi lokal

Edit `.env.commerce` pada root proyek. Jangan menimpa konfigurasi Supabase/R2 yang sudah ada. Kolom kosong Midtrans telah disiapkan.

```dotenv
PAYMENT_MODE=midtrans-sandbox
MIDTRANS_SERVER_KEY=ISI_SERVER_KEY_SANDBOX_DI_KOMPUTERMU
MIDTRANS_SIGNATURE_SECRET_KEY=ISI_SIGNATURE_SECRET_KEY_SANDBOX_DI_KOMPUTERMU
COMMERCE_ORIGIN=http://localhost:8080
```

Nilai contoh bukan kredensial yang valid. Jalankan `npm run check:midtrans` untuk memeriksa kelengkapan/format tanpa mencetak rahasia atau menghubungi gateway. Lalu restart aplikasi dengan `npm run dev -- --host 127.0.0.1 --port 8080`. Mode mock tetap aktif sampai kedua key diisi dan PAYMENT_MODE diganti. Simulasi lokal lama bukan transaksi Sandbox.

## 4. Payment Notification URL

Setelah endpoint HTTPS staging tersedia dan backend terbaru berjalan, pada pengaturan notifikasi Midtrans Sandbox isi:

`https://DOMAIN-STAGING/api/commerce/webhook/midtrans`

Gunakan alamat website yang benar-benar dapat dijangkau Midtrans. Localhost tidak dapat dijangkau dari internet. Vite proxy hanya untuk pengembangan lokal; deployment harus meneruskan jalur API ke backend. Jangan mengisi alamat contoh ke dashboard. Kita dapat menyiapkan staging saat migrasi hosting; tidak perlu mengubah akun Production sekarang.

Referensi: https://docs.midtrans.com/docs/https-notification-webhooks

## 5. Return/Finish URL

Backend mengirim callback finish menuju `/checkout/ID-PESANAN` pada origin website yang membuat checkout, setelah origin tersebut lolos allowlist server. COMMERCE_ORIGIN menjadi alamat dasar/fallback. Untuk pengujian pada komputer proyek gunakan `http://localhost:8080`, bukan alamat IP Wi-Fi yang dapat berubah. Aplikasi menggunakan callback per transaksi tersebut; tidak perlu menebak ID pesanan atau menambahkan alamat contoh sebagai Finish Redirect URL di dashboard. Kembali dari checkout bukan bukti lunas. Pembayaran bisa direkonsiliasi melalui pemeriksaan status server walaupun webhook belum terpasang, tetapi webhook harus diuji sebelum peluncuran.

## 6. Uji

Buat pesanan baru dari katalog (Rp99.000 atau Rp125.000). Tekan Bayar melalui Midtrans (Sandbox), pilih metode uji, dan gunakan simulator resmi Midtrans. Periksa status dari halaman tagihan. Hanya settlement atau capture+fraud accept yang tervalidasi membuat lunas. Akun/undangan hanya dibuat/diberikan melalui alur klaim setelah pembayaran, dengan penguncian template tetap berlaku.

Uji pending, kedaluwarsa, batal, pembayaran berhasil, notifikasi berulang, dan upgrade Rp26.000. Uji kartu/VA harus menggunakan data dan simulator Sandbox; jangan memasukkan kartu asli untuk simulasi.

## Teknis dan batas

- POST Snap: `https://app.sandbox.midtrans.com/snap/v1/transactions`.
- GET Status: `https://api.sandbox.midtrans.com/v2/ORDER_ID/status`.
- Webhook: SHA512(order_id + status_code + gross_amount + SignatureSecretKey), lalu GET Status; nominal, ID pesanan, mata uang IDR dan bukti transaksi diverifikasi.
- Snap yang belum memilih metode pembayaran dapat mengembalikan 404 pada Status API. Ini tetap pending, bukan pembayaran gagal.
- Simulasi browser tidak dapat menandai pesanan Midtrans lunas. Intent pesanan disimpan sebelum request; kegagalan checkout menjadi review dan retry tidak menciptakan tagihan ganda.
- Pesanan baru menyimpan identitas gateway. Pesanan mock/Xendit lama tidak otomatis menjadi pesanan Midtrans; gunakan pesanan baru untuk uji Midtrans. Pesanan Xendit belum lunas memerlukan konfigurasi gateway lamanya untuk rekonsiliasi.
- Kartu/metode lain tunduk pada aktivasi merchant. Production, refund otomatis dan migrasi ke Workers adalah pekerjaan terpisah.
- Saat ini ledger akun/sesi/pembelian masih JSON backend lokal. Integrasi ini tidak menyelesaikan migrasi penyimpanan produksi.

Referensi Snap: https://docs.midtrans.com/docs/snap-snap-integration-guide
Referensi Status API: https://docs.midtrans.com/reference/get-transaction-status


## Pemulihan setelah return pembayaran

Query `status_code` dan `transaction_status` pada URL hanya informasi redirect, bukan bukti pembayaran. Server tetap memeriksa status langsung ke Midtrans. Callback tidak membawa token akses tagihan.

Bukti checkout disimpan pada sessionStorage dan cadangan localStorage selama 24 jam pada origin browser yang sama. Tab baru pada origin yang sama dapat membuka tagihan. Bukti lama di sessionStorage dimigrasikan saat tagihan dibuka kembali. Penyimpanan yang diblokir tidak membuat proses order crash, tetapi browser/alamat berbeda tetap perlu autentikasi kepemilikan.

Jika callback lama menunjuk IP Wi-Fi yang tidak lagi aktif, buka path tagihan yang sama menggunakan `localhost:8080` di tab/browser checkout awal. Jangan membuat ulang pembayaran yang sudah settlement. Jika checkout awal memakai origin lain, bukti akses tidak bisa berpindah otomatis antar-origin.
