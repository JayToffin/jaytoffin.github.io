# QA My Account · shop.toffin-v2

Daftar uji untuk `my-account.html` (prototipe statis). Halaman ini berisi tujuh menu: Ringkasan, Daftar Belanja, Favorit, Toffin Points, Daftar Alamat, Metode Pembayaran, serta Profil & Keamanan. Detail pesanan (`detail-pembelian.html`) hanya diuji sampai tautannya terbuka.

## Cara Menjalankan Uji

Buka `my-account.html`. Halaman ini selalu dianggap sudah masuk. Setiap menu bisa dibuka langsung lewat URL:

| Menu | URL langsung | Tautan lama yang tetap berfungsi |
| --- | --- | --- |
| Ringkasan | `my-account.html#ringkasan` | `#service-credit` |
| Daftar Belanja | `my-account.html#belanja` | `#daftar-belanja` |
| Favorit | `my-account.html#favorit` | `#favorite` |
| Toffin Points | `my-account.html#points` | `#toffin-points` |
| Daftar Alamat | `my-account.html#alamat` | `#daftar-alamat` |
| Metode Pembayaran | `my-account.html#pembayaran` | `#metode-pembayaran` |
| Profil & Keamanan | `my-account.html#profil` | `#settings` |

Keadaan verifikasi ID bisa disimulasikan:

| Keadaan | URL langsung |
| --- | --- |
| Belum mengisi (bawaan) | `my-account.html#profil` |
| KTP dan NPWP menunggu verifikasi | `my-account.html?verif=pending#profil` |
| KTP dan NPWP terverifikasi | `my-account.html?verif=verified#profil` |
| KTP terverifikasi, NPWP menunggu | `my-account.html?verif=mix#profil` |
| KTP dan NPWP ditolak | `my-account.html?verif=rejected#profil` |

Data contoh untuk pengujian:

| Data | Nilai |
| --- | --- |
| Pesanan | 8 pesanan: 1 belum dibayar, 1 diproses, 2 dikirim, 3 selesai, 1 kedaluwarsa |
| Favorit | 16 produk |
| Toffin Points | Saldo 250.000, sama di menu akun, beranda, dan checkout. Riwayat 40 transaksi: 29 diperoleh, 11 ditukarkan. Dua baris akan kedaluwarsa |
| Tanggal "hari ini" untuk filter point | 15 Oktober 2026, tidak mengikuti tanggal perangkat |
| Alamat | 10 alamat. Utama: Kantor. Belum pinpoint: Gudang, Outlet Surabaya, Central Kitchen |
| Kode verifikasi ganti nomor HP | `123456` |
| Kata sandi untuk hapus akun | `rahasia` |
| Nomor KTP dan NPWP valid | Tepat 16 digit angka. Selain angka otomatis terbuang saat diketik atau ditempel |
| Nomor handphone valid | Angka, spasi, strip, dan kurung. Diawali 0, 62, atau +62, panjang 9 sampai 14 digit |
| Nama KTP valid | Huruf, spasi, titik, petik, dan strip, misalnya `Moh. Rizki` atau `Ma'ruf`. Tanpa angka |
| Nama NPWP valid | Huruf, angka, spasi, titik, `&`, dan strip. Minimal ada satu huruf |

Perubahan data tidak disimpan. Memuat ulang halaman mengembalikan semua data contoh.

**Status:** **Prototipe** = bisa diuji di halaman ini. **Backend** = baru bisa diuji setelah terhubung ke Odoo.

**Hasil:** uji 16 Desember 2026 di Chrome, dengan layar 1300 px dan 390 px. **Lolos** = sesuai harapan. **Gagal** = tidak sesuai, lihat nomor temuan di bagian Temuan. **–** = belum diuji.

## 1. Navigasi dan Ringkasan

| # | Skenario | Hasil yang diharapkan | Status | Hasil |
| --- | --- | --- | --- | --- |
| N1 | Klik setiap menu | Isi berganti tanpa memuat ulang, menu aktif disorot, dan URL ikut berubah | Prototipe | Lolos |
| N2 | Buka tiap URL langsung dan tautan lama di atas | Menu yang sesuai langsung terbuka | Prototipe | Lolos |
| N3 | URL dengan menu tidak dikenal, misalnya `#ngawur` | Ringkasan yang terbuka | Prototipe | Lolos |
| N4 | Kartu "Toffin Points" dan "Favorit" di Ringkasan | Membuka menu terkait | Prototipe | – |
| N5 | Kartu "Kupon" | Membuka halaman Kupon. Jumlahnya sama dengan kupon belanja di halaman itu | Prototipe | Lolos |
| N6 | Pesanan Terakhir | Dua pesanan terbaru tampil. "Lihat semua" membuka Daftar Belanja | Prototipe | – |
| N7 | Verifikasi ID belum lengkap | Banner kuning "Verifikasi ID Belum Lengkap". Tombolnya membuka Profil & Keamanan dan bergulir ke bagian Verifikasi ID | Prototipe | Lolos |
| N8 | Keluar dari menu samping | Dialog "Keluar dari Akun?" muncul dulu, sama dengan tombol Keluar di bagian Keamanan | Prototipe | Lolos |
| N9 | Halaman dibuka tanpa masuk | Diarahkan ke halaman masuk, lalu kembali ke menu yang dituju | Backend | – |

## 2. Daftar Belanja

| # | Skenario | Hasil yang diharapkan | Status | Hasil |
| --- | --- | --- | --- | --- |
| B1 | Status "Semua" | 5 pesanan per halaman, keterangan "Menampilkan 1–5 dari 8 pesanan" | Prototipe | Lolos |
| B2 | Pindah ke halaman 2 | 3 pesanan sisanya tampil dan layar kembali ke awal daftar | Prototipe | Lolos |
| B3 | Pilih status lain | Jumlah pesanan sama dengan angka di tombol status. Pagination hilang bila hasilnya 5 atau kurang | Prototipe | Lolos |
| B4 | Ganti status saat berada di halaman 2 | Kembali ke halaman 1 | Prototipe | Lolos |
| B5 | Cari nomor pesanan, misalnya `SO/2026/09/0311` | 1 pesanan yang cocok | Prototipe | Lolos |
| B6 | Cari nama produk atau distributor, misalnya `eureka` atau `surabaya` | Hanya pesanan yang cocok, huruf besar atau kecil tidak berpengaruh | Prototipe | Lolos |
| B7 | Tidak ada hasil | Pesan "Tidak ada pesanan" dan pagination hilang | Prototipe | Lolos |
| B8 | "Lihat detail" | Membuka `detail-pembelian.html` dengan nomor pesanan yang sama | Prototipe | Lolos (tautan) |
| B9 | "Lacak" pada pesanan dikirim | Membuka detail pesanan langsung di bagian pelacakan | Prototipe | Lolos (tautan) |
| B10 | "Bayar sekarang" pada pesanan belum dibayar | Membuka pembayaran Xendit untuk pesanan itu | Backend | – |
| B11 | "Beli lagi" | Barang pesanan itu masuk ke keranjang. Di prototipe hanya membuka keranjang | Backend | – |
| B12 | Batas waktu bayar terlewat | Status berubah menjadi "Kedaluwarsa" tanpa tindakan pengguna | Backend | – |

## 3. Favorit

| # | Skenario | Hasil yang diharapkan | Status | Hasil |
| --- | --- | --- | --- | --- |
| F1 | Buka Favorit | 12 produk per halaman, keterangan "Menampilkan 1–12 dari 16 produk" | Prototipe | Lolos |
| F2 | Hapus favorit lewat ikon hati | Produk hilang, jumlah berkurang, dan muncul pemberitahuan dengan tombol "Batalkan" | Prototipe | Lolos |
| F3 | "Batalkan" setelah menghapus | Produk dan jumlahnya kembali | Prototipe | Lolos |
| F4 | Hapus semua produk di halaman 2 | Otomatis pindah ke halaman 1 dan pagination hilang | Prototipe | Lolos |
| F5 | Semua favorit dihapus | Pesan "Belum ada favorit" dengan tombol "Jelajahi produk" | Prototipe | Lolos |
| F6 | "+ Keranjang" | Di prototipe membuka keranjang. Di produksi produknya masuk ke keranjang | Prototipe (tautan), Backend (data) | Lolos (tautan) |
| F7 | Produk favorit stoknya habis atau tidak dijual lagi | Kartu menandai produk tidak tersedia dan tombol keranjang terkunci | Backend, perlu keputusan | – |

## 4. Toffin Points

| # | Skenario | Hasil yang diharapkan | Status | Hasil |
| --- | --- | --- | --- | --- |
| P1 | Tab Riwayat | 15 transaksi per halaman, keterangan "Menampilkan 1–15 dari 40 transaksi" | Prototipe | Lolos |
| P2 | Pindah ke halaman terakhir | 10 transaksi sisanya tampil | Prototipe | Lolos |
| P3 | Tab "Akan kedaluwarsa" | 2 baris dengan tanggal kedaluwarsanya. Tombol Filter dan pagination hilang | Prototipe | Lolos |
| P4 | Filter "Point diperoleh" | 29 transaksi, angka 1 di tombol Filter, dan ringkasan filter di atas daftar | Prototipe | Lolos |
| P5 | Filter "Point ditukarkan" | 11 transaksi | Prototipe | Lolos |
| P6 | Filter "Bulan ini" dan "Tahun ini" | 1 dan 29 transaksi, dihitung dari 15 Oktober 2026 | Prototipe | Lolos |
| P7 | Filter tanggal sendiri, 1–30 September 2026 | 4 transaksi | Prototipe | Lolos |
| P8 | Tanggal mulai setelah tanggal akhir | Pesan "Tanggal mulai harus sebelum tanggal akhir." dan dialog tetap terbuka | Prototipe | Lolos |
| P9 | Filter tanpa hasil ("Hari ini") | Pesan "Tidak ada riwayat point" dengan tombol "Hapus filter" | Prototipe | Lolos |
| P10 | "Hapus filter" | Kembali ke 40 transaksi dan angka di tombol Filter hilang | Prototipe | Lolos |
| P11 | Klik transaksi yang punya detail pesanan | Membuka detail pesanan dengan nomor yang sama. Di contoh hanya 5 baris yang punya tautan | Prototipe | Lolos |
| P12 | "Syarat & ketentuan" | Dialog terbuka dan bisa ditutup dengan ✕, klik latar, atau Esc | Prototipe | Lolos (klik latar) |
| P13 | Saldo sama dengan di checkout | Angka saldo di akun dan di checkout sama | Prototipe | Lolos |
| P14 | Point lewat tanggal kedaluwarsa | Saldo berkurang dan riwayat mencatat point yang hangus | Backend | – |
| P15 | Pesanan dibatalkan atau direfund | Point yang sudah diberikan ditarik kembali dan tercatat di riwayat | Backend | – |

## 5. Daftar Alamat

| # | Skenario | Hasil yang diharapkan | Status | Hasil |
| --- | --- | --- | --- | --- |
| A1 | Buka Daftar Alamat | Alamat utama di urutan pertama, 6 alamat per halaman, keterangan "Menampilkan 1–6 dari 10 alamat" | Prototipe | Lolos |
| A2 | Cari label, nama, atau kota, misalnya `outlet` | 5 alamat, keterangan "5 dari 10 alamat cocok", kembali ke halaman 1 | Prototipe | Lolos |
| A3 | Pencarian tanpa hasil | Pesan "Alamat Tidak Ditemukan" dengan tombol "Hapus pencarian" | Prototipe | Lolos |
| A4 | Simpan alamat baru dalam keadaan kosong | 8 kolom wajib ditandai merah dan dialog tetap terbuka. Kode pos tidak wajib | Prototipe | Lolos |
| A5 | Pilih provinsi, kota, kecamatan, lalu kelurahan | Tiap pilihan membuka daftar berikutnya. Data wilayah contoh hanya Jakarta, Jawa Barat, dan Jawa Timur | Prototipe | Lolos (Jakarta) |
| A6 | Simpan alamat baru yang lengkap | Alamat tersimpan, pemberitahuan muncul, dan halaman tempat alamat itu berada langsung dibuka | Prototipe | Lolos |
| A7 | Label atau nama memakai tanda `&`, misalnya `Kopi & Teh` | Tampil persis seperti yang diketik, juga setelah diubah dan disimpan ulang | Prototipe | Lolos |
| A8 | Nomor handphone diisi huruf atau kurang dari 9 digit | Huruf langsung terbuang. Nomor yang kurang menampilkan "Nomor handphone tidak valid." | Prototipe | Lolos |
| A9 | Ubah alamat | Form terisi data lama. Alamat contoh tanpa kecamatan dan kelurahan, misalnya Gudang, harus dilengkapi dulu sebelum bisa disimpan | Prototipe | Lolos |
| A10 | "Jadikan utama" dari halaman 2 | Alamat pindah ke urutan pertama, halaman 1 terbuka, dan hanya ada satu alamat utama | Prototipe | Lolos |
| A11 | Hapus alamat | Dialog konfirmasi menyebut label dan nama, lalu pemberitahuan dengan tombol "Batalkan" | Prototipe | Lolos |
| A12 | "Batalkan" setelah menghapus | Alamat kembali dan halamannya dibuka | Prototipe | Lolos |
| A13 | Hapus alamat utama | Tombol Hapus tidak tersedia. Alamat lain harus dijadikan utama dulu | Prototipe | Lolos |
| A14 | "Tandai lokasi" pada alamat belum pinpoint | Peta terbuka dengan nama alamat. Setelah disimpan, tandanya menjadi "Sudah pinpoint" | Prototipe (butuh internet) | Lolos |
| A15 | Buka peta dari form alamat, lalu tutup tanpa menyimpan | Kembali ke form alamat | Prototipe | Lolos |
| A16 | Cari tempat dan "Lokasi saya" di peta | Peta berpindah ke hasil pencarian atau posisi perangkat | Prototipe (butuh internet) | – |
| A17 | Alamat berubah di sini | Pilihan alamat di checkout ikut berubah | Backend | – |

## 6. Metode Pembayaran

| # | Skenario | Hasil yang diharapkan | Status | Hasil |
| --- | --- | --- | --- | --- |
| M1 | Buka Metode Pembayaran | Nama bank dan nomor Virtual Account tampil, tanpa tombol "Utama" atau "Hapus", tanpa kartu kredit | Prototipe | Lolos |
| M2 | "Salin" di nomor Virtual Account | Nomor tersalin tanpa spasi, muncul "Nomor Virtual Account disalin" | Prototipe | – |
| M4 | Belum punya nomor Virtual Account | Keadaan kosong dengan penjelasan bahwa nomor tampil setelah pembayaran pertama lewat Virtual Account | Backend | – |

## 7. Profil

| # | Skenario | Hasil yang diharapkan | Status | Hasil |
| --- | --- | --- | --- | --- |
| R1 | Nama dikosongkan lalu disimpan | Kolom merah "Nama lengkap wajib diisi." | Prototipe | Lolos |
| R2 | Nama diganti lalu disimpan | Pemberitahuan muncul, dan nama baru tampil di kartu profil serta di atas form | Prototipe | Lolos |
| R3 | Email | Hanya bisa dibaca, tidak bisa diubah | Prototipe | Lolos |
| R4 | Nomor HP diganti | Dialog "Verifikasi Nomor Baru" meminta kode 6 digit. Nomor lama tetap dipakai sampai kode benar | Prototipe | Lolos |
| R5 | Kode kosong atau salah | Pesan "Masukkan 6 digit kode." atau "Kode tidak cocok…", dan dialog tetap terbuka | Prototipe | Lolos |
| R6 | Kode benar (`123456`) | Dialog tertutup dan muncul "Nomor HP diverifikasi, profil disimpan" | Prototipe | Lolos |
| R7 | Nomor HP diisi huruf atau kurang dari 9 digit | Huruf langsung terbuang. Nomor yang kurang menampilkan "Nomor handphone tidak valid.", sebelum kode dikirim | Prototipe | Lolos |
| R8 | Ubah foto dengan JPG/PNG di bawah 2 MB | Foto baru tampil di profil dan kartu samping | Prototipe | – |
| R9 | Ubah foto dengan format lain atau di atas 2 MB | Pesan "Foto harus JPG/PNG maks. 2 MB" dan foto lama tetap dipakai | Prototipe | – |

## 8. Verifikasi ID (KTP dan NPWP)

| # | Skenario | Hasil yang diharapkan | Status | Hasil |
| --- | --- | --- | --- | --- |
| V1 | Kirim tanpa mengisi apa pun | Pesan "Lengkapi minimal satu bagian (KTP atau NPWP) beserta fotonya." | Prototipe | Lolos |
| V2 | KTP baru diisi sebagian | Kolom yang kurang ditandai merah, status "Belum lengkap", dan data tidak terkirim | Prototipe | Lolos |
| V2b | Nomor KTP atau NPWP diketik dengan huruf, titik, atau lebih dari 16 digit | Hanya angka yang masuk dan berhenti di 16 digit. Nomor yang ditempel dengan spasi atau titik dirapikan otomatis | Prototipe | Lolos |
| V2c | Nomor KTP atau NPWP kurang dari 16 digit | Kolom merah "No. KTP tidak valid." atau "No. NPWP tidak valid." saat pindah kolom, dan data tidak terkirim | Prototipe | Lolos |
| V2d | Nama KTP berisi angka atau simbol, misalnya `Rendi 123` | Angka langsung terbuang saat diketik. Simbol membuat kolom merah "Nama sesuai KTP tidak valid.", dan data tidak terkirim | Prototipe | Lolos |
| V2e | Nama NPWP badan usaha, misalnya `PT. Kopi 88` atau `CV Kopi & Teh` | Diterima | Prototipe | Lolos |
| V2f | Nama NPWP berisi simbol lain, misalnya `PT Kopi @#`, atau hanya angka | Kolom langsung merah "Nama sesuai NPWP tidak valid.", dan data tidak terkirim | Prototipe | Lolos |
| V3 | Unggah PDF atau foto di atas 2 MB | Pesan "Foto tidak valid." | Prototipe | Lolos |
| V4 | Unggah foto yang sesuai | Gambar kecil, nama berkas, dan ukurannya tampil. "Lihat" membuka foto besar | Prototipe | Lolos (selain "Lihat") |
| V4c | Unggah foto dengan nama berkas sangat panjang, misalnya foto dari WhatsApp | Nama dipotong dengan "…", lebar form tidak berubah, dan ikon tetap terlihat | Prototipe | Lolos |
| V4b | Ikon pensil dan tempat sampah setelah foto diunggah | Pensil membuka pilihan berkas. Tempat sampah mengosongkan kotak, dan foto wajib diunggah lagi sebelum dikirim | Prototipe | Lolos |
| V5 | Kirim KTP lengkap tanpa NPWP | Dialog konfirmasi menyebut KTP saja. KTP menjadi "Menunggu verifikasi", NPWP masih bisa diisi | Prototipe | Lolos |
| V6 | Sedang menunggu (`pending`) | Data terkunci, nomor disamarkan, banner di Ringkasan hilang, dan tombol kirim tidak ada | Prototipe | Lolos |
| V7 | Terverifikasi (`verified`) | Tanda hijau di kartu profil dan kedua bagian | Prototipe | Lolos |
| V8 | Salah satu terverifikasi (`mix`) | Akun dianggap terverifikasi, sedangkan NPWP tetap "Menunggu verifikasi" | Prototipe | Lolos |
| V9 | Ditolak (`rejected`) | Alasan penolakan, banner merah di Ringkasan, dan tombol "Perbaiki & kirim ulang" di tiap bagian | Prototipe | Lolos |
| V10 | "Perbaiki & kirim ulang" | Form terisi data lama. Hanya kolom yang bermasalah yang ditandai merah | Prototipe | Lolos |
| V11 | KTP ditolak karena foto, dikirim ulang tanpa foto baru | Tidak terkirim, kolom foto ditandai merah | Prototipe | Lolos |
| V12 | NPWP ditolak karena nama, dikirim ulang tanpa mengubah nama | Tidak terkirim. Kolom nama tetap merah dengan pesan bahwa isian masih sama dengan yang ditolak | Prototipe | Lolos |
| V13 | Foto dokumen diketuk | Foto besar terbuka dan bisa ditutup dengan Esc | Prototipe | Lolos |
| V14 | Hasil pemeriksaan tim Toffin | Status berubah dan pengguna menerima email disetujui atau ditolak | Backend | – |

## 9. Keamanan

| # | Skenario | Hasil yang diharapkan | Status | Hasil |
| --- | --- | --- | --- | --- |
| K1 | Ubah kata sandi | "Kirim tautan" mengganti judul dialog menjadi "Tautan Terkirim" dengan masa berlaku 1 jam. "Selesai" menutup dialog | Prototipe (UI), Backend (email) | Lolos (UI) |
| K1b | Email tidak diterima | "Kirim ulang" aktif setelah 60 detik. Setelah diklik, teks berubah dan hitungan mulai lagi | Prototipe (UI), Backend (email) | Lolos (UI) |
| K2 | Keluar | Dialog "Keluar dari Akun?" dengan pilihan "Batal" dan "Keluar" | Prototipe | Lolos |
| K3 | Hapus akun tanpa kata sandi, tanpa centang, atau dengan sandi salah | Pesan sesuai kesalahannya, dialog tetap terbuka, dan akun tidak terhapus | Prototipe | Lolos |
| K4 | Hapus akun dengan sandi benar (`rahasia`) dan centang | Tombol menjadi "Menghapus…", lalu kembali ke beranda dalam keadaan keluar | Prototipe (UI), Backend (data) | Lolos (UI) |
| K5 | Hapus akun saat masih ada pesanan berjalan | Ditolak atau diberi peringatan, sesuai kebijakan | Backend, perlu keputusan | – |

## 10. Tampilan dan Aksesibilitas

| # | Skenario | Hasil yang diharapkan | Status | Hasil |
| --- | --- | --- | --- | --- |
| U1 | Desktop | Menu samping di kiri dan isi di kanan | Prototipe | Lolos |
| U2 | Ponsel 390 px, semua menu | Menu menjadi tab yang bisa digeser dengan tab aktif terlihat. Tidak ada isi yang melebar ke samping | Prototipe | Lolos |
| U3 | Pagination | Tampilan sama di Daftar Belanja, Favorit, Toffin Points, dan Daftar Alamat. Di ponsel hanya panah dan nomor | Prototipe | Lolos |
| U4 | Navigasi papan ketik | Semua tombol bisa dicapai dengan Tab, fokus terlihat, dan kembali ke pemicu setelah dialog ditutup | Prototipe | – |
| U5 | Nama produk atau alamat sangat panjang | Teks turun baris tanpa menutupi harga atau tombol | Prototipe | – |
| U6 | Safari di iPhone dan Chrome di Android | Sama dengan U2 dan U3 di perangkat asli | Prototipe | – |

## Temuan

Ketujuh temuan sudah diperbaiki dan diuji ulang pada 16 Desember 2026 di Chrome, layar 1300 px.

| # | Temuan | Cara mengulang | Perbaikan |
| --- | --- | --- | --- |
| T1 | Jumlah pesanan berjalan salah. Kartu Ringkasan menulis "3 pesanan" dan menu samping menulis 3, padahal yang tampil 4 (1 belum dibayar, 1 diproses, 2 dikirim) | Klik kartu "Pesanan berjalan" | Angka dihitung dari daftar pesanan |
| T2 | "Keluar" di menu samping langsung ke halaman masuk tanpa konfirmasi, berbeda dengan tombol Keluar lainnya | Klik "Keluar" di menu samping | Memakai dialog konfirmasi yang sama |
| T3 | Tanda `&` di alamat tampil sebagai `&amp;`, dan bertambah panjang setiap kali alamat disimpan ulang | Tambah alamat dengan label `Kopi & Teh`, lalu ubah dan simpan lagi | Teks asli yang disimpan, karakter khusus diubah hanya saat ditampilkan. Berlaku juga di checkout dan beranda |
| T4 | Nomor handphone menerima teks apa pun, termasuk `abc`, di Profil dan Daftar Alamat | Isi nomor dengan `abc`, lalu simpan | Nomor diperiksa sesuai aturan di tabel data contoh. Berlaku juga untuk form alamat di checkout dan beranda |
| T5 | Nama yang diganti tidak ikut berubah di kartu profil dan di atas form | Ganti nama, lalu simpan | Nama berubah di semua tempat setelah tersimpan, termasuk sapaan di Ringkasan dan inisial |
| T6 | NPWP yang ditolak karena nama bisa dikirim ulang tanpa perubahan, sehingga akan ditolak lagi | Buka `?verif=rejected#profil`, klik "Perbaiki & kirim ulang" di NPWP, lalu kirim | Pengiriman terkunci sampai kolom yang bermasalah diubah |
| T7 | Saldo contoh tidak sama: 10.000.000 di akun, 100.000 di checkout | Bandingkan menu Toffin Points dengan checkout | Saldo contoh menjadi 250.000 di semua halaman |

## Keputusan yang Masih Terbuka

1. ~~Tombol status "Berjalan" di Daftar Belanja.~~ Tidak berlaku lagi, kartu "Pesanan berjalan" sudah diganti kartu Kupon (17 Des 2026).
2. Apakah pesanan kedaluwarsa perlu tombol "Lihat detail". Saat ini hanya ada "Beli lagi".
3. Perlakuan favorit yang stoknya habis atau tidak dijual lagi.
4. Apakah akun boleh dihapus saat masih ada pesanan berjalan atau point tersisa.
5. Apakah nomor Virtual Account tetap untuk tiap pelanggan atau berbeda untuk tiap pesanan. Halaman Metode Pembayaran hanya masuk akal kalau nomornya tetap.
6. Nama KTP dengan tanda petik atau titik, misalnya `Ma'ruf` atau `M. Rizki`, saat ini ditolak. Apakah perlu dikecualikan.
7. Syarat & Ketentuan Toffin Points hanya menyebut pembelian di Toffin App. Apakah pembelian di web juga mendapat point.
