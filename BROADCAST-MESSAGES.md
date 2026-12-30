# Pesan undangan personal

Halaman Broadcast menyediakan Formal, Hangat, Islami, Kasual, dan Custom. Redaksi Islami menggunakan `Allah ﷻ` alih-alih singkatan SWT. Formal tidak mengasumsikan acara selalu berupa resepsi.

Custom menerima bahasa pengguna tanpa mengubah ejaan atau susunan paragraf. Tombol isian otomatis menyisipkan `{nama_tamu}`, `{mempelai}`, `{tanggal}`, `{lokasi}`, dan `{tautan}` pada posisi kursor. Pratinjau, salin pesan, dan tautan WhatsApp memakai pembentukan pesan yang sama untuk setiap tamu. Penggantian dilakukan satu kali agar teks dari nama tamu tidak ditafsirkan ulang sebagai isian.

Jika isian tautan tidak disertakan, tautan personal ditambahkan di akhir pesan. Draf kosong tidak bisa disalin atau dibuka melalui tombol WhatsApp. Draf Custom disimpan di localStorage per ID undangan pada browser yang digunakan; belum disinkronkan antarperangkat. Ini hanya menyiapkan pesan: aplikasi tidak mengirim WhatsApp secara otomatis.

Pemeriksaan: pengujian simbol Arab dan penyandian WhatsApp, personalisasi beberapa penerima, bahasa bebas, paragraf, tautan cadangan, draf kosong, dan penggantian satu kali. Di browser, komponen sebenarnya diuji dengan menulis `Dear ` lalu menyisipkan nama tamu; pratinjau menjadi `Dear Nisa` dengan tautan personal. Halaman pemeriksaan sementara dihapus setelah pengujian; tidak ada pesan yang dikirim atau data pelanggan yang diubah.
