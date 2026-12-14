/* Ruleta: canciones, pelis pendientes, planes y quién elige. */
(() => {
  const A = window.APP; if (!A) return;
  const { S, $, E } = A;
  const COL = ['#e2325a', '#ffc93c', '#ff7a96', '#8fd694', '#b99cff', '#7fd0e8', '#ff9f43', '#ffb3c4'];
  const TABS = [['canciones', 'Canciones'], ['pelis', 'Pelis pendientes'], ['planes', 'Planes'], ['quien', '¿Quién elige?']];
  let tab = 'canciones', giro = 0, girando = false, enRueda = [], res = null;

  const spot = s => s.u || 'https://open.spotify.com/search/' + encodeURIComponent(s.t + ' ' + (s.a || ''));
  function lista() {
    if (tab === 'canciones') return S.rsongs.map(s => ({ l: s.t, sub: s.a, raw: s }));
    if (tab === 'pelis') return S.movies.filter(m => !m.s).map(m => ({ l: m.t, raw: m }));
    if (tab === 'planes') return S.ideas.map(i => ({ l: i.t, raw: i }));
    return [{ l: S.names[1] }, { l: S.names[0] }, { l: S.names[1] }, { l: S.names[0] }];
  }
  const barajar = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.random() * (i + 1) | 0; [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const corto = (s, n) => s.length > n ? s.slice(0, n - 1) + '…' : s;

  function rueda() {
    const L = lista();
    enRueda = L.length > 16 ? barajar(L).slice(0, 16) : L;
    const n = enRueda.length;
    if (!n) return `<p class="mempty">No hay nada en esta ruleta todavía.</p>`;
    const R = 150, c = 150;
    let seg = '';
    enRueda.forEach((it, i) => {
      const a0 = (i / n) * 2 * Math.PI - Math.PI / 2, a1 = ((i + 1) / n) * 2 * Math.PI - Math.PI / 2, am = (a0 + a1) / 2;
      const big = a1 - a0 > Math.PI ? 1 : 0;
      seg += n === 1 ? `<circle cx="${c}" cy="${c}" r="${R}" fill="${COL[0]}"/>` : `<path d="M${c} ${c}L${c + R * Math.cos(a0)} ${c + R * Math.sin(a0)}A${R} ${R} 0 ${big} 1 ${c + R * Math.cos(a1)} ${c + R * Math.sin(a1)}Z" fill="${COL[i % COL.length]}" stroke="#fff" stroke-width="2"/>`;
      const deg = am * 180 / Math.PI;
      seg += `<text transform="translate(${c} ${c}) rotate(${deg}) translate(${R - 12} 0)" text-anchor="end" dominant-baseline="middle" font-size="${n > 10 ? 10.5 : 13}" font-weight="800" fill="${[1, 3, 5].includes(i % COL.length) ? '#3a0a1e' : '#fff'}">${E(corto(it.l, n > 10 ? 18 : 22))}</text>`;
    });
    return `<div class="wheelbox"><svg class="ptr" viewBox="0 0 34 40"><path d="M17 40L2 8A15 15 0 0 1 32 8Z" fill="#3a0a1e"/><circle cx="17" cy="12" r="5" fill="#ffc93c"/></svg>
      <svg class="wh-s" id="whS" viewBox="0 0 300 300" style="transform:rotate(${giro}deg)">${seg}<circle cx="150" cy="150" r="148" fill="none" stroke="#fff" stroke-width="4"/></svg>
      <button class="hub" id="spin">¡Gira!</button></div>`;
  }

  function editor() {
    if (tab === 'canciones') return `<details class="wlist"><summary>Canciones de la ruleta (${S.rsongs.length}) · añadir o quitar</summary>
      <div class="chips">${S.rsongs.map(s => `<span>${E(s.t)}<button data-rdel="song" data-t="${E(s.t)}" aria-label="Quitar ${E(s.t)}">×</button></span>`).join('')}</div>
      <form class="wadd" id="radd"><input id="ra1" placeholder="Canción"><input id="ra2" placeholder="Artista"><input id="ra3" placeholder="Enlace de Spotify (opcional)" type="url"><button>Añadir</button></form>
      <p class="sample" style="font-size:12px;color:var(--soft);margin:6px 0 0">Truco: en Spotify, en la canción, toca «Compartir → Copiar enlace» y pégalo aquí. Así se abre directamente esa canción.</p></details>`;
    if (tab === 'planes') return `<details class="wlist"><summary>Planes de la ruleta (${S.ideas.length}) · añadir o quitar</summary>
      <div class="chips">${S.ideas.map(s => `<span>${E(s.t)}<button data-rdel="idea" data-t="${E(s.t)}" aria-label="Quitar ${E(s.t)}">×</button></span>`).join('')}</div>
      <form class="wadd" id="radd"><input id="ra1" placeholder="Nuevo plan"><button>Añadir</button></form></details>`;
    if (tab === 'pelis') return `<p style="font-size:13px;color:var(--soft);text-align:center;margin:4px 0 0">Salen las pelis pendientes. Para añadir más, ve a la parada de Pelis.</p>`;
    return '';
  }

  function pintar() {
    const el = $('#wh'); if (!el || girando) return;
    el.innerHTML = `<div class="wtabs">${TABS.map(([k, l]) => `<button data-wt="${k}" class="${k === tab ? 'on' : ''}">${l}</button>`).join('')}</div>${rueda()}<div id="wres"></div>${editor()}`;
    if (res) mostrar(res, false);
  }

  function mostrar(it, nuevo) {
    const box = $('#wres'); if (!box) return;
    let acts = '';
    if (tab === 'canciones' && it.raw) acts = `<a class="btn" href="${E(spot(it.raw))}" target="_blank" rel="noopener">▶ Escuchar en Spotify</a>`;
    if (tab === 'pelis' && it.raw) acts = `<button data-wseen="${E(it.raw.t)}">✓ Ya la hemos visto</button>`;
    box.innerHTML = `<div class="wres"><small style="font-weight:800;color:var(--soft)">${tab === 'quien' ? 'Hoy elige…' : 'Ha salido…'}</small><b>${E(it.l)}</b>${it.sub ? `<div style="color:var(--soft);font-weight:700">${E(it.sub)}</div>` : ''}<div class="acts">${acts}<button id="spin2" style="background:#ffe6ec;color:var(--ink)">Otra vez</button></div></div>`;
    if (nuevo) { const r = box.getBoundingClientRect(); A.hearts(r.left + r.width / 2, r.top, 10); }
  }

  function girar() {
    if (girando || !enRueda.length) return;
    const n = enRueda.length, k = Math.random() * n | 0;
    const centro = (k + 0.5) / n * 360;
    const base = giro - (giro % 360);
    giro = base + 360 * (5 + (Math.random() * 3 | 0)) + (360 - centro) + (Math.random() - 0.5) * (300 / n);
    girando = true; res = null; $('#wres').innerHTML = '';
    const s = $('#whS'); s.style.transform = `rotate(${giro}deg)`;
    setTimeout(() => { girando = false; res = enRueda[k]; mostrar(res, true); }, 4700);
  }

  document.addEventListener('click', e => {
    const t = e.target.closest('button'); if (!t) return;
    if (t.dataset.wt) { tab = t.dataset.wt; res = null; pintar(); return; }
    if (t.id === 'spin' || t.id === 'spin2') { girar(); return; }
    if (t.dataset.rdel) {
      const tt = t.dataset.t;
      if (t.dataset.rdel === 'song') { S.rsongs.splice(S.rsongs.findIndex(s => s.t === tt), 1); A.enviar('song_del', { t: tt }); }
      else { S.ideas.splice(S.ideas.findIndex(s => s.t === tt), 1); A.enviar('idea_del', { t: tt }); }
      const open = true; pintar(); const d = $('.wlist'); if (d && open) d.open = true; return;
    }
    if (t.dataset.wseen) { const m = S.movies.find(x => x.t === t.dataset.wseen); if (m) { m.s = 1; A.enviar('movie_set', { t: m.t, s: 1 }); A.toast('¡Pasada a vistas!'); res = null; pintar(); } }
  });
  document.addEventListener('submit', e => {
    if (e.target.id !== 'radd') return; e.preventDefault(); e.stopImmediatePropagation();
    const t = $('#ra1').value.trim(); if (!t) return;
    if (tab === 'canciones') {
      const a = $('#ra2').value.trim(), u = $('#ra3').value.trim();
      if (S.rsongs.some(s => s.t.toLowerCase() === t.toLowerCase())) return A.toast('Esa ya está');
      const it = { t, a, u: /^https:\/\/open\.spotify\.com\//.test(u) ? u : '' };
      S.rsongs.push(it); A.enviar('song_add', it);
    } else {
      if (S.ideas.some(s => s.t.toLowerCase() === t.toLowerCase())) return A.toast('Ese ya está');
      S.ideas.push({ t }); A.enviar('idea_add', { t });
    }
    A.toast('Añadido a la ruleta'); pintar(); const d = $('.wlist'); if (d) d.open = true;
  }, true);

  A.hooks.push(() => { const d = $('.wlist'); const o = d && d.open; pintar(); const d2 = $('.wlist'); if (d2 && o) d2.open = true; });
  pintar();
})();
