/* =====================================================================
   Toffin v2 · tf-info.js — perilaku bersama halaman info (.ip-*)
   Penyorot navigasi cepat: chip/TOC menyala mengikuti bagian yang sedang
   terlihat. rootMargin atas = tinggi nav sticky; band bawah negatif agar
   hanya pita atas viewport yang dihitung, chip berpindah sekali per bagian.
   Dulu skrip ini ditulis inline (duplikat) di 3 halaman info.
   ===================================================================== */
(function () {
	'use strict';
	var chips = [].slice.call(document.querySelectorAll('.ip-toc__item, .ip-chip'));
	if (!chips.length || !('IntersectionObserver' in window)) return;
	var cls = chips[0].classList.contains('ip-toc__item') ? 'is-current' : 'is-active';
	var secs = chips.map(function (c) { return document.querySelector(c.getAttribute('href')); });
	var io = new IntersectionObserver(function (entries) {
		entries.forEach(function (e) {
			if (!e.isIntersecting) return;
			var i = secs.indexOf(e.target);
			if (i < 0) return;
			chips.forEach(function (c, n) { c.classList.toggle(cls, n === i); });
		});
	}, { rootMargin: '-80px 0px -65% 0px' });
	secs.forEach(function (s) { if (s) io.observe(s); });
})();
