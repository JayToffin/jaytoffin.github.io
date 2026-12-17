/* =====================================================================
   Toffin v2 · tf-invoice.js — invoice A4 (invoice.html?so=…)
   Data & nama baris sama dengan Detail Belanja (tf-order.js) dan checkout.
   Harga satuan = harga sebelum diskon; potongannya di kolom Diskon, sehingga
   jumlah kolom Total = Total harga − Diskon produk di ringkasan.
   Nomor invoice contoh diturunkan dari nomor pesanan; produksi: account.invoice.
   ===================================================================== */
(function () {
	'use strict';
	var root = document.querySelector('[data-inv]'), DATA = window.tfOrderData;
	if (!root || !DATA) return;
	function esc(s) { return String(s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
	function num(n) { return String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, '.'); }
	function rp(n) { return 'Rp ' + num(n); }

	/* pilih pesanan: aturan sama dengan tf-order.js (nomor tak dikenal → contoh "Diproses") */
	var so = new URLSearchParams(location.search).get('so');
	var o = DATA.orders.filter(function (x) { return x.no === so; })[0];
	if (!o) { o = JSON.parse(JSON.stringify(DATA.orders[1])); if (so) o.no = so; }
	var st = o.st;
	try { if ((JSON.parse(sessionStorage.getItem('tfOrderLocal') || '{}')[o.no] || {}).cancelled) st = 'cancelled'; } catch (err) {}
	var A = DATA.addr[o.addr], T = o.tax ? DATA.tax : null, f = o.fees, sum = o.sum;
	var paid = ['process', 'ship', 'done'].indexOf(st) > -1;
	var stat = paid ? ['ok', 'Lunas'] : st === 'unpaid' ? ['warn', 'Belum Dibayar'] : st === 'expired' ? ['mute', 'Kedaluwarsa'] : ['mute', 'Dibatalkan'];
	var no = o.no.replace(/^SO/, 'INV');
	document.title = 'Invoice ' + no.replace(/\//g, '-') + ' - Toffin';   /* jadi nama berkas PDF */

	function meta(l, v) { return '<div><dt>' + l + '</dt><dd>' + v + '</dd></div>'; }
	function party(h, name, lines) { return '<section><h2>' + h + '</h2><strong>' + esc(name) + '</strong>' + lines.filter(Boolean).map(function (x) { return '<p>' + esc(x) + '</p>'; }).join('') + '</section>'; }
	function sub(h, list) { return '<div class="inv-sub"><b>' + h + '</b><ul>' + list.map(function (x) { return '<li>' + x + '</li>'; }).join('') + '</ul></div>'; }
	function row(l, v, cls) { return '<div class="' + (cls || '') + '"><dt>' + l + '</dt><dd>' + v + '</dd></div>'; }

	var items = o.items.map(function (it, i) {
		var gross = it.old || it.price, disc = (gross - it.price) * it.qty;
		return '<tr><td class="c-no">' + (i + 1) + '</td>' +
			'<td class="c-item"><strong>' + esc(it.name) + '</strong>' + (it.var ? '<small>' + esc(it.var) + '</small>' : '') + (it.fs ? '<small>Harga Flash Sale</small>' : '') +
				(it.bundle ? sub('Isi Paket', it.bundle.map(function (b) { return '1 × ' + esc(b[0]) + (b[2] ? ' · ' + esc(b[2]) : ''); })) : '') +
				(it.gift ? sub('Bonus Produk', it.gift.map(function (g) { return '1 × ' + esc(g[0]); })) : '') + '</td>' +
			'<td class="c-qty" data-l="Jumlah">' + it.qty + '</td>' +
			'<td class="c-num" data-l="Harga satuan">' + rp(gross) + '</td>' +
			'<td class="c-num' + (disc ? '' : ' is-nil') + '" data-l="Diskon">' + (disc ? '−' + rp(disc) : '–') + '</td>' +
			'<td class="c-num c-tot" data-l="Total">' + rp(it.price * it.qty) + '</td></tr>';
	}).join('');

	root.innerHTML =
		'<header class="inv-head"><div class="inv-co"><img src="images/toffin-logo.png" alt="Toffin"><strong>PT Toffin Indonesia</strong>' +
			'<p>Jl. Pluit Permai No. 4, RT.1/RW.7, Pluit, Penjaringan, Jakarta Utara, DKI Jakarta 14450</p><p>(021) 6669 5381 · info@toffin.com</p></div>' +
			'<div class="inv-id"><h1>Invoice</h1><p>' + esc(no) + '</p><span class="inv-st inv-st--' + stat[0] + '">' + stat[1] + '</span></div></header>' +
		'<dl class="inv-meta">' +
			meta('Tanggal pesan', esc(o.created.split(',')[0])) +
			meta('No. pesanan', esc(o.no)) +
			meta('Metode pembayaran', esc(o.pay.method)) +
			(paid ? meta('Tanggal dibayar', esc(o.pay.paid) + ' WIB') : meta('Batas bayar', esc(o.deadline_t || '–'))) + '</dl>' +
		'<div class="inv-party">' +
			(T ? party('Ditagihkan Kepada', T.name, [T.addr, 'NPWP ' + T.npwp.replace(/(\d{4})(?=\d)/g, '$1 ')]) : party('Ditagihkan Kepada', A.name, [A.line + ', ' + A.city, A.phone])) +
			party('Dikirim Kepada', A.name, [A.line + ', ' + A.city, A.phone]) +
			party('Dikirim Oleh', o.dist, [o.courier.name + ' · ' + o.courier.type, o.resi ? (o.live ? 'No. booking ' : 'No. resi ') + o.resi : '']) + '</div>' +
		'<table class="inv-tbl"><thead><tr><th class="c-no">No.</th><th class="c-item">Produk</th><th class="c-qty">Jumlah</th><th class="c-num">Harga Satuan</th><th class="c-num">Diskon</th><th class="c-num">Total</th></tr></thead><tbody>' + items + '</tbody></table>' +
		'<div class="inv-foot"><div class="inv-note"><h2>Catatan</h2><ul>' +
			'<li>Harga sudah termasuk PPN.</li>' +
			(T && st !== 'expired' && st !== 'cancelled' ? '<li>' + (st === 'done' ? 'Faktur Pajak sudah dikirim ke email.' : 'Faktur Pajak dikirim terpisah ke email setelah pesanan selesai.') + '</li>' : '') +
			'<li>Klaim barang rusak, kurang, atau tidak sesuai diterima maksimal 1x24 jam setelah barang diterima, dengan video unboxing.</li></ul></div>' +
			'<dl class="inv-sum">' +
				row('Total harga (' + sum.count + ' barang)', rp(sum.gross)) +
				(sum.disc ? row('Diskon produk', '−' + rp(sum.disc), 'is-disc') : '') +
				row('Ongkos kirim', f.ship ? rp(f.ship) : 'Gratis') +
				(f.ins ? row('Asuransi pengiriman', rp(f.ins)) : '') +
				(f.pack ? row('Biaya packing', rp(f.pack)) : '') +
				(f.admin ? row('Biaya admin', rp(f.admin)) : '') +
				(f.voucher ? row('Kupon ' + esc(f.voucher.code), '−' + rp(f.voucher.amt), 'is-disc') : '') +
				(f.points ? row('Toffin Points', '−' + rp(f.points), 'is-disc') : '') +
				row(paid ? 'Total dibayar' : 'Total tagihan', rp(sum.total), 'is-total') + '</dl></div>' +
		'<footer class="inv-end">Invoice ini dibuat otomatis oleh sistem Toffin. Pertanyaan soal pesanan: WhatsApp +62 811-9983-378.</footer>';

	document.querySelector('[data-inv-back]').href = 'detail-pembelian.html?so=' + encodeURIComponent(o.no);
	document.querySelector('[data-inv-print]').addEventListener('click', function () { window.print(); });
})();
