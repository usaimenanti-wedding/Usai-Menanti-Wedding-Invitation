# Satu Tim — Farhan & Talitha

Template baru `satu-tim` di proyek invitation-canvas-main-payment. Elemen: `template-satu-tim`. Template lain dipertahankan.

## Desain dan integrasi
- Konsep album prewedding sinematik yang disetujui pengguna. Biru jersey, navy, ivory, garis putih tipis. Bukan layout koran.
- Tiga foto pasangan fiktif Indonesia dibuat menggunakan image generation bawaan berdasarkan referensi Jersey Persib.webp pengguna. Referensi dipakai untuk pakaian, bukan identitas model iklan.
- Foto landscape untuk desktop, portrait khusus ponsel, dan candid untuk album. Aset di public/template-photos/satu-tim dikompresi JPEG untuk pengiriman lebih ringan; hasil asli tetap di folder generated_images Codex.
- Cover layar penuh, foto berlapis, monogram otomatis, nama tamu tunggal, ayat, profil, cerita, acara, galeri lightbox, RSVP, amplop opsional, dan navbar bawah.
- Parallax ringan dan kemunculan teks saat scroll; preferensi reduced motion dihormati. Scroll berada di wadah undangan agar tidak menggerakkan background preview.
- Registry, katalog, renderer, ukuran kanvas, editor konten/media, whitelist checkout, dan validasi template pembelian telah dihubungkan.
- Harga sistem tetap Rp99.000 atau Rp125.000 total dengan Guestbook QR. Tidak ada pembayaran produksi yang dijalankan.
- Tombol RSVP mengarahkan ke formulir tamu platform saat undangan diterbitkan; preview menonaktifkan pengiriman. QR mengikuti fitur Guestbook platform.
- Musik dapat ditambahkan lewat editor. Tidak memasukkan lagu baru secara otomatis.

## Verifikasi
- TypeScript dan build produksi lolos.
- 36 tes repository dan 50 tes commerce/infrastructure lolos. Dua tes baru memeriksa harga dan penolakan pergantian template pembelian Satu Tim.
- Browser diperiksa pada desktop 1280px, tablet 820px, dan ponsel 390px. Tidak ada overflow horizontal pada tablet/ponsel. Background halaman tetap pada scroll 0 ketika undangan dinavigasi.
- Pembukaan cover, navigasi antarbagian, galeri, foto berikutnya, dan penutupan modal diuji.
- Masalah import font CSS ditemukan saat pengembangan dan diperbaiki dengan stylesheet font yang dimuat dari komponen.

## Batasan dan konten demo
- Lokasi acara berupa placeholder yang harus diisi melalui editor. Nama dan cerita adalah contoh.
- Font Google Fonts memerlukan jaringan; tersedia font cadangan. Album masih dapat dibaca tanpa font eksternal.
- Pembayaran, publikasi, penyimpanan RSVP, dan QR produksi tidak diuji dengan kredensial produksi.
- Foto dibuat AI; bukan dokumentasi pasangan nyata atau pemotretan resmi Persib. Detail kecil jersey dalam generasi merupakan interpretasi referensi.

## Prompt foto (image generation bawaan)
1. Hero: natural documentary prewedding photograph; fictional Indonesian couple aged 27–30, both wearing blue Persib Asia version jersey from the user's reference, woman ivory hijab/undersleeves/skirt, man charcoal trousers; genuine smiles, tree-lined neighborhood football pitch, golden hour; couple on right with negative space left, landscape 3:2; preserve blue tonal motif, piping, chest crest and sponsor; no store ad, overlays, or glamour retouching.
2. Candid: same fictional identities and exact same outfits using hero as reference; sit together on low aged concrete boundary, laughing; medium shot, landscape 3:2, naturally textured skin, golden hour.
3. Portrait: same identities and outfits using hero as reference; walking hand in hand, looking at one another; full length portrait 2:3 with generous headroom; natural documentary photo without collage or text overlays.


## Revisi detail jersey — 1 Desember 2026
- Mengganti referensi foto aktif dengan hero-detail-v3.jpg, candid-detail-v2.jpg, dan walk-detail-v2.jpg. Foto sebelumnya disimpan sebagai cadangan.
- Edit memakai image generation bawaan, dengan target foto lama, screenshot lambang PERSIB yang diberikan pengguna, dan foto produk jersey sebagai referensi. Foto hero menjalani dua putaran perbaikan.
- Prompt edit: koreksi hanya detail cetakan jersey pada kedua orang; tulisan PERSIB, bidang kuning/hijau, tembok hitam, garis air biru-putih, tepi perisai, paw/KELME dan panel Indomie. Pertahankan identitas pasangan, pose, hijab, latar, cahaya, komposisi, serta warna biru. Gunakan bentuk geometris logo referensi dan perspektif kain, bukan pseudo-logo.
- JPEG revisi memakai kualitas 92 untuk mempertahankan detail cetakan. Nama aset dan cover diberi versi baru agar cache browser tidak menampilkan foto lama.
- Browser memverifikasi foto desktop dan portrait ponsel berhasil dimuat. TypeScript lolos; build diperiksa kembali.
- Batasan: hasil generatif lebih jelas, tetapi belum merupakan reproduksi logo identik 1:1. Akurasi geometris absolut memerlukan komposit logo asli secara presisi, bukan menggambar ulang lewat generasi gambar.


## Revisi penerapan badge natural
- Foto aktif: hero-natural-v4.jpg, candid-natural-v4.jpg, walk-natural-v4.jpg. Versi terdahulu dipertahankan.
- Prioritas koreksi: ukuran, posisi, siluet luar dan penerapan material mengikuti foto produk jersey, sementara logo resolusi besar hanya menjadi rujukan detail internal.
- Prompt image generation bawaan: edit badge lokal saja; pertahankan footprint badge awal, jangan memperbesar atau menambahkan bevel/halo/bayangan stiker; ikuti perspektif dan kelengkungan dada, lipatan kain, warna cahaya, tekstur serta softness foto. Pertahankan orang, pose, ekspresi, pakaian, latar dan komposisi.
- Foto desktop dan portrait berhasil dimuat dalam preview browser. Cover katalog diperbarui. TypeScript diperiksa. Batasan reproduksi generatif yang dicatat pada revisi sebelumnya tetap berlaku.


## Retouch non-generatif logo asli (v5)
- Atas persetujuan pengguna, keenam badge kini memakai gambar logo sumber yang sama, bukan hasil penggambaran ulang AI. Sumber dipisahkan dari latar abu-abu berdasarkan kontur hitam perisai; bintang yang terpotong di luar perisai tidak ikut dipakai.
- Detail internal mengikuti sumber asli: tulisan PERSIB, bidang hijau tanpa titik tambahan, benteng hitam, dan susunan ombak zigzag biru-putih.
- Setiap badge dipetakan dengan transformasi perspektif tersendiri. Paparan, saturasi, dan tekstur halus disesuaikan terhadap kain. Tidak ditambahkan bevel atau bayangan stiker.
- Penggantian badge disimpan sebagai PNG lossless: hero-crest-original-v5.png, candid-crest-original-v5.png, walk-crest-original-v5.png.
- Pemeriksaan piksel memastikan area di luar mask retouch identik dengan foto sebelum retouch. Identitas, pose dan latar tetap berasal dari foto sebelumnya.
- Pembesaran sebelum/sesudah diperiksa untuk keenam badge. Browser memastikan gambar desktop dan portrait ponsel terhubung ke aset v5. TypeScript lolos.
- Batas resolusi foto tetap berlaku saat logo kecil diperbesar; bentuk sumber kini tidak lagi ditafsirkan ulang oleh generator. Warna dan proporsinya mengalami transformasi fotografis agar menyatu pada jersey.


## Interaksi, cover, dan ucapan (v6)
- Cover dan hero kini rata kanan di kolom teksnya, termasuk nama pengantin, tanggal, nama tamu dan tombol. Tipografi, jarak, garis pembatas, dan tombol dirapikan. Foto retouch v5 tetap digunakan.
- Scroll wheel memakai interpolasi berbasis requestAnimationFrame, tetap berada dalam wadah undangan, dan bisa dihentikan oleh sentuhan/pointer/keyboard. Input, textarea, dialog galeri, serta daftar ucapan mempertahankan perilaku scroll native. Preferensi reduced motion menggunakan scroll native.
- Navigasi bagian tetap smooth; ditambahkan indikator progres baca, animasi masuk cover, gerak panah tombol, hover album, dan parallax ringan.
- Bagian Ucapan & Doa masuk ke alur scroll template. PublicInvitationPage menyediakan komponen GuestActions yang sama melalui context; untuk template Satu Tim komponen ini dipasang satu kali di dalam template, tanpa duplikasi formulir di luar undangan.
- Formulir publik tetap memakai applicationApi/dataClient yang sudah ada, termasuk daftar ucapan, RSVP, serta entitlement Guestbook QR. Template tidak menambahkan akses Supabase sendiri.
- Preview menampilkan formulir ucapan yang dapat diisi untuk mencoba tampilannya, dengan tombol pengiriman dinonaktifkan dan keterangan jelas. Pengaturan wishesEnabled/rsvpEnabled tetap dihormati pada undangan publik.
- Formulir ucapan publik memperoleh label aksesibel, batas panjang input, indikator memuat, dan pesan/coba-ulang ketika daftar ucapan gagal dimuat.
- Pemeriksaan browser: cover rata kanan, 390px tanpa overflow horizontal, menu Ucapan menuju section, input preview dan tombol nonaktif, wheel menggerakkan root undangan sementara pageScroll tetap 0, galeri dapat dibuka/ditutup.
- Verifikasi: TypeScript dan build; 36 tes repository, 50 tes commerce/infrastructure, serta 3 tes render UI template (npm run test:satu-tim) lolos.
- Pengiriman ucapan produksi belum dijalankan menggunakan akun atau database produksi. Integrasi memakai jalur penyimpanan publik yang sudah tersedia.


## Koreksi alignment cover
Atas koreksi pengguna, teks cover dan hero diubah menjadi rata kiri pada desktop dan ponsel, termasuk nama, tanggal, nama tamu dan tombol.


## Nama dan musik baru
- Nama pasangan default menjadi Farhan Aditya Kusuma & Talitha Zahra Maharani. Orang tua Farhan: Jatmiko Kusuma & Sekar Wening. Orang tua Talitha: Damar Pranoto & Raras Puspitasari.
- Katalog, registry, nama template dan cover diperbarui. Slug satu-tim tetap dipertahankan agar identitas pembelian stabil.
- MP3 pengguna disalin persis tanpa konversi ke public/template-audio/satu-tim/ini-abadi.mp3 (hash sumber dan salinan sama). Judul: Yura Yunita & Perunggu — Ini Abadi (Live Session).
- Musik mulai dari awal setelah tombol Buka Undangan, memakai audio lokal dan dapat dijeda/diputar. Tidak menggunakan YouTube.
- Browser memverifikasi audio playing=true, readyState=4, currentTime bertambah dan error=null; tombol jeda berfungsi. Nama lengkap dan keluarga baru tampil pada bagian mempelai. TypeScript dan 3 tes UI template lolos.


## Daftar ucapan dan contoh preview
- Menambahkan empat contoh ucapan: Naufal & Annisa, Rizky Pradana, Alya Safitri, dan Keluarga Wicaksana. Semua diberi label contoh dan hanya ditampilkan pada preview/editor, bukan sebagai ucapan palsu pada undangan publik.
- Daftar ucapan tampil di dalam bagian Ucapan & Doa template. Pengiriman publik memakai komponen GuestActions yang sudah terhubung melalui context; daftar diperbarui ulang setelah pengiriman berhasil pada jalur API maupun dataClient.
- Respons server untuk ucapan diurutkan terbaru lebih dahulu, tanpa mengubah snapshot undangan. Daftar publik diberi aria-live untuk pembaruan yang aksesibel.
- Tes render memastikan contoh muncul di preview dan tidak ikut tampil ketika formulir publik dipasang. Tes infrastructure menambahkan dua ucapan lalu memverifikasi keduanya dapat dibaca, dengan ucapan terbaru di urutan pertama.
- Verifikasi: TypeScript, 3 tes UI template, 26 tes infrastructure, dan pemeriksaan browser daftar empat contoh. Pengiriman produksi tidak dijalankan.


## Gallery pose variation — 3 December 2026
The original hero remains. Gallery photo 2 now uses seated-quiet-v6.jpg, with a quiet seated moment and the groom adjusting his watch. Photo 3 uses run-straight-v6.jpg: both jog upright toward the camera, the bride slightly ahead, with restrained expressions. Both are generated edits using the existing couple and jersey references. The profile section retains the original walking photograph.
Validation: TypeScript, Satu Tim UI tests, and production build.


## Long shot revision
Replaced only the running gallery photo with public/template-photos/satu-tim/run-longshot-v7.jpg. Built-in image generation edit, identity references: approved hero-v5 and walk-v5. Prompt: same Indonesian couple and Persib clothing, distant portrait long shot, complete bodies about 40–45% frame height, upright gentle chase toward camera, natural spontaneous expressions and skin texture, open football field. Other photos remain unchanged.


## Forward-facing revision
Asset: public/template-photos/satu-tim/run-forward-v8.jpg. Built-in image edit. Prompt: change only both head orientations and gaze to face forward along the running direction, preserving the approved long-shot composition, couple references, clothing, scene and relaxed smiles. Replaces the third gallery image.


## Facial detail revision
Asset: public/template-photos/satu-tim/run-face-detail-v9.jpg. Built-in image edit. Prompt: refine the two faces against approved hero and walking identity references, preserve distinct eyes, nose, cheeks, natural teeth, hairline and fine skin texture; keep both facing forward and preserve distant composition, running pose, clothing and scene. Saved with minimal JPEG compression.


## 5 December — readable faces
Asset: public/template-photos/satu-tim/run-clear-faces-v10.jpg. Built-in image generation edit using the approved hero as identity anchor and v9 for scene. Prompt: rephotograph the same couple jogging forward, both facing ahead, clear natural facial structure, eyes and teeth; full body with less empty canopy so faces receive more image detail; preserve Persib clothing and football field. Output intentionally uses closer full-body framing instead of the previous very distant composition.


## Identity and spacing revision
Asset: public/template-photos/satu-tim/run-identity-spacing-v11.jpg. Built-in image edit. Prompt: use approved hero-v5 and walk-v5 as definitive facial identity anchors, correct running-photo facial drift, preserve natural Indonesian facial geometry and texture, both facing forward; move groom about 1.5 metres behind bride, upright relaxed jogging, same Persib clothing and field. Facial consistency remains approximate rather than exact.


## Wider running composition
Asset: public/template-photos/satu-tim/run-wide-identity-v12.jpg. Built-in image edit. Prompt: approved hero and walking photographs as exclusive identity references, correct facial drift especially female cheeks/jaw/smile, both looking forward, groom remains behind; camera farther away with more field around full bodies. Exact facial identity is not guaranteed; resemblance remains approximate.


## Unselected original-reference candidate
public/template-photos/satu-tim/run-original-reference-candidate-v13.png was generated using only approved hero-v5 and walk-v5. Built-in image edit prompt: preserve exact original facial identity, gentle upright jogging toward camera, groom 1.5m behind, moderate full-body distance and sharp natural faces. Candidate is NOT used in template: female facial identity still differs.
