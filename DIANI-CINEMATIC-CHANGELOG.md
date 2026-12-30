# Changelog Diani Cinematic — template ketiga

Disusun dari DIANI-CINEMATIC.md, arsip diani-template-3-patch.zip, arsip diani-cinematic-terpisah-patch.zip, dan kode proyek utama saat ini. Ini rekonstruksi catatan perubahan, bukan riwayat Git lengkap. Tanggal/commit yang tidak tersedia tidak dibuat-buat. Penyusunan laporan ini tidak mengubah kode aplikasi.

## Identitas

| Versi | Slug katalog | Jenis elemen | Komponen |
|---|---|---|---|
| Diani lama | pinvite-diani | template-pinvite-diani | PinviteDiani.tsx |
| Diani Cinematic, posisi ketiga | pinvite-diani-cinematic | template-pinvite-diani-cinematic | PinviteDianiCinematic.tsx |

Nomor tiga berarti urutan pilihan template. Tidak ada nama resmi PinviteDiani3.tsx. Dokumen ber-ID lama tetap merender Diani lama.

## Per file TS/TSX

| File | Status | Yang ditambahkan atau diperbarui |
|---|---|---|
| src/builder/templates/PinviteDianiCinematic.tsx | Baru | Komponen Cinematic terpisah: props/default, cover dan buka undangan, konten bergulir, navigasi section, mempelai, kisah, acara, dress code, galeri/lightbox, hadiah, musik dan mode editor. Kontrak backend untuk RSVP/ucapan disediakan; preview atau backend yang belum tersedia tidak melakukan pengiriman. |
| src/builder/templates/PinviteDiani.tsx | Dipulihkan | Diani lama dipulihkan agar tidak tertimpa. File sekarang masih byte-identik dengan snapshot invitation-canvas-main-coba sebelum Cinematic. |
| src/builder/templates.ts | Diperbarui | Menambahkan pinvite-diani-cinematic di posisi ketiga. build() menghasilkan template-pinvite-diani-cinematic; definisi lama tetap ada. |
| src/builder/types.ts | Diperbarui | Menambahkan tipe elemen Cinematic ke union ElementType agar dikenali TypeScript dan dokumen editor. |
| src/builder/registry.tsx | Diperbarui | Mendaftarkan elemen Template Diani Cinematic di kategori Wedding, data default kosong dan padding template nol. |
| src/builder/icons.tsx | Diperbarui | Memetakan ikon Sparkles untuk tipe Cinematic. |
| src/builder/store.ts | Diperbarui | Ukuran, estimasi tinggi, posisi dan normalisasi kanvas memperlakukan Cinematic sebagai template full-page. Pembaruan sinkronisasi server belakangan terpisah dari penambahan ini. |
| src/builder/RenderElement.tsx | Diperbarui | Mengimpor komponen baru dan memilihnya berdasarkan tipe Cinematic. Tipe lama tetap memakai PinviteDiani. Wrapper mengakomodasi scroll, ukuran penuh, padding dan interaksi editor. |
| src/builder/editor/FreeItem.tsx | Diperbarui | Mengizinkan pointer events untuk template full-page agar tombol/scroll internal dapat dipakai di kanvas. |
| src/builder/editor/RightPanel.tsx | Diperbarui | Panel properti mengenali tipe baru dan memakai defaultPinviteDianiCinematicProps. Perubahan isi ditulis ke node.props.data; default Diani lama tetap terpisah. |
| src/builder/editor/EditorShell.tsx | Patch awal | hydrate() hanya dipanggil ketika store belum hydrated, agar state yang sudah disiapkan tidak dimuat ulang. Ada pada patch awal, tidak diulang di patch pemisahan ID. |
| src/components/Templates.tsx | Diperbarui | Menempatkan kartu Cinematic di posisi ketiga landing dan mempertahankan Diani lama. Setelahnya sumber nama/gambar disatukan ke CATALOG serta harga ditambahkan. |
| src/components/public/InvitationRenderer.tsx | Diperbarui | Renderer publik/preview mengenali Cinematic sebagai template full-page. Dukungan Diani lama tetap ada. |
| src/lib/kb/catalog.ts | Diperbarui | Menambahkan slug, nama, kategori, deskripsi dan cover Cinematic pada urutan ketiga. Setelahnya cover diganti cuplikan asli /template-covers/pinvite-diani-cinematic.jpg. |
| src/lib/kb/contentFields.ts | Diperbarui | Model field pengguna memilih default Cinematic dan mendukung pengubahan teks/media yang tersedia, termasuk data acara bertingkat, sambil menjaga struktur/layout template. |
| src/lib/kb/contentMetadata.ts | Diperbarui | Memperluas sinkronisasi nama mempelai, tanggal dan venue onboarding ke data Cinematic tanpa mengganti tipe elemen lama/baru. |
| src/lib/kb/guestCover.ts | Diperbarui | Mengenali Cinematic sebagai komponen yang sudah memiliki sapaan tamu sendiri, sehingga backfill tidak menggandakan sapaan. |
| src/routes/u.$slug.tsx | Diperbarui | Preview /u/slug mengenali Cinematic pada jalur full-page/kanvas. Perubahan membaca workspace server dilakukan pada tahap berikutnya. |
| tests/repository.test.ts | Diperbarui | Menambahkan tes bahwa sinkronisasi metadata mempertahankan template-pinvite-diani dan template-pinvite-diani-cinematic sebagai jenis berbeda. Tidak semua tes proyek merupakan tes Diani. |

## CSS pendamping

src/builder/templates/PinviteDianiCinematic.css ditambahkan untuk styling yang terisolasi: panel/scroll internal, navigasi, lightbox, form, slideshow, responsive layout dan reduced motion. Komponen baru mengimpor CSS ini sendiri.

## Integrasi berikutnya yang juga memakai Cinematic

- src/components/landing/LandingDemo.tsx: lazy-load Cinematic untuk demo landing modern.
- src/routes/template-preview.$slug.tsx: cuplikan sampul melalui renderer asli untuk gambar kartu template.
- src/routeTree.gen.ts: diperbarui otomatis ketika route bertambah; bukan lokasi logika desain template.

Harga Rp99.000/Rp125.000, Guestbook Rp26.000, Xendit, Supabase, akun admin dan sinkronisasi workspace adalah perubahan tahap berikutnya pada aplikasi. Perubahan tersebut tidak semuanya berasal dari PinviteDianiCinematic.tsx.

## Bukti dan batasan

Komponen Diani lama dibandingkan dengan snapshot sebelum Cinematic dan masih identik. Arsip pemisahan ID juga dibandingkan dengan kode saat ini; ringkasannya ada di bawah. Catatan verifikasi historis DIANI-CINEMATIC.md menyebut TypeScript/build dan 18 tes pada tahap pemisahan. Itu angka historis, bukan jumlah tes proyek terbaru. Tes tidak diulang untuk penyusunan dokumen ini karena hanya dokumentasi yang ditambahkan.

## Perbandingan dengan patch pemisahan ID

| File TS/TSX | Kondisi kode sekarang |
|---|---|
| src/builder/RenderElement.tsx | Sama dengan arsip pemisahan |
| src/builder/editor/FreeItem.tsx | Sama dengan arsip pemisahan |
| src/builder/editor/RightPanel.tsx | Sama dengan arsip pemisahan |
| src/builder/icons.tsx | Sama dengan arsip pemisahan |
| src/builder/registry.tsx | Sama dengan arsip pemisahan |
| src/builder/store.ts | Sudah diperbarui lagi pada tahap berikutnya |
| src/builder/templates/PinviteDiani.tsx | Sama dengan arsip pemisahan |
| src/builder/templates/PinviteDianiCinematic.tsx | Sama dengan arsip pemisahan |
| src/builder/templates.ts | Sama dengan arsip pemisahan |
| src/builder/types.ts | Sama dengan arsip pemisahan |
| src/components/Templates.tsx | Sudah diperbarui lagi pada tahap berikutnya |
| src/components/public/InvitationRenderer.tsx | Sama dengan arsip pemisahan |
| src/lib/kb/catalog.ts | Sudah diperbarui lagi pada tahap berikutnya |
| src/lib/kb/contentFields.ts | Sama dengan arsip pemisahan |
| src/lib/kb/contentMetadata.ts | Sama dengan arsip pemisahan |
| src/lib/kb/guestCover.ts | Sama dengan arsip pemisahan |
| src/routes/u.$slug.tsx | Sudah diperbarui lagi pada tahap berikutnya |
| tests/repository.test.ts | Sudah diperbarui lagi pada tahap berikutnya |
