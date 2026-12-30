# Integrasi Pinvite Minimalis — 4 November 2026

Sumber: PinviteMinimalis.tsx dari Reza. Ditambahkan di proyek invitation-canvas-main-payment yang sama. Semua template lama tetap tersedia.

Identitas: katalog `pinvite-minimalis`, elemen `template-pinvite-minimalis`, komponen `src/builder/templates/PinviteMinimalis.tsx`.

Koneksi yang diperbarui:
- builder/types.ts, registry.tsx, icons.tsx: tipe, default dan pilihan elemen editor.
- builder/templates.ts dan lib/kb/catalog.ts: template builder, kategori Minimalis, thumbnail dari screenshot sampul asli, halaman detail/pilihan template. Harga menggunakan aturan bersama Rp99.000 atau Rp125.000 total dengan Guestbook.
- builder/RenderElement.tsx, store.ts, editor/FreeItem.tsx: renderer, ukuran satu halaman penuh, scroll dan interaksi di canvas.
- editor/RightPanel.tsx: editor konten Pinvite dengan default Minimalis dan kontrol tambahan ayat, foto kutipan, kalender, photobooth serta video galeri.
- lib/kb/contentFields.ts: field konten nested, defaults, media untuk dashboard terkunci. contentMetadata.ts: pengisian nama/tanggal/acara dari onboarding. guestCover.ts: tidak menambah sampul tamu ganda.
- components/public/InvitationRenderer.tsx dan routes/u.$slug.tsx: render halaman publik penuh.
- routes/template-preview.$slug.tsx: preview asli dapat berpindah sampul/isi, tanpa mengirim RSVP.
- server/commerce.mjs: slug baru boleh dibeli. server/domain/application.mjs: konten pembelian Minimalis dikunci ke tipe Minimalis; tidak bisa ditukar dengan Diani.
- public/template-covers/pinvite-minimalis.png: screenshot asli sampul versi mobile.

RSVP dan ucapan pada undangan pelanggan yang diterbitkan memakai PublicActionsContext/GuestActions bersama, termasuk entitlement QR. Form bawaan sumber dinonaktifkan pada preview tanpa backend; contoh ucapan bawaan disembunyikan saat memakai aksi publik agar tidak bercampur ucapan tamu sebenarnya. Tidak ada koneksi Supabase langsung atau kredensial baru dalam template. Upload tetap memakai alur R2 yang sudah disiapkan.

Media demo masih merujuk Unsplash; musik default kosong. Pemilik perlu mengganti media contoh dan rekening demo sebelum menerbitkan undangan nyata. Konfigurasi R2, pembayaran produksi dan kredensial tidak diubah.

Validasi: TypeScript dan build produksi lulus; 89 tes lulus (34 repository, 23 infrastruktur termasuk kunci template Minimalis, 21 commerce, 7 media, 4 admin auth). Preview browser desktop/mobile 390px diperiksa; sampul→isi dan lightbox galeri berfungsi, lebar dokumen sama dengan viewport. Tidak melakukan pembelian atau mengubah data undangan nyata. Restart API yang sudah berjalan agar whitelist checkout baru dimuat.
