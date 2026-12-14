/* =====================================================================
   Toffin v2 · tf-card.js — kartu produk bersama (audit redesign langkah 3)
   Satu-satunya tempat markup kartu produk dirender JS (.tf-product + .fs-*,
   galeri .tf-pg). Dipakai tf-plp.js, tf-reco.js, tf-flash.js; muat berkas
   ini sebelum ketiganya. Markup yang sama juga ada statis di index.html &
   detail-produk.html — kalau kartu berubah, ubah di sini dan di sana.
   Produksi (Odoo): fungsi ini menjadi satu template QWeb.

   tfCard(p, o)
     p: {name, imgs[], price, old, off?} — off dihitung dari old/price bila kosong
     o: {href, imgBase, soon, extra}
        href    tujuan tautan kartu (default detail-produk.html)
        imgBase awalan path gambar (tf-reco memakai 'images/')
        soon    kartu sesi berikutnya flash sale: tanpa tag, harga disamarkan,
                tombol "Ingatkan saya" (data-fs-remind)
        extra   HTML tambahan setelah baris harga (mis. countdown flash sale)
   tfCard.skeleton(n, attr) — n kartu rangka; attr penanda (data-tf-skel /
     data-fs-skel) supaya pemanggil bisa menghapusnya lagi.
   ===================================================================== */
(function () {
	'use strict';
	function esc(s) { return String(s).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;'); }
	function rupiah(n) { return 'Rp ' + String(n).replace(/\B(?=(\d{3})+(?!\d))/g, '.'); }

	window.tfCard = function (p, o) {
		o = o || {};
		var href = o.href || 'detail-produk.html';
		var off = p.off != null ? p.off : (p.old && p.price ? Math.round((1 - p.price / p.old) * 100) : 0);
		var n = esc(p.name), base = o.imgBase || '';
		return '<div class="tf-product' + (o.soon ? ' is-soon' : '') + '">'
			+ '<div class="text"><p class="tf-product__fav"><span><a href="#" aria-label="Simpan ke favorit"><svg class="tf-i tf-i--2x" aria-hidden="true"><use href="#i-heart"/></svg></a></span></p></div>'
			+ '<div class="tf-pg swiper" data-tf-pg><div class="swiper-wrapper">'
			+ p.imgs.map(function (src, i) { return '<div class="swiper-slide"><a href="' + href + '" class="tf-product__img"><img class="img-fluid" src="' + base + src + '" alt="' + n + ' - foto ' + (i + 1) + '" draggable="false"' + (i ? ' loading="lazy"' : '') + '></a></div>'; }).join('')
			+ '</div><div class="swiper-pagination tf-pg__dots"></div></div>'
			+ (o.soon ? '' : off ? '<div class="fs-tag">-' + off + '%</div>' : '')   /* kartu "akan datang" tanpa label Segera (Rendi 2 Des) */
			+ '<div class="fs-body">'
			+ '<h3 class="fs-product-title"><a href="' + href + '">' + n + '</a></h3>'
			+ '<div class="fs-price-row"><div class="fs-price">'
			+ (o.soon ? '<span class="fs-price-new fs-price-new--soon">Rp ??.???</span>' : '<span class="fs-price-new">' + rupiah(p.price) + '</span>')
			+ (p.old && (off || o.soon) ? '<span class="fs-price-old">' + rupiah(p.old) + '</span>' : '')
			+ '</div></div>'
			+ (o.extra || '')
			+ '<div class="fs-actions">' + (o.soon
				? '<button type="button" class="fs-btn fs-btn-remind" data-fs-remind aria-pressed="false"><svg class="tf-i" aria-hidden="true"><use href="#i-bell"/></svg><span>Ingatkan saya</span></button>'
				: '<a class="fs-btn fs-btn-primary" href="#">+ Keranjang</a>') + '</div>'
			+ '</div></div>';
	};

	window.tfCard.skeleton = function (n, attr) {
		var h = '';
		for (var i = 0; i < n; i++) h += '<div class="tf-skel" ' + (attr || 'data-tf-skel') + '><div class="tf-skel__media"></div><div class="tf-skel__body"><span class="tf-skel__line"></span><span class="tf-skel__line tf-skel__line--w60"></span><span class="tf-skel__line tf-skel__line--w40"></span></div></div>';
		return h;
	};
})();
