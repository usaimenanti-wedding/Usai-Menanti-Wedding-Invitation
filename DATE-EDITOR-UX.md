# Form tanggal undangan

Tanggal utama pada editor pelanggan dan editor konten kini menggunakan pilihan kalender, jam, serta pencarian zona waktu berdasarkan kota atau negara. WIB/WITA/WIT tetap tersedia, ditambah Kuala Lumpur, Singapura, Tokyo, Dubai, London, Sydney, New York, dan zona internasional lain yang didukung perangkat. Isian teknis Date Long, Date Short, Year, dan Target Date tidak tampil sebagai beberapa kolom terpisah pada bagian Tanggal.

Alur: pilih tanggal/jam → lihat ringkasan → tekan Terapkan tanggal → editor menyimpan otomatis. Nilai parsial atau tanggal tidak valid tidak disimpan selama pengguna sedang mengetik.

Perubahan memperbarui tanggal tampilan, timestamp hitung mundur dengan offset eksplisit, serta tanggal pendek/tahun yang dipakai template. Tanggal akad/resepsi yang sebelumnya mengikuti tanggal utama ikut diperbarui; acara pada hari berbeda tetap dipertahankan. Jam acara tetap diatur pada bagian akad/resepsi masing-masing. Tautan Google Calendar yang mengikuti tanggal lama ikut berpindah dengan durasi acara tetap; tautan kalender khusus tidak ditimpa.

Jika tanggal tampilan lama dan jadwal hitung mundur berbeda, form meminta pengguna memilih tanggal yang benar sebelum menyamakan keduanya. Tidak ada perubahan otomatis pada dokumen hanya karena editor dibuka.

Data acara parsial dari onboarding tetap digabung dengan bawaan template, agar isian tanggal tidak hilang dan nama tempat pelanggan tetap terjaga.

Verifikasi: seluruh 13 template memiliki satu pemilih tanggal utama. Pengujian mencakup offset WIB/WITA/WIT, tahun kabisat, masukan tidak valid, sinkronisasi tanggal, resepsi pada hari berbeda, kalender, dan data onboarding parsial. Komponen diuji di browser dengan memilih 20 Januari 2027, 09.30 WITA, lalu menerapkan perubahan; ringkasan dan nilai dokumen tersinkron. Pengujian browser menggunakan data sementara, tanpa mengubah undangan pelanggan; halaman pemeriksaan dihapus setelah selesai.

## Zona waktu internasional

Zona pilihan disimpan sebagai identitas IANA, misalnya `Asia/Kuala_Lumpur`, sehingga tidak tertukar dengan WITA walaupun offset UTC sama. Pilihan diwariskan ke editor pelanggan dan editor konten serta diizinkan oleh validasi penyimpanan server. Dokumen lama tanpa nama zona tetap dapat dibuka.

Offset hitung mundur dan Google Calendar dihitung sesuai tanggal acara, termasuk waktu musiman. Jam yang tidak ada saat pergantian musim ditolak dengan pesan yang jelas; jam yang terjadi dua kali menyediakan pilihan kemunculan pertama/kedua. Label tanggal tetap berbahasa Indonesia. Jam acara yang berupa teks tetap diedit pada bagian acaranya.

Pengujian tambahan mencakup seluruh 13 template, offset setengah/seperempat jam, pergantian musim, validasi server, dan zona perangkat berbeda. Di browser, memilih Kuala Lumpur dari pencarian Malaysia, menerapkan tanggal, dan memuat ulang form mempertahankan `Asia/Kuala_Lumpur`.

Referensi: [basis data zona IANA](https://www.iana.org/time-zones) dan [Intl.DateTimeFormat](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Intl/DateTimeFormat). Perhitungan mengikuti data zona waktu bawaan lingkungan aplikasi.
