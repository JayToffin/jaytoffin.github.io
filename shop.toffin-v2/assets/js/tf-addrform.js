/* =====================================================================
   Toffin v2 · tf-addrform.js — kolom alamat bersama (pola register.html)
   Kaskade Provinsi → Kota/Kabupaten → Kecamatan → Kelurahan + kode pos.
   Dipakai form tambah/ubah alamat di checkout (#dlg-addr-new), akun
   (#dlg-addr), dan modal pilih alamat beranda (#dlg-addr-new). Muat
   sebelum tf-checkout.js / tf-account.js / tf-app.js.
   Elemen dicari lewat atribut: data-an-label, -name, -phone, -street,
   -prov, -kab, -kec, -kel, -zip; pembungkus field = fldSel (mis. '.tf-anf__fld').
   Data wilayah contoh = tf-auth.js; produksi dari server (Odoo).
   ===================================================================== */
(function () {
	'use strict';
	var REG = { 'Jakarta': { 'Jakarta Utara': { 'Penjaringan': ['Pluit', 'Penjaringan', 'Kapuk Muara'], 'Kelapa Gading': ['Kelapa Gading Barat', 'Kelapa Gading Timur'] }, 'Jakarta Selatan': { 'Kebayoran Baru': ['Senayan', 'Gunung', 'Melawai'] } }, 'Jawa Barat': { 'Bandung': { 'Coblong': ['Dago', 'Lebak Gede'], 'Sukajadi': ['Pasteur', 'Sukawarna'] }, 'Bogor': { 'Bogor Tengah': ['Pabaton', 'Sempur'] } }, 'Jawa Timur': { 'Surabaya': { 'Gubeng': ['Airlangga', 'Gubeng'], 'Tegalsari': ['Tegalsari', 'Kedungdoro'] } } };
	var REGION = { 'Bandung': 'bdg' };   /* kab → kode region ongkir; selain ini jabo (lihat data #co-addresses checkout) */

	function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
	function el(form, k) { return form.querySelector('[data-an-' + k + ']'); }
	function fsel(form) { return form.getAttribute('data-anf-fld') || '.tf-anf__fld'; }

	/* isi <select>; pick = nilai yang harus terpilih — bila tak ada di daftar (data alamat lama
	   di luar contoh REG), opsinya disuntikkan supaya ubah-alamat tetap bisa disimpan apa adanya */
	function fill(sel, items, first, pick) {
		sel.innerHTML = '<option value="">' + first + '</option>' + items.map(function (x) { return '<option value="' + esc(x) + '">' + esc(x) + '</option>'; }).join('');
		sel.disabled = !items.length;
		if (pick) {
			if (items.indexOf(pick) < 0) sel.insertAdjacentHTML('beforeend', '<option value="' + esc(pick) + '">' + esc(pick) + '</option>');
			sel.value = pick; sel.disabled = false;
		}
	}
	function refill(form, a) {   /* a opsional {kab, kec, kel}: dipakai saat mengisi ulang utk ubah alamat */
		a = a || {};
		var prov = el(form, 'prov'), kab = el(form, 'kab'), kec = el(form, 'kec'), kel = el(form, 'kel');
		var dKab = REG[prov.value] || {};
		fill(kab, Object.keys(dKab), prov.value ? 'Pilih kota / kabupaten' : 'Pilih provinsi dulu', a.kab);
		var dKec = dKab[kab.value] || {};
		fill(kec, Object.keys(dKec), kab.value ? 'Pilih kecamatan' : 'Pilih kota dulu', a.kec);
		var dKel = dKec[kec.value] || [];
		fill(kel, dKel, kec.value ? 'Pilih kelurahan' : 'Pilih kecamatan dulu', a.kel);
	}

	function wire(form) {
		el(form, 'prov').addEventListener('change', function () { refill(form); });
		el(form, 'kab').addEventListener('change', function () { refill(form, { kab: el(form, 'kab').value }); });
		el(form, 'kec').addEventListener('change', function () { refill(form, { kab: el(form, 'kab').value, kec: el(form, 'kec').value }); });
		['input', 'change'].forEach(function (ev) {
			form.addEventListener(ev, function (e) { var f = e.target.closest(fsel(form)); if (f) f.classList.remove('is-invalid'); });
		});
	}
	function reset(form) {
		form.reset(); refill(form);
		Array.prototype.forEach.call(form.querySelectorAll(fsel(form)), function (f) { f.classList.remove('is-invalid'); });
	}

	/* isi form dari objek alamat. Pakai subfield terstruktur (a.street dst.) bila ada — alamat yang
	   disimpan lewat form ini selalu punya; data contoh lama diurai dari city "Kab, Prov 12345"
	   dan line "jalan…, kelurahan, kecamatan" (format data #co-addresses / ADDR akun). */
	function parse(a) {
		if (a.street != null) return a;
		var out = { street: a.line || '', prov: '', kab: '', kec: '', kel: '', zip: '' };
		var m = /^(.*?),\s*(.*?)(?:\s+(\d{4,5}))?$/.exec(a.city || '');
		if (m) { out.kab = m[1].trim(); out.prov = m[2].replace(/^DKI\s+/i, '').trim(); out.zip = m[3] || ''; }
		var parts = (a.line || '').split(', ');
		if (parts.length >= 3) { out.kec = parts.pop(); out.kel = parts.pop(); out.street = parts.join(', '); }
		return out;
	}
	function fillForm(form, a) {
		reset(form);
		['label', 'name', 'phone'].forEach(function (k) { var e = el(form, k); if (e) e.value = a[k] || ''; });
		var d = parse(a);
		el(form, 'street').value = d.street || '';
		el(form, 'zip').value = d.zip || '';
		var prov = el(form, 'prov');
		if (d.prov && !prov.querySelector('option[value="' + d.prov + '"]')) prov.insertAdjacentHTML('beforeend', '<option value="' + esc(d.prov) + '">' + esc(d.prov) + '</option>');
		prov.value = d.prov || '';
		refill(form, d);
	}

	/* nomor HP/telepon: angka, spasi, strip, kurung; diawali 0, 62, atau +62; 9–14 digit. Dipakai juga di Profil (tf-account.js) */
	function phoneOk(v) { var n = String(v).replace(/\D/g, ''); return /^\+?[\d\s()-]+$/.test(String(v).trim()) && /^(0|62)/.test(n) && n.length >= 9 && n.length <= 14; }

	/* validasi + rakit data; null bila ada yang kosong / nomor tidak valid (field pertama yang salah difokuskan).
	   Nilai = teks asli: pemakai WAJIB esc() saat menyisipkannya ke innerHTML. */
	function collect(form) {
		var bad = null, req = ['label', 'name', 'phone', 'street', 'prov', 'kab', 'kec', 'kel'];
		req.forEach(function (k) {
			var e = el(form, k); if (!e) return;   /* beranda tak punya label/name? tetap ada — jaga-jaga */
			var ok = !!e.value.trim(), f = e.closest(fsel(form));
			if (k === 'phone') {
				var em = f && f.querySelector('em'); if (em && !em.hasAttribute('data-def')) em.setAttribute('data-def', em.textContent);
				if (em) em.textContent = ok ? 'Nomor tidak valid. Contoh: 0812 3456 7890.' : em.getAttribute('data-def');
				ok = ok && phoneOk(e.value);
			}
			if (f) f.classList.toggle('is-invalid', !ok);
			if (!ok && !bad) bad = e;
		});
		if (bad) { bad.focus(); return null; }
		var v = {}; ['label', 'name', 'phone', 'street', 'prov', 'kab', 'kec', 'kel', 'zip'].forEach(function (k) { var e = el(form, k); v[k] = e ? e.value.trim() : ''; });
		v.line = v.street + ', ' + v.kel + ', ' + v.kec;
		v.city = v.kab + ', ' + v.prov + (v.zip ? ' ' + v.zip : '');
		v.region = REGION[el(form, 'kab').value] || 'jabo';
		v.town = el(form, 'kab').value;
		return v;
	}

	window.tfAddrForm = { wire: wire, reset: reset, fill: fillForm, collect: collect, phoneOk: phoneOk, esc: esc };
})();
