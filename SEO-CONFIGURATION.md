# SEO Usai Menanti

SEO halaman publik menargetkan Undangan Digital Pernikahan, Undangan Pernikahan Digital, dan Wedding Digital Invitation secara alami. Tidak ada jaminan peringkat atau waktu indeks.

## Aktivasi di domain utama

Sebelum build produksi, isi variabel publik berikut di lingkungan build (bukan hanya runtime Worker):

```dotenv
VITE_SEO_SITE_URL=https://usaimenanti.com
VITE_SEO_INDEXABLE=true
```

Domain utama yang ditetapkan adalah https://usaimenanti.com. Kode memakai domain tersebut secara bawaan; variabel build dapat menimpanya. Pilih satu versi www/non-www dan arahkan versi lainnya dengan redirect permanen di hosting. Jangan mengaktifkan indeks untuk staging, localhost atau situs pengujian pembayaran. Jika flag diatur false atau domain tidak valid, kode mengirim noindex dan robots memblokir crawl. Domain selain canonical juga selalu noindex dan robots memblokir crawl. Restart dev/rebuild setelah perubahan. Tidak ada rahasia di variabel VITE_.

## Yang disiapkan

- Judul dan deskripsi spesifik beranda, katalog dan detail template; canonical bersih tanpa parameter paket pembayaran.
- Open Graph, Twitter card, locale Indonesia dan gambar brand PNG 1200×630.
- JSON-LD Organization, WebSite dan Service di beranda, tanpa ulasan, harga atau rating yang direkayasa.
- robots.txt dan sitemap.xml dari server. Sitemap konservatif mencantumkan beranda/katalog; detail template ditemukan dari tautan HTML katalog. Undangan pribadi, checkout, dashboard dan preview tidak dimasukkan.
- Semua route selain marketing mendapat X-Robots-Tag noindex. Halaman error dan origin selain domain utama juga noindex. Perlindungan indeks bukan pengganti autentikasi.
- Sampel payment mekar-cerita-gratis noindex. Kredit template, data pelanggan dan akun tetap terpisah dari SEO marketing.

## Sesudah deploy

1. Buka `/robots.txt`, `/sitemap.xml`, beranda, katalog dan detail template pada domain asli. Periksa status 200 dan canonical domain utama.
2. Tambahkan Domain property di Google Search Console dan verifikasi DNS TXT sesuai nilai dari Google. Kode tidak dapat menggantikan kepemilikan DNS.
3. Submit `https://usaimenanti.com/sitemap.xml`. Gunakan URL Inspection untuk beranda/katalog, lalu Request indexing.
4. Uji JSON-LD dengan Schema Markup Validator/Rich Results Test. Organization/Service tidak menjanjikan rich result tertentu.
5. Pantau Pages, Performance dan Core Web Vitals. Tambahkan konten asli bermanfaat dan tautan dari kanal brand. Jangan membeli backlink atau menumpuk keyword.

Google dapat memilih judul/deskripsi berbeda dan memerlukan waktu untuk crawl. Tampilan Search Console belum dikonfigurasi dari proyek ini; belum ada submission atau deployment dalam pekerjaan ini.

Referensi: https://developers.google.com/search/docs/fundamentals/seo-starter-guide
https://developers.google.com/search/docs/crawling-indexing/sitemaps/build-sitemap
https://developers.google.com/search/docs/appearance/site-names
