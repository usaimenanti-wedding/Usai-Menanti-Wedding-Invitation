# Deployment Usai Menanti — Hostinger Business

Target utama sekarang adalah **Hostinger Business Web Hosting → Node.js Web App**, setelah pengguna membeli paket tersebut. Cloudflare Workers tetap tersedia sebagai alternatif yang sudah disiapkan, tetapi tidak diperlukan untuk menjalankan website/API pada Hostinger.

## Arsitektur

- **Hostinger Node.js**: satu aplikasi TanStack/Nitro untuk landing, dashboard, undangan dan `/api/commerce/*`; tidak perlu menjalankan dua port lokal 8080/8788 pada hosting.
- **Supabase**: data aplikasi serta ledger akun pembelian, password hash, sesi, pesanan dan entitlement. Migrasi yang sudah dilakukan tetap dipakai.
- **Cloudflare R2**: media/upload. Aset bawaan dalam folder public ikut paket website; tidak ada perpindahan media pelanggan dalam pekerjaan ini.
- **Midtrans Sandbox**: checkout dan notifikasi. Production belum diaktifkan.

`src/server.ts` meneruskan API ke `server/hostinger.mjs` hanya ketika `DEPLOY_TARGET=hostinger`. Handler memuat ulang ledger Supabase per request, menserialisasi pekerjaan API dalam proses dan memakai revision/CAS Supabase agar writer yang bersaing tidak menimpa transaksi. Login memiliki counter tersimpan privat di Supabase sehingga restart proses tidak menghapus batas percobaan. Pembatasan baca/tulis biasa tetap berlaku per proses.

## Pengaturan hPanel

Pilih website jenis **Node.js Web App**, bukan upload HTML statis atau hanya folder `.output/public`.

| Pengaturan | Nilai |
|---|---|
| Node | 22.19 atau lebih baru; Node 22/24 yang memenuhi syarat |
| Package manager | npm |
| Instalasi dependency | npm ci; build harus menyertakan devDependencies |
| Build | npm run build:hostinger |
| Start | npm start |
| Entry file bila diminta | .output/server/index.mjs |
| Paket output | .output (server dan public), bukan public saja |

Preset build adalah `node-server`. Server memakai port platform/PORT, dengan default Nitro 3000. Jangan mengatur COMMERCE_PORT=8788 atau menjalankan npm run dev pada hosting.

Hostinger menyediakan opsi subdomain sementara `hostingersite.com` saat domain belum ada. Gunakan **origin HTTPS yang benar-benar diberikan hPanel** sebagai COMMERCE_ORIGIN, tanpa path/trailing slash. Placeholder pada contoh konfigurasi harus diganti.

## Konfigurasi server

Contoh tanpa secret: `.env.hostinger.example`. Konfigurasi privat `.env.hostinger` sudah disiapkan dari konfigurasi proyek, termasuk token scheduler acak. File privat tidak boleh masuk Git/ZIP publik. Salin nilainya ke Environment Variables hPanel, bukan ke chat atau VITE_*.

Wajib:

- DEPLOY_TARGET=hostinger
- DATA_REPOSITORY=supabase
- COMMERCE_REPOSITORY=supabase
- PAYMENT_MODE=midtrans-sandbox
- COMMERCE_ORIGIN=origin HTTPS aktual
- SUPABASE_URL, SUPABASE_SECRET_KEY
- MIDTRANS_SERVER_KEY dan MIDTRANS_SIGNATURE_SECRET_KEY Sandbox
- APP_ADMIN_IDS dan SUPABASE_ADMIN_EMAILS untuk akun admin yang sudah ada

Notifikasi BI-SNAP: MIDTRANS_BI_PUBLIC_KEY, MIDTRANS_BI_PARTNER_ID, MIDTRANS_MERCHANT_ID. Nilai tersebut belum tersedia dan harus didapatkan dari pengaturan/proses integrasi Midtrans. Server Key/Client Key bukan pengganti public key notifikasi.

Media: R2_ACCOUNT_ID, R2_ACCESS_KEY_ID, R2_SECRET_ACCESS_KEY, R2_BUCKET, R2_PUBLIC_BASE_URL. Tambahkan origin HTTPS Hostinger yang sebenarnya pada CORS bucket untuk upload.

Aktifkan `TRUST_HOSTINGER_PROXY=true` hanya di belakang reverse proxy/CDN Hostinger. Kode memakai elemen terakhir X-Forwarded-For, bukan elemen pertama yang bisa dikirim klien. Gunakan Hostinger CDN saja untuk tahap ini; menumpuk proxy lain di depannya membutuhkan konfigurasi IP yang sesuai agar limit login tidak berlaku untuk seluruh pelanggan sekaligus.

## Webhook dan pemeriksaan berkala

Notifikasi klasik Midtrans:

```text
https://ALAMAT-HOSTINGER/api/commerce/webhook/midtrans
```

Base URL BI-SNAP memakai origin yang sama. Tiga path callback yang tersedia:

```text
/v1.0/transfer-va/payment
/v1.0/qr/qr-mpm-notify
/v1.0/debit/notify
```

Verifikasi seluruh payload BI-SNAP, pemeriksaan GET Status dan deduplikasi sama dengan adapter Workers. Pembayaran baru menyertakan order ID pada custom_field1 untuk mencocokkan transfer bank. Status query pada return URL tidak dijadikan bukti lunas.

Hostinger tidak perlu background worker yang terus hidup. Untuk pemeriksaan cadangan, jadwalkan HTTP POST pada Cron Jobs hPanel setiap lima menit:

```sh
curl --fail --silent --show-error -X POST -H 'X-Reconcile-Token: ISI_DARI_RECONCILE_TOKEN' https://ALAMAT-HOSTINGER/api/commerce/internal/reconcile
```

Gunakan token dari konfigurasi server, jangan taruh token pada query URL. GET atau request tanpa header yang benar ditolak sebelum memuat ledger. Endpoint memproses maksimal dua pesanan per panggilan dengan backoff dan tetap mengecek status resmi Midtrans. Notifikasi webhook tetap menjadi pemicu utama aktivasi, scheduler hanya cadangan.

## Status pekerjaan dan pengujian

- Migrasi Supabase sudah dilakukan sebelumnya: 18 pesanan, 7 akun, 2 sesi dan 10 entitlement; sumber lokal privat dipertahankan.
- Handler API, perlindungan login lintas restart, IP proxy, serialisasi dan otorisasi scheduler telah diuji; total 312 pengujian lulus.
- Typecheck dan build Hostinger lulus, metadata Nitro mengonfirmasi preset node-server.
- Login/checkout/sesi/verifikasi signature juga telah diuji pada runtime Workers sebelumnya; pembacaan Supabase nyata pada paket Workers berhasil.
- npm audit terakhir melaporkan 0 kerentanan setelah patch dependensi.
- Server Node Hostinger hasil build belum diuji melalui port/live hosting pada tahap ini. Menjalankan ulang server lokal tertahan pemeriksaan persetujuan otomatis karena batas penggunaan. Tidak ada deployment publik atau pembayaran nyata dilakukan.

Setelah upload, uji halaman utama, API config, login, upload, QRIS/VA Sandbox, webhook tanpa return pembeli, pemulihan QR lintas browser dan check-in. Baru setelah alur online ini lulus, siapkan mode pembayaran Production secara terpisah.

## Referensi resmi

- https://www.hostinger.com/support/how-to-deploy-a-nodejs-website-in-hostinger/
- https://www.hostinger.com/support/how-to-add-environment-variables-during-node-js-application-deployment/
- https://www.hostinger.com/support/1583465-how-to-set-up-a-cron-job-at-hostinger/
- https://www.hostinger.com/support/hostinger-cdn-visitor-ip-addresses-in-logs-and-analytics/
