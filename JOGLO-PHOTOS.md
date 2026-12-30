# Foto Joglo — 1 Desember 2026

Empat foto pasangan fiktif Indonesia dibuat menggunakan alat pembuat gambar bawaan. Busana ivory, batik sogan, blangkon, hijab dan melati dipertahankan konsisten di latar joglo generik. Foto bukan dokumentasi orang nyata.

Aset tersimpan pada `public/template-media/joglo/`: couple-v1.jpg, bride-v1.jpg, groom-v1.jpg, walk-v1.jpg. Cover katalog: `public/template-covers/joglo-indonesia-v1.jpg`.

Foto diterapkan pada cover data, panel samping, slideshow, profil, kutipan dan galeri. Nama, musik, tata letak dan fitur tetap mengikuti template sebelumnya. Typecheck lulus; preview desktop dan galeri ponsel diperiksa.

## Prompt final

Use case: photorealistic-natural. Create a premium yet honest Indonesian Javanese wedding photograph for a Joglo wedding invitation. Fictional attractive Indonesian couple age 27-32 with distinctive believable faces, not generic AI beauty models. Groom warm medium-brown skin, broad Javanese nose, slightly uneven natural toothy smile, expressive eyes, clean shaven; bride beautiful warm brown skin, softly rounded face, small cheek beauty mark, joyful natural eyes. Traditional coordinated ivory Javanese wedding clothes: groom ivory beskap, brown sogan batik jarik and understated dark brown blangkon; bride ivory embroidered kebaya, brown sogan batik skirt, elegant ivory hijab and subtle jasmine strand, tasteful makeup. Standing together relaxed, body turned gently toward each other, affectionate spontaneous smile. Authentic-looking generic timber joglo pavilion courtyard with aged teak carved doors and greenery, no specific real landmark. Portrait 4:5 framing from above heads to below knees, both faces in upper middle and fully visible, enough headroom for responsive crops. Soft cloudy daylight, realistic skin pores, fine flyaway details, subtle fabric wrinkles, restrained warm film color, documentary professional 50mm photography. No airbrushing, plastic skin, excessive bokeh, western facial features, text, watermarks, collage.

### bride

Use case: photorealistic-natural. Reference image is identity and clothing continuity reference. Create another photograph from EXACT SAME wedding session, same two Indonesian faces, same detailed ivory beskap and blangkon for groom, same ivory hijab jasmine embroidered kebaya and brown sogan batik for bride, same teak joglo courtyard, matching soft daylight and restrained warm film color. Individual waist-up portrait of ONLY the same bride, directly facing camera with relaxed genuine smile, hands holding small jasmine bouquet, no groom. Distinctive natural Indonesian features, realistic pores, asymmetry and fabric texture, documentary 50mm photography, no glamour retouch, no plastic skin, no text watermark collage. Portrait 4:5 unless wide scene requested.

### groom

Use case: photorealistic-natural. Reference image is identity and clothing continuity reference. Create another photograph from EXACT SAME wedding session, same two Indonesian faces, same detailed ivory beskap and blangkon for groom, same ivory hijab jasmine embroidered kebaya and brown sogan batik for bride, same teak joglo courtyard, matching soft daylight and restrained warm film color. Individual waist-up portrait of ONLY the same groom, directly facing camera with warm toothy smile, relaxed hands, no bride. Distinctive natural Indonesian features, realistic pores, asymmetry and fabric texture, documentary 50mm photography, no glamour retouch, no plastic skin, no text watermark collage. Portrait 4:5 unless wide scene requested.

### walk

Use case: photorealistic-natural. Reference image is identity and clothing continuity reference. Create another photograph from EXACT SAME wedding session, same two Indonesian faces, same detailed ivory beskap and blangkon for groom, same ivory hijab jasmine embroidered kebaya and brown sogan batik for bride, same teak joglo courtyard, matching soft daylight and restrained warm film color. Wide landscape photograph of the exact same couple walking hand in hand through the joglo courtyard, full body, natural candid smiles at each other, both in central half of frame with generous surrounding architecture. Distinctive natural Indonesian features, realistic pores, asymmetry and fabric texture, documentary 50mm photography, no glamour retouch, no plastic skin, no text watermark collage. Portrait 4:5 unless wide scene requested.



## Ornamen bunga

Ornamen vektor diperbarui dengan kelopak ivory bergradasi, urat kelopak, putik emas dan tangkai berdaun sage. Bunga berayun 8–10 detik, tangkai 11 detik, dan kelopak jatuh lebih lambat. Posisi dasar dipisah dari transformasi animasi agar rangkaian tidak bergeser. Reduced motion menonaktifkan gerak. Preview desktop dan ponsel diperiksa; transformasi animasi terverifikasi berubah.

## Pilihan final: Anggrek putih (02)

Bunga vektor sebelumnya diganti aset PNG transparan `public/template-media/joglo/orchid-corner-v1.png`. Anggrek Phalaenopsis ivory dengan urat kelopak, pusat emas dan daun sage, tersusun asimetris kiri atas dan kanan bawah foto. Animasi ayun 10–12 detik, reduced motion dihormati. Aset dibuat dengan alat gambar bawaan dari referensi konsep 02. Prompt: isolated transparent watercolor/gouache white Phalaenopsis orchid corner, three open flowers, green buds and two leaves, inverted L arrangement, ivory petal veins, golden labellum, no background/text/photo/frame.

Preview desktop dan ponsel 390×844 diperiksa; aset termuat dan animasi CSS aktif. Script template lolos pemeriksaan sintaks.

## Perapian proporsi anggrek

Anggrek atas diperbesar dari batas 165px menjadi 245px, mengikuti inset bingkai 640px. Foto diperbesar dari 360px menjadi 420px dan rangkaian bawah dari 58% menjadi 68–70%. Jarak judul, foto, dan kutipan ditata ulang untuk desktop dan ponsel. Animasi ayun dipertahankan. Preview 1280×720 dan 390×844 diperiksa.

## Nama dan musik

Nama pasangan menjadi Nawang Sekar Arum & Pramudya Adinata. Nama orang tua, monogram, kalender, contoh ucapan, metadata dan penerima hadiah disesuaikan. Lagu lokal You're Still The One dipasang pada public/template-media/joglo/youre-still-the-one.mp3, dimulai detik 3; loop kembali ke titik awal yang sama. Jeda melanjutkan posisi terakhir. Browser memverifikasi pemutaran awal 3.008552 detik dan tidak ada error audio; typecheck lulus.

## Scroll smooth

Scroll roda mouse diberi interpolasi berbasis waktu 85ms, dibatasi pada isi iframe undangan. Gestur sentuh tetap native. Input, zoom browser dan dialog tidak diambil alih. Sentuhan, pointer, keyboard, resize, halaman tersembunyi dan perubahan reduced-motion menghentikan animasi tertunda. Navbar mempertahankan smooth scroll native. Pemeriksaan simulasi progres, posisi akhir, pembatalan sentuh dan reduced motion lulus; navigasi bagian dan keyboard diperiksa di browser.
