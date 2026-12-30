# Diani lama dan Diani Cinematic terpisah

Paket ini memperbaiki paket sebelumnya yang mengganti komponen Diani lama.

| Versi | ID template / URL katalog | Tipe elemen tersimpan | Komponen |
|---|---|---|---|
| Lama: Pinvite — Diani & Dimas | pinvite-diani | template-pinvite-diani | PinviteDiani.tsx |
| Baru: Pinvite — Diani Cinematic | pinvite-diani-cinematic | template-pinvite-diani-cinematic | PinviteDianiCinematic.tsx |

Versi cinematic ditempatkan pada urutan ketiga pada landing, katalog pengguna, dan pilihan editor admin. Diani lama tetap tersedia. Komponen lama dipulihkan byte-identik dengan hasil integrasi sebelum penambahan cinematic (`invitation-canvas-main-coba`), sementara hasil perbaikan scroll/navigasi/galeri memakai file TSX dan CSS cinematic tersendiri.

Registrasi elemen, ikon, ukuran kanvas, renderer, editor properti, field pengguna, metadata onboarding, nama tamu dan kedua jalur preview mendukung kedua ID secara terpisah. Tidak ada perubahan ID otomatis pada undangan yang sudah disimpan: dokumen dengan ID lama tetap membuka Diani lama. Jika sempat membuat undangan cinematic memakai paket sebelumnya yang masih ber-ID lama, dokumen itu juga akan mengikuti Diani lama; buat undangan baru melalui pilihan cinematic untuk menggunakan versi baru.

Verifikasi: TypeScript lulus; build production lulus; 18 tes lulus. Ketiga daftar diperiksa memiliki ID unik dan cinematic tepat di posisi ketiga. Uji browser dari paket terdahulu tidak diulang pada pemisahan ID ini. Lint seluruh proyek tetap belum bersih sebagaimana laporan sebelumnya.

ZIP lengkap berisi proyek utama terbaru. Patch ditujukan untuk paket `invitation-canvas-main-diani-template-3.zip` dari balasan sebelumnya: ekstrak ke root proyek dan timpa file yang sesuai. File `PinviteDiani.css` dari paket sebelumnya kini tidak dipakai; cinematic mengimpor `PinviteDianiCinematic.css` sendiri.

Data tetap JSON/mock lokal; tidak menambahkan database atau kredensial produksi. Ikuti README untuk menjalankan proyek.

Catatan per file TS/TSX tersedia pada [DIANI-CINEMATIC-CHANGELOG.md](DIANI-CINEMATIC-CHANGELOG.md).
