/* =====================================================================
   Toffin v2 · tf-app.js
   Perilaku konten halaman yang sebelumnya ada di js/custom.js, dikurangi
   semua logika header/nav (kini di tf-nav.js) dan tanpa jQuery.
   Isi: hitung mundur flash sale, ikon kartu produk, tab, filter alamat.
   Slider Swiper ada di tf-sliders.js.
   js/custom.js dibiarkan utuh untuk halaman lama yang masih memakainya.
   ===================================================================== */
(function () {
	'use strict';

	/* ------------------------------------------------------------------
	   Hitung mundur Flash Sale.
	   Waktu akhir dibaca dari <div class="fs-countdown" data-end="...">;
	   bila tidak ada, dianggap hari ini pukul 23:59:59.
	   ------------------------------------------------------------------ */
	(function countdown() {
		var pad2 = function (n) { return String(Math.max(0, n)).padStart(2, '0'); };
		var cdWrap = document.querySelector('.fs-countdown');

		function resolveEndTime() {
			var endAttr = cdWrap ? cdWrap.getAttribute('data-end') : null;
			if (endAttr) {
				var t = new Date(endAttr).getTime();
				if (!Number.isNaN(t)) return t;
			}
			var now = new Date();
			return new Date(now.getFullYear(), now.getMonth(), now.getDate(), 23, 59, 59, 0).getTime();
		}

		var elDays = document.getElementById('fsDays');
		var elHours = document.getElementById('fsHours');
		var elMinutes = document.getElementById('fsMinutes');
		var elSeconds = document.getElementById('fsSeconds');
		var legacyHours = document.getElementById('hours');
		var legacyMinutes = document.getElementById('minutes');
		var legacySeconds = document.getElementById('seconds');
		var daysGroup = elDays ? elDays.closest('.fs-count') : null;

		if (!elDays && !elHours && !elMinutes && !elSeconds && !legacyHours) return;

		var endTime = resolveEndTime();

		function render(msLeft) {
			var totalSec = Math.floor(msLeft / 1000);
			var days = Math.floor(totalSec / 86400);
			var hours = Math.floor((totalSec % 86400) / 3600);
			var minutes = Math.floor((totalSec % 3600) / 60);
			var seconds = totalSec % 60;

			if (elDays) elDays.textContent = pad2(days);
			if (elHours) elHours.textContent = pad2(hours);
			if (elMinutes) elMinutes.textContent = pad2(minutes);
			if (elSeconds) elSeconds.textContent = pad2(seconds);
			/* grup "Hari" disembunyikan bila 0, seperti Tokopedia/Shopee */
			if (daysGroup) daysGroup.style.display = days > 0 ? '' : 'none';

			if (legacyHours) legacyHours.textContent = hours + days * 24;
			if (legacyMinutes) legacyMinutes.textContent = minutes;
			if (legacySeconds) legacySeconds.textContent = seconds;
		}

		function markEnded() {
			if (cdWrap) cdWrap.classList.add('fs-countdown--ended');
			var countdownEl = document.getElementById('countdown');
			var contentEl = document.getElementById('content');
			if (countdownEl) countdownEl.style.display = 'none';
			if (contentEl) contentEl.style.display = 'block';
		}

		function tick() {
			var diff = endTime - Date.now();
			if (diff <= 0) {
				render(0);
				markEnded();
				var n = new Date();
				endTime = new Date(n.getFullYear(), n.getMonth(), n.getDate() + 1, 23, 59, 59, 0).getTime();
				if (cdWrap) cdWrap.classList.remove('fs-countdown--ended');
				return;
			}
			render(diff);
		}

		tick();
		setInterval(tick, 1000);
	}());

	/* ------------------------------------------------------------------
	   Hitung mundur "Flash Sale Berikutnya" (.upcoming-countdown, id fsNext*).
	   Waktu mulai dari data-start; bila kosong/lewat → lusa pukul 10.00
	   (demo; produksi: jadwal sesi berikutnya dari Odoo). Sebelumnya tidak
	   ada yang menggerakkan angka ini sehingga selalu 00:00:00:00.
	   ------------------------------------------------------------------ */
	(function nextCountdown() {
		var wrap = document.querySelector('.upcoming-countdown');
		if (!wrap) return;
		var pad2 = function (n) { return String(Math.max(0, n)).padStart(2, '0'); };
		var el = { d: document.getElementById('fsNextDays'), h: document.getElementById('fsNextHours'), m: document.getElementById('fsNextMinutes'), s: document.getElementById('fsNextSeconds') };
		if (!el.h || !el.m || !el.s) return;
		var daysGroup = el.d ? el.d.closest('.fs-count') : null;
		var daysSep = daysGroup && daysGroup.nextElementSibling && daysGroup.nextElementSibling.classList.contains('fs-sep') ? daysGroup.nextElementSibling : null;
		function resolveStart() {
			var t = new Date(wrap.getAttribute('data-start') || '').getTime();
			if (!Number.isNaN(t) && t > Date.now()) return t;
			var n = new Date();
			return new Date(n.getFullYear(), n.getMonth(), n.getDate() + 2, 10, 0, 0, 0).getTime();
		}
		var startAt = resolveStart();
		function tick() {
			var left = startAt - Date.now();
			if (left <= 0) { startAt = resolveStart(); left = startAt - Date.now(); }
			var sec = Math.floor(left / 1000), days = Math.floor(sec / 86400);
			if (el.d) el.d.textContent = pad2(days);
			el.h.textContent = pad2(Math.floor((sec % 86400) / 3600));
			el.m.textContent = pad2(Math.floor((sec % 3600) / 60));
			el.s.textContent = pad2(sec % 60);
			if (daysGroup) daysGroup.style.display = days > 0 ? '' : 'none';
			if (daysSep) daysSep.style.display = days > 0 ? '' : 'none';
		}
		tick();
		setInterval(tick, 1000);
	}());

	/* ------------------------------------------------------------------
	   Datepicker filter poin: hanya bila jQuery + plugin + elemennya ada.
	   Halaman v2 tanpa jQuery cukup melewati blok ini.
	   ------------------------------------------------------------------ */
	if (window.jQuery && window.jQuery.fn && window.jQuery.fn.datepicker &&
		document.querySelector('#point-date, #datePicker')) {
		window.jQuery('#point-date, #datePicker')
			.datepicker({ dateFormat: 'dd/mm/yy' })
			.datepicker('setDate', null)
			.attr('placeholder', 'dd/mm/yyyy');
	}

	/* ------------------------------------------------------------------
	   Ikon di kartu produk (favorit, bandingkan): jangan lompat ke "#",
	   cukup tandai terpilih.
	   ------------------------------------------------------------------ */
	document.addEventListener('click', function (e) {
		var a = e.target.closest('.tf-product__fav a');
		if (!a) return;
		e.preventDefault();
		a.classList.toggle('selected');
	});

	/* ------------------------------------------------------------------
	   Tab (Rekomendasi, Toffin Rewards): tandai aktif; bila tab punya
	   data-panel, tampilkan .tf-rpanel yang cocok.
	   ------------------------------------------------------------------ */
	document.querySelectorAll('.js-tabs').forEach(function (group) {
		group.addEventListener('click', function (e) {
			var t = e.target.closest('.js-tab');
			if (!t) return;
			group.querySelectorAll('.js-tab').forEach(function (b) { b.classList.remove('is-active'); });
			t.classList.add('is-active');
			var key = t.getAttribute('data-panel');
			if (!key) return;
			group.parentElement.querySelectorAll('.tf-rpanel').forEach(function (p) {
				p.classList.toggle('is-active', p.getAttribute('data-panel') === key);
			});
		});
	});

	/* ------------------------------------------------------------------
	   Toffin Rewards (homepage): default tampilan belum login; tombol Masuk
	   (data-tf-login) menampilkan versi sudah login. Contoh saja, di backend
	   versi dipilih menurut sesi.
	   ------------------------------------------------------------------ */
	document.addEventListener('click', function (e) {
		if (!e.target.closest('[data-tf-login]')) return;
		document.querySelectorAll('[data-auth="out"]').forEach(function (el) { el.hidden = true; });
		document.querySelectorAll('[data-auth="in"]').forEach(function (el) { el.hidden = false; });
	});

	/* ------------------------------------------------------------------
	   Modal pilih alamat: kolom pencarian menyaring kartu berdasarkan teks
	   (nama, nomor, alamat). Kartu yang tidak cocok disembunyikan.
	   ------------------------------------------------------------------ */
	var addrFilter = document.querySelector('[data-tf-addr-filter]');
	if (addrFilter) {
		addrFilter.addEventListener('input', function () {
			var q = addrFilter.value.trim().toLowerCase();
			var any = false;
			document.querySelectorAll('[data-tf-addr-list] .tf-addr').forEach(function (card) {
				var hit = !q || card.textContent.toLowerCase().indexOf(q) !== -1;
				card.hidden = !hit;
				any = any || hit;
			});
			var empty = document.querySelector('.tf-addr-empty');
			if (empty) empty.hidden = any;
		});
	}
})();

/* =====================================================================
   Tambah/Ubah alamat di modal pilih alamat beranda (#contact-modal):
   form bersama tf-addrform.js (#dlg-addr-new) + peta pinpoint (#dlg-pin,
   tf-map.js). UX berurutan, bukan bertumpuk: modal pilih alamat ditutup
   saat form dibuka, form ditutup saat peta dibuka — dan menutup apa pun
   selalu kembali ke layar sebelumnya (peta → form → modal pilih alamat).
   ===================================================================== */
(function () {
	'use strict';
	var dlg = document.getElementById('dlg-addr-new'), form = dlg && dlg.querySelector('[data-anf]');
	var pinDlg = document.getElementById('dlg-pin');
	if (!form || !window.tfAddrForm) return;
	window.tfAddrForm.wire(form);
	var editing = null;   /* <label class="tf-addr"> yang sedang diubah */
	var draft = null;     /* {lat, lng} hasil tandai lokasi, sebelum disimpan */
	function modal(show) { if (window.jQuery) window.jQuery('#contact-modal').modal(show ? 'show' : 'hide'); }
	function openD(d) { d.classList.add('is-open'); document.body.classList.add('tf-lock'); var x = d.querySelector('.tf-dlg__x'); if (x) x.focus(); }
	function closeD(d) { d.classList.remove('is-open'); if (!document.querySelector('.tf-dlg.is-open')) document.body.classList.remove('tf-lock'); }

	/* --- buka form (dari Tambah Alamat / Ubah Alamat); modal pemilih ditutup dulu --- */
	function parseCard(card) {   /* baris kartu: "jalan…, kecamatan, kabupaten, provinsi kodepos" */
		function t(sel) { var el = card.querySelector(sel); return el ? el.textContent.trim() : ''; }
		var parts = t('.tf-addr__line').split(', ');
		var a = { label: t('.tf-addr__tag'), name: t('.tf-addr__name'), phone: t('.tf-addr__phone'), street: parts.join(', '), prov: '', kab: '', kec: '', kel: '', zip: '' };
		if (parts.length >= 3) {
			var m = /^(.*?)(?:\s+(\d{4,5}))?$/.exec(parts.pop());
			a.prov = (m[1] || '').replace(/^DKI\s+/i, ''); a.zip = m[2] || '';
			a.kab = parts.pop(); a.kec = parts.length > 1 ? parts.pop() : ''; a.street = parts.join(', ');
		}
		return a;
	}
	function setPinBtn() {
		dlg.querySelector('[data-an-pin-t]').textContent = draft ? 'Lokasi sudah ditandai (' + draft.lat.toFixed(5) + ', ' + draft.lng.toFixed(5) + ')' : 'Pilih titik di peta';   /* format sama dengan alamat profil */
		dlg.querySelector('[data-an-pin]').classList.toggle('is-set', !!draft);
	}
	document.addEventListener('click', function (e) {
		var add = e.target.closest('.tf-addr-add'), edit = e.target.closest('.tf-addr__act:not(.tf-addr__act--muted)');
		if (!add && !edit) return;
		e.preventDefault();
		editing = edit ? edit.closest('.tf-addr') : null;
		draft = editing && editing.dataset.lat ? { lat: +editing.dataset.lat, lng: +editing.dataset.lng } : null;
		dlg.querySelector('[data-anf-title]').textContent = editing ? 'Ubah Alamat' : 'Tambah Alamat Baru';
		if (editing) window.tfAddrForm.fill(form, parseCard(editing)); else window.tfAddrForm.reset(form);
		setPinBtn();
		modal(false); openD(dlg);
	});
	/* tutup form (×/backdrop/Esc): kembali ke modal pemilih */
	dlg.addEventListener('click', function (e) {
		if (e.target === dlg || e.target.closest('[data-dlg-close]')) { closeD(dlg); modal(true); }
	});
	document.addEventListener('keydown', function (e) {
		if (e.key !== 'Escape') return;
		if (pinDlg && pinDlg.classList.contains('is-open')) { closeD(pinDlg); openD(dlg); return; }
		if (dlg.classList.contains('is-open')) { closeD(dlg); modal(true); }
	});

	/* --- peta pinpoint (tf-map.js), mode draft; form ditutup dulu lalu dibuka lagi --- */
	var picker = null, pinName = pinDlg && pinDlg.querySelector('[data-pin-name]'), pinPin = pinDlg && pinDlg.querySelector('[data-pin-pin]');
	dlg.querySelector('[data-an-pin]').addEventListener('click', function () {
		if (!pinDlg) return;
		closeD(dlg);
		pinDlg.querySelector('[data-pin-for]').textContent = form.querySelector('[data-an-label]').value.trim() || 'Alamat baru';
		pinName.textContent = form.querySelector('[data-an-street]').value.trim() || 'Geser peta untuk menandai lokasi';
		openD(pinDlg);
		var at = draft || { lat: -6.2, lng: 106.816 };
		if (window.TFMap) {
			if (!picker) picker = TFMap.picker({
				el: pinDlg.querySelector('[data-pin-map]'), lat: at.lat, lng: at.lng,
				onMoveStart: function () { pinPin.classList.add('is-moving'); },
				onMove: function () { pinPin.classList.remove('is-moving'); },
				onName: function (t) { pinName.textContent = t === null ? 'Mencari alamat…' : t; }
			}); else picker.go(at.lat, at.lng);
			setTimeout(function () { picker.resize(); }, 60);
		}
	});
	if (pinDlg) {
		pinDlg.addEventListener('click', function (e) {   /* tutup peta tanpa simpan: kembali ke form */
			if (e.target === pinDlg || e.target.closest('[data-dlg-close]')) { closeD(pinDlg); openD(dlg); }
		});
		pinDlg.querySelector('[data-pin-search]').addEventListener('submit', function (e) {
			e.preventDefault(); var v = pinDlg.querySelector('[data-pin-q]').value.trim();
			if (v && picker) { pinName.textContent = 'Mencari…'; picker.search(v, function (ok) { if (!ok) pinName.textContent = 'Alamat tidak ditemukan'; }); }
		});
		pinDlg.querySelector('[data-pin-locate]').addEventListener('click', function () { var b = this; if (!picker) return; b.disabled = true; picker.locate(function () { b.disabled = false; }); });
		pinDlg.querySelector('[data-pin-save]').addEventListener('click', function () {
			var c = picker ? picker.center() : { lat: -6.2, lng: 106.816 };
			draft = { lat: +c.lat.toFixed(6), lng: +c.lng.toFixed(6) };
			closeD(pinDlg); setPinBtn(); openD(dlg);
		});
	}

	/* --- simpan: perbarui/tambah kartu, lalu kembali ke modal pemilih --- */
	dlg.querySelector('[data-anf-save]').addEventListener('click', function () {
		var v = window.tfAddrForm.collect(form); if (!v) return;   /* teks asli; esc() di setiap innerHTML */
		var E = window.tfAddrForm.esc;
		var line = v.street + ', ' + v.kel + ', ' + v.kec + ', ' + v.city;
		var pinHtml = draft
			? '<span class="tf-addr__pin tf-addr__pin--ok"><svg class="tf-i" aria-hidden="true"><use href="#i-map-pin"/></svg> Sudah pinpoint</span>'
			: '<span class="tf-addr__pin tf-addr__pin--no"><svg class="tf-i" aria-hidden="true"><use href="#i-map-pin"/></svg> Belum pinpoint</span>';
		if (editing) {
			editing.querySelector('.tf-addr__tag').textContent = v.label;
			editing.querySelector('.tf-addr__name').textContent = v.name;
			editing.querySelector('.tf-addr__phone').textContent = v.phone;
			editing.querySelector('.tf-addr__line').textContent = line;
			editing.querySelector('.tf-addr__pin').outerHTML = pinHtml;
			if (draft) { editing.dataset.lat = draft.lat; editing.dataset.lng = draft.lng; }
		} else {
			var id = 'alamat-' + Date.now();
			var html = '<label class="tf-addr" for="' + id + '"' + (draft ? ' data-lat="' + draft.lat + '" data-lng="' + draft.lng + '"' : '') + '>'
				+ '<input type="radio" class="tf-addr__radio" name="alamat" value="' + id + '" id="' + id + '">'
				+ '<span class="tf-addr__tag">' + E(v.label) + '</span><span class="tf-addr__name">' + E(v.name) + '</span>'
				+ '<span class="tf-addr__phone">' + E(v.phone) + '</span><span class="tf-addr__line">' + E(line) + '</span>'
				+ '<span class="tf-addr__foot">' + pinHtml
				+ '<button type="button" class="tf-addr__act">Ubah Alamat</button><button type="button" class="tf-addr__act tf-addr__act--muted">Hapus</button></span>'
				+ '<span class="tf-addr__check" aria-hidden="true"><svg class="tf-i"><use href="#i-check"/></svg></span></label>';
			var list = document.querySelector('[data-tf-addr-list]');
			list.insertAdjacentHTML('beforeend', html);
			document.getElementById(id).checked = true;
		}
		closeD(dlg);
		if (window.tfUI) window.tfUI.toast('Alamat <b>' + E(v.label) + '</b> ' + (editing ? 'diperbarui' : 'tersimpan'));
		editing = null; draft = null;
		modal(true);
	});
})();
