# Rencana migrasi v2

Tujuan akhir: **Odoo 12, modul web kustom** (dikonfirmasi Rendi 29 September 2026).
Semua keputusan teknis di bawah mengikuti itu. Audit dilakukan pada `index.html`.

## Yang disediakan Odoo 12 di frontend, jadi tidak perlu dihilangkan

| Komponen | Versi di Odoo 12 | Konsekuensi untuk mockup ini |
| --- | --- | --- |
| Bootstrap | 4.1 | markup kita sudah Bootstrap 4.2, **tidak perlu naik ke 5**; `data-toggle` tetap benar |
| jQuery | 3.3 | selalu ada di `web.assets_frontend`; melepasnya dari mockup hanya meringankan mockup, bukan Odoo |
| Stylesheet | SCSS | tulis CSS baru sebagai SCSS ber-prefix `tf-`, taruh di `static/src/scss/` |
| Ikon | Font Awesome **4.7** | mockup sudah lepas dari FA: sprite Tabler `assets/icons/tf-icons.svg` + `.tf-i`, tidak bentrok dengan FA 4.7 Odoo (langkah 8) |
| Grid snippet | `.container` > `.row` > `.col-lg-*` | editor website Odoo membutuhkannya untuk mengatur kolom. **Kelas grid Bootstrap di konten harus dipertahankan**, bukan dihapus |
| Carousel | Bootstrap carousel | Swiper tidak dibundel; tambahkan sebagai aset modul bila tetap dipakai |
| JS perilaku | `website.content.snippets.animation` | skrip vanilla `tf-nav.js` tetap jalan sebagai aset biasa; bungkus sebagai widget Odoo hanya bila perlu ikut hidup di editor |

## Keputusan teknologi

| Hal | Keputusan | Alasan |
| --- | --- | --- |
| Framework JS | **Tidak pakai** | Halaman Odoo dirender server-side lewat QWeb. SPA akan dibuang saat porting. |
| Bootstrap | **Tetap versi 4** | Odoo 12 memakai Bootstrap 4.1. Markup sekarang sudah 4.2, porting ke QWeb nyaris mekanis. |
| Grid kustom | **Jangan** | Editor snippet Odoo bergantung pada grid Bootstrap. |
| Stylesheet | **SCSS dengan prefix `tf-`** | Odoo 12 memakai SCSS. Prefix mencegah tabrakan dengan kelas `o_*` Odoo. |
| jQuery | **Tidak dipakai kode baru** | Kode `tf-*` vanilla supaya tidak bergantung urutan muat; jQuery Odoo tetap ada di samping tanpa konflik. |
| Ikon | **Tabler Icons, SVG sprite** | Satu library; tidak bentrok dengan FA 4.7 Odoo 12; 10 KB, tanpa webfont. |
| Struktur halaman | **Per blok, bukan halaman utuh** | Odoo merakit halaman dari snippet. Satu blok jadi satu snippet. |

## Pemisahan aset

```
assets/          <- stack baru, tumbuh seiring migrasi
  css/  tf-base.css        token warna/font + .tf-container (dipakai semua halaman)
        tf-layout.css      chrome bersama: header, mega menu, pencarian, akun,
                           sheet mobile, bottom nav, chat, delivery bar, footer
        tf-products.css    kartu produk, flash sale, panah Swiper (dari custom/flashsale.css)
        home-modern.css    section khusus homepage
        my-account.css · info-page.css
  js/   tf-nav.js          perilaku chrome (vanilla, tanpa jQuery/Bootstrap)
        mobile-nav.js      isi sheet mobile (vanilla)
        tf-app.js          konten homepage: countdown, Swiper, ikon produk
  icons/ tf-icons.svg       sprite Tabler (56 simbol) + README.md
  vendor/                  (disiapkan untuk self-host Swiper & Font Awesome)
css/  js/        <- stack lama, menyusut sampai habis
  css/bootstrap.min.css   Bootstrap 4.1.3 murni, tiruan bundle Odoo 12 (bukan bagian tema lama)
```

Urutan muat di halaman v2: `tf-base.css` → `tf-layout.css` → `tf-products.css` → stylesheet halaman.
Halaman baru cukup menyalin blok `<header>`, sheet, chat, bottom nav, dan `<footer>`
dari `index.html` lalu memuat ketiga berkas itu.

## Peta ketergantungan (diperbarui 30 September 2026, sesudah langkah 7)

`index.html` sekarang memuat (halaman info: hanya `bootstrap.min.css` + `tf-base` + `tf-layout` +
`info-page.css` + `tf-nav.js` + `mobile-nav.js`; `my-account.html`: seperti index, ditambah
`my-account.css` dan `bootstrap-datepicker`):

| Berkas | Status | Alasan masih ada |
| --- | --- | --- |
| `assets/*` (123 KB) | stack v2 | header, chrome, kartu produk, konten homepage |
| `css/bootstrap.min.css` (137 KB) | tiruan Odoo | Bootstrap 4.1.3 murni: grid `.container` / `.row` / `.col-*`, reboot, `.img-fluid`; di Odoo 12 sudah ada di `web.assets_frontend` |
| `js/jquery.min.js` + `popper` + `bootstrap.min.js` (364 KB) | tiruan Odoo | menjalankan dua modal Bootstrap 4; di Odoo 12 digantikan bundle `web.assets_frontend` |

Yang sudah lepas dari `index.html`: `css/style.css` (tema lama 331 KB, langkah 5), `css/custom.css` + `css/flashsale.css` (langkah 6), Font Awesome 6 CDN (langkah 8), `main.js`, `custom.js` (diganti `tf-app.js`),
owl carousel, AOS, magnific popup, stellar, scrollax, waypoints, animateNumber,
datepicker, timepicker, jquery-migrate, google-map, animate.css, flaticon,
icomoon, ionicons, open-iconic, Material Design Icons.

`js/main.js` dan `js/custom.js` **tidak diubah** dan tetap dipakai halaman lama.
Catatan bug lama di `main.js` baris 1031: `document.getElementById('test').onclick`
melempar error di setiap halaman yang tidak punya `#test`, dan menghentikan sisa
skrip di bawahnya. Tidak berpengaruh pada `index.html` karena `main.js` sudah tidak dimuat.

## Urutan pengerjaan (direvisi untuk Odoo 12)

1. ~~Rombak header, nav, sidebar, dan footer.~~ **Selesai** di `index.html`:
   `tf-layout.css` + `tf-nav.js`, tanpa bergantung tema lama, jQuery, maupun ikon-font lama.
   Posisi tiap section halaman tetap sama (selisih ≤ 1 px), semua panel diuji terbuka/tertutup.
2. ~~Lepaskan `custom.js` dari jQuery.~~ **Selesai** untuk homepage lewat `tf-app.js`.
3. ~~Buang `main.js` beserta 8 library-nya.~~ **Selesai** di `index.html`.
4. ~~Dua modal (`#contact-modal`, `#fs-info-modal`).~~ **Selesai, opsi A** (keputusan Rendi):
   struktur Bootstrap 4 dan pemicu `data-toggle` dipertahankan karena Odoo 12 memakainya juga.
   Bagian MODAL di `tf-layout.css` kini menjadi **desain default untuk semua `.modal`**:
   berlaku otomatis pada markup Bootstrap 4 apa adanya, termasuk `<a class="close">×</a>` dan
   `.btn-primary` di halaman lama; di layar sempit modal tetap kartu di tengah layar. Varian
   `.tf-modal--dialog` untuk konfirmasi terpusat tanpa ×. Semua varian ada di `demo/modal.html`.
   Desainnya **Fusion**, dipilih Rendi 2026-09-29 setelah membandingkan sembilan arah
   (referensi Dribbble, Awwwards, marketplace, Airbnb, Material 3, Apple HIG): kerangka alert
   & sheet Apple HIG (kaca hangat berblur, sudut 26 px, judul terpusat, tombol tutup bulat abu,
   label kapital kecil) dengan aksi Material 3 (rata kanan, tombol teks + pil oranye 40 px).
   File tema `tf-modal-themes.css` dan `demo/modal-themes-preview.png` sudah dihapus. Tombol
   sekunder masih memakai `!important` untuk mengalahkan `style.css`; lepas setelah langkah 5.
   Markup mati ikut dibuang: modal `#upselling`, `<aside class="social">`, dan wrapper
   `#bottom-sheet` kosong. jQuery + Popper + Bootstrap JS tetap dimuat sebagai tiruan bundle Odoo.
5. ~~Ganti `style.css` (tema lama 331 KB) dengan Bootstrap 4.1 murni.~~ **Selesai** 2026-09-30
   di `index.html`: `css/style.css` → `css/bootstrap.min.css` (4.1.3 asli dari jsDelivr, 137 KB).
   Kelas grid `.container` / `.row` / `.col-*` di konten dipertahankan untuk snippet Odoo.
   Inventaris kelas: dari 288 kelas yang dipakai `index.html`, hanya `.text` (wrapper ikon
   wishlist) dan 6 kelas `fs-*` yang masih bergantung pada CSS lama; sisanya sudah `tf-`.
   Diff computed style 1564 elemen (sebelum vs sesudah, 1440 & 500 px) menemukan lima
   warisan tema lama yang dipindahkan: `a { color: oranye }` + hover (`:where(.tf-home) a`,
   spesifisitas sama dengan aslinya), ikon wishlist abu/merah, `line-height: 1.5` pada
   `.tf-wtitle` dan `.tf-fcol__title` (tema lama menimpa 1.2 Bootstrap), dan
   `var(--orange-toffin)` yang dulu didefinisikan `style.css` → `var(--tf-orange)`.
   Hasil akhir identik piksel kecuali slide hero (autoplay) dan angka countdown.
   `css/style.css` masih ada untuk 50-an halaman lama sampai langkah 7.
6. ~~Pindahkan aturan kartu produk & flash sale ke `tf-products.css`, lepas `custom.css` dan
   `flashsale.css`.~~ **Selesai** 2026-09-30. Dari 430 aturan `custom.css` dan 205 aturan
   `flashsale.css`, hanya 49 yang cocok dengan DOM `index.html` (diuji `querySelectorAll` di
   headless Chrome): panah Swiper, section & kartu flash sale, countdown. Semuanya disalin
   apa adanya ke `assets/css/tf-products.css` (7 KB) beserta 7 variabel `:root` yang dirujuk.
   Dua aturan global dipindah ke tempat yang semestinya: `html, body { overflow-x: clip }` ke
   `tf-base.css`, `body { padding-bottom: 70px }` (<1200 px, ruang bottom nav) ke `tf-layout.css`.
   Diff computed style 1564 elemen: nol perbedaan; pixel diff identik kecuali slide hero dan
   countdown. Kedua berkas lama tetap ada untuk halaman lama sampai langkah 7. Kelas `fs-*`,
   `.product`, `.img-prod` sengaja belum di-rename supaya markup tidak berubah; ganti ke `tf-`
   saat blok flash sale dijadikan snippet Odoo.
7. ~~Terapkan chrome yang sama ke halaman v2 lain.~~ **Selesai** 2026-09-30 untuk `my-account.html`
   dan lima halaman info (`faq`, `informasi-pengiriman`, `kebijakan-privasi`, `pembatalan-transaksi`,
   `syarat-dan-ketentuan`). Blok chat, sheet, header, footer, dan bottom nav disalin utuh dari
   `index.html` (skrip `p7info.py` di sesi ini, satu sumber kebenaran tetap `index.html`).
   Dilepas dari tiap halaman: 12 CSS tema lama + `style.css`, 15 JS tema lama (`main.js`,
   `custom.js`, owl, aos, magnific, waypoints, stellar, scrollax, easing, migrate,
   animateNumber, google-map), loader `#ftco-loader`, Google Maps API, dan tag gtag UA lama;
   `body.goto-here` dan `.ftco-animate` dibuang. Halaman info kini tanpa jQuery sama sekali
   (212 KB aset lokal, 75 KB di antaranya stack v2). `my-account.html` tetap memuat
   jQuery/Popper/Bootstrap JS untuk tab, 11 modal (otomatis bergaya Fusion), dan
   bootstrap-datepicker; chat lama `#chat-widget` diganti `.tf-chat`.
   Warisan tema lama yang dipindahkan: heading `line-height: 1.5` (`:where(.ip)` /
   `:where(.ta)`), tautan oranye di `.ta`, `.ftco-section` → `.ta-section` (9em / 2em di
   ponsel), `.hero-wrap.hero-bread` → `.ta-hero` (10em / 6em / 3em), kelas `custom.css`
   (`.tab-myaccount`, `.point-datepicker`, `.text-orange`, `.text-red`, `.reset-fil`) ke
   `my-account.css`, dan kartu produk tab Favorit (`.product-card`, `.pl-*`, `.product-grid`)
   ke `tf-products.css`. Verifikasi: diff computed style area konten sebelum/sesudah = nol
   di 1440 & 500 px (my-account juga 800 px), kecuali lebar ikon `fa-crown` 1 px karena
   FA 5.13 → 6.5.2; nol error JS (sebelumnya 2 per halaman dari `main.js`/`custom.js`);
   tab, modal, dan datepicker diuji lewat probe. Efek samping yang disengaja: judul hero
   "My Account" dan isi tab kini tampil sejak awal, dulu tersembunyi oleh `.ftco-animate`
   yang menunggu `main.js`. 42 halaman lama lain masih memuat `style.css`.
8. ~~Ikon: satu library.~~ **Selesai** 2026-09-30, keputusan Rendi: **Tabler Icons** (MIT, v3.48.0,
   outline 24 px) sebagai SVG sprite, menggantikan Font Awesome 6 CDN (bentrok dengan FA 4.7 bawaan
   Odoo 12) dan 14 SVG buatan tangan di chrome. 295 `<i class="fas fa-*">` di 7 halaman → 
   `<svg class="tf-i"><use href="#i-nama"/></svg>` lewat tabel pemetaan (53 ikon FA → 56 simbol);
   sprite 10 KB disisipkan inline setelah `<body>` di tiap halaman (`<use>` ke file terpisah diblokir
   Chrome pada file://; di Odoo cukup sekali di `website.layout`). Sumber & daftar simbol:
   `assets/icons/README.md`, sprite lengkap `assets/icons/tf-icons.svg`. Gaya `.tf-i` (kotak 1.25em, karena
   glyph Tabler hanya mengisi ±16–20/24 kotaknya sedangkan glyph FA memenuhi 1em; stroke
   currentColor) di `tf-base.css`; 25 selektor `… i {}` di CSS jadi `… .tf-i {}`; `mobile-nav.js`
   membuat `<svg>` untuk chevron dan logout. Verifikasi: nol `fa-` tersisa, semua `<use>` menunjuk
   simbol yang ada, nol error JS, jumlah ikon per halaman sama, tidak ada ikon 0×0; beda ukuran
   hanya kotak glyph (FA lebar bervariasi, SVG 1em persegi). Bobot: minus ±360 KB CDN FA per
   halaman. Stub `.addWish` (ASP.NET) di my-account ikut dibuang.
   Ikutan langkah 5 yang baru ketahuan di sini: Bootstrap 4.1 murni memberi `button:focus` cincin biru
   bawaan browser (tampil juga saat klik mouse) dan glow biru `.btn`/`.form-control:focus`; tema lama tidak
   punya. `tf-base.css` kini: klik mouse tanpa cincin, keyboard (`:focus-visible`) cincin oranye 2 px.
9. ~~Pecah jadi snippet Odoo 12.~~ **Dibatalkan** 2026-09-30, keputusan Rendi: v2 tetap **static HTML**,
   tidak dibuat modul Odoo. Batasan Odoo di atas tetap dijaga (Bootstrap 4, grid, tanpa FA 5/6) supaya
   porting masih mungkin kalau suatu saat dibutuhkan.
10. **Halaman daftar produk** (`product-list.html`) ditulis ulang 2026-09-30 di atas chrome v2: filter
    kategori/brand/harga (sidebar di ≥992 px, drawer di ponsel), urutkan, chip filter aktif, grid
    5/4/3/2 kolom memakai kartu produk yang sama dengan homepage (`.product` + `.fs-*` lewat kelas
    section `.product-slider-section`; keputusan Rendi supaya konsisten — blok `.tf-card` gaya
    Tokopedia yang tidak terpakai dihapus dari CSS), 20 kartu tampil dulu lalu auto-load per 20 setelah
    pengguna menggulir (IntersectionObserver + cadangan event scroll) dengan
    skeleton dan tombol cadangan "Muat lebih banyak". Katalog 60 produk contoh ada di `tf-plp.js`;
    filter/urut berjalan di klien. Tanpa jQuery, tanpa CSS tema lama. Diuji 1440/1100/900/500 px,
    auto-load sampai habis, filter brand, urut harga, reset, drawer.
    Ukuran sidebar filter disamakan dengan Tokopedia (diukur langsung dari tokopedia.com/search di
    viewport 1440 lewat CDP, 30 Sep 2026): lebar 215 px, jarak 34 px ke grid, judul "Filter" 14/800 di
    luar kotak, kotak radius 8 padding 0 12, judul grup 14/800 lh 18 padding 16 atas, opsi 12/400 tinggi
    baris 31, kotak centang 20×20 garis 2 radius 4 jarak 6 ke teks, kolom harga 38 px berprefiks "Rp"
    43 px, jarak kartu 16 px. Sub-kategori tampil hanya bila induknya dicentang.
    2026-10-02: judul kartu satu baris + "…", tombol Add to cart bobot 600 tanpa garis bawah saat hover
    (global `.fs-btn` di tf-products.css), dan foto kartu bisa digeser seperti homepage: slider `.tf-pg`
    (CSS dipindah dari home-modern.css ke tf-products.css jadi global; Swiper 11 CDN dimuat di halaman ini;
    `tf-plp.js` memberi tiap produk 3 foto contoh dan menginisialisasi Swiper bersarang per batch) dengan
    dot pagination lebih kecil (bullet 4 px, aktif 12 px) lewat product-list.css.
11. **Halaman paket bundling** (`product-bundle.html`) ditulis ulang 2026-10-01 di atas chrome v2.
    Konten = halaman lama (`static-e-commerce/product-bundle.html`): judul "Paket Bundling", tiga paket
    "Bundle Toffin for Home/Cafe/Office" (Rp 150/320/120 juta, 5/6/4 produk contoh "Nuova Simonelli
    Appia Life 2 group" Rp 230.000.000), ikon paket + "Promo Bundling" + "Harga paket" + "Add to cart",
    hint "Geser untuk lihat semua produk dalam paket", modal "Pilih varian produk" (label "Varian warna",
    opsi Merah/Hitam/Putih/Hijau/Silver, tombol "Add to cart"). Tata letak baru: kartu `.tf-bundle` dengan
    ringkasan terpusat di kiri (250 px, seperti kotak harga lama) dan isi paket di kanan sebagai slider
    Swiper 11 (CDN yang sama dengan homepage; 4 kartu di ≥1200, 3 di ≥768, 2,2 di ponsel, panah kaca
    gaya homepage muncul saat hover, tanpa panah bila semua produk muat). Kartu produk = kartu homepage
    apa adanya (`.product` + `.fs-*`: hati, foto persegi, nama 2 baris 13,5 px, harga 16 px, tombol
    Add to cart 50 px, radius 14). Ponsel/tablet < 768: ringkasan ringkas seperti halaman lama (judul,
    lalu harga + tombol sebaris). Chip navigasi sticky; modal Bootstrap 4 default (Fusion) diisi
    `tf-bundle.js` dari atribut `data-*` produk paket yang diklik. Ikon `arrows-horizontal` ditambahkan ke
    sprite (59 simbol). Diuji 1440/1024/700/500 px + modal; nol error JS.
12. **Halaman keranjang** (`cart.html`) didesain ulang 2026-10-02 di atas chrome v2 (`assets/css/cart.css`,
    `assets/js/tf-cart.js`). Referensi: pola keranjang Tokopedia/H&M dan panduan UX keranjang (daftar
    barang di kiri, ringkasan belanja sticky di kanan dengan rincian harga–diskon–total, CTA selalu
    terlihat; di ponsel ringkasan jadi bar sticky). Isi mengikuti halaman lama: barang dikelompokkan per
    distributor (checkbox per kelompok & per barang, hapus per kelompok), paket bundling dengan isi paket
    yang bisa dibuka (item tidak tersedia / Add to cart satuan), bonus produk gratis di bawah barang induk,
    barang tidak tersedia (abu-abu, tak bisa dipilih), distributor yang hanya berisi satu paket bundling
    (Toffin Bali), diskon per kelompok, total + "Anda hemat", tombol "Lanjut ke Pembayaran"
    (kode promo nanti di checkout) → `checkout.html`, keadaan kosong. Angka contoh dibuat realistis
    (bukan Rp 88.000.000.000 seperti halaman lama). Semua total dihitung `tf-cart.js` dari `data-price` /
    `data-old` / jumlah; badge keranjang di header ikut terisi. Ikon trash, minus, gift, building-store,
    ticket, alert-circle, shopping-cart-x ditambahkan ke sprite (64 simbol). Diuji 1440/500 px lewat CDP:
    tambah jumlah, uncheck distributor, buka isi paket, hapus barang/kelompok/terpilih, keranjang kosong;
    nol error JS.
13. **Perbaikan homepage** (audit 2026-10-02): (3) section "Produk Bundle": satu kartu = satu banner promo
    bundling dari backend (bisa lebih dari satu; tiap promo berisi beberapa paket, mis. Home/Cafe/Office,
    masing-masing dengan produknya seperti product-bundle.html). Kartu dibangun dari KARTU PRODUK GLOBAL
    (`.product.tf-bcard` + `.fs-body`), jadi garis, radius, judul, harga, dan tombol sama dengan kartu produk.
    Khas bundle (home-modern.css): banner 4:5 di `.img-prod`, foto mini produk 34 px 3 + ubin "+N" datar
    (99+ bila sisa > 99), nama promo 1 baris, baris "Mulai dari" + pil "Hemat X%", harga paket termurah (info jumlah/nama paket dihapus), tombol "Lihat paket" → product-bundle.html. Slider preset
    "bundles". Contoh 5 promo memakai poster hero sebagai pengganti banner.
14. **Rapikan struktur JS/CSS** (2026-10-05). (a) Semua inisialisasi Swiper disatukan di
    `assets/js/tf-sliders.js`: elemen diberi `data-tf-slider="hero|flash|products|bundles|bundle-items"`,
    galeri foto kartu tetap `data-tf-pg`; script inline di bawah index.html, blok Swiper di tf-app.js, serta
    salinan di tf-plp.js dan tf-bundle.js dihapus (tf-plp memanggil `window.tfSliders.init(grid)` per batch).
    Empat konfigurasi tanpa elemen di halaman v2 (flashsale lama, upsell, kelebihan, `.swiper-container`)
    dibuang. Kode tab pindah ke tf-app.js. Diuji 1440/500 px: semua slider aktif dengan jumlah kartu, jarak,
    panah, dan autoplay sama; galeri 30/30 di homepage, 60/60 di daftar produk setelah digulir; nol error.
    (b) `home-modern.css` 1.277 → 791 baris (50 → 31 KB): 119 aturan mati dibuang (varian hero bento/peek/
    ambient/banner, promo mini, kartu flash lama `.tf-fcard`, layanan, kategori lama, promo, feature, header
    flash sale lama), komentar historis tentang CSS tema lama dihapus, dua blok `.tf-home` digabung.
    Dibuktikan identik: computed style 2.168 elemen + pseudo-elemen di 1440/768/500 px, nol perbedaan.
15. **Kartu produk serasi** (2026-10-05). Tombol Add to cart satu ukuran global di tf-products.css: tinggi
    36 px, teks 13/600, tanpa glow oranye, hover = garis oranye (dulu 50 px dengan bayangan tebal; override
    di home-modern.css, product-bundle.css, product-list.css dihapus). Kartu `.product` + `.fs-body` kini
    kolom flex setinggi sel: tombol selalu di dasar kartu, sejajar walau ada/tidaknya harga coret (galeri
    `.tf-pg` dikunci selebar kartu supaya Swiper tidak mengukur dari isi slide). Garis "lipatan" abu tipis
    di tengah ubin countdown flash sale dihapus. Diuji 1440/500 px di homepage, daftar produk, bundling:
    0 baris tombol meleset, nol error.
16. **Kartu produk global** (2026-10-05). Satu blok "KARTU PRODUK GLOBAL" di tf-products.css (selektor
    `.product:has(> .fs-body)` + `.fs-*`) menentukan seluruh tampilan kartu: radius `--tf-card-radius` 14 px,
    garis `--tf-card-line`, latar putih, foto/galeri persegi tanpa zoom, label diskon, hati kanan atas,
    nama maks. 2 baris 13,5 px + "…" dengan tinggi tetap 2 baris (nama lengkap jadi tooltip lewat tf-nav.js), harga 16/900, harga coret 12, tombol 36 px di dasar kartu. Perbedaan per section
    hanya lewat kelas varian di pembungkus: `.tf-cards--flash` (bingkai flash sale, border 0) dan
    `.tf-cards--compact` (grid daftar produk: nama 12,5 px, harga 14/11, dot galeri kecil). Aturan
    kartu di home-modern.css, product-list.css, product-bundle.css dihapus; CSS kartu lama `pl-*` /
    `.product-card` / `.fs-section .product` dibuang dan 8 kartu tab Favorit my-account diganti markup
    global. Penyelarasan: flash sale radius 18 → 14, padding 10 → 12; daftar produk radius 15 → 14 dan
    nama 12 → 12,5 px. Halaman yang didesain ulang nanti cukup memakai markup kartu yang sama.
17. **Rekomendasi Untukmu berfungsi** (2026-10-05, `assets/js/tf-reco.js`). Tab Untuk Kamu / Terlaris /
    Promo / Terbaru / Ulasan mengganti isi grid dari katalog contoh 16 produk: 10 campuran, 5 terlaris,
    7 promo (diskon saja), 8 terbaru, 4 rating tertinggi; tiap tab campuran diskon & harga normal kecuali
    Promo. Kartu = kartu produk global tanpa rating/terjual (rating hanya di detail produk; data rating & terjual
    hanya dipakai untuk urutan tab). "Lihat Semua Produk" ikut tab (`product-list.html?sort=terlaris` /
    `?sort=terbaru`); tf-plp.js membaca `?sort=`. Di backend: tiap tab = satu query, markup kartu sama.
    2026-10-05: chip "Semua Kategori" di baris kategori homepage dihapus.
18. **Pencarian lanjutan di header** (2026-10-05, `assets/js/tf-search.js`, CSS `.tf-sx` di tf-layout.css).
    Dipilih dari pratinjau `preview-search.html` (opsi 1: kolom + panel lebar). Satu komponen
    `[data-tf-search]` dipakai di desktop (kolom 420 px di header, panel 720 px, pintasan "/", panah ↑↓,
    Enter, Esc) dan di ponsel (view `#mobile-search-browser` di sheet mobile, hasil selalu tampil).
    Cakupan Semua / Produk / Kategori / Brand. Sebelum mengetik: riwayat (localStorage, maks 6, hapus per
    item / semua) + kategori populer (daftar "Populer" sengaja tidak dipakai). Saat mengetik: Produk (foto,
    nama dengan sorotan, brand · kategori, harga), Kategori, Brand. Brand & kategori diturunkan dari produk
    yang cocok ("grinder" → Eureka, Victoria Arduino) dengan baris "Semua brand/kategori".
    Tujuan: produk → detail-produk.html; lainnya → `product-list.html?q=…&brand=…&cat=…` yang kini dibaca
    tf-plp.js (judul "Hasil untuk …", chip kata kunci bisa dihapus, filter brand/kategori tercentang).
    Markup pencarian lama (form `.tf-search.tf-dd`, overlay `.tf-msearch`), JS-nya di tf-nav.js, dan CSS-nya
    dibuang dari 10 halaman v2. Diuji 1440/500 px: "/", ketik, ganti cakupan, klik brand → daftar produk
    tersaring, Enter, riwayat, ponsel buka/tutup; nol error di semua halaman v2.
19. **Section Kategori + Toffin Rewards** (2026-10-05, dipilih dari `preview-kategori.html` usulan A).
    Judul "Kategori Populer" di atas banner promo dihapus; banner "Yuk, belanja di Toffin" berdiri sendiri.
    Baris chip di bawahnya berjudul "Kategori", tiap chip → `product-list.html?cat=…` (tersaring).
    Toffin Rewards: default tampilan belum login (`.tf-rguest`: ajakan masuk, tombol Masuk & Daftar);
    tombol Masuk (`data-tf-login`, tf-app.js) menampilkan versi sudah login (`data-auth="in"`): tab Poin /
    Voucher / Service Credit; "Gunakan" → cart.html, "Pakai" & "Lihat Semua" → my-account.html. Di backend
    versi dipilih menurut sesi. Catatan: chip Hot Kitchen & Cold Kitchen belum punya kategori di filter
    daftar produk (klik = semua produk).
    Gambar chip kategori kini di folder sendiri `images/kategori/` (coffee-machine, ingredients,
    coffee-grinder, water-treatment, manual-brew, gelato-soft-ice, hot-kitchen, cold-kitchen,
    other-equipment .png): dipotong rapat ke objek (bayangan & ruang kosong dibuang), persegi dengan
    margin tipis, 128×128 px. File asli di `images/` tidak diubah karena sebagian dipakai di tempat lain.
20. **Toffin Rewards → tab Voucher berisi daftar voucher** (2026-10-06). Gaya tiket seperti coupon.html
    (gambar kiri, judul + syarat singkat + link "Syarat & Ketentuan" → coupon.html, tanggal berakhir merah di
    kanan dengan garis putus-putus dan lekukan), 5 contoh voucher, bisa digeser: preset `vouchers` di
    tf-sliders.js (1,12 kartu per layar, `observer`/`observeParents` karena panel tersembunyi sampai tab
    dibuka); panah kecil di bawah lewat pembungkus `[data-tf-slider-wrap]` + `[data-tf-prev]`/`[data-tf-next]`
    (dukungan baru di `navFor`). Gambar voucher `images/voucher/voucher-default.jpg` (240 px, 8 KB) dibuat
    dari images/coupon.png (2,4 MB, tidak diubah). CSS `.tf-voucher*`/`.tf-vslider*` di home-modern.css.
    Revisi: tiket dipadatkan (gambar 36 px, judul + syarat + "S&K" sebaris, tanggal kanan) supaya tab Voucher
    setinggi tab Poin & Service Credit; ketiga panel ditumpuk dalam `.tf-rpanels` (grid satu sel,
    `minmax(0,1fr)`, panel nonaktif `visibility:hidden`) sehingga kotak Rewards tidak melompat saat ganti tab.
    Opsi desain voucher lain (stub nilai, kartu gradien, minimal) ada di `preview-voucher.html`.
    Revisi 2: kartu lebih lebar (1,05 per layar), teks lebih kecil (judul 12,5 px, syarat 11 px), kolom kanan
    berisi "s/d <tanggal>" + tombol "Gunakan" → cart.html (voucher dipakai saat checkout).
    Revisi 3: kartu setinggi kotak "Poin Kamu" (60 px); kiri 3 baris (judul / syarat / "s/d <tanggal> · S&K"),
    kanan hanya tombol "Gunakan" (`.tf-voucher__act`, menggantikan `.tf-voucher__exp`).
    Revisi 4 (opsi F di preview-voucher.html, gabungan "stub nilai" + "kartu gradien"): gambar diganti stub
    nilai `.tf-voucher__stub` (gradien oranye, tepi berlubang, mis. "25% / OFF", "500rb / POTONGAN" — butuh
    field nilai & satuan dari Odoo), badan rona oranye tipis, tombol "Gunakan" gaya tombol tema (oranye solid,
    sudut 8 px). `.tf-vslider__foot` margin 4 px supaya tab Voucher tetap 88 px = tab Poin.
    `images/voucher/voucher-default.jpg` tidak dipakai lagi.

21. **Halaman Brand: tiga usulan desain** (2026-10-09, `preview-brand.html`). Draf `brand.html` +
    `assets/css/brand-modern.css` dari Codex (header/footer sendiri `.brand-header`, hero kotak + panel statistik,
    grid 4 kolom berhuruf) **tidak dipakai**: keputusan Rendi, header & footer harus tema utama dan desainnya tidak
    disukai. Ketiga usulan berdiri di atas chrome v2 asli (sprite, chat, sheet, header, footer, bottom nav disalin
    dari `index.html`; menu "Brand" diberi `is-active`), tanpa jQuery; cari + filter kategori berfungsi di tiap
    usulan; pengalih A/B/C di atas dan mengambang (hash `#a` / `#b` / `#c`).
    **A Direktori**: judul + kolom cari, chip kategori sticky di bawah header (67 / 95 px), baris "Brand unggulan"
    (4 kartu logo + tagline + foto produk; geser di ponsel), grid kartu logo 6/4/3/2 kolom (nama, kategori, jumlah
    produk). **B Spotlight**: panel hero gelap radius 20 (judul, cari, statistik, marquee logo dua baris murni CSS,
    berhenti saat hover / `prefers-reduced-motion`), chip kategori, bento 4 kartu spotlight berfoto produk
    (Victoria Arduino, Nuova Simonelli, Eversys, Moccamaster), brand dikelompokkan per kategori (tile logo; baris
    geser di ponsel), pita CTA WhatsApp. **C Katalog A–Z**: tata letak daftar produk (sidebar 215 px sticky:
    kategori + abjad, jadi chip di < 992 px), baris brand dikelompokkan per huruf (logo · nama + tagline · pil
    kategori · jumlah produk · chevron), 2 kolom hanya ≥ 1200 px.
    Data = contoh dan perlu field backend: 24 brand (22 dari brand.html + DaVinci Gourmet & Unox yang logonya
    sudah ada, `images/brand/32.png` & `33.png`; `31.png` Simonelli Group tidak dipakai karena grup induk, bukan
    brand), negara asal, tagline, jumlah produk. Tautan kartu → `brand/*.html` (22 halaman lama) atau
    `product-list.html?brand=…`. Grup kategori: Mesin Kopi & Grinder 6 · Brewer & Manual Brew 3 · Ingredients 6 ·
    Kitchen & Gelato Equipment 8 · Water Treatment 1. Logo dipotong rapat ke `images/brand/trim/` (bbox alpha
    > 16 + margin 3 %, sisi terpanjang 400 px, total 688 KB; file asli tidak diubah) supaya ukuran tampak seragam
    di kartu; PNG asli 500×500 menyisakan logo kecil di tengah kotak. Diuji 1440/1024/500 px, nol error JS.
    **Keputusan Rendi 2026-10-09: hero usulan B + grid "Semua brand" usulan A, tanpa "Brand unggulan".**
    Diterapkan hari itu juga: `brand.html` ditulis ulang di atas chrome v2 (memuat hanya `bootstrap.min.css`,
    `tf-base`, `tf-layout`, `brand-modern.css`; skrip `tf-nav`, `tf-search`, `mobile-nav`, `tf-brand.js`; tanpa
    jQuery, tanpa Swiper). Susunan: hero gelap (remah roti, eyebrow, H1, lead, kolom cari, marquee
    logo) → chip kategori sticky → "Semua brand" (judul + jumlah tampil + "Urut A–Z", grid 6/4/3/2) → keadaan
    kosong dengan tombol Reset. `assets/css/brand-modern.css` diganti seluruhnya (isi Codex dibuang), semua kelas
    berprefix **`tf-brands`** (bukan `tf-brand`: itu kelas link logo di header, `.tf-brand { display:inline-flex }`
    + disembunyikan < 1200 px di tf-layout.css, sehingga percobaan pertama membuat hero & grid berjajar dan konten
    hilang di ponsel), 10 KB, mandiri dari home-modern/tf-products. `assets/js/tf-brands.js` (2 KB): cari + filter
    kategori di klien, angka total & tampil dihitung dari DOM, membaca `?q=` dan `?cat=mesin|brew|bahan|dapur|air`.
    Diuji 1440/500 px + `?q=ta&cat=dapur` (hasil: Ta Chung Ho & Vitamix), nol error JS. `preview-brand.html`
    dibiarkan sebagai arsip seperti preview lain. Tiga statistik hero (brand resmi, negara asal, garansi resmi) dihapus
    atas permintaan Rendi (setelah push pertama). Semua kartu brand kini → `product-list.html?brand=<nama>` (daftar produk
    tersaring), bukan lagi halaman `brand/*.html` lama (keputusan Rendi 2026-10-09).

22. **Paket Bundling: tiga usulan desain ulang** (2026-10-09, `preview-bundle.html`). Versi product-bundle.html yang
    ada (hero + panel statistik, chip, baris ringkasan gelap + slider 4 kartu Appia yang sama) dinilai kurang; di ponsel
    ringkasannya malah menimpa kartu. Usulan baru di atas chrome v2, kartu produk = kartu global (tanpa tombol & hati;
    baris "1 unit · pilih varian"), tanpa Swiper (scroll-snap), data paket realistis dihitung dari isi: Home 5 produk
    satuan 35,9 jt → paket 32,9 jt (hemat 8 %), Cafe 6 produk 300,8 jt → 279 jt (7 %), Office 4 produk 196,7 jt →
    182,5 jt (7 %); ikon paket memakai `images/tfn-for-home|cafe|office.png`. **A Pilih paket**: tiga kartu paket
    berdampingan gaya pricing table (ikon, untuk siapa, tagline, kotak harga + satuan dicoret + pil Hemat hijau, CTA
    penuh, daftar isi paket berfoto kecil; Cafe ditandai "Paling laris" dengan bingkai oranye & tombol gelap), strip
    3 keunggulan (instalasi & training, garansi, cicilan). **B Tab per paket**: tab kartu sticky (ikon, nama, harga),
    satu paket tampil: ringkasan (fakta, kotak harga + CTA) lalu grid kartu produk 4/3/2 kolom, ditutup tabel
    "Bandingkan paket" (produk, satuan, paket, hemat, tombol Lihat). **C Baris paket**: semua paket terlihat, tiap
    paket satu kartu: header (ikon, nama, tagline, harga + hemat + CTA) dan baris produk yang digeser (5/4/3/2 kartu),
    chip lompat Home/Cafe/Office mengikuti scroll. Diuji 1440/500 px.
    Umpan balik Rendi: A & C oke tapi mau yang lebih menarik; halaman harus langsung belanja (tanpa deskripsi ala
    company profile) dan bisa memuat 10+ paket. Pratinjau ke-2 `preview-bundle-2.html` (12 paket contoh, 5 kategori
    Home/Cafe/Office/Gelato/Kitchen, chip filter + urutkan Harga/Hemat berfungsi, mosaik foto 2×2 + "+N" per paket,
    kartu produk global tanpa tombol): **D Grid katalog** (4/3/2 kolom; kartu = mosaik, label Terlaris/Baru, nama,
    harga, pil Hemat %, satuan dicoret, tombol Tambah paket + "Isi paket" lipat), **E Daftar + detail** (daftar paket
    sticky 340 px di kiri, kanan = bar beli + grid produk paket terpilih; di < 992 daftar jadi kartu geser), **F Baris
    lipat** (satu baris per paket: 4 foto mini, nama, harga, Hemat, tombol, chevron; klik membuka baris produk).
    Rendi: D–F terlalu ramai. Pratinjau ke-3 `preview-bundle-3.html` versi tenang (satu foto, satu harga, satu tombol;
    tab teks): **G Grid tenang**, **H Daftar bersih**, **I Kartu lebar**.
    **Keputusan Rendi 2026-10-09: tetap model baris + slider yang sudah ada (ringkasan kiri, isi paket digeser kanan),
    dirapikan.** Diterapkan di `product-bundle.html` + `product-bundle.css` (bagian halaman ditulis ulang, blok modal
    varian `.bv-*` dipertahankan) + `tf-bundle.js`: hero/statistik/chip dibuang → judul + tab kategori sticky (teks
    bergaris bawah, Semua/Home/Cafe/Office/Gelato/Kitchen, menyaring baris, `data-tf-bundle-cat`); baris paket radius
    16 dengan ringkasan 260 px (kategori · N produk, nama, "Harga paket", harga 22/900, "Satuan … · hemat N%", tombol
    Tambah paket → modal varian yang lama) dan slider Swiper preset `bundle-items` berisi kartu produk global tanpa
    tombol & hati ("1 unit · pilih varian"); panah kaca saat hover. < 992 px ringkasan jadi grid di atas slider
    (nama kiri, harga + tombol kanan; di < 768 harga kiri, tombol kanan) sehingga bug ringkasan menimpa kartu hilang.
    12 paket contoh. Diuji 1440/900/500 px.
    Lanjutan: `preview-bundle-2.html` dan `preview-bundle-3.html` dihapus; `preview-bundle.html` ditulis ulang sebagai
    **pembanding** tiga tata letak dengan data & gaya tenang yang sama: "Kini" (versi terpasang, ringkasan kiri + slider
    Swiper), **C** (ringkasan di atas: nama kiri, harga + tombol kanan; produk digeser scroll-snap), **F** (baris lipat:
    4 foto mini, nama, harga, tombol; chevron membuka baris produk). Pengalih `#now` / `#c` / `#f`.
    **Keputusan akhir Rendi: versi "Kini".** Revisi terakhir di product-bundle.html: (a) header halaman ter-highlight
    sebagai penanda bundling (`.tf-bundle-head`: pita gradien oranye lembut radius 16, ikon paket di kotak oranye 52 px,
    judul + jumlah paket, satu kalimat, tiga pil poin: hemat sampai 27 %, instalasi & training, garansi resmi);
    (b) ringkasan tiap baris diberi aksen: latar hangat tipis + garis oranye 3 px di kiri (di atas saat < 992 px), label
    kategori oranye kapital; (c) **tab kategori dibuang** (Rendi: tidak perlu); (d) kasus paket > 10 produk: slide
    ke-11 dst. `hidden`, ubin putus-putus "+N produk lainnya · Lihat semua N produk" di posisi ke-11 membukanya
    (`data-bundle-more`, tf-bundle.js: tampilkan slide, hapus ubin, `swiper.update()` + `slideNext()`); contoh
    "Cafe Premium 3 Group" diisi 14 produk. Diuji 1440/500 px.
    Revisi Rendi: pita (ikon + pil) terlalu ramai → header jadi **blok berlatar lembut saja** (judul + jumlah + satu
    kalimat, gradien #fff4e7 → #fffcf8, radius 16, tanpa ikon/pil); slider isi paket **5 kartu per baris** di ≥ 1200 px
    (preset `bundle-items` di tf-sliders.js: 992 → 4, 1200 → 5), sisanya digeser. `preview-bundle.html` kini hanya
    membandingkan dua varian header: A latar blok (terpasang) vs B latar penuh lebar di belakang remah roti + judul
    (`.tf-bundle-page--band`). **Rendi memilih A**; CSS varian B dan `preview-bundle.html` dihapus. Halaman selesai.

23. **Detail produk: dua usulan** (2026-10-09, `preview-product.html`). `detail-produk.html` dan
    `detail-produk-flashsale.html` masih tema Winkel penuh (style.css, main.js, FA 6, owl, jQuery). Isi yang dibawa:
    galeri + thumbnail (Swiper utama + thumbs), brand, judul, rating/terjual, harga + coret + Hemat %, varian warna,
    produk gratis, jumlah, stok cabang lain (details), Tambah ke keranjang / Beli sekarang, tanya via WhatsApp,
    deskripsi / spesifikasi / pengiriman & garansi, modal video & bagikan (WhatsApp, X, salin link), slider Aksesoris
    & Alternatif (kartu produk global, preset `products`). Flash Sale = keadaan `body.is-fs` yang menampilkan
    `[data-fs]`: badge merah di galeri, kotak harga rona merah, countdown + bar sisa stok, pil kedaluwarsa; selebihnya
    identik dengan reguler (satu template, dua keadaan). **A 3 kolom + kotak beli**: galeri sticky 420 px · info
    (judul, harga, varian, gratis, tab) · kotak beli sticky 320 px (ringkasan produk, jumlah, subtotal, dua tombol,
    stok cabang); < 1200 kotak beli turun ke bawah. **B 2 kolom + akordeon**: galeri sticky setengah lebar · info +
    kotak jumlah & tombol + akordeon. Ikon baru hanya di halaman ini (share, link, player-play, brand-x) ditambahkan ke
    sprite halaman. Hash `#a` `#a-fs` `#b` `#b-fs`. Diuji 1440/500 px.
    **Rendi memilih A** dan minta kotak beli tetap menempel. Perbaikan: (1) kolom grid harus `align-items: stretch`
    (bukan start) supaya `position: sticky` di dalamnya punya ruang; (2) kolom kanan direntang dua baris
    (`grid-row: 1 / 3`, kolom eksplisit; Aksesoris & Alternatif masuk grid sebagai baris 2 kolom 1–2, lebar 852 px =
    4 kartu) sehingga kotak beli menempel sepanjang halaman, diukur: top 84 px pada scroll 1400; (3) < 1200 px kotak
    beli turun ke bawah dan muncul **bar beli menempel di bawah** (`.pd-stickybar`: harga, varian, ikon keranjang,
    Beli sekarang; tampil hanya saat tombol Beli utama tidak terlihat; di atas bottom nav). Pelajaran: `grid-row`
    tanpa `grid-column` membuat item dilempar ke kolom pertama yang kosong.
    Revisi Rendi: foto penuh tanpa padding (object-fit cover), panah galeri = panah global tf-products, spesifikasi satu
    kolom, Aksesoris/Alternatif 4 kartu (preset baru `related` di tf-sliders.js: 2/3/4/4), "Beli sekarang" dihapus →
    satu tombol "Add to cart" (mengikuti kartu), bar bawah ponsel juga.
    **Disamakan dengan produksi** (shop.toffin.id/product/…/41046, diambil 2026-10-09): galeri = foto per varian
    (`data-pid`), ganti varian → foto utama, harga, dan ketersediaan ikut (`data-avail=false` → chip coret "habis",
    tombol nonaktif + pesan); wishlist & share (X, WhatsApp, salin link); deskripsi = paragraf + daftar fitur,
    spesifikasi = baris "Kunci : Nilai" (Brand, Dimensions, Boiler, Power, Voltage, Frequency, Net Weight, Group
    Height; di backend dipecah dari deskripsi); Quantity; Aksesoris Produk & Alternatif Produk. Rating/ulasan dan tab
    pengiriman dibuang karena tidak ada di produksi. Ditambah **lightbox foto besar** (klik foto utama: overlay gelap,
    foto maksimal, panah, strip thumbnail, Esc / ← →, posisi slider ikut saat ditutup).
    Revisi Rendi: (a) **Rekomendasi cabang disamakan dengan fitur lama** (produksi tanpa login tidak menampilkannya;
    acuan = mockup v1): judul "Rekomendasi Cabang", tombol "Rekomendasi stok cabang lain" membuka catatan (tambahan
    ongkir, harga ikut cabang) + baris "Stok Toffin Bandung : 10+" / "Stok Toffin Bogor : 4" masing-masing dengan
    stepper jumlah sendiri; ditaruh di kotak beli. (b) **Panah slider = homepage**: blok panah kaca `.tf-home
    .tf-carousel` (muncul saat hover, chevron dari border, sembunyi di ujung) dipindah dari home-modern.css ke
    tf-products.css sebagai `.tf-carousel` global tanpa perubahan nilai; home-modern hanya menyisakan versi hero.
    Galeri detail (`.pd-gallery__main.tf-carousel`) dan baris Aksesoris/Alternatif memakainya. Homepage dicek tetap sama.
    Revisi lanjutan: varian habis hanya dicoret (tanpa teks); baris cabang hanya nama (Toffin Bandung/Surabaya/Bogor) +
    stepper; saat varian habis blok Rekomendasi Cabang naik ke atas tombol Add to cart (stepper utama nonaktif, "Stok
    Jakarta: 0", pesan singkat) tapi **tetap tertutup**, pengguna membukanya sendiri.
    Logika jumlah = produksi (screenshot + penjelasan Rendi 2026-10-09): angka stok **tidak ditampilkan** (aturan
    internal), kecuali saat permintaan melebihi stok lokal → tampil "Stok yang tersedia: N", jumlah utama dipangkas ke N,
    **sisanya otomatis dialokasikan** ke stepper cabang terdekat berurutan (Bandung → Surabaya → Bogor, masing-masing
    sampai batasnya), panel Rekomendasi Cabang terbuka, hint oranye "Sebagian pesanan dipenuhi dari cabang lain", dan
    baris "Total quantity: N (Jakarta a + cabang lain b)"; subtotal dari total; pengguna masih bisa mengubah stepper
    cabang manual. Varian habis: stok lokal 0, panel tetap tertutup. Stok cabang ditampilkan untuk awam (pilihan dari
    tiga opsi: "10+", "Lebih dari 10", "Stok tersedia/Sisa N"): **"Lebih dari 10"** bila > 10 (redup) dan **"Sisa N"**
    bila ≤ 10 (oranye), di bawah nama cabang.
    Revisi Rendi: jumlah utama **bebas** melebihi stok lokal (tidak dipangkas); kelebihannya otomatis diisi ke stepper
    cabang terdekat, total = min(jumlah, stok lokal) + cabang, dan bila semua cabang pun kurang muncul "N unit belum
    terpenuhi". Catatan panjang di panel dihapus; diganti **ikon info di sebelah judul "Rekomendasi Cabang" dengan
    tooltip** (hover/fokus di desktop, ketuk di ponsel; klik di luar menutup). Tooltip dipilih atas modal karena teksnya
    satu kalimat dan tidak boleh memutus alur mengisi jumlah.
    Opsi galeri foto (pengalih 1–4 di pratinjau, tersimpan di localStorage): **1 Thumb bawah** (sekarang), **2 Thumb
    kiri** (strip vertikal 64 px, foto utama lebih lebar; di ponsel kembali horizontal), **3 Grid foto** (1 besar +
    4 kecil, ubin ke-5 "+N foto", klik → lightbox; tanpa slider), **4 Hover zoom** (lensa 2,2× mengikuti kursor di
    desktop, thumbnail tetap). **Rendi memilih 1 + hover zoom.**
    **Diterapkan 2026-10-09**: `detail-produk.html` dan `detail-produk-flashsale.html` ditulis ulang di atas chrome v2
    (memuat Swiper CDN, bootstrap.min.css, tf-base, tf-layout, tf-products, `product-detail.css`; skrip jQuery/Popper/
    Bootstrap untuk modal video & bagikan, tf-nav, tf-search, mobile-nav, Swiper, tf-sliders, `tf-product.js`). Satu
    template: **flash sale berlaku per varian** lewat `data-fs="1"` pada radio varian (mengikuti produksi) → `body.is-fs`
    menyalakan badge, kotak harga merah, countdown, bar sisa stok, pil kedaluwarsa; di halaman flash sale varian Hitam
    ber-flash, Stainless/Merah reguler (ganti varian → flash padam, diuji). Hover zoom: lensa 2,2× di desktop, dimatikan
    pada perangkat `(hover: none)`. Kepala section Aksesoris/Alternatif (.tf-head/.tf-title/.tf-viewall) disalin ke
    product-detail.css karena home-modern.css tidak dimuat. 4 ikon baru masuk sprite sumber `assets/icons/tf-icons.svg`
    (68 simbol) dan inline di kedua halaman. Diuji 1440/500 px, nol error JS. `preview-product.html` dibiarkan sebagai
    arsip (pengalih A/B, Reguler/Flash, galeri 1–4).
    Revisi Rendi: teks "Varian ini dipenuhi dari cabang lain…" dibuang; kotak beli memakai **satu urutan tetap** di semua
    keadaan: Jumlah → Rekomendasi Cabang (tertutup) → Total/Subtotal → Add to cart → Tanya produk (input di atas tombol
    utama, tombol tidak melompat saat varian berganti). Varian habis: stepper utama redup, tombol cabang diberi cincin
    oranye tipis sebagai petunjuk.
    Foto pertama galeri = `images/product1.png` (uji kontras tombol aksi di foto gelap). **Bonus produk** (di Odoo =
    produk berfoto + qty): dari tiga opsi (a chip berfoto, b daftar seperti keranjang, c kartu mini berharga coret) Rendi
    memilih **b**: `<details open>` berjudul "Bonus produk" + badge jumlah item + ikon info bertooltip "Bonus produk
    akan diberikan jika item masih tersedia" + chevron lipat; baris foto 44 px · nama · Qty · badge Gratis; 2 item
    contoh (Knock Box, Milk Pitcher). Pratinjau tetap punya pengalih a/b/c.
    Revisi Rendi: bonus produk **tertutup** secara default; CSS lensa hover zoom yang hilang saat merapikan dikembalikan
    (`.pd-gallery__lens`); tombol aksi galeri sempat disamakan dengan ikon kartu lalu **dikembalikan ke lingkaran putih 38 px** (permintaan
    Rendi), **favorit berfungsi** (`data-pd-fav` → `.is-on` merah #ff2d55 terisi,
    `aria-pressed`).
    Modal video & bagikan didesain ulang: **video** gelap sinematik (dialog 880 px transparan, bingkai 16:9 radius 16,
    tombol tutup di luar kanan atas, keterangan logo brand + judul + "Buka di YouTube"; iframe diisi saat `show.bs.modal`
    dengan autoplay dan dikosongkan saat `hidden` supaya suara berhenti; backdrop lebih gelap); **bagikan** = pratinjau
    produk (foto, nama, harga), kotak tautan + tombol Salin (hijau "Tersalin" 1,6 dtk, fallback execCommand), empat kanal
    bulat berwarna merek (WhatsApp, X, Facebook, Email). Diuji 1440/500 px.
    Lightbox foto besar didesain ulang (Rendi): bar atas (logo brand · judul · "n / N" · tombol Zoom · tutup), panggung
    foto **kotak** (persegi, lebar min(100%, 100vh − 230 px, 760 px), cover) **tanpa bayangan**, latar **kaca gelap tembus
    pandang** (rgba 17/20/28 .72 + blur 22 px saturate 140 %, fallback pekat tanpa backdrop-filter), panah kaca 48 px,
    strip thumbnail 64 px (aktif oranye + terangkat, digulir ke tengah). Zoom 2× lewat tombol atau klik foto, geser saat
    zoom; tanpa zoom swipe ganti foto; klik area kosong / Esc tutup; slider ikut saat ditutup.

24. **Dua tingkat footer** (2026-10-09, keputusan Rendi atas saran). Halaman jelajah (homepage, daftar produk, brand,
    bundling, detail produk, promo, info) tetap memakai footer penuh. Halaman transaksi memakai **footer ringkas**
    `.tf-footer.tf-footer--slim` (CSS di tf-layout.css): satu baris logo 96 px + hak cipta · tautan S&K, Privasi,
    Pengiriman, Pembatalan, Bantuan (WhatsApp) · chip metode bayar; tanpa kolom navigasi supaya pembeli tidak keluar
    dari alur (pola Amazon/Tokopedia). Dipasang di `cart.html`; `checkout`, `login`, `register`, `reset-password`,
    `tracking-order`, `success-checkout` menyusul saat dimigrasi ke chrome v2 (sekarang masih tema lama). Halaman webview
    mobile tanpa footer.

25. **Halaman masuk** (2026-10-09, `login.html` ditulis ulang; pratinjau `preview-login.html` usulan A/B). Fitur
    produksi (shop.toffin.id/web/login) dipertahankan: Alamat email, Kata sandi, Ingat saya, Lupa sandi (modal kirim
    tautan ke email, Fusion), Daftar, Aktivasi pendaftaran. Header minimal (logo + "Kembali belanja"), footer ringkas
    (`.tf-footer--slim`, chip "Koneksi aman"), kartu form `.au-card` 440 px (ikon di dalam kolom, tampilkan/sembunyikan
    sandi, validasi ringan merah, tombol sibuk, pesan gagal contoh). **A Panel + form** (dipasang): panel kiri foto
    gelap + eyebrow + judul + 3 manfaat akun (riwayat & lacak, Toffin Rewards, credit limit), form kanan; < 992 px panel
    jadi pita atas tanpa daftar manfaat. **B Kartu terpusat**: kartu di latar lembut + strip 3 keunggulan. CSS
    `assets/css/auth.css` (dipakai nanti juga untuk daftar / atur ulang sandi), JS `assets/js/tf-auth.js` (vanilla;
    modal lewat Bootstrap). Ikon baru eye, eye-off, lock disisipkan di sprite halaman.
    **Rendi memilih B tanpa footer** (2026-10-12): login.html = kartu terpusat saja (strip keunggulan dan baris legal di bawah kartu
    dihapus atas permintaan Rendi); tinggi halaman penuh di bawah header. Belum di-commit.
    **Daftar** (`register.html`, 2026-10-12): fitur produksi shop.toffin.id/web/signup dipertahankan dengan nama field
    yang sama: catatan Existing User (kartu tautan ke existing-user.html), `company_type` Individu/Korporat sebagai dua
    kartu pilihan (blok Individu: Nama Sesuai KTP + Email `login2`; blok Korporat: Nama Sesuai NPWP (`company_name`, dari mockup lama) + Nama
    Non-Korporat + tooltip syarat penamaan VA, NPWP 16 digit, Email `login`; No Handphone di bawah kedua blok identitas, bukan di alamat, karena ia data kontak akun untuk verifikasi/WhatsApp; blok nonaktif di-`disabled`), Alamat, Provinsi (34 opsi produksi) →
    Kota/Kabupaten → Kecamatan → Kelurahan berantai (data contoh Jakarta/Jawa Barat/Jawa Timur), Kode Pos 5 digit, Kata Sandi (meter kekuatan 4 tingkat) + Konfirmasi (harus sama), Tandai Lokasi **wajib**, kolom setengah lebar sejajar Kode pos bergaya
    kolom isian (modal peta pola marketplace, **Leaflet 1.9** (CDN unpkg, tanpa API key) menggantikan embed Google; ubin **Esri World Street Map** (OSM 403 untuk sebagian
    browser/Referer; CARTO kini butuh API key) dengan fallback otomatis ke tile.openstreetmap.org, geocoding Nominatim (+`email=`) dengan
    fallback Photon (komoot):
    peta interaktif memenuhi modal, pin oranye tetap di tengah, saat peta berhenti digeser alamat di kartu bawah
    diperbarui lewat reverse geocoding Nominatim (debounce 350 ms, format "jalan, kelurahan, kota"), pencarian alamat
    (Enter → Nominatim search, dibatasi Indonesia), "Gunakan lokasi saat ini" (geolocation), "Pilih lokasi ini" menyimpan
    `partner_latitude/longitude` tanpa menampilkan angka; kolom form berubah hijau berisi nama lokasi. Di produksi bisa
    tetap Leaflet/OSM atau diganti Google Maps JS API; batas Nominatim 1 req/detik, cukup untuk form pendaftaran), centang S&K/Privasi, Daftar
    (contoh → otp.html?flow=daftar, lihat langkah 30), Masuk. Tata letak: kartu lebar 720 px, tiga bagian bernomor, grid 2 kolom (1 kolom
    di ponsel), header minimal, tanpa footer seperti login. Validasi: kolom merah + ringkasan + gulir ke kolom pertama
    yang salah. CSS/JS ditambahkan ke auth.css & tf-auth.js. Belum di-commit.
    **Existing User** (`existing-user.html` ditulis ulang + `otp.html` baru, 2026-10-12). Alur (revisi Rendi): 1 Cek data →
    2 Pilih kontak → 3 Kode email (OTP) → 4 Lengkapi data di register.html. Fitur produksi shop.toffin.id/existing-user
    (POST /apiv2/existing-user) dipertahankan dengan nama field sama: radio cabang `instance_id` (18 cabang dengan id
    produksi 8–34, Jakarta tercentang default seperti produksi, diurutkan abjad + Casa Toffin & THI Toffin di akhir) sebagai
    grid chip 3 kolom (2 di ponsel), kolom `email` + tooltip, tempat widget reCAPTCHA ditandai komentar, tombol "Cek data
    saya". Langkah 2 produksi (`contact-terdaftar.html` lama) digabung ke kartu yang sama: judul berganti, indikator 4
    langkah, kartu kontak (ikon toko/orang, nama, alamat, nomor telepon **disamarkan sebagian**, data kontak contoh di
    `data-au-contact`, tombol Pilih → simpan ke sessionStorage `tfExisting` → otp.html), tombol garis "Bukan salah satunya,
    daftar akun baru" → register.html, tautan "Ubah cabang atau email" kembali ke langkah 1. Di kartu 460 px hanya label langkah aktif yang tampil agar 4 langkah muat. Keadaan tidak ditemukan:
    alert merah + tautan daftar (contoh: email berisi "baru"). `otp.html`: kartu 460 px, 6 kotak digit (auto-maju, backspace
    mundur, tempel 6 digit sekaligus, `autocomplete=one-time-code`, kirim otomatis saat lengkap), kode dikirim ke **email yang diisi di langkah 1** (keputusan Rendi: OTP via email, bukan WhatsApp; alamat
    ditampilkan utuh karena diketik pengguna sendiri), ajakan cek folder spam/promosi, kirim ulang dengan hitung mundur 60 detik, tautan CS; contoh: kode 123456 benar → register.html?existing=1,
    lainnya alert merah. `register.html?existing=1`: kartu tautan Existing User disembunyikan, diganti catatan hijau
    "Kontak terverifikasi", tipe akun + nama/perusahaan/alamat/kode pos terisi dari kontak (nomor tersamar tidak diisi,
    diketik ulang). Kartu Existing User 560 px (`.au-card--mid`), header minimal, tanpa footer. `contact-terdaftar.html`
    dan `check-email.html` tidak lagi dipakai alur ini. CSS/JS ditambahkan ke auth.css & tf-auth.js. Belum di-commit.

26. **Halaman Flash Sale** (`flashsale.html` ditulis ulang di atas chrome v2, 2026-10-12). Chrome dari product-list.html
    (header, widget chat, footer penuh karena halaman jelajah), bingkai `.tf-flash` + countdown dari home-modern.css
    (selektor `.tf-home .tf-flash` diperluas jadi `:is(.tf-home, .tf-fsp) .tf-flash`, homepage tidak berubah). Permintaan
    Rendi: **sesi yang akan datang dipisah** dari yang berlangsung. Susunan: breadcrumb, judul + kalimat S&K, **pita sesi
    lengket** di bawah header (dua kartu tab: "Sedang berlangsung · Berakhir 14 Okt, 23.59 WIB · 8 produk" dan "Akan
    datang · Mulai 17 Okt, 10.00 WIB · 6 produk"; klik = gulir halus, tab aktif mengikuti bagian yang terlihat via
    IntersectionObserver, titik merah berkedip di tab berlangsung). **Sesi 1** bingkai oranye `.tf-flash--live`: judul
    "Flash Sale Hari Ini", countdown "Berakhir dalam", grid 5/4/3/2 kolom kartu produk global (galeri `data-tf-pg`, badge
    diskon, harga coret, **bar stok** `.fs-stock` pola Shopee: "Tersisa N" merah bila ≤ 5, selain itu "Terjual N%", Add to
    cart). **Sesi 2** bingkai lembut `.tf-flash--soft`: "Flash Sale Berikutnya" + jadwal berikon kalender, countdown
    "Dimulai dalam", kartu `.is-soon` (badge hitam "Segera", harga flash disembunyikan "Rp ??.???.???" + catatan "dibuka
    saat sesi dimulai", harga normal coret, tombol **Ingatkan saya** → "Pengingat aktif" hijau), catatan kaki pengingat
    email/notifikasi 15 menit sebelum mulai. Modal S&K `#fs-info-modal` disalin dari homepage (Bootstrap). CSS baru
    `assets/css/flash-page.css`, JS baru `assets/js/tf-flash.js` (hitung mundur untuk semua `.fs-countdown[data-end|data-start]`
    tanpa id, bagian diberi `.is-ended` saat habis; pita sesi; tombol ingatkan). tf-app.js tetap dimuat untuk ikon hati;
    countdown lamanya tidak jalan karena tidak ada id `fsDays`. Ikon baru `i-bell`, `i-bell-ringing` di sprite halaman.
    Catatan: countdown "Flash Sale Berikutnya" di homepage (`fsNext*`) belum punya JS; tf-flash.js bisa dipakai di sana
    dengan mengganti id menjadi `data-fs-*` + `data-start`. Diuji 1366/500 px headless. Belum di-commit.
    **Revisi 2026-10-13 (permintaan Rendi: samakan fitur dengan produksi shop.toffin.id/current-flash-sale, pakai kartu
    produk & filter terbaru).** Fitur produksi yang dipetakan: hitung mundur + S&K → banner oranye ringkas; baris kategori
    cepat (`cid`, kirim otomatis) → chip kategori sinkron dengan sidebar; modal "Filter Produk" (Urutkan + kategori
    berkelompok + harga) → sidebar `.tf-filter` dari daftar produk (drawer + tombol Filter di < 992 px); `order=price /
    price_desc` → pilihan Urutkan dengan nilai sama (+ Paling sesuai, Diskon terbesar, Hampir habis); `price-min/max` →
    kolom Harga flash; kolom "Search..." → pencarian di dalam flash sale; halaman `?page=` → auto-load per 15 + skeleton.
    Kategori mengikuti produksi: Coffee Machine (Home/Commercial Espresso), Ingredients (Sauce, Syrup, Concentrate, Powder,
    Ancillary), Coffee Grinder (Espresso Grinders), Gelato (Gelato/Soft Ice Ingredients), Kitchen Equipment (Griddle,
    Burner, Fryer, Grill, Chiller & Freezer, Ice Maker, Pastry Showcase), Other Equipment (Other Equipment, Food Service,
    Cleaning, Utility Refuse, Washroom); sub tampil saat induk dicentang, induk tanpa sub tercentang = semua sub. Tambahan
    v2: filter Diskon (radio 50/30/20/10%+, bisa dibatalkan dengan klik ulang), Brand, tag filter aktif + "Hapus semua",
    keadaan kosong dengan tautan ke flash sale berikutnya. Sesi dipisah jadi **tab** (bukan gulir): "Sedang berlangsung"
    dan "Akan datang" (`#akan-datang` membuka tab kedua; grid 6 kolom kartu `.is-soon`). Parameter URL: `?order=`, `?q=`,
    `?cat=` (kategori induk). 30 produk contoh (4 teratas = produk produksi 13 Okt) dibuat skrip rakit, data di
    `tf-flash.js`; halaman memuat product-list.css untuk sidebar/toolbar/grid, tf-plp.js tidak dimuat. Diuji headless:
    awal 30 produk, `?cat=Ingredients&order=price` → 8 produk urut naik, tab akan datang, 500 px.
    **Revisi kedua 2026-10-13 (Rendi: "filter samakan saja dengan produk list general").** Panel filter kini identik
    dengan product-list.html: grup Kategori, Brand, Harga (judul "Harga", bukan "Harga flash"); kategori = 7 induk daftar
    produk (Coffee Machine dengan 5 sub, Coffee Grinder, Ingredients, Water Treatment, Manual Brew, Gelato & Soft Ice,
    Other Equipment), sub memakai `data-cat` dan logika cocok induk-atau-sub yang sama dengan tf-plp.js. **Dihapus**: grup
    Diskon, chip kategori cepat, tombol "Hapus semua". `cid` produksi dipetakan ke kategori daftar produk (mis. Sauce/Syrup →
    Ingredients, Griddle/Fryer/Ice Maker → Other Equipment). 7 produk contoh ditambah supaya semua kategori berisi (37
    produk). Pencarian di dalam flash sale tetap ada karena fitur produksi. Diuji: `?cat=Coffee Machine` → 8 produk, 5 sub
    tampil.
    **Revisi ketiga 2026-10-13 (opsi A, pilihan Rendi): kepala ganda dihapus.** Sebelumnya judul, status "Sedang
    berlangsung", waktu berakhir, dan tautan S&K masing-masing muncul dua kali (kepala halaman polos + banner oranye).
    Kini banner `.tf-fsp__banner` = kepala halaman: H1 "⚡ Flash Sale", satu kalimat pengantar + S&K, hitung mundur.
    Tab sesi pindah ke bawah banner (tab berlangsung hanya "37 produk", tab akan datang tetap menyebut jam mulai).
    Banner punya dua varian `data-fs-banner` yang ikut tab aktif: oranye "Berakhir dalam" dan lembut "Flash Sale
    Berikutnya" + jadwal + "Dimulai dalam"; panel akan datang tinggal judul "Produk Flash Sale Berikutnya" + grid 6 kolom
    kartu bergaris + catatan pengingat. Status berakhir diteruskan dari banner ke panel lewat `data-fs-banner`. Diuji
    1366 px (dua tab) dan 500 px: produk pertama kini terlihat di layar pertama ponsel.
    **Revisi keempat 2026-10-13.** Kalimat banner dibuat umum: "Harga spesial untuk produk pilihan, berlaku selama waktu
    dan stok masih tersedia." (batas bayar 10 menit tetap di modal S&K). Label stok kartu selalu "Terjual X%", "Tersisa N"
    merah dihapus. Kolom cari dan Urutkan tidak sebaris karena `label.tf-plp__sort` mewarisi `margin-bottom: .5rem`
    Bootstrap (naik 4 px); diperbaiki di product-list.css (`margin: 0 0 0 auto`), jadi daftar produk ikut lurus. Diukur
    headless: kolom cari, label, dan select sama-sama top 334 px, tinggi 40 px.
    **Revisi kelima 2026-10-13.** Bar stok + label "Terjual X%" dihapus dari kartu (kartu kini sama dengan kartu daftar
    produk: badge diskon, harga, harga coret, Add to cart); CSS `.fs-stock` dibuang. Urutan "Hampir habis" ikut dihapus
    karena stok tidak lagi terlihat; data `left/total` di katalog contoh dibiarkan untuk backend nanti.
    **Revisi keenam 2026-10-13.** Tab "Akan datang" menampilkan semua produk sesi berikutnya tanpa filter: 30 produk
    contoh (`NEXT` di tf-flash.js, dibuat skrip rakit), dirender JS per 12 dengan skeleton (jeda 500 ms saat tab pertama
    dibuka, 900 ms per batch berikutnya) lewat pemuat umum `pager()` (IntersectionObserver pada sentinel + cadangan event
    scroll + tombol "Muat lebih banyak"). Tombol "Ingatkan saya" kini lewat delegasi karena kartunya dinamis. Catatan
    "Harga flash dibuka saat sesi dimulai" dihapus dari kartu (tetap di kalimat banner). Diuji headless: skeleton tampil
    saat tab dibuka, batch 12 → 24 → 30 lalu status "Semua 30 produk sudah ditampilkan". Muat-saat-gulir tidak bisa diuji
    headless (event scroll tidak terpicu; product-list.html yang sudah jalan pun tidak bertambah di uji yang sama).

27. **Rename halaman detail** (2026-10-13, permintaan Rendi). `product-single.html` → `detail-produk.html` dan
    `product-single-flashsale.html` → `detail-produk-flashsale.html` (git mv, riwayat ikut). 522 tautan di 38 file
    shop.toffin-v2 diganti (halaman v2, halaman brand/kategori lama, tf-plp.js, tf-reco.js, tf-search.js, tf-flash.js,
    product-detail.css, catatan ini); tidak ada rujukan dari luar shop.toffin-v2. Catatan langkah lama di atas ikut memakai
    nama baru. Di kedua halaman detail baris stok flash sale ("Tersisa 4 dari 12" + bar) dihapus beserta 5 aturan
    `.pd-fsbar__stock`; kotak flash kini hanya hitung mundur. Tanggal contoh hitung mundur 12 Okt (sudah lewat, tampil 00)
    disamakan dengan halaman Flash Sale: 15 Okt 23.59 WIB.
    **Lanjutan (2026-10-13): potongan "Lihat selengkapnya" ala Tokopedia** di tab Deskripsi & Spesifikasi kedua halaman
    detail (tab tetap). Panel diberi `data-pd-clamp="desc|spec"`; tf-product.js membungkus isi panel dalam `.pd-clamp` dan
    menaruh tombol `.pd-more` di dalam panel (ikut tersembunyi saat tab berganti). Deskripsi: tinggi maks ±7 baris
    (`1.65em × 7`) + pudar putih 64 px, tombol "Lihat selengkapnya" ⇄ "Sembunyikan" (menutup dari bawah menggulir kembali ke
    awal panel). Spesifikasi: 6 baris pertama, tombol "Lihat semua spesifikasi (N)". Hanya dipasang bila isi memang lebih
    panjang (deskripsi lebih dari 24 px di atas batas, spesifikasi > 6 baris); panel yang tersembunyi diukur saat tabnya
    dibuka; pengukuran awal menunggu `load` (font & gambar). Diuji skrip: deskripsi 162/313 px → dibuka → ditutup,
    spesifikasi 6 → 8 baris, tombol deskripsi tersembunyi di tab Spesifikasi.

28. **Paket Bundling: kartu paket dirapikan** (2026-10-13, permintaan Rendi). Masalah: celah kosong besar di ringkasan
    (nama di atas, harga di dasar), bingkai bertumpuk (bingkai baris + panel ringkasan + garis tiap kartu produk), foto
    paket Cafe Cold Bar berupa poster promo bertuliskan nama & harga, kartu produk di ponsel terlalu tinggi.
    Perubahan: ringkasan berlatar rata `#fff8f0` (gradien + bulatan dekoratif dibuang), isi dikelompokkan & dipusatkan
    vertikal: "ISI N PRODUK" (teks oranye kecil, bukan pil), nama 18 px, garis putus-putus, "Harga paket", harga, **harga
    satuan dicoret + pil Hemat** (total isi paket dihitung dari harga item; persen lama ternyata sudah cocok semua),
    tombol. Isi paket di atas latar `#f7f8fa` dengan kartu putih tanpa garis; bingkai baris `overflow: hidden` + bayangan
    halus saat hover. < 992 px: kategori + nama kiri, harga + satuan dicoret + tombol kanan; < 768 px: harga kiri, tombol
    kanan sebaris. Preset `bundle-items` (tf-sliders.js, hanya dipakai halaman ini): 2.6 kartu di ponsel, 3.2 ≥ 576,
    4 ≥ 768 (sebelumnya 2.2 / 2.5 / 3). Foto poster `osion ice maker.jpg`, `allegra blender.jpg`, `allegra carbonator.jpg`,
    `Allegra oven.jpg` dipotong ke area produk (969×860) dan latar abunya diputihkan (flood fill dari sudut) menjadi
    `images/bundle-*.jpg`; file asli tidak diubah. Diuji 1366/900/500 px. Catatan: beberapa foto contoh tidak sesuai nama
    (mis. Bravo Filter Cartridge C500 memakai foto mesin espresso, `product-3.jpg` berlatar abu) — data contoh, belum diubah.

29. **Halaman promo bundling** (2026-10-13, permintaan Rendi: ikuti produksi
    shop.toffin.id/bundle/italian-select-promo-oktober-2026/57, campur desain yang sudah dijelajahi supaya menarik, header
    berjudul utama promo). `product-bundle.html` kini halaman satu promo: **22 paket produksi** (nama, harga paket, isi &
    harga item sama dengan produksi; awalan "Italian Select Promo" dibuang dari nama paket), foto 31 produk diunduh dari
    produksi ke `images/bundle-promo/` (JPG ≤ 800 px, latar putih, total 1,2 MB). Versi 12 paket contoh sebelumnya
    dicadangkan di scratchpad sesi (tidak di repo). Susunan:
    (1) **Header promo** `.tf-promo`: blok gelap espresso + kilau oranye, trikolor Italia kecil di tepi atas, eyebrow
    "Promo Bundling", H1 "Italian Select Promo / Oktober 2026", satu kalimat, tiga fakta (22 paket pilihan, hemat hingga
    20 %, mulai Rp 22,9 jt), kolase tiga mesin di ubin putih miring (disembunyikan < 992 px).
    (2) **"Paling hemat di promo ini"**: paket dengan hemat terbesar (Hario EEM, 20 %) memakai baris model terpilih
    langkah 22/28 (`.tf-bundle--feat`, bingkai & bayangan oranye tipis).
    (3) **Semua paket**: judul + jumlah, Urutkan (Paling sesuai, Hemat terbesar, Harga terendah, Harga tertinggi), chip
    brand mesin (Hario 1, Nuova Simonelli 8, Vibiemme 4, Victoria Arduino 6, Allegra 3), grid kartu tenang `.tf-pk`
    4/3/2 kolom (1 kolom mendatar di ponsel): pil Hemat %, satu foto mesin, brand · N produk, nama 2 baris, foto mini isi
    paket lain (+N bila > 4), harga paket + total satuan dicoret, "Lihat isi paket" (details: foto, nama, harga tiap item),
    tombol Tambah paket. tf-bundle.js: modal varian membaca `[data-tf-bundle]` + `[data-name]` (baris maupun kartu),
    chip & urutkan menyusun ulang grid. CSS header lama `.tf-bundle-head` dihapus. Diuji 1366/500 px + skrip: chip
    Vibiemme → 4, urut termurah 22,9/30,45/64,9 jt, urut hemat 20/19/17 %, modal Appia Life V 1 Group → 6 item.
    Catatan data produksi: Eureka Mignon Tamper dan Eureka Disko Tamper tercatat Rp 10.000.000, kemungkinan salah input;
    angka ini ikut menaikkan persen hemat semua paket yang memuatnya.
    **Dua versi untuk dipilih (2026-10-13, permintaan Rendi).** Header promo, chip brand, dan Urutkan sama di keduanya.
    **Versi kartu** = `product-bundle.html` (seperti di atas: "Paling hemat" model baris + grid kartu `.tf-pk` dengan
    "Lihat isi paket"). **Versi geser** = `product-bundle-geser.html`: ke-22 paket tampil sebagai baris `.tf-bundle`
    (ringkasan kiri + slider isi, model langkah 22/28), tanpa bagian unggulan terpisah; paket hemat terbesar diberi
    penanda gelap "Paling hemat" (`.tf-bundle__best`, < 992 px di baris grid `best` paling atas). Penyaring tf-bundle.js
    kini memakai `[data-pk-card]` (kartu atau baris). Pengalih **PRATINJAU** (`.tf-preview-switch`, garis putus-putus di
    bawah remah roti) menautkan kedua halaman; hapus pengalih + file versi yang tidak dipilih setelah keputusan. Kedua file
    dibuat skrip rakit yang sama dari data produksi. Diuji: geser → chip Victoria Arduino 6, urut hemat 20/19/17 %, modal
    6 item, 22 slider aktif; kartu → chip Allegra 3, urut termahal di atas.
    Foto `images/bundle-*.jpg` hasil langkah 28 (poster Osion/Allegra dipotong) dihapus karena halaman tidak lagi memakai
    12 paket contoh; foto promo kini di `images/bundle-promo/`.
    **Keputusan Rendi 2026-10-13: versi kartu.** `product-bundle-geser.html`, pengalih PRATINJAU, dan CSS
    `.tf-preview-switch` / `.tf-bundle__best` dihapus. Revisi: (a) copy mengikuti produksi: tombol **"Add to cart"**
    (sebelumnya "Tambah paket"), "Harga paket", eyebrow "Promo Bundling", petunjuk geser "Geser untuk lihat semua produk
    dalam paket" di baris unggulan, judul & teks popup sama dengan produksi ("Pilih varian produk", "Lengkapi varian tiap
    produk sebelum menambah paket ke keranjang.", "Varian warna", "Pilih varian"); kalimat karangan di header dibuang
    (produksi hanya judul); nama paket tetap tanpa awalan "Italian Select Promo" karena sudah ada di header.
    (b) Tanda "+" sebelum foto mini isi paket dihapus. (c) **Alur Add to cart** (tf-bundle.js, ditulis ulang): varian
    diambil dari modal produksi (`#bundle-variant-<id>`): Oscar Home (Black/Red), Appia Life S 1G (Red), Appia Life V 1G
    (Black/White), Appia Life V Compact (White), Appia Life V 2G (Black/White), Maverick T3 2G (Black/White/Stainless).
    Paket yang memuat salah satunya (6 paket, label "Pilih varian" di pojok foto kartu) membuka popup: info paket +
    jumlah produk yang perlu dipilih, item bervarian ditandai "Wajib pilih", kirim tanpa memilih → select merah + "Pilih
    varian dulu", popup tetap terbuka; tombol Batal + Add to cart. Paket tanpa varian (16) langsung masuk keranjang.
    Masuk keranjang (contoh tanpa backend): angka `.tf-util__badge` +1 dan berdenyut, tombol sesaat hijau "Masuk
    keranjang", notifikasi gelap di bawah tengah "Paket X masuk keranjang · Lihat keranjang" (3,2 dtk; di atas navigasi
    bawah ponsel). Produksi: POST /apiv2/bundle/cart (bundle_id + product_id per item). Diuji skrip: Hario EEM langsung
    masuk (badge 1, tanpa popup); Oscar Home → popup 1 select, kirim kosong ditolak, pilih Red → badge 2.
    **Revisi berikutnya (2026-10-13):** (a) bagian "Paling hemat di promo ini" dihapus; halaman = header promo → Semua
    paket. Karena tidak ada slider lagi, Swiper CDN (CSS + JS) dan tf-sliders.js tidak dimuat di halaman ini; CSS baris
    `.tf-bundle*` di product-bundle.css kini tidak dipakai halaman mana pun (dibiarkan sebagai model baris).
    (b) **Kartu paket = kartu produk global** (`.product.tf-pk` + `.img-prod`, `.fs-tag` merah berisi persen hemat,
    `.fs-body`, `.fs-product-title` 2 baris, `.fs-price-new/old`, `.fs-actions .fs-btn.fs-btn-primary` "Add to cart"),
    jadi gaya diatur tf-products.css; CSS kartu buatan sendiri (`.tf-pk__media/save/body/brand/title/price/cta`)
    dihapus. Judul langsung di atas, di bawahnya kecil "N produk dalam paket" (baris brand mesin dibuang), lalu foto mini,
    harga, "Lihat isi paket" (harga item kini di bawah nama agar muat di kartu sempit), tombol. Label "Pilih varian" di
    kanan atas foto (posisi hati). Grid 5/4/3/2 kolom seperti daftar produk. Diuji: harga lima kartu baris pertama
    sejajar (top 886 px), alur Add to cart tetap (langsung / popup varian).
    **Revisi (2026-10-13):** grid **4 kolom** (≥ 992 px; 3 di 768–991, 2 di bawahnya); teks "N produk dalam paket" di bawah
    judul dihapus (jumlah kini di judul panel isi). **Glitch "Lihat isi paket"** diperbaiki: sebelumnya `<details>`
    memanjangkan kartu → seluruh baris grid (stretch) ikut memanjang dan tombol semua kartu di baris itu melompat. Kini
    isi paket tampil sebagai **panel `.tf-pk__panel` di atas area foto** di dalam kartu (absolute, latar putih, bisa
    digulir, judul "Isi paket · N produk"); batas bawah panel `--isi-bottom` dihitung tf-bundle.js tepat di atas tautan,
    jadi tautan ("Tutup isi paket"), harga, dan tombol tetap terlihat; hanya satu panel terbuka sekaligus; dihitung ulang
    saat resize. Diuji: tinggi 4 kartu baris pertama & posisi tombol sama sebelum/sesudah membuka (514 px / 1007 px).
    Lanjutan: grid jadi **5 kartu per baris** di ≥ 1200 px (4 di 992–1199, 3 di 768–991, 2 di bawahnya), sama dengan
    daftar produk. Diuji: 1366 px → 5 kolom, 1100 px → 4 kolom; membuka isi paket tidak mengubah tinggi kartu (453 / 479 px).
    **Keputusan akhir (Rendi, atas saran): 4 kolom + isi kartu diperbesar.** 5 kolom terlalu padat untuk kartu paket
    (foto mini, label varian, panel isi); 4 kolom dengan skala kartu global terlihat kecil. Grid 4 / 3 / 2 kolom
    (≥ 992 / 768 / di bawahnya), jarak 20 px; blok "skala kartu paket" (`@media (min-width: 768px)`, hanya `.tf-pk`):
    judul 13,5 → 15 px, harga 16 → 19 px, harga coret 12 → 13 px, foto mini 28 → 34 px, tombol 36 → 42 px (teks 14 px),
    padding badan kartu 12 → 16 px, label diskon & varian sedikit lebih besar, panel isi (foto 34 px, teks 12,5 px).
    Kartu global di halaman lain dan tampilan ponsel tidak berubah. Diuji: 1366 px → 4 kolom, kartu 285 px, judul 15,
    harga 19, tombol 42 px; 900 px → 3 kolom; 500 px → 2 kolom ukuran global; tinggi kartu tetap saat isi dibuka.
    **Revisi (2026-10-13):** tiga fakta header (22 paket pilihan, hemat hingga 20 %, mulai Rp 22,9 jt) dihapus beserta CSS
    `.tf-promo__facts`; header = trikolor, eyebrow "Promo Bundling", judul, kolase mesin. Tautan panel "Lihat isi paket" →
    **"Lihat semua produk"** (terbuka: "Tutup daftar produk"). Tiap produk di panel kini **menaut ke detail produk**
    (`a.tf-pk__item` → detail-produk.html, latar oranye tipis saat hover); atribut data varian tetap di `li`. Diuji DOM:
    126 tautan produk, label berganti saat panel dibuka.
    **Klik kartu (keputusan Rendi, saran pertama):** foto & judul kartu tidak lagi menaut ke detail produk (kartu mewakili
    paket, bukan satu mesin) tetapi **membuka/menutup panel "Lihat semua produk"** yang sama. Keduanya kini `<button
    data-pk-open>` (foto: `.img-prod.tf-pk__open` dengan aria-label "Lihat semua produk di paket X"; judul: `.tf-pk__name`
    meniru `.fs-product-title a`, potong 2 baris, hover oranye), `aria-expanded` ikut status panel. Detail produk dicapai
    dari tiap produk di panel. Diuji: klik foto kartu 2 → panel kartu 2 terbuka, URL tetap; klik judul kartu 4 → panel
    pindah ke kartu 4; klik tutup → semua tertutup.
    Lanjutan: teks "Tanpa varian" di popup dihapus (produk tanpa varian cukup nama, `margin: 0` agar rata tengah foto).
    Nama produk di panel isi paket **satu baris**, terpotong "…" mengikuti lebar kartu (`em` nowrap + ellipsis), nama
    lengkap di atribut `title`; harga tetap di baris kedua. Diuji: tinggi nama 16 px semua, nama Brita Filter Head
    terpotong; popup Appia Life S 1 Group tanpa teks "Tanpa varian".
    **Dirapatkan (2026-10-13):** popup varian: baris 12 → 7 px padding, foto 54 → 40 px, nama 13 px, select 38 → 34 px,
    teks pengantar & info paket lebih rapat, tinggi maks badan popup 60 → 66 vh. Panel isi paket: jarak antar produk
    10 → 4 px, foto 34 → 30 px, padding panel 16 → 12/14 px. Diukur (paket 6 produk): popup isi 582 px (perlu gulir,
    terlihat 488) → 440 px (muat tanpa gulir); baris tanpa varian 87 → 61 px; daftar panel 254 → 221 px.
    **Kartu paket dirapatkan (2026-10-13, maksud Rendi: ruang di kartu luar):** padding badan kartu 16/16/18 → 12/14/14 px,
    jarak judul → foto mini 10 → 6, foto mini 34 → 30 px (jarak bawah 14 → 8), "Lihat semua produk" 10 → 6, tombol 42 → 40 px
    (jarak atas 14 → 10), jarak antar kartu 20 → 16 px; nilai ponsel ikut dirapatkan sedikit. Tinggi kartu 559 → 530 px.
    Judul tetap dicadangkan 2 baris (aturan kartu global) supaya harga & tombol sejajar antar kartu.
    **Panel "Isi paket" dilonggarkan lagi (Rendi):** jarak antar produk 4 → 10 px (ponsel 8), foto 30 → 34 px, padding
    panel 16 px, judul panel diberi garis putus-putus bawah + jarak 12 px. Paket 6 produk tetap muat tanpa gulir di
    1366 px (431/431) dan 500 px (346/346); tinggi kartu tidak berubah (530 px).

30. **Aktivasi pendaftaran** (2026-10-13, permintaan Rendi: setelah isi email ke halaman OTP, samakan dengan Existing User).
    `check-email.html` (template Winkel lama: judul REGISTER, kotak email, tombol Check) ditulis ulang di chrome auth v2
    (`au-card--solo`, eyebrow "Aktivasi pendaftaran", langkah 1 Email · 2 Kode email · 3 Akun aktif, satu kolom email,
    tombol "Kirim kode"). Kirim → `otp.html?flow=aktivasi`: halaman OTP yang sama, JS mengganti eyebrow, teks, langkah,
    dan tautan Kembali (→ check-email.html). Kode benar → `login.html?aktif=1` dengan catatan hijau "Akun Anda sudah aktif",
    email terisi, fokus ke kata sandi. Email dari register.html dibawa lewat `sessionStorage.tfActivate` dan terisi otomatis.
    Contoh tanpa backend: email berisi "baru" → alert belum terdaftar; berisi "aktif" → alert sudah aktif; kode 123456.
    **Koreksi 2026-12-16** (Rendi): form daftar dulu masuk ke check-email.html, padahal halaman itu hanya untuk pengguna yang
    melewatkan OTP. Sekarang: daftar baru → `otp.html?flow=daftar` (langkah Isi data · Kode email · Akun aktif) → login.html?aktif=1;
    Existing User: email terisi otomatis di register.html?existing=1 dan, bila tidak diganti, langsung login.html?aktif=1 tanpa
    OTP kedua (bila email diganti → OTP); lewat OTP → login.html › "Aktivasi pendaftaran" → check-email.html → OTP → aktif.
    Pesan baru: login.html akun belum aktif (contoh: email berisi "belum") → "Aktifkan sekarang"; register.html email sudah
    terdaftar (contoh: "aktif" → masuk, "belum" → aktifkan). `?next=` halaman masuk disimpan di `sessionStorage.tfNext` sehingga
    daftar/aktivasi di tengah checkout kembali ke checkout; tanpa next, akun yang baru aktif masuk ke beranda (`?auth=in`, contoh).
    Baris "Email sudah tidak bisa diakses? Hubungi Customer Service" di otp.html dihapus.

31. **Keranjang: flash sale + varian isi paket** (2026-10-13, permintaan Rendi; skenario stok antar cabang tidak dibuat
    karena sudah terwakili produk dari beberapa distributor). Item flash sale (`.tf-item.is-fs`, contoh di Toffin Jakarta
    dan Toffin Surabaya): tag merah "Flash Sale" + hitung mundur sesi, harga merah + coret + persen, catatan "Maks. N per
    akun" (data-fs-limit → max stepper; tombol + mati dan catatan merah "batas tercapai" saat penuh). Sesi habis
    (data-fs-end, contoh dalam detik sejak halaman dibuka; tamper berakhir 45 detik) → tag abu "Flash sale berakhir",
    harga kembali normal (data-fs-normal), batas dilepas, total dihitung ulang. Ringkasan: catatan merah "Ada N barang
    flash sale, voucher tidak berlaku" bila ada flash sale terpilih. Stepper semua barang kini memakai atribut `max`.
    Isi paket bundling menampilkan varian terpilih sebagai chip ("Warna: Chrome"). Harga satuan & "Rp … · 1 pcs" tidak
    lagi patah per kata di ponsel. Produksi: waktu akhir sesi & batas per akun dari server.
    **Lanjutan (Rendi):** varian hanya warna, keterangan ukuran/kemasan/roast di baris varian dihapus; teks "Gratis ongkir
    Jabodetabek" di paket dihapus. Barang yang **tidak bisa di-checkout** dinonaktifkan (`.is-off`: checkbox mati, tanpa
    stepper & total, tidak ikut ringkasan): paket berisi produk tidak tersedia (catatan "Ada produk di paket yang tidak
    tersedia", isi paket tetap bisa dibuka) dan produk biasa yang tidak tersedia ("Produk tidak tersedia"; varian kosong
    diperlakukan sama, tanpa catatan varian/tautan ganti warna). tf-cart.js otomatis menonaktifkan paket yang memuat `.tf-sub.is-off`.
    **Konfirmasi hapus (Rendi, 2026-10-14):** tombol hapus barang, hapus distributor (ikon tempat sampah di kepala grup), dan
    "Hapus" barang terpilih kini membuka pop-up #cart-confirm (dialog ringan tanpa Bootstrap JS): ikon, judul sesuai aksi
    ("Hapus barang ini?" / "Hapus paket ini?" / "Hapus semua barang dari Toffin X?" / "Hapus N produk terpilih?"), pesan
    (paket: beserta isinya; flash sale: harga belum tentu tersedia lagi), daftar maks. 3 produk + "+N produk lainnya",
    tombol Batal / Hapus (merah). Tutup lewat Batal, Esc, atau klik latar; fokus awal di Batal.
    **Qty 0 = hapus (Rendi):** di qty 1 tombol minus tetap aktif (abu-abu) dan ditekan → konfirmasi hapus yang sama; mengetik 0
    atau mengosongkan kolom jumlah juga → konfirmasi; Batal/Esc mengembalikan qty ke 1. Ikon minus tidak diganti tempat sampah
    (tombol hapus sudah ada di sebelahnya).

32. **Checkout** (2026-10-14, permintaan Rendi: rapi & modern, sesuai kasus keranjang, plus QA). `checkout.html` (template
    Winkel) ditulis ulang di stack v2: header fokus (logo, langkah Keranjang ✓ → Checkout → Pembayaran, "Pembayaran aman";
    ponsel "← Checkout"), dua kolom dengan ringkasan sticky, footer ringkas. Isi = barang terpilih di cart.html (3 distributor):
    alamat + pinpoint + dialog ganti alamat; satu kartu per distributor (barang flash sale dengan hitung mundur & harga kembali
    normal, paket bundling + varian, bonus produk, catatan QC mesin 2–3 hari, pilih kurir dengan alasan bila tidak tersedia,
    Kurir Toffin gratis ongkir, asuransi 0,2%, catatan 200 karakter); metode bayar (VA BCA/Mandiri/Permata/BRI/BNI, Kartu
    Kredit, OVO dengan batas, Credit Limit dengan cek saldo); ringkasan (voucher/kode promo dalam dialog, hanya non-flash sale;
    Toffin Point; rincian ongkir, asuransi, admin, voucher, poin; poin yang didapat; S&K + Informasi Pengiriman dalam dialog).
    Tombol bayar terkunci sampai alamat ter-pinpoint, semua kurir dipilih, metode bayar valid, dan S&K disetujui; saat ditekan
    muncul daftar "yang perlu dilengkapi" dan kartu terkait disorot. Ponsel: bar sticky total + Bayar, dialog jadi lembar bawah.
    File: `assets/css/checkout.css`, `assets/js/tf-checkout.js` (dialog tanpa jQuery). Kelas alamat memakai `.tf-coaddr`
    (bukan `.tf-addr`, sudah dipakai modal alamat di tf-layout.css). Simulasi kasus: `checkout.html?qa=1`; daftar uji &
    keputusan terbuka: `QA-checkout.md`. Angka biaya admin, voucher, poin = contoh.
    **Revisi (Rendi):** alamat tujuan dipilih **per distributor** (beda gudang), kartu alamat global dihapus. Tiap kartu
    distributor: "Dikirim dari gudang X", blok pengiriman = alamat tujuan (Ubah alamat → dialog untuk distributor itu, opsi
    "Pakai untuk semua pengiriman") → **jenis pengiriman** (pil Kurir Toffin/Regular/Express/Same Day/Cargo + "mulai Rp X"
    atau alasan tidak tersedia) → **ekspedisi** di jenis itu (otomatis terpilih bila hanya satu) → asuransi & catatan.
    Ketersediaan & tarif dari `data-ship-cfg` + alamat (`#co-addresses`): Kurir Toffin hanya wilayah gudang, Same Day hanya
    satu kota, Express/Same Day tidak untuk mesin berat, tarif ×0,5 bila satu wilayah; ganti alamat mereset pilihan.
    Alamat belum pinpoint mengunci pengiriman distributor itu. QA tambahan `case=split` (Bandung → Outlet Bandung).
    **Revisi 2 (Rendi): alamat di atas, pengiriman di bawah + tiga usulan desain** (`checkout.html?ui=a|b|c`, bar pemilih
    muncul bila ada `?ui=`; default A). A: strip "Kirim ke" di kepala kartu, pengiriman terbuka (pil jenis + daftar
    ekspedisi) di bawah barang. B: strip yang sama, pengiriman jadi satu baris ringkas ("Regular · JNE REG — Rp 43.000")
    yang membuka lembar pilihan (#dlg-ship; isi [data-ship-select] dipindah ke dialog, kembali saat ditutup; tombol
    "Simpan pengiriman" aktif setelah ekspedisi dipilih). C: satu kartu "Alamat tujuan" di atas berisi baris per
    distributor (gudang → alamat → Ubah), kartu distributor berisi barang + pengiriman terbuka. Belum diputuskan.
    Pratinjau: `preview-checkout.html` (usulan A/B/C atau "Bandingkan semua" 3 ponsel berdampingan; isi Awal/Sebagian/
    Lengkap; Desktop/Ponsel; kartu kelebihan–kekurangan, B ditandai rekomendasi). Memakai checkout.html via iframe dengan
    `?ui=…&embed=1&demo=partial|full&focus=ship` (embed menyembunyikan bar usulan, focus menggulir ke bagian yang dibandingkan).
    **Revisi 3 (Rendi): B dipilih, A & C dihapus**, ditambah dua variasi B: **B1** (default B + sampai 3 kurir rekomendasi
    berlabel Gratis/Termurah/Tercepat langsung di kartu, plus "Pilihanmu" bila memilih lain lewat "Lihat semua") dan **B2**
    (barang dilipat jadi deretan foto "N barang · subtotal · ⚡ flash sale", catatan jadi tautan "+ Tambah catatan").
    `?ui=b` (default) | `b1` | `b2`; pratinjau membandingkan ketiganya. Pilihan lengkap selalu di lembar #dlg-ship.
    **Final (Rendi, 2026-10-14): usulan B diterapkan.** Kode B1/B2, pemilih `?ui=`, `?embed`, `?focus` dan
    `preview-checkout.html` dihapus. Kartu distributor = strip "Kirim ke" (Ubah → dialog alamat, opsi semua pengiriman) →
    barang → baris ringkas pengiriman (ikon hijau bila sudah dipilih) yang membuka lembar #dlg-ship (jenis → ekspedisi →
    "Simpan pengiriman") → asuransi & catatan. `?demo=partial|full` tetap ada untuk review/QA. Menunggu cek Rendi.
    **Metode bayar ringkas + faktur pajak (Rendi):** kartu pembayaran jadi satu daftar 4 baris (Virtual Account, Kartu
    Kredit, OVO, Credit Limit Toffin) dengan ikon, keterangan, biaya admin di kanan, alasan bila nonaktif; bank VA
    (BCA/Mandiri/Permata/BRI/BNI) muncul sebagai chip setelah VA dipilih dan wajib dipilih. Di bawahnya sakelar
    "Minta faktur pajak" (seperti desain lama): NPWP belum lengkap → kotak kuning "NPWP belum lengkap" + tombol
    "Lengkapi NPWP" (dialog #dlg-npwp: nama, nomor 16 digit, alamat, foto opsional; tersimpan untuk pesanan
    berikutnya) dan pembayaran terkunci selama faktur diminta; NPWP lengkap → kotak hijau nama + NPWP terformat + Ubah.
    QA `case=npwp` = NPWP sudah ada di profil.
    **Credit Limit dihapus (Rendi, 2026-10-14):** metode bayar tinggal Virtual Account (pilih bank), Kartu Kredit, OVO.
    Pembeli tetap memilih metode di checkout; pembayaran diproses di halaman Xendit lalu kembali ke success-checkout.html.
    QA `case=cl` dihapus.
    **Pinpoint dari checkout (Rendi):** alamat belum pinpoint tetap bisa dipilih; tombol dialog alamat berubah jadi
    "Tandai lokasi & pakai" → dialog peta #dlg-pin (cari alamat, pin tetap di tengah, "Lokasi saya", nama jalan hasil
    reverse geocoding, "Simpan lokasi & pakai") → alamat dipasang + ditandai pinpoint. Tombol "Tandai lokasi" di kartu
    membuka peta yang sama. Tutup tanpa simpan = alamat lama tetap. Peta lewat modul baru **`assets/js/tf-map.js`**
    (API `TFMap.picker`; penyedia `leaflet` = Leaflet 1.9.4 + ubin Esri/OSM + Nominatim/Photon, dimuat saat peta pertama
    dibuka). Ganti ke Google Maps: isi penyedia `google` di tf-map.js (Maps JS API + Geocoder/Places) tanpa mengubah checkout.
    **Biaya packing (Rendi):** rincian harga kini berisi Ongkos kirim, Asuransi, **Biaya packing**, Biaya admin. Packing
    dihitung per distributor (contoh: ada mesin/grinder/equipment → packing kayu Rp 150.000, selainnya Rp 10.000), tampil
    juga di kaki kartu distributor ("Packing Rp X · Ongkir Rp Y") dan ikut dasar biaya admin kartu kredit.
    **Logo pembayaran (Rendi):** `images/payment/` berisi SVG BCA, Mandiri, Permata, BRI, BNI, OVO, Visa, Mastercard, JCB
    (sumber Wikimedia Commons, 2026-10-14; ganti dengan aset resmi dari payment gateway saat integrasi). Chip bank VA =
    kotak putih berlogo, terpilih = garis oranye + centang; baris VA & Kartu Kredit menampilkan deretan logo kecil
    (disembunyikan di VA saat chip tampil); OVO memakai logonya sebagai ikon. File 644, folder 755.

33. **Pesanan berhasil** (2026-10-14, permintaan Rendi: rapikan, lebih bagus & menarik). `success-checkout.html` (template
    Winkel "Checkout Complete": nama pemesan, Sales Order, total, status) ditulis ulang di chrome checkout (header fokus,
    ketiga langkah ✓, footer ringkas). Isi: hero (centang beranimasi + cincin + confetti sekali, menghormati
    prefers-reduced-motion; "Terima kasih, pesanan Anda kami terima!", nama pemesan & email, No. pesanan + tombol Salin,
    chip "Pesanan diproses", tanggal), 3 angka (total dibayar, metode + logo bank, Toffin Point didapat); status pesanan
    5 langkah (dibuat ✓, pembayaran diterima ✓, diproses ● termasuk QC mesin, dikirim, selesai; vertikal di ponsel);
    pengiriman per distributor (No. SO-1/-2/-3, foto barang bertumpuk, kurir + ongkir + estimasi setelah QC, alamat tujuan);
    kolom kanan: pembayaran (rincian bisa dibuka, total, "Lunas via …" + logo, poin & hemat, faktur pajak bila diminta),
    aksi (Lihat detail pesanan → my-account, Invoice → invoice.html, Belanja lagi), bantuan WhatsApp.
    Data: `tf-checkout.js` menyimpan ringkasan ke `sessionStorage.tfOrder` saat "Bayar sekarang"; `assets/js/tf-success.js`
    merender (dibuka langsung = contoh SAMPLE). CSS `assets/css/success.css` (dimuat sesudah checkout.css).
    Sempat dicoba pola Tokopedia/Shopee (keadaan menunggu pembayaran + nomor VA + cara bayar); **dibatalkan (Rendi)** karena
    pembayaran diproses di halaman **Xendit**, jadi success-checkout.html kembali ke versi di atas sebagai URL kembali setelah
    lunas. Cadangan versi Tokopedia/Shopee tidak disimpan di repo.
    **Disederhanakan (Rendi):** satu kartu di tengah (maks. 780 px): centang + "Terima kasih", nama pemesan & email,
    No. pesanan + Salin, chip "Pesanan diproses", tanggal, 3 angka (total, metode + logo, Toffin Point), satu baris info
    pengiriman ("3 pengiriman dari gudang Toffin Jakarta, Surabaya dan Bandung" + catatan QC), tombol **Lihat detail
    pesanan** (`detail-pembelian.html?so=…`) & **Belanja lagi**, bantuan WhatsApp. Status pesanan, pengiriman per
    distributor, rincian pembayaran, faktur → pindah ke halaman detail belanja (belum didesain ulang).
    **Opsi desain (Rendi minta opsi lain):** `success-checkout.html?ui=a|b|c|d` dirender `tf-success.js` dari templat:
    **A** kartu ringkas (saat ini), **B** struk (tepi bergerigi, total besar di atas, baris No. pesanan/status/pemesan/
    metode/poin/pengiriman), **C** panel terbelah (kiri hijau terima kasih + No. pesanan, kanan ringkasan + tombol;
    ponsel bertumpuk), **D** minimalis (chip ringkas + tombol + 3 langkah "Selanjutnya"). Pratinjau: `preview-success.html`
    (bandingkan 4 ponsel, atau satu usulan desktop/ponsel). Belum diputuskan.
    **Final (Rendi): B · Struk**, tanpa baris Toffin Point, Pengiriman, dan catatan konfirmasi/resi. Isi struk: centang,
    "Pembayaran berhasil", "Terima kasih, {nama depan}!", TOTAL DIBAYAR besar, tanggal, garis putus, baris No. pesanan
    (+ Salin), Status (chip "Pesanan diproses"), Pemesan, Metode (+ logo); tepi bawah bergerigi; tombol Lihat detail
    pesanan & Belanja lagi; bantuan WhatsApp. Opsi A/C/D, `?ui=`, dan `preview-success.html` dihapus.
    Efek pita jatuh (confetti) dihapus (Rendi); animasi tersisa: centang muncul + cincin berdenyut.

34. **Ikon jadi satu modul JS** (2026-10-14, permintaan Rendi). Sprite inline `<svg id="tf-icons">` yang disalin di 27 halaman
    (6 versi: dasar 64 simbol + tambahan per halaman, mis. eye/lock di halaman akun, bell di flash sale, lock/note/shield-check/
    settings-check di checkout, copy/download di sukses) digabung jadi **`assets/js/tf-icons.js`** (80 simbol: gabungan 78 +
    award & box yang dipakai bagian keunggulan homepage yang sedang dikomentari). Tiap halaman kini cukup
    `<script src="assets/js/tf-icons.js"></script>` tepat setelah `<body>`; skrip menyisipkan sprite di awal body. Tidak ada
    path yang berbeda untuk nama yang sama. `assets/icons/tf-icons.svg` & README diperbarui (salinan referensi + cara menambah
    ikon). Diuji: 27 halaman, sprite tersisip di posisi pertama body, 0 `<use>` tanpa simbol (termasuk ikon render JS).
    Alasan JS (bukan CSS mask): markup `<use>` tidak berubah, stroke tetap diatur `.tf-i`, `<script src>` jalan di file://.

35. **Akun saya didesain ulang** (2026-10-14, permintaan Rendi: menarik & rapi secara UI/UX). `my-account.html`: banner
    "My Account" + sidebar lama (.ta, tab Bootstrap, gaya inline) + 10 modal Bootstrap diganti. Kolom kiri: kartu profil
    (avatar inisial, nama, email, badge Member & status verifikasi), 2 kotak saldo (Toffin Points, Service Credit), menu
    berkelompok (Akun: Ringkasan, Daftar Belanja + jumlah berjalan, Favorit · Saldo: Toffin Points, Service Credit ·
    Pengaturan: Daftar Alamat, Metode Pembayaran, Profil & Keamanan · Keluar). Ponsel: profil ringkas + menu jadi tab geser
    yang menempel. Bagian: **Ringkasan** (baru: sapaan, pengingat verifikasi ID, 4 angka yang bisa diklik, 2 pesanan terakhir),
    **Daftar Belanja** (chip status Semua/Belum dibayar/Diproses/Dikirim/Selesai/Kedaluwarsa + jumlah, cari,
    kartu pesanan dengan status berwarna, catatan per status, aksi Bayar/Lihat detail/Lacak/Beli lagi), **Favorit** (kartu
    produk global, hapus + "Batalkan"), **Toffin Points** & **Service Credit** (kartu saldo bergradasi, S&K di dialog, chip
    Riwayat/Diperoleh/Dipakai/Akan kedaluwarsa, baris mutasi berikon), **Daftar Alamat** (kartu, utama di depan, tambah/ubah
    di dialog dengan validasi, hapus dengan konfirmasi + Batalkan, jadikan utama, pinpoint lewat tf-map.js), **Metode
    Pembayaran** (logo bank/kartu; baris & S&K Credit Limit dihapus 2026-11-03, Rendi), **Profil & Keamanan** (biodata + validasi, email terkunci, verifikasi
    ID unggah KTP/NPWP → "Sedang ditinjau", ubah sandi via tautan email, keluar, hapus akun dengan centang persetujuan).
    Hash lama (#settings, #daftar-belanja, …) tetap diarahkan. Tanpa jQuery/Bootstrap JS/datepicker di halaman ini.
    File: `assets/css/account.css`, `assets/js/tf-account.js`; dialog `.tf-dlg` & peta `.tf-pin` dipindah dari checkout.css
    ke **tf-layout.css** (komponen bersama). `assets/css/my-account.css` tidak dipakai lagi (dibiarkan, bisa dihapus).
    Diuji: semua tab, filter & cari pesanan, favorit + batalkan, alamat tambah/hapus/batalkan/utama/pinpoint, profil, sandi,
    hapus akun; desktop 1366 & ponsel 390.
    **Verifikasi ID lengkap (Rendi):** dua bagian berbingkai, **KTP** (No. KTP/NIK 16 digit, Nama sesuai KTP, Alamat sesuai
    KTP, foto) dan **NPWP** (No. NPWP 16 digit, Nama sesuai NPWP, Alamat sesuai NPWP, foto); foto JPG/PNG maks. 2 MB
    (pesan berbeda untuk format & ukuran). Status per bagian otomatis: Belum diisi / Belum lengkap / Lengkap. Kirim: bagian
    yang mulai diisi wajib lengkap, minimal satu bagian lengkap; berhasil → form terkunci, status "Sedang ditinjau" di
    bagian, kepala kartu, badge profil, dan pengingat Ringkasan disembunyikan. Produksi: simpan ke profil Odoo; data NPWP ini
    juga yang dipakai checkout untuk faktur pajak (dialog Lengkapi NPWP di checkout sebaiknya membaca/menulis data yang sama).
    Dipadatkan (Rendi): **KTP dan NPWP berdampingan** (dua kolom di desktop & tablet; isian tiap kolom ke bawah: Nomor, Nama,
    Alamat, Foto; kotak unggah setinggi input); ponsel bertumpuk.
    **Keadaan verifikasi per bagian (Rendi):** *isi* (form) → kirim → *Menunggu verifikasi* (bingkai kuning, ringkasan baca-
    saja: nomor tersamar, nama, alamat, foto, "Dikirim …, data tidak dapat diubah") → *Terverifikasi* (bingkai hijau,
    tanggal) atau *Ditolak* (bingkai merah, **alasan dari tim Toffin**, baris yang bermasalah ditandai ⚠, tombol **Perbaiki &
    kirim ulang**). Data menunggu/terverifikasi **tidak bisa diubah atau dibatalkan** (tanpa tombol aksi). Kirim ulang: form
    terisi data lama + catatan alasan, isian bermasalah ditandai merah; foto lama dipakai lagi kecuali foto yang ditolak (wajib
    unggah baru). **Pratinjau foto:** thumbnail di kotak unggah (+ tautan "Lihat") dan di ringkasan; ketuk → dialog
    `#dlg-photo` ukuran besar. Status gabungan (kepala kartu, badge profil, pengingat Ringkasan): ada terverifikasi →
    Terverifikasi; ada menunggu → Menunggu verifikasi; ada ditolak → Verifikasi ditolak (pengingat merah "Lihat alasan");
    kosong → Belum terverifikasi. Skenario contoh: `my-account.html?verif=none|pending|verified|mix|rejected` (mix = KTP
    terverifikasi, NPWP menunggu; rejected = KTP foto buram, NPWP nama tidak sesuai). Produksi: alasan & isian bermasalah
    dari catatan peninjau di Odoo.

36. **Detail pesanan didesain ulang** (2026-10-14, permintaan Rendi: rapi & modern, sesuaikan dengan checkout).
    `detail-pembelian.html` (template Winkel + jQuery/Bootstrap JS) ditulis ulang di chrome v2 (header/footer sama dengan
    Akun saya) dan memakai komponen checkout: kartu `.tf-co__card`, baris barang `.tf-coi` (tag flash sale/paket, isi paket,
    bonus), strip "Kirim ke" `.tf-ship__dest`, ringkasan `.tf-cosum`. Label jenis barang: Harga Flash Sale, Paket Bundling, Dapat bonus, Diskon; produk biasa tanpa label. Isi: breadcrumb Akun saya › Daftar Belanja; kepala
    (No. pesanan + Salin, tanggal, distributor, chip status) + **progres 5 langkah** (dibuat → pembayaran → diproses & QC →
    dikirim → selesai; ponsel vertikal; kedaluwarsa = langkah merah); **banner per status**: belum dibayar (hitung mundur
    batas bayar + Bayar sekarang via Xendit), diproses (catatan QC), dikirim (ekspedisi, estimasi, resi + Lacak),
    selesai tanpa banner (status sudah di kepala; Beli lagi di rincian pembayaran), kedaluwarsa (dibatalkan otomatis + Beli lagi); kartu pengiriman (nama distributor, alamat & penerima, ekspedisi,
    No. resi + Salin, catatan); produk dipesan; rincian pembayaran (metode + logo bank +
    tanggal bayar / batas bayar, total harga, diskon, ongkir, asuransi, packing, admin, voucher, Toffin Point, total, hemat, poin didapat),
    faktur pajak (NPWP), aksi per status (Bayar, Lacak pesanan, Unduh invoice → `invoice.html?so=` (dirombak 17 Des: A4 bahasa Indonesia, data bersama `tf-order-data.js`, Unduh PDF lewat dialog cetak), Beli lagi), bantuan WA
    berisi nomor pesanan. **Rating produk dihapus** (fitur rating sudah tidak ada; popup rating lama tidak dibawa). Pesanan dipilih lewat `?so=` (tautan dari Daftar Belanja & success-checkout); contoh:
    `SO/2026/10/0421` belum dibayar, `0398` diproses (**semua jenis produk**: paket bundling, produk dengan bonus,
    flash sale, diskon, produk biasa; + voucher, Toffin Point, asuransi, faktur pajak), `0377` dikirim (bonus, voucher),
    `SO/2026/09/0352` selesai (campuran: biasa, bundling, flash sale, diskon), `0311` selesai, `SO/2026/08/0260` kedaluwarsa; nomor
    lain → contoh "Diproses". Data contoh dipakai bersama dengan Daftar Belanja (total di kedua halaman sama).
    Berkas: `assets/js/tf-order.js`, `assets/css/order.css` (dimuat sesudah cart.css + checkout.css).
    Produksi: data dari `sale.order` Odoo.

37. **Filter kategori daftar produk (sub-kategori produksi)** (2026-10-15, permintaan Rendi: di produksi kategori punya
    sub-kategori, filter lama hanya Coffee Machine & UX kurang enak). Pohon kategori kini sama dengan menu Category
    shop.toffin.id (12 induk, mis. Coffee Machine › Home/Commercial Espresso Machine…, Ingredients › Sauce/Syrup/Coffee
    Beans…, Manual Brew › Pour Over/Kettle…, Hot/Cold Kitchen Equipment, SMEG › Coffee/Kitchen…; Beverage Maker, Water
    Treatment, Cleaner tanpa sub), dirender `assets/js/tf-plp.js` dari `CATS`. UX baru: tombol panah terpisah dari kotak
    centang (buka sub tanpa langsung memfilter); induk tiga keadaan (semua sub / sebagian = tanda strip / tidak);
    mencentang sub benar-benar mempersempit hasil (dulu induk tetap tercentang sehingga sub tidak berpengaruh); 7 induk
    pertama + "Lihat semua kategori"; kolom **Cari kategori** (menyaring induk & sub, sub yang cocok dibuka);
    tanpa angka jumlah di filter (kategori, sub, brand, chip); sub tanpa produk redup.
    Bila filter berada di satu induk: judul = nama kategori/sub, breadcrumb Beranda › Semua Produk › Coffee Machine › Home
    Espresso Machine. Tag aktif: satu tag per induk utuh atau per sub. `?cat=` menerima induk atau sub (mis. `?cat=Kettle`)
    + alias tautan lama homepage (`Hot Kitchen`, `Cold Kitchen`). Katalog contoh ditambah produk untuk Beverage Maker,
    Syrup, Manual Grinders, Kettle, SMEG Coffee, Oven, Cream Dispenser, Ice Maker, Cleaner (84 produk); brand SMEG dan Hario. Gaya: `assets/css/product-list.css` (`.tf-cat*`, `.tf-plp__sub*`). Produksi: pohon dari
    `product.public.category` (parent_id), jumlah dari hitungan produk per kategori.

38. **Ponsel: padding ala Tokopedia** (2026-10-15, permintaan Rendi). Jarak kiri-kanan `.tf-container` kini variabel
    `--tf-gutter` (`tf-base.css`): 20px desktop/tablet, **10px di ponsel (≤767px)** untuk semua halaman v2; elemen
    full-bleed (chip brand, tab Akun saya) memakai `calc(-1 * var(--tf-gutter))`. Daftar produk ponsel: jarak antar
    kartu 8px. (Uji coba tampilan PLP ponsel ala Tokopedia — bar chip, kartu tanpa Add to cart — dibatalkan, tampilan
    PLP kembali seperti sebelumnya.)

39. **Header ponsel: search rapi + tombol kembali** (2026-10-15, permintaan Rendi). Pemicu pencarian ponsel
    (`.tf-search--trigger`, `tf-layout.css`): tinggi 40px, ikon 18px dan teks satu sumbu dengan jarak 8px, teks biasa
    13.5px abu (sebelumnya huruf kapital 10px berjarak lebar yang tidak sebanding dengan ikon), kotak melebar penuh.
    Semua halaman selain beranda: logo Toffin di header ponsel diganti **tombol kembali** (‹) — kembali ke halaman
    sebelumnya bila datang dari situs ini, dibuka langsung → ke beranda. Disisipkan `assets/js/tf-nav.js` (satu tempat
    untuk 17 halaman ber-header v2; kelas `.tf-header.has-back`). Odoo: render di template header dengan t-if bukan homepage.

40. **Lacak pesanan · pengiriman instan** (2026-10-15, permintaan Rendi). `tracking-order.html` (template Winkel +
    Google Maps dengan API key di HTML) ditulis ulang di chrome v2 (header/footer seperti Akun saya; ponsel otomatis
    tombol kembali). Pola aplikasi ojek online: **peta live** (Leaflet + ubin Esri dipucatkan, cadangan OSM; titik
    ambil oranye, tujuan, driver hijau berdenyut; rute terlewati hijau, sisa rute putus-putus; tombol "seluruh rute";
    posisi driver bergerak — simulasi) dan panel: status + **perkiraan tiba** (jam, menit & km tersisa, progres
    Dikemas → Dapat driver → Diambil → Tiba), **kartu driver** (nama, rating, jumlah perjalanan, plat nomor, kendaraan,
    Telepon & Chat WA, pengingat cek plat), **bukti serah terima** saat tiba (foto + penerima + waktu), rute Dari–Ke
    + catatan untuk driver (asal ditulis umum **"Toffin Indonesia"**: nama & alamat gudang tidak diperlihatkan; teks
    status/riwayat memakai "lokasi pengambilan" / "tim Toffin"), riwayat pengiriman (terbaru di atas), bantuan WA (berisi No. pesanan & booking).
    Kartu ringkasan pesanan dihapus (rincian ada di detail pesanan). Ponsel: peta selebar layar
    di atas, panel naik seperti lembar bawah. Skenario `?st=cari | jemput | antar (bawaan) | tiba`. Ikon baru
    `i-motorbike` (tf-icons.js & tf-icons.svg, 81 simbol). Berkas: `assets/js/tf-track.js`, `assets/css/track.css`.
    Produksi: status & posisi driver dari API/webhook kurir (GoSend/Grab) lewat Odoo. Catatan: tombol "Lacak" untuk
    kurir reguler (mis. JNE di detail pesanan) masih ke halaman ini; varian kurir reguler belum dibuat.

41. **Bersih-bersih: halaman brand/kategori & pratinjau dihapus** (2026-10-15, permintaan Rendi: cukup satu halaman
    daftar produk). Dihapus: `brand/*.html` (22 halaman brand template lama), `category/coffee-grinder/espresso-grinder.html`
    (seluruh folder `category/`), dan 6 pratinjau desain `preview-brand|kategori|login|product|search|voucher.html`.
    Tautan diarahkan ke `product-list.html`: 10 tautan mega menu Category di semua halaman v2 + `mobile-nav.js`
    (dulu `category/…/*.html` yang memang tidak ada) → `product-list.html?cat=<sub-kategori>` (mis. `?cat=Syrup`,
    `?cat=Accessories%20%26%20Parts`); logo brand di detail produk → `product-list.html?brand=Nuova%20Simonelli`.
    Halaman template lama yang tersisa (about, promotion, dll.) masih memuat tautan ke brand/category lama di menunya.

42. **Halaman 404 didesain ulang** (2026-10-15, permintaan Rendi). `404.html` (css/style.css lama, "Go To Homepage" ke `#`)
    ditulis ulang di chrome v2 (header/footer lengkap; ponsel tombol kembali; menu bawah tanpa item aktif): ilustrasi
    cangkir kopi "4☕4" ekspresi kaget dengan uap beranimasi (SVG inline, hormati prefers-reduced-motion), label
    "Error 404", judul + penjelasan, **kolom cari produk** (form GET → `product-list.html?q=`), tombol Kembali ke beranda
    & Lihat semua produk, chip kategori populer (`product-list.html?cat=`), bantuan WA. `noindex`. Gaya:
    `assets/css/notfound.css`. Catatan: GitHub Pages hanya memakai 404.html di root situs; di Odoo pakai template
    `website.page_404`.

43. **Coupon → Voucher** (2026-10-15, permintaan Rendi: fitur sama dengan yang lama, hanya ubah tampilan). `coupon.html`
    (template Winkel) dihapus, diganti **`voucher.html`** di chrome v2 dengan fitur yang sama: kelompok **Voucher Belanja**
    dan **Voucher Servis**, kartu voucher (nilai, judul, keterangan min. belanja, tanggal berakhir, tombol **Syarat &
    Ketentuan**), modal **Detail Voucher** berisi kartu + daftar S&K (teks dari modal lama; kontak cs@example.com diganti
    WhatsApp Toffin). Tampilan baru: kartu tiket bergradasi (belanja oranye, servis biru), grid 3/2/1 kolom, modal jadi
    lembar bawah di ponsel. `voucher.html?v=KODE` membuka S&K voucher itu; tautan S&K kartu voucher di beranda kini ke
    sana. Berkas: `assets/js/tf-voucher.js`, `assets/css/voucher.css`. Produksi: voucher dari program kupon Odoo.

44. **Ikon Service Credit & Toffin Point** (2026-10-15, permintaan Rendi). Tiga simbol baru di sprite (`tf-icons.js` &
    `tf-icons.svg`, kini 84): **`i-service`** = kunci pas bersilang obeng (garis, ikut warna teks; digambar ulang dengan konsep ikon Flaticon
    "customer-support" 1086581 — bukan salinan, jadi tanpa kewajiban atribusi) menggantikan `i-tools`
    untuk layanan servis/purna jual (Voucher Servis); **`i-scredit`** = dompet Service Credit warna asli (= `images/icon-service-credit.png`; Service Credit adalah
    saldo untuk membayar servis & pelatihan, bukan layanan purna jualnya); **`i-tpoint`** = koin Toffin Point warna asli (lingkar oranye, isi cokelat, api Toffin;
    sama dengan `images/icon-toffin-points.png`) menggantikan `i-coins`. Dipakai di beranda (tab Toffin Rewards),
    checkout (Pakai Toffin Point, poin didapat), Akun saya (menu, saldo, ringkasan, panel), detail pesanan (poin),
    voucher (Voucher Servis); build script ikut diperbarui. `i-tools` tetap di Informasi Pengiriman (pengiriman mesin).

45. **Akun saya: filter Toffin Points & cari alamat** (2026-10-15, permintaan Rendi; fitur filter mengikuti my-account v1).
    Toffin Points: tab **Riwayat / Akan kedaluwarsa** + tombol **Filter** (angka jumlah filter aktif) yang membuka dialog
    `#dlg-pt-filter`: **Point** (Semua / Poin diperoleh / Poin ditukarkan), **Tanggal** (Semua waktu / Hari ini / Bulan ini
    / Tahun ini / Pilih tanggal sendiri: Mulai–Akhir; mengisi tanggal otomatis memilih "Pilih tanggal sendiri"; mulai >
    akhir ditolak), Reset + Terapkan. Ringkasan filter aktif + "Hapus filter", keadaan kosong. Chip lama Diperoleh/Dipakai
    dipindah ke dialog. Baris riwayat diberi `data-date`; contoh ditambah 2 transaksi Oktober + 1 dari 2025. Daftar Alamat:
    kartu "Tambah alamat baru" di bawah daftar dihapus, kolom **cari alamat** (label, nama, telepon, alamat, kota; semua
    kata harus cocok) sebaris dengan tombol Tambah alamat (tinggi sama 40px), jumlah hasil, keadaan kosong; contoh 10 alamat.
    Lainnya: keterangan email di Profil dan catatan QC di kartu pesanan Daftar Belanja dihapus.

46. **Detail produk: jumlah mentok di stok lokal, tambahan lewat cabang** (2026-10-15/16, permintaan Rendi). Kotak beli
    (`detail-produk.html` & `detail-produk-flashsale.html`): jumlah utama tidak bisa melebihi stok gudang lokal (contoh
    Jakarta 8) — tombol + nonaktif saat mentok, ketik angka lebih besar dipotong ke stok. Saat mentok (atau varian habis)
    muncul "Stok yang tersedia: N", keterangan "Stok Jakarta maksimal N. Tambahan bisa diambil dari cabang lain." (N ikut stok varian)
    dan blok **Rekomendasi Cabang** (tersembunyi di keadaan lain); tambahan diisi manual lewat stepper per cabang (maks.
    stok cabang), total & subtotal = lokal + cabang. Turun di bawah stok → blok cabang tersembunyi dan isian cabang
    dikosongkan. Alokasi otomatis ke cabang (versi sebelumnya) dihapus. `tf-product.js`: `set()`/`showBranch()`;
    `product-detail.css`: `.pd-stepper button:disabled`. (Uji coba "Dikirim ke" + stok per gudang dibatalkan.)
47. **Flow notifikasi & konfirmasi** (2026-11-03, permintaan Rendi, dari audit shop.toffin-v2). Komponen bersama
    `window.tfUI` di `tf-nav.js` (CSS `.tf-utoast` / `.tf-udlg` di `tf-layout.css`): `toast(html, {kind, link, undo, ms})`,
    `confirm({title, text, html, ok, cancel, danger, icon, wide, onOk(body, api) → false = tetap buka, onCancel})`, `badge(n)`.
    `tf-nav.js` kini juga dimuat di `existing-user.html`, `otp.html`, `checkout.html`. Alur yang ditambahkan:
    - **Logout** (dropdown akun, sheet ponsel, Akun saya › Keamanan `data-tf-logout`): dialog "Keluar dari akun?" → `index.html?keluar=1`
      → toast "Anda sudah keluar" + tautan Masuk lagi.
    - **Add to cart** kartu produk (homepage, daftar produk, flash sale, rekomendasi; delegasi `.product .fs-btn-primary`, kecuali
      paket bundling yang punya alur sendiri) dan tombol utama + bar bawah detail produk: toast "<nama> masuk keranjang" + Lihat
      keranjang, badge header naik, tombol sesaat hijau "Masuk keranjang". Detail produk: varian kosong → toast peringatan;
      stok lokal 0 tanpa isian cabang → blok Rekomendasi Cabang dibuka + toast arahan.
    - **Akun saya**: hapus akun wajib kata sandi (contoh `rahasia`) + centang; hapus metode pembayaran lewat dialog konfirmasi lalu
      toast Batalkan; kirim KTP/NPWP didahului dialog "data tidak bisa diubah selama proses"; simpan profil dengan nomor HP
      berubah → dialog OTP 6 digit (contoh 123456); Ubah foto → pilih berkas, pratinjau di kedua avatar.
    - **Existing user**: tombol Pilih → dialog "Kirim kode verifikasi?" dengan email disamarkan (r***i@…). **OTP**: 3 kali salah
      → kotak terkunci sampai kirim ulang; kode kedaluwarsa 5 menit; kirim ulang → toast "kode baru dikirim".
    - **Flash sale › Akan datang › Ingatkan saya**: dialog pilih kanal (WhatsApp / Email / Notifikasi app) → toast "pengingat aktif"
      dengan Batalkan; matikan tanpa dialog, bisa dibatalkan lewat toast.
    - **Keranjang**: sesi flash sale habis saat halaman terbuka → toast peringatan (muat pertama tetap hanya label).
    - **Checkout**: kasus QA `price` (B5: banner + dialog konfirmasi harga lama → baru sebelum bayar) dan `session` (K5: dialog
      sesi berakhir, draf tersimpan `tfCheckoutDraft`, `login.html?next=` kembali ke checkout dan memulihkan pilihan).
    - **Detail pesanan**: status belum dibayar punya tombol "Batalkan pesanan" → dialog alasan (radio + catatan) → status baru
      `cancelled` ("Dibatalkan oleh Anda", progres merah, aksi Beli lagi); status selesai punya kartu masa klaim 1x24 jam
      (hitung dari `steps[4]` + 24 jam; lewat masa → kartu abu "masa klaim berakhir"; `?klaim=1` memaksa buka) dengan dialog
      "Ajukan klaim" (jenis, keterangan ≥10 karakter, video unboxing wajib ≤200 MB) → kartu "Klaim CL-… sedang diverifikasi".
      Keadaan batal/klaim prototipe disimpan di sessionStorage `tfOrderLocal` per nomor pesanan.
    - **Lacak pesanan** keadaan `tiba`: kartu kuning "Periksa paket sekarang" + batas klaim + tombol ke
      `detail-pembelian.html?so=…&klaim=1`.
    Belum dibuat (butuh backend/template): email OTP, pesanan dikirim (resi), pesanan dibatalkan, pengingat batas bayar,
    akun dihapus, pengingat flash sale, tanda terima klaim.

48. **Info QC dihapus dari alur belanja** (2026-11-03, permintaan Rendi, "biar lebih general"). Catatan biru "Quality Control
    2–3 hari kerja" per distributor di `checkout.html` (+ CSS `.tf-ship__qc`, field `qc` di `tfOrder`) dihapus; detail pesanan:
    langkah progres "Diproses & QC" → "Diproses", banner status diproses tanpa teks QC, estimasi "setelah QC" → "setelah
    dikirim". Tetap ada: S&K + Informasi Pengiriman (dialog checkout), `pengiriman.html`, `informasi-pengiriman*.html`.

49. **Audit mobile & perbaikan** (2026-11-03, permintaan Rendi). 25 halaman v2 dirender 390×844 (harness iframe + Chrome
    headless): nol error JS, semua ada meta viewport. Perbaikan: (a) tombol chat naik di atas bar sticky detail produk
    (`body:has(.pd-stickybar.is-on)`) & keranjang (`body:has(.tf-cart:not(.is-empty) .tf-cart__sticky)`), sebelumnya
    tertimpa bar; (b) `faq.html` scroll horizontal 429px karena `.ip-inline{white-space:nowrap}` → boleh wrap ≤575px;
    (c) semua `input/select/textarea` 16px di ≤575px (`tf-base.css`, cegah zoom otomatis iOS Safari; kotak OTP dikecualikan);
    (d) area ketuk 44px lewat `::before` untuk kontrol kecil (ikon tooltip, tutup chip, Salin, S&K voucher, tautan footer,
    toggle isi paket, dsb) tanpa mengubah tampilan; (e) teks < 11px dinaikkan ke 11px di ponsel (label countdown, bar kirim,
    tag diskon/bonus, stub voucher, varian paket); (f) fade di tepi kanan tab Akun saya (`.tf-amtabs` mask); (g) bottom nav
    ditambahkan ke `flashsale.html` (Promo aktif) dan atribut `class` ganda di item Category bottom nav (product-list, cart)
    dirapikan. Belum: atribut width/height gambar kartu (CLS), tinggi header beranda 95px.

50. **Hero beranda di ponsel dirapikan** (2026-11-03, Rendi: "kurang rapi, tidak presisi"). Sebelumnya slider dipaksa
    340px dan di-center (tepi kiri tidak sejajar bar "Dikirim ke"/kartu promo yang pakai gutter 10px), intipan slide
    berikutnya terpotong sembarang (slidesPerView 1,15 dalam kotak overflow hidden), tanpa dot, panah 40px muncul di layar
    sentuh. Sekarang ≤575px (revisi kedua, Rendi: "kanan-kiri dimunculkan dikit biar kesannya slide"): slider full-bleed
    (margin negatif gutter), `slidesPerView: 'auto'` + `centeredSlides` dengan lebar slide dari CSS `calc(100% - 104px)`
    → poster aktif di tengah, tiap sisi tampak 42px poster tetangga + jarak 10px; tetangga `scale(.93)` & opacity .7,
    aktif penuh tanpa bayangan; sudut 14px, panah disembunyikan, dot pagination (`.swiper-pagination` anak langsung
    slider, pil gelap transparan di tengah bawah; hanya ponsel). Tablet/desktop tetap 2/3 poster rata kiri.
    `tf-sliders.js`: preset hero + pagination otomatis bila ada `.swiper-pagination` anak langsung.
    Tambahan (Rendi): kartu **"Yuk, belanja di Toffin"** di ponsel diringkas jadi banner satu baris (judul 14px + subjudul
    11,5px satu baris dipotong, tombol pil "Cek Sekarang" di kanan; padding 12px, tanpa min-height 150px); kotak widget
    (`.tf-widgets`) padding 12px, gap 14px. **Toffin Rewards** di ponsel juga diringkas: judul 15px; keadaan tersembunyi
    tidak lagi memesan tinggi (`[data-auth][hidden]{display:none}` ≤575px); belum login = satu baris (ikon 32px, judul 13px,
    keterangan 1 baris, Masuk pil kecil + Daftar di kanan); sudah login = tab 12px, kotak angka lebih rapat, tombol aksi
    sejajar kanan, catatan 11px. Kotak "Setara Rp…" di tab Toffin Poin dihapus (Rendi, 2026-11-03), tinggal "Poin Kamu".
    **Kepala Flash Sale** di ponsel (Rendi: "berantakan judul & countdown"): dari 5 baris bertumpuk jadi satu baris —
    kiri judul 20px + S&K 11,5px, kanan label "Berakhir dalam" 10px di atas kotak angka 28px tanpa label Hari/Jam/Menit/
    Detik; pil "Promo terbatas" disembunyikan. Berlaku juga untuk Flash Sale Berikutnya dan kepala di `flashsale.html`.
    **Kartu "Yuk, belanja di Toffin" diganti "Pesan produk favoritmu"** (Rendi, 2026-11-03; percobaan memindah Rewards ke
    atas hero dibatalkan/revert): kolom kiri kotak widget kini `.tf-favcard` — judul + "Lihat semua" (→ `my-account.html#favorit`);
    belum login: ajakan masuk (`.tf-favguest`, tombol `data-tf-login`); sudah login: banner "8 produk tersimpan" + tombol
    **Pesan sekarang** yang membuka popup `#fav-modal` (modal Bootstrap, pola S&K flash sale) berisi 5 favorit teratas
    (`.tf-favrow`: foto 48px, nama maks. 2 baris, harga, tombol **Pesan** = add to cart sekali klik lewat delegasi `tf-nav.js`
    yang ditambah selector `.tf-favlist .fs-btn-primary`; toast + badge keranjang), footer "Lihat semua favorit (8)" + "Ke keranjang".
    Rendi: tanpa daftar produk di kartu, langsung popup. Ponsel: baris 40px, tombol 30px. Produksi: isi dari wishlist akun.
    Kotak widget 50:50 (dulu 1,35:1). **Service Credit dihapus dari Toffin Rewards beranda** (tab + panel + teks ajakan;
    fitur hanya ada di Toffin App, Rendi 2026-11-03). `my-account.html` masih punya tab Service Credit (belum diputuskan).
    Belum login: kedua kartu (favorit & Rewards) ringkas satu baris — ikon, judul + keterangan, Masuk + Daftar (→ register.html);
    tidak melar, keadaan tersembunyi tidak memesan tinggi (`display:none`, mekanisme anti-lompat lama dilepas).
    Sudah login, kartu favorit (`.tf-favin`) memenuhi tinggi kolom: baris teks + Pesan sekarang di atas, deretan 4 thumbnail
    bulat bertumpuk + "+4" di bawah (teks "Terakhir disimpan" dihapus) (tombol, juga membuka popup); bukan daftar. Ponsel thumbnail 28px.
    CSS `.tf-catpromo*` dan `images/e1prima_header.png` dihapus.

51. **Audit ulang beranda ponsel + label seragam bahasa Indonesia** (2026-11-06, Rendi: "perbaiki semua, pakai bahasa
    indonesia saja biar seragam").
    - **Bahasa (semua halaman v2, kecuali email/invoice):** `Home→Beranda`, `Category→Kategori`, `Promotion→Promo`,
      `Account→Akun`, `My Account→Akun Saya`, `Login→Masuk`, `Register→Daftar`, `Add to cart→+ Keranjang`
      (tombol utama detail produk: `Tambah ke Keranjang`), `All rights reserved→Hak cipta dilindungi`,
      `Lihat Semua→Lihat semua`, stub voucher `OFF→DISKON`. Juga di `mobile-nav.js`, `tf-reco.js`, `tf-plp.js`,
      `tf-flash.js`. Nama kategori/taksonomi produk (Coffee Machines, Product Bundle, dst.) sengaja tetap, mengikuti
      shop.toffin.id. Placeholder pencarian ponsel dipendekkan jadi "Cari produk atau brand" (18 halaman).
    - **Kartu favorit & Rewards (ponsel):** teks dipendekkan dan boleh turun baris (tidak lagi dipotong "…");
      Masuk 36px, Daftar ±31px + area ketuk 44px; kartu sudah-login mendapat "Lihat daftar ›" di kanan deretan thumbnail.
    - **Countdown "Flash Sale Berikutnya"** dulu tidak digerakkan apa pun (selalu 00:00:00:00). Kini `tf-app.js`
      (`nextCountdown`) membaca `data-start` di `.upcoming-countdown`; kosong/lewat → lusa 10.00 (demo).
      Produksi: isi `data-start` dari jadwal sesi Odoo.
    - **Tombol kartu produk** 40px di ponsel (`tf-products.css`); label countdown 11px.
    - **Footer:** kolom Informasi & Bantuan tetap 2 kolom di ponsel; baris hak cipta diberi ruang kanan 76px supaya
      tidak tertutup tombol chat.
    - **Panjang halaman:** Rekomendasi tampil 6 kartu di ponsel (sisanya lewat "Lihat semua produk").
      Tinggi beranda 390px: 5.767 → ±4.970px.
    - **Performa:** `product1.png` 1071→640px (1,3 MB → 449 KB), `toffin-logo.png` 4962→1000px; 134 `<img>` di
      `index.html` diberi `width`/`height` (+ `:where(img[width][height]){height:auto}` di `tf-base.css`);
      galeri foto kartu (`data-tf-pg`) dibuat lewat IntersectionObserver saat kartu mendekati layar, bukan 24 Swiper
      sekaligus (`tf-sliders.js`); dot kosong disembunyikan sampai galeri siap.
    - **SEO:** `<h1 class="sr-only">` ditambahkan di beranda.

52. **Menu opsi B + akun gaya Tokopedia** (2026-11-06, Rendi memilih opsi B).
    - **Navigasi bawah (18 halaman):** `Beranda | Kategori | Brand | Promo | Akun`. "Daftar Belanja" diganti Brand
      (`brand.html`, ikon `i-award`); pesanan kini lewat Akun. Aktif: Brand di `brand.html`, Akun di `my-account`,
      `detail-pembelian`, `tracking-order`. `detail-produk*.html` ternyata kehilangan `</nav>` penutup, diperbaiki.
    - **Dropdown akun desktop (`.tf-acc`, lebar 300px):** belum login = "Masuk ke akun Toffin" + Masuk/Daftar;
      sudah login = kartu profil (inisial, nama, "Akun terverifikasi"), kotak Toffin Poin & Voucher, Pesanan Saya,
      Favorit, Alamat pengiriman, Metode pembayaran, Bantuan & FAQ, Keluar.
    - **Halaman Akun di sheet ponsel (`.tf-macc`):** isi sama + pintasan status pesanan (Bayar, Diproses, Dikirim,
      Selesai) dan Informasi pengiriman. CSS di `tf-layout.css`.
    - **Status login contoh** (`tf-nav.js`, `sessionStorage.tfDemoAuth`): dianggap login di halaman akun atau setelah
      tombol demo `[data-tf-login]`; kembali tamu setelah Keluar (`?keluar=1`). Produksi: template Odoo merender
      `data-auth` menurut sesi, nama/poin/voucher dari akun, blok JS ini dibuang.

53. **Search bar ponsel diperbesar + menu Akun ponsel disamakan dengan desktop** (2026-11-06, Rendi).
    - Pemicu pencarian ponsel: tinggi 40 → 46px, teks 13,5 → 14,5px, ikon 20px (`tf-layout.css`).
    - Halaman Akun di sheet ponsel memuat semua fitur `my-account.html`, digabung gaya marketplace: kartu profil,
      kotak Toffin Points & Service Credit, pintasan status Daftar Belanja, lalu daftar berkelompok
      Akun (Ringkasan, Daftar Belanja, Favorit), Pengaturan (Daftar Alamat, Metode Pembayaran, Profil & Keamanan),
      Bantuan, Keluar. Dropdown desktop memakai daftar yang sama.
    - **Prototipe kini default sudah login** (`tf-nav.js`: tamu hanya bila `sessionStorage.tfDemoAuth = '0'`,
      yaitu sesudah Keluar). Efek samping: kartu favorit & Rewards di beranda juga tampil versi sudah login.
    - **Kondisi belum login tetap ada** (Rendi 2026-11-06): markup `data-auth="out"` tidak dibuang di mana pun
      (kartu favorit, Rewards, dropdown akun, sheet Akun). Pratinjau cepat: `?auth=out` / `?auth=in` di URL
      halaman mana pun (`tf-nav.js`), tersimpan selama tab terbuka.
    - **Revisi skenario login (Rendi 2026-11-06): default kembali BELUM login.** Semua tombol Masuk bertanda
      `data-tf-login` (kartu favorit & Rewards, dropdown akun, sheet Akun) langsung menampilkan desain sudah
      login di tempat; bertahan antarhalaman sampai Keluar. Halaman akun tetap dianggap login. Produksi: tombol
      Masuk menuju login Odoo, lalu template merender keadaan menurut sesi.
      Status contoh ini **tidak disimpan** (bukan lagi `sessionStorage`): refresh atau pindah halaman kembali ke
      belum login; `?auth=in` hanya berlaku untuk pemuatan itu.

54. **Chat pindah ke menu Akun di ponsel** (2026-11-06, Rendi). Bubble `.tf-chat` disembunyikan ≤1199,98px (lebar yang
    memakai navigasi bawah); di grup Bantuan menu Akun ditambah "Toffin AI Assistant" (`chat-ai.html`) dan
    "Chat Customer Service" (WhatsApp). Desktop tetap memakai bubble. Ruang kanan 76px di baris hak cipta footer
    (langkah 51) dicabut karena tidak ada lagi yang menutupi.

55. **Service Credit dihapus dari web** (2026-11-06, Rendi: fitur hanya ada di Toffin App). `my-account.html`: tautan
    menu (sidebar & tab ponsel), kartu ringkasan (kini 3 kartu), pane `service`, dialog S&K `dlg-info-sc`, dan
    penyebutan di teks hapus akun dibuang; hash lama `#service` / `#service-credit` jatuh ke Ringkasan
    (`tf-account.js`). Menu akun (dropdown & sheet ponsel, 18 halaman): kotak Service Credit diganti Favorit.
    Tidak disentuh: `S&K-Service_credit-ToffinApp.html`, `faq-mobile-app.html`, template email (milik Toffin App),
    dan Voucher Servis di `voucher.html`.

56. **Footer tanpa Metode Pembayaran & Layanan** (2026-11-06, Rendi). Blok `.tf-ftrust` (chip Transfer Bank, Virtual
    Account, dst. + Garansi Nasional, Kirim Seluruh Indonesia, Konsultasi Gratis) dibuang dari footer 16 halaman;
    chip pembayaran `.tf-fslim__pay` di footer ringkas (keranjang, checkout, sukses) ikut dibuang, tautannya kini
    rata kanan. CSS `.tf-ftrust*` / `.tf-fchip*` dibiarkan (tidak terpakai).

57. **Bubble chat dihapus juga di desktop** (2026-11-06, Rendi). Markup `.tf-chat` dibuang dari 18 halaman; dropdown
    akun desktop mendapat "Toffin AI Assistant" dan "Chat Customer Service" (sama dengan menu Akun ponsel).
    Teks FAQ yang menyebut "tombol chat di kanan bawah" diarahkan ke menu Akun. CSS `.tf-chat*` dan blok widget
    chat di `tf-nav.js` tidak terpakai lagi (aman, sudah menjaga elemen kosong).

58. **Info kedaluwarsa di kartu flash sale** (2026-11-06, Rendi). Baris merah berikon jam "Kedaluwarsa 3–6 bulan"
    (`.fs-exp`, `tf-products.css`) di bawah harga, sama dengan `.pd-perks__exp` di detail produk: 14 kartu statis
    di beranda (Flash Sale + Flash Sale Berikutnya) dan templat kartu `tf-flash.js` (halaman Flash Sale, tab
    berjalan & akan datang). Teks masih contoh yang sama di semua kartu; produksi: dari data produk Odoo.
    **Aturan produksi (Rendi): hanya untuk kategori Ingredients.** Di prototipe baris ini sengaja tampil di semua
    kartu sebagai templat; di templat Odoo bungkus `.fs-exp` dengan syarat kategori = Ingredients.

59. **Baris bawah footer tanpa tautan Syarat / Privasi / FAQ** (2026-11-06, Rendi: sudah ada di kolom Informasi &
    Bantuan). `<ul class="tf-fmini">` dibuang dari 16 halaman; baris bawah kini hanya hak cipta.

60. **"Pesan produk favoritmu" jadi konsep bulk** (2026-11-06, Rendi: jangan pilih satu per satu). Kartu: tombol
    "Pesan semua" + deretan 8 thumbnail petak selebar kartu (grid 8 kolom; menggantikan thumbnail bulat bertumpuk
    + "+4" + "Lihat daftar" yang menyisakan ruang kosong). Popup `#fav-modal`: daftar ringkasan 8 produk tanpa
    tombol per baris ("1 ×"), total Rp 555.510.000, satu tombol `[data-fav-bulk="8"]` "Pesan semua" → badge +8,
    toast, popup tertutup (`tf-nav.js`). Delegasi `.tf-favlist .fs-btn-primary` tidak dipakai lagi.
    Produksi: satu POST seluruh wishlist ke keranjang Odoo; total & jumlah dari data akun.
    **Revisi (hari yang sama): langsung pesan, tanpa total & qty.** Tombol "Pesan semua" di kartu kini
    `[data-fav-bulk]` sendiri (langsung masuk keranjang, tanpa popup). Thumbnail jadi 4 pertama + petak "+N"
    (5 petak sama lebar, tinggi tetap) supaya aman untuk favorit berapa pun; diketuk membuka popup yang kini
    hanya daftar produk + "Kelola favorit" + "Pesan semua" (baris "1 ×" dan total dibuang).
    **Revisi berikutnya:** thumbnail kembali ke model awal (bulat bertumpuk 40px, 4 + "+N"), bukan petak selebar
    kartu; isi kartu dipusatkan vertikal supaya celah teks–thumbnail tidak lebar.
    **Keadaan akhir (2026-11-06):** kartu favorit berstruktur sama dengan kartu poin — pita judul setinggi baris
    tab + garis bawah, inset 14px (ponsel 12px); thumbnail petak 60px (ponsel 38px) radius 10, berjajar dengan
    celah 8px, 4 + "+N". Tombol "Gunakan" di Toffin Rewards (poin & voucher) kini pil seperti "Pesan semua".
    "Pesan semua" di kartu kembali membuka popup dulu (bukan langsung masuk keranjang); pemesanan sekaligus
    terjadi lewat tombol `[data-fav-bulk]` di dalam popup.
    Tata letak akhir: pita judul hanya ikon + teks; di bawahnya thumbnail di kiri dan tombol "Pesan semua" di
    kanan bawah (`.tf-favbody`). Hanya petak "+N" (kini `<button>`) dan "Pesan semua" yang membuka popup.
    Teks "Pesan semuanya sekaligus…" pindah ke dasar kartu sebagai `.tf-reward__note` (sejajar catatan kartu poin).
    Tautan "Lihat semua" di judul kedua kartu (favorit & Toffin Rewards) dihapus.

61. **Kata "poin" diganti "point"** di semua teks tampil halaman web v2 (2026-11-06, Rendi): "Toffin Point", "Point Kamu",
    "1.250 Point", "kumpulkan point…", termasuk `aria-label`/`title`/`placeholder` dan label filter di `tf-account.js`.
    Tidak diubah: nama kelas, `data-panel="poin"`, komentar kode, serta dokumen aplikasi/email/Odoo/webview.

62. **Tile kedua menu akun: Favorit diganti Voucher** (2026-11-06, Rendi). Di dropdown akun desktop dan sheet Akun mobile,
    tile "Favorit / 8 produk" menjadi "Voucher / 5 voucher" dan menuju `voucher.html`. Angka 5 mengikuti jumlah voucher
    contoh di beranda. Baris "Favorit" di daftar menu tetap ada.

63. **Counter bulat diseragamkan** (2026-11-06, Rendi): semua angka di lingkaran kecil kini font regular (400) dan
    ukurannya sama, 18×18 px untuk satu digit (melebar jadi kapsul bila dua digit), angka di tengah lewat grid.
    Berlaku untuk `.tf-util__badge` (keranjang), `.tf-anav a b`, `.tf-achip b`, `.tf-pfbtn b` (My Account),
    `.tf-brands-chip b` (Brand), `.tf-plp__badge` (filter daftar produk). Nomor langkah (checkout, daftar) tidak diubah.

64. **Ukuran logo Toffin di header diseragamkan** (2026-11-06, Rendi): header fokus checkout/sukses (`.tf-cohead__logo`,
    sebelumnya tinggi 22px ≈ lebar 72px) dan header halaman masuk/daftar (`.au-top__logo`, sebelumnya 124px) kini mengikuti
    header utama `.tf-brand`: lebar 130px di desktop, tinggi 22px di bawah 1200px. Logo footer (tinggi 30px) tidak diubah.
    Tinggi kedua header itu juga disamakan (66px + border = 67px) supaya posisi logo tidak bergeser 1px antarhalaman.

65. **Baris harga keranjang di ponsel dirapikan** (2026-11-06, Rendi), hanya di bawah 576px: total di kiri, ikon hapus lalu
    stepper jumlah rata kanan. Barang tidak tersedia (tanpa stepper) kini ikon hapusnya juga di kanan, sebelumnya di kiri
    bawah gambar. Tampilan desktop tidak berubah.

66. **Keranjang: bagian "Tidak bisa diproses" + total per produk hanya bila qty > 1** (2026-11-06, Rendi).
    - Barang `.is-off` (habis / paket berisi produk kosong) dipindah `tf-cart.js` ke kartu terpisah paling bawah
      `[data-off-group]` dengan judul "Tidak bisa diproses (N)" dan tombol "Hapus semua". Tanpa centang dan tanpa stepper,
      nama distributor tampil di atas nama barang (`.tf-item__store`), ikon hapus di pojok kanan atas. Distributor yang
      semua barangnya tidak tersedia hilang dari daftar. Produksi Odoo: render bagian ini di server dengan markup yang sama.
    - Ponsel (< 576px): total per produk disembunyikan saat qty 1 (harga satuan sudah tampil di bawah nama). Saat qty > 1
      muncul di kiri baris bawah: label kecil "Total N barang" + nominal tebal (`.tf-item.is-multi`, `data-n`). Desktop tetap.

67. **Centang "Semua" di bar total sticky keranjang dihapus** (2026-11-06, Rendi). Bar kini hanya total di kiri dan
    tombol "Beli (N)" di kanan. Pilih semua tetap ada di kartu paling atas daftar.

68. **Ikon hapus keranjang di ponsel pindah ke kanan stepper** (2026-11-06, Rendi): urutan baris bawah kini
    total, stepper, lalu ikon hapus paling kanan, sama dengan desktop.

69. **Ikon menu Promo di bottom nav diganti** (2026-11-06, Rendi): `i-percentage` (garis miring dua titik, terlihat kosong)
    menjadi `i-rosette-discount` (lencana bergerigi berisi tanda persen, Tabler v3.48.0) di 18 halaman. Simbol baru ditambahkan
    ke `tf-icons.js` dan `tf-icons.svg`. `i-percentage` tetap ada di sprite untuk pemakaian lain.

70. **Ikon menu Brand di bottom nav diganti** (2026-11-06, Rendi): `i-award` (medali bulat, mirip ikon Promo baru di sebelahnya
    dan terbaca sebagai reward) menjadi `i-certificate` (sertifikat dengan segel, kesan brand resmi; Tabler v3.48.0) di semua halaman ber-bottom nav.
    Sempat dicoba `i-diamond`, lalu Rendi memilih certificate; simbol diamond dihapus dari sprite. `i-award` tetap dipakai
    di keunggulan "Garansi Nasional" beranda.

71. **Header distributor di keranjang di-highlight** (2026-11-06, Rendi): latar oranye lembut `#fff8ef` dengan garis bawah
    `#ffe3c2`, ikon toko dalam lingkaran putih. Header dibuat lebih tipis (padding vertikal 14px jadi 8px, lingkaran ikon 26px jadi 22px). Header "Tidak bisa diproses" ikut diberi latar merah lembut agar konsisten.

72. **Harga coret di detail produk pindah ke bawah harga bayar** (2026-11-06, Rendi): `.pd-price__now` kini memenuhi satu
    baris, harga coret dan label "Hemat N%" berpasangan di baris kedua. Hanya CSS, markup tetap. Keranjang sengaja tidak diubah.

73. **Footer ringkas cart / checkout / sukses checkout dirapikan** (2026-11-09, Rendi): logo dihapus. Kini dua baris rata
    tengah: tautan Syarat & Ketentuan · Kebijakan Privasi · Pengiriman · Pembatalan · Bantuan (dipisah titik), lalu garis tipis
    dan "© tahun Toffin Indonesia. Semua hak dilindungi." paling bawah. Sekalian diperbaiki: tautan Pengiriman ke
    `informasi-pengiriman.html` (sebelumnya `pengiriman.html` versi lama) dan nomor WhatsApp Bantuan `628119983378`
    (sebelumnya `6281199833780`, kelebihan angka 0). Gaya `.tf-fslim__brand` dan `.tf-fslim__pay` yang tidak dipakai dihapus.

74. **Footer utama di ponsel dirapikan** (2026-11-09, Rendi), hanya < 576px, CSS saja: kolom Informasi + Bantuan jadi satu
    kartu putih bersekat, "Hubungi Kami" kartu sendiri dengan ikon dalam lingkaran oranye lembut, judul kolom kecil kapital,
    logo 26px, ikon sosial berlatar putih, hak cipta rata tengah. Sekalian diperbaiki di semua halaman v2: WhatsApp
    `6281199833780` jadi `628119983378` (kelebihan angka 0), telepon `tel:+62216669538` jadi `tel:+622166695381` (kurang
    satu digit dari nomor yang tampil), tautan footer "Informasi Pengiriman" ke `informasi-pengiriman.html`.
    Ditemukan sekalian: `detail-produk.html` dan `detail-produk-flashsale.html` tidak menutup `<footer>` (modal video &
    bagikan ikut masuk ke footer) dan punya `</main>` dobel; keduanya diperbaiki. Alamat footer diberi spasi sebelum `<br>`
    supaya di ponsel `<br>` bisa disembunyikan tanpa kata menempel.
    Tagline footer di ponsel: garis aksen oranye 3px di kiri, teks lebih gelap, lebar penuh, `text-wrap: pretty` agar tidak
    ada kata yatim seperti "dunia." sendirian di baris akhir.
75. **Data contoh hanya brand yang dijual Toffin** (2026-11-09, Rendi): acuan = daftar brand di `brand.html`.
    La Marzocco Linea Mini (detail-pembelian) diganti Nuova Simonelli Appia Life V 2 Group dengan harga tetap;
    Lavazza Ground Coffee (cart, checkout, my-account, detail-pembelian) diganti Toffin House Blend Ground Coffee 1 kg;
    Comandante C40 (katalog `tf-plp.js` + opsi filter brand) diganti Hario Skerton Pro; Linea Mini di `chat-ai.html`
    diganti Oscar Mood. Eureka, Allegra, Brita tetap karena berasal dari promo bundle resmi Toffin.
76. **Lacak live di detail pesanan** (2026-11-09, Rendi; acuan v1 `static-e-commerce/tracking-order.html`, peta
    langsung di halaman detail pesanan GoSend). `detail-pembelian.html` + `tf-order.js` + `order.css`:
    - Kurir instan (`o.live`, contoh **SO/2026/10/0426** GoSend Instant, status Dikirim): kartu **Lacak live**
      menggantikan banner "dalam perjalanan". Kiri peta mini (Leaflet + ubin Esri dipucatkan, sama dengan
      `tf-track.js`: titik ambil, alamat, driver bergerak, rute terlewati hijau / sisa putus-putus, tombol seluruh
      rute, label LIVE + jam pembaruan), kanan: layanan + no. booking, perkiraan tiba, sisa menit & km, progres
      Dikemas → Dapat driver → Diambil → Tiba, driver (inisial, rating, kendaraan, plat), Telepon, Chat WA, "Lacak
      lengkap" ke `tracking-order.html?so=`. Ponsel/tablet: peta di atas (250px ponsel), tombol telepon/chat jadi ikon.
      Di ponsel peta tidak bisa diseret supaya halaman tetap mudah digulir. Label baris resi jadi "No. booking".
    - Kurir reguler (`o.track`, contoh SO/2026/10/0377 JNE JTR): kartu **Riwayat pengiriman** `#od-track` (terbaru
      di atas, 3 tampil + "Lihat n riwayat lainnya", sumber & jam pembaruan). Tombol Lacak di banner, baris resi, aksi
      samping, dan Daftar Belanja (Akun saya) kini ke `#od-track`, bukan ke halaman GoSend.
    - Catatan teknis: di `tf-order.js` nama `L` sudah dipakai keadaan lokal pesanan, jadi Leaflet dipanggil lewat `LF`
      (`window.L`). Contoh lacak di `tracking-order.html` dipindah ke nomor SO/2026/10/0426 (0415 bertanggal 15 Okt
      lebih kecil dari 0421 tanggal 14 Okt). Akun saya: pesanan 0426 ditambahkan (Semua 8, Dikirim 2; ringkasan
      "Pesanan terakhir" 0426 + 0421).
    - Produksi: `o.live` dari API/webhook kurir instan lewat Odoo (posisi driver berkala), `o.track` dari API
      pelacakan ekspedisi; kartu hanya saat status Dikirim.
77. **Semua template email dirombak** (2026-11-09, Rendi: estetik, rapi, ramah pengguna, sesuai tema situs). 17 berkas
    `email-*.html` kini dibuat dari satu generator `tools/build-emails.py` (komponen bersama; ubah generator lalu jalankan
    `python3 tools/build-emails.py`, jangan sunting HTML hasil). Kerangka: latar #f4f5f7, logo, kartu putih 600px radius 20
    dengan garis atas oranye #f8941f, font Nunito Sans (cadangan Arial), lencana ikon 56px, eyebrow status, judul, kotak
    total, baris info label/nilai (di ponsel bertumpuk), progres 5 langkah HTML, daftar barang + rincian seperti checkout,
    tombol pil oranye/garis, kotak catatan berwarna, kartu bantuan WhatsApp, footer (tautan, alamat, alasan menerima email).
    Email-safe: tabel + gaya inline, tanpa SVG; ikon = PNG 2x transparan di `images/email/` (ikon Tabler sama dengan situs,
    dirender lewat Chrome: oranye = menunggu, hijau = berhasil, merah = gagal). Ilustrasi lama (clip-art, gambar progres)
    tidak dipakai lagi, berkasnya tidak dihapus.
    Isi dibenahi: semua teks bahasa Indonesia ("Cheers", "Order Confirmation", "Delivery Fee", kalimat Inggris lupa sandi
    dihapus), blok pesanan dobel dihapus, angka disamakan (data contoh = SO/2026/10/0421 di detail-pembelian: total
    Rp 8.239.000, hemat Rp 2.360.000, 8.000 Toffin Point), tahun 2026 dengan hari yang benar.
    Perubahan perilaku: `email-delivered` tidak lagi "Beri penilaian" (fitur rating sudah tidak ada) tetapi masa klaim
    1x24 jam + Lihat detail / Beli lagi; `email-verify-account` kini berisi **kode OTP 6 digit** (berlaku 5 menit, sama
    dengan otp.html/tf-auth.js) menggantikan tombol "Konfirmasi akun"; `email-verify-decline` menampilkan alasan + daftar
    periksa; `email-verify-admin` ditandai email internal (tanpa kartu bantuan); ganti sales disetujui berisi 3 langkah.
    Produksi: jadikan template mail Odoo (QWeb), nilai contoh diganti field record, tautan relatif jadi URL absolut
    shop.toffin.id, gambar `images/email/` di-host publik. Belum diuji di klien email nyata (Gmail/Outlook/Apple Mail),
    hanya di Chrome 680px dan 375px.
78. **Halaman backend Odoo & webview Toffin App** (2026-11-09, Rendi).
    - `*-odoo.html` (faq, informasi-pengiriman, kebijakan-privasi, syarat-dan-ketentuan): potongan HTML untuk editor Odoo
      dirapikan, **isi teks tidak berubah** (diverifikasi otomatis). Pembungkus template Winkel (`ftco-section`,
      `container/row/col-md-12`, `heading-section-bold`, `ml-md-0`) diganti satu `<section>` lebar maks. 760px; garis
      oranye kecil + judul 22px dengan garis bawah; bagian dipisah garis tipis; pertanyaan/label tebal; teks rata kiri
      (dulu justify) dengan opacity .82 (dulu .68, terlalu pudar); 15 variasi margin diseragamkan; chip kota & metode bayar
      berbentuk pil; tabel berbingkai membulat, kepala berlatar tipis, garis baris halus. Warna tetap `color: inherit` dan
      garis `rgba(128,128,128,…)` sehingga terbaca di tema Odoo terang maupun gelap (diuji keduanya). Tautan oranye #e07c0c.
    - `… webview mobile.html` (4 halaman, dibuka di Toffin App berlatar hitam): isi tidak diubah; ditambah
      `assets/css/webview.css` (dimuat terakhir) = tema gelap dengan latar & warna teks eksplisit (#0f0f10 / #d9dbe0, judul
      putih, tautan oranye), header & footer template lama ikut gelap, `meta color-scheme=dark`, logo navbar diganti
      `images/toffin-logo-light.png` (huruf putih, api oranye; dibuat dari toffin-logo.png). Karena latarnya ditetapkan
      sendiri, tampilan sama di app, browser, dan preview. Konten `.ftco-animate` langsung tampil (tidak menunggu animasi).
      Catatan: footer webview masih berisi teks contoh template "Far far away, behind the word mountains…" (belum diubah).
79. **Semua judul pakai Title Case** (2026-11-09, Rendi: "Pesan Produk Favoritmu", berlaku untuk semua halaman). Huruf
    besar di awal tiap kata; kata tugas (dan, di, ke, dari, yang, untuk, atau, dengan, pada, oleh, sebagai, dalam, saat,
    sejak, tanpa, jika, bila, serta, …) tetap kecil kecuali di awal judul (PUEBI). Diterapkan ke: heading h1–h6 & judul
    dialog/kartu di semua HTML (63 judul), judul di JS (dialog konfirmasi, banner detail pesanan, kartu lacak live &
    riwayat, halaman lacak, pencarian, judul sukses), judul tab (`<title>`/`document.title`), dan email (generator
    `tools/build-emails.py` kini memanggil `tc()` di hero/section/note/subjek). Tidak diubah: nama produk, satuan (mm, kg,
    ml), singkatan, domain, penghitung ("5 voucher"), pertanyaan FAQ berbentuk kalimat, isi paragraf, label tombol & form.
    Judul baru wajib mengikuti aturan ini.
80. **Kartu produk di iPad lama** (2026-11-09, Rendi: kartu flash sale di tablet tanpa latar putih). Penyebab: gaya dasar
    kartu produk global ditulis dengan `.product:has(> .fs-body)` (tf-products.css); Safari < 15.4 (iPadOS lama) tidak
    mengenal `:has()` dan membuang seluruh aturan → latar putih, sudut, flex, tinggi sejajar hilang. Perbaikan:
    `tf-nav.js` (dimuat di semua halaman berheader v2) memberi kelas `.tf-pcard` pada kartu, `.tf-pcard-slide` /
    `.tf-pcard-wrap` pada slide & wrapper swiper, termasuk kartu yang dirender belakangan (MutationObserver); tf-products.css
    punya aturan cadangan identik untuk kelas itu (aturan terpisah, karena `:has()` dalam satu daftar selektor membuat
    Safari lama membuang seluruh aturan). Diuji dengan menghapus semua aturan `:has()` lewat CSSOM: tanpa cadangan hasilnya
    sama dengan foto iPad, dengan cadangan kartu putih normal. Sisa pemakaian `:has()` (hanya penanda pilihan tercentang:
    `.tf-addr`, `.tf-radio`, `.tf-stype`, `.tf-uopt`, filter daftar produk, posisi tombol chat) belum diberi cadangan.
81. **Voucher → Kupon & tombol Daftar bergaris** (2026-11-13, Rendi). Semua teks yang tampil ke pengguna memakai "kupon"
    (judul, label, menu akun, ringkasan checkout, pesan kode promo, S&K, `<title>` voucher.html, aria-label slider).
    Yang sengaja TIDAK diganti: nama file/URL `voucher.html`, `tf-voucher.js`, kelas/ID/atribut `data-*` (`#dlg-voucher`,
    `data-sum-voucher`, preset slider `vouchers`), kunci data JSON/JS (`"voucher": {...}`, `f.voucher`) — supaya mapping Odoo
    dan skrip tetap jalan. Homepage: link "Daftar" di kartu tamu Produk Favorit & Toffin Rewards jadi tombol pil bergaris
    oranye (`.tf-favguest__reg`, `.tf-rguest__reg` di home-modern.css), di ponsel bertumpuk di bawah Masuk selebar tombolnya.
82. **Buang Google Maps lama + audit mobile ulang** (2026-12-07, Rendi).
    - Tag `maps.googleapis.com` (berisi API key) dan `js/google-map.js` dihapus dari 15 halaman lama; berkasnya dibuang.
      Tidak ada halaman yang punya `#map`, jadi skrip itu hanya melempar error. Peta pinpoint tetap `tf-map.js` (tanpa key).
    - Audit: 25 halaman v2 dirender 390×844 dan 320×640 (Chrome headless, emulasi sentuh): nol error JS, nol scroll
      horizontal. Tampilan 390 rapi; perbaikan semuanya untuk ponsel sempit (<360px) kecuali disebut lain:
      (a) `tracking-order`: "Yamaha NMAX · Hitam" menembus tepi kartu driver → boleh turun baris (`track.css`);
      (b) harga ratusan juta di kartu dua kolom patah jadi "Rp" / "230.000.000" → `.fs-price-new` nowrap, 14px (13px
      di kartu compact) (`tf-products.css`); (c) bar sticky keranjang: "Lanjut ke Pembayaran (n)" patah dua baris →
      satu baris 12,5px, total 14px (`cart.css`); (d) kartu bundling beranda: "Mulai dari" + pil hemat tidak lagi
      memecah kata (`home-modern.css`); (e) kartu paket: "Lihat semua produk" satu baris (`product-bundle.css`);
      (f) semua ponsel: label stub kupon ("POTONGAN", "CASHBACK") menempel kedua tepi → letter-spacing .02em, padding 6px
      (`voucher.css`); (g) semua ukuran: keterangan asuransi checkout 10,4px → 11px (`checkout.css`); (h) semua ponsel:
      ikon WhatsApp di halaman sukses terlempar ke tepi kiri saat teks patah → ikon inline (`success.css`);
      (i) form profil `my-account`: `autocomplete` name/tel/email + `inputmode=tel`.
    - Putaran kedua (hari yang sama): (j) panah slider produk disembunyikan di layar sentuh (`hover: none` +
      `pointer: coarse`), dulu menimpa nama produk di kartu kedua; (k) `tf-flash.js` `demoTime()`: tanggal contoh yang
      sudah lewat diganti hari ini 23.59.59 / lusa 10.00, supaya `flashsale.html` tidak selamanya 00:00:00;
      (l) keranjang: area ketuk tombol jumlah & hapus diperluas lewat `::before`; (m) sheet Promo/Kategori: label kartu
      diberi padding kanan; (n) `__m.html` (berkas uji lama) dihapus. Sheet & dialog diperiksa di 390px: Kategori,
      Promo, Akun, pencarian, pilih alamat, filter, pengiriman, alamat tujuan, kupon, NPWP, hapus barang, batalkan
      pesanan, klaim, tab Akun saya. Tidak ada yang terpotong atau meluap.
    - Belum: atribut width/height gambar kartu (CLS); peta lacak di detail pembelian masih memakai tile Esri.
83. **Lacak pesanan menyatu di detail pembelian** (2026-12-07, usul Rendi). `detail-pembelian.html` kini memuat
    pelacakan lengkap, jadi pembeli tidak pindah halaman:
    - Section **Lacak Pengiriman** (`#od-track`) di bawah kartu pengiriman, hanya saat status Dikirim. Kurir instan
      (`o.live`): peta live, perkiraan tiba, progres, driver + Telepon/Chat, lalu riwayat (`o.live.steps`, disalin dari
      data tracking-order). Kurir reguler (`o.track`): riwayat resi seperti sebelumnya.
    - Section itu dan **Produk Dipesan** bisa diciutkan/dibuka (`.tf-odx`, fungsi `fold()` di `tf-order.js`): klik kepala
      kartu, panah membawa `aria-expanded`. Keduanya terbuka saat halaman dimuat; subtotal produk tetap terlihat saat
      diciutkan. Peta Leaflet dibuat saat section pertama terlihat dan di-`invalidateSize` saat dibuka lagi.
    - Kartu live besar di atas halaman diganti banner status biasa ("Pesanan Menuju Alamat Anda" + tombol Lacak live);
      semua tombol/tautan Lacak menggulir ke `#od-track` dan membukanya. "Lihat N riwayat lainnya" kini memakai kelas
      `is-all` (dulu `is-open`, bentrok dengan buka/tutup section).
    - `my-account.html`: dua tautan "Lacak live" → `detail-pembelian.html?so=…#od-track`.
    - **`tracking-order.html`, `tf-track.js`, `track.css` dihapus.** Empat keadaan kurir instan pindah ke
      `tf-order.js` dan dipilih lewat `?st=`: `cari` (mencari driver, rute abu-abu tanpa penanda driver), `jemput`
      (driver menuju titik ambil, rute `o.live.approach`), `antar` (bawaan), `tiba` (bukti serah terima berfoto + kartu
      masa klaim 1x24 jam yang membuka dialog klaim). Riwayat, banner, dan keterangan kepala section ikut keadaan.
    - **Template bawaan**: `detail-pembelian.html` tanpa `?so=` kini menampilkan pesanan contoh yang sedang dikirim
      kurir instan (SO/2026/10/0426), supaya section Lacak Pengiriman langsung terlihat. Nomor tak dikenal tetap
      jatuh ke contoh "Diproses". Banner "Pesanan Sedang Diproses" dihapus (duplikat progres status).
84. **Menu Promo tanpa sub menu, arsip menu akun** (2026-12-17, Rendi): mulai tahun depan tidak ada promo bundling bulanan. Promo di header,
    sheet ponsel, dan navigasi bawah langsung ke `product-list.html?promo=1` = produk harga coret saja (produksi: compare_list_price > list_price).
    Paket bundling tetap per kebutuhan (For Home, For Cafe, …) di `product-bundle.html` dan section beranda; judul "Italian Select Promo Oktober 2026"
    menjadi "Belanja Sesuai Kebutuhan". Menu akun: "Toffin AI Assistant" dan "Bantuan & FAQ" diarsipkan (komentar `arsip 17 Des 2026`), halamannya tetap ada.
85. **Pesan salah di form diseragamkan** (17 Des 2026): validasi bawaan browser dimatikan (`novalidate`), pesan tampil di bawah kolom dengan satu gaya (garis `--tf-red`, teks 12px). Pola kalimat: kosong = "… wajib diisi." / "Pilih …."; salah format = "… tidak valid." (dibuat umum, Rendi 17 Des 2026; kecuali syarat kata sandi). Halaman masuk/daftar memakai `tfAuErr` di `tf-auth.js`. Di Odoo, pesan dari server ikut pola yang sama.
86. **Aturan isian satu sumber: `tf-valid.js`** (17 Des 2026, Rendi): dipakai masuk, daftar, existing user, aktivasi, alamat, NPWP checkout, profil, verifikasi.
    Markup `data-val="<jenis>"` + `data-val-name`; daftar jenis ada di kepala berkas. Nama orang tanpa angka (langsung terbuang saat diketik); nama KTP huruf, spasi, titik, petik, strip; nama penerima boleh angka dan `&` (bisa nama toko);
    nama NPWP boleh angka; alamat minimal 10 karakter; kode pos 5 digit (boleh kosong); kata sandi baru minimal 8 karakter berisi huruf dan angka.
    Odoo: aturan yang sama wajib diulang di server (klien hanya membantu pengguna).
87. **Flash sale: tab & filter; bundle: label varian** (17 Des 2026, Rendi): baris tab sesi hanya tampil bila ada sesi berikutnya (ada = dua tab, tidak ada = tanpa tab, `#akan-datang` diabaikan, tautan "flash sale berikutnya" di keadaan kosong ikut hilang). Pratinjau: `flashsale.html?upcoming=0`.
    Odoo: `t-if` pada baris tab, banner, dan panel sesi berikutnya.
    Filter samping flash sale = daftar produk: pohon kategori + cari, cari brand, tombol "Terapkan Filter" di desktop, "Hapus Semua". Hanya kategori yang punya produk di sesi itu yang tampil. Kategori produk contoh disesuaikan dengan pohon kategori daftar produk.
    Kartu paket: label diskon dan "Pilih varian" memakai jarak atas dan tinggi yang sama dari satu aturan (`product-bundle.css`).
88. **Urutkan satu komponen: `tf-sort.js` + `tf-sort.css`** (17 Des 2026, Rendi): flash sale dan paket bundling kini memakai dropdown yang sama dengan daftar produk, `<select>` bawaan dihapus.
    Pilihan "Terbaru" hanya di daftar produk; flash sale dan paket memakai "Diskon terbesar" (dulu "Hemat terbesar" di paket).
89. **Label varian di kartu paket = info, bukan tombol** (17 Des 2026, Rendi): "Pilih varian" (pil putih berikon) menjadi "Pilihan warna" (label abu datar). Varian tetap dipilih di dialog saat menekan + Keranjang.
90. **Dialog varian paket = chip detail produk** (17 Des 2026, Rendi): `<select>` diganti chip `.pd-chip` (gayanya pindah dari `product-detail.css` ke `tf-products.css`, satu sumber). Baris "nama paket · N produk perlu dipilih variannya" dihapus. Produk dengan satu varian langsung terpilih.
91. **Satu pola untuk semua pop up** (17 Des 2026, Rendi): judul di tengah, deskripsi pengantar 1–2 baris di tengah (`.tf-dlg__lead`), isi rata kiri, tombol memenuhi baris dan sama lebar dengan tombol utama di kanan.
    Berlaku untuk `.modal` dan `.tf-dlg`; aturannya di akhir `tf-layout.css`. Konfirmasi berikon (`.tf-udlg`) tidak berubah. Kaki peta dan Stok Cabang Lain tetap info + tombol sebaris.
92. **Paket berisi banyak produk** (17 Des 2026, Rendi): mulai 10 produk (`MANY` di `tf-bundle.js`), foto, judul, dan tautan "Lihat 14 produk" membuka pop up "Isi Paket" (`#bundle-items`: dua kolom di desktop, satu di ponsel, harga paket + "+ Keranjang" di kaki). Di bawah 10 tetap panel di dalam kartu. Tinggi kartu tidak berubah.
    Dialog varian: produk yang harus dipilih tampil paling atas; di paket 10 produk atau lebih, sisanya dilipat jadi "N produk lain di paket ini".
    Odoo: markup kartu sama untuk semua paket (daftar `li` di `.tf-pk__isi`), skrip menghitung sendiri. Kartu "Paket Buka Kafe Lengkap" (14 produk) hanya CONTOH, hapus saat data asli masuk.
93. **Tab "Untuk Kamu" hanya setelah login** (17 Des 2026, Rendi): di beranda, pengunjung yang belum login melihat Terpopuler (kini 10 produk) / Terbaru / Promo. Setelah masuk, "Untuk Kamu" muncul paling kiri dan langsung terbuka.
    Odoo: render tab itu hanya bila ada sesi.
94. **Sisa feedback Shop 2.0** (17 Des 2026): Akun saya dan Detail Belanja.
    Ringkasan: kartu "Pesanan berjalan" → "Kupon" (ke `voucher.html`); "Lacak live" → "Lacak". Metode Pembayaran: hanya nomor Virtual Account + Salin, kartu kredit tidak disimpan, tombol Utama/Hapus dibuang.
    Verifikasi ID: teks dan contoh isian baru (contoh isian NPWP di `checkout.html` dan `register.html` disamakan), ikon ganti & hapus foto (`data-upl-edit`, `data-upl-del`).
    Dialog: Ubah Kata Sandi → "Tautan Terkirim" di dialog yang sama + kirim ulang setelah 60 detik; Keluar (tombol "Batal"); Hapus Akun (teks baru). "Warna:" → "Varian Warna:" di data pesanan, invoice, dan 3 email.
    Odoo: nomor VA harus datang dari Xendit per pelanggan (fixed VA); contoh di mockup rekaan.
95. **Istilah "point"** (17 Des 2026, Rendi): teks yang tampil memakai "point" ("Toffin Point", "250.000 point"), bukan "poin". Tulisan yang sudah "Toffin Points" dibiarkan.

96. **Menu Akun ponsel = menu akun desktop** (18 Des 2026, Rendi): isi lembar Akun di ponsel disamakan dengan dropdown akun desktop: kartu pengguna, Toffin Points dan Kupon, enam tautan akun, Chat Customer Service, Keluar. Kotak "Daftar Belanja" (Bayar/Diproses/Dikirim/Selesai), judul kelompok (Akun, Pengaturan, Bantuan), dan tautan Informasi Pengiriman dihapus dari 17 halaman; Informasi Pengiriman tetap ada di footer. Label flash sale kini "Maks 2 per akun" (kartu produk dan checkout).

97. **Desain ulang template email** (18 Des 2026, Rendi: menarik, rapi, profesional). Tetap dari `tools/build-emails.py` (ubah generator, jalankan `python3 tools/build-emails.py`, jangan sunting HTML hasil). Dari tiga opsi, Rendi memilih **B, minimal profesional**: latar abu muda #f5f6f8, kartu putih 600 px bergaris tipis radius 14; baris atas kartu berisi logo di kiri dan status berbentuk pil di kanan (oranye = menunggu, hijau = berhasil, merah = gagal), garis tipis, lalu judul dan pengantar rata kiri tanpa ikon; total tagihan/dibayar di kotak bergaris dengan keterangan berwarna; kotak info putih bergaris radius 12; tombol oranye bersudut 10 px; progres pesanan bersambung garis; daftar barang tanpa foto (keputusan Rendi: gambar sering diblokir aplikasi email; `items()` masih bisa menerima foto 56 px bila kelak dipakai); catatan tanpa garis kiri; kartu bantuan WhatsApp bertombol hijau. Di ponsel judul bagian dan keterangannya bertumpuk. Opsi lain masih ada di generator untuk pembanding: `EMAIL_THEME=a` (hero berwarna lembut, kartu total gelap) dan `EMAIL_THEME=c` (header gelap); `EMAIL_PREFIX=` memberi awalan nama berkas supaya tidak menimpa `email-*.html`. Generator disamakan lagi dengan suntingan tangan sebelumnya ("Varian Warna:", merah #dc2626, font bobot 500) dan tidak lagi membuat `email-AI-recipe-v2.html` (berkasnya sudah dihapus). Tetap email-safe: tabel, gaya inline, tanpa SVG.

98. **13 template email baru** (18 Des 2026, Rendi: lengkapi email yang dipicu fitur situs; 16 template lama tidak dihapus karena sebagian dipakai Toffin App). Semua dari `tools/build-emails.py`, desain sama (langkah 97). Pesanan: `email-new-order-shipped` (dikirim + nomor resi), `email-new-payment-reminder` (2 jam sebelum batas bayar), `email-new-payment-expired` (batal otomatis), `email-new-order-cancelled` (dibatalkan pelanggan), `email-new-tax-invoice` (faktur pajak terlampir PDF). Klaim: `email-new-claim-received`, `email-new-claim-approved`, `email-new-claim-declined`. Flash sale: `email-new-flashsale-reminder` (10 menit sebelum sesi, sesuai `tf-flash.js`). Akun: `email-new-welcome`, `email-new-password-changed`, `email-new-account-deleted`, `email-new-verify-submitted`. **Perlu keputusan sebelum produksi** (isi contoh, bukan kebijakan yang sudah dikonfirmasi): lama verifikasi ID "maksimal 1x24 jam", pengingat bayar "2 jam sebelum batas", bentuk penyelesaian klaim (tukar barang, jemput kurir, biaya ditanggung Toffin), batas koreksi faktur "sebelum akhir bulan transaksi", format nomor faktur dan NPWP. Belum dikerjakan: email pesanan untuk beberapa distributor sekaligus, dan baris bonus produk/isi paket/kupon/point di daftar barang email. Penanda sementara: berkas baru berawalan `email-new-` dan berkomentar `[BARU 18 Des 2026]`; awalan dilepas setelah Rendi selesai memeriksa.

99. **Template email pindah ke folder `email/`** (18 Des 2026, Rendi): ke-29 berkas `email-*.html` kini di `shop.toffin-v2/email/` (nama berkas tetap). Generator menulis ke folder itu dan memberi `../` pada tautan dan gambar relatif. Catatan langkah sebelumnya yang menyebut `email-*.html` di akar folder merujuk ke berkas yang sama.
100. **Belanja Sesuai Kebutuhan tanpa Bundle (22 Des 2026).** Segmen Bundle dihapus: tinggal lima kartu Toffin For (Home, Cafe, Bubble Tea, Kitchen, Gelateria). Slot keenam di beranda jadi kartu ajakan gelap `.tf-forcard--all` ke `product-bundle.html`, menggantikan tautan "Lihat semua" di judul; jumlah paket di kartu itu (sekarang 20) diisi backend. Di `product-bundle.html` tab Bundle dan tiga paket Allegra dihapus; paket contoh berisi 14 produk (pop up isi paket) dipindah ke For Cafe supaya contoh rancangannya tidak hilang.
101. **`chat-ai.html` dibangun ulang dengan desain baru (23 Des 2026).** Halaman aplikasi satu layar tanpa header/footer toko: sisi kiri (Chat Baru, cari riwayat, riwayat), area percakapan, kolom tulis. Tidak lagi memuat Bootstrap, jQuery, Swiper, Font Awesome, Material Design Icons, maupun plugin template lama; hanya `tf-base.css`, `assets/css/chat-ai.css`, `tf-icons.js`, `tf-nav.js` (toast), dan `assets/js/tf-chat.js`. Pop up memakai `<dialog>` bawaan browser. Fitur lama dipertahankan: contoh pertanyaan, jawaban mengetik, baris produk + Keranjang, baris mesin, pop up Daftar Mesin (5 per muatan saat digulir, pencarian kini berfungsi), Form Booking Service, riwayat di `localStorage` kunci `chatHistory`. Jawaban AI, produk, dan mesin masih data contoh; submit booking hanya menampilkan toast. `js/custom.js` dan `css/custom.css` tidak lagi dimuat halaman mana pun tetapi berkasnya belum dihapus. Tautan ke halaman ini di menu akun masih diarsipkan (butir arsip 17 Des).
102. **Pembersihan halaman lama (23 Des 2026).** (a) Empat halaman `… webview mobile.html` (Toffin App) dibangun ulang jadi halaman isi saja: `<main class="wv">` + `assets/css/webview.css` yang ditulis ulang mandiri (tema gelap sama: #0f0f10 / #d9dbe0). Navbar dan footer template lama (termasuk teks contoh "Far far away…"), loader, Bootstrap, jQuery, Owl, AOS, Magnific Popup, font ikon, dan gtag dilepas; isi teks tidak berubah (diverifikasi otomatis). Perlu dikonfirmasi ke tim aplikasi bahwa webview memang tidak butuh navbar situs. (b) `pilih-alamat.html` dihapus (Rendi: sudah tidak dipakai). (c) `js/custom.js` dan `css/custom.css` dihapus, tidak dimuat halaman mana pun. Sisa pemakai plugin template lama di `js/` dan `css/`: hanya `pengiriman.html` dan `privasi.html` (versi lama dari `informasi-pengiriman.html` dan `kebijakan-privasi.html`, tidak ditautkan dari mana pun).
103. **Plugin template lama dihapus (23 Des 2026).** `pengiriman.html` dan `privasi.html` dihapus (versi lama, digantikan `informasi-pengiriman.html` dan `kebijakan-privasi.html`). Karena tidak ada lagi halaman yang memuatnya, dihapus juga: `css/style.css`, 13 stylesheet plugin (animate, aos, datepicker, timepicker, flashsale, tbc, magnific-popup, owl, flaticon, icomoon, ionicons, open-iconic), 11 skrip plugin (aos, datepicker, jquery-migrate, animateNumber, easing, magnific-popup, stellar, waypoints, owl, scrollax, `main.js`), dan folder `fonts/` (font ikon). Tersisa di luar `assets/`: `css/bootstrap.min.css`, `js/jquery.min.js`, `js/popper.min.js`, `js/bootstrap.min.js` (grid dan modal).
104. **Gambar tidak terpakai dihapus (23 Des 2026).** 209 berkas di `images/` (38 MB, termasuk `demo-masterclass.mp4` dan foto fitur lama: mentor, kelas, masterclass, kaferesto, upsell) yang namanya tidak dirujuk HTML, CSS, JS, maupun generator email. `images/` turun dari 47 MB ke 10 MB. Tidak dihapus: 16 ikon `images/email/` (generator desain B tidak memakainya lagi, tetapi email yang sudah berjalan di Odoo atau Toffin App mungkin masih memuatnya). Setelah penghapusan, semua rujukan `images/` di halaman, CSS, dan JS diperiksa: tidak ada yang putus.
105. **Revisi teks email dari Steph, tahap 1 (31 Des 2026).** Sumber: dokumen "Revisi template email shop.toffin.id" (30 Des 2026). Dikerjakan di `tools/build-emails.py` untuk 20 template: judul baru, kalimat pembuka dihapus, baris **Nomor pesanan** di atas Metode pembayaran, penutup "Salam hangat, Toffin Indonesia", "bila" menjadi "jika", pengingat bayar 1 jam (sebelumnya 2 jam), baris **Masa berlaku** Service Credit (tanggal contoh), `email-verify-accepted` dan `email-invitation-app` ditulis ulang sesuai mockup (komponen baru `checklist()` dan `feature()`). **Ditunda, menunggu keputusan:** kotak "Saat Paket Tiba" di `email-new-order-shipped` dan kotak "Bukan Anda?" di `email-new-password-changed` belum dihapus; penggabungan email menunggu pembayaran Service Credit; penyeragaman "Toffin Point"/"Toffin Rewards" menjadi "Toffin Points" di teks lama. **Odoo:** judul dan subjek email mengikuti berkas di `email/`; pengingat bayar dijadwalkan 1 jam sebelum batas.
106. **Sembilan template email "tidak perlu" dihapus (31 Des 2026, permintaan Rendi sesuai dokumen revisi).** `email-credit-limit`, `email-verify-admin`, `email-order-confirmed-servis-credit`, `email-new-order-cancelled`, `email-new-tax-invoice`, `email-new-claim-received/approved/declined`, `email-new-flashsale-reminder` dihapus dari generator dan folder `email/` (tersisa 20). Tiga yang pertama adalah template lama; bila masih dipakai Toffin App, ambil kembali dari riwayat git. Konsekuensi untuk Odoo: tidak ada email konfirmasi batal oleh pelanggan, faktur pajak, klaim, dan notifikasi admin KTP/NPWP. Ditambah `email/index.html`: halaman pratinjau daftar template (dibuat generator, bukan email).
107. **Nomor Virtual Account tanpa spasi; judul email dikecilkan (31 Des 2026).** Nomor VA di `email-order-confirmed` dan `email-new-payment-reminder` ditulis tanpa spasi supaya tekan lama / klik dua kali memilih seluruh nomor. Judul email 24 px (HP 21 px). Tautan "Salin" ke halaman `salin.html` sempat dibuat lalu dihapus seluruhnya (keputusan Rendi): email tidak bisa menyalin ke papan klip tanpa pindah halaman.
108. **Revisi email Steph, tahap 2 (31 Des 2026).** Butir "Email Baru" yang sebelumnya ditunda dikerjakan sesuai dokumen: kotak "Saat Paket Tiba" dihapus dari `email-new-order-shipped`, kotak "Bukan Anda?" dihapus dari `email-new-password-changed`. Aturan umum "Toffin Points" diterapkan ke sisa teks email ("Toffin Point", "Toffin Rewards"). Masih terbuka: varian email menunggu pembayaran untuk Service Credit (template gabungan masih memuat langkah pengiriman dan alamat).
109. **Popup Produk Favorit: centang per produk dan contoh varian (31 Des 2026).** Tiap baris di `#fav-modal` punya kotak centang (`[data-fav-check]`, bawaan tercentang) dan ada "Pilih semua (N)" (`[data-fav-all]`). Hanya yang dicentang masuk keranjang; label tombol mengikuti jumlah ("Pesan semua" / "Pesan 6 produk" / "Pilih produk dulu" nonaktif). Satu baris contoh punya chip **Varian Warna:** (`[data-fav-variant]`) yang wajib dipilih bila barisnya dicentang. Logika di `tf-nav.js` (`favSync`). **Odoo:** POST hanya product.product yang dicentang beserta varian terpilih.

## Bobot aset lokal `index.html`

| | Sebelum | Sesudah langkah 1–3 | Sesudah langkah 5 | Sesudah langkah 6 |
| --- | --- | --- | --- | --- |
| Template lama (CSS + JS) | 1112 KB | 364 KB (jQuery/Popper/Bootstrap, untuk 2 modal) | 0 KB | 0 KB |
| Tiruan bundle Odoo (jQuery/Popper/Bootstrap JS + Bootstrap CSS) | — | — | 490 KB** | 490 KB** |
| Custom Toffin lama | 143 KB | 423 KB* | 89 KB (`custom.css` + `flashsale.css`) | 0 KB |
| Stack v2 | 58 KB | 108 KB | 115 KB | 123 KB |
| **Total** | **1313 KB** | **876 KB** | **694 KB** | **613 KB** |

\* `style.css` 331 KB dihitung di sini karena satu-satunya alasan ia dimuat adalah
kelas Bootstrap di konten, bukan header.
\*\* Tidak ikut ke Odoo: `web.assets_frontend` sudah membawa jQuery, Popper, dan Bootstrap 4.1.
Yang benar-benar dibawa ke modul hanya stack v2 (123 KB); CSS lama sudah nol di homepage.

Gambar ditangani terpisah oleh Rendi: 6,5 MB dimuat homepage, nol WebP,
250 PNG dan 93 JPG, beberapa PNG dipakai untuk foto.
