/* =====================================================================
   Toffin v2 · tf-auth.js — halaman masuk: tampilkan/sembunyikan sandi,
   validasi ringan, status sibuk tombol, modal lupa sandi. Tanpa jQuery
   (modal dibuka Bootstrap lewat data-toggle). Pengiriman nyata = backend.
   ===================================================================== */
/* ---------- pesan salah per kolom (dipakai semua form di berkas ini) ----------
   Kalimat seragam dengan form alamat, NPWP, dan profil: kosong = "… wajib diisi." / "Pilih …."; salah format = cara memperbaikinya.
   Validasi bawaan browser dimatikan lewat novalidate di <form>. */
var tfAuErr = (function () {
	'use strict';
	var NAMES = { name: 'Nama sesuai KTP', company_name: 'Nama sesuai NPWP', name2: 'Nama non-korporat', mobile: 'Nomor handphone', street: 'Alamat', password: 'Kata sandi', confirm_password: 'Konfirmasi sandi' };
	var PICK = { state_id: 'Pilih provinsi.', kabupaten_id: 'Pilih kota / kabupaten.', kecamatan_id: 'Pilih kecamatan.', kelurahan_id: 'Pilih kelurahan.' };
	/* nomor HP: aturan sama dengan phoneOk di tf-addrform.js (berkas itu tidak dimuat di halaman masuk/daftar) */
	function phoneOk(v) { var n = v.replace(/\D/g, ''); return /^\+?[\d\s()-]+$/.test(v) && /^(0|62)/.test(n) && n.length >= 9 && n.length <= 14; }
	/* pesan untuk satu isian; '' = benar. pass = isi kata sandi (untuk kolom konfirmasi) */
	function message(i, pass) {
		var v = /password/.test(i.name) ? i.value : i.value.trim();   /* kata sandi dibandingkan apa adanya, termasuk spasi */
		if (i.name === 'npwp') return /^\d{16}$/.test(v) ? '' : 'No. NPWP harus 16 digit angka. NPWP badan usaha 15 digit: tambahkan 0 di depan.';
		if (!v) return PICK[i.name] || (i.type === 'email' ? 'Alamat email' : NAMES[i.name] || 'Kolom ini') + ' wajib diisi.';
		if (i.type === 'email' && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v)) return 'Email tidak valid. Contoh: nama@email.com.';
		if (i.name === 'mobile' && !phoneOk(v)) return 'Nomor tidak valid. Contoh: 0812 3456 7890.';
		if (i.minLength > 0 && v.length < i.minLength) return 'Kata sandi minimal ' + i.minLength + ' karakter.';
		if (i.hasAttribute('data-au-confirm') && v !== pass) return 'Konfirmasi sandi tidak sama.';
		return '';
	}
	/* tandai / bersihkan kolom; teks '' = bersih. Mengembalikan true bila salah */
	function mark(f, text) {
		var i = f.querySelector('input:not([type=hidden]),select,textarea'), em = f.querySelector('.au-field__err');
		f.classList.toggle('is-invalid', !!text);
		if (i) { if (text) i.setAttribute('aria-invalid', 'true'); else i.removeAttribute('aria-invalid'); }
		if (text) { if (!em) { em = document.createElement('span'); em.className = 'au-field__err'; f.appendChild(em); } em.textContent = text; }
		return !!text;
	}
	return { message: message, mark: mark };
}());

(function () {
	'use strict';
	/* halaman tujuan setelah masuk (login.html?next=checkout.html…) disimpan selama sesi, supaya pengguna yang mendaftar atau
	   mengaktifkan akun di tengah checkout tetap kembali ke checkout. Hanya path .html di situs sendiri; dibuang bila
	   halaman masuk dibuka dari luar alur pendaftaran. Produksi: parameter redirect Odoo, divalidasi server. */
	var NEXT_OK = /^[a-z0-9-]+\.html(\?[^#]*)?$/i;
	function nextPage() {
		var n = new URLSearchParams(location.search).get('next');
		try {
			if (n && NEXT_OK.test(n)) sessionStorage.setItem('tfNext', n);
			else if (!/[?&]aktif=1/.test(location.search) && !/\/(login|register|otp|check-email|existing-user)\.html/.test(document.referrer)) sessionStorage.removeItem('tfNext');
			n = sessionStorage.getItem('tfNext');
		} catch (err) {}
		return n && NEXT_OK.test(n) ? n : '';
	}
	document.querySelectorAll('[data-au-eye]').forEach(function (b) {
		b.addEventListener('click', function () {
			var inp = b.parentElement.querySelector('input'), show = inp.type === 'password';
			inp.type = show ? 'text' : 'password'; b.setAttribute('aria-pressed', show); b.setAttribute('aria-label', show ? 'Sembunyikan kata sandi' : 'Tampilkan kata sandi');
			b.querySelector('use').setAttribute('href', show ? '#i-eye-off' : '#i-eye');
		});
	});
	function validate(form) {
		var first = null;
		form.querySelectorAll('.au-field').forEach(function (f) {
			var inp = f.querySelector('input'); if (tfAuErr.mark(f, tfAuErr.message(inp)) && !first) first = inp;
		});
		if (first) first.focus();
		return !first;
	}
	document.querySelectorAll('[data-au-form]').forEach(function (form) {
		var next = nextPage(), inactive = form.querySelector('[data-au-alert=inactive]');
		form.addEventListener('input', function (e) { var f = e.target.closest('.au-field'); if (f) tfAuErr.mark(f, ''); form.querySelector('[data-au-alert]').hidden = true; inactive.hidden = true; });
		form.addEventListener('submit', function (e) {
			e.preventDefault(); if (!validate(form)) return;
			var btn = form.querySelector('.au-submit'); btn.classList.add('is-busy');
			/* contoh: email berisi "belum" = akun belum aktif → ajakan aktivasi, emailnya dibawa ke check-email.html.
			   Produksi: tampilkan hanya bila kata sandi benar, supaya orang lain tidak bisa menebak email yang terdaftar. */
			var v = form.querySelector('[name=login]').value.trim();
			if (/belum/i.test(v)) { try { sessionStorage.setItem('tfActivate', v); } catch (err) {} setTimeout(function () { btn.classList.remove('is-busy'); inactive.hidden = false; }, 900); return; }
			/* contoh: ada halaman tujuan (sesi berakhir saat bayar) atau akun baru diaktifkan → dianggap berhasil masuk.
			   Produksi: server memvalidasi, lalu redirect ke next (hanya path di domain sendiri). */
			if (next || /[?&]aktif=1/.test(location.search)) { setTimeout(function () { try { sessionStorage.removeItem('tfNext'); } catch (err) {} location.href = next || 'index.html?auth=in'; }, 900); return; }
			/* contoh: tanpa backend, tampilkan pesan gagal setelah jeda */
			setTimeout(function () { btn.classList.remove('is-busy'); form.querySelector('[data-au-alert]').hidden = false; }, 900);
		});
	});
	/* lupa sandi: setelah tautan terkirim, isian & tombolnya diganti satu tombol "Masuk" yang menutup modal (kembali ke form masuk,
	   email ikut terisi). Dibuka lagi lewat "Lupa sandi?" = mulai dari awal. */
	document.querySelectorAll('[data-au-reset]').forEach(function (form) {
		var sent = form.querySelector('[data-au-sent]'), back = form.querySelector('[data-au-back]'), mail = form.querySelector('input');
		function step(done) { form.querySelectorAll('[data-au-ask]').forEach(function (x) { x.hidden = done; }); sent.hidden = back.hidden = !done; }
		back.addEventListener('click', function () { var l = document.querySelector('[data-au-form] [name=login]'); if (l) { l.value = mail.value.trim(); l.dispatchEvent(new Event('input', { bubbles: true })); } });
		document.querySelectorAll('[data-target="#au-reset"]').forEach(function (a) { a.addEventListener('click', function () { form.reset(); tfAuErr.mark(mail.closest('.au-field'), ''); step(false); }); });
		mail.addEventListener('input', function () { tfAuErr.mark(mail.closest('.au-field'), ''); });
		form.addEventListener('submit', function (e) {
			e.preventDefault(); if (!validate(form)) return;
			sent.querySelector('[data-au-sent-mail]').textContent = mail.value.trim(); step(true); back.focus();
		});
	});
}());

/* ---------- daftar (register.html) ---------- */
(function () {
	'use strict';
	var form = document.querySelector('[data-au-register]');
	if (!form) return;
	/* tipe akun: tampilkan blok Individu / Korporat, kolom di blok tersembunyi tidak wajib */
	function syncType() {
		var t = form.querySelector('[data-au-type]:checked').value;
		form.querySelectorAll('[data-au-when]').forEach(function (g) {
			var on = g.getAttribute('data-au-when') === t; g.hidden = !on;
			g.querySelectorAll('input,select,textarea').forEach(function (i) { i.disabled = !on; });
		});
	}
	form.querySelectorAll('[data-au-type]').forEach(function (r) { r.addEventListener('change', syncType); }); syncType();
	/* NPWP: hanya angka, maks. 16 digit (sama dengan Akun saya & checkout) */
	form.querySelector('[name=npwp]').addEventListener('input', function () { var c = this.value.replace(/\D/g, '').slice(0, 16); if (c !== this.value) this.value = c; });
	/* wilayah berantai (contoh data; di backend dari Odoo) */
	var REG = { 'Jakarta': { 'Jakarta Utara': { 'Penjaringan': ['Pluit', 'Penjaringan', 'Kapuk Muara'], 'Kelapa Gading': ['Kelapa Gading Barat', 'Kelapa Gading Timur'] }, 'Jakarta Selatan': { 'Kebayoran Baru': ['Senayan', 'Gunung', 'Melawai'] } }, 'Jawa Barat': { 'Bandung': { 'Coblong': ['Dago', 'Lebak Gede'], 'Sukajadi': ['Pasteur', 'Sukawarna'] }, 'Bogor': { 'Bogor Tengah': ['Pabaton', 'Sempur'] } }, 'Jawa Timur': { 'Surabaya': { 'Gubeng': ['Airlangga', 'Gubeng'], 'Tegalsari': ['Tegalsari', 'Kedungdoro'] } } };
	var prov = form.querySelector('[data-au-prov]'), kab = form.querySelector('[data-au-kab]'), kec = form.querySelector('[data-au-kec]'), kel = form.querySelector('[data-au-kel]');
	function fill(sel, items, first) { sel.innerHTML = '<option value="">' + first + '</option>' + items.map(function (x) { return '<option value="' + x + '">' + x + '</option>'; }).join(''); sel.disabled = !items.length; }
	prov.addEventListener('change', function () { var d = REG[prov.value] || {}; fill(kab, Object.keys(d), Object.keys(d).length ? 'Pilih kota / kabupaten' : 'Pilih provinsi dulu'); fill(kec, [], 'Pilih kota dulu'); fill(kel, [], 'Pilih kecamatan dulu'); });
	kab.addEventListener('change', function () { var d = (REG[prov.value] || {})[kab.value] || {}; fill(kec, Object.keys(d), 'Pilih kecamatan'); fill(kel, [], 'Pilih kecamatan dulu'); });
	kec.addEventListener('change', function () { var d = ((REG[prov.value] || {})[kab.value] || {})[kec.value] || []; fill(kel, d, 'Pilih kelurahan'); });
	/* kekuatan sandi */
	var pw = form.querySelector('[data-au-strength]'), meter = form.querySelector('[data-au-meter]'), mtxt = form.querySelector('[data-au-meter-txt]');
	var LBL = ['Gunakan huruf besar, angka, dan simbol.', 'Lemah', 'Cukup', 'Kuat', 'Sangat kuat'];
	pw.addEventListener('input', function () {
		var v = pw.value, n = 0; if (v.length >= 8) n++; if (/[A-Z]/.test(v)) n++; if (/\d/.test(v)) n++; if (/[^\w\s]/.test(v)) n++;
		if (!v) n = 0; meter.setAttribute('data-level', n); mtxt.textContent = LBL[n];
	});
	/* dari alur Existing User (otp.html → register.html?existing=1): catatan hijau + isi data kontak contoh */
	var ctc = {};
	if (/[?&]existing=1/.test(location.search)) {
		var note = form.parentElement.querySelector('[data-au-existing-note]'), link = form.parentElement.querySelector('a.au-notice');
		try { ctc = JSON.parse(sessionStorage.getItem('tfExisting') || '{}'); } catch (err) {}
		if (note) note.hidden = false; if (link) link.hidden = true;
		if (ctc.type === 'company') { form.querySelector('[data-au-type][value=company]').checked = true; syncType(); }
		function set(n, v) { var i = form.querySelector('[name=' + n + ']'); if (i && v) i.value = v; }
		set(ctc.type === 'company' ? 'name2' : 'name', ctc.name); set(ctc.type === 'company' ? 'login' : 'login2', ctc.email); set('company_name', ctc.company_name); set('mobile', /•/.test(ctc.mobile || '') ? '' : ctc.mobile);   /* nomor tersamar tidak diisi; pengguna mengetik ulang */ set('street', ctc.street); set('zip_code', ctc.zip);
	}
	/* tooltip label */
	form.querySelectorAll('.au-tip__btn').forEach(function (b) { b.addEventListener('click', function (e) { e.preventDefault(); e.stopPropagation(); b.parentElement.classList.toggle('is-open'); }); });
	document.addEventListener('click', function () { form.querySelectorAll('.au-tip.is-open').forEach(function (t) { t.classList.remove('is-open'); }); });
	/* peta: simpan koordinat contoh, tandai status */
	var mapBox = form.querySelector('[data-au-map]'), mapStatus = form.querySelector('[data-au-map-status]');
	/* peta Leaflet (OSM): dibuat saat modal pertama kali dibuka; pin tetap di tengah; alamat diperbarui saat peta berhenti digeser */
	var mapEl = document.querySelector('[data-au-leaflet]'), mapName = document.querySelector('[data-au-map-name]'), mapCoord = document.querySelector('[data-au-map-coord]'), pinEl = document.querySelector('.au-mapframe__pin');
	var map = null, cur = { lat: -6.1260, lng: 106.7920, name: 'Pluit, Penjaringan, Jakarta Utara' }, geoTimer = null, geoSeq = 0;
	function shortName(a) {   /* dari hasil Nominatim: jalan · kelurahan/kecamatan · kota */
		if (!a) return '';
		var kota = (a.city_district && /^Jakarta/.test(a.city_district)) ? a.city_district : (a.city || a.town || a.county || a.state);   /* Jakarta: pakai kota administrasi, bukan nama provinsi yang panjang */
		var parts = [a.road || a.pedestrian || a.building || a.amenity, a.village || a.suburb || a.neighbourhood, kota];
		return parts.filter(Boolean).filter(function (v, i, arr) { return arr.indexOf(v) === i; }).join(', ');
	}
	function photonName(p) {   /* fallback Photon (komoot): street · district · city */
		if (!p) return '';
		return [p.street || p.name, p.district || p.locality, p.city || p.county || p.state].filter(Boolean).filter(function (v, i, a) { return a.indexOf(v) === i; }).join(', ');
	}
	function reverse(lat, lng) {
		var seq = ++geoSeq; mapName.textContent = 'Mencari alamat…'; mapCoord.textContent = 'Geser peta sampai pin tepat di lokasi Anda';
		function done(name) { if (seq !== geoSeq) return; cur = { lat: lat, lng: lng, name: name || 'Titik dipilih' }; mapName.textContent = cur.name; }
		/* utama: Nominatim (OSM); bila 403/gagal → Photon (komoot), keduanya gratis tanpa kunci */
		fetch('https://nominatim.openstreetmap.org/reverse?format=jsonv2&lat=' + lat + '&lon=' + lng + '&zoom=18&accept-language=id&email=info@toffin.id', { headers: { 'Accept': 'application/json' } })
			.then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); })
			.then(function (d) { done(shortName(d.address) || d.display_name); })
			.catch(function () {
				fetch('https://photon.komoot.io/reverse?lon=' + lng + '&lat=' + lat)
					.then(function (r) { return r.json(); })
					.then(function (d) { done(photonName(d.features && d.features[0] && d.features[0].properties)); })
					.catch(function () { done(''); });
			});
	}
	function ensureMap() {
		if (map || !window.L || !mapEl) return;
		map = L.map(mapEl, { zoomControl: true, attributionControl: true }).setView([cur.lat, cur.lng], 16);
		/* ubin: Esri World Street Map (gratis, tanpa kunci, longgar soal Referer) sebagai utama; bila gagal (403/jaringan)
		   otomatis ganti ke tile.openstreetmap.org. CARTO tidak dipakai: kini butuh API key (watermark). */
		var tiles = L.tileLayer('https://server.arcgisonline.com/ArcGIS/rest/services/World_Street_Map/MapServer/tile/{z}/{y}/{x}', { maxZoom: 19, attribution: 'Tiles &copy; Esri' }).addTo(map), tileErr = 0;
		tiles.on('tileerror', function () { if (++tileErr === 3) { map.removeLayer(tiles); L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', { maxZoom: 19, attribution: '&copy; OpenStreetMap' }).addTo(map); } });
		mapEl._auMap = map;   /* kait untuk pengujian */
		map.on('movestart', function () { if (pinEl) pinEl.classList.add('is-moving'); });
		map.on('moveend', function () { if (pinEl) pinEl.classList.remove('is-moving'); var c = map.getCenter(); clearTimeout(geoTimer); geoTimer = setTimeout(function () { reverse(+c.lat.toFixed(5), +c.lng.toFixed(5)); }, 350); });
	}
	function mapGo(lat, lng) { ensureMap(); if (map) map.setView([lat, lng], 17); }
	if (window.jQuery) { jQuery('#au-map').on('shown.bs.modal', function () { ensureMap(); if (map) map.invalidateSize(); }); }
	var loc = document.querySelector('[data-au-map-locate]');
	if (loc) loc.addEventListener('click', function () {
		if (!navigator.geolocation) return; loc.disabled = true;
		navigator.geolocation.getCurrentPosition(function (p) { loc.disabled = false; mapGo(p.coords.latitude, p.coords.longitude); }, function () { loc.disabled = false; }, { enableHighAccuracy: true, timeout: 8000 });
	});
	var q = document.querySelector('[data-au-map-q]');
	if (q) q.addEventListener('keydown', function (e) {
		if (e.key !== 'Enter') return; e.preventDefault(); var v = q.value.trim(); if (!v) return;
		fetch('https://nominatim.openstreetmap.org/search?format=jsonv2&limit=1&countrycodes=id&accept-language=id&email=info@toffin.id&q=' + encodeURIComponent(v), { headers: { 'Accept': 'application/json' } })
			.then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); })
			.then(function (d) { if (d && d[0]) mapGo(+d[0].lat, +d[0].lon); else mapName.textContent = 'Alamat tidak ditemukan'; })
			.catch(function () {   /* fallback Photon */
				fetch('https://photon.komoot.io/api/?limit=1&lat=-6.2&lon=106.8&q=' + encodeURIComponent(v)).then(function (r) { return r.json(); })
					.then(function (d) { var f = d.features && d.features[0]; if (f) mapGo(f.geometry.coordinates[1], f.geometry.coordinates[0]); else mapName.textContent = 'Alamat tidak ditemukan'; }).catch(function () {});
			});
	});
	document.querySelectorAll('[data-au-map-save]').forEach(function (b) { b.addEventListener('click', function () {
		if (map) { var c = map.getCenter(); cur.lat = +c.lat.toFixed(6); cur.lng = +c.lng.toFixed(6); }
		form.querySelector('[name=partner_latitude]').value = cur.lat; form.querySelector('[name=partner_longitude]').value = cur.lng;
		mapBox.classList.add('is-set'); mapBox.classList.remove('is-invalid'); mapStatus.textContent = cur.name;
	}); });
	/* validasi & kirim */
	var bad = tfAuErr.mark;
	form.addEventListener('input', function (e) { var f = e.target.closest('.au-field, .au-check'); if (f) { if (f.classList.contains('au-check')) f.classList.remove('is-invalid'); else bad(f, ''); } form.querySelectorAll('[data-au-alert]').forEach(function (a) { a.hidden = true; }); });
	form.addEventListener('submit', function (e) {
		e.preventDefault(); var ok = true, first = null; form.querySelectorAll('[data-au-alert]').forEach(function (a) { a.hidden = true; });
		form.querySelectorAll('.au-field').forEach(function (f) {
			var i = f.querySelector('input,select,textarea'); if (!i || i.disabled || !i.required) { bad(f, ''); return; }
			if (bad(f, tfAuErr.message(i, pw.value))) { ok = false; first = first || f; }
		});
		/* tandai lokasi wajib */
		if (bad(mapBox, form.querySelector('[name=partner_latitude]').value ? '' : 'Lokasi di peta wajib ditandai.')) { ok = false; first = first || mapBox; }
		var agree = form.querySelector('[data-au-agree]'), agreeBox = agree.closest('.au-check'); agreeBox.classList.toggle('is-invalid', !agree.checked); if (!agree.checked) { ok = false; first = first || agreeBox; }
		form.querySelector('[data-au-alert]').hidden = ok;
		if (!ok) { var fi = first.querySelector('input:not([type=hidden]),select,textarea,.au-mapbtn'); if (fi) fi.focus({ preventScroll: true }); first.scrollIntoView({ behavior: 'smooth', block: 'center' }); return; }
		var btn = form.querySelector('.au-submit'); btn.classList.add('is-busy');
		var em = form.querySelector('[name=login]:not(:disabled), [name=login2]:not(:disabled)'); try { if (em) sessionStorage.setItem('tfActivate', em.value.trim()); } catch (err) {}   /* ditampilkan di otp.html; juga mengisi check-email.html & login.html */
		/* Daftar baru → OTP. Existing User yang emailnya sudah lolos OTP dan tidak diganti → langsung aktif, tanpa OTP kedua.
		   check-email.html hanya untuk pengguna yang melewatkan OTP (dari halaman masuk).
		   Produksi: server yang menentukan (status verifikasi disimpan di sesi server, bukan di klien). */
		var verified = ctc.verified && em && ctc.email && em.value.trim().toLowerCase() === ctc.email.toLowerCase();
		/* email sudah terdaftar. Contoh: berisi "belum" = terdaftar tapi belum aktif, berisi "aktif" = sudah aktif (sama dengan check-email.html).
		   Produksi: jawaban server saat form dikirim. */
		var dup = verified || !em ? '' : /belum/i.test(em.value) ? 'inactive' : /aktif/i.test(em.value) ? 'active' : '';
		if (dup) { setTimeout(function () { btn.classList.remove('is-busy'); bad(em.closest('.au-field'), 'Email ini sudah terdaftar.'); form.querySelector('[data-au-alert=' + dup + ']').hidden = false; }, 900); return; }
		setTimeout(function () { btn.classList.remove('is-busy'); location.href = verified ? 'login.html?aktif=1' : 'otp.html?flow=daftar'; }, 900);
	});
}());

/* ---------- existing user (existing-user.html) ---------- */
(function () {
	'use strict';
	var form = document.querySelector('[data-au-existing]');
	if (!form) return;
	var card = form.closest('.au-card'), matches = document.querySelector('[data-au-matches]'), alert = form.querySelector('[data-au-alert]');
	var mail = form.querySelector('[name=email]'), field = mail.closest('.au-field'), branchBox = form.querySelector('[data-au-branch]');
	/* tooltip label (sama dengan daftar) */
	form.querySelectorAll('.au-tip__btn').forEach(function (b) { b.addEventListener('click', function (e) { e.preventDefault(); e.stopPropagation(); b.parentElement.classList.toggle('is-open'); }); });
	document.addEventListener('click', function () { form.querySelectorAll('.au-tip.is-open').forEach(function (t) { t.classList.remove('is-open'); }); });
	form.addEventListener('input', function () { tfAuErr.mark(field, ''); branchBox.classList.remove('is-invalid'); alert.hidden = true; });
	form.addEventListener('change', function () { branchBox.classList.remove('is-invalid'); alert.hidden = true; });
	function show(step2) {
		form.hidden = step2; matches.hidden = !step2;
		card.scrollIntoView({ behavior: 'smooth', block: 'start' });
	}
	form.addEventListener('submit', function (e) {
		e.preventDefault();
		var v = mail.value.trim(), picked = form.querySelector('[name=instance_id]:checked');
		var badMail = tfAuErr.mark(field, tfAuErr.message(mail));
		branchBox.classList.toggle('is-invalid', !picked);
		if (badMail) mail.focus();
		if (badMail || !picked) return;
		var btn = form.querySelector('.au-submit'); btn.classList.add('is-busy');
		/* contoh tanpa backend: email berisi "baru" dianggap tidak ditemukan; selainnya menampilkan kontak contoh.
		   Produksi: POST /apiv2/existing-user {instance_id, email, g-recaptcha-response} → daftar kontak. */
		setTimeout(function () {
			btn.classList.remove('is-busy');
			if (/baru/i.test(v)) { alert.hidden = false; return; }
			matches.querySelector('[data-au-match-mail]').textContent = v;
			matches.querySelector('[data-au-match-branch]').textContent = (function (n) { return /Toffin/i.test(n) ? n : 'Toffin ' + n; }(picked.nextElementSibling.textContent.trim()));
			matches.querySelectorAll('.au-match').forEach(function (m) { m.classList.remove('is-picked'); });
			show(true);
		}, 900);
	});
	function maskMail(v) { var p = v.split('@'); if (p.length < 2) return v; var u = p[0]; return (u.length <= 2 ? u[0] + '*' : u.slice(0, 2) + '***' + u.slice(-1)) + '@' + p[1]; }
	matches.querySelectorAll('[data-au-match-pick]').forEach(function (b) {
		b.addEventListener('click', function () {
			var m = b.closest('.au-match'), name = m.querySelector('strong').textContent, email = mail.value.trim();
			/* konfirmasi dulu: kontak yang dipilih menentukan akun mana yang diambil alih */
			window.tfUI.confirm({
				title: 'Kirim Kode Verifikasi?', icon: 'i-mail', ok: 'Kirim kode',
				text: 'Kode 6 digit dikirim ke <b>' + window.tfUI.esc(maskMail(email)) + '</b> untuk mengaktifkan kontak <b>' + window.tfUI.esc(name) + '</b>. Pastikan Anda bisa membuka email tersebut.',
				onOk: function () {
					matches.querySelectorAll('.au-match').forEach(function (x) { x.classList.remove('is-picked'); }); m.classList.add('is-picked');
					b.classList.add('is-busy'); b.textContent = 'Mengirim kode…';
					try { var ctc = JSON.parse(m.getAttribute('data-au-contact') || '{}'); ctc.email = email; sessionStorage.setItem('tfExisting', JSON.stringify(ctc)); sessionStorage.setItem('tfOtpSent', String(Date.now())); } catch (err) {}   /* dibawa ke otp.html & register.html (contoh) */
					setTimeout(function () { location.href = 'otp.html'; }, 900);   /* contoh: kode OTP dikirim → halaman OTP */
				}
			});
		});
	});
	var back = matches.querySelector('[data-au-match-back]');
	back.addEventListener('click', function (e) { e.preventDefault(); show(false); });
}());

/* ---------- OTP (otp.html) ---------- */
(function () {
	'use strict';
	var form = document.querySelector('[data-au-otp]');
	if (!form) return;
	var boxes = Array.prototype.slice.call(form.querySelectorAll('[data-au-otp-boxes] input')), wrap = form.querySelector('[data-au-otp-boxes]'), val = form.querySelector('[data-au-otp-val]');
	var btn = form.querySelector('.au-submit'), alert = form.querySelector('[data-au-alert]'), resend = form.querySelector('[data-au-otp-resend]'), timer = form.querySelector('[data-au-otp-timer]'), to = form.querySelector('[data-au-otp-to]');
	var flow = (/[?&]flow=(daftar|aktivasi)/.exec(location.search) || [])[1], act = !!flow;   /* daftar = dari register.html; aktivasi = dari check-email.html; kosong = Existing User */
	if (act) {
		var hd = form.querySelector('.au-head');
		hd.querySelector('.au-eyebrow').textContent = flow === 'daftar' ? 'Pendaftaran' : 'Aktivasi pendaftaran';
		hd.querySelector('p').innerHTML = 'Kode verifikasi 6 digit sudah kami kirim ke <b data-au-otp-to>nama@email.com</b>. Masukkan kode tersebut untuk mengaktifkan akun Anda.';
		to = hd.querySelector('[data-au-otp-to]');
		form.querySelector('.au-steps').innerHTML = '<span class="is-done"><b>1</b><i>' + (flow === 'daftar' ? 'Isi data' : 'Email') + '</i></span><span class="is-on"><b>2</b><i>Kode email</i></span><span><b>3</b><i>Akun aktif</i></span>';
		var bk = document.querySelector('.au-top__back'); if (bk) bk.setAttribute('href', flow === 'daftar' ? 'register.html' : 'check-email.html');
		/* kembali ke form daftar lewat riwayat, supaya isian yang disimpan browser tidak hilang */
		if (bk && flow === 'daftar' && /\/register\.html/.test(document.referrer)) bk.addEventListener('click', function (e) { e.preventDefault(); history.back(); });
		document.title = (flow === 'daftar' ? 'Verifikasi Email' : 'Aktivasi Pendaftaran') + ' - Toffin Indonesia';
		try { var am = sessionStorage.getItem('tfActivate'); if (am && to) to.textContent = am; } catch (err) {}
	} else {
		try { var c = JSON.parse(sessionStorage.getItem('tfExisting') || '{}'); if (c.email && to) to.textContent = c.email; } catch (err) {}
	}
	function sync() { var v = boxes.map(function (b) { b.classList.toggle('is-filled', !!b.value); return b.value; }).join(''); val.value = v; btn.disabled = v.length < 6; wrap.classList.remove('is-invalid'); alert.hidden = true; }
	boxes.forEach(function (b, i) {
		b.addEventListener('input', function () {
			b.value = b.value.replace(/\D/g, '').slice(-1);
			if (b.value && boxes[i + 1]) boxes[i + 1].focus();
			sync(); if (val.value.length === 6) form.requestSubmit ? form.requestSubmit() : btn.click();
		});
		b.addEventListener('keydown', function (e) { if (e.key === 'Backspace' && !b.value && boxes[i - 1]) { boxes[i - 1].value = ''; boxes[i - 1].focus(); sync(); } });
		b.addEventListener('paste', function (e) {   /* tempel 6 digit sekaligus (mis. dari WhatsApp) */
			var d = (e.clipboardData || window.clipboardData).getData('text').replace(/\D/g, ''); if (!d) return; e.preventDefault();
			boxes.forEach(function (x, k) { x.value = d[k] || ''; }); boxes[Math.min(d.length, 6) - 1].focus(); sync();
		});
	});
	/* batas percobaan & masa berlaku kode (contoh: 3 kali salah → kunci sampai kirim ulang; kode berlaku 5 menit).
	   Produksi: server yang menghitung percobaan dan masa berlaku; klien hanya menampilkan pesannya. */
	var MAX_TRY = 3, TTL = 5 * 60 * 1000, tries = 0, locked = false, expTimer;
	var alertT = alert.querySelector('span'), alertDefault = alertT.textContent;
	function lock(msg) { locked = true; alertT.textContent = msg; alert.hidden = false; wrap.classList.add('is-invalid'); boxes.forEach(function (b) { b.value = ''; b.disabled = true; }); btn.disabled = true; }
	function unlock() { locked = false; tries = 0; alert.hidden = true; alertT.textContent = alertDefault; wrap.classList.remove('is-invalid'); boxes.forEach(function (b) { b.disabled = false; }); }
	function armExpiry() { clearTimeout(expTimer); expTimer = setTimeout(function () { lock('Kode sudah kedaluwarsa (berlaku 5 menit). Minta kode baru lewat "kirim ulang".'); }, TTL); }
	form.addEventListener('submit', function (e) {
		e.preventDefault(); if (val.value.length < 6 || locked) return; btn.classList.add('is-busy');
		/* contoh tanpa backend: 123456 benar. Produksi: verifikasi ke server, lalu register.html?existing=1 */
		setTimeout(function () {
			btn.classList.remove('is-busy');
			if (val.value !== '123456') {
				tries++;
				if (tries >= MAX_TRY) { lock('Terlalu banyak percobaan (' + MAX_TRY + ' kali). Minta kode baru lewat "kirim ulang".'); return; }
				alertT.textContent = 'Kode tidak cocok. Sisa percobaan: ' + (MAX_TRY - tries) + '.';
				wrap.classList.add('is-invalid'); alert.hidden = false; boxes.forEach(function (b) { b.value = ''; }); boxes[0].focus(); btn.disabled = true; return;
			}
			clearTimeout(expTimer);
			if (!act) { try { var ok = JSON.parse(sessionStorage.getItem('tfExisting') || '{}'); ok.verified = true; sessionStorage.setItem('tfExisting', JSON.stringify(ok)); } catch (err) {} }   /* register.html tidak meminta OTP kedua */
			location.href = act ? 'login.html?aktif=1' : 'register.html?existing=1';   /* daftar & aktivasi: akun aktif → masuk */
		}, 900);
	});
	var left = 60, tick;
	function countdown() { left = 60; resend.disabled = true; clearInterval(tick); tick = setInterval(function () { left--; timer.textContent = '(' + left + ')'; if (left <= 0) { clearInterval(tick); timer.textContent = ''; resend.disabled = false; } }, 1000); timer.textContent = '(' + left + ')'; }
	resend.addEventListener('click', function () {
		countdown(); unlock(); armExpiry(); boxes.forEach(function (b) { b.value = ''; }); sync(); boxes[0].focus();
		if (window.tfUI) window.tfUI.toast('Kode baru dikirim ke <b>' + window.tfUI.esc(to ? to.textContent : 'email Anda') + '</b>. Kode sebelumnya tidak berlaku lagi.', { kind: 'info' });
	});
	countdown(); armExpiry(); boxes[0].focus();
}());

/* ---------- aktivasi pendaftaran (check-email.html) ---------- */
(function () {
	'use strict';
	var form = document.querySelector('[data-au-activate]');
	if (!form) return;
	var mail = form.querySelector('[name=email]'), field = mail.closest('.au-field'), alerts = form.querySelectorAll('[data-au-alert]');
	try { var pre = sessionStorage.getItem('tfActivate'); if (pre) mail.value = pre; } catch (err) {}   /* email pendaftaran terakhir di sesi ini */
	function hideAlerts() { alerts.forEach(function (a) { a.hidden = true; }); }
	form.addEventListener('input', function () { tfAuErr.mark(field, ''); hideAlerts(); });
	form.addEventListener('submit', function (e) {
		e.preventDefault(); hideAlerts();
		var v = mail.value.trim(), badMail = tfAuErr.mark(field, tfAuErr.message(mail));
		if (badMail) { mail.focus(); return; }
		var btn = form.querySelector('.au-submit'); btn.classList.add('is-busy');
		/* contoh tanpa backend: "baru" = belum terdaftar, "aktif" = sudah aktif, selainnya kode dikirim.
		   Produksi: cek akun lalu kirim kode verifikasi ke email. */
		setTimeout(function () {
			btn.classList.remove('is-busy');
			if (/baru/i.test(v)) { form.querySelector('[data-au-alert=none]').hidden = false; return; }
			if (/aktif/i.test(v)) { form.querySelector('[data-au-alert=active]').hidden = false; return; }
			try { sessionStorage.setItem('tfActivate', v); } catch (err) {}
			location.href = 'otp.html?flow=aktivasi';
		}, 900);
	});
}());

/* ---------- login: catatan akun aktif (login.html?aktif=1) ---------- */
(function () {
	'use strict';
	var note = document.querySelector('[data-au-activated]');
	if (!note || !/[?&]aktif=1/.test(location.search)) return;
	note.hidden = false;
	var mail = document.querySelector('[data-au-form] [name=login]');
	try { var am = sessionStorage.getItem('tfActivate'); if (mail && am) mail.value = am; } catch (err) {}
	var pw = document.querySelector('[data-au-form] [name=password]'); if (pw) pw.focus();
}());
