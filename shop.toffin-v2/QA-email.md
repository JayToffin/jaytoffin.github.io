# QA Template Email · shop.toffin-v2

Daftar periksa untuk 29 template email di folder `email/`. Semua berkas dibuat dari `tools/build-emails.py` dengan desain yang sama (minimal profesional), jadi perbaikan dilakukan di generator, bukan di HTML hasilnya.

- **16 email awal**: sudah ada sebelum 18 Des 2026. Isinya tidak berubah, hanya desainnya.
- **13 email baru**: ditambahkan 18 Des 2026. Nama berkasnya berawalan `email-new-` sebagai penanda sementara.

## Cara Memeriksa

1. Klik nama berkas di tabel; tautannya langsung membuka pratinjau di GitHub Pages (`https://jaytoffin.github.io/shop.toffin-v2/email/`). Tautan hanya menampilkan versi yang sudah di-push.
2. Periksa di jendela lebar (desktop) dan di HP. Tata letak ponsel aktif di bawah 620 px.
3. Centang kotaknya kalau sudah sesuai. Kalau ada yang perlu diubah, tulis di kolom Catatan.

## Yang Diperiksa di Setiap Email

- [ ] Judul, status di kanan logo, dan kalimat pengantar sudah tepat
- [ ] Isi dan angka contoh masuk akal (nomor pesanan, tanggal, nominal)
- [ ] Tombol utama mengarah ke halaman yang benar
- [ ] Rapi di desktop: label dan nilai berdampingan, tidak ada teks terpotong
- [ ] Rapi di HP: tidak ada yang melebar atau bertumpuk aneh
- [ ] Ejaan dan istilah seragam ("Toffin Point", "Kupon", "Varian Warna")

## Email Awal (16)

### Pesanan

| Cek | Berkas | Isi | Catatan |
| --- | --- | --- | --- |
| [ ] | [`email-order-confirmed.html`](https://jaytoffin.github.io/shop.toffin-v2/email/email-order-confirmed.html) | Pesanan dibuat, menunggu pembayaran | |
| [ ] | [`email-payment-confirmed.html`](https://jaytoffin.github.io/shop.toffin-v2/email/email-payment-confirmed.html) | Pembayaran diterima | |
| [ ] | [`email-delivered.html`](https://jaytoffin.github.io/shop.toffin-v2/email/email-delivered.html) | Pesanan sampai | |
| [ ] | [`email-credit-limit.html`](https://jaytoffin.github.io/shop.toffin-v2/email/email-credit-limit.html) | Tagihan Credit Limit jatuh tempo | |

### Akun

| Cek | Berkas | Isi | Catatan |
| --- | --- | --- | --- |
| [ ] | [`email-verify-account.html`](https://jaytoffin.github.io/shop.toffin-v2/email/email-verify-account.html) | Kode verifikasi (OTP) | |
| [ ] | [`email-forgot-password.html`](https://jaytoffin.github.io/shop.toffin-v2/email/email-forgot-password.html) | Atur ulang kata sandi | |
| [ ] | [`email-verify-accepted.html`](https://jaytoffin.github.io/shop.toffin-v2/email/email-verify-accepted.html) | Verifikasi KTP/NPWP diterima | |
| [ ] | [`email-verify-decline.html`](https://jaytoffin.github.io/shop.toffin-v2/email/email-verify-decline.html) | Verifikasi KTP/NPWP ditolak | |
| [ ] | [`email-verify-admin.html`](https://jaytoffin.github.io/shop.toffin-v2/email/email-verify-admin.html) | Notifikasi admin: data menunggu verifikasi (internal) | |

### Toffin App

| Cek | Berkas | Isi | Catatan |
| --- | --- | --- | --- |
| [ ] | [`email-order-confirmed-servis-credit.html`](https://jaytoffin.github.io/shop.toffin-v2/email/email-order-confirmed-servis-credit.html) | Servis Credit, menunggu pembayaran | |
| [ ] | [`email-payment-service-credit.html`](https://jaytoffin.github.io/shop.toffin-v2/email/email-payment-service-credit.html) | Servis Credit aktif | |
| [ ] | [`email-payment-aftersales.html`](https://jaytoffin.github.io/shop.toffin-v2/email/email-payment-aftersales.html) | Servis mesin terkonfirmasi | |
| [ ] | [`email-payment-training.html`](https://jaytoffin.github.io/shop.toffin-v2/email/email-payment-training.html) | Jadwal training terkonfirmasi | |
| [ ] | [`email-salesperson.html`](https://jaytoffin.github.io/shop.toffin-v2/email/email-salesperson.html) | Ganti Sales Representative belum disetujui | |
| [ ] | [`email-salesperson-approved.html`](https://jaytoffin.github.io/shop.toffin-v2/email/email-salesperson-approved.html) | Ganti Sales Representative disetujui | |
| [ ] | [`email-invitation-app.html`](https://jaytoffin.github.io/shop.toffin-v2/email/email-invitation-app.html) | Undangan Toffin App | |


## Email Baru (13)

### Pesanan

| Cek | Berkas | Isi | Dipicu oleh | Catatan |
| --- | --- | --- | --- | --- |
| [ ] | [`email-new-order-shipped.html`](https://jaytoffin.github.io/shop.toffin-v2/email/email-new-order-shipped.html) | Pesanan dikirim, nomor resi | Status Dikirim | |
| [ ] | [`email-new-payment-reminder.html`](https://jaytoffin.github.io/shop.toffin-v2/email/email-new-payment-reminder.html) | Pengingat bayar | Pesanan belum dibayar | |
| [ ] | [`email-new-payment-expired.html`](https://jaytoffin.github.io/shop.toffin-v2/email/email-new-payment-expired.html) | Pembayaran kedaluwarsa, batal otomatis | Status Kedaluwarsa | |
| [ ] | [`email-new-order-cancelled.html`](https://jaytoffin.github.io/shop.toffin-v2/email/email-new-order-cancelled.html) | Dibatalkan pelanggan | Tombol Batalkan pesanan | |
| [ ] | [`email-new-tax-invoice.html`](https://jaytoffin.github.io/shop.toffin-v2/email/email-new-tax-invoice.html) | Faktur pajak terbit (PDF terlampir) | Penerbitan Faktur Pajak di checkout | |

### Klaim

| Cek | Berkas | Isi | Dipicu oleh | Catatan |
| --- | --- | --- | --- | --- |
| [ ] | [`email-new-claim-received.html`](https://jaytoffin.github.io/shop.toffin-v2/email/email-new-claim-received.html) | Klaim diterima, sedang diverifikasi | Ajukan klaim | |
| [ ] | [`email-new-claim-approved.html`](https://jaytoffin.github.io/shop.toffin-v2/email/email-new-claim-approved.html) | Klaim disetujui | Hasil klaim | |
| [ ] | [`email-new-claim-declined.html`](https://jaytoffin.github.io/shop.toffin-v2/email/email-new-claim-declined.html) | Klaim belum disetujui | Hasil klaim | |

### Flash Sale

| Cek | Berkas | Isi | Dipicu oleh | Catatan |
| --- | --- | --- | --- | --- |
| [ ] | [`email-new-flashsale-reminder.html`](https://jaytoffin.github.io/shop.toffin-v2/email/email-new-flashsale-reminder.html) | Pengingat sebelum sesi dimulai | Tombol Ingatkan saya | |

### Akun

| Cek | Berkas | Isi | Dipicu oleh | Catatan |
| --- | --- | --- | --- | --- |
| [ ] | [`email-new-welcome.html`](https://jaytoffin.github.io/shop.toffin-v2/email/email-new-welcome.html) | Selamat datang, akun aktif | Selesai OTP pendaftaran | |
| [ ] | [`email-new-password-changed.html`](https://jaytoffin.github.io/shop.toffin-v2/email/email-new-password-changed.html) | Kata sandi berhasil diubah | Ubah Kata Sandi, lupa kata sandi | |
| [ ] | [`email-new-account-deleted.html`](https://jaytoffin.github.io/shop.toffin-v2/email/email-new-account-deleted.html) | Akun sudah dihapus | Hapus Akun | |
| [ ] | [`email-new-verify-submitted.html`](https://jaytoffin.github.io/shop.toffin-v2/email/email-new-verify-submitted.html) | Data KTP/NPWP diterima, menunggu verifikasi | Kirim Verifikasi ID | |

## Keputusan yang Masih Terbuka

Keterangan berikut ditulis sebagai contoh karena aturannya belum ada di situs. Centang setelah diputuskan.

- [ ] Lama verifikasi ID: sekarang tertulis "maksimal 1x24 jam (hari kerja)"
- [ ] Waktu pengingat bayar: sekarang 2 jam sebelum batas waktu
- [ ] Penyelesaian klaim yang disetujui: sekarang "tukar barang baru", barang lama dijemput kurir, biaya ditanggung Toffin
- [ ] Batas koreksi faktur pajak: sekarang "sebelum akhir bulan transaksi"
- [ ] Format nomor faktur pajak dan NPWP di contoh
- [ ] Waktu pengingat flash sale: email dan pop up menulis 10 menit, halaman Flash Sale masih menulis 15 menit dan "notifikasi aplikasi"
- [ ] Pengelompokan email Toffin App di atas sudah benar

## Belum Dikerjakan

- [ ] Email pesanan untuk beberapa distributor dalam satu pembayaran
- [ ] Baris bonus produk, isi paket, kupon, dan Toffin Point di daftar barang email
- [ ] Uji di aplikasi email sungguhan (Gmail, Outlook, Apple Mail); sejauh ini hanya lewat tangkapan layar Chrome
- [ ] Lepas awalan `email-new-` setelah semua email baru selesai diperiksa
- [ ] Tautan "Buat kata sandi baru" di `email-forgot-password.html` mengarah ke `reset-password.html` yang tidak ada di prototipe (di produksi diganti alamat Odoo)
