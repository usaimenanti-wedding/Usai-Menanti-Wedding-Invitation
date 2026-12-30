> Target utama kini Hostinger Business; lihat DEPLOYMENT-HOSTINGER.md. Dokumen ini dipertahankan untuk alternatif Cloudflare Workers.

# Deployment awal Usai Menanti ke Workers

Target tahap ini adalah **website pengujian online dengan Midtrans Sandbox**, belum pembayaran uang nyata. Domain awal menggunakan `https://kisah-berdua.<subdomain-akun>.workers.dev`.

## Yang telah disiapkan

- `workers/site.mjs`: website TanStack/Nitro dan API satu origin; route API/notifikasi masuk ke Durable Object.
- `workers/coordinator.mjs`: serialisasi perubahan ledger di seluruh lokasi Workers, tanpa bergantung pada satu proses Node lokal.
- `workers/rate-limit.mjs`: batas login terpisah dari pembacaan sesi, dengan counter yang bertahan ketika isolate dibuat ulang. IP berasal dari header Cloudflare, bukan X-Forwarded-For klien.
- `server/data/commerce-repository.mjs`: akun, hash password, sesi, pesanan, entitlement dan rekaman deduplikasi webhook disimpan di Supabase. Sesi menggunakan cookie HttpOnly, SameSite=Lax, Secure pada HTTPS.
- `server/http-handler.mjs`: handler Request/Response yang dipakai bersama oleh Node lokal dan Workers.
- `server/midtrans-bi.mjs`: verifikasi RSA-SHA256 atas seluruh payload, timestamp, Partner ID, merchant/nominal, replay dan pencocokan referensi provider. Status akhir tetap diperiksa ke API Midtrans menggunakan Server Key.
- `server/reconcile.mjs`: pemeriksaan berkala pesanan tertunda dan sinkronisasi Guestbook, termasuk ketika pembeli tidak kembali dari halaman pembayaran.

API tidak menggunakan `.commerce/data.json` pada Workers. Default berkas lokal dipertahankan hanya untuk pengembangan/test yang sengaja memilih mode file.

## Penyimpanan dan migrasi

Versi awal memakai envelope `data.commerce = {revision, data}` pada tabel **`kb_private_state` yang sudah ada dan hanya dapat diakses service_role**. Tidak diperlukan tabel publik atau pelonggaran RLS baru. Commit aplikasi dan ledger memakai RPC `kb_commit_state` dengan pemeriksaan revision. Revision ledger sendiri mencegah perubahan transaksi dari writer lain tertimpa; perubahan aplikasi dapat digabungkan tanpa menghapus ledger.

Ini desain tahap awal untuk volume kecil: satu koordinator dan satu dokumen privat, bukan database transaksi per-baris yang sudah dioptimalkan untuk skala besar. Backup, batas Supabase, ukuran dokumen dan latensi perlu dipantau ketika volume tumbuh. Worker tidak menggandakan data pelanggan ke Durable Object; storage DO menyimpan counter rate limit saja.

Migrasi pada proyek yang terhubung telah dijalankan: 18 pesanan, 7 akun, 2 sesi dan 10 entitlement. File asal tetap disimpan privat. `.env.commerce` lokal sekarang memilih `COMMERCE_REPOSITORY=supabase`. Jangan menambahkan `.env.commerce`, `.commerce/`, `.dev.vars`, atau file secrets ke Git/ZIP publik.

Untuk lingkungan lain:

```sh
npm run migrate:commerce
npm run migrate:commerce -- --apply
```

Hentikan API lokal sebelum `--apply`. Script menolak menimpa ledger tujuan yang berbeda. Akun/hash password, session hash, order IDs dan entitlement IDs dipertahankan; tidak ada reset password atau perubahan hak pembelian.

## Prasyarat lokal

Gunakan **Node 22.19 atau lebih baru** (Wrangler yang dipasang membutuhkan versi tersebut). Jalankan:

```sh
npm ci
node --test tests/*.test.mjs
npm run typecheck
npm run test:workers:runtime
npm run workers:check
```

Pengujian runtime menjalankan workerd dengan data tiruan lokal terpisah. Tidak menghubungi gateway atau membuat pembayaran nyata. `workers:check` hanya membangun dan melakukan dry-run; tidak mempublikasikan.

## Konfigurasi Cloudflare

1. Buat/hubungkan akun Cloudflare dan tentukan subdomain Workers akun tersebut.
2. Pertahankan nama Worker `kisah-berdua`, atau ubah `name` pada `wrangler.jsonc` sebelum deployment pertama.
3. Isi origin aktual, misalnya `https://kisah-berdua.nama-akun.workers.dev`. Jangan menyisakan `YOUR-SUBDOMAIN` atau localhost untuk origin deployment.
4. Simpan konfigurasi server sebagai secrets/bindings Cloudflare melalui dashboard atau Wrangler. Jangan memakai prefix `VITE_` untuk secret.

Konfigurasi wajib:

| Nama | Nilai/fungsi |
|---|---|
| COMMERCE_ORIGIN | Origin HTTPS workers.dev aktual, tanpa path/trailing slash |
| SUPABASE_URL | Project yang sudah berisi migrasi privat |
| SUPABASE_SECRET_KEY | Secret/service-role khusus backend |
| MIDTRANS_SERVER_KEY | Server Key **Sandbox** |
| MIDTRANS_SIGNATURE_SECRET_KEY | Signature Secret Key **Sandbox** |
| APP_ADMIN_IDS | UUID admin yang sudah diizinkan server |
| SUPABASE_ADMIN_EMAILS | Email admin yang memakai Supabase Auth |

`DATA_REPOSITORY=supabase`, `COMMERCE_REPOSITORY=supabase` dan `PAYMENT_MODE=midtrans-sandbox` sudah ditentukan dalam Wrangler. Workers menolak fallback ke berkas lokal, origin non-HTTPS dan mock pembayaran publik. `APP_ALLOWED_ORIGINS` tidak perlu diisi untuk deployment satu domain. Template `.dev.vars.example` adalah contoh untuk pengujian lokal, bukan secrets siap diunggah.

Untuk media, pindahkan konfigurasi R2 backend yang sudah ada: R2_ACCOUNT_ID, R2_ACCESS_KEY_ID, R2_SECRET_ACCESS_KEY, R2_BUCKET, R2_PUBLIC_BASE_URL. Atur CORS bucket untuk origin workers.dev yang sebenarnya agar upload browser berhasil.

Sebelum deployment, jalankan `npm run workers:preflight` memakai `.dev.vars` privat yang sesuai. Perintah ini memeriksa ledger Supabase, origin HTTPS dan public key BI-SNAP tanpa membuat pembayaran. Semua key harus sudah diisikan juga sebagai secrets pada Worker; `.dev.vars` tidak diunggah otomatis.

Setelah konfigurasi siap:

```sh
npx wrangler login
npm run workers:deploy
```

Deployment ini belum dijalankan oleh asisten. Login Cloudflare, secrets akun, dan penerbitan alamat publik masih harus dilakukan pada akun pemilik. Tidak diperlukan domain berbayar untuk tahap ini.

## Pengaturan Midtrans setelah ada URL publik

Notifikasi klasik:

```text
https://kisah-berdua.<subdomain>.workers.dev/api/commerce/webhook/midtrans
```

Untuk BI-SNAP, minta **public key notifikasi Midtrans**, Partner ID yang disepakati, dan Merchant ID. Simpan sebagai MIDTRANS_BI_PUBLIC_KEY, MIDTRANS_BI_PARTNER_ID dan MIDTRANS_MERCHANT_ID. Public key notifikasi adalah public key yang dibagikan Midtrans, bukan Client Key, Server Key atau public key merchant untuk request keluar.

Atur base URL notifikasi BI-SNAP ke origin Workers, sehingga Midtrans memanggil path:

```text
/v1.0/transfer-va/payment
/v1.0/qr/qr-mpm-notify
/v1.0/debit/notify
```

Jika memakai WAF, izinkan pengiriman notifikasi Midtrans pada path tersebut tanpa challenge browser. Jangan mematikan perlindungan seluruh situs. Periksa daftar IP resmi terbaru saat mengonfigurasi allowlist.

Snap baru menyertakan nomor order website pada `custom_field1`. Untuk notifikasi VA, field yang ditandatangani `additionalInfo.customField.1` menghubungkan order lokal ke referensi provider. Notifikasi QRIS/debit memakai `originalPartnerReferenceNo`. Field yang tidak disertai signature valid tidak boleh mengikat transaksi lain. Nominal sama saja tidak cukup.

Jangan menandai lunas berdasarkan `transaction_status` dalam URL callback. Notifikasi berulang tidak membuat entitlement atau pembayaran ganda. Notifikasi dengan error/konfigurasi belum lengkap menerima respons non-2xx agar tidak diam-diam dianggap selesai.

Cron lima-menit memeriksa pesanan tertunda secara terbatas dan dengan backoff. Jika ID provider belum pernah diterima melalui notifikasi yang sah dan GET Status memakai order ID mengembalikan 404, cron tidak menebak mapping transaksi. Konfigurasi BI-SNAP tetap wajib untuk alur transfer bank tersebut.

## Pemeriksaan online sebelum Production

- Login/logout, sesi tetap tersedia setelah redeploy dan akses admin dibatasi.
- Checkout Sandbox QRIS dan transfer bank; tutup tab pembayaran dan pastikan webhook tetap memperbarui pesanan.
- Upgrade Guestbook aktif pada invitation dan snapshot publik tanpa return pembeli.
- Kirim notifikasi duplikat serta status gagal/kedaluwarsa: tidak ada hak pembelian ganda atau aktivasi palsu.
- Tautan tamu custom lengkap dapat memulihkan QR yang sama di browser berbeda.
- Kamera check-in bekerja pada HTTPS dan scan ulang menunjukkan sudah check-in.
- Upload R2, preview mobile, serta public invitation dapat dibuka.

Mode Production belum ditambahkan/diaktifkan dalam pekerjaan ini. Jangan memasukkan Production key ke konfigurasi Sandbox.

## Referensi

- https://developers.cloudflare.com/workers/framework-guides/web-apps/tanstack-start/
- https://developers.cloudflare.com/durable-objects/
- https://developers.cloudflare.com/workers/runtime-apis/nodejs/crypto/
- https://docs.midtrans.com/reference/payment-notification-api
- https://docs.midtrans.com/reference/get-transaction-status
