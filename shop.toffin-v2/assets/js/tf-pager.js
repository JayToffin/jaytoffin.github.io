/* =====================================================================
   Toffin v2 · tf-pager.js — pagination bersama (window.tfPager)
   Dipakai: Daftar Belanja, Favorit, Toffin Points & Daftar Alamat (tf-account.js),
   daftar produk (tf-plp.js), flash sale (tf-flash.js).
   Gaya: .tf-pgn di tf-base.css. Muat sebelum skrip pemakainya.

   tfPager(nav, { total, per, page, unit, href })
   - nav    : elemen <nav class="tf-pgn" hidden>; disembunyikan bila hanya satu halaman
   - unit   : kata di belakang jumlah ("transaksi", "produk")
   - href(n): opsional; bila ada, nomor jadi tautan asli (?page=n) supaya bisa
              dibuka di tab baru dan dijelajahi mesin pencari
   Pemakai menangani klik pada [data-pg]. Nomor diringkas: 1 … 4 5 6 … 12
   ===================================================================== */
(function () {
	'use strict';
	function nums(cur, last) {
		var out = [], prev = 0;
		for (var i = 1; i <= last; i++) {
			if (i !== 1 && i !== last && Math.abs(i - cur) > 1) continue;
			if (i - prev === 2) out.push(prev + 1); else if (i - prev > 2) out.push(0);   /* 0 = elipsis */
			out.push(i); prev = i;
		}
		return out;
	}
	window.tfPager = function (nav, o) {
		var last = Math.max(1, Math.ceil(o.total / o.per)), page = Math.min(Math.max(1, o.page), last);
		nav.hidden = last < 2;
		if (last < 2) { nav.innerHTML = ''; return; }
		function btn(n, cls, label, inner, off, extra) {
			if (o.href) return '<a class="tf-pgn__b' + cls + '"' + (off ? ' aria-disabled="true"' : ' href="' + o.href(n).replace(/&/g, '&amp;').replace(/"/g, '&quot;') + '" data-pg="' + n + '"') + ' aria-label="' + label + '"' + (extra || '') + '>' + inner + '</a>';
			return '<button type="button" class="tf-pgn__b' + cls + '" data-pg="' + n + '" aria-label="' + label + '"' + (off ? ' disabled' : '') + (extra || '') + '>' + inner + '</button>';
		}
		function arrow(n, dir, text, off) {
			var ic = '<svg class="tf-i" aria-hidden="true"><use href="#i-chevron-' + dir + '"/></svg>', t = '<span>' + text + '</span>';
			return btn(n, ' tf-pgn__b--nav', 'Halaman ' + text.toLowerCase(), dir === 'left' ? ic + t : t + ic, off);
		}
		nav.innerHTML = '<div class="tf-pgn__bar">' + arrow(page - 1, 'left', 'Sebelumnya', page === 1) + '<div class="tf-pgn__seg">' +
			nums(page, last).map(function (n) { return n ? btn(n, n === page ? ' is-on' : '', 'Halaman ' + n, n, false, n === page ? ' aria-current="page"' : '') : '<span class="tf-pgn__gap" aria-hidden="true">…</span>'; }).join('') +
			'</div>' + arrow(page + 1, 'right', 'Berikutnya', page === last) + '</div>' +
			'<p class="tf-pgn__info" aria-live="polite"><span>Menampilkan </span>' + ((page - 1) * o.per + 1) + '–' + Math.min(page * o.per, o.total) + ' dari ' + o.total + '<span> ' + o.unit + '</span></p>';
	};
})();
