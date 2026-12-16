/* =====================================================================
   Toffin v2 · tf-order.js — halaman Detail pesanan (detail-pembelian.html)
   Data: <script id="od-data"> (alamat, NPWP, pesanan contoh); pesanan dipilih
   lewat ?so=… (tautan dari Akun saya › Daftar Belanja & success-checkout).
   Nomor tak dikenal → contoh "Diproses" dengan nomor tsb. Produksi: sale.order Odoo.
   Isi: kepala (No. SO + salin, tanggal, distributor, status, progres 5 langkah),
   banner per status (belum dibayar + hitung mundur / diproses / dikirim +
   resi / kedaluwarsa; selesai tanpa banner), kartu pengiriman (alamat, ekspedisi,
   resi, catatan), produk (flash sale, isi paket, bonus, diskon),
   rincian pembayaran (pola checkout), faktur pajak, aksi (bayar, lacak, invoice,
   beli lagi). Tanpa jQuery. Tanpa rating produk (fitur rating sudah tidak ada).
   Lacak pengiriman menyatu di halaman ini (7 Des 2026, menggantikan tracking-order.html): section
   #od-track di bawah kartu pengiriman, bisa diciutkan/dibuka (.tf-odx). Kurir instan (o.live, mis.
   GoSend): peta live (Leaflet), perkiraan tiba, progres, driver, riwayat. Kurir reguler (o.track,
   mis. JNE): riwayat resi. "Produk Dipesan" juga .tf-odx. Banner "Dikirim" + tombol Lacak
   menggulir ke #od-track dan membukanya.
   ===================================================================== */
(function () {
	'use strict';
	var root = document.querySelector('[data-tf-order]');
	if (!root) return;
	function $(s, c) { return (c || document).querySelector(s); }
	function $$(s, c) { return [].slice.call((c || document).querySelectorAll(s)); }
	function esc(s) { return String(s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
	function ico(id) { return '<svg class="tf-i" aria-hidden="true"><use href="#' + id + '"/></svg>'; }
	function num(n) { return String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, '.'); }
	function rp(n) { return 'Rp ' + num(n); }

	var DATA = JSON.parse($('#od-data').textContent);
	var so = new URLSearchParams(location.search).get('so');
	var o = DATA.orders.filter(function (x) { return x.no === so; })[0];
	/* tanpa ?so= → pesanan contoh yang sedang dikirim kurir instan, supaya template langsung menampilkan section
	   Lacak Pengiriman; nomor tak dikenal (mis. dari success-checkout) → contoh "Diproses" dengan nomor tsb. */
	if (!o && !so) o = DATA.orders.filter(function (x) { return x.live; })[0];
	if (!o) { o = JSON.parse(JSON.stringify(DATA.orders[1])); if (so) o.no = so; }
	/* keadaan yang diubah pelanggan di prototipe (batal / klaim) disimpan per nomor pesanan supaya bertahan saat muat ulang. Produksi: dari server */
	var LOCAL = {}; try { LOCAL = JSON.parse(sessionStorage.getItem('tfOrderLocal') || '{}'); } catch (err) {}
	var L = LOCAL[o.no] || {};
	if (L.cancelled) { o.st = 'cancelled'; o.cancel = L.cancelled; }
	var A = DATA.addr[o.addr], f = o.fees, sum = o.sum, st = o.st;
	var ST = { unpaid: 'Belum dibayar', process: 'Diproses', ship: 'Dikirim', done: 'Selesai', expired: 'Kedaluwarsa', cancelled: 'Dibatalkan' };
	function saveLocal() { LOCAL[o.no] = L; try { sessionStorage.setItem('tfOrderLocal', JSON.stringify(LOCAL)); } catch (err) {} }
	document.title = 'Pesanan ' + o.no + ' - Toffin Indonesia';
	$('[data-od-crumb]').textContent = o.no;

	/* ---------- toast & salin: toast universal window.tfUI (tf-nav.js) ---------- */
	function say(t) { window.tfUI.toast(window.tfUI.esc(t), { ms: 2400 }); }
	function copyBtn(text, label) { return '<button type="button" class="tf-od__copy" data-od-copy="' + esc(text) + '" data-od-copy-l="' + esc(label) + '" aria-label="Salin ' + esc(label) + '">' + ico('i-copy') + '<span>Salin</span></button>'; }

	/* ---------- progres ---------- */
	var STEPS = [['i-clipboard-list', 'Pesanan dibuat'], ['i-wallet', 'Pembayaran diterima'], ['i-settings-check', 'Diproses'], ['i-truck', 'Dikirim'], ['i-circle-check', 'Selesai']];
	var cur = { unpaid: 1, process: 2, ship: 3, done: 4, expired: 1, cancelled: 1 }[st];
	function steps() {
		return '<ol class="tf-od__steps' + (st === 'expired' || st === 'cancelled' ? ' is-fail' : '') + '" aria-label="Status pesanan">' + STEPS.map(function (s, i) {
			var cls = i < cur ? 'is-done' : i > cur ? '' : st === 'done' ? 'is-done' : (st === 'expired' || st === 'cancelled') ? 'is-fail' : 'is-on';
			var lbl = s[1], time = o.steps[i];
			if (i === cur && st === 'unpaid') { lbl = 'Menunggu pembayaran'; time = 'Sebelum ' + o.deadline_t.replace(' 2026', '').replace(' WIB', ''); }
			if (i === cur && st === 'expired') { lbl = 'Pembayaran kedaluwarsa'; }
			if (i === cur && st === 'cancelled') { lbl = 'Dibatalkan oleh Anda'; time = (o.cancel || {}).at; }
			var dot = cls === 'is-done' ? ico('i-check') : cls === 'is-fail' ? ico('i-x') : ico(s[0]);
			return '<li class="' + cls + '"' + (cls === 'is-on' ? ' aria-current="step"' : '') + '><span class="tf-od__dot">' + dot + '</span><span class="tf-od__st"><b>' + lbl + '</b>' + (time ? '<small>' + time + '</small>' : '') + '</span></li>';
		}).join('') + '</ol>';
	}

	/* ---------- lacak live: kurir instan (GoSend/Grab) ----------
	   Data contoh o.live. Empat keadaan (dulu tracking-order.html), dipilih lewat ?st=:
	   cari (mencari driver) | jemput (driver menuju titik ambil) | antar (bawaan) | tiba (bukti serah terima).
	   Produksi: keadaan, posisi & status driver dari API/webhook kurir lewat Odoo, diperbarui berkala. */
	var LV = st === 'ship' ? o.live : null;
	var lst = new URLSearchParams(location.search).get('st');
	if (['cari', 'jemput', 'antar', 'tiba'].indexOf(lst) < 0) lst = 'antar';
	var sim = { p: !LV ? 0 : lst === 'antar' ? LV.p : lst === 'tiba' ? 1 : 0, q: 0.15 };   /* p: posisi di rute antar, q: di rute jemput */
	var LCUR = { cari: 1, jemput: 2, antar: 4, tiba: 5 }[lst];   /* langkah riwayat terakhir yang sudah terjadi */
	function trackHref() { return '#od-track'; }   /* lacak menyatu di halaman ini */
	function liveMins() { return lst === 'jemput' ? Math.max(1, Math.round((1 - sim.q) * 7)) : Math.max(1, Math.round((1 - sim.p) * LV.mins)); }
	function liveKm() { return (lst === 'jemput' ? (1 - sim.q) * 2.1 : (1 - sim.p) * LV.km).toFixed(1).replace('.', ','); }
	function liveKmText() { return (lst === 'jemput' ? 'ke titik ambil · ' : '') + liveKm() + ' km lagi'; }
	function liveSteps() {   /* riwayat yang sudah terjadi, terbaru di atas */
		return LV.steps.slice(0, LCUR + 1).map(function (x, i) {
			return [x[0] || (i === 5 ? LV.arrived : ''), x[1], i === 2 && lst === 'cari' ? 'Mencocokkan driver terdekat' : x[2]];
		}).reverse();
	}
	function liveCard() {
		var d = LV.driver, first = d.name.split(' ')[0];
		var wa = 'https://wa.me/62' + d.phone.replace(/^0/, '') + '?text=' + encodeURIComponent('Halo Pak ' + first + ', saya penerima pesanan Toffin ' + o.no + '.');
		var phases = ['Dikemas', 'Dapat driver', 'Diambil', 'Tiba'];
		var on = { cari: 1, jemput: 2, antar: 3, tiba: 4 }[lst], bar = { cari: 12, jemput: 35, antar: 70, tiba: 100 }[lst];
		var S = {
			cari: ['Mencari Driver Terdekat', 'Paket sudah dikemas dan siap diambil. Biasanya driver ditemukan kurang dari 5 menit.', '14.30 – 14.50'],
			jemput: ['Driver Menuju Lokasi Pengambilan', d.name + ' akan mengambil paket dari ' + LV.origin.name + '.', '14.30 – 14.45'],
			antar: ['Pesanan Menuju Alamat Anda', 'Driver sudah mengambil paket dan menuju alamat Anda.', LV.eta],
			tiba: ['Pesanan Tiba', 'Diterima ' + LV.arrived_t + ' oleh ' + A.name + '.', LV.arrived]
		}[lst];
		var right = lst === 'tiba' ? '<div class="tf-odl__left is-done">' + ico('i-circle-check') + '<small>Selesai</small></div>'
			: lst === 'cari' ? '<div class="tf-odl__left is-wait"><span class="tf-odl__spin"></span><small>Menunggu driver</small></div>'
			: '<div class="tf-odl__left"><b data-odl-min>' + liveMins() + '</b> menit<small data-odl-km>' + liveKmText() + '</small></div>';
		var driver = lst === 'cari'
			? '<div class="tf-odl__search"><span class="tf-odl__radar">' + ico('i-motorbike') + '</span><div><strong>Mencari Driver…</strong><p>Kami cocokkan driver ' + esc(LV.service.replace(' Instant', '')) + ' terdekat untuk mengambil paket. Halaman ini diperbarui otomatis.</p></div></div>'
			: '<div class="tf-odl__driver"><span class="tf-odl__avatar">' + esc(d.initials) + '</span>' +
				'<div class="tf-odl__dinfo"><strong>' + esc(d.name) + '</strong><small><span class="tf-odl__star">' + ico('i-star') + d.rating.toFixed(1) + '</span> · ' + esc(d.vehicle) + ' ' + esc(d.color) + '</small></div>' +
				'<span class="tf-odl__plate">' + esc(d.plate) + '</span></div>' +
				(lst === 'tiba' ? '' : '<div class="tf-odl__acts"><a href="tel:' + esc(d.phone) + '" class="tf-odl__ibtn" aria-label="Telepon driver">' + ico('i-phone') + '<span>Telepon</span></a>' +
					'<a href="' + wa + '" target="_blank" rel="noopener noreferrer" class="tf-odl__ibtn" aria-label="Chat driver via WhatsApp">' + ico('i-brand-whatsapp') + '<span>Chat</span></a></div>' +
				'<p class="tf-odl__safe">' + ico('i-shield-check') + ' Pastikan plat nomor sesuai sebelum menerima paket.</p>');
		var livetag = lst === 'tiba' ? '' : '<span class="tf-odl__live"><i></i>' + (lst === 'cari' ? 'Mencari driver terdekat…' : 'LIVE · diperbarui ' + esc(LV.updated)) + '</span>';
		return '<div class="tf-odl tf-odl--' + lst + '">' +
			'<div class="tf-odl__mapwrap"><div class="tf-odl__map" data-odl-map><span class="tf-odl__mapload">' + ico('i-map-2') + ' Memuat peta…</span></div>' + livetag +
				'<button type="button" class="tf-odl__fit" data-odl-fit aria-label="Lihat seluruh rute">' + ico('i-map-2') + '</button></div>' +
			'<div class="tf-odl__panel">' +
				'<div class="tf-odl__svc"><span class="tf-odl__svcico">' + ico('i-motorbike') + '</span><span><b>' + esc(LV.service) + '</b><small>Booking ' + esc(o.resi) + '</small></span></div>' +
				'<h3 class="tf-odl__title">' + S[0] + '</h3><p class="tf-odl__sub">' + esc(S[1]) + '</p>' +
				'<div class="tf-odl__eta"><div><small>' + (lst === 'tiba' ? 'Tiba pukul' : 'Perkiraan tiba') + '</small><strong>' + esc(S[2]) + ' <span>WIB</span></strong>' + (lst === 'cari' ? '<em>setelah driver ditemukan</em>' : '') + '</div>' + right + '</div>' +
				'<div class="tf-odl__track"><div class="tf-odl__bar" role="progressbar" aria-label="Progres pengiriman" aria-valuemin="0" aria-valuemax="100" aria-valuenow="' + bar + '"><i style="width:' + bar + '%"></i></div>' +
				'<ol class="tf-odl__phases">' + phases.map(function (p, i) { return '<li class="' + (i < on ? 'is-done' : '') + '">' + p + '</li>'; }).join('') + '</ol></div>' +
				driver +
			'</div></div>' + (lst === 'tiba' ? liveArrived() : '');
	}
	/* tiba: bukti serah terima + masa klaim 1x24 jam (contoh; produksi: foto & waktu dari kurir, klaim dari stock.picking) */
	function liveArrived() {
		var svg = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 200"><rect width="320" height="200" fill="#e9e4dc"/><rect x="0" y="150" width="320" height="50" fill="#cfc6b8"/><rect x="190" y="20" width="90" height="140" rx="4" fill="#8b6b4a"/><circle cx="268" cy="95" r="4" fill="#e7c27a"/><rect x="70" y="92" width="96" height="66" rx="4" fill="#c99a5b"/><rect x="70" y="92" width="96" height="14" fill="#b88647"/><rect x="108" y="92" width="20" height="66" fill="#e8d3a8" opacity=".7"/><rect x="84" y="120" width="40" height="22" rx="2" fill="#fff" opacity=".85"/><text x="12" y="24" font-family="Arial" font-size="12" fill="#6b5b45">FOTO CONTOH · 14.41</text></svg>';
		var claim = L.claim
			? '<div class="tf-odl__claim is-sent">' + ico('i-clipboard-list') + '<p><b>Klaim ' + esc(L.claim.no) + ' sedang diverifikasi.</b> ' + esc(L.claim.type) + ' · diajukan ' + esc(L.claim.at) + '. Tim Toffin menghubungi Anda via WhatsApp maksimal 1x24 jam.</p></div>'
			: '<div class="tf-odl__claim">' + ico('i-hourglass-high') + '<p><b>Periksa Paket Sekarang.</b> Klaim barang rusak, kurang, atau tidak sesuai diterima <b>maksimal 1x24 jam</b> sejak diterima, yaitu sampai <b>' + esc(LV.claim_until) + '</b>. Rekam video unboxing tanpa jeda sebelum membuka paket.</p>' +
				'<button type="button" class="tf-btn tf-btn--sm" data-od-claim>' + ico('i-camera') + ' Ajukan klaim</button></div>';
		return '<div class="tf-odl__proof"><h3 class="tf-odt__h">' + ico('i-camera') + ' Bukti Serah Terima</h3>' +
			'<img src="data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg) + '" alt="Foto paket di alamat tujuan (contoh)">' +
			'<dl><div><dt>Diterima oleh</dt><dd>' + esc(A.name) + ' <span>(yang bersangkutan)</span></dd></div><div><dt>Waktu</dt><dd>' + esc(LV.arrived_t) + '</dd></div></dl>' + claim + '</div>';
	}
	var lmap = null, lDriver = null, lDone = null, lLeft = null;
	function along(path, t) {   /* titik pada polyline di fraksi t (0..1) */
		var seg = [], total = 0, i;
		for (i = 1; i < path.length; i++) { var d = Math.hypot(path[i][0] - path[i - 1][0], path[i][1] - path[i - 1][1]); seg.push(d); total += d; }
		var want = Math.max(0, Math.min(1, t)) * total, acc = 0, done = [path[0]];
		for (i = 0; i < seg.length; i++) {
			if (acc + seg[i] >= want) { var k = seg[i] ? (want - acc) / seg[i] : 0, pt = [path[i][0] + (path[i + 1][0] - path[i][0]) * k, path[i][1] + (path[i + 1][1] - path[i][1]) * k]; done.push(pt); return { pt: pt, done: done, left: [pt].concat(path.slice(i + 1)) }; }
			acc += seg[i]; done.push(path[i + 1]);
		}
		var last = path[path.length - 1]; return { pt: last, done: path.slice(), left: [last] };
	}
	var LF = null;   /* Leaflet; nama L sudah dipakai untuk keadaan lokal pesanan */
	function lpin(kind, icon) { return LF.divIcon({ className: 'tf-odl-pin tf-odl-pin--' + kind, html: '<span>' + ico(icon) + '</span>', iconSize: [34, 34], iconAnchor: [17, 17] }); }
	function liveDraw() {
		if (!lmap) return;
		var a = lst === 'jemput' ? along(LV.approach, sim.q) : along(LV.route, sim.p);
		if (lDriver) lDriver.setLatLng(a.pt);
		if (lDone) lDone.setLatLngs(a.done);
		if (lLeft) lLeft.setLatLngs(a.left);
	}
	function liveFit() { if (lmap) lmap.fitBounds(lst === 'jemput' ? LV.route.concat(LV.approach) : LV.route, { paddingTopLeft: [24, 48], paddingBottomRight: [24, 24] }); }   /* atas: ruang label LIVE */
	function liveInit(el) {
		LF = window.L; el.innerHTML = ''; lDriver = lDone = lLeft = null;
		lmap = LF.map(el, { zoomControl: false, scrollWheelZoom: false, dragging: !LF.Browser.mobile, tap: false });
		var tiles = LF.tileLayer('https://server.arcgisonline.com/ArcGIS/rest/services/World_Street_Map/MapServer/tile/{z}/{y}/{x}', { maxZoom: 19, attribution: 'Tiles &copy; Esri' }).addTo(lmap), err = 0;
		tiles.on('tileerror', function () { if (++err === 3) { lmap.removeLayer(tiles); LF.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', { maxZoom: 19, attribution: '&copy; OpenStreetMap' }).addTo(lmap); } });
		var grey = { color: '#9ca3af', weight: 4, dashArray: '2 9', lineCap: 'round' };
		if (lst === 'cari') LF.polyline(LV.route, grey).addTo(lmap);   /* rute rencana, belum ada driver */
		else if (lst === 'jemput') {
			LF.polyline(LV.route, grey).addTo(lmap);
			lLeft = LF.polyline([], { color: '#16a34a', weight: 4, dashArray: '2 9', lineCap: 'round' }).addTo(lmap);
			lDone = LF.polyline([], { color: '#16a34a', weight: 5, opacity: .35 }).addTo(lmap);
		} else {
			lLeft = LF.polyline([], { color: '#f8941f', weight: 5, dashArray: '1 10', lineCap: 'round' }).addTo(lmap);
			lDone = LF.polyline([], { color: '#16a34a', weight: 6, lineCap: 'round' }).addTo(lmap);
		}
		LF.marker([LV.origin.lat, LV.origin.lng], { icon: lpin('store', 'i-building-store'), title: LV.origin.name, keyboard: false }).addTo(lmap);
		LF.marker([LV.dest.lat, LV.dest.lng], { icon: lpin('home', 'i-home'), title: 'Alamat Anda', keyboard: false }).addTo(lmap);
		if (lst === 'jemput' || lst === 'antar') lDriver = LF.marker([0, 0], { icon: lpin('driver', 'i-motorbike'), title: LV.driver.name, zIndexOffset: 500, keyboard: false }).addTo(lmap);
		liveDraw(); liveFit();
	}
	function liveOff(el) { el.classList.add('is-off'); el.innerHTML = '<span class="tf-odl__mapload">' + ico('i-map-2') + ' Peta belum bisa dimuat. Perkiraan tiba tetap diperbarui.</span>'; }
	var liveTimer = null;
	function liveMap() {
		var el = $('[data-odl-map]'); lmap = null;
		if (!el || !LV || !OPEN.track) { clearInterval(liveTimer); return; }
		var go = function () { if (!el.classList.contains('is-off') && document.body.contains(el)) liveInit(el); };
		if (window.L) go();
		else {
			var css = document.createElement('link'); css.rel = 'stylesheet'; css.href = 'https://unpkg.com/leaflet@1.9.4/dist/leaflet.css'; document.head.appendChild(css);
			var js = document.createElement('script'), to = setTimeout(function () { liveOff(el); }, 9000);
			js.src = 'https://unpkg.com/leaflet@1.9.4/dist/leaflet.js';
			js.onload = function () { clearTimeout(to); go(); };
			js.onerror = function () { clearTimeout(to); liveOff(el); };
			document.head.appendChild(js);
		}
		/* simulasi gerak driver (contoh); produksi: polling/websocket status kurir */
		clearInterval(liveTimer);
		if (lst === 'antar' || lst === 'jemput') liveTimer = setInterval(function () {
			if (lst === 'antar') sim.p = Math.min(0.97, sim.p + 0.006); else sim.q = Math.min(0.92, sim.q + 0.02);
			liveDraw();
			var m = $('[data-odl-min]'), k = $('[data-odl-km]');
			if (m) m.textContent = liveMins();
			if (k) k.textContent = liveKmText();
		}, 3000);
	}

	/* ---------- section yang bisa diciutkan (.tf-odx) ----------
	   Kepala kartu = pemicu (klik di mana saja pada kepala; tombol panah membawa aria-expanded untuk
	   pembaca layar & keyboard). Pilihan pengguna diingat selama render ulang (OPEN). */
	var OPEN = { track: true, items: true };
	function fold(key, attrs, icon, title, meta, body, foot) {
		var open = OPEN[key];
		return '<section class="tf-co__card tf-odx' + (open ? ' is-open' : '') + '" data-odx="' + key + '"' + attrs + '>' +
			'<header class="tf-co__chead tf-odx__head" data-odx-toggle><h2>' + ico(icon) + ' ' + title + '</h2><small>' + meta + '</small>' +
			'<button type="button" class="tf-odx__btn" aria-expanded="' + open + '" aria-controls="odx-' + key + '" aria-label="' + (open ? 'Ciutkan ' : 'Buka ') + title + '">' + ico('i-chevron-down') + '</button></header>' +
			'<div class="tf-odx__body" id="odx-' + key + '">' + body + '</div>' + (foot || '') + '</section>';
	}

	/* ---------- lacak pengiriman: #od-track ----------
	   Kurir instan: peta live + riwayat o.live.steps. Kurir reguler: riwayat resi o.track (terbaru di atas).
	   Produksi: API pelacakan kurir/ekspedisi lewat Odoo. */
	function trackSection() {
		var T = LV ? liveSteps() : o.track;
		if (st !== 'ship' || !T || !T.length) return '';
		var MAX = 3;
		var li = function (t, i) {
			return '<li class="' + (i === 0 ? 'is-on' : '') + (i >= MAX ? ' is-more' : '') + '"><span class="tf-odt__dot"></span><div><strong>' + esc(t[1]) + '</strong><p>' + esc(t[2]) + '</p></div><time>' + esc(t[0]) + '</time></li>';
		};
		var body = (LV ? liveCard() + '<h3 class="tf-odt__h">' + ico('i-clock') + ' Riwayat Pengiriman</h3>' : '') +
			'<ol class="tf-odt__list">' + T.map(li).join('') + '</ol>' +
			(T.length > MAX ? '<button type="button" class="tf-odt__more" data-odt-more aria-expanded="false"><span>Lihat ' + (T.length - MAX) + ' riwayat lainnya</span> ' + ico('i-chevron-down') + '</button>' : '') +
			'<p class="tf-odt__src">' + ico('i-clock') + ' Diperbarui dari ' + esc(o.courier.name.split(' ')[0]) + ' · ' + esc(LV ? (lst === 'tiba' ? LV.arrived : LV.updated) + ' WIB' : T[0][0]) + '</p>';
		var meta = !LV ? esc(o.courier.name) + ' · ' + esc(o.resi)
			: lst === 'tiba' ? 'Tiba ' + esc(LV.arrived) + ' WIB'
			: lst === 'cari' ? '<span class="tf-odx__live"><i></i>LIVE</span> Mencari driver'
			: '<span class="tf-odx__live"><i></i>LIVE</span> Tiba ' + esc(lst === 'jemput' ? '14.30 – 14.45' : LV.eta) + ' WIB';
		return fold('track', ' id="od-track"', LV ? 'i-motorbike' : 'i-truck', 'Lacak Pengiriman', meta, body).replace('tf-odx', 'tf-odx tf-odt' + (LV ? ' tf-odt--live' : ''));
	}

	/* ---------- banner per status ---------- */
	function banner() {
		var b = {
			unpaid: ['warn', 'i-hourglass-high', 'Selesaikan Pembayaran dalam <b class="tf-od__cd" data-od-cd>--:--:--</b>', 'Bayar sebelum ' + o.deadline_t + ' lewat ' + esc(o.pay.method) + '. Pembayaran diproses di halaman Xendit.',
				'<a href="success-checkout.html" class="tf-btn tf-btn--sm">' + ico('i-lock') + ' Bayar sekarang</a>'],
			/* process: tanpa banner (dihapus 7 Des, Rendi: duplikat progres "Diproses" di atas; info resi sudah ada di baris No. resi) */
			ship: ['ship', LV ? 'i-motorbike' : 'i-truck',
				!LV ? 'Pesanan dalam Perjalanan' : { cari: 'Mencari Driver Terdekat', jemput: 'Driver Menuju Lokasi Pengambilan', antar: 'Pesanan Menuju Alamat Anda', tiba: 'Pesanan Tiba' }[lst],
				esc(o.courier.name) + ' · ' + (LV && lst === 'tiba' ? 'diterima ' + esc(LV.arrived_t) : esc(o.courier.eta)) + '. ' + (LV ? 'Booking' : 'Resi') + ' <b>' + esc(o.resi) + '</b>',
				'<a href="' + trackHref() + '" class="tf-btn tf-btn--sm">' + ico('i-map-pin') + (LV && lst !== 'tiba' ? ' Lacak live' : ' Lacak') + '</a>'],
			expired: ['mute', 'i-ban', 'Pesanan Dibatalkan', 'Pembayaran melewati batas waktu (' + o.deadline_t + '), pesanan dibatalkan otomatis. Tidak ada dana yang ditagih.',
				'<a href="cart.html" class="tf-btn tf-btn--sm">Beli lagi</a>'],
			cancelled: ['mute', 'i-ban', 'Pesanan Dibatalkan oleh Anda', 'Dibatalkan ' + esc((o.cancel || {}).at || '') + ' · alasan: ' + esc((o.cancel || {}).reason || '') + '. Tagihan ' + esc(o.pay.method) + ' tidak perlu dibayar; bila sudah terlanjur bayar, dana dikembalikan 3–7 hari kerja.',
				'<a href="cart.html" class="tf-btn tf-btn--sm">Beli lagi</a>']
		}[st];
		if (!b) return claimCard();   /* diproses: tanpa banner; selesai: tanpa banner status, tetapi ada kartu masa klaim */
		return '<div class="tf-od__banner tf-od__banner--' + b[0] + '"><span class="tf-od__bico">' + ico(b[1]) + '</span><div class="tf-od__bt"><strong>' + b[2] + '</strong><p>' + b[3] + '</p></div>' + (b[4] ? '<div class="tf-od__bact">' + b[4] + '</div>' : '') + '</div>';
	}

	/* ---------- masa klaim 1x24 jam setelah diterima (kebijakan pembatalan-transaksi.html) ----------
	   Contoh: waktu terima dari o.steps[4] ("03 Okt, 14.20"); produksi: stock.picking date_done + 24 jam dari server. */
	var BLN = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];
	function parseStep(t) { var m = /^(\d{1,2}) (\w{3}), (\d{2})\.(\d{2})$/.exec(t || ''); if (!m) return null; return new Date(2026, BLN.indexOf(m[2]), +m[1], +m[3], +m[4]); }
	function fmtD(d) { return d.getDate() + ' ' + BLN[d.getMonth()] + ' ' + d.getFullYear() + ', ' + ('0' + d.getHours()).slice(-2) + '.' + ('0' + d.getMinutes()).slice(-2) + ' WIB'; }
	var forceClaim = new URLSearchParams(location.search).get('klaim') === '1';
	function claimWindow() {
		if (LV && lst === 'tiba') { var g = new Date(2026, 9, 15, 14, 41); return { got: g, until: new Date(g.getTime() + 24 * 3600 * 1000), open: true }; }   /* contoh keadaan tiba: masa klaim dianggap masih berjalan */
		var got = parseStep(o.steps[4]); if (!got) return null;
		var until = new Date(got.getTime() + 24 * 3600 * 1000);
		return { got: got, until: until, open: forceClaim || Date.now() <= until.getTime() };
	}
	function claimCard() {
		if (st !== 'done') return '';
		if (L.claim) {
			return '<div class="tf-od__banner tf-od__banner--info"><span class="tf-od__bico">' + ico('i-clipboard-list') + '</span><div class="tf-od__bt"><strong>Klaim ' + esc(L.claim.no) + ' sedang diverifikasi</strong><p>' + esc(L.claim.type) + ' · diajukan ' + esc(L.claim.at) + '. Tim Toffin menghubungi Anda via WhatsApp maksimal 1x24 jam.</p></div></div>';
		}
		var w = claimWindow(); if (!w) return '';
		if (!w.open) return '<div class="tf-od__banner tf-od__banner--mute"><span class="tf-od__bico">' + ico('i-circle-check') + '</span><div class="tf-od__bt"><strong>Pesanan Selesai</strong><p>Masa pengajuan klaim (1x24 jam setelah diterima) berakhir ' + fmtD(w.until) + '. Ada kendala? Hubungi tim Toffin lewat WhatsApp di bawah.</p></div></div>';
		return '<div class="tf-od__banner tf-od__banner--warn"><span class="tf-od__bico">' + ico('i-hourglass-high') + '</span><div class="tf-od__bt"><strong>Periksa Paket Anda Sekarang</strong><p>Klaim barang rusak, kurang, atau tidak sesuai diterima <b>maksimal 1x24 jam</b> sejak diterima, yaitu sampai <b>' + fmtD(w.until) + '</b>. Siapkan video unboxing tanpa jeda.</p></div><div class="tf-od__bact"><button type="button" class="tf-btn tf-btn--sm" data-od-claim>' + ico('i-camera') + ' Ajukan klaim</button></div></div>';
	}
	function openClaim() {
		var w = claimWindow();
		if (!w || !w.open) { window.tfUI.toast('Masa pengajuan klaim sudah berakhir. Hubungi tim Toffin via WhatsApp.', { kind: 'warn', link: { href: 'https://wa.me/6281199833780', label: 'Chat' } }); return; }
		var opt = function (v, l) { return '<option value="' + v + '">' + l + '</option>'; };
		window.tfUI.confirm({
			title: 'Ajukan Klaim Pesanan', icon: 'i-camera', ok: 'Kirim klaim', wide: true,
			text: 'Pesanan <b>' + esc(o.no) + '</b> · diterima ' + fmtD(w.got),
			html: '<label class="tf-ufld"><span>Jenis klaim</span><select data-cl-type><option value="">Pilih jenis klaim</option>' + opt('Barang rusak', 'Barang rusak / cacat') + opt('Jumlah kurang', 'Jumlah kurang dari pesanan') + opt('Barang tidak sesuai', 'Barang tidak sesuai pesanan') + opt('Lainnya', 'Lainnya') + '</select></label>' +
				'<label class="tf-ufld"><span>Keterangan</span><textarea data-cl-desc maxlength="500" placeholder="Jelaskan kondisi barang, nomor seri bila ada, dan bagian yang bermasalah"></textarea></label>' +
				'<label class="tf-uupl" data-cl-upl>' + ico('i-camera') + '<span><strong data-cl-upl-t>Unggah video unboxing</strong><small data-cl-upl-s>MP4/MOV maks. 200 MB, direkam utuh tanpa jeda</small></span><input type="file" accept="video/mp4,video/quicktime" data-cl-video hidden></label>' +
				'<div class="tf-unote">' + ico('i-alert-circle') + '<span>Klaim tanpa video unboxing berpotensi tidak dapat diproses. Video harus dimulai dari paket tersegel sampai barang diperiksa.</span></div>',
			onOk: function (body, api) {
				var type = body.querySelector('[data-cl-type]').value, desc = body.querySelector('[data-cl-desc]').value.trim(), vid = body.querySelector('[data-cl-video]').files[0];
				if (!type) { api.error('Pilih jenis klaim.'); return false; }
				if (desc.length < 10) { api.error('Tulis keterangan minimal 10 karakter.'); return false; }
				if (!vid) { api.error('Unggah video unboxing.'); return false; }
				if (vid.size > 200 * 1024 * 1024) { api.error('Ukuran video lebih dari 200 MB.'); return false; }
				L.claim = { no: 'CL-' + String(Date.now()).slice(-6), type: type, desc: desc, video: vid.name, at: fmtD(new Date()) }; saveLocal();
				render();   /* produksi: POST klaim + unggah video → nomor klaim dari server, email tanda terima klaim */
				window.tfUI.toast('Klaim <b>' + L.claim.no + '</b> diterima. Tim Toffin menghubungi Anda via WhatsApp maksimal 1x24 jam.', { ms: 5000 });
			}
		});
		var upl = document.querySelector('[data-cl-upl]'), vin = upl && upl.querySelector('[data-cl-video]');
		if (vin) vin.addEventListener('change', function () { var f = vin.files[0]; upl.classList.toggle('is-set', !!f); upl.querySelector('[data-cl-upl-t]').textContent = f ? f.name : 'Unggah video unboxing'; upl.querySelector('[data-cl-upl-s]').textContent = f ? Math.round(f.size / 1048576) + ' MB · ganti berkas' : 'MP4/MOV maks. 200 MB, direkam utuh tanpa jeda'; });
	}

	/* ---------- batalkan pesanan (hanya belum dibayar; sesudah bayar lewat CS, kebijakan pembatalan-transaksi.html) ---------- */
	function openCancel() {
		var opt = function (v, chk) { return '<label class="tf-uopt"><input type="radio" name="why" value="' + v + '"' + (chk ? ' checked' : '') + '><span>' + v + '</span></label>'; };
		window.tfUI.confirm({
			title: 'Batalkan Pesanan ' + o.no + '?', danger: true, icon: 'i-ban', ok: 'Batalkan pesanan', cancel: 'Kembali',
			text: 'Pesanan belum dibayar, jadi bisa dibatalkan tanpa biaya. Setelah dibatalkan, tagihan ' + esc(o.pay.method) + ' tidak berlaku dan barang kembali ke stok.',
			html: opt('Ingin mengubah produk atau jumlah', true) + opt('Ingin mengganti alamat atau pengiriman') + opt('Ingin mengganti metode pembayaran') + opt('Berubah pikiran') + opt('Lainnya') +
				'<label class="tf-ufld"><span>Catatan (opsional)</span><input type="text" data-cx-note maxlength="140" placeholder="Misal: akan pesan ulang dengan varian lain"></label>',
			onOk: function (body) {
				var why = body.querySelector('[name=why]:checked');
				L.cancelled = { at: fmtD(new Date()), reason: why ? why.value : 'Lainnya', note: body.querySelector('[data-cx-note]').value.trim() }; saveLocal();
				o.st = 'cancelled'; o.cancel = L.cancelled; st = 'cancelled'; cur = 1;
				render();   /* produksi: action_cancel sale.order + batalkan VA/invoice di Xendit, kirim email "pesanan dibatalkan" */
				window.scrollTo({ top: 0, behavior: 'smooth' });
				window.tfUI.toast('Pesanan <b>' + esc(o.no) + '</b> dibatalkan', { kind: 'info', link: { href: 'cart.html', label: 'Beli lagi' } });
			}
		});
	}

	/* ---------- barang ---------- */
	function item(it, i) {
		var tag = it.fs ? '<span class="tf-coi__tag tf-coi__tag--fs">' + ico('i-bolt') + ' Harga Flash Sale</span>'
			: it.bundle ? '<span class="tf-coi__tag">' + ico('i-package') + ' Paket Bundling</span>'
			: it.gift ? '<span class="tf-coi__tag tf-od__tag--gift">' + ico('i-gift') + ' Dapat bonus</span>'
			: it.old ? '<span class="tf-coi__tag tf-od__tag--disc">' + ico('i-tag') + ' Diskon</span>' : '';   /* produk biasa: tanpa label */
		var unit = '<span>' + it.qty + ' ×</span> <span data-unit>' + rp(it.price) + '</span>' + (it.old ? '<s>' + rp(it.old) + '</s><span class="tf-coi__off">' + Math.round((it.old - it.price) * 100 / it.old) + '%</span>' : '');
		var v = it.bundle ? '<p class="tf-coi__var">' + it.bundle.length + ' produk dalam paket</p>' : it.var ? '<p class="tf-coi__var">' + esc(it.var) + '</p>' : '';
		var toggle = '', subs = '';
		if (it.bundle) {
			toggle = '<button type="button" class="tf-coi__toggle" data-od-toggle aria-expanded="false"><span>Lihat isi paket</span> ' + ico('i-chevron-down') + '</button>';
			subs = '<div class="tf-coi__subs">' + it.bundle.map(function (b) { return '<div class="tf-cosub"><img src="' + b[1] + '" alt="" loading="lazy"><div><p>' + esc(b[0]) + '</p><small>' + (b[2] ? '<span class="tf-cosub__var">' + esc(b[2]) + '</span>' : '') + rp(b[3]) + ' · 1 pcs</small></div></div>'; }).join('') + '</div>';
		}
		if (it.gift) subs = '<div class="tf-coi__subs tf-coi__subs--gift"><p class="tf-coi__giftlbl">' + ico('i-gift') + ' Bonus Produk</p>' + it.gift.map(function (g) { return '<div class="tf-cosub"><img src="' + g[1] + '" alt="" loading="lazy"><div><p>' + esc(g[0]) + '</p><small>1 pcs</small></div><span class="tf-cosub__free">Gratis</span></div>'; }).join('') + '</div>';
		var href = it.href || 'detail-produk.html';
		return '<article class="tf-coi' + (it.fs ? ' is-fs' : '') + '"><a href="' + href + '" class="tf-coi__thumb"><img src="' + it.img + '" alt="' + esc(it.name) + '" loading="lazy"></a>' +
			'<div class="tf-coi__info">' + tag + '<h3 class="tf-coi__name"><a href="' + href + '">' + esc(it.name) + '</a></h3>' + v + '<p class="tf-coi__unit">' + unit + '</p>' + toggle + '</div>' +
			'<div class="tf-coi__total">' + rp(it.price * it.qty) + '</div>' + subs + '</article>';
	}

	/* ---------- rincian pembayaran ---------- */
	function payment() {
		var paid = st !== 'unpaid' && st !== 'expired';
		var row = function (l, v, cls) { return '<div class="tf-sum__row' + (cls ? ' ' + cls : '') + '"><span>' + l + '</span><span>' + v + '</span></div>'; };
		var rows = row('Total harga (' + sum.count + ' barang)', rp(sum.gross)) +
			(sum.disc ? row('Diskon produk', '−' + rp(sum.disc), 'is-disc') : '') +
			row('Ongkos kirim', f.ship ? rp(f.ship) : 'Gratis') +
			(f.ins ? row('Asuransi pengiriman', rp(f.ins)) : '') +
			row('Biaya packing', rp(f.pack)) +
			(f.admin ? row('Biaya admin', rp(f.admin)) : '') +
			(f.voucher ? row('Kupon <b class="tf-od__code">' + esc(f.voucher.code) + '</b>', '−' + rp(f.voucher.amt), 'is-disc') : '') +
			(f.points ? row('Toffin Point', '−' + rp(f.points), 'is-disc') : '');
		var save = sum.disc + (f.voucher ? f.voucher.amt : 0) + f.points;
		var tax = o.tax ? '<div class="tf-od__tax">' + ico('i-file-invoice') + '<span><strong>Faktur Pajak</strong><small>' + esc(DATA.tax.name) + ' · NPWP ' + DATA.tax.npwp + '</small><em>' +
			(st === 'done' ? 'Sudah dikirim ke email' : paid ? 'Dikirim ke email setelah pesanan selesai' : st === 'unpaid' ? 'Diterbitkan setelah pembayaran' : 'Tidak diterbitkan') + '</em></span></div>' : '';
		var earn = (st === 'expired' || st === 'cancelled') ? '' : '<p class="tf-cosum__earn">' + ico('i-tpoint') + (st === 'done' ? ' <b>' + num(sum.earn) + '</b> Toffin Point sudah masuk ke akun' : ' Dapat <b>' + num(sum.earn) + '</b> Toffin Point setelah pesanan selesai') + '</p>';
		var acts = {
			unpaid: '<a href="success-checkout.html" class="tf-btn">' + ico('i-lock') + ' Bayar sekarang</a><button type="button" class="tf-od__btn tf-od__btn--danger" data-od-cancel>' + ico('i-ban') + ' Batalkan pesanan</button>',
			process: '<a href="invoice.html?so=' + encodeURIComponent(o.no) + '" class="tf-od__btn">' + ico('i-download') + ' Unduh invoice</a>',
			/* dikirim: tanpa tombol Lacak di sini (dihapus 7 Des, Rendi) — lacak sudah ada di banner & section #od-track */
			ship: '<a href="invoice.html?so=' + encodeURIComponent(o.no) + '" class="tf-od__btn">' + ico('i-download') + ' Unduh invoice</a>',
			done: '<a href="cart.html" class="tf-btn">Beli lagi</a><a href="invoice.html?so=' + encodeURIComponent(o.no) + '" class="tf-od__btn">' + ico('i-download') + ' Unduh invoice</a>',
			expired: '<a href="cart.html" class="tf-btn">Beli lagi</a>',
			cancelled: '<a href="cart.html" class="tf-btn">Beli lagi</a>'
		}[st];
		return '<div class="tf-co__card tf-sum"><h2 class="tf-sum__title">Rincian Pembayaran</h2>' +
			'<div class="tf-od__pm"><img src="images/payment/' + o.pay.logo + '.svg" alt=""><span><strong>' + esc(o.pay.method) + '</strong><small>' + (paid ? 'Dibayar ' + o.pay.paid : (st === 'unpaid' ? 'Bayar sebelum ' : st === 'cancelled' ? 'Dibatalkan, batas bayar ' : 'Batas bayar ') + o.deadline_t.replace(' 2026', '').replace(' WIB', '')) + '</small></span></div>' +
			'<div class="tf-sum__rows">' + rows + '</div>' +
			'<div class="tf-sum__total"><span>' + (paid ? 'Total dibayar' : 'Total tagihan') + '</span><strong>' + rp(sum.total) + '</strong></div>' +
			(save && st !== 'expired' && st !== 'cancelled' ? '<div class="tf-sum__save"><span>' + ico('i-bolt') + ' Anda hemat</span><strong>' + rp(save) + '</strong></div>' : '') + earn + tax +
			'<div class="tf-od__acts">' + acts + '</div></div>' +
			'<a href="https://wa.me/6281199833780?text=' + encodeURIComponent('Halo Toffin, saya butuh bantuan untuk pesanan ' + o.no) + '" target="_blank" rel="noopener noreferrer" class="tf-co__card tf-co__help">' + ico('i-brand-whatsapp') + '<span><strong>Ada Kendala dengan Pesanan?</strong> Chat tim Toffin via WhatsApp.</span></a>';
	}

	/* ---------- rakit ---------- */
	function render() {
		var resi = o.resi ? '<b class="tf-od__mono">' + esc(o.resi) + '</b>' + copyBtn(o.resi, 'nomor resi') : '<span class="tf-od__muted">' + (st === 'expired' || st === 'cancelled' ? '–' : 'Muncul setelah pesanan dikirim') + '</span>';
		$('[data-od-root]', root).innerHTML =
			'<section class="tf-co__card tf-od__top">' +
				'<div class="tf-od__head"><div class="tf-od__id"><small>No. pesanan</small><h1><span>' + esc(o.no) + '</span>' + copyBtn(o.no, 'nomor pesanan') + '</h1>' +
				'<p>Dipesan ' + o.created + ' WIB · Distributor <b>' + esc(o.dist) + '</b></p></div><span class="tf-ostat tf-ostat--' + st + '">' + ST[st] + '</span></div>' +
				steps() +
			'</section>' + banner() +
			'<div class="tf-co__grid"><div class="tf-co__main">' +
				'<section class="tf-co__card tf-od__ship">' +
					'<header class="tf-co__chead"><span class="tf-ship__store">' + ico('i-building-store') + esc(o.dist) + '</span></header>' +
					'<div class="tf-ship__dest"><span class="tf-ship__destico">' + ico('i-map-pin') + '</span><div class="tf-ship__destt"><small>Kirim ke · ' + esc(A.label) + '</small>' +
						'<div class="tf-od__addr"><strong>' + esc(A.name) + '</strong> <span>' + esc(A.phone) + '</span><p>' + esc(A.line) + ', ' + esc(A.city) + '</p></div></div></div>' +
					'<dl class="tf-od__info">' +
						'<div><dt>' + ico('i-truck') + ' Ekspedisi</dt><dd><b>' + esc(o.courier.name) + '</b> <span class="tf-od__muted">· ' + esc(o.courier.type) + ' · ' + esc(o.courier.eta) + '</span></dd></div>' +
						'<div><dt>' + ico('i-package') + (LV ? ' No. booking' : ' No. resi') + '</dt><dd>' + resi + '</dd></div>' +   /* tautan "Lacak" di sini dihapus 7 Des (Rendi): sudah ada di banner & section #od-track */
						(o.note ? '<div><dt>' + ico('i-note') + ' Catatan</dt><dd>' + esc(o.note) + '</dd></div>' : '') +
					'</dl>' +
				'</section>' + trackSection() +
				fold('items', '', 'i-shopping-bag', 'Produk Dipesan', sum.count + ' barang',
					'<div class="tf-ship__items">' + o.items.map(item).join('') + '</div>',
					'<footer class="tf-ship__foot">' +
						'<div class="tf-ship__frow tf-ship__frow--sub"><span>Subtotal (' + sum.count + ' barang)</span><strong>' + rp(sum.sub) + '</strong></div>' +
						'<div class="tf-ship__frow"><span>Ongkos kirim</span><strong' + (f.ship ? '' : ' class="is-free"') + '>' + (f.ship ? rp(f.ship) : 'Gratis') + '</strong></div>' +
						(f.ins ? '<div class="tf-ship__frow"><span>Asuransi pengiriman</span><strong>' + rp(f.ins) + '</strong></div>' : '') +
						'<div class="tf-ship__frow"><span>Biaya packing</span><strong>' + rp(f.pack) + '</strong></div>' +
					'</footer>') +
			'</div><aside class="tf-co__aside">' + payment() + '</aside></div>';
		tick(); liveMap();
	}

	/* hitung mundur batas bayar */
	var cdTimer;
	function tick() {
		var el = $('[data-od-cd]'); clearTimeout(cdTimer);
		if (!el || !o.deadline) return;
		var s = Math.max(0, Math.floor((new Date(o.deadline) - new Date()) / 1000));
		el.textContent = [Math.floor(s / 3600), Math.floor(s / 60) % 60, s % 60].map(function (n) { return ('0' + n).slice(-2); }).join(':');
		if (s > 0) cdTimer = setTimeout(tick, 1000);
	}

	function foldSet(sec, want) {
		if (!sec) return;
		var key = sec.getAttribute('data-odx'), open = want === undefined ? !sec.classList.contains('is-open') : want;
		OPEN[key] = open; sec.classList.toggle('is-open', open);
		var b = $('.tf-odx__btn', sec); b.setAttribute('aria-expanded', open);
		b.setAttribute('aria-label', (open ? 'Ciutkan ' : 'Buka ') + $('h2', sec).textContent.trim());
		if (open && key === 'track' && LV) { if (lmap) { lmap.invalidateSize(); liveFit(); } else liveMap(); }   /* peta dibuat saat pertama terlihat */
	}
	function goTrack() {
		var tk = $('#od-track'); if (!tk) return;
		foldSet(tk, true);
		tk.scrollIntoView({ behavior: 'smooth', block: 'start' });
	}

	document.addEventListener('click', function (e) {
		var c = e.target.closest('[data-od-copy]');
		if (c) {
			var lbl = c.querySelector('span'), done = function () { c.classList.add('is-done'); lbl.textContent = 'Tersalin'; say(c.getAttribute('data-od-copy-l').replace(/^./, function (m) { return m.toUpperCase(); }) + ' disalin'); setTimeout(function () { c.classList.remove('is-done'); lbl.textContent = 'Salin'; }, 1600); };
			if (navigator.clipboard) navigator.clipboard.writeText(c.getAttribute('data-od-copy')).then(done, done); else done();
			return;
		}
		var hd = e.target.closest('[data-odx-toggle]');
		if (hd && !e.target.closest('a, [data-od-copy]')) { foldSet(hd.closest('[data-odx]')); return; }
		var lk = e.target.closest('a[href="#od-track"]');
		if (lk) { e.preventDefault(); goTrack(); return; }
		if (e.target.closest('[data-od-cancel]')) { openCancel(); return; }
		if (e.target.closest('[data-odl-fit]')) { liveFit(); return; }
		var mr = e.target.closest('[data-odt-more]');
		if (mr) { var lst = mr.closest('.tf-odt'), op = lst.classList.toggle('is-all');   /* is-open milik buka/tutup section */ mr.setAttribute('aria-expanded', op); mr.querySelector('span').textContent = op ? 'Sembunyikan' : 'Lihat ' + $$('.is-more', lst).length + ' riwayat lainnya'; return; }
		if (e.target.closest('[data-od-claim]')) { openClaim(); return; }
		var t = e.target.closest('[data-od-toggle]');
		if (t) { var it = t.closest('.tf-coi'), open = it.classList.toggle('is-open'); t.setAttribute('aria-expanded', open); t.querySelector('span').textContent = open ? 'Sembunyikan isi paket' : 'Lihat isi paket'; return; }
	});

	render();
	if (location.hash === '#od-track') setTimeout(goTrack, 150);   /* dari Akun saya › "Lacak live" */
	if (forceClaim && st === 'done' && !L.claim) setTimeout(openClaim, 300);   /* tautan ?klaim=1 (mis. dari email pesanan tiba) */
})();
