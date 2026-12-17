/* Mapa de viajes: chinchetas, rutas animadas, fechas y próximo destino. */
(() => {
  const A = window.APP; if (!A) return;
  const { S, $, E } = A;
  const CASA = [1.72, 41.22];
  const SITIOS = { andorra: [1.52, 42.51], formentera: [1.43, 38.70], tailandia: [100.5, 13.75] };
  const VISITADOS = new Set(['020', '764', '724']);
  let mundo = null, modo = 'mundo', cargando = false;

  const dondeEs = t => t.lat != null ? [t.lon, t.lat] : SITIOS[String(t.p).toLowerCase()] || null;
  const hoy = () => { const d = new Date(); d.setHours(0, 0, 0, 0); return d; };
  const fechaLocal = s => { const [y, m, d] = String(s).split('-').map(Number); return y ? new Date(y, m - 1, d) : null; };
  const faltan = f => { const d = fechaLocal(f); return d ? Math.round((d - hoy()) / 864e5) : null; };

  async function cargarMundo() {
    if (mundo || cargando) return; cargando = true;
    try {
      const t = await (await fetch('mapa/countries-50m.json')).json();
      mundo = topojson.feature(t, t.objects.countries).features;
      pintar();
    } catch (e) { cargando = false; }
  }

  function pin(x, y, cls, badge, i) {
    return `<g class="pin ${cls}" data-pin="${i}" transform="translate(${x.toFixed(1)} ${y.toFixed(1)})" style="animation-delay:${0.15 * i + 0.2}s">
      <g class="pl"><path d="M0 0C-9-10-13-15-13-21A7 7 0 0 1 0-25A7 7 0 0 1 13-21C13-15 9-10 0 0Z" fill="${cls === 'nx' ? '#7a5cc4' : '#e2325a'}" stroke="#fff" stroke-width="2"/>
      ${cls === 'nx' ? '<text y="-15" text-anchor="middle" font-size="12" font-weight="800" fill="#fff">?</text>' : '<circle cy="-19" r="3.5" fill="#fff"/>'}
      ${badge ? `<g transform="translate(11 -30)"><rect x="-4" y="-9" width="24" height="16" rx="8" fill="#ffc93c"/><text x="8" y="3" text-anchor="middle" font-size="11" font-weight="800" fill="#3a0a1e">${badge}</text></g>` : ''}</g>
      ${cls === 'nx' ? '<circle class="ring" r="10"/>' : ''}
      <circle r="22" cy="-12" fill="transparent"/></g>`;
  }

  function pintar() {
    const svg = $('#map'); if (!svg) return;
    const w = svg.clientWidth || 340, h = Math.round(w * (modo === 'mundo' ? 0.6 : 0.8));
    svg.setAttribute('viewBox', `0 0 ${w} ${h}`); svg.style.height = h + 'px';
    if (!window.d3 || !window.topojson) { svg.innerHTML = ''; return; }
    if (!mundo) { svg.innerHTML = `<text x="${w / 2}" y="${h / 2}" text-anchor="middle" fill="#8a4560" font-weight="800">Cargando el mapa…</text>`; cargarMundo(); return; }
    const sitios = S.trips.map(t => ({ t, ll: dondeEs(t) })).filter(s => s.ll);
    const nx = S.next && isFinite(S.next.lat) ? [S.next.lon, S.next.lat] : null;
    const puntos = modo === 'mundo'
      ? [[-12, 34], [112, 4], [28, 56], CASA, ...sitios.map(s => s.ll), ...(nx ? [nx] : [])]
      : [[-3.6, 37.6], [4.4, 43.4]];
    const pr = (modo === 'mundo' ? d3.geoNaturalEarth1() : d3.geoMercator()).fitExtent([[16, 30], [w - 16, h - 12]], { type: 'MultiPoint', coordinates: puntos });
    const path = d3.geoPath(pr);
    const dentro = ([x, y]) => x > -10 && y > -10 && x < w + 10 && y < h + 10;
    const arco = (a, b) => { const p = pr(a), q = pr(b), mx = (p[0] + q[0]) / 2, my = (p[1] + q[1]) / 2 - Math.hypot(q[0] - p[0], q[1] - p[1]) * 0.3; return `M${p[0]} ${p[1]}Q${mx} ${my} ${q[0]} ${q[1]}`; };
    let out = `<path class="grat" d="${path(d3.geoGraticule10())}"/>`;
    out += mundo.map(f => `<path class="land ${VISITADOS.has(f.id) ? 'vis' : ''}" d="${path(f) || ''}"/>`).join('');
    const casa = pr(CASA);
    sitios.forEach(s => { out += `<path class="arc" d="${arco(CASA, s.ll)}"/>`; });
    if (nx) out += `<path class="arc nx" d="${arco(CASA, nx)}"/>`;
    out += `<g transform="translate(${casa[0]} ${casa[1]})"><circle class="home" r="4"/><text x="7" y="13" font-size="10" font-weight="800" fill="#3a0a1e">casa</text></g>`;
    const pos = sitios.map(s => pr(s.ll));
    pos.forEach((p, i) => pos.forEach((q, j) => { if (j > i && Math.hypot(p[0] - q[0], p[1] - q[1]) < 26) { p[0] -= 12; q[0] += 12; } }));
    sitios.forEach((s, i) => { const p = pos[i]; if (dentro(p)) out += pin(p[0], p[1], '', s.t.n > 1 ? '×' + s.t.n : '', i); });
    if (nx) { const p = pr(nx); if (dentro(p)) out += pin(p[0], p[1], 'nx', '', 'nx'); }
    svg.innerHTML = out;
  }

  function abrirPop(id, ev) {
    const pop = $('#mpop'), box = $('.mapw').getBoundingClientRect();
    let html = '';
    if (id === 'nx') {
      const n = S.next, d = faltan(n.f);
      html = `<b>${E(n.p)}</b><div style="font-weight:800;color:#5b3fa6">Próximo destino</div><ul>${n.f ? `<li>${E(fechaLocal(n.f).toLocaleDateString('es-ES', { day: 'numeric', month: 'long', year: 'numeric' }))}</li>` : ''}${d != null ? `<li>${d > 0 ? `Faltan ${d} días` : d === 0 ? '¡Es hoy!' : 'Ya ha pasado'}</li>` : ''}</ul>`;
    } else {
      const t = S.trips[+id]; if (!t) return;
      const fechas = [t.d, ...(t.ds || [])].filter(Boolean);
      if ((t.n || 1) > fechas.length) for (let k = fechas.length + 1; k <= t.n; k++) fechas.push(`${k}ª vez`);
      html = `<b>${E(t.p)}</b>${t.n > 1 ? `<div style="font-weight:800;color:var(--rasp)">Hemos ido ${+t.n} veces</div>` : ''}<ul>${fechas.map(f => `<li>${E(f)}</li>`).join('')}</ul>${t.v ? `<button type="button" class="mvid" data-vid="${E(t.v)}" data-poster="${E(t.poster || '')}"><span hidden><b>${E(t.p)}</b></span>▶ Ver vídeo</button>` : ''}`;
    }
    pop.innerHTML = `<button class="x" data-mclose aria-label="Cerrar">×</button>${html}`;
    pop.hidden = false;
    const x = Math.min(Math.max(8, ev.clientX - box.left - 100), box.width - 248), y = ev.clientY - box.top + 12;
    pop.style.left = x + 'px'; pop.style.top = Math.min(y, box.height - 40) + 'px';
  }

  function pintarProximo() {
    const el = $('#nextd'); if (!el) return;
    const n = S.next;
    if (el.dataset.edit === '1') {
      el.innerHTML = `<form id="nxf"><input id="nxp" placeholder="¿A dónde? (ej. París)" value="${E(n ? n.p : '')}" aria-label="Destino"><input id="nxd" type="date" value="${E(n ? n.f : '')}" aria-label="Fecha"><button>Guardar</button>${n ? '<button type="button" id="nxdel" style="background:#c9b8f0;color:#3a0a1e">Quitar</button>' : ''}</form>`;
      return;
    }
    if (!n) { el.innerHTML = `<span>✈️ ¿Cuál será el próximo viaje?</span><button id="nxe">＋ Próximo destino</button>`; return; }
    const d = faltan(n.f);
    el.innerHTML = `<div style="flex:1"><small style="font-weight:800;color:#7a5cc4">PRÓXIMO DESTINO</small><br><b>${E(n.p)}</b> ${d != null ? `<span class="cd">· ${d > 0 ? `faltan ${d} días` : d === 0 ? '¡es hoy!' : 'ya fuimos'}</span>` : ''}</div><button id="nxe">Cambiar</button>`;
  }

  async function guardarProximo(p, f) {
    A.toast('Buscando ' + p + '…');
    try {
      const r = await fetch('https://nominatim.openstreetmap.org/search?format=json&limit=1&accept-language=es&q=' + encodeURIComponent(p));
      const j = await r.json();
      if (!j.length) return A.toast('No encuentro ese sitio. Prueba con otro nombre.');
      S.next = { p, lat: +j[0].lat, lon: +j[0].lon, f };
      $('#nextd').dataset.edit = '0'; pintarProximo(); pintar();
      A.enviar('next_set', S.next);
      A.toast('¡Próximo destino guardado!');
    } catch (e) { A.toast('No he podido buscar el sitio. ¿Hay internet?'); }
  }

  document.addEventListener('click', e => {
    const t = e.target;
    const mz = t.closest('[data-mz]');
    if (mz) { modo = mz.dataset.mz; document.querySelectorAll('[data-mz]').forEach(b => b.classList.toggle('on', b === mz)); $('#mpop').hidden = true; pintar(); return; }
    const p = t.closest('#map .pin');
    if (p) { abrirPop(p.dataset.pin, e); return; }
    if (t.closest('[data-mclose]') || (t.closest('#map') && !p)) { $('#mpop').hidden = true; return; }
    if (t.id === 'nxe') { $('#nextd').dataset.edit = '1'; pintarProximo(); $('#nxp').focus(); return; }
    if (t.id === 'nxdel') { S.next = null; $('#nextd').dataset.edit = '0'; pintarProximo(); pintar(); A.enviar('next_clear', {}); return; }
  });
  document.addEventListener('submit', e => {
    if (e.target.id !== 'nxf') return; e.preventDefault(); e.stopImmediatePropagation();
    const p = $('#nxp').value.trim(), f = $('#nxd').value; if (!p) return;
    guardarProximo(p, f);
  }, true);

  let rz; addEventListener('resize', () => { clearTimeout(rz); rz = setTimeout(pintar, 200); });
  A.hooks.push(() => { pintar(); if ($('#nextd').dataset.edit !== '1') pintarProximo(); });
  pintarProximo(); pintar(); cargarMundo();
  // Repintar cuando la parada se hace visible (el SVG mide 0 mientras está oculta)
  new MutationObserver(() => { if ($('#viajes').classList.contains('on')) pintar(); }).observe($('#viajes'), { attributes: true, attributeFilter: ['class'] });
})();
