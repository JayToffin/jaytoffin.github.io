/* =====================================================================
   Toffin v2 · tf-sort.js — dropdown "Urutkan", satu komponen untuk semua daftar produk.
   Markup: .tf-sort > .tf-sort__btn + .tf-sort__menu > button[data-sort] (lihat product-list.html); gaya: tf-sort.css.
   Pakai: var sort = window.tfSort(elemen, function (nilai) { … });  sort.set('price');  sort.value()
   ===================================================================== */
(function () {
	'use strict';
	window.tfSort = function (root, onPick) {
		var btn = root.querySelector('.tf-sort__btn'), val = root.querySelector('[data-sort-val]'), opts = [].slice.call(root.querySelectorAll('[data-sort]'));
		function open(o) { root.classList.toggle('is-open', o); btn.setAttribute('aria-expanded', o ? 'true' : 'false'); }
		function value() { var on = root.querySelector('[data-sort][aria-selected="true"]'); return on ? on.getAttribute('data-sort') : ''; }
		function set(key) {   /* true bila kuncinya dikenal; kunci tak dikenal (mis. tautan lama) diabaikan */
			var hit = opts.filter(function (o) { return o.getAttribute('data-sort') === key; })[0];
			if (!hit) return false;
			opts.forEach(function (o) { o.setAttribute('aria-selected', o === hit ? 'true' : 'false'); });
			val.textContent = hit.textContent.trim();
			return true;
		}
		btn.addEventListener('click', function () { open(!root.classList.contains('is-open')); });
		opts.forEach(function (o) { o.addEventListener('click', function () { set(o.getAttribute('data-sort')); open(false); btn.focus({ preventScroll: true }); onPick(value()); }); });
		document.addEventListener('click', function (e) { if (!root.contains(e.target)) open(false); });
		document.addEventListener('keydown', function (e) { if (e.key === 'Escape') open(false); });
		return { set: set, value: value };
	};
})();
