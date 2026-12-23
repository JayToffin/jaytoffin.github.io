/* =====================================================================
   Toffin v2 · tf-chat.js  (23 Des 2026)
   Logika halaman Toffin AI Assistant (chat-ai.html). Tanpa jQuery/Swiper.
   PROTOTIPE: jawaban AI, daftar produk, dan daftar mesin masih data contoh;
   di backend diganti panggilan API. Riwayat disimpan di localStorage
   dengan kunci dan bentuk yang sama dengan halaman lama ('chatHistory').
   Pemicu contoh (dari teks pertanyaan):
     "mesin kopi" / "rekomendasi mesin"        → baris produk + tombol keranjang
     "list mesin banyak" / "daftar mesin banyak" → pop up Daftar Mesin
     "list mesin" / "daftar mesin"             → baris mesin milik pelanggan
   ===================================================================== */
(function () {
	'use strict';
	var $ = function (s, r) { return (r || document).querySelector(s); };
	var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
	var app = $('#ca-app'); if (!app) return;

	var scrollEl = $('[data-ca-scroll]'), hello = $('[data-ca-hello]'), msgs = $('[data-ca-msgs]');
	var form = $('[data-ca-form]'), input = $('[data-ca-input]'), sendBtn = $('[data-ca-send]');
	var histEl = $('[data-ca-hist]'), histEmpty = $('[data-ca-hist-empty]'), histSearch = $('[data-ca-hsearch]');
	var pick = $('[data-ca-pick]'), bookDlg = $('#ca-book'), machDlg = $('#ca-machines');
	var mlist = $('[data-ca-mlist]'), mempty = $('[data-ca-mempty]'), msearch = $('[data-ca-msearch]'), museBtn = $('[data-ca-muse]');
	var mqMobile = window.matchMedia('(max-width: 991.98px)');
	var KEY = 'chatHistory', busy = false, selected = null, pending = null, loaded = 0;

	function esc(s) { return String(s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
	function ico(id) { return '<svg class="tf-i" aria-hidden="true"><use href="#' + id + '"/></svg>'; }
	function toast(html, o) { if (window.tfUI) window.tfUI.toast(html, o); }

	/* ---------- data contoh ---------- */
	var PRODUCTS = [
		{ img: 'images/product-1.jpg', title: 'Nuova Simonelli Appia Life V (2 Groups)', price: 'Rp 112.000.000' },
		{ img: 'images/product-2.jpg', title: 'Victoria Arduino VA388 Black Eagle T3 2 Group', price: 'Rp 81.500.000' },
		{ img: 'images/product-3.jpg', title: 'Victoria Arduino VA388 Black Eagle T3 2 Group', price: 'Rp 61.750.000' },
		{ img: 'images/product-1.jpg', title: 'Nuova Simonelli Appia Life V (2 Groups)', price: 'Rp 112.000.000' },
		{ img: 'images/product-2.jpg', title: 'Victoria Arduino VA388 Black Eagle T3 2 Group', price: 'Rp 81.500.000' },
		{ img: 'images/product-3.jpg', title: 'Victoria Arduino VA388 Black Eagle T3 2 Group', price: 'Rp 61.750.000' }
	];
	var M = function (title, serial, location) { return { img: 'images/product-1.jpg', title: title, serial: serial, location: location }; };
	var MACHINES = [
		M('Appia Life Compact', 'SN-A12345', 'Jakarta'), M('Black Eagle VA388', 'SN-B67890', 'Bandung'), M('Oscar Mood', 'SN-C54321', 'Bali'),
		M('Victoria Arduino Eagle One Prima', 'SN-D98765', 'Surabaya'), M('Victoria Arduino Eagle One', 'SN-E11111', 'Medan'),
		M('Victoria Arduino Eagle One Prima', 'SN-F22222', 'Semarang'), M('Nuova Simonelli Aurelia', 'SN-G33333', 'Makassar'),
		M('Victoria Arduino Eagle One Prima', 'SN-H44444', 'Yogyakarta'), M('Victoria Arduino Eagle One Prima', 'SN-I55555', 'Bali'),
		M('Victoria Arduino Eagle One Prima', 'SN-J66666', 'Jakarta'), M('Black Eagle VA388', 'SN-B67890', 'Bandung'), M('Oscar Mood', 'SN-C54321', 'Bali'),
		M('Victoria Arduino Eagle One Prima', 'SN-D98765', 'Surabaya'), M('Victoria Arduino Eagle One', 'SN-E11111', 'Medan'),
		M('Victoria Arduino Eagle One Prima', 'SN-F22222', 'Semarang'), M('Nuova Simonelli Aurelia', 'SN-G33333', 'Makassar'),
		M('Victoria Arduino Eagle One Prima', 'SN-H44444', 'Yogyakarta'), M('Victoria Arduino Eagle One Prima', 'SN-I55555', 'Bali'),
		M('Victoria Arduino Eagle One Prima', 'SN-J66666', 'Jakarta')
	];

	/* ---------- riwayat (localStorage) ---------- */
	var history = [];
	try { history = JSON.parse(localStorage.getItem(KEY) || '[]') || []; } catch (e) { history = []; }
	function save() { try { localStorage.setItem(KEY, JSON.stringify(history)); } catch (e) { /* penyimpanan penuh / diblokir: abaikan */ } }
	function renderHistory() {
		var q = (histSearch.value || '').trim().toLowerCase(), seen = {}, list = [];
		for (var i = history.length - 1; i >= 0 && list.length < 10; i--) {
			var h = history[i];
			if (h.sender !== 'user-ai' || seen[h.text]) continue;
			seen[h.text] = 1;
			if (!q || h.text.toLowerCase().indexOf(q) > -1) list.push(h.text);
		}
		histEl.innerHTML = list.map(function (t) { return '<button type="button" class="ca-hist__i" title="' + esc(t) + '">' + esc(t) + '</button>'; }).join('');
		histEmpty.hidden = list.length > 0;
		histEmpty.textContent = q ? 'Tidak ada riwayat yang cocok.' : 'Belum ada riwayat. Pertanyaan Anda akan muncul di sini.';
	}
	histEl.addEventListener('click', function (e) {
		var b = e.target.closest('.ca-hist__i'); if (!b) return;
		closeSide(); ask(b.getAttribute('title'));
	});
	histSearch.addEventListener('input', renderHistory);

	/* ---------- pesan ---------- */
	function toBottom() { scrollEl.scrollTop = scrollEl.scrollHeight; }
	function bubble(kind, text) {
		var row = document.createElement('div'); row.className = 'ca-msg ca-msg--' + kind;
		if (kind === 'ai') row.innerHTML = '<img src="images/AI-logo.png" alt="" class="ca-msg__av" width="30" height="30">';
		var b = document.createElement('div'); b.className = 'ca-msg__b'; b.textContent = text || '';
		row.appendChild(b); msgs.appendChild(row); toBottom();
		return b;
	}
	function push(sender, text) { history.push({ sender: sender, text: text, time: new Date().toISOString() }); save(); }

	function ask(text) {
		text = (text || '').trim();
		if (!text || busy) return;
		busy = true; hello.hidden = true;
		bubble('user', text); push('user-ai', text); renderHistory();
		input.value = ''; grow(); syncSend();
		var b = bubble('ai');
		b.innerHTML = '<span class="ca-dots" role="status" aria-label="AI sedang mengetik"><i></i><i></i><i></i></span>';
		setTimeout(function () { answer(b, text); }, 600);
	}
	function answer(b, userText) {
		var reply = 'Respon AI: ' + userText, i = 0;   /* PROTOTIPE: diganti jawaban API */
		b.textContent = '';
		(function type() {
			i = Math.min(reply.length, i + 2); b.textContent = reply.slice(0, i); toBottom();
			if (i < reply.length) return setTimeout(type, 14);
			push('ai', reply); busy = false; syncSend();
			var low = userText.toLowerCase();
			if (low.indexOf('mesin kopi') > -1 || low.indexOf('rekomendasi mesin') > -1) productRail(PRODUCTS);
			else if (low.indexOf('list mesin banyak') > -1 || low.indexOf('daftar mesin banyak') > -1) openMachines();
			else if (low.indexOf('list mesin') > -1 || low.indexOf('daftar mesin') > -1) machineRail(MACHINES.slice(0, 3).concat(MACHINES.slice(0, 3)));
		})();
	}

	/* ---------- lampiran: produk ---------- */
	function productRail(items) {
		var rail = document.createElement('div'); rail.className = 'ca-rail';
		rail.innerHTML = items.map(function (p) {
			return '<article class="ca-prod"><img src="' + esc(p.img) + '" alt="" loading="lazy" width="150" height="150">' +
				'<span class="ca-prod__t">' + esc(p.title) + '</span><span class="ca-prod__p">' + esc(p.price) + '</span>' +
				'<button type="button" class="tf-btn" data-ca-cart="' + esc(p.title) + '">+ Keranjang</button></article>';
		}).join('');
		msgs.appendChild(rail); toBottom();
	}
	msgs.addEventListener('click', function (e) {
		var c = e.target.closest('[data-ca-cart]');
		if (c) return toast('<b>' + esc(c.getAttribute('data-ca-cart')) + '</b> ditambahkan ke keranjang', { link: { href: 'cart.html', label: 'Lihat keranjang' } });
		var m = e.target.closest('.ca-mach');
		if (m && m._m) select(m._m);
	});

	/* ---------- lampiran: mesin ---------- */
	function machCard(m) {
		var b = document.createElement('button'); b.type = 'button'; b.className = 'ca-mach'; b._m = m;
		b.innerHTML = '<img src="' + esc(m.img) + '" alt="" loading="lazy" width="52" height="52"><span class="ca-mach__txt"><span class="ca-mach__t">' + esc(m.title) +
			'</span><span class="ca-mach__m">SN: ' + esc(m.serial) + '</span><span class="ca-mach__m">Lokasi: ' + esc(m.location) + '</span></span><span class="ca-mach__chk">' + ico('i-check') + '</span>';
		return b;
	}
	function machineRail(items) {
		var rail = document.createElement('div'); rail.className = 'ca-rail';
		items.forEach(function (m) { rail.appendChild(machCard(m)); });
		msgs.appendChild(rail); toBottom();
	}
	function mark(root, m) { $$('.ca-mach', root).forEach(function (el) { var on = el._m === m; el.classList.toggle('is-on', on); el.setAttribute('aria-pressed', on ? 'true' : 'false'); }); }
	function select(m) {
		selected = m; mark(msgs, m);
		pick.hidden = !m;
		if (m) { $('[data-ca-pick-name]').textContent = m.title; $('[data-ca-pick-meta]').textContent = 'SN: ' + m.serial + ' · ' + m.location; }
		toBottom();
	}
	$('[data-ca-unpick]').addEventListener('click', function () { select(null); });

	/* ---------- pop up Daftar Mesin: 5 per muatan, tambah saat digulir ---------- */
	function filtered() {
		var q = (msearch.value || '').trim().toLowerCase();
		return MACHINES.filter(function (m) { return !q || (m.title + ' ' + m.serial + ' ' + m.location).toLowerCase().indexOf(q) > -1; });
	}
	function more(n) {
		var all = filtered(), part = all.slice(loaded, loaded + (n || 5));
		part.forEach(function (m) { mlist.appendChild(machCard(m)); });
		loaded += part.length;
		mempty.hidden = all.length > 0; mlist.hidden = all.length === 0;
		mark(mlist, pending);
	}
	function resetList() { mlist.innerHTML = ''; loaded = 0; more(5); mlist.scrollTop = 0; }
	function openMachines() { pending = null; museBtn.disabled = true; msearch.value = ''; resetList(); machDlg.showModal(); }
	mlist.addEventListener('scroll', function () { if (mlist.scrollTop + mlist.clientHeight >= mlist.scrollHeight - 10) more(5); });
	mlist.addEventListener('click', function (e) {
		var m = e.target.closest('.ca-mach'); if (!m) return;
		pending = m._m; mark(mlist, pending); museBtn.disabled = false;
	});
	msearch.addEventListener('input', function () { pending = null; museBtn.disabled = true; resetList(); });
	museBtn.addEventListener('click', function () { if (!pending) return; machDlg.close(); select(pending); });

	/* ---------- pop up Form Booking Service ---------- */
	$('[data-ca-book]').addEventListener('click', function () {
		if (!selected) return toast('Pilih mesin terlebih dahulu', { kind: 'warn' });
		var f = $('[data-ca-bookform]'), sel = f.elements.mesin, has = false;
		f.reset();
		$$('option', sel).forEach(function (o) { if (o.value === selected.title || o.textContent === selected.title) has = true; });
		if (!has) { var o = document.createElement('option'); o.textContent = selected.title; sel.appendChild(o); }
		sel.value = selected.title;
		bookDlg.showModal();
	});
	$('[data-ca-bookform]').addEventListener('submit', function (e) {
		e.preventDefault();   /* PROTOTIPE: di backend lanjut ke pembayaran booking */
		bookDlg.close();
		toast('Booking servis untuk <b>' + esc(this.elements.mesin.value) + '</b> dicatat', { kind: 'ok' });
	});
	$$('.ca-dlg').forEach(function (d) {
		d.addEventListener('click', function (e) { if (e.target === d || e.target.closest('[data-ca-dlg-close]')) d.close(); });
	});

	/* ---------- kolom tulis ---------- */
	function grow() { input.style.height = 'auto'; input.style.height = Math.min(input.scrollHeight, 160) + 'px'; }
	function syncSend() { sendBtn.disabled = busy || !input.value.trim(); }
	input.addEventListener('input', function () { grow(); syncSend(); });
	input.addEventListener('keydown', function (e) {
		if (e.key === 'Enter' && !e.shiftKey && !e.isComposing) { e.preventDefault(); ask(input.value); }   /* Shift+Enter = baris baru */
	});
	form.addEventListener('submit', function (e) { e.preventDefault(); ask(input.value); });
	$$('[data-ca-sug]').forEach(function (b) { b.addEventListener('click', function () { ask(b.getAttribute('data-ca-sug')); }); });

	/* ---------- chat baru ---------- */
	$('[data-ca-new]').addEventListener('click', function () {
		if (busy) return;
		history = []; save(); msgs.innerHTML = ''; hello.hidden = false; select(null);
		input.value = ''; grow(); syncSend(); renderHistory(); closeSide(); scrollEl.scrollTop = 0;
	});

	/* ---------- sisi kiri: laci di ponsel, lipat di desktop ---------- */
	var scrim = $('.ca-scrim');
	function closeSide() { app.classList.remove('is-side'); scrim.hidden = true; }
	$('[data-ca-side-toggle]').addEventListener('click', function () {
		if (mqMobile.matches) { var on = !app.classList.contains('is-side'); app.classList.toggle('is-side', on); scrim.hidden = !on; }
		else app.classList.toggle('is-collapsed');
	});
	$$('[data-ca-side-close]').forEach(function (b) { b.addEventListener('click', closeSide); });
	document.addEventListener('keydown', function (e) { if (e.key === 'Escape') closeSide(); });
	(mqMobile.addEventListener ? mqMobile.addEventListener.bind(mqMobile, 'change') : mqMobile.addListener.bind(mqMobile))(closeSide);

	renderHistory(); grow(); syncSend();
})();
