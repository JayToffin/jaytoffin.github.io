/* =====================================================================
   Toffin v2 · tf-valid.js — aturan isian SATU sumber untuk semua form:
   masuk, daftar, existing user, aktivasi, alamat (checkout, beranda,
   akun), NPWP checkout, profil, dan verifikasi KTP/NPWP.
   Muat sebelum tf-auth.js / tf-addrform.js / tf-checkout.js / tf-account.js.

   Markup: data-val="<jenis>" data-val-name="Nama penerima" pada isian,
   tambah data-val-opt bila boleh kosong. Jenis:
     ktpname   huruf & spasi                     (nama sesuai KTP)
     person    huruf, spasi, titik, petik, strip (nama orang)
     nonkorp   = person, tanpa PT/CV/Tbk/Bank    (nama Virtual Account)
     recipient huruf, angka, . , ' & ( ) / -     (penerima, bisa nama toko/outlet)
     company   huruf, angka, spasi, titik, &, -  (nama sesuai NPWP)
     label · address · phone · email · zip · nik · npwp · newpass · confirm
     req (asal terisi) · pick (<select>) · code (kode promo, dibersihkan saja)
   Produksi: aturan yang sama WAJIB diulang di server.
   ===================================================================== */
(function () {
	'use strict';
	var FIELD = '.au-field, .tf-anf__fld, .tf-fld, .tf-afld';
	var NAME = {
		ktpname: { re: /^[\p{L}\s]+$/u, msg: 'Nama hanya boleh huruf dan spasi, tanpa angka atau simbol.' },
		person: { re: /^[\p{L}\s.'’-]+$/u, msg: 'Nama hanya boleh huruf, spasi, titik, petik, dan strip, tanpa angka.' },
		recipient: { re: /^(?=.*\p{L})[\p{L}\d\s.,'’&()\/-]+$/u, msg: 'Nama hanya boleh huruf, angka, dan tanda baca umum.' },
		company: { re: /^(?=.*\p{L})[\p{L}\d\s.&-]+$/u, msg: 'Nama hanya boleh huruf, angka, spasi, titik, &, dan strip.' }
	};
	NAME.nonkorp = NAME.person;
	var TEXT = /^[\p{L}\d\s.,:;'’"“”&()\/#+@_!?°–—-]+$/u;   /* label & alamat: tanpa < > { } dan simbol lain */
	var MAX = { ktpname: 60, person: 60, nonkorp: 60, recipient: 60, company: 100, address: 200, email: 100, phone: 20 };
	var CLEAN = {
		phone: function (v) { return v.replace(/[^\d\s()+-]/g, ''); },
		zip: function (v) { return v.replace(/\D/g, '').slice(0, 5); },
		nik: function (v) { return v.replace(/\D/g, '').slice(0, 16); },
		code: function (v) { return v.replace(/[^a-z0-9-]/gi, ''); }
	};
	CLEAN.npwp = CLEAN.nik;

	/* nomor HP/telepon: angka, spasi, strip, kurung; diawali 0, 62, atau +62; 9–14 digit; bukan satu angka berulang */
	function phoneOk(v) { var s = String(v).trim(), n = s.replace(/\D/g, ''); return /^\+?[\d\s()-]+$/.test(s) && /^(0|62)/.test(n) && n.length >= 9 && n.length <= 14 && !/^(\d)\1+$/.test(n); }
	function digits16(v, label, more) {
		if (!/^\d{16}$/.test(v)) return (/^\d+$/.test(v) && v.length < 16 ? 'Baru ' + v.length + ' digit. ' : '') + label + ' harus 16 digit angka.' + (more || '');
		return /^(\d)\1+$/.test(v) ? label + ' tidak valid. Periksa kembali nomornya.' : '';
	}
	/* karakter terlarang: langsung ditandai saat mengetik ('' = aman) */
	function typing(kind, v) {
		v = v.trim(); if (!v) return '';
		if (NAME[kind]) return NAME[kind].re.test(v) ? '' : /\p{L}/u.test(v) ? NAME[kind].msg : 'Nama harus berisi huruf.';
		if (kind === 'label' && !TEXT.test(v)) return 'Label hanya boleh huruf, angka, dan tanda baca umum.';
		if (kind === 'address' && !TEXT.test(v)) return 'Alamat hanya boleh huruf, angka, dan tanda baca umum.';
		return '';
	}
	/* pesan untuk nilai yang sudah terisi; '' = benar */
	function check(kind, raw) {
		var v = String(raw).trim(), t = typing(kind, v); if (t) return t;
		if (NAME[kind]) {
			if ((v.match(/\p{L}/gu) || []).length < 2) return 'Nama minimal 2 huruf.';
			return kind === 'nonkorp' && /(^|[\s.])(pt|cv|tbk|bank)(?=[\s.]|$)/i.test(v) ? 'Nama tidak boleh memakai PT, CV, Tbk, atau Bank.' : '';
		}
		switch (kind) {
			case 'label': return /[\p{L}\d]/u.test(v) ? '' : 'Label harus berisi huruf atau angka.';
			case 'address': return v.length < 10 || !/\p{L}/u.test(v) ? 'Alamat belum lengkap. Tulis nama jalan dan nomornya, minimal 10 karakter.' : '';
			case 'phone': return phoneOk(v) ? '' : 'Nomor tidak valid. Contoh: 0812 3456 7890.';
			case 'email': return /^[a-z0-9_%+-]+(\.[a-z0-9_%+-]+)*@([a-z0-9]([a-z0-9-]*[a-z0-9])?\.)+[a-z]{2,}$/i.test(v) ? '' : 'Email tidak valid. Contoh: nama@email.com.';
			case 'zip': return /^[1-9]\d{4}$/.test(v) ? '' : 'Kode pos harus 5 digit angka. Contoh: 14450.';
			case 'nik': return digits16(v, 'No. KTP');
			case 'npwp': return digits16(v, 'No. NPWP', ' NPWP badan usaha 15 digit: tambahkan 0 di depan.');
			case 'newpass': return raw.length < 8 ? 'Kata sandi minimal 8 karakter.' : /\p{L}/u.test(raw) && /\d/.test(raw) ? '' : 'Kata sandi harus berisi huruf dan angka.';
		}
		return '';
	}
	/* pesan untuk satu isian, termasuk bila kosong */
	function message(i) {
		var kind = i.getAttribute('data-val'), name = i.getAttribute('data-val-name') || 'Kolom ini', secret = /^(req|newpass|confirm)$/.test(kind);
		if (secret ? !i.value : !i.value.trim()) return i.hasAttribute('data-val-opt') ? '' : kind === 'pick' ? 'Pilih ' + name + '.' : name + ' wajib diisi.';
		if (kind === 'confirm') return i.value === i.form.querySelector('[data-val=newpass]').value ? '' : 'Konfirmasi sandi tidak sama.';
		return check(kind, i.value);
	}
	/* tandai kolom dengan pesan; '' = bersihkan. f = pembungkus kolom. Mengembalikan true bila salah */
	function show(f, text) {
		if (!f) return !!text;
		var i = f.querySelector('input:not([type=hidden]),select,textarea'), au = f.classList.contains('au-field'), em = f.querySelector(au ? '.au-field__err' : 'em');
		f.classList.toggle('is-invalid', !!text);
		if (i) { if (text) i.setAttribute('aria-invalid', 'true'); else i.removeAttribute('aria-invalid'); }
		if (text) {
			if (!em) { em = document.createElement(au ? 'span' : 'em'); if (au) em.className = 'au-field__err'; f.appendChild(em); }
			em.textContent = text;
		}
		return !!text;
	}
	/* periksa semua isian; mengembalikan isian pertama yang salah (null = semua benar).
	   Isian nonaktif dilewati, kecuali all = true (form alamat: kota/kecamatan/kelurahan terkunci tetap wajib) */
	function validate(form, all) {
		var first = null;
		form.querySelectorAll('[data-val]').forEach(function (i) {
			if (i.disabled && !all) { show(i.closest(FIELD), ''); return; }
			if (show(i.closest(FIELD), message(i)) && !first) first = i;
		});
		return first;
	}
	/* saat mengetik: buang karakter yang pasti salah (nomor), tandai karakter terlarang (nama, alamat);
	   saat pindah kolom: periksa isian yang sudah terisi */
	function wire(form) {
		form.querySelectorAll('[data-val]').forEach(function (i) { var m = MAX[i.getAttribute('data-val')]; if (m && !i.hasAttribute('maxlength')) i.maxLength = m; });
		form.addEventListener('input', function (e) {   /* capture: dibersihkan sebelum pendengar lain membaca nilainya */
			var i = e.target, c = CLEAN[i.getAttribute('data-val')]; if (!c) return;
			var v = i.value, n = c(v); if (n === v) return;
			var pos = c(v.slice(0, i.selectionStart)).length; i.value = n; i.setSelectionRange(pos, pos);
		}, true);
		form.addEventListener('input', function (e) {
			var i = e.target; if (!i.hasAttribute('data-val')) return;
			show(i.closest(FIELD), typing(i.getAttribute('data-val'), i.value));
		});
		form.addEventListener('change', function (e) {
			var i = e.target, kind = i.getAttribute('data-val'); if (!kind) return;
			if (kind === 'pick') { show(i.closest(FIELD), ''); return; }
			/* jeda: pesan yang muncul saat tombol ditekan menggeser tombolnya, sehingga klik bisa meleset */
			setTimeout(function () {
				if (i.value && !i.disabled) show(i.closest(FIELD), message(i));
				var c = kind === 'newpass' && form.querySelector('[data-val=confirm]'); if (c && c.value) show(c.closest(FIELD), message(c));
			}, 250);
		});
	}
	/* foto JPG/PNG maks. 2 MB; '' = benar */
	function photo(f) { return !/^image\/(png|jpeg)$/.test(f.type) ? 'Format harus JPG atau PNG.' : f.size > 2 * 1024 * 1024 ? 'Ukuran foto lebih dari 2 MB.' : ''; }

	window.tfValid = { check: check, typing: typing, message: message, show: show, validate: validate, wire: wire, phoneOk: phoneOk, photo: photo };
}());
