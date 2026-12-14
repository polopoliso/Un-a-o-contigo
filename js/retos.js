/* Retos: un minijuego al día, cada uno juega en su móvil, ranking mensual y global. */
(() => {
  const A = window.APP; if (!A) return;
  const { S, $, E, ls } = A;
  const JUEGOS = [
    { id: 'lluvia', n: 'Lluvia de corazones', d: 'Toca todos los corazones que caen. ¡Cuidado con los rotos, restan!', f: lluvia },
    { id: 'parejas', n: 'Parejas', d: 'Encuentra las 6 parejas con los menos intentos y lo más rápido posible.', f: parejas },
    { id: 'reflejos', n: 'Reflejos', d: 'Toca el círculo en cuanto se ponga verde. 5 rondas. Si tocas antes, penaliza.', f: reflejos },
    { id: 'simon', n: 'Simón dice', d: 'Repite la secuencia de colores. Cada ronda es más larga.', f: simon },
    { id: 'globos', n: 'Explota globos', d: 'Explota todos los globos antes de que se escapen. Los dorados valen 5.', f: globos },
    { id: 'quiz', n: 'Mini quiz', d: '5 preguntas sobre vosotros. Cuanto más rápido aciertes, más puntos.', f: quiz },
  ];
  const quien = () => ls.get('yo');
  const nombre = w => w === 'cecilu' ? S.names[1] : S.names[0];
  const otro = w => w === 'cecilu' ? 'polete' : 'cecilu';
  const hoyKey = (d = new Date()) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  const juegoDe = k => { const [y, m, d] = k.split('-').map(Number); return (Math.floor(Date.UTC(y, m - 1, d) / 864e5) + 1) % JUEGOS.length; };
  const MESES = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];
  const sc = () => S.scores || (S.scores = {});

  function resultados() {
    const dias = Object.keys(sc()).sort();
    const tot = { polete: 0, cecilu: 0 }, mes = {}, hist = [];
    for (const k of dias) {
      const r = sc()[k]; if (r.polete === undefined || r.cecilu === undefined) continue;
      const g = r.polete === r.cecilu ? null : r.polete > r.cecilu ? 'polete' : 'cecilu';
      const mk = k.slice(0, 7); mes[mk] = mes[mk] || { polete: 0, cecilu: 0 };
      if (g) { tot[g]++; mes[mk][g]++; }
      hist.push({ k, r, g });
    }
    const campeones = Object.entries(mes).filter(([mk]) => mk < hoyKey().slice(0, 7)).map(([mk, v]) => ({ mk, g: v.polete === v.cecilu ? null : v.polete > v.cecilu ? 'polete' : 'cecilu' }));
    const titulos = { polete: campeones.filter(c => c.g === 'polete').length, cecilu: campeones.filter(c => c.g === 'cecilu').length };
    return { tot, mes, hist, campeones, titulos };
  }

  function pintar() {
    const el = $('#rt'); if (!el) return;
    const yo = quien();
    if (!yo) {
      el.innerHTML = `<p style="text-align:center;font-weight:800">Antes de nada: ¿quién eres en este móvil?</p><div class="who"><button data-yo="cecilu">${A.her()}${E(S.names[1])}</button><button data-yo="polete">${A.him()}${E(S.names[0])}</button></div>`;
      return;
    }
    const k = hoyKey(), J = JUEGOS[juegoDe(k)], r = sc()[k] || {}, mio = r[yo], suyo = r[otro(yo)];
    const R = resultados(), mk = k.slice(0, 7), m = R.mes[mk] || { polete: 0, cecilu: 0 };
    const lider = m.polete === m.cecilu ? null : m.polete > m.cecilu ? 'polete' : 'cecilu';
    el.innerHTML = `<div class="today"><small style="font-weight:800;color:var(--soft)">RETO DE HOY</small><h3>${J.n}</h3><p style="margin:4px 0">${J.d}</p>
      <div class="vs"><div><small>${E(nombre(yo))} (tú)</small><b>${mio !== undefined ? mio : '—'}</b></div><div><small>${E(nombre(otro(yo)))}</small><b>${suyo === undefined ? '—' : mio === undefined ? '✓ jugado' : suyo}</b></div></div>
      ${mio === undefined ? `<button data-jugar="1" style="font-size:18px;padding:12px 26px">¡Jugar!</button>` : `<p style="font-weight:800;color:var(--deep)">${suyo === undefined ? `Ya has jugado. Falta ${E(nombre(otro(yo)))}…` : mio === suyo ? '¡Empate!' : (mio > suyo ? '¡Has ganado hoy! 🏆' : `Hoy gana ${E(nombre(otro(yo)))}`)}</p><button data-jugar="0" style="background:#fff;color:var(--deep)">Jugar por diversión</button>`}
      </div>
      <h3 style="margin:16px 0 4px;color:var(--deep)">${MESES[+mk.slice(5) - 1][0].toUpperCase() + MESES[+mk.slice(5) - 1].slice(1)}</h3>
      <div class="rank"><div class="${lider === 'cecilu' ? 'lead' : ''}"><small>${E(S.names[1])}</small><b>${m.cecilu}</b><small>días ganados</small></div><div class="${lider === 'polete' ? 'lead' : ''}"><small>${E(S.names[0])}</small><b>${m.polete}</b><small>días ganados</small></div></div>
      <h3 style="margin:16px 0 4px;color:var(--deep)">Ranking de siempre</h3>
      <div class="rank"><div><small>${E(S.names[1])}</small><b>${R.tot.cecilu}</b><small>${R.titulos.cecilu} ${R.titulos.cecilu === 1 ? 'mes ganado' : 'meses ganados'}</small></div><div><small>${E(S.names[0])}</small><b>${R.tot.polete}</b><small>${R.titulos.polete} ${R.titulos.polete === 1 ? 'mes ganado' : 'meses ganados'}</small></div></div>
      ${R.campeones.length ? `<div class="champs">${R.campeones.map(c => `🏆 ${MESES[+c.mk.slice(5) - 1]}: ${c.g ? E(nombre(c.g)) : 'empate'}`).join(' · ')}</div>` : ''}
      ${R.hist.length ? `<ul class="hist">${R.hist.slice(-7).reverse().map(h => `<li><span>${h.k.slice(8)}/${h.k.slice(5, 7)} · ${JUEGOS[juegoDe(h.k)].n}</span><span>${E(S.names[1])} ${h.r.cecilu} – ${h.r.polete} ${E(S.names[0])}</span></li>`).join('')}</ul>` : ''}
      <p style="text-align:center;margin-top:10px"><button data-yo="" style="background:none;color:var(--soft);font-size:13px;min-height:30px;text-decoration:underline">No soy ${E(nombre(yo))}</button></p>`;
  }

  /* ---------- marco del juego ---------- */
  let fin = null;
  function abrir(J) {
    const gm = $('#gm'); gm.hidden = false;
    gm.innerHTML = `<div class="gtop"><span>${J.n}</span><span id="gsc">0</span><button id="gx">Salir</button></div><div class="garea" id="ga"><div class="gmsg"><div><h3>${J.n}</h3><p>${J.d}</p><button id="gok">¡Empezar!</button></div></div></div>`;
    return new Promise(res => {
      fin = res;
      $('#gok').onclick = () => { $('#ga').innerHTML = ''; J.f($('#ga'), v => { $('#gsc').textContent = v; }).then(res); };
    });
  }
  function cerrar() { $('#gm').hidden = true; $('#gm').innerHTML = ''; if (fin) fin(null); fin = null; }
  const esperar = ms => new Promise(r => setTimeout(r, ms));
  const vivo = area => document.body.contains(area);

  async function jugar(oficial) {
    const k = hoyKey(), J = JUEGOS[juegoDe(k)], yo = quien();
    const p = await abrir(J);
    if (p == null) return;
    const gm = $('#gm');
    if (oficial) {
      sc()[k] = sc()[k] || { g: juegoDe(k) };
      if (sc()[k][yo] === undefined) { sc()[k][yo] = p; A.enviar('score_set', { d: k, w: yo, g: juegoDe(k), p }); }
    }
    gm.querySelector('#ga').innerHTML = `<div class="gmsg"><div><h3>${p} puntos</h3><p>${oficial ? '¡Guardado en el ranking!' : 'Partida por diversión, no cuenta.'}</p><button id="gfin">Volver</button></div></div>`;
    for (let i = 0; i < 4; i++) setTimeout(() => A.hearts(innerWidth * Math.random(), innerHeight * 0.6, 8), i * 200);
    $('#gfin').onclick = () => { fin = null; $('#gm').hidden = true; $('#gm').innerHTML = ''; pintar(); };
  }

  /* ---------- juegos ---------- */
  function caida(area, set, cfg) {
    return new Promise(async res => {
      let pts = 0, t0 = performance.now(), last = 0, objs = [];
      const W = () => area.clientWidth, H = () => area.clientHeight;
      area.addEventListener('pointerdown', e => {
        const o = objs.find(o => o.el === e.target.closest('.fall')); if (!o || o.hit) return;
        o.hit = true; pts = Math.max(0, pts + o.v); set(pts); o.el.style.transition = 'transform .2s,opacity .2s'; o.el.style.opacity = 0; o.el.style.transform += ' scale(1.8)';
      });
      const tiempo = document.createElement('div'); tiempo.style.cssText = 'position:absolute;left:0;top:0;height:5px;background:#ffc93c;width:100%;transition:width .2s'; area.appendChild(tiempo);
      function paso(now) {
        if (!vivo(area)) return res(null);
        const t = (now - t0) / 1000; tiempo.style.width = Math.max(0, 100 - t / cfg.dur * 100) + '%';
        if (t >= cfg.dur) { objs.forEach(o => o.el.remove()); return res(pts); }
        if (now - last > cfg.cada(t)) {
          last = now; const o = cfg.nuevo(t); const el = document.createElement('div'); el.className = 'fall'; el.textContent = o.s;
          o.x = Math.random() * (W() - 60); o.y = cfg.sube ? H() : -50; o.el = el; el.style.left = o.x + 'px'; area.appendChild(el); objs.push(o);
        }
        objs.forEach(o => { o.y += (cfg.sube ? -1 : 1) * o.vel * (1 + t / cfg.dur); o.el.style.transform = `translateY(${o.y}px)`; });
        objs = objs.filter(o => { const fuera = cfg.sube ? o.y < -80 : o.y > H() + 20; if (fuera || (o.hit && o.el.style.opacity === '0' && !o.borrar)) { if (fuera) o.el.remove(); else { o.borrar = true; setTimeout(() => o.el.remove(), 200); } return !fuera && !o.borrar; } return true; });
        requestAnimationFrame(paso);
      }
      requestAnimationFrame(paso);
    });
  }
  function lluvia(area, set) {
    return caida(area, set, { dur: 25, cada: t => Math.max(260, 560 - t * 14), nuevo: () => Math.random() < 0.18 ? { s: '💔', v: -2, vel: 3 + Math.random() * 2 } : { s: '❤️', v: 1, vel: 2.5 + Math.random() * 2.5 } });
  }
  function globos(area, set) {
    return caida(area, set, { dur: 25, sube: true, cada: t => Math.max(300, 620 - t * 14), nuevo: () => Math.random() < 0.1 ? { s: '🌟', v: 5, vel: 4.2 } : { s: '🎈', v: 1, vel: 2 + Math.random() * 2.2 } });
  }
  function parejas(area, set) {
    return new Promise(res => {
      const em = ['🌸', '🎬', '🍝', '🏝️', '🎵', '🐘'];
      const c = [...em, ...em].sort(() => Math.random() - 0.5);
      area.innerHTML = `<div class="cards">${c.map((x, i) => `<button class="card" data-i="${i}"><span>${x}</span></button>`).join('')}</div>`;
      let a = null, b = null, mov = 0, ok = 0, bloq = false; const t0 = Date.now();
      const tick = setInterval(() => { if (!vivo(area)) { clearInterval(tick); return res(null); } set(Math.max(10, 150 - mov * 4 - Math.round((Date.now() - t0) / 1000))); }, 300);
      area.addEventListener('click', e => {
        const el = e.target.closest('.card'); if (!el || bloq || el.classList.contains('up') || el.classList.contains('ok')) return;
        el.classList.add('up'); if (!a) { a = el; return; } b = el; mov++;
        if (c[a.dataset.i] === c[b.dataset.i]) { a.classList.add('ok'); b.classList.add('ok'); a = b = null; ok++; if (ok === 6) { clearInterval(tick); const p = Math.max(10, 150 - mov * 4 - Math.round((Date.now() - t0) / 1000)); set(p); setTimeout(() => res(p), 500); } }
        else { bloq = true; setTimeout(() => { a.classList.remove('up'); b.classList.remove('up'); a = b = null; bloq = false; }, 700); }
      });
    });
  }
  async function reflejos(area, set) {
    area.innerHTML = `<div class="gmsg"><button class="bigc" id="rc" style="background:#e2325a">Espera…</button></div>`;
    const c = $('#rc'); let tiempos = [];
    for (let i = 0; i < 5; i++) {
      if (!vivo(area)) return null;
      c.style.background = '#e2325a'; c.textContent = 'Espera…';
      let antes = false; const pronto = () => { antes = true; }; c.addEventListener('pointerdown', pronto);
      await esperar(1000 + Math.random() * 2200); c.removeEventListener('pointerdown', pronto);
      if (antes) { tiempos.push(1000); c.textContent = '¡Muy pronto!'; await esperar(800); continue; }
      c.style.background = '#2fb36b'; c.textContent = '¡YA!'; const t0 = performance.now();
      const ms = await new Promise(r => { const f = () => { c.removeEventListener('pointerdown', f); r(performance.now() - t0); }; c.addEventListener('pointerdown', f); setTimeout(() => { c.removeEventListener('pointerdown', f); r(1000); }, 1500); });
      tiempos.push(ms); c.textContent = Math.round(ms) + ' ms'; set(Math.round(tiempos.reduce((a, b) => a + b, 0) / tiempos.length) + ' ms'); await esperar(700);
    }
    const media = tiempos.reduce((a, b) => a + b, 0) / tiempos.length;
    return Math.max(0, Math.round((1000 - media) / 5));
  }
  async function simon(area, set) {
    const C = ['#e2325a', '#ffc93c', '#2fb36b', '#4b8bff'];
    area.innerHTML = `<div class="pads">${C.map((c, i) => `<button class="pad" data-p="${i}" style="background:${c}" aria-label="Color ${i + 1}"></button>`).join('')}</div>`;
    const pads = [...area.querySelectorAll('.pad')]; const seq = []; let ronda = 0;
    const luz = async i => { pads[i].classList.add('lit'); await esperar(380); pads[i].classList.remove('lit'); await esperar(140); };
    while (true) {
      if (!vivo(area)) return null;
      seq.push(Math.random() * 4 | 0); await esperar(500);
      for (const i of seq) await luz(i);
      for (let j = 0; j < seq.length; j++) {
        const i = await new Promise(r => { const f = e => { const p = e.target.closest('.pad'); if (!p) return; area.removeEventListener('pointerdown', f); r(+p.dataset.p); }; area.addEventListener('pointerdown', f); });
        pads[i].classList.add('lit'); setTimeout(() => pads[i].classList.remove('lit'), 180);
        if (i !== seq[j]) return ronda * 10;
      }
      ronda++; set(ronda * 10);
    }
  }
  async function quiz(area, set) {
    const Q = [...S.quiz].sort(() => Math.random() - 0.5).slice(0, 5); let pts = 0;
    for (const q of Q) {
      if (!vivo(area)) return null;
      area.innerHTML = `<div class="gmsg"><div style="width:100%;max-width:420px"><div id="qt" style="height:6px;background:#ffc93c;border-radius:6px;transition:width 8s linear;width:100%"></div><h3 style="font-size:24px;margin:16px 0">${E(q.q)}</h3><div style="display:grid;gap:8px">${q.o.map((o, i) => `<button data-o="${i}" style="background:#fff;color:#3a0a1e">${E(o)}</button>`).join('')}</div></div></div>`;
      requestAnimationFrame(() => { $('#qt').style.width = '0%'; });
      const t0 = performance.now();
      const r = await new Promise(res => { const f = e => { const b = e.target.closest('[data-o]'); if (!b) return; area.removeEventListener('click', f); res(+b.dataset.o); }; area.addEventListener('click', f); setTimeout(() => { area.removeEventListener('click', f); res(-1); }, 8000); });
      const ok = r === q.a, s = (performance.now() - t0) / 1000;
      if (ok) pts += 10 + Math.max(0, Math.round(8 - s)); set(pts);
      const b = area.querySelector(`[data-o="${r}"]`); if (b) b.style.background = ok ? '#8fd694' : '#ff9b9b';
      await esperar(700);
    }
    return pts;
  }

  document.addEventListener('click', e => {
    const t = e.target.closest('button'); if (!t) return;
    if (t.dataset.yo !== undefined) { if (t.dataset.yo) ls.set('yo', t.dataset.yo); else localStorage.removeItem('yo'); pintar(); return; }
    if (t.dataset.jugar) { jugar(t.dataset.jugar === '1'); return; }
    if (t.id === 'gx') cerrar();
  });
  if (!$('#gm')) { const d = document.createElement('div'); d.id = 'gm'; d.hidden = true; document.body.appendChild(d); }
  A.hooks.push(pintar);
  pintar();
  setInterval(() => { if ($('#retos').classList.contains('on')) pintar(); }, 60000);
})();
