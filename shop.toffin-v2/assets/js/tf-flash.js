/* =====================================================================
   Toffin v2 · tf-flash.js — halaman Flash Sale (flashsale.html).
   Fitur produksi shop.toffin.id/current-flash-sale: hitung mundur, filter
   kategori (cid), urutkan harga (order=price|price_desc), rentang harga,
   pencarian, tombol Filters, halaman berikutnya (?page=, pagination tf-pager.js).
   Panel filter = daftar produk (tf-plp.js), markup dan perilakunya sama; ubah satu, ubah keduanya. Tambahan:
   tab sesi "Akan datang" dengan tombol "Ingatkan saya".
   Vanilla JS. Katalog di bawah hanya contoh statis (dibuat skrip rakit).
   ===================================================================== */
(function () {
	'use strict';

	/* info kedaluwarsa di kartu flash sale yang sedang berlangsung (tidak di kartu akan datang, Rendi 2026-11-09), sama dengan .pd-perks__exp di detail produk (Rendi 2026-11-06).
	   Templat: sengaja tampil di semua kartu contoh. Produksi (Odoo): tampilkan HANYA untuk kategori Ingredients,
	   teks dari masa kedaluwarsa produk */
	var EXP = '<p class="fs-exp"><svg class="tf-i" aria-hidden="true"><use href="#i-clock"/></svg> Kedaluwarsa 3–6 bulan</p>';
	var LIMIT = '<span class="fs-limit">Max 2 per akun</span>';   /* batas beli flash sale per akun: di foto, kiri bawah */
	var pad = function (n) { return String(Math.max(0, n)).padStart(2, '0'); };
	function rupiah(n) { return 'Rp ' + String(n).replace(/\B(?=(\d{3})+(?!\d))/g, '.'); }
	function esc(s) { return String(s).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;'); }

	/* ---------- hitung mundur: satu interval untuk semua .fs-countdown[data-end|data-start] ---------- */
	/* Contoh: tanggal di markup statis, jadi begitu lewat halaman tampil "berakhir" (00:00:00) selamanya.
	   Bila waktunya sudah lewat: sesi berjalan dianggap berakhir hari ini 23.59.59, sesi berikutnya mulai lusa 10.00
	   (sama dengan tf-app.js di beranda). Produksi: jadwal sesi dari Odoo, fungsi ini cukup mengembalikan nilai atribut. */
	function demoTime(el) {
		var isEnd = el.hasAttribute('data-end'), t = new Date(el.getAttribute('data-end') || el.getAttribute('data-start')).getTime(), n = new Date();
		if (isNaN(t) || t > Date.now()) return t;
		return isEnd ? new Date(n.getFullYear(), n.getMonth(), n.getDate(), 23, 59, 59).getTime() : new Date(n.getFullYear(), n.getMonth(), n.getDate() + 2, 10, 0, 0).getTime();
	}
	var cds = [].slice.call(document.querySelectorAll('.fs-countdown[data-end], .fs-countdown[data-start]')).map(function (el) {
		return { el: el, at: demoTime(el), isEnd: el.hasAttribute('data-end'),
			d: el.querySelector('[data-fs-d]'), h: el.querySelector('[data-fs-h]'), m: el.querySelector('[data-fs-m]'), s: el.querySelector('[data-fs-s]'),
			panel: (function (b) { return b ? document.getElementById(b.getAttribute('data-fs-banner')) : el.closest('[data-fs-panel]'); }(el.closest('[data-fs-banner]'))), ended: false };   /* banner di luar panel: cari panel lewat data-fs-banner */
	}).filter(function (c) { return !isNaN(c.at); });
	function tick() {
		var now = Date.now();
		cds.forEach(function (c) {
			var left = Math.max(0, Math.floor((c.at - now) / 1000)), d = Math.floor(left / 86400);
			if (c.d) { c.d.textContent = pad(d); c.d.parentElement.style.display = d > 0 ? '' : 'none'; }
			if (c.h) c.h.textContent = pad(Math.floor(left % 86400 / 3600));
			if (c.m) c.m.textContent = pad(Math.floor(left % 3600 / 60));
			if (c.s) c.s.textContent = pad(left % 60);
			if (left === 0 && !c.ended) { c.ended = true; c.el.classList.add('fs-countdown--ended'); if (c.panel && c.isEnd) c.panel.classList.add('is-ended'); }
		});
	}
	if (cds.length) { tick(); setInterval(tick, 1000); }

	/* ---------- tab sesi: berlangsung / akan datang ---------- */
	var tabs = [].slice.call(document.querySelectorAll('[data-fs-tab]'));
	function showTab(id, push) {
		tabs.forEach(function (t) {
			var on = t.getAttribute('data-fs-tab') === id;
			t.classList.toggle('is-on', on); t.setAttribute('aria-selected', on);
			var p = document.getElementById(t.getAttribute('data-fs-tab')); if (p) p.hidden = !on;
		});
		document.querySelectorAll('[data-fs-banner]').forEach(function (b) { b.hidden = b.getAttribute('data-fs-banner') !== id; });   /* banner ikut tab */
		if (push && history.replaceState) history.replaceState(null, '', id === 'fs-next' ? '#akan-datang' : location.pathname + location.search);
		if (id === 'fs-next' && nextPager) nextPager.start();   /* kartu dirender saat tab pertama kali dibuka */
	}
	tabs.forEach(function (t) { t.addEventListener('click', function () { showTab(t.getAttribute('data-fs-tab'), true); }); });

	/* ---------- ingatkan saya: delegasi karena kartu dirender JS (contoh: hanya keadaan tombol; produksi = simpan pengingat) ---------- */
	function setRemind(b, on) {
		b.classList.toggle('is-on', on); b.setAttribute('aria-pressed', on);
		b.querySelector('use').setAttribute('href', on ? '#i-bell-ringing' : '#i-bell');
		b.querySelector('span').textContent = on ? 'Pengingat aktif' : 'Ingatkan saya';
	}
	document.addEventListener('click', function (e) {
		var b = e.target.closest('[data-fs-remind]'); if (!b) return;
		var card = b.closest('.tf-product, article'), tEl = card && card.querySelector('.fs-product-title'), name = tEl ? tEl.textContent.trim() : 'produk ini';
		var sess = document.querySelector('[data-fs-tab="fs-next"]'), when = sess ? sess.textContent.replace(/\s+/g, ' ').trim() : 'sesi berikutnya';
		if (b.classList.contains('is-on')) {   /* matikan: tanpa dialog, bisa dibatalkan lewat toast */
			setRemind(b, false);
			window.tfUI.toast('Pengingat <b>' + window.tfUI.esc(name) + '</b> dimatikan', { kind: 'info', undo: function () { setRemind(b, true); } });
			return;
		}
		/* aktifkan: di web kanal pengingat = EMAIL saja (Rendi 2 Des; notifikasi app hanya dari aplikasi).
		   Produksi: simpan ke server (partner + produk + sesi), kirim email 10 menit sebelum sesi. */
		window.tfUI.confirm({
			title: 'Ingatkan Saya lewat Email', icon: 'i-mail', ok: 'Aktifkan pengingat',
			text: '<b>' + window.tfUI.esc(name) + '</b><br>Kami kirim email pengingat 10 menit sebelum sesi flash sale dimulai.',
			html: '<label class="tf-ufld"><span>Email</span><input type="email" value="rendi@toffin.com" readonly></label>',
			onOk: function () {
				setRemind(b, true);
				window.tfUI.toast('Pengingat aktif — kami email 10 menit sebelum sesi.', { undo: function () { setRemind(b, false); } });
			}
		});
	});

	/* ---------- satu halaman grid: skeleton → kartu; dipakai kedua tab. Render lama batal bila halaman/filter berganti saat memuat ---------- */
	function painter(g, card) {
		var job = 0;
		return {
			stop: function () { job++; },
			draw: function (rows, wait) {
				var me = ++job;
				g.innerHTML = window.tfCard.skeleton(rows.length, 'data-fs-skel');   /* template bersama tf-card.js */
				setTimeout(function () {   /* jeda kecil meniru permintaan ke server supaya skeleton terlihat */
					if (me !== job) return;
					g.innerHTML = rows.map(card).join('');
					if (window.tfSliders) window.tfSliders.init(g);
				}, wait);
			}
		};
	}
	/* klik nomor: go(n) merender ulang, lalu fokus keyboard dikembalikan dan layar kembali ke judul daftar */
	function onPage(nav, cur, go) {
		nav.addEventListener('click', function (e) {
			var b = e.target.closest('[data-pg]');
			if (!b || b.disabled || e.metaKey || e.ctrlKey || e.shiftKey || e.button) return;   /* buka di tab baru: biarkan tautannya bekerja */
			e.preventDefault();
			var to = +b.getAttribute('data-pg'); if (to === cur()) return;
			go(to);
			nav.querySelector('.is-on').focus({ preventScroll: true });
			nav.parentElement.querySelector('.tf-plp__toolbar').scrollIntoView({ behavior: 'smooth', block: 'start' });
		});
	}

	/* ---------- tab akan datang: semua produk tanpa filter, 24 per halaman (habis dibagi 6, 4, 3, dan 2 kolom), dirender saat tab dibuka ---------- */
	var NEXT = [{"name": "Victoria Arduino Black Eagle Maverick 2 Group", "old": 398000000, "imgs": ["images/product-1.jpg", "images/product-6.jpg", "images/product-1.3.png"]}, {"name": "Nuova Simonelli Musica Lux", "old": 38000000, "imgs": ["images/product-3.jpg", "images/product-8.jpg", "images/product-1.5.jpg"]}, {"name": "Eureka Zeus 65 mm", "old": 38500000, "imgs": ["images/product-5.jpg", "images/product-1.2.jpg", "images/product-1.jpg"]}, {"name": "Toffin Espresso Blend 1 kg", "old": 245000, "imgs": ["images/product-7.jpg", "images/product-1.4.jpg", "images/product-3.jpg"]}, {"name": "Furnotel Combi Oven 10 Tray", "old": 89000000, "imgs": ["images/product-1.1.jpg", "images/product1.png", "images/product-5.jpg"]}, {"name": "Toffin Sauce White Chocolate 1.89 L", "old": 255000, "imgs": ["images/product-1.3.png", "images/product-2.jpg", "images/product-7.jpg"]}, {"name": "Victoria Arduino Mythos MY75", "old": 62000000, "imgs": ["images/product-1.5.jpg", "images/product-4.jpg", "images/product-1.1.jpg"]}, {"name": "Nuova Simonelli Appia Life XT 2 Group", "old": 185000000, "imgs": ["images/product-1.jpg", "images/product-6.jpg", "images/product-1.3.png"]}, {"name": "Eureka Mignon Libra", "old": 14900000, "imgs": ["images/product-3.jpg", "images/product-8.jpg", "images/product-1.5.jpg"]}, {"name": "TFN Milk Pitcher 600 ml Stainless", "old": 350000, "imgs": ["images/product-5.jpg", "images/product-1.2.jpg", "images/product-1.jpg"]}, {"name": "TFN Knock Box Large", "old": 425000, "imgs": ["images/product-7.jpg", "images/product-1.4.jpg", "images/product-3.jpg"]}, {"name": "Toffin Syrup Hazelnut 750 ml", "old": 135000, "imgs": ["images/product-1.1.jpg", "images/product1.png", "images/product-5.jpg"]}, {"name": "Toffin Syrup Salted Caramel 750 ml", "old": 135000, "imgs": ["images/product-1.3.png", "images/product-2.jpg", "images/product-7.jpg"]}, {"name": "Toffin Frappe Base Powder 1 kg", "old": 210000, "imgs": ["images/product-1.5.jpg", "images/product-4.jpg", "images/product-1.1.jpg"]}, {"name": "TFN Thai Tea Powder 1 kg", "old": 185000, "imgs": ["images/product-1.jpg", "images/product-6.jpg", "images/product-1.3.png"]}, {"name": "Bravo Water Softener 12 L", "old": 4600000, "imgs": ["images/product-3.jpg", "images/product-8.jpg", "images/product-1.5.jpg"]}, {"name": "Bravo Filter Cartridge C1100", "old": 1850000, "imgs": ["images/product-5.jpg", "images/product-1.2.jpg", "images/product-1.jpg"]}, {"name": "Hario V60 Drip Set", "old": 520000, "imgs": ["images/product-7.jpg", "images/product-1.4.jpg", "images/product-3.jpg"]}, {"name": "TFN Cold Brew Tower 5 L", "old": 3200000, "imgs": ["images/product-1.1.jpg", "images/product1.png", "images/product-5.jpg"]}, {"name": "TFN Digital Scale Timer 2 kg", "old": 650000, "imgs": ["images/product-1.3.png", "images/product-2.jpg", "images/product-7.jpg"]}, {"name": "Bravo Trittico Mini", "old": 185000000, "imgs": ["images/product-1.5.jpg", "images/product-4.jpg", "images/product-1.1.jpg"]}, {"name": "TFN Soft Serve Machine Twin", "old": 72000000, "imgs": ["images/product-1.jpg", "images/product-6.jpg", "images/product-1.3.png"]}, {"name": "TFN Gelato Base Chocolate 2 kg", "old": 395000, "imgs": ["images/product-3.jpg", "images/product-8.jpg", "images/product-1.5.jpg"]}, {"name": "Furnotel Under Counter Chiller 1.5 m", "old": 21000000, "imgs": ["images/product-5.jpg", "images/product-1.2.jpg", "images/product-1.jpg"]}, {"name": "Osion Ice Maker Half Cube 60 kg", "old": 24500000, "imgs": ["images/product-7.jpg", "images/product-1.4.jpg", "images/product-3.jpg"]}, {"name": "Furnotel Induction Wok 5 kW", "old": 16500000, "imgs": ["images/product-1.1.jpg", "images/product1.png", "images/product-5.jpg"]}, {"name": "Rubbermaid Food Box 26 L", "old": 640000, "imgs": ["images/product-1.3.png", "images/product-2.jpg", "images/product-7.jpg"]}, {"name": "Rubbermaid Mop Bucket Wringer 33 L", "old": 2100000, "imgs": ["images/product-1.5.jpg", "images/product-4.jpg", "images/product-1.1.jpg"]}, {"name": "Nuova Simonelli Oscar Mood Red", "old": 27500000, "imgs": ["images/product-1.jpg", "images/product-6.jpg", "images/product-1.3.png"]}, {"name": "Victoria Arduino Eagle Tempo 2 Group", "old": 210000000, "imgs": ["images/product-3.jpg", "images/product-8.jpg", "images/product-1.5.jpg"]}];   /* @@NEXT-END@@ */
	/* tidak ada sesi berikutnya → baris tab tidak tampil dan #akan-datang diabaikan; ada → kedua tab tampil.
	   Produksi: NEXT dari server (sesi terjadwal paling dekat). Pratinjau keadaan kosong: flashsale.html?upcoming=0 */
	if (new URLSearchParams(location.search).get('upcoming') === '0') NEXT = [];
	var HAS_NEXT = NEXT.length > 0, tabsEl = document.querySelector('[data-fs-tabs]');
	if (tabsEl) tabsEl.hidden = !HAS_NEXT;
	var nextGrid = document.querySelector('[data-fs-next-grid]'), nextPager = null;
	if (nextGrid && HAS_NEXT) {
		var nPer = +nextGrid.getAttribute('data-per') || 24, nPage = 0, nPgn = document.querySelector('[data-fs-next-pgn]');
		/* kartu "Segera": template bersama window.tfCard (tf-card.js) */
		var nPaint = painter(nextGrid, function (p) { return window.tfCard(p, { href: 'detail-produk-flashsale.html', soon: true }); });
		var nKept = {};   /* kartu halaman yang sudah dibuka disimpan: "Pengingat aktif" & favorit tidak hilang saat pindah halaman */
		var nGo = function (n) {
			if (nPage && !nextGrid.querySelector('[data-fs-skel]')) nKept[nPage] = [].slice.call(nextGrid.children);
			nPage = n;
			if (nKept[n]) { nPaint.stop(); nextGrid.textContent = ''; nKept[n].forEach(function (c) { nextGrid.appendChild(c); }); }
			else nPaint.draw(NEXT.slice((n - 1) * nPer, n * nPer), 300);
			window.tfPager(nPgn, { total: NEXT.length, per: nPer, page: n, unit: 'produk' });
		};
		onPage(nPgn, function () { return nPage; }, nGo);
		nextPager = { start: function () { if (!nPage) nGo(1); } };
		nextGrid.addEventListener('click', function (e) { var a = e.target.closest('.tf-product__fav a'); if (a) { e.preventDefault(); a.classList.toggle('selected'); } });
	}

	/* =====================================================================
	   Daftar produk sesi berlangsung
	   ===================================================================== */
	var grid = document.querySelector('[data-fs-grid]');
	if (!grid) return;
	var DATA = [{"id": 0, "name": "Furnotel 1.2m 3-Layer Japanese Style Refrigerated Deli Case RCD-CL120", "brand": "Furnotel", "cat": "Cold Kitchen Equipment", "sub": "Pastry Showcase", "old": 50900000, "price": 24670000, "left": 2, "total": 5, "imgs": ["images/product-1.jpg", "images/product-6.jpg", "images/product-1.3.png"], "off": 52}, {"id": 1, "name": "Rubbermaid Storage Cont Round 6qt/5.6l Clr / FG572324CLR", "brand": "Rubbermaid", "cat": "Other Equipment", "sub": "Food Service", "old": 156750, "price": 130000, "left": 18, "total": 40, "imgs": ["images/product-3.jpg", "images/product-8.jpg", "images/product-1.5.jpg"], "off": 17}, {"id": 2, "name": "Osion / HB-40U / Ice Maker Full Cube P/S 40kg/25kg Up-Down", "brand": "Osion", "cat": "Cold Kitchen Equipment", "sub": "Ice Maker", "old": 19800000, "price": 8830000, "left": 3, "total": 6, "imgs": ["images/product-5.jpg", "images/product-1.2.jpg", "images/product-1.jpg"], "off": 55}, {"id": 3, "name": "Rubbermaid Lid Round 2-4qt/2.2-4.4l Yel / FG572200YEL", "brand": "Rubbermaid", "cat": "Other Equipment", "sub": "Food Service", "old": 74800, "price": 70000, "left": 30, "total": 50, "imgs": ["images/product-7.jpg", "images/product-1.4.jpg", "images/product-3.jpg"], "off": 6}, {"id": 4, "name": "Nuova Simonelli Appia Life 2 Group", "brand": "Nuova Simonelli", "cat": "Coffee Machine", "sub": "Commercial Espresso Machine", "old": 250000000, "price": 200000000, "left": 3, "total": 10, "imgs": ["images/product-1.1.jpg", "images/product1.png", "images/product-5.jpg"], "off": 20}, {"id": 5, "name": "Nuova Simonelli Oscar Mood", "brand": "Nuova Simonelli", "cat": "Coffee Machine", "sub": "Home Espresso Machine", "old": 27500000, "price": 22550000, "left": 4, "total": 10, "imgs": ["images/product-1.3.png", "images/product-2.jpg", "images/product-7.jpg"], "off": 18}, {"id": 6, "name": "Victoria Arduino Eagle One Prima", "brand": "Victoria Arduino", "cat": "Coffee Machine", "sub": "Home Espresso Machine", "old": 165000000, "price": 140250000, "left": 5, "total": 8, "imgs": ["images/product-1.5.jpg", "images/product-4.jpg", "images/product-1.1.jpg"], "off": 15}, {"id": 7, "name": "Eureka Mignon Specialita 55 mm", "brand": "Eureka", "cat": "Coffee Grinder", "sub": "Espresso Grinders", "old": 11200000, "price": 8400000, "left": 7, "total": 20, "imgs": ["images/product-1.jpg", "images/product-6.jpg", "images/product-1.3.png"], "off": 25}, {"id": 8, "name": "Eureka Atom 75", "brand": "Eureka", "cat": "Coffee Grinder", "sub": "Espresso Grinders", "old": 32000000, "price": 27200000, "left": 2, "total": 6, "imgs": ["images/product-3.jpg", "images/product-8.jpg", "images/product-1.5.jpg"], "off": 15}, {"id": 9, "name": "Toffin Syrup Caramel 750 ml", "brand": "Toffin", "cat": "Ingredients", "sub": "Syrup", "old": 135000, "price": 94500, "left": 40, "total": 120, "imgs": ["images/product-5.jpg", "images/product-1.2.jpg", "images/product-1.jpg"], "off": 30}, {"id": 10, "name": "Toffin Syrup Vanilla 750 ml", "brand": "Toffin", "cat": "Ingredients", "sub": "Syrup", "old": 135000, "price": 99000, "left": 55, "total": 120, "imgs": ["images/product-7.jpg", "images/product-1.4.jpg", "images/product-3.jpg"], "off": 27}, {"id": 11, "name": "Toffin Sauce Chocolate 1.89 L", "brand": "Toffin", "cat": "Ingredients", "sub": "Sauce", "old": 245000, "price": 183750, "left": 22, "total": 60, "imgs": ["images/product-1.1.jpg", "images/product1.png", "images/product-5.jpg"], "off": 25}, {"id": 12, "name": "Toffin Sauce Caramel 1.89 L", "brand": "Toffin", "cat": "Ingredients", "sub": "Sauce", "old": 245000, "price": 196000, "left": 9, "total": 60, "imgs": ["images/product-1.3.png", "images/product-2.jpg", "images/product-7.jpg"], "off": 20}, {"id": 13, "name": "TFN Chocolate Powder 1 kg", "brand": "TFN", "cat": "Ingredients", "sub": "Powder", "old": 190000, "price": 142500, "left": 31, "total": 80, "imgs": ["images/product-1.5.jpg", "images/product-4.jpg", "images/product-1.1.jpg"], "off": 25}, {"id": 14, "name": "TFN Matcha Powder 500 g", "brand": "TFN", "cat": "Ingredients", "sub": "Powder", "old": 320000, "price": 256000, "left": 4, "total": 40, "imgs": ["images/product-1.jpg", "images/product-6.jpg", "images/product-1.3.png"], "off": 20}, {"id": 15, "name": "Toffin Cold Brew Concentrate 1 L", "brand": "Toffin", "cat": "Ingredients", "sub": "Concentrate", "old": 165000, "price": 132000, "left": 15, "total": 50, "imgs": ["images/product-3.jpg", "images/product-8.jpg", "images/product-1.5.jpg"], "off": 20}, {"id": 16, "name": "TFN Cup Sleeve 12 oz (1.000 pcs)", "brand": "TFN", "cat": "Ingredients", "sub": "Ancillary", "old": 450000, "price": 337500, "left": 12, "total": 30, "imgs": ["images/product-5.jpg", "images/product-1.2.jpg", "images/product-1.jpg"], "off": 25}, {"id": 17, "name": "TFN Gelato Base Fior di Latte 2 kg", "brand": "TFN", "cat": "Gelato & Soft Ice", "sub": "Gelato Ingredients", "old": 380000, "price": 304000, "left": 10, "total": 30, "imgs": ["images/product-7.jpg", "images/product-1.4.jpg", "images/product-3.jpg"], "off": 20}, {"id": 18, "name": "TFN Soft Ice Mix Vanilla 1 kg", "brand": "TFN", "cat": "Gelato & Soft Ice", "sub": "Soft Ice Ingredients", "old": 210000, "price": 157500, "left": 26, "total": 60, "imgs": ["images/product-1.1.jpg", "images/product1.png", "images/product-5.jpg"], "off": 25}, {"id": 19, "name": "Furnotel Gas Griddle 600 mm", "brand": "Furnotel", "cat": "Hot Kitchen Equipment", "sub": "Griddle", "old": 14800000, "price": 10360000, "left": 2, "total": 4, "imgs": ["images/product-1.3.png", "images/product-2.jpg", "images/product-7.jpg"], "off": 30}, {"id": 20, "name": "Furnotel Double Burner Gas Range", "brand": "Furnotel", "cat": "Hot Kitchen Equipment", "sub": "Burner", "old": 9600000, "price": 7680000, "left": 3, "total": 5, "imgs": ["images/product-1.5.jpg", "images/product-4.jpg", "images/product-1.1.jpg"], "off": 20}, {"id": 21, "name": "Furnotel Electric Fryer 2 x 8 L", "brand": "Furnotel", "cat": "Hot Kitchen Equipment", "sub": "Fryer", "old": 7900000, "price": 5530000, "left": 6, "total": 10, "imgs": ["images/product-1.jpg", "images/product-6.jpg", "images/product-1.3.png"], "off": 30}, {"id": 22, "name": "Furnotel Lava Rock Grill 800 mm", "brand": "Furnotel", "cat": "Hot Kitchen Equipment", "sub": "Grill", "old": 12500000, "price": 9375000, "left": 1, "total": 3, "imgs": ["images/product-3.jpg", "images/product-8.jpg", "images/product-1.5.jpg"], "off": 25}, {"id": 23, "name": "Osion Upright Chiller 2 Pintu", "brand": "Osion", "cat": "Cold Kitchen Equipment", "sub": "Chiller & Freezer", "old": 16900000, "price": 11830000, "left": 2, "total": 6, "imgs": ["images/product-5.jpg", "images/product-1.2.jpg", "images/product-1.jpg"], "off": 30}, {"id": 24, "name": "Rubbermaid Brute Container 121 L", "brand": "Rubbermaid", "cat": "Other Equipment", "sub": "Utility Refuse", "old": 1850000, "price": 1480000, "left": 14, "total": 25, "imgs": ["images/product-7.jpg", "images/product-1.4.jpg", "images/product-3.jpg"], "off": 20}, {"id": 25, "name": "Rubbermaid Spray Mop Kit", "brand": "Rubbermaid", "cat": "Other Equipment", "sub": "Cleaning", "old": 980000, "price": 735000, "left": 8, "total": 20, "imgs": ["images/product-1.1.jpg", "images/product1.png", "images/product-5.jpg"], "off": 25}, {"id": 26, "name": "Rubbermaid Paper Towel Dispenser", "brand": "Rubbermaid", "cat": "Other Equipment", "sub": "Cleaning", "old": 1150000, "price": 862500, "left": 11, "total": 20, "imgs": ["images/product-1.3.png", "images/product-2.jpg", "images/product-7.jpg"], "off": 25}, {"id": 27, "name": "Bravo Trittico Executive 305", "brand": "Bravo", "cat": "Gelato & Soft Ice", "sub": "Gelato Machine", "old": 320000000, "price": 288000000, "left": 1, "total": 3, "imgs": ["images/product-1.5.jpg", "images/product-4.jpg", "images/product-1.1.jpg"], "off": 10}, {"id": 28, "name": "TFN Milk Frother Pro 1.2 L", "brand": "TFN", "cat": "Coffee Machine", "sub": "Accessories & Parts", "old": 2450000, "price": 1715000, "left": 12, "total": 40, "imgs": ["images/product-1.jpg", "images/product-6.jpg", "images/product-1.3.png"], "off": 30}, {"id": 29, "name": "Bravo Water Treatment Pro 1200", "brand": "Bravo", "cat": "Water Treatment", "sub": "", "old": 8900000, "price": 6675000, "left": 6, "total": 15, "imgs": ["images/product-3.jpg", "images/product-8.jpg", "images/product-1.5.jpg"], "off": 25}, {"id": 30, "name": "Bravo Filter Cartridge C500", "brand": "Bravo", "cat": "Water Treatment", "sub": "", "old": 1250000, "price": 1000000, "left": 24, "total": 60, "imgs": ["images/product-5.jpg", "images/product-1.2.jpg", "images/product-1.jpg"], "off": 20}, {"id": 31, "name": "Manual Brew Starter Kit V60", "brand": "Toffin", "cat": "Manual Brew", "sub": "Pour Over", "old": 450000, "price": 337500, "left": 19, "total": 50, "imgs": ["images/product-7.jpg", "images/product-1.4.jpg", "images/product-3.jpg"], "off": 25}, {"id": 32, "name": "TFN Drip Kettle Gooseneck 1 L", "brand": "TFN", "cat": "Manual Brew", "sub": "Kettle", "old": 520000, "price": 416000, "left": 4, "total": 25, "imgs": ["images/product-1.1.jpg", "images/product1.png", "images/product-5.jpg"], "off": 20}, {"id": 33, "name": "Nuova Simonelli Prontobar Silent", "brand": "Nuova Simonelli", "cat": "Coffee Machine", "sub": "Fully Automatic Machine", "old": 205000000, "price": 174250000, "left": 1, "total": 3, "imgs": ["images/product-1.3.png", "images/product-2.jpg", "images/product-7.jpg"], "off": 15}, {"id": 34, "name": "TFN Automatic Coffee Brewer 5 L", "brand": "TFN", "cat": "Coffee Machine", "sub": "Automatic Coffee Brewers", "old": 6400000, "price": 4800000, "left": 5, "total": 12, "imgs": ["images/product-1.5.jpg", "images/product-4.jpg", "images/product-1.1.jpg"], "off": 25}, {"id": 35, "name": "TFN Tamper 58 mm Walnut", "brand": "TFN", "cat": "Coffee Machine", "sub": "Accessories & Parts", "old": 425000, "price": 340000, "left": 16, "total": 40, "imgs": ["images/product-1.jpg", "images/product-6.jpg", "images/product-1.3.png"], "off": 20}, {"id": 36, "name": "Nuova Simonelli Aurelia Wave 3 Group", "brand": "Nuova Simonelli", "cat": "Coffee Machine", "sub": "Commercial Espresso Machine", "old": 340000000, "price": 289000000, "left": 2, "total": 4, "imgs": ["images/product-3.jpg", "images/product-8.jpg", "images/product-1.5.jpg"], "off": 15}];   /* @@DATA-END@@ */

	/* 20 per halaman: habis dibagi 5, 4, dan 2 kolom */
	var PER = +grid.getAttribute('data-per') || 20, pgn = document.querySelector('[data-fs-pgn]'), paint = painter(grid, card);
	var state = { q: '', cats: [], brands: [], min: 0, max: 0, sort: 'relevan', page: 1, list: [] };
	var filter = document.querySelector('[data-tf-filter]');
	var countEl = document.querySelector('[data-fs-count]'), activeEl = document.querySelector('[data-fs-active]'), badgeEl = document.querySelector('[data-fs-badge]');

	function apply(keep) {   /* keep = halaman dari URL (muat awal); filter, pencarian & urutan baru selalu mulai dari halaman 1 */
		var ql = state.q.toLowerCase();
		var list = DATA.filter(function (p) {
			if (ql && (p.name + ' ' + p.brand + ' ' + p.cat + ' ' + p.sub).toLowerCase().indexOf(ql) < 0) return false;
			if (state.cats.length && !state.cats.some(function (c) { return c.p === p.cat && (!c.s || c.s === p.sub); })) return false;   /* sama dengan tf-plp.js */
			if (state.brands.length && state.brands.indexOf(p.brand) < 0) return false;
			if (state.min && p.price < state.min) return false;
			if (state.max && p.price > state.max) return false;
			return true;
		});
		var s = state.sort;
		if (s === 'price') list.sort(function (a, b) { return a.price - b.price; });
		else if (s === 'price_desc') list.sort(function (a, b) { return b.price - a.price; });
		else if (s === 'diskon') list.sort(function (a, b) { return b.off - a.off; });
		state.list = list;
		if (keep !== true) { state.page = 1; if (new URLSearchParams(location.search).has('page')) history.replaceState(null, '', pageUrl(1)); }
		renderActive();
		/* Reset di kaki sheet/laci redup selama belum ada filter yang bisa dihapus */
		var any = !!(state.cats.length || state.brands.length || state.min || state.max);
		filter.querySelectorAll('.tf-filter__apply [data-tf-filter-reset]').forEach(function (r) { r.disabled = !any; });
		if (!list.length) {
			paint.stop();
			grid.innerHTML = '<div class="tf-plp__empty"><strong>Tidak ada produk flash sale yang cocok</strong>' + (HAS_NEXT ? 'Coba longgarkan filter, atau lihat <a href="#" data-fs-goto-next>flash sale berikutnya</a>.' : 'Coba longgarkan filter atau kata kunci lain.') + '</div>';
			window.tfPager(pgn, { total: 0, per: PER, page: 1, unit: 'produk' }); countEl.textContent = '0 produk';
			return;
		}
		countEl.textContent = list.length + ' produk';
		renderPage(120);
	}

	/* kartu & skeleton: template bersama window.tfCard (tf-card.js); tanpa bar stok (dihapus 13 Okt atas permintaan Rendi) */
	function card(p) { return window.tfCard(p, { href: 'detail-produk-flashsale.html', extra: EXP, photoTag: LIMIT }); }

	/* ---------- pagination (tf-pager.js), ?page= seperti produksi dan daftar produk ---------- */
	function pageUrl(n) {   /* parameter lain (order, q, cat) dipertahankan; halaman 1 tanpa ?page= */
		var p = new URLSearchParams(location.search); if (n > 1) p.set('page', n); else p.delete('page');
		var q = p.toString(); return location.pathname + (q ? '?' + q : '');
	}
	function urlPage() { return parseInt(new URLSearchParams(location.search).get('page'), 10) || 1; }
	function renderPage(wait) {
		state.page = Math.min(Math.max(1, state.page), Math.ceil(state.list.length / PER));
		paint.draw(state.list.slice((state.page - 1) * PER, state.page * PER), wait);
		window.tfPager(pgn, { total: state.list.length, per: PER, page: state.page, unit: 'produk', href: pageUrl });
	}
	onPage(pgn, function () { return state.page; }, function (n) { state.page = n; history.pushState(null, '', pageUrl(n)); renderPage(300); });
	window.addEventListener('popstate', function () { var n = urlPage(); if (n !== state.page && state.list.length) { state.page = n; renderPage(120); } });

	/* ---------- filter sidebar: sama dengan daftar produk (tf-plp.js) ---------- */
	/* desktop: pilihan ditampung dulu, diterapkan lewat "Terapkan Filter"; laci tablet/ponsel langsung */
	var desk = window.matchMedia('(min-width: 992px)'), goBtn = filter.querySelector('[data-tf-filter-go]');
	function $$(sel, ctx) { return [].slice.call((ctx || filter).querySelectorAll(sel)); }
	function cssq(v) { return String(v).replace(/"/g, '\\"'); }
	function num(sel) { return parseInt((filter.querySelector(sel).value || '0').replace(/\D/g, ''), 10) || 0; }
	function syncFromInputs() {
		state.cats = catSelection();
		state.brands = $$('input[data-brand]:checked').map(function (i) { return i.value; });
		state.min = num('[data-price-min]'); state.max = num('[data-price-max]');
		goBtn.disabled = true;   /* semua pilihan sudah diterapkan */
	}
	function changed() { if (desk.matches) goBtn.disabled = false; else { syncFromInputs(); apply(); } }

	/* pohon kategori: urutan induk = menu Kategori; hanya kategori & sub yang punya produk di sesi ini.
	   Produksi: product.public.category dari produk sesi berjalan */
	var ORDER = ['Beverage Maker', 'Coffee Machine', 'Ingredients', 'Coffee Grinder', 'Water Treatment', 'Manual Brew', 'Gelato & Soft Ice', 'Hot Kitchen Equipment', 'Cold Kitchen Equipment', 'Other Equipment', 'Cleaner', 'SMEG'];
	var CATS = ORDER.map(function (P) {
		var subs = [], any = false;
		DATA.forEach(function (p) { if (p.cat === P) { any = true; if (p.sub && subs.indexOf(p.sub) < 0) subs.push(p.sub); } });
		return any ? [P, subs] : null;
	}).filter(Boolean);
	var CAT_SHOW = 5;   /* sama dengan Brand: 5 terlihat, sisanya di balik "Lihat semua" */
	var catTree = filter.querySelector('[data-cat-tree]'), catQ = filter.querySelector('[data-cat-q]'), catMore = filter.querySelector('[data-cat-more]'), catEmpty = filter.querySelector('[data-cat-empty]');
	catTree.innerHTML = CATS.map(function (c, i) {
		var P = esc(c[0]), subs = c[1];
		return '<div class="tf-cat__node' + (i >= CAT_SHOW ? ' is-more' : '') + '" data-node="' + P + '">'
			+ '<div class="tf-cat__row"><label class="tf-filter__opt"><input type="checkbox" data-cat-p="' + P + '"><span class="tf-cat__name">' + P + '</span></label>'
			+ (subs.length ? '<button type="button" class="tf-cat__x" data-cat-x aria-expanded="false" aria-label="Sub-kategori ' + P + '"><svg class="tf-i" aria-hidden="true"><use href="#i-chevron-down"/></svg></button>' : '<span class="tf-cat__x is-none"></span>') + '</div>'
			+ (subs.length ? '<div class="tf-cat__subs">' + subs.map(function (s) {
				return '<label class="tf-filter__opt tf-cat__sub"><input type="checkbox" data-cat-s="' + esc(s) + '" data-parent="' + P + '"><span class="tf-cat__name">' + esc(s) + '</span></label>';
			}).join('') + '</div>' : '') + '</div>';
	}).join('');
	function moreLabel() { catMore.textContent = catTree.classList.contains('is-all') ? 'Tampilkan lebih sedikit' : 'Lihat semua kategori'; catMore.hidden = CATS.length <= CAT_SHOW || !!catQ.value.trim(); }
	moreLabel();
	function catBoxes(P, S) {   /* kotak centang induk + sub-nya (S kosong) atau satu sub */
		if (S) return $$('[data-cat-s="' + cssq(S) + '"][data-parent="' + cssq(P) + '"]');
		return $$('[data-cat-p="' + cssq(P) + '"], [data-cat-s][data-parent="' + cssq(P) + '"]');
	}
	function setExp(node, open) { node.classList.toggle('is-exp', open); var b = node.querySelector('[data-cat-x]'); if (b) b.setAttribute('aria-expanded', open ? 'true' : 'false'); }
	function syncParents() {   /* induk: penuh / sebagian (indeterminate) / kosong; bagian yang terpilih ikut terbuka */
		$$('[data-cat-p]').forEach(function (pb) {
			var node = pb.closest('[data-node]'), subs = $$('[data-cat-s]', node);
			if (subs.length) {
				var on = subs.filter(function (x) { return x.checked; }).length;
				pb.checked = on === subs.length; pb.indeterminate = on > 0 && on < subs.length;
				if (pb.indeterminate) setExp(node, true);
			}
			node.classList.toggle('is-sel', pb.checked || pb.indeterminate);
		});
	}
	function catSelection() {   /* [{p, s}] — s kosong = seluruh induk */
		var out = [];
		$$('[data-cat-p]').forEach(function (pb) {
			var P = pb.getAttribute('data-cat-p');
			if (pb.checked) { out.push({ p: P, s: '' }); return; }
			$$('[data-cat-s]:checked', pb.closest('[data-node]')).forEach(function (x) { out.push({ p: P, s: x.getAttribute('data-cat-s') }); });
		});
		return out;
	}
	function selectCat(name) {   /* ?cat= dari URL: nama induk atau sub */
		CATS.forEach(function (c) {
			var isP = c[0] === name; if (!isP && c[1].indexOf(name) < 0) return;
			catBoxes(c[0], isP ? '' : name).forEach(function (i) { i.checked = true; });
			setExp(catTree.querySelector('[data-node="' + cssq(c[0]) + '"]'), true);
		});
		syncParents();
	}
	function catSearch() {
		var q = catQ.value.trim().toLowerCase(), any = false;
		catTree.classList.toggle('is-search', !!q);
		$$('[data-node]', catTree).forEach(function (node) {
			var pHit = !q || node.getAttribute('data-node').toLowerCase().indexOf(q) > -1, sHit = false;
			$$('.tf-cat__sub', node).forEach(function (l) {
				var hit = !q || pHit || l.textContent.toLowerCase().indexOf(q) > -1;
				l.hidden = !hit; if (q && !pHit && hit) sHit = true;
			});
			node.hidden = !(pHit || sHit); node.classList.toggle('is-hit', !!q && sHit);
			if (!node.hidden) any = true;
		});
		catEmpty.hidden = any; moreLabel();
	}
	catQ.addEventListener('input', catSearch);

	/* brand: 5 pertama tampil; kolom cari menyaring semuanya; yang tercentang tetap terlihat saat diringkas */
	var brandQ = filter.querySelector('[data-brand-q]'), brandEmpty = filter.querySelector('[data-brand-empty]'), brandMore = filter.querySelector('[data-tf-filter-more]'), brandAll = false;
	var BRANDS = $$('input[data-brand]').map(function (i) { var o = i.closest('.tf-filter__opt'); return { i: i, o: o, base: !o.hidden }; });
	function brandView() {
		var q = brandQ.value.trim().toLowerCase(), any = false;
		BRANDS.forEach(function (b) {
			b.o.hidden = !(q ? b.i.value.toLowerCase().indexOf(q) > -1 : (b.base || brandAll || b.i.checked));
			if (!b.o.hidden) any = true;
		});
		brandEmpty.hidden = any; brandMore.hidden = !!q;
		brandMore.textContent = brandAll ? 'Tampilkan lebih sedikit' : 'Lihat semua brand';
	}
	brandQ.addEventListener('input', brandView);

	filter.addEventListener('change', function (e) {
		var t = e.target;
		if (t.matches('[data-cat-p]')) catBoxes(t.getAttribute('data-cat-p')).forEach(function (x) { x.checked = t.checked; });   /* induk: centang/hapus semua sub */
		if (t.matches('[data-cat-p], [data-cat-s]')) syncParents();
		if (t.matches('input[type="checkbox"]')) changed();
	});
	filter.addEventListener('click', function (e) {
		var t = e.target.closest('[data-tf-filter-toggle]');
		if (t) { var g = t.parentElement; g.classList.toggle('is-open'); t.setAttribute('aria-expanded', g.classList.contains('is-open')); return; }
		var x = e.target.closest('[data-cat-x]');
		if (x) { var node = x.closest('[data-node]'); setExp(node, !node.classList.contains('is-exp')); return; }
		if (e.target.closest('[data-cat-more]')) { catTree.classList.toggle('is-all'); moreLabel(); return; }
		if (e.target.closest('[data-tf-filter-more]')) { brandAll = !brandAll; brandView(); return; }
		if (e.target.closest('[data-tf-filter-reset]')) { resetAll(); return; }
		if (e.target.closest('[data-tf-filter-go]')) { syncFromInputs(); apply(); }
	});
	/* harga: desktop menunggu tombol (Enter juga menerapkan); laci tablet/ponsel otomatis 600 ms setelah berhenti mengetik */
	var priceTimer;
	$$('[data-price-min], [data-price-max]').forEach(function (inp) {
		inp.addEventListener('change', function () { clearTimeout(priceTimer); changed(); });
		inp.addEventListener('input', function () {
			var n = inp.value.replace(/[^\d.]/g, ''); if (n !== inp.value) inp.value = n;   /* hanya angka dan titik ribuan */
			clearTimeout(priceTimer); if (desk.matches) changed(); else priceTimer = setTimeout(changed, 600);
		});
		inp.addEventListener('keydown', function (e) { if (e.key === 'Enter') { clearTimeout(priceTimer); syncFromInputs(); apply(); } });
	});
	function resetAll() {   /* Reset = filter saja; kata kunci pencarian ikut terhapus hanya lewat "Hapus Semua" */
		clearTimeout(priceTimer);
		$$('input[type="checkbox"]').forEach(function (i) { i.checked = false; });
		$$('[data-price-min], [data-price-max]').forEach(function (i) { i.value = ''; });
		catQ.value = ''; catSearch(); brandQ.value = ''; brandView();
		syncParents(); syncFromInputs(); apply();
	}

	/* ---------- tag filter aktif ---------- */
	function renderActive() {
		var tags = [];
		if (state.q) tags.push(['q', state.q, '"' + state.q + '"']);
		state.cats.forEach(function (c) { tags.push(['cat', c.p + '|' + c.s, c.s || c.p]); });
		state.brands.forEach(function (b) { tags.push(['brand', b, b]); });
		if (state.min || state.max) tags.push(['price', '', (state.min ? rupiah(state.min) : 'Rp 0') + ' – ' + (state.max ? rupiah(state.max) : '∞')]);
		activeEl.innerHTML = tags.map(function (t) {
			return '<button type="button" class="tf-plp__tag" data-tag-type="' + t[0] + '" data-tag-val="' + esc(t[1]) + '">' + esc(t[2]) + '<svg class="tf-i" aria-hidden="true"><use href="#i-x"/></svg></button>';
		}).join('') + (tags.length ? '<button type="button" class="tf-plp__clear" data-tag-clear>Hapus Semua</button>' : '');
		badgeEl.textContent = tags.length ? String(tags.length) : '';
	}
	activeEl.addEventListener('click', function (e) {
		if (e.target.closest('[data-tag-clear]')) { clearTimeout(qTimer); qEl.value = ''; state.q = ''; resetAll(); return; }
		var tag = e.target.closest('[data-tag-type]'); if (!tag) return;
		var type = tag.getAttribute('data-tag-type'), val = tag.getAttribute('data-tag-val');
		if (type === 'cat') { var pv = val.split('|'); catBoxes(pv[0], pv[1]).forEach(function (i) { i.checked = false; }); syncParents(); }
		if (type === 'brand') { BRANDS.forEach(function (b) { if (b.i.value === val) b.i.checked = false; }); brandView(); }
		if (type === 'q') { clearTimeout(qTimer); qEl.value = ''; state.q = ''; }
		if (type === 'price') $$('[data-price-min], [data-price-max]').forEach(function (i) { i.value = ''; });
		syncFromInputs(); apply();
	});

	/* ---------- pencarian di dalam flash sale (kolom "Search..." produksi) ---------- */
	var qEl = document.querySelector('[data-fs-q]'), qTimer;
	qEl.addEventListener('input', function () { clearTimeout(qTimer); qTimer = setTimeout(function () { state.q = qEl.value.trim(); apply(); }, 250); });

	/* ---------- urutkan (nilai price / price_desc = parameter order produksi) ---------- */
	var sortEl = document.querySelector('[data-fs-sort]');
	sortEl.addEventListener('change', function () { state.sort = sortEl.value; apply(); });

	/* ---------- drawer filter (ponsel) ---------- */
	var backdrop = document.querySelector('[data-fs-backdrop]');
	function openDrawer(open) {
		filter.classList.toggle('is-open', open); backdrop.classList.toggle('is-open', open);
		document.body.classList.toggle('tf-lock', open);
	}
	document.querySelectorAll('[data-fs-open]').forEach(function (b) { b.addEventListener('click', function () { openDrawer(true); }); });
	document.querySelectorAll('[data-fs-close]').forEach(function (b) { b.addEventListener('click', function () { openDrawer(false); }); });
	backdrop.addEventListener('click', function () { openDrawer(false); });
	document.addEventListener('keydown', function (e) { if (e.key === 'Escape') openDrawer(false); });
	/* ponsel: kepala sheet bisa ditarik ke bawah untuk menutup (sama dengan daftar produk) */
	var fHead = filter.querySelector('.tf-filter__head'), phone = window.matchMedia('(max-width: 575.98px)'), dragY = null, dragD = 0;
	fHead.addEventListener('touchstart', function (e) {
		if (!phone.matches || e.target.closest('button')) return;
		dragY = e.touches[0].clientY; dragD = 0; filter.style.transition = 'none';
	}, { passive: true });
	fHead.addEventListener('touchmove', function (e) {
		if (dragY === null) return;
		dragD = Math.max(0, e.touches[0].clientY - dragY); filter.style.transform = 'translateY(' + dragD + 'px)';
	}, { passive: true });
	function dragEnd() {
		if (dragY === null) return;
		dragY = null; filter.style.transition = ''; filter.style.transform = '';
		if (dragD > 90) openDrawer(false);
	}
	fHead.addEventListener('touchend', dragEnd); fHead.addEventListener('touchcancel', dragEnd);

	/* ---------- favorit & tautan "flash sale berikutnya" di keadaan kosong ---------- */
	grid.addEventListener('click', function (e) {
		var a = e.target.closest('.tf-product__fav a');
		if (a) { e.preventDefault(); a.classList.toggle('selected'); return; }
		if (e.target.closest('[data-fs-goto-next]')) { e.preventDefault(); showTab('fs-next', true); window.scrollTo({ top: 0, behavior: 'smooth' }); }
	});

	/* ---------- parameter URL: ?order=price|price_desc, ?q=, ?cat= (nama kategori atau sub), #akan-datang ---------- */
	var params = new URLSearchParams(location.search);
	var order = params.get('order');
	if (order && sortEl.querySelector('option[value="' + order + '"]')) { sortEl.value = order; state.sort = order; }
	if (params.get('q')) { qEl.value = params.get('q'); state.q = qEl.value.trim(); }
	if (params.get('cat')) selectCat(params.get('cat'));
	if (HAS_NEXT && location.hash === '#akan-datang') showTab('fs-next', false);

	state.page = urlPage();
	syncFromInputs(); apply(true);
}());
