/* ============================================================
   CONTACT PAGE · Officine Allegra
   Form validation · Lazy-loaded global map (MapLibre)
   ============================================================ */
(function () {

  // ---------- Form: validation + fake submit ----------
  const form = document.getElementById('contactForm');
  if (form) {
    const submitBtn = form.querySelector('.form-submit');
    const success = form.querySelector('.form-success');
    const errorBox = form.querySelector('.form-error');

    // ---------- EmailJS config ----------
    const EMAILJS_PUBLIC_KEY  = 'IKWHQKcHhN3neGtzk';
    const EMAILJS_SERVICE_ID  = 'service_fp8tmfq';
    const EMAILJS_TEMPLATE_ID = 'template_c0cmeem';
    if (window.emailjs) emailjs.init({ publicKey: EMAILJS_PUBLIC_KEY });

    const formLoadTime = Date.now();

    const validators = {
      name: v => v.trim().length >= 2,
      email: v => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.trim()),
      message: v => v.trim().length >= 5,
      consent: (v, el) => el.checked,
    };

    function validateField(input) {
      const fn = validators[input.name];
      if (!fn) return true;
      const ok = fn(input.value, input);
      const wrap = input.closest('.field') || input.closest('.field-check');
      if (wrap) wrap.classList.toggle('has-error', !ok);
      return ok;
    }

    // inline validation: blur to validate, input to clear errors
    form.querySelectorAll('input, select, textarea').forEach(el => {
      el.addEventListener('blur', () => validateField(el));
      el.addEventListener('input', () => {
        const wrap = el.closest('.field') || el.closest('.field-check');
        if (wrap && wrap.classList.contains('has-error')) validateField(el);
      });
    });

    form.addEventListener('submit', e => {
      e.preventDefault();

      // Anti-spam: honeypot filled OR submitted suspiciously fast → drop silently
      const hp = form.querySelector('.hp-field input');
      if ((hp && hp.value.trim() !== '') || (Date.now() - formLoadTime) < 3000) {
        form.classList.add('is-submitted');
        success.classList.add('is-visible');
        return;
      }

      let allOk = true;
      form.querySelectorAll('[required]').forEach(el => {
        if (!validateField(el)) allOk = false;
      });
      if (!allOk) {
        const firstErr = form.querySelector('.has-error');
        if (firstErr) firstErr.scrollIntoView({ behavior: 'smooth', block: 'center' });
        return;
      }

      submitBtn.classList.add('is-loading');
      submitBtn.disabled = true;
      if (errorBox) errorBox.classList.remove('is-visible');

      const showSuccess = () => {
        submitBtn.classList.remove('is-loading');
        form.classList.add('is-submitted');
        success.classList.add('is-visible');
        success.scrollIntoView({ behavior: 'smooth', block: 'center' });
      };
      const showError = () => {
        submitBtn.classList.remove('is-loading');
        submitBtn.disabled = false;
        if (errorBox) {
          errorBox.textContent = 'Sorry — your message could not be sent. Please try again, or email info@officineallegra.com directly.';
          errorBox.classList.add('is-visible');
          errorBox.scrollIntoView({ behavior: 'smooth', block: 'center' });
        }
      };

      // Not wired up yet? Fall back to a visual success so the form still behaves
      // until EMAILJS_TEMPLATE_ID is set.
      if (!window.emailjs || EMAILJS_TEMPLATE_ID.indexOf('REPLACE') === 0) {
        console.warn('[contact] EmailJS not configured yet — set EMAILJS_TEMPLATE_ID. Showing success without sending.');
        setTimeout(showSuccess, 900);
        return;
      }

      emailjs.sendForm(EMAILJS_SERVICE_ID, EMAILJS_TEMPLATE_ID, form, { publicKey: EMAILJS_PUBLIC_KEY })
        .then(showSuccess)
        .catch((err) => {
          console.error('[contact] EmailJS failed →', 'status:', err && err.status, '| text:', err && err.text, '| raw:', err);
          showError();
        });
    });
  }

  // ---------- Map: lazy-load MapLibre + render world markers on click ----------
  const locations = [
    { lat: 45.4364, lng: 9.3500, name: 'Milan', country: 'Italy', primary: true },
    { lat: 23.6345, lng: -102.5528, name: 'Mexico' },
    { lat: 40.4637, lng: -3.7492, name: 'Spain' },
    { lat: 55.3781, lng: -3.4360, name: 'United Kingdom' },
    { lat: 46.2276, lng: 2.2137, name: 'France' },
    { lat: 39.0742, lng: 21.8243, name: 'Greece' },
    { lat: 47.4116, lng: 28.3699, name: 'Moldova' },
    { lat: 41.3775, lng: 64.5853, name: 'Uzbekistan' },
    { lat: 45.9432, lng: 24.9668, name: 'Romania' },
    { lat: 42.7087, lng: 19.3744, name: 'Montenegro' },
    { lat: 23.8859, lng: 45.0792, name: 'Saudi Arabia' },
    { lat: 28.3949, lng: 84.1240, name: 'Nepal' },
    { lat: -30.5595, lng: 22.9375, name: 'South Africa' },
    { lat: 14.0583, lng: 108.2772, name: 'Vietnam' },
    { lat: 12.8797, lng: 121.7740, name: 'Philippines' },
    { lat: -2.5489, lng: 118.0149, name: 'Indonesia' },
  ];

  // MapLibre GL JS + OpenFreeMap (gaya Positron), sama dengan peta cabang di
  // Toffin-V2. Sebelumnya Leaflet + basemap Esri World Light Gray: Esri tidak
  // pernah menyatakan endpoint tanpa API key itu boleh dipakai situs komersial,
  // dan metadata service-nya menandai dirinya "In mature support; no longer
  // updated". OpenFreeMap menyatakan terang-terangan: gratis, tanpa batas,
  // tanpa registrasi, tanpa API key, tanpa cookie.
  // Versi 5.x yang dipakai, bukan 6.x, karena 6 hanya mengirim bundel ESM.
  // integrity = berkas dari CDN ditolak browser kalau isinya berubah; menaikkan
  // versi berarti mengganti hash-nya juga.
  const MAPLIBRE_CSS = {
    url: 'https://unpkg.com/maplibre-gl@5.24.1/dist/maplibre-gl.css',
    integrity: 'sha384-uTttxo/aOKbdE5RlD/SPzSDoDmNvGlUYPjONi2MN/b7c9HPSvW07OIuyP7uL6jxK',
  };
  const MAPLIBRE_JS = {
    url: 'https://unpkg.com/maplibre-gl@5.24.1/dist/maplibre-gl.js',
    integrity: 'sha384-nXMl9YiLoSG5KBPTFgvxVuIqQQcqIvo0bFrvoEaGJC6r7IibIzF1S36Zbf/sKBtL',
  };
  // Satu-satunya titik yang perlu diganti kalau pindah penyedia peta.
  const MAP_STYLE = 'https://tiles.openfreemap.org/styles/positron';

  const loadStylesheet = ({ url, integrity }) => new Promise((resolve, reject) => {
    if (document.querySelector(`link[href="${url}"]`)) return resolve();
    const link = document.createElement('link');
    link.rel = 'stylesheet';
    link.href = url;
    link.integrity = integrity;
    link.crossOrigin = 'anonymous';
    link.onload = resolve;
    link.onerror = reject;
    document.head.appendChild(link);
  });

  const loadScript = ({ url, integrity }) => new Promise((resolve, reject) => {
    if (document.querySelector(`script[src="${url}"]`)) return resolve();
    const s = document.createElement('script');
    s.src = url;
    s.integrity = integrity;
    s.crossOrigin = 'anonymous';
    s.async = true;
    s.onload = resolve;
    s.onerror = reject;
    document.body.appendChild(s);
  });

  // Pin berbentuk tetesan (SVG), ujung bawahnya tepat di koordinat.
  // Dibungkus satu lapis: MapLibre memasang position:absolute dan transform di
  // elemen marker, sedangkan .oa-pin butuh position:relative untuk menaruh
  // cincin pulsa workshop di ujung pin.
  const PIN_SVG = '<svg class="oa-pin-svg" viewBox="0 0 24 32" aria-hidden="true" focusable="false"><path d="M12 1C5.9 1 1 5.9 1 12c0 7.9 11 19 11 19s11-11.1 11-19C23 5.9 18.1 1 12 1z"/><circle cx="12" cy="12" r="4.2"/></svg>';
  const PIN_SIZE = { workshop: [28, 37], market: [20, 27] };
  const createPin = (primary) => {
    const [w, h] = primary ? PIN_SIZE.workshop : PIN_SIZE.market;
    const wrap = document.createElement('div');
    wrap.style.width = `${w}px`;
    wrap.style.height = `${h}px`;
    wrap.style.cursor = 'pointer';
    const pin = document.createElement('span');
    pin.className = primary ? 'oa-pin oa-pin--workshop' : 'oa-pin oa-pin--market';
    pin.innerHTML = (primary ? '<span class="pin-ring"></span>' : '') + PIN_SVG;
    wrap.appendChild(pin);
    return wrap;
  };

  // Melempar error kalau perangkat tidak mendukung WebGL — ditangkap di loadMap.
  const initMap = (container) => {
    const maplibregl = window.maplibregl;
    const map = new maplibregl.Map({
      container,
      style: MAP_STYLE,
      center: [10, 22], // MapLibre pakai [lng, lat]
      zoom: 1,
      // Atribusi "OpenFreeMap © OpenMapTiles Data from OpenStreetMap" datang
      // otomatis dari TileJSON dan wajib terlihat; jangan diisi manual (jadi
      // dobel) dan jangan disembunyikan lewat CSS.
      attributionControl: { compact: false },
      // Pengganti scrollWheelZoom: false — roda mouse dan geser satu jari
      // tetap menggulir halaman, zoom lewat ctrl/⌘ + scroll atau tombol.
      cooperativeGestures: true,
    });
    map.addControl(new maplibregl.NavigationControl({ showCompass: false }), 'top-left');

    const bounds = new maplibregl.LngLatBounds();
    locations.forEach(loc => {
      const subtitle = loc.primary ? 'Workshop · Officine Allegra' : 'Market presence';
      const popup = new maplibregl.Popup({
        closeButton: false,
        // Popup muncul di atas kepala pin: tinggi pin + sedikit jarak.
        offset: (loc.primary ? PIN_SIZE.workshop[1] : PIN_SIZE.market[1]) + 4,
        className: 'oa-popup-wrap',
        focusAfterOpen: false,
      }).setHTML(`
        <div class="oa-popup">
          <span class="oa-popup-eyebrow">${loc.primary ? '— Workshop' : '— Presence'}</span>
          <h5>${loc.name}${loc.country ? ` <span class="oa-popup-country">· ${loc.country}</span>` : ''}</h5>
          <p>${subtitle}</p>
        </div>`);
      new maplibregl.Marker({ element: createPin(loc.primary), anchor: 'bottom' })
        .setLngLat([loc.lng, loc.lat])
        .setPopup(popup)
        .addTo(map);
      bounds.extend([loc.lng, loc.lat]);
    });

    // maxZoom 3 di MapLibre setara zoom 4 di Leaflet (ubin 512px vs 256px).
    map.fitBounds(bounds, { padding: 40, maxZoom: 3, duration: 0 });
  };

  const loadMapBtn = document.getElementById('loadMapBtn');
  const mapPlaceholder = document.getElementById('mapPlaceholder');
  const mapFrame = document.getElementById('globalMap');

  if (loadMapBtn && mapPlaceholder && mapFrame) {
    let loaded = false;
    const loadMap = async () => {
      if (loaded) return;
      loaded = true;
      loadMapBtn.disabled = true;
      loadMapBtn.textContent = 'Loading…';
      let mapContainer = null;
      try {
        await loadStylesheet(MAPLIBRE_CSS);
        await loadScript(MAPLIBRE_JS);
        mapContainer = document.createElement('div');
        mapContainer.className = 'oa-map';
        mapPlaceholder.replaceWith(mapContainer);
        initMap(mapContainer);
      } catch (err) {
        // CDN gagal, atau perangkat tanpa WebGL: kembalikan placeholder
        // supaya bingkainya tidak kosong dan tombolnya bisa dicoba lagi.
        if (mapContainer && mapContainer.isConnected) mapContainer.replaceWith(mapPlaceholder);
        loaded = false;
        loadMapBtn.disabled = false;
        loadMapBtn.textContent = 'Retry';
      }
    };
    loadMapBtn.addEventListener('click', e => { e.stopPropagation(); loadMap(); });
    mapPlaceholder.addEventListener('click', loadMap);
  }

})();
