# Hening di Antara

Template independen kategori Cinematic, slug `hening-antara`, pasangan demo Rasyid & Humaira. Layout poster film, prolog editorial, ayat, profil, cerita, acara, album dan penutup tetap dipertahankan.

## Rangkaian foto terbaru

Semua foto aktif merupakan sesi solo di lokasi berbeda: Humaira di halaman batu tua dengan jendela lengkung dan tanaman rambat; Rasyid di perbukitan kebun teh berkabut. Tidak ada foto bersama atau bersentuhan pada sampul, prolog, cerita, profil, album, penutup maupun thumbnail. Penutup menggunakan lanskap tanpa orang.

Foto demo sintetis dibuat dengan **built-in image_gen**. Identitas, pakaian ivory Humaira dan potongan niqab di dahi dijaga menggunakan foto referensi seri sebelumnya. JPEG website dikodekan quality 86 dari hasil generasi.

## Aset dan prompt set

Instruksi bersama: fotografi dokumenter cinematic yang natural, olive/brown/ivory tertahan, cahaya lembut, grain halus, tekstur kulit dan kain, pose rileks. Pertahankan identitas Indonesia dari referensi. Humaira memakai abaya, khimar dan niqab ivory opaque; hanya mata terlihat, dengan lengkung kain rapat di atas mata yang konsisten. Tanpa kulit plastik, gestur kaku, teks atau watermark.

| Aset aktif di `public/template-media/hening-antara/` | Brief prompt |
|---|---|
| `humaira-courtyard-walk-v1.jpg` | Landscape 3:2, Humaira berjalan sendirian di halaman batu tua, figur penuh di sepertiga kanan, mata mengarah ke jalan dan tangan rileks. Dinding bertekstur, jendela lengkung dan tanaman rambat; ruang kiri untuk judul. Tidak ada pria atau lanskap kebun teh. |
| `humaira-courtyard-v1.jpg` | Portrait 4:5, Humaira sendiri di sisi ledge batu pucat pada halaman yang sama, framing pinggang ke atas, melihat cahaya lembut. Pertahankan identitas mata dan lengkung dahi niqab. |
| `rasyid-hills-walk-v1.jpg` | Landscape 16:9, Rasyid berjalan sendiri di perbukitan teh berkabut dengan cypress, jas cokelat dan kemeja ivory, satu tangan di saku, figur penuh di kanan. Tidak ada perempuan atau bangunan halaman batu. |
| `rasyid-v1.jpg` | Portrait 4:5, pria Indonesia dengan rambut hitam bergelombang, kumis/stubble ringan, bersandar santai di pagar kayu perkebunan, senyum kecil dan bahu rileks. |
| `landscape-solo-v1.jpg` | Edit lanskap seri sebelumnya: hapus seluruh figur dan rekonstruksi jalan batu, rumput serta bayangannya. Pertahankan bukit teh, kabut, cypress, foreground daun dan warna film. Tidak ada manusia. |

Thumbnail aktif: `public/template-thumbnails/hening-di-antara-v2.svg`, menggunakan foto solo Humaira dari rangkaian aktif dan tipografi poster asli.

## Kompatibilitas dan interaksi

Referensi demo lama yang dikenal diperbarui saat render ke sesi terpisah, termasuk pada draft yang sudah tersimpan. URL unggahan pelanggan tetap dipertahankan. Thumbnail demo versi lama juga diperbarui ketika katalog tersimpan digabungkan. Aset lama tetap menjadi arsip dan tidak dipakai rangkaian aktif.

Scroll halus, navigasi adegan, transisi pembuka, album geser, dialog foto dan reduced motion tetap tersedia. RSVP/ucapan memakai form terhubung server. Musik bawaan menggunakan berkas unggahan pengguna: Rey Mbayang — Di Sepertiga Malam (`public/template-audio/hening-antara/di-sepertiga-malam.mp3`). Diputar dari awal setelah tombol buka ditekan, berulang, dengan kontrol jeda/putar. Musik tetap dapat diganti dari editor. Nama, foto, cerita, keluarga, tanggal/zona waktu, acara, tautan Maps manual, rekening dan warna terkurasi tetap dapat dipersonalisasi.

Verifikasi perubahan sesi terpisah: 58 pengujian terkait lulus, termasuk render referensi foto lama dan preservasi unggahan pelanggan. Typecheck dan build Hostinger diperiksa. Tidak ada pembelian nyata atau deployment publik.

Pratinjau lokal: http://localhost:8080/template-preview/hening-antara
