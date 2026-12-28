const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
const norm = s => String(s || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
const mem = { get(k) { try { return localStorage.getItem(k); } catch { return null; } }, set(k, v) { try { localStorage.setItem(k, v); } catch {} } };
const COL = { negro: '#231019', rosa: '#FF4F9A', rojo: '#D3202F', lila: '#8E5BD0', azul: '#3F8FE0', verde: '#2E9E6B', amarillo: '#F2B705', blanco: '#FFFDF8' };
const FUNDAS = [['#4B0B2C', '#FFB6D3'], ['#FF4F9A', '#fff'], ['#FFE58A', '#B90E5A'], ['#B90E5A', '#FFE58A'], ['#FFE6F0', '#B90E5A'], ['#E8413C', '#FFE6F0']];
const SEC = {
  casa: { n: 'En casa', r: 166, s: n => n === 1 ? 'Un disco en la estantería.' : `${n} discos en la estantería.` },
  pend: { n: 'Pendientes', r: 128, s: () => 'Los que faltan, con el enlace para encontrarlos.' },
  regalos: { n: 'Regalos', r: 90, s: () => 'La carpeta de Ceci. Quien la abra ya sabe qué regalarle; cuándo llegará, es sorpresa.' },
};
const GANAS = ['', 'Le gusta', 'Lo quiere mucho', 'Lo necesita'];
let discos = [], sec = 'casa', artista = '', cargado = false;

// ---------- Tocadiscos ----------
const PX = 510, PY = 95, CX = 225, CY = 225, L = 290;
const D = Math.hypot(PX - CX, PY - CY), BASE = Math.atan2(CY - PY, CX - PX) * 180 / Math.PI;
const giroDe = r => BASE - Math.acos((D * D + L * L - r * r) / (2 * D * L)) * 180 / Math.PI - 90;
const radioDe = g => { const a = (g + 90) * Math.PI / 180; return Math.hypot(PX + L * Math.cos(a) - CX, PY + L * Math.sin(a) - CY); };
const NS = 'http://www.w3.org/2000/svg', toca = $('#toca'), brazo = $('#brazo');
const circ = (g, cx, cy, r, w) => { const c = document.createElementNS(NS, 'circle'); for (const [k, v] of Object.entries({ cx, cy, r, 'stroke-width': w })) if (v) c.setAttribute(k, v); g.append(c); };
for (let i = 0; i < 90; i++) { const a = i * Math.PI / 45; circ($('#puntos'), 225 + 194.5 * Math.cos(a), 225 + 194.5 * Math.sin(a), 2.4); }
for (const s of Object.values(SEC)) for (let d = -14; d <= 14; d += 4) circ($('#rayas'), CX, CY, s.r + d, 1);
const poneBrazo = g => brazo.style.transform = `rotate(${g}deg)`;

function etiqueta(d) {
  $('#etiqueta').innerHTML = d?.p
    ? `<image href="${esc(d.p)}" x="165" y="165" width="120" height="120" clip-path="url(#cl)" preserveAspectRatio="xMidYMid slice"/>`
    : `<g text-anchor="middle" fill="#B90E5A" font-family="Bagel Fat One,sans-serif"><text x="225" y="204" font-size="27">Ceci</text><text x="225" y="262" font-size="17">33 rpm</text></g>`;
}

let mano = null;
const angulo = e => { const p = new DOMPoint(e.clientX, e.clientY).matrixTransform(toca.getScreenCTM().inverse()); return Math.atan2(p.y - PY, p.x - PX) * 180 / Math.PI - 90; };
brazo.addEventListener('pointerdown', e => { e.preventDefault(); brazo.setPointerCapture(e.pointerId); mano = { d: giroDe(SEC[sec].r) - angulo(e), g: giroDe(SEC[sec].r) }; brazo.classList.add('mano'); });
brazo.addEventListener('pointermove', e => { if (!mano) return; mano.g = Math.max(0, Math.min(giroDe(72), angulo(e) + mano.d)); poneBrazo(mano.g); });
const suelta = () => {
  if (!mano) return; const r = radioDe(mano.g); mano = null; brazo.classList.remove('mano');
  ir(Object.keys(SEC).sort((a, b) => Math.abs(SEC[a].r - r) - Math.abs(SEC[b].r - r))[0]);
};
brazo.addEventListener('pointerup', suelta); brazo.addEventListener('pointercancel', suelta);
$('#surcos').addEventListener('click', e => e.target.dataset.s && ir(e.target.dataset.s));

function ir(s, hist = true) {
  const cambia = s !== sec; sec = s;
  poneBrazo(giroDe(SEC[s].r));
  $$('.surco').forEach(c => c.classList.toggle('on', c.dataset.s === s));
  $$('.indice button').forEach(b => { const on = b.dataset.s === s; b.setAttribute('aria-selected', on); b.tabIndex = on ? 0 : -1; });
  if (cambia) { toca.classList.remove('cambio'); toca.getBoundingClientRect(); toca.classList.add('cambio'); artista = ''; $('#busca').value = ''; if (hist) history.replaceState(null, '', '#' + s); }
  pinta();
  const ind = $('.indice'); // en el móvil, si ya se ha bajado, vuelve al principio de la lista
  if (cambia && getComputedStyle(ind).position === 'sticky') { const y = $('#panel').offsetTop - ind.offsetHeight - 12; if (scrollY > y) scrollTo(0, y); }
}
$('.indice').addEventListener('click', e => { const b = e.target.closest('button'); if (b) ir(b.dataset.s); });
$('.indice').addEventListener('keydown', e => {
  const m = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key]; if (!m) return; e.preventDefault();
  const k = Object.keys(SEC); ir(k[(k.indexOf(sec) + m + 3) % 3]); $(`.indice [data-s=${sec}]`).focus();
});
addEventListener('hashchange', () => SEC[location.hash.slice(1)] && ir(location.hash.slice(1), false));

// ---------- Sonido ----------
const audio = $('#audio'), MUDO = 'data:audio/wav;base64,UklGRiQAAABXQVZFZm10IBAAAAABAAEARKwAAIhYAQACABAAZGF0YQAAAAA=';
let puesto = null, cola = [], n = 0, turno = 0;
const simbolo = () => $('#simb').setAttribute('d', puesto ? 'M533 367h24v24h-24z' : 'M536 363l24 16-24 16z');
async function pon(d) {
  const t = ++turno; audio.pause(); audio.src = MUDO; audio.play().catch(() => {}); // desbloquea el sonido en iPhone
  puesto = d; cola = []; n = 0; etiqueta(d); toca.classList.add('sonando'); simbolo();
  $('#ahora').hidden = false; $('#ahora b').textContent = d.t; $('#ahora small').textContent = d.a; $('#sig').hidden = true;
  marca();
  try { if (d.cid) cola = (await (await fetch('/api/buscar?pistas=' + d.cid)).json()).r || []; } catch {}
  if (t !== turno) return;
  if (cola.length) { $('#sig').hidden = cola.length < 2; pista(); } else $('#ahora small').textContent = 'No hay fragmento para escuchar de este disco';
}
function pista() { audio.src = cola[n].u; audio.play().catch(() => {}); $('#ahora small').textContent = `${cola[n].n}, ${puesto.a}`; }
function sig() { if (cola.length) { n = (n + 1) % cola.length; pista(); } }
function para() { turno++; audio.pause(); puesto = null; cola = []; toca.classList.remove('sonando', 'cambio'); etiqueta(); simbolo(); $('#ahora').hidden = true; marca(); }
const marca = () => $$('[data-id]').forEach(x => x.classList.toggle('puesto', x.dataset.id === puesto?.id));
audio.addEventListener('ended', () => cola.length && sig());
$('#sig').onclick = sig; $('#para').onclick = para;
$('#boton').addEventListener('click', () => {
  if (puesto) return para();
  const c = discos.filter(d => d.sitio === 'casa'), l = c.length ? c : discos;
  if (l.length) pon(l[Math.floor(Math.random() * l.length)]);
});

// ---------- Artistas (pegatinas dibujadas, una por cantante) ----------
const st = 'stroke="#fff" stroke-width="9" stroke-linejoin="round" stroke-linecap="round" paint-order="stroke"';
const PEG = [
  ['Michael Jackson', 'michael jackson', `<g ${st} fill="#FFE58A"><path d="M20 54V32c-6-3-8-9-6-11s6 1 8 5l1-15c0-4 6-4 6 0v-3c0-4 6-4 6 0v3c0-4 6-4 6 0v5c0-3 5-3 5 0v18c0 6-3 9-4 12v8z"/></g><path d="M20 47h22M29 11v14M35 11v14M41 16v9" stroke="#C98A00" stroke-width="2" fill="none"/><path d="M26 32l2 3 3 1-3 1-2 3-1-3-3-1 3-1zM37 36l1 2 2 1-2 1-1 2-1-2-2-1 2-1z" fill="#fff"/>`],
  ['High School Musical', 'high school musical', `<circle cx="30" cy="30" r="22" ${st} fill="#F47B20"/><path d="M8 30h44M30 8v44M14 14c10 9 10 23 0 32M46 14c-10 9-10 23 0 32" stroke="#4B0B2C" stroke-width="2.5" fill="none"/>`],
  ['Sabrina Carpenter', 'sabrina carpenter', `<g ${st}><path d="M14 18h32l-4 35H18z" fill="#A9D6F5"/><path d="M11 11h38v8H11z" fill="#4F9BD9"/></g><path d="M22 34c3-5 6-3 8-1 2-2 5-4 8 1-3 6-13 6-16 0z" fill="#E0206A"/><path d="M23 34c4 1 10 1 14 0" stroke="#A9D6F5" stroke-width="1.6"/>`],
  ['Olivia Dean', 'olivia dean', `<path d="M30 51C10 37 8 26 11 19c4-9 15-8 19 1 4-9 15-10 19-1 3 7 1 18-19 32z" ${st} fill="#E8413C"/><path d="M17 23c1-4 4-5 7-4" stroke="#fff" stroke-width="3" fill="none" stroke-linecap="round"/>`],
  ['Sienna Spiro', 'sienna spiro', `<g ${st}><path d="M26 28l8 5-14 22-5-4z" fill="#4B0B2C"/><circle cx="35" cy="20" r="13" fill="#C9C3D6"/></g><path d="M25 13l19 15M31 8l16 13M23 21l13 11M44 10L28 31" stroke="#7D7590" stroke-width="1.8"/>`],
  ['Olivia Rodrigo', 'olivia rodrigo', `<path d="M30 28C24 8 8 9 9 20c1 8 8 11 13 11-8 1-10 8-6 13 5 5 12-1 14-9 2 8 9 14 14 9 4-5 2-12-6-13 5 0 12-3 13-11 1-11-15-12-21 8z" ${st} fill="#8E5BD0"/><path d="M30 22v22M30 23l-5-9M30 23l5-9" stroke="#3B1C66" stroke-width="3" stroke-linecap="round" fill="none"/>`],
  ['Oasis', 'oasis', `<circle cx="30" cy="30" r="22" ${st} fill="#D9A15B"/><circle cx="30" cy="30" r="15" fill="#FFF3DC"/><g fill="#6E7A8C"><circle cx="30" cy="11" r="4"/><circle cx="49" cy="30" r="4"/><circle cx="30" cy="49" r="4"/><circle cx="11" cy="30" r="4"/><circle cx="43.500" cy="16.500" r="4"/><circle cx="43.500" cy="43.500" r="4"/><circle cx="16.500" cy="43.500" r="4"/><circle cx="16.500" cy="16.500" r="4"/></g>`],
  ['Coldplay', 'coldplay', `<path d="M30 7l7 15 16 2-12 11 3 17-14-8-14 8 3-17L7 24l16-2z" ${st} fill="#FFC91F"/>`],
  ['Bruno Mars', 'bruno mars', `<g ${st} fill="#4B0B2C"><path d="M6 23h48v7c0 11-18 14-22 2h-4c-4 12-22 9-22-2z"/></g><path d="M12 28h8l-4 8zM38 28h8l-4 8z" fill="#FF8DBD"/>`],
];
function pegatinas() {
  const l = delaSec(), tiene = p => l.some(d => norm(d.a).includes(p[1])), hay = [...PEG.filter(tiene), ...PEG.filter(p => !tiene(p))];
  $('#peg').innerHTML = hay.map(p => `<button data-a="${p[1]}" aria-pressed="${artista === p[1]}"><svg viewBox="0 0 60 60" aria-hidden="true">${p[2]}</svg>${p[0]}</button>`).join('');
}
$('#peg').addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; const x = $('#peg').scrollLeft; artista = artista === b.dataset.a ? '' : b.dataset.a; pinta(); $('#peg').scrollLeft = x; $(`#peg [data-a="${b.dataset.a}"]`)?.focus({ preventScroll: true }); });

// ---------- Listas ----------
const delaSec = (s = sec) => discos.filter(d => s === 'casa' ? d.sitio === 'casa' : d.sitio === 'pend' && (s === 'pend' || d.regalo));
const tiendas = d => {
  const q = encodeURIComponent(`${d.a} ${d.t}`.trim()), qv = encodeURIComponent(`${d.a} ${d.t} vinilo`.trim());
  return [['Amazon', `https://www.amazon.es/s?k=${qv}`], ['Fnac', `https://www.fnac.es/SearchResult/ResultList.aspx?Search=${qv}`], ['Discogs', `https://www.discogs.com/search/?q=${q}&type=all&format_exact=Vinyl`], ['Wallapop', `https://es.wallapop.com/search?keywords=${qv}`]];
};
const funda = d => {
  const f = FUNDAS[[...d.t + d.a].reduce((s, c) => (s * 31 + c.charCodeAt(0)) >>> 0, 7) % FUNDAS.length];
  return `<button class="funda" data-pon style="--cv:${COL[d.color]};--cc:${f[0]};--ct:${f[1]}" aria-label="Poner ${esc(d.t)}"><span class="v"></span><span class="tapa"><em>${esc(d.t)}</em>${d.p ? `<img src="${esc(d.p.replace('600x600', '400x400'))}" alt="" loading="lazy" onerror="this.remove()">` : ''}</span></button>`;
};
const linea = d => esc([d.a, d.y].filter(Boolean).join(', '));
const tarjeta = d => `<article class="disco" data-id="${d.id}">${funda(d)}<h3>${esc(d.t)}</h3><p>${linea(d)}</p><button class="ed" data-ed>Editar</button></article>`;
const fila = d => `<article class="fila" data-id="${d.id}"><div>${funda(d)}</div><div><h3>${esc(d.t)}</h3><p>${linea(d)}</p>${sec === 'regalos' || d.ganas > 1 ? `<p class="gan">${GANAS[d.ganas]}</p>` : ''}${d.n ? `<p class="nota">${esc(d.n)}</p>` : ''}
 <div class="tiendas">${d.u ? `<a class="b s mio" href="${esc(d.u)}" target="_blank" rel="noopener">El enlace de Ceci</a>` : ''}${tiendas(d).map(t => `<a class="b s" href="${esc(t[1])}" target="_blank" rel="noopener" aria-label="Buscar ${esc(d.t)} en ${t[0]}">${t[0]}</a>`).join('')}</div>
 <div class="acc"><button class="ed" data-ya>Ya lo tengo</button><button class="ed" data-reg>${d.regalo ? 'Sacar de regalos' : 'Guardar en regalos'}</button><button class="ed" data-ed>Editar</button></div></div></article>`;
const VACIO = { casa: 'La estantería está vacía. Añade el primer vinilo.', pend: 'No falta ninguno. Cuando Ceci quiera uno nuevo, añádelo aquí.', regalos: 'La carpeta está vacía. En Pendientes, toca «Guardar en regalos» en los que quieras.' };

function pinta() {
  $('#tit').textContent = SEC[sec].n;
  $$('.indice span').forEach(x => x.textContent = cargado ? delaSec(x.parentNode.dataset.s).length : '');
  $('#mas').hidden = sec === 'regalos'; $('#mas').textContent = sec === 'casa' ? 'Añadir vinilo' : 'Añadir pendiente';
  if (!cargado) return;
  const todos = delaSec(), q = norm($('#busca').value.trim()), o = $('#orden').value;
  $('#sub').textContent = SEC[sec].s(todos.length);
  pegatinas(); $('.filtros').hidden = todos.length < 2;
  const l = todos.filter(d => (!artista || norm(d.a).includes(artista)) && (!q || norm(`${d.t} ${d.a} ${d.n} ${d.y}`).includes(q)))
    .sort((a, b) => o === 'f' ? (sec === 'regalos' ? b.ganas - a.ganas : 0) || b.f - a.f : o === 'y' ? (a.y || 9999) - (b.y || 9999) : norm(a[o]).localeCompare(norm(b[o])) || (a.y || 0) - (b.y || 0));
  let h = discos.some(d => d.ej) ? '<div class="aviso"><span>Hay discos de ejemplo para ver cómo queda.</span><button class="b s" data-ej>Quitar los ejemplos</button></div>' : '';
  if (!todos.length && !artista) h += `<div class="vacio"><p>${VACIO[sec]}</p></div>`;
  else if (!l.length && artista && !q) { const p = PEG.find(x => x[1] === artista)[0]; h += `<div class="vacio"><p>Aquí no hay nada de ${p} todavía.</p><button class="b f" data-de="${p}">Buscar discos de ${p}</button></div>`; }
  else if (!l.length) h += '<div class="vacio"><p>Ningún disco coincide con la búsqueda.</p></div>';
  else if (sec === 'casa') h += `<div class="caja">${l.map(tarjeta).join('')}</div>`;
  else if (sec === 'pend') h += l.map(fila).join('').replace(/^/, '<div>') + '</div>';
  else h += `<div class="carpeta"><div class="hoja">${l.map(fila).join('')}</div></div>`;
  $('#lista').innerHTML = h; marca();
}
$('#busca').oninput = $('#orden').onchange = pinta;
$('#lista').addEventListener('click', async e => {
  const b = e.target.closest('button'); if (!b) return;
  if ('re' in b.dataset) return carga();
  if ('de' in b.dataset) { abre(); $('#q').value = b.dataset.de; return buscaDisco(); }
  if ('ej' in b.dataset) { if (await manda('quitar_ejemplos', {})) { para(); tost('Ejemplos quitados'); } return; }
  const d = discos.find(x => x.id === b.closest('[data-id]')?.dataset.id); if (!d) return;
  if ('pon' in b.dataset) return puesto?.id === d.id ? para() : pon(d);
  if ('ed' in b.dataset) return abre(d);
  if ('ya' in b.dataset) { if (await manda('cambiar', { id: d.id, sitio: 'casa' })) tost(`${d.t} ya está en casa`, 'Deshacer', () => manda('cambiar', { ...d })); }
  if ('reg' in b.dataset) { if (await manda('cambiar', { id: d.id, regalo: d.regalo ? 0 : 1 })) tost(d.regalo ? 'Fuera de la carpeta de regalos' : 'Guardado en regalos'); }
});

// ---------- Datos ----------
let tt; function tost(m, txt, fn) {
  const b = $('#tost button'); $('#tost span').textContent = m; b.hidden = !txt; b.textContent = txt || ''; b.onclick = () => { $('#tost').hidden = true; fn(); };
  $('#tost').hidden = false; clearTimeout(tt); tt = setTimeout(() => $('#tost').hidden = true, txt ? 8000 : 3500);
}
let ocupado = 0;
async function carga() {
  try {
    const r = await fetch('/api/estado'); if (!r.ok) throw 0; const j = await r.json();
    if (ocupado) return; discos = j.discos; cargado = true; pinta();
  } catch { if (!cargado) $('#lista').innerHTML = '<div class="vacio"><p>No se han podido cargar los discos. Comprueba la conexión.</p><button class="b" data-re>Volver a intentarlo</button></div>'; }
}
let ult = Date.now(); addEventListener('visibilitychange', () => { if (!document.hidden && Date.now() - ult > 20000) { ult = Date.now(); carga(); } });

const pideCodigo = mal => new Promise(ok => {
  const d = $('#dcod'); $('#cmsg').textContent = mal ? 'Ese código no es. Prueba otra vez.' : 'Solo hace falta una vez en este dispositivo.'; $('#cod').value = '';
  let v = null; $('#fcod').onsubmit = () => { v = $('#cod').value.trim(); }; $('#ccanc').onclick = () => d.close(); d.onclose = () => ok(v); d.showModal();
});
async function manda(op, a) {
  ocupado++;
  try {
    let mal = false;
    for (;;) {
      let c = mem.get('vinilos-codigo') || manda.c;
      if (!c || mal) { c = await pideCodigo(mal); if (!c) return false; }
      const r = await fetch('/api/estado', { method: 'POST', headers: { 'content-type': 'application/json', 'x-codigo': encodeURIComponent(c) }, body: JSON.stringify({ op, a }) });
      if (r.status === 401) { mal = true; continue; }
      if (!r.ok) throw 0;
      manda.c = c; mem.set('vinilos-codigo', c); discos = (await r.json()).discos; cargado = true; pinta(); return true;
    }
  } catch { tost('No se ha guardado. Comprueba la conexión y prueba otra vez.'); return false; } finally { ocupado--; }
}

// ---------- Añadir y editar ----------
const f = $('#form'), dlg = $('#dlg'); let edit = null, port = { p: '', cid: null };
$('#cols').innerHTML = Object.entries(COL).map(([k, c]) => `<label title="${k}"><input type="radio" name="color" value="${k}" aria-label="${k}"><i style="--cv:${c}"></i></label>`).join('');
const portada = (p, cid) => { port = { p: p || '', cid: cid || null }; $('#eleg').hidden = !p; if (p) $('#eleg img').src = p; };
const lados = () => { const c = f.sitio.value === 'casa'; $('#gcolor').hidden = !c; $('#gpend').hidden = c; };
function abre(d) {
  edit = d || null; f.reset(); $('#res').innerHTML = '';
  const x = d || { sitio: sec === 'casa' ? 'casa' : 'pend', color: 'negro', ganas: 1 };
  for (const k of ['t', 'a', 'y', 'u', 'n', 'sitio', 'color', 'ganas']) f[k].value = x[k] ?? '';
  f.regalo.checked = !!x.regalo; portada(x.p, x.cid); lados();
  $('#dt').textContent = d ? 'Editar disco' : 'Añadir disco'; $('#borra').hidden = !d;
  dlg.showModal(); dlg.scrollTop = 0; if (!d) $('#q').focus();
}
$('#mas').onclick = () => abre(); $('#canc').onclick = () => dlg.close(); $('#sinp').onclick = () => portada();
f.addEventListener('change', e => e.target.name === 'sitio' && lados());
let tq, nq = 0;
$('#q').oninput = () => { clearTimeout(tq); tq = setTimeout(buscaDisco, 450); };
$('#q').onkeydown = e => { if (e.key === 'Enter') { e.preventDefault(); clearTimeout(tq); buscaDisco(); } };
let hallados = [];
async function buscaDisco() {
  const q = $('#q').value.trim(), id = ++nq, res = $('#res'); if (q.length < 2) { res.innerHTML = ''; return; }
  res.innerHTML = '<p>Buscando…</p>';
  try {
    const r = await fetch('/api/buscar?q=' + encodeURIComponent(q)); if (!r.ok) throw 0; hallados = (await r.json()).r; if (id !== nq) return;
    res.innerHTML = hallados.length ? hallados.map((x, i) => `<button type="button" data-i="${i}"><img src="${esc(x.p.replace('600x600', '120x120'))}" alt=""><span><b>${esc(x.t)}</b><span>${linea(x)}</span></span></button>`).join('') : '<p>No sale ninguno. Puedes escribirlo a mano aquí abajo.</p>';
  } catch { if (id === nq) res.innerHTML = '<p>El buscador no responde. Puedes escribirlo a mano aquí abajo.</p>'; }
}
$('#res').onclick = e => { const b = e.target.closest('button'); if (!b) return; const x = hallados[b.dataset.i]; f.t.value = x.t; f.a.value = x.a; f.y.value = x.y || ''; portada(x.p, x.cid); $('#res').innerHTML = ''; $('#q').value = ''; $('#guarda').focus(); };
f.onsubmit = async e => {
  e.preventDefault(); if ($('#guarda').disabled) return;
  const a = { t: f.t.value, a: f.a.value, y: f.y.value, sitio: f.sitio.value, color: f.color.value, ganas: f.ganas.value, regalo: f.regalo.checked ? 1 : 0, u: f.u.value, n: f.n.value, ...port };
  $('#guarda').disabled = true;
  const era = edit, ok = await manda(era ? 'cambiar' : 'poner', era ? { id: era.id, ...a } : a);
  $('#guarda').disabled = false;
  if (ok) { dlg.close(); tost(era ? 'Cambios guardados' : a.sitio === 'casa' ? `${a.t} ya está en casa` : `${a.t} está en pendientes`); }
};
$('#borra').onclick = async () => { const d = edit; if (await manda('quitar', { id: d.id })) { dlg.close(); if (puesto?.id === d.id) para(); tost(`${d.t} quitado`, 'Deshacer', () => manda('poner', d)); } };

etiqueta(); simbolo(); sec = SEC[location.hash.slice(1)] ? location.hash.slice(1) : 'casa'; ir(sec, false); carga();
