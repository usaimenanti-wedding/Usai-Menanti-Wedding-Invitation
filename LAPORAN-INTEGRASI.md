> Pembaruan terbaru: Diani lama dipertahankan dan Diani Cinematic ditambahkan sebagai template ketiga. Lihat `DIANI-CINEMATIC.md`.

# Laporan integrasi undangan digital

Tanggal: 18 Oktober 2026. Pemilik: Reza, proyek pribadi, terpisah dari Satu Langkah.

## Hasil dan cakupan

Fondasi keluaran adalah `invitation-canvas-main`, bukan penggantian proyek dengan codebase riset. Ditemukan **33 file baru di riset, 20 file berbeda, dan 4 file hanya di utama** pada pohon `src/`; dua dari empat file hanya-utama adalah metadata `.DS_Store`. `comparison.json` merekam perbandingan awal tersebut. Pemeriksaan ini membandingkan isi file, bukan hanya nama/tanggal.

Template Diani, editor visual, aset, dan penyimpanan IndexedDB dipertahankan. Fitur riset yang baru ditambahkan meliputi login demo, katalog/detail template, rute publik dan personal tamu, panel admin dengan ringkasan/pengguna/detail/blokir akses, pengelolaan landing, workspace admin, data facade untuk dashboard, backfill nama tamu di cover, serta sinkronisasi editor dan undangan. Halaman dashboard yang sudah ada pada utama dilengkapi dependensi kode yang hilang, bukan ditulis ulang.

Tidak ada database produksi yang dihubungkan, kredensial sumber yang dibaca/digunakan, migrasi SQL yang dijalankan, pengiriman pesan, atau deployment. `.env`, node_modules bawaan ZIP, cache, dan metadata sistem tidak masuk paket hasil.

## Pemetaan fitur

| Fitur | Hasil |
|---|---|
| Landing | Dipisahkan dari dashboard; konten hero/section/announcement/WhatsApp dapat dikelola admin demo |
| Dashboard pengguna | Ringkasan, undangan, onboarding, editor isi, tamu, RSVP, ucapan, analitik, broadcast dan pengaturan memakai data demo |
| Admin | Panel terpisah; gate role dan pemeriksaan pada operasi lokal; editor kanvas memakai layout terpisah |
| Katalog | Template riset ditambah Diani utama; editor isi Diani mengenali nilai default, teks dan media |
| Preview | Context cover/content dan recipient dipertahankan; dukungan Diani ditambahkan |
| Undangan publik | Hanya status published; response memuat kolom publik; guest key memetakan nama tamu |
| Jalur `/u/$slug` lama | Renderer utama dipertahankan untuk workspace lokal, bukan redirect yang akan memutus halaman IndexedDB lama |
| RSVP & ucapan | Adapter lokal; RSVP tamu memperbarui status dan menolak kiriman ganda; ucapan hidden tidak tampil ke publik |
| Media cloud/OAuth | Sengaja tidak diaktifkan; error jelas untuk upload, login hanya fixture demo |
| Privat/password | Penyimpanan pengaturan ditolak dan pembacaan publik gagal tertutup sampai backend tersedia |

## Bug dan perbaikan

| Temuan | Perbaikan/status |
|---|---|
| Utama mengimpor modul `lib/kb` dan client Supabase yang tidak ada | Modul fitur diintegrasikan dan import runtime dialihkan ke adapter lokal; baseline menghasilkan 115 error TypeScript, hasil akhir nol |
| Ikon Diani hilang dari peta bertipe `Record<ElementType,...>` | Registrasi ikon, tipe, renderer, katalog dan kontrol editor Diani disatukan dengan elemen guest-name |
| Menyalin riset akan menghapus Diani dan menurunkan persistensi editor | Diani dipertahankan; `builder/store.ts` utama dan IndexedDB dipertahankan |
| Rute admin editor bertabrakan dengan layout baru | Satu file `admin_.editor.$id.tsx`, URL tetap `/admin/editor/$id`, dibungkus gate admin |
| Cache query dapat membawa data akun sebelumnya | Query dibersihkan dan router diinvalidasi pada perubahan sesi; pembacaan data juga memeriksa pemilik |
| Pemeriksaan akses hanya di UI tidak cukup | Adapter menguji role/pemilik untuk operasi lokal; fungsi admin memeriksa ulang. Ini tetap bukan boundary keamanan produksi |
| ID undangan atau pemilik dapat ikut dalam patch | Perubahan identitas/pemilik ditolak oleh adapter |
| Slug rute aplikasi/duplikat | Nama rute dicadangkan; uniqueness diperiksa pada penyimpanan lintas akun demo |
| Metadata onboarding tidak memperbarui template | Helper metadata menyelaraskan nama/lokasi/tanggal pada isi template tanpa mengubah posisi/layout |
| Diani tampil tanpa isian di editor pengguna | Model field mendukung Diani dan nilai default/nested event |
| IndexedDB lama dapat menimpa dokumen yang baru dimuat | Hydrate diselesaikan dahulu sebelum mengikat record ke editor; history/future direset saat mengganti dokumen |
| Autosave tertunda dapat hilang saat pindah halaman | Kedua editor menyimpan perubahan tertunda pada cleanup; error penyimpanan ditampilkan. Penutupan paksa browser tetap belum dijamin |
| Form RSVP bawaan template hanya menampilkan sukses lokal | Pada jalur publik baru, Delia/Diani mengarahkan ke form GuestActions yang menyimpan melalui adapter |
| RSVP tidak memperbarui guest dengan konsisten | Validasi guest/undangan dan perubahan status dilakukan dalam satu snapshot simpan lokal |
| Analytics tidak memuat periode pembanding penuh | Data 60 hari dimuat, bucket hari mengikuti hari kalender lokal dan total memakai rentang terpilih |
| Redirect login menerima karakter berisiko | Path eksternal, protocol-relative, backslash dan kontrol ditolak |
| Nama fungsi `useTemplate` memicu aturan hook | Diubah menjadi `chooseTemplate` karena merupakan handler biasa |
| Nomor WhatsApp fallback palsu | Tombol mengambang tidak tampil sebelum nomor dikonfigurasi |

## Arsitektur data dan batas keamanan

Fixture ada di `src/lib/data/seed.json`; adapter ada di `src/lib/data/client.ts`; facade fitur ada di `src/lib/kb/`. UI tidak mengimpor SDK Supabase. Tipe schema disalin sebagai tipe statis tanpa membentuk client jaringan. Dependensi SDK Supabase dihapus dari manifest. SDK Lovable OAuth, client server, service-role middleware, serta paket Drizzle/Postgres dari riset tidak ditambahkan.

Adapter menyimpan JSON ke localStorage dengan sesi per tab; perubahan memicu invalidasi query lokal dan notifikasi lintas tab. Kegagalan kuota tidak dilaporkan sebagai sukses. Akun fixture tidak memakai kredensial asli. Pendaftaran hanya membuat role user dan tidak menyimpan password.

**Ini prototipe lokal, belum aman untuk penggunaan multiuser nyata.** Isi localStorage dan role demo dapat dimodifikasi pemilik browser. Akses admin demo memang tersedia melalui akun fixture publik. Tautan publik hanya bekerja pada origin/browser yang sama, bukan lintas perangkat. Tidak ada sinkronisasi cloud, transaksi antar tab, rate limit, autentikasi server, RLS, atau penyimpanan media produksi.

Kontrak adapter menggunakan query builder lokal agar migrasi fitur tidak perlu menulis ulang seluruh UI. Implementasi internal masih memakai tipe dinamis pada sebagian operasi; untuk backend berikutnya, facade perlu dipertegas menjadi DTO domain dan endpoint tervalidasi. Tipe hasil query saat ini memakai skema baris penuh, belum memodelkan projection kolom secara ketat.

## Pengujian

| Pemeriksaan | Hasil |
|---|---|
| TypeScript awal proyek utama | Gagal: 115 diagnostik; log baseline disertakan |
| TypeScript hasil integrasi | Lulus `tsc --noEmit` |
| Tes repository otomatis | **17/17 lulus** dengan Node test runner dan transpiler TypeScript |
| Production build | Lulus Vite/TanStack/Nitro, termasuk bundle client dan server |
| Dependency tree | Instalasi berhasil; tidak ditemukan invalid peer. Ada 5 paket transitive opsional berstatus extraneous pada instalasi lokal; tidak dipaketkan dalam ZIP |
| Lint | **Belum lulus**: ✖ 2015 problems (1988 errors, 27 warnings). Mayoritas format Prettier, sisanya `any` dan peringatan hooks/refresh. Log lengkap disertakan; aturan tidak dinonaktifkan untuk mengklaim kelulusan |
| Browser | Landing, redirect login, login user, pembuatan Diani/onboarding, field Diani, autosave saat keluar, publikasi lokal, render publik, penolakan admin bagi user dan login admin terverifikasi |
| Audit CVE registry | Tidak dijalankan; keberhasilan dependency tree/build bukan bukti tidak ada kerentanan |

Tes otomatis mencakup akses anonim, CRUD/persistensi, isolasi dua pengguna, perubahan pemilik, role admin, self-block, akun diblokir, draft/publik, privasi fail-closed, slug, RSVP duplikat/guest salah, hidden wishes, fitur dimatikan, validasi pax/nama, atomic batch, cascade delete, kegagalan kuota, backfill cover, sinkronisasi metadata, serta pendaftaran tanpa eskalasi role. Tidak semua interaksi UI memiliki tes otomatis.

Lingkungan terverifikasi: Node 22.18.0; React 19.3.0; TypeScript 5.9.3; Vite 7.3.6; TanStack Router 1.170.36; TanStack Start 1.168.54; qrcode.react 4.2.0. Versi aktual dikunci pada `package-lock.json`. Versi manifest dasar utama dipertahankan; tidak menyalin upgrade konfigurasi Lovable atau paket database riset.

Build masih memberi warning bundler `use client`, ukuran chunk, dan konfigurasi eksternal tertentu. Warning tidak menghentikan build. Tidak dilakukan deployment atau pengujian adapter Cloudflare produksi.

## Risiko dan pekerjaan lanjutan

1. **Produksi/multiuser:** buat API server, sesi aman, authorization server per record, transaksi/constraint, rate limit, backup, dan kebijakan media sebelum memakai data nyata.
2. **Persistensi:** localStorage terbatas kuota dan tidak memiliki transaksi antar tab. IndexedDB editor tetap ada, tetapi penutupan tab/browser secara paksa dapat memutus autosave. Penanganan retry/offline queue belum lengkap.
3. **Media:** upload cloud menampilkan error; penggantian berkas pada editor pengguna belum operasional. Editor kanvas lokal tetap dapat memakai media lokal. URL aset eksternal dan font dapat gagal atau memerlukan verifikasi lisensi.
4. **Privasi:** pengaturan privat/password sengaja ditolak. Tidak ada proteksi password palsu yang dianggap aman.
5. **SSR/SEO publik:** data mock dibaca di browser, sehingga metadata sosial untuk undangan tidak tersedia sebagai payload server yang dapat diandalkan. Perlu endpoint publik server saat backend ditambahkan.
6. **Konten contoh:** identitas pasangan, foto, link kalender/Instagram/maps, akun hadiah, harga, klaim pemasaran dan testimoni masih fixture template. Beberapa field opsional Diani dan fitur promosi seperti photobooth/live streaming masih tautan contoh. Peninjauan konten diperlukan.
7. **Jalur lama:** workspace kanvas dan `/u/$slug` mempertahankan penyimpanan utama terpisah; ini belum otomatis menjadi undangan repository/publik baru. Form bawaan pada preview kanvas lama tetap bersifat demo.
8. **Kualitas kode:** lint belum bersih, beberapa `any` diwarisi dan sebagian berada di adapter kompatibilitas. Refaktor bertahap beserta tes component/E2E masih diperlukan.
9. **Statistik admin:** data ringkasan berasal dari fixture browser. Tanggal akun dan aktivitas historis belum menjadi audit trail nyata; detail aktivitas kosong dan signups harian belum dicatat.
10. **Cakupan verifikasi:** belum ada pengujian menyeluruh semua template/perangkat, unggah besar, aksesibilitas, load/performance, CVE, fuzzing JSON, atau skenario tab bersamaan. Tidak mengklaim bebas bug.

## Daftar perbedaan sumber dan keputusan

| File | Status awal | Keputusan |
|---|---|---|
| `src/builder/RenderElement.tsx` | changed | Fitur riset diintegrasikan, dukungan Diani utama dipertahankan |
| `src/builder/editor/FreeItem.tsx` | changed | Fitur riset diintegrasikan, dukungan Diani utama dipertahankan |
| `src/builder/editor/RightPanel.tsx` | changed | Fitur riset diintegrasikan, dukungan Diani utama dipertahankan |
| `src/builder/icons.tsx` | changed | Fitur riset diintegrasikan, dukungan Diani utama dipertahankan |
| `src/builder/registry.tsx` | changed | Fitur riset diintegrasikan, dukungan Diani utama dipertahankan |
| `src/builder/store.ts` | changed | Utama dipertahankan; IndexedDB tidak diturunkan ke localStorage saja |
| `src/builder/templates/PinviteDelia.tsx` | changed | Fitur riset diintegrasikan, dukungan Diani utama dipertahankan |
| `src/builder/templates/PinviteDiani.tsx` | main-only | Dipertahankan dari utama |
| `src/builder/templates.ts` | changed | Fitur riset diintegrasikan, dukungan Diani utama dipertahankan |
| `src/builder/types.ts` | changed | Fitur riset diintegrasikan, dukungan Diani utama dipertahankan |
| `src/components/BrandLogo.tsx` | changed | Diintegrasikan dari riset |
| `src/components/FloatingWA.tsx` | changed | Diintegrasikan dari riset |
| `src/components/Hero.tsx` | changed | Diintegrasikan dari riset |
| `src/components/SiteNav.tsx` | changed | Diintegrasikan dari riset |
| `src/components/Templates.tsx` | changed | Diintegrasikan dari riset |
| `src/components/admin/AccessToggle.tsx` | research-only | Diintegrasikan dari riset |
| `src/components/admin/AdminGate.tsx` | research-only | Diintegrasikan dari riset |
| `src/integrations/lovable/index.ts` | research-only | Tidak mengaktifkan integrasi cloud; diganti adapter/skema lokal |
| `src/integrations/supabase/auth-attacher.ts` | research-only | Tidak mengaktifkan integrasi cloud; diganti adapter/skema lokal |
| `src/integrations/supabase/auth-middleware.ts` | research-only | Tidak mengaktifkan integrasi cloud; diganti adapter/skema lokal |
| `src/integrations/supabase/client.server.ts` | research-only | Tidak mengaktifkan integrasi cloud; diganti adapter/skema lokal |
| `src/integrations/supabase/client.ts` | research-only | Tidak mengaktifkan integrasi cloud; diganti adapter/skema lokal |
| `src/integrations/supabase/cron-auth.ts` | research-only | Tidak mengaktifkan integrasi cloud; diganti adapter/skema lokal |
| `src/integrations/supabase/previewAuthStorage.ts` | research-only | Tidak mengaktifkan integrasi cloud; diganti adapter/skema lokal |
| `src/integrations/supabase/types.ts` | research-only | Tidak mengaktifkan integrasi cloud; diganti adapter/skema lokal |
| `src/lib/kb/admin.functions.ts` | research-only | Diintegrasikan lalu disesuaikan untuk data lokal dan perbaikan |
| `src/lib/kb/adminHooks.ts` | research-only | Diintegrasikan dari riset |
| `src/lib/kb/api.ts` | research-only | Diintegrasikan lalu disesuaikan untuk data lokal dan perbaikan |
| `src/lib/kb/catalog.ts` | research-only | Diintegrasikan dari riset |
| `src/lib/kb/contentFields.ts` | research-only | Diintegrasikan dari riset |
| `src/lib/kb/editorSync.ts` | research-only | Diintegrasikan lalu disesuaikan untuk data lokal dan perbaikan |
| `src/lib/kb/guestCover.ts` | research-only | Diintegrasikan dari riset |
| `src/lib/kb/hooks.ts` | research-only | Diintegrasikan dari riset |
| `src/lib/kb/messages.ts` | research-only | Diintegrasikan dari riset |
| `src/lib/kb/public.functions.ts` | research-only | Diintegrasikan lalu disesuaikan untuk data lokal dan perbaikan |
| `src/lib/kb/siteContent.ts` | research-only | Diintegrasikan dari riset |
| `src/lib/kb/types.ts` | research-only | Diintegrasikan dari riset |
| `src/routeTree.gen.ts` | changed | Diintegrasikan dari riset |
| `src/routes/$slug.tsx` | research-only | Diintegrasikan dari riset |
| `src/routes/$slug_.$guest.tsx` | research-only | Diintegrasikan dari riset |
| `src/routes/__root.tsx` | changed | Diintegrasikan dari riset |
| `src/routes/admin.editor.$id.tsx` | main-only | Digantikan admin_.editor.$id.tsx agar URL sama dan layout editor terpisah |
| `src/routes/admin.index.tsx` | changed | Diintegrasikan dari riset |
| `src/routes/admin.landing.tsx` | research-only | Diintegrasikan dari riset |
| `src/routes/admin.tsx` | research-only | Diintegrasikan dari riset |
| `src/routes/admin.users.$id.tsx` | research-only | Diintegrasikan dari riset |
| `src/routes/admin.users.index.tsx` | research-only | Diintegrasikan dari riset |
| `src/routes/admin.workspace.tsx` | research-only | Diintegrasikan dari riset |
| `src/routes/admin_.editor.$id.tsx` | research-only | Diintegrasikan dari riset |
| `src/routes/auth.tsx` | research-only | Diintegrasikan dari riset |
| `src/routes/index.tsx` | changed | Diintegrasikan dari riset |
| `src/routes/templates.$slug.tsx` | research-only | Diintegrasikan dari riset |
| `src/routes/templates.index.tsx` | research-only | Diintegrasikan dari riset |
| `src/routes/u.$slug.tsx` | changed | Renderer pratinjau utama dipertahankan; draft dibatasi ke admin demo |
| `src/start.ts` | changed | Utama dipertahankan; middleware auth cloud tidak diaktifkan |
