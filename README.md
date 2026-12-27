# MADEOKA1STONE — Personal Portfolio
Website portofolio profesional I Made Oka Vivikananda, S.Kom.,
web developer dan wirausaha dari Sebatu, Bali, Indonesia.

## Live Website
- Indonesia: https://madeoka1stone.com/
- English: https://madeoka1stone.com/en/

## Featured Projects

### LPD Desa Adat Sebatu
Website resmi lembaga perkreditan desa dengan fitur:
- Content Management System (CMS)
- Pengelolaan konten dan alur persetujuan
- Simulasi keuangan
- Informasi Virtual Account nasabah
- Berita dan galeri
- Tampilan responsif
Status: Telah diserahterimakan dan dalam pemeliharaan teknis.
Website: https://lpdsebatu.or.id/

### RuangRupa Furniture
Website e-commerce furnitur dengan fitur:
- Katalog, pencarian, dan filter produk
- Keranjang dan pemesanan
- Akun pelanggan
- Ulasan produk
- Varian warna dan pengelolaan stok
- Dashboard admin
Status: Aktif dikembangkan sebagai proyek portofolio.
Demo: https://ruangrupa.pages.dev/
Source Code: https://github.com/MadeOka1stone/ruangrupa-furniture

## Proyek internal

Kostara dan Vika Mart ditampilkan sebagai studi kasus tanpa akses aplikasi, data operasional atau kode sumber.


## Portfolio Features
- Formulir permintaan proyek melalui WhatsApp dan email
- Pratinjau tautan LinkedIn dan WhatsApp
- Pengalihan 301 dari workers.dev
- Pelacakan klik CV dan kontak berdasarkan bahasa dan jenis tindakan, tanpa isi formulir
- Responsive web design
- Pilihan bahasa Indonesia dan Inggris
- Case study setiap proyek
- CV PDF bilingual
- Regenerasi CV otomatis
- SEO bilingual dan hreflang
- XML sitemap dan robots.txt
- Google Search Console
- Animasi dan optimasi performa
- Aksesibilitas keyboard

## Tech Stack
- HTML5
- CSS3
- JavaScript
- Node.js
- Cloudflare Workers
- Wrangler
- Playwright
- Git dan GitHub

## Performance
- Tampilan responsif pada layar 320–1440 px
- Optimasi gambar WebP
- Lazy loading
- Variable fonts
- LCP di bawah 2 detik berdasarkan pengujian simulasi

## Development

Gunakan Node.js 22 dan Google Chrome. Jalankan dari root proyek.

```bash
npm ci
npm run predeploy
npm run dev
```

Build menghasilkan CV ID/EN, halaman Inggris dan sitemap. Sumber halaman Indonesia ada di dist/index.html. Jalankan npm run cv atau npm run seo untuk membangun masing-masing bagian.

CV memakai foto profil publik secara default. Untuk memakai foto pribadi, simpan JPEG di private/cv.jpg dan jalankan CV_USE_PRIVATE_PHOTO=1 npm run cv di Git Bash. Foto akan tertanam dalam PDF. Periksa PDF sebelum mempublikasikannya.


## Deploy

Konfigurasi wrangler.jsonc memuat domain, aset dan Worker produksi. Gunakan akun Cloudflare yang berwenang. Simulasikan deploy setelah build dengan npx wrangler deploy --dry-run. Jalankan npm run deploy untuk membangun ulang dan menerbitkan situs. Untuk menyertakan foto pribadi dalam PDF publik, jalankan CV_USE_PRIVATE_PHOTO=1 npm run deploy.

Simpan kredensial, lampiran, foto sumber dan laporan di luar dist. Wrangler mengunggah seluruh isi dist.


## Connect with Me
- GitHub: https://github.com/MadeOka1stone
- LinkedIn: https://www.linkedin.com/in/madeoka1stone/
- Instagram: https://www.instagram.com/madeoka1stone/

## Author
I Made Oka Vivikananda, S.Kom.
Web Developer & Entrepreneur — Bali, Indonesia.
