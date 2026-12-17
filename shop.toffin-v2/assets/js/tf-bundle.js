/* =====================================================================
   Toffin v2 · tf-bundle.js — halaman promo bundling (product-bundle.html).
   - Add to cart: bila ada produk di paket yang punya varian (data-variants),
     buka popup #bundle-variant dan wajib pilih semua varian dulu; bila tidak
     ada, paket langsung masuk keranjang (contoh: angka keranjang + notifikasi).
     Alur produksi: POST /apiv2/bundle/cart dengan bundle_id + product_id.
   - Paket berisi 10 produk atau lebih (MANY): foto, judul, dan tautan kartu
     membuka pop up #bundle-items; di bawah itu panel di dalam kartu.
   - Paket > 10 produk: ubin "+N produk lainnya" membuka sisa slide.
   - Tab segmen (Home, Cafe, … = kartu beranda) + urutkan untuk grid kartu.
   Vanilla JS; modal dibuka lewat Bootstrap 4 (jQuery tiruan bundle Odoo).
   ===================================================================== */
(function () {
	'use strict';
	function esc(s) { return String(s).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;'); }

	/* ---------- keranjang (contoh tanpa backend); umpan balik lewat window.tfUI (tf-nav.js) ---------- */
	function toast(html) { window.tfUI.toast(html, { link: { href: 'cart.html', label: 'Lihat keranjang' } }); }
	function addToCart(bundle, btn) {
		var title = (bundle.querySelector('.fs-product-title, .tf-bundle__title') || {}).textContent || 'Paket';
		window.tfUI.badge(1);
		toast('Paket <b>' + esc(title.trim()) + '</b> masuk keranjang');
		if (btn) {
			var html = btn.innerHTML;
			btn.classList.add('is-added'); btn.disabled = true;
			btn.innerHTML = '<svg class="tf-i" aria-hidden="true"><use href="#i-check"/></svg> Masuk keranjang';
			setTimeout(function () { btn.classList.remove('is-added'); btn.disabled = false; btn.innerHTML = html; }, 1800);
		}
	}

	/* ---------- Add to cart: popup varian bila perlu ---------- */
	var modal = document.getElementById('bundle-variant');
	var list = modal && modal.querySelector('[data-bv-list]'), form = modal && modal.querySelector('[data-bv-form]');
	var current = null;
	function variantsOf(el) { return (el.getAttribute('data-variants') || '').split('|').filter(Boolean); }
	document.addEventListener('click', function (e) {
		var btn = e.target.closest('[data-bundle-cta]'); if (!btn) return;
		var bundle = btn.closest('[data-tf-bundle]'), items = [].slice.call(bundle.querySelectorAll('[data-name]'));
		/* produk sama bisa muncul dua kali di markup (slider & daftar isi): ambil sekali per nama */
		var seen = {}; items = items.filter(function (p) { var n = p.getAttribute('data-name'); if (seen[n]) return false; seen[n] = 1; return true; });
		var need = items.filter(function (p) { return variantsOf(p).length; });
		if (!need.length || !modal) { addToCart(bundle, btn); return; }   /* tanpa varian: langsung masuk keranjang */
		current = { bundle: bundle, btn: btn };
		/* yang harus dipilih paling atas, lalu yang hanya punya satu varian, lalu sisanya */
		function rank(p) { var k = variantsOf(p).length; return k > 1 ? 0 : k ? 1 : 2; }
		items = [0, 1, 2].reduce(function (out, r) { return out.concat(items.filter(function (p) { return rank(p) === r; })); }, []);
		var rows = items.map(function (p, i) {
			var v = variantsOf(p);
			return '<div class="bv-item' + (v.length ? ' bv-item--need' : '') + (v.length === 1 ? ' is-single' : '') + '">'
				+ '<div class="bv-thumb"><img src="' + p.getAttribute('data-img') + '" alt=""></div>'
				+ '<div class="bv-info"><p class="bv-name">' + esc(p.getAttribute('data-name')) + ' </p>'
				+ (v.length
					? '<span class="bv-label" id="bv-l' + i + '">Varian Warna</span><div class="pd-chips" role="radiogroup" aria-labelledby="bv-l' + i + '">'
						+ v.map(function (o) { return '<label class="pd-chip"><input type="radio" name="bv-' + i + '" value="' + esc(o) + '"' + (v.length === 1 ? ' checked' : '') + '><span>' + esc(o) + '</span></label>'; }).join('')   /* satu pilihan saja: langsung terpilih */
						+ '</div><span class="bv-err" role="alert">Pilih varian warna.</span>'
					: '')   /* produk tanpa varian: cukup nama */
				+ '</div></div>';
		});
		/* paket berisi banyak produk: yang tanpa pilihan dilipat satu baris, supaya pilihan warna tidak tenggelam di daftar panjang */
		var rest = rows.slice(need.length);
		list.innerHTML = rows.slice(0, need.length).join('') + (items.length >= MANY && rest.length
			? '<details class="bv-rest"><summary>' + rest.length + ' produk lain di paket ini <svg class="tf-i" aria-hidden="true"><use href="#i-chevron-down"/></svg></summary>' + rest.join('') + '</details>'
			: rest.join(''));
		if (window.jQuery) window.jQuery(modal).modal('show');
	});
	if (form) {
		form.addEventListener('change', function (e) { var it = e.target.closest('.bv-item'); if (it) it.classList.remove('is-invalid'); });
		form.addEventListener('submit', function (e) {
			e.preventDefault();
			var bad = [].filter.call(list.querySelectorAll('.bv-item--need'), function (it) { var no = !it.querySelector('input:checked'); it.classList.toggle('is-invalid', no); return no; });
			if (bad.length) { bad[0].querySelector('input').focus({ preventScroll: true }); bad[0].scrollIntoView({ block: 'nearest', behavior: 'smooth' }); return; }
			if (window.jQuery) window.jQuery(modal).modal('hide');
			if (current) addToCart(current.bundle, current.btn);
		});
	}

	/* ---------- isi paket: panel di atas foto kartu, tanpa memanjangkan kartu (lihat product-bundle.css) ---------- */
	function placeIsi(det) {
		var card = det.closest('.tf-pk'), sum = det.querySelector('summary');
		card.style.setProperty('--isi-bottom', Math.round(card.getBoundingClientRect().bottom - sum.getBoundingClientRect().top + 6) + 'px');
	}
	/* paket berisi banyak produk: panel kartu terlalu sempit, jadi isinya dibuka di pop up #bundle-items */
	var MANY = 10, itemsModal = document.getElementById('bundle-items'), itemsFrom = null, thenAdd = null;
	function openItems(card, from) {
		function q(s) { return itemsModal.querySelector(s); }
		function text(s) { var el = card.querySelector(s); return el ? el.textContent.trim() : ''; }
		var lis = [].slice.call(card.querySelectorAll('.tf-pk__isi li'));
		q('[data-pki-name]').textContent = text('.fs-product-title');
		q('[data-pki-count]').textContent = lis.length;
		q('[data-pki-price]').textContent = text('.fs-price-new');
		q('[data-pki-old]').textContent = text('.fs-price-old');
		q('[data-pki-list]').innerHTML = lis.map(function (li) {
			var price = li.querySelector('b'), k = variantsOf(li).length;
			return '<li><a href="' + esc(li.querySelector('a').getAttribute('href')) + '"><img src="' + esc(li.getAttribute('data-img')) + '" alt=""><span><em>' + esc(li.getAttribute('data-name')) + '</em>'
				+ '<b>' + esc(price ? price.textContent : '') + '</b>' + (k > 1 ? ' <i>' + k + ' pilihan warna</i>' : '') + '</span></a></li>';
		}).join('');
		itemsFrom = from; thenAdd = null;
		window.jQuery(itemsModal).modal('show');
		q('.modal-body').scrollTop = 0;
	}
	if (itemsModal && window.jQuery) {
		itemsModal.querySelector('[data-pki-add]').addEventListener('click', function () {
			thenAdd = itemsFrom.closest('.tf-pk').querySelector('[data-bundle-cta]');
			window.jQuery(itemsModal).modal('hide');
		});
		/* tunggu pop up tertutup penuh: dua .modal yang tumpang tindih membuat halaman di belakang ikut bisa digulir */
		window.jQuery(itemsModal).on('hidden.bs.modal', function () {
			var cta = thenAdd; thenAdd = null;
			if (cta) cta.click(); else if (itemsFrom) itemsFrom.focus({ preventScroll: true });
		});
	}
	function isMany(card) { return !!(itemsModal && window.jQuery) && card.querySelectorAll('.tf-pk__isi li').length >= MANY; }
	document.querySelectorAll('.tf-pk__isi').forEach(function (det) {
		var label = det.querySelector('summary').firstChild, card = det.closest('.tf-pk');
		if (isMany(card)) {
			var sum = det.querySelector('summary');
			label.nodeValue = 'Lihat ' + det.querySelectorAll('li').length + ' produk ';
			sum.querySelector('use').setAttribute('href', '#i-chevron-right');
			sum.setAttribute('role', 'button'); sum.setAttribute('aria-haspopup', 'dialog');
			sum.addEventListener('click', function (e) { e.preventDefault(); openItems(card, sum); });
			card.querySelectorAll('[data-pk-open]').forEach(function (b) { b.removeAttribute('aria-expanded'); b.setAttribute('aria-haspopup', 'dialog'); });
			return;
		}
		det.addEventListener('toggle', function () {
			if (det.open) {
				document.querySelectorAll('.tf-pk__isi[open]').forEach(function (o) { if (o !== det) o.open = false; });   /* satu panel terbuka */
				placeIsi(det);
			}
			label.nodeValue = det.open ? 'Tutup daftar produk ' : 'Lihat semua produk ';
			det.closest('.tf-pk').querySelectorAll('[data-pk-open]').forEach(function (b) { b.setAttribute('aria-expanded', det.open); });
		});
	});
	window.addEventListener('resize', function () { document.querySelectorAll('.tf-pk__isi[open]').forEach(placeIsi); });
	/* klik foto / judul kartu = buka-tutup panel yang sama (kartu mewakili paket, bukan satu produk) */
	document.addEventListener('click', function (e) {
		var t = e.target.closest('[data-pk-open]'); if (!t) return;
		var card = t.closest('.tf-pk'); if (isMany(card)) { openItems(card, t); return; }
		var det = card.querySelector('.tf-pk__isi'); det.open = !det.open;
	});

	/* ---------- paket > 10 produk: ubin "+N produk lainnya" membuka slide tersembunyi ---------- */
	document.querySelectorAll('[data-bundle-more]').forEach(function (btn) {
		btn.addEventListener('click', function () {
			var el = btn.closest('.swiper'), tile = btn.closest('[data-bundle-more-slide]');
			el.querySelectorAll('.swiper-slide[hidden]').forEach(function (s) { s.hidden = false; });
			if (tile) tile.parentNode.removeChild(tile);
			if (el.swiper) { el.swiper.update(); el.swiper.slideNext(); }
		});
	});

	/* ---------- tab segmen + urutkan ---------- */
	var grid = document.querySelector('[data-pk-grid]');
	if (grid) {
		var cards = [].slice.call(grid.querySelectorAll('[data-pk-card]')), chips = [].slice.call(document.querySelectorAll('[data-pk-seg]'));
		var sorter = window.tfSort(document.querySelector('[data-pk-sort]'), function () { render(); }), countEl = document.querySelector('[data-pk-count]'), seg = '';
		var empty = document.createElement('p'); empty.className = 'tf-pk-empty'; empty.textContent = 'Belum ada paket untuk segmen ini.';
		function n(c, k) { return +c.getAttribute('data-' + k); }
		function render() {
			var s = sorter.value(), list = cards.slice();
			if (s === 'save') list.sort(function (a, b) { return n(b, 'save') - n(a, 'save') || n(a, 'price') - n(b, 'price'); });
			else if (s === 'price') list.sort(function (a, b) { return n(a, 'price') - n(b, 'price'); });
			else if (s === 'price_desc') list.sort(function (a, b) { return n(b, 'price') - n(a, 'price'); });
			else list.sort(function (a, b) { return n(a, 'order') - n(b, 'order'); });
			var shown = 0;
			list.forEach(function (c) { var on = !seg || c.getAttribute('data-seg') === seg; c.hidden = !on; if (on) shown++; grid.appendChild(c); });
			if (!shown) grid.appendChild(empty); else if (empty.parentNode) empty.remove();
			countEl.textContent = shown;
			chips.forEach(function (c) { c.classList.toggle('is-on', c.getAttribute('data-pk-seg') === seg); });
		}
		chips.forEach(function (c) { c.addEventListener('click', function () { seg = c.getAttribute('data-pk-seg'); render(); }); });
		/* datang dari kartu segmen beranda: product-bundle.html?seg=cafe langsung membuka tabnya */
		var want = (/[?&]seg=([^&#]+)/.exec(location.search) || [])[1];
		if (want && chips.some(function (c) { return c.getAttribute('data-pk-seg') === want; })) { seg = want; render(); }
	}
})();
