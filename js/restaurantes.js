/* Restaurantes: mapa de Cataluña con los sitios donde hemos ido y los pendientes. */
(() => {
  const A = window.APP; if (!A) return;
  const { S, $, E } = A;
  if (!Array.isArray(S.restos)) S.restos = [];
  const CASA = [1.81, 41.235]; // Sitges
  const CAT = ['08', '17', '25', '43'];
  let prov = null, paises = null, finos = [], tab = 1, zona = 'cat', cargando = false;

  const gmaps = r => 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(r.t + ' ' + (r.c || ''));
  const corazones = n => '♥'.repeat(n) + '<span style="color:#e9c1cd">' + '♥'.repeat(5 - n) + '</span>';

  async function cargarMapa() {
    if (prov || cargando) return; cargando = true;
    try {
      const [p, w, f] = await Promise.all([fetch('mapa/provincias.json').then(r => r.json()), fetch('mapa/countries-50m.json').then(r => r.json()), fetch('mapa/islas-andorra.json').then(r => r.json()).catch(() => ({ features: [] }))]);
      finos = f.features;
      prov = topojson.feature(p, p.objects.provinces).features;
      paises = topojson.feature(w, w.objects.countries).features.filter(f => ['250', '020'].includes(f.id));
      pintarMapa();
    } catch (e) { cargando = false; }
  }

  function pin(x, y, r, i) {
    const ido = r.s === 1;
    return `<g class="pin" data-ri="${i}" transform="translate(${x.toFixed(1)} ${y.toFixed(1)})" style="animation-delay:${0.05 * i}s">
      <g class="pl"><path d="M0 0C-8-9-11-13-11-18A6 6 0 0 1 0-21A6 6 0 0 1 11-18C11-13 8-9 0 0Z" fill="${ido ? '#e2325a' : '#fff'}" stroke="${ido ? '#fff' : '#7a5cc4'}" stroke-width="2.2"/>
      <text y="-12.5" text-anchor="middle" font-size="9" font-weight="800" fill="${ido ? '#fff' : '#7a5cc4'}">${ido ? '♥' : '?'}</text></g>
      <circle r="18" cy="-10" fill="transparent"/></g>`;
  }

  const ZONAS = {
    cat: [[0.16, 40.52], [3.33, 42.86]],
    casa: [[1.45, 41.1], [2.4, 41.55]],
    and: [[1.40, 42.42], [1.79, 42.66]],
    for: [[1.36, 38.63], [1.61, 38.80]],
  };
  const MARCO = { cat: 0.95, casa: 0.8, and: 0.75, for: 0.75 };
  const enFormentera = r => r.lat != null && r.lat < 39.2 && r.lat > 38.5 && r.lon > 1.1 && r.lon < 1.8;
  const ROSA = ['08', '17', '25', '43', '07'];

  function pintarMapa() {
    const svg = $('#rmap'); if (!svg) return;
    const w = svg.clientWidth || 340, h = Math.round(w * (MARCO[zona] || 0.8));
    svg.setAttribute('viewBox', `0 0 ${w} ${h}`); svg.style.height = h + 'px';
    if (!window.d3 || !window.topojson) return;
    if (!prov) { svg.innerHTML = `<text x="${w / 2}" y="${h / 2}" text-anchor="middle" fill="#8a4560" font-weight="800">Cargando el mapa…</text>`; cargarMapa(); return; }
    const pr = d3.geoMercator().fitExtent([[10, 10], [w - 10, h - 10]], { type: 'MultiPoint', coordinates: ZONAS[zona] });
    const path = d3.geoPath(pr);
    const tierra = path => paises.map(f => `<path class="${f.id === '020' ? 'cat' : 'land'}" d="${path(f) || ''}"/>`).join('')
      + prov.map(f => `<path class="${ROSA.includes(f.id) ? 'cat' : 'land'}" d="${path(f) || ''}"/>`).join('');
    let out = tierra(path) + finos.map(f => `<path class="cat fino" d="${path(f) || ''}"/>`).join('');
    const etiqueta = (n, ll, prj) => { const p = (prj || pr)(ll); return `<text class="lbl" x="${p[0]}" y="${p[1]}" text-anchor="middle">${n}</text>`; };
    if (zona === 'cat') {
      [['Girona', [2.6, 42.12]], ['Barcelona', [1.95, 41.72]], ['Lleida', [1.05, 41.85]], ['Tarragona', [0.95, 41.1]], ['Andorra', [1.55, 42.72]]].forEach(([n, ll]) => { out += etiqueta(n, ll); });
    }
    if (zona === 'and') out += etiqueta('Andorra', [1.58, 42.6]);
    if (zona === 'for') out += etiqueta('Formentera', [1.5, 38.76]);
    // recuadro pequeño con Formentera abajo a la derecha (en el mapa de Cataluña)
    let pr2 = null;
    if (zona === 'cat') {
      const x0 = Math.round(w * 0.6), y0 = Math.round(h * 0.72), x1 = w - 12, y1 = h - 12;
      pr2 = d3.geoMercator().fitExtent([[x0 + 8, y0 + 18], [x1 - 8, y1 - 6]], { type: 'MultiPoint', coordinates: ZONAS.for });
      const path2 = d3.geoPath(pr2);
      out += `<defs><clipPath id="rclip"><rect x="${x0}" y="${y0}" width="${x1 - x0}" height="${y1 - y0}" rx="12"/></clipPath></defs>
        <rect x="${x0}" y="${y0}" width="${x1 - x0}" height="${y1 - y0}" rx="12" fill="#cfeaf7" stroke="#fff" stroke-width="3"/>
        <g clip-path="url(#rclip)">${(finos.length ? finos.filter(f => f.id !== 'AD') : prov.filter(f => f.id === '07')).map(f => `<path class="cat fino" d="${path2(f) || ''}"/>`).join('')}</g>
        <text class="lbl" x="${x0 + 10}" y="${y0 + 14}">Formentera</text>`;
    }
    const c = pr(CASA);
    if (zona === 'cat' || zona === 'casa') out += `<g transform="translate(${c[0]} ${c[1]})"><circle class="home" r="4"/><text x="7" y="13" font-size="10" font-weight="800" fill="#3a0a1e">casa</text></g>`;
    // primero los de la otra pestaña (en pequeño), luego los de esta
    const donde = r => r.lat == null ? null : (pr2 && enFormentera(r) ? pr2 : pr)([r.lon, r.lat]);
    const lista = S.restos.map((r, i) => ({ r, i, p: donde(r) })).filter(o => o.p && o.p[0] > -20 && o.p[1] > -20 && o.p[0] < w + 20 && o.p[1] < h + 20);
    lista.forEach((a, k) => lista.forEach((b, j) => { if (j > k && Math.hypot(a.p[0] - b.p[0], a.p[1] - b.p[1]) < 14) { b.p = [b.p[0] + 14, b.p[1] - 4]; } }));
    lista.filter(o => o.r.s !== tab).forEach(o => { out += `<g opacity=".35" style="pointer-events:none">${pin(o.p[0], o.p[1], o.r, o.i)}</g>`; });
    lista.filter(o => o.r.s === tab).forEach(o => { out += pin(o.p[0], o.p[1], o.r, o.i); });
    svg.innerHTML = out;
  }

  function pintarLista() {
    const ul = $('#rlist'); if (!ul) return;
    const ido = S.restos.filter(r => r.s === 1).length, pen = S.restos.length - ido;
    document.querySelector('[data-rt="1"]').textContent = `Hemos ido · ${ido}`;
    document.querySelector('[data-rt="0"]').textContent = `Pendientes · ${pen}`;
    let L = S.restos.map((r, i) => ({ r, i })).filter(o => o.r.s === tab);
    if (tab === 1) L.sort((a, b) => b.r.r - a.r.r);
    ul.innerHTML = L.length ? L.map(({ r, i }) => `<li data-rl="${i}"><span class="ic">${r.s ? '🍽️' : '📌'}</span><span><b>${E(r.t)}</b><small>${E(r.c || '')}${r.lat == null ? ' · sin ubicación' : ''}</small></span>${r.s ? `<span class="hz">${corazones(r.r)}</span>` : ''}</li>`).join('')
      : `<li style="cursor:default;justify-content:center;color:var(--soft);font-weight:700">${tab ? 'Añadid aquí vuestro primer restaurante 👇' : 'Nada pendiente. ¡Apuntad sitios que queráis probar!'}</li>`;
  }

  function pintar() { pintarMapa(); pintarLista(); }

  function abrir(i, ev) {
    const r = S.restos[i]; if (!r) return;
    const pop = $('#rpop'), box = $('#rmapw').getBoundingClientRect();
    pop.innerHTML = `<button class="x" data-rclose aria-label="Cerrar">×</button><b>${E(r.t)}</b><div style="font-weight:700;color:var(--soft)">${E(r.c || '')}</div>
      ${r.s ? `<div class="rate" aria-label="Nota">${[1, 2, 3, 4, 5].map(n => `<button data-rrate="${n}" data-i="${i}" class="${n <= r.r ? 'on' : ''}" aria-label="${n} corazones">♥</button>`).join('')}</div>` : ''}
      <div class="acts"><a href="${E(gmaps(r))}" target="_blank" rel="noopener">📍 Cómo llegar</a>${r.s ? '' : `<button data-rido="${i}">✓ Ya hemos ido</button>`}<button data-rquit="${i}" style="background:#eee;color:#555">Quitar</button></div>`;
    pop.hidden = false;
    const x = ev ? ev.clientX - box.left - 100 : box.width / 2 - 110, y = ev ? ev.clientY - box.top + 12 : 20;
    pop.style.left = Math.min(Math.max(8, x), box.width - 248) + 'px';
    pop.style.top = Math.max(8, Math.min(y, box.height - 60)) + 'px';
  }

  async function buscar(t, c) {
    const q = async s => {
      const r = await fetch('https://nominatim.openstreetmap.org/search?format=json&limit=1&accept-language=es&countrycodes=es,ad&q=' + encodeURIComponent(s));
      const j = await r.json(); return j.length ? { lat: +j[0].lat, lon: +j[0].lon } : null;
    };
    try { return (await q(`${t}, ${c}`)) || (await q(`${c}, Cataluña`)) || (await q(c)); } catch (e) { return null; }
  }

  document.addEventListener('click', e => {
    const t = e.target;
    const rt = t.closest('[data-rt]');
    if (rt) { tab = +rt.dataset.rt; document.querySelectorAll('[data-rt]').forEach(b => b.classList.toggle('on', b === rt)); $('#rpop').hidden = true; pintar(); return; }
    const rz = t.closest('[data-rz]');
    if (rz) { zona = rz.dataset.rz; document.querySelectorAll('[data-rz]').forEach(b => b.classList.toggle('on', b === rz)); $('#rpop').hidden = true; pintarMapa(); return; }
    const p = t.closest('#rmap .pin');
    if (p) { abrir(+p.dataset.ri, e); return; }
    const li = t.closest('[data-rl]');
    if (li) { $('#rmapw').scrollIntoView({ behavior: 'smooth', block: 'center' }); abrir(+li.dataset.rl, null); return; }
    const b = t.closest('button');
    if (b && b.dataset.rrate) { const r = S.restos[+b.dataset.i]; r.r = +b.dataset.rrate; A.enviar('resto_set', { t: r.t, r: r.r }); abrir(+b.dataset.i, null); pintarLista(); return; }
    if (b && b.dataset.rido) { const i = +b.dataset.rido, r = S.restos[i]; r.s = 1; A.enviar('resto_set', { t: r.t, s: 1 }); A.toast('¡Pasado a «Hemos ido»! Ponle nota 💕'); tab = 1; document.querySelectorAll('[data-rt]').forEach(x => x.classList.toggle('on', x.dataset.rt === '1')); pintar(); abrir(i, null); return; }
    if (b && b.dataset.rquit !== undefined) { const r = S.restos[+b.dataset.rquit]; if (!r) return; S.restos.splice(+b.dataset.rquit, 1); A.enviar('resto_del', { t: r.t }); $('#rpop').hidden = true; pintar(); return; }
    if (t.closest('[data-rclose]') || (t.closest('#rmap') && !p)) { $('#rpop').hidden = true; }
  });

  document.addEventListener('submit', async e => {
    if (e.target.id !== 'radf') return; e.preventDefault(); e.stopImmediatePropagation();
    const t = $('#rfn').value.trim(), c = $('#rfc').value.trim(), s = +$('#rfs').value;
    if (!t) return;
    if (S.restos.some(r => r.t.toLowerCase() === t.toLowerCase())) return A.toast('Ese restaurante ya está');
    A.toast('Buscando ' + t + '…');
    const ll = await buscar(t, c);
    const r = { t, c, lat: ll ? ll.lat : null, lon: ll ? ll.lon : null, s, r: 0 };
    S.restos.push(r); A.enviar('resto_add', r);
    $('#rfn').value = ''; $('#rfc').value = '';
    tab = s; document.querySelectorAll('[data-rt]').forEach(x => x.classList.toggle('on', +x.dataset.rt === s));
    pintar();
    A.toast(ll ? (s ? '¡Añadido! Tócalo en el mapa para ponerle nota' : '¡Añadido a pendientes!') : 'Añadido, pero no he encontrado dónde está en el mapa');
  }, true);

  let rz; addEventListener('resize', () => { clearTimeout(rz); rz = setTimeout(pintarMapa, 200); });
  A.hooks.push(() => { if ($('#rpop').hidden) pintar(); else pintarLista(); });
  pintar(); cargarMapa();
  new MutationObserver(() => { if ($('#restaurantes').classList.contains('on')) pintarMapa(); }).observe($('#restaurantes'), { attributes: true, attributeFilter: ['class'] });
})();
