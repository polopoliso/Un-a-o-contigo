const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
const norm = s => String(s || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
const mem = { get(k) { try { return localStorage.getItem(k); } catch { return null; } }, set(k, v) { try { localStorage.setItem(k, v); } catch {} } };
const COL = { negro: '#231019', rosa: '#FF4F9A', rojo: '#D3202F', lila: '#8E5BD0', azul: '#3F8FE0', verde: '#2E9E6B', amarillo: '#F2B705', blanco: '#FFFDF8' };
const FUNDAS = [['#263C61', '#EFCCCA'], ['#EFCCCA', '#263C61'], ['#fff', '#263C61'], ['#5B7299', '#fff'], ['#D9A5A8', '#1b2c49'], ['#1b2c49', '#fff']];
const GANAS = ['', 'Me gusta', 'Lo quiero mucho', 'Lo necesito'], FMT = { lp: 'LP', '2lp': 'Doble LP', 7: 'Single 7"', box: 'Caja' }, EST = ['', 'Gastado', 'Bueno', 'Muy bueno', 'Como nuevo'];
const SECS = ['casa', 'pend', 'busca'];
let discos = [], sec = 'casa', soloReg = false, cargado = false, vista = [], pos = 0;

// ---------- Cubeta: se pasan las portadas con el dedo ----------
const riel = $('#riel'), paso = () => riel.firstElementChild?.offsetWidth || 1;
const colores = d => { const f = FUNDAS[[...d.t + d.a].reduce((s, c) => (s * 31 + c.charCodeAt(0)) >>> 0, 7) % FUNDAS.length]; return `--cv:${COL[d.color]};--cc:${f[0]};--ct:${f[1]}`; };
const tapa = (d, px) => `<span class="tapa" style="${colores(d)}"><em>${esc(d.t)}</em>${d.p ? `<img src="${esc(d.p.replace('600x600', px + 'x' + px))}" alt="" loading="lazy" draggable="false" onerror="this.remove()">` : ''}</span>`;
const linea = d => esc([d.a, d.y].filter(Boolean).join(', '));
const ANG = 27; const visibles = new Set(); let cuadro = 0;
function coloca() {
  cuadro = 0; const p = paso(), x0 = riel.scrollLeft / p, k = riel.children;
  const alcance = 4; $('#brillo').style.transform = `rotate(${-x0 * ANG}deg)`;
  const de = Math.max(0, Math.floor(x0) - alcance), a = Math.min(k.length - 1, Math.ceil(x0) + alcance);
  for (const h of visibles) if (h.i < de || h.i > a) { h.style.visibility = ''; visibles.delete(h); }
  for (let i = de; i <= a; i++) {
    const h = k[i], b = h.firstElementChild, x = i - x0; h.i = i;
    if (!b.firstElementChild) b.innerHTML = tapa(vista[i], 600);
    const g = x * ANG, ap = Math.min(1, Math.abs(x)); // cada disco ocupa su sitio en el borde de la rueda
    b.style.transform = `translateX(${-x * p}px) rotate(${g}deg)`; b.style.setProperty('--e', 1 - ap * .24);
    h.style.zIndex = 500 - Math.round(Math.abs(x) * 10); h.style.visibility = 'visible'; visibles.add(h);
  }
  const n = Math.max(0, Math.min(vista.length - 1, Math.round(x0))); if (n !== pos) { pos = n; actual(true); }
}
riel.addEventListener('scroll', () => { cuadro ||= requestAnimationFrame(coloca); }, { passive: true });
addEventListener('resize', () => { riel.scrollLeft = pos * paso(); coloca(); });
const ve = (i, suave = true) => riel.scrollTo({ left: Math.max(0, Math.min(vista.length - 1, i)) * paso(), behavior: suave && !matchMedia('(prefers-reduced-motion:reduce)').matches ? 'smooth' : 'instant' });
$('#ant').onclick = () => ve(pos - 1); $('#post').onclick = () => ve(pos + 1);
riel.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; const i = +b.dataset.i; i === pos ? ficha(vista[i]) : ve(i); });
addEventListener('keydown', e => {
  if (document.querySelector('dialog[open]') || /INPUT|SELECT/.test(e.target.tagName) || e.target.role === 'tab') return;
  if (e.key === 'ArrowLeft') { e.preventDefault(); ve(pos - 1); } if (e.key === 'ArrowRight') { e.preventDefault(); ve(pos + 1); }
});

function actual(anima) {
  const d = vista[pos]; if (!d) return;
  $('#placa').textContent = `${pos + 1} de ${vista.length}`; $('#ant').disabled = !pos; $('#post').disabled = pos === vista.length - 1;
  $('#info').innerHTML = `<h2>${esc(d.t)}</h2><p>${linea(d)}</p>`;
  if (anima) { const f = $('#info'); f.classList.remove('sale'); f.offsetWidth; f.classList.add('sale'); }
  $('#actual').innerHTML = `<div class="acc" data-id="${d.id}">${d.sitio === 'pend' ? tiendas(d).slice(0, 2).map(t => enlace(t, d)).join('') + '<button class="b s" data-ya>Ya lo tengo</button>' : '<button class="b s" data-oye>Escuchar</button>'}<button class="b s" data-ver>Ver ficha</button></div>`;
}

// ---------- Registro ----------
const delaSec = s => discos.filter(d => d.sitio === s);
const tiendas = d => {
  const q = encodeURIComponent(`${d.a} ${d.t}`.trim()), qv = encodeURIComponent(`${d.a} ${d.t} vinilo`.trim());
  return [['Amazon', `https://www.amazon.es/s?k=${qv}`], ['Fnac', `https://www.fnac.es/SearchResult/ResultList.aspx?Search=${qv}`], ['Discogs', `https://www.discogs.com/search/?q=${q}&type=all&format_exact=Vinyl`], ['Wallapop', `https://es.wallapop.com/search?keywords=${qv}`]];
};
const enlace = (t, d) => `<a class="b s" href="${esc(t[1])}" target="_blank" rel="noopener" aria-label="Buscar ${esc(d.t)} en ${t[0]}">${t[0]}</a>`;
const sinThe = s => norm(s).replace(/^the /, ''); // The Beatles, en la B
const letra = s => { const c = sinThe(s).replace(/^[^a-z0-9]+/, '')[0] || '#'; return /[a-z]/.test(c) ? c.toUpperCase() : '0-9'; };

const grupo = d => { const o = $('#orden').value; return o === 'a' ? letra(d.a) : o === 't' ? letra(d.t) : o === 'y' ? (d.y ? `Años ${String(d.y).slice(2, 3)}0` : 'Sin año') : ''; };
function pinta(id = vista[pos]?.id) {
  $$('.tabs button').forEach(b => { const on = b.dataset.s === sec; b.setAttribute('aria-selected', on); b.tabIndex = on ? 0 : -1; if (cargado && b.dataset.s !== 'busca') b.lastElementChild.textContent = delaSec(b.dataset.s).length; });
  $('.tabs').style.setProperty('--k', SECS.indexOf(sec));
  const exp = sec === 'busca'; $('#fexp').hidden = $('#exp').hidden = !exp; $('.filtros').hidden = exp;
  if (exp) { $('#cub').hidden = $('#hay').hidden = $('#nada').hidden = true; return explora(); }
  if (!cargado) { $('#nada').hidden = false; return; }
  const todos = delaSec(sec), regs = todos.filter(d => d.regalo).length, q = norm($('#busca').value.trim()), o = $('#orden').value;
  if (!regs && sec === 'pend') soloReg = false;
  $('#soloreg').hidden = sec !== 'pend' || !regs; $('#soloreg').textContent = `Carpeta de regalos (${regs})`; $('#soloreg').setAttribute('aria-pressed', soloReg);
  const cmp = (a, b) => sinThe(a).localeCompare(sinThe(b), 'es');
  vista = todos.filter(d => (sec === 'casa' || !soloReg || d.regalo) && (!q || norm(`${d.t} ${d.a} ${d.n} ${d.y} ${d.de}`).includes(q)))
    .sort((a, b) => o === 'f' ? b.f - a.f : o === 'y' ? (a.y || 9999) - (b.y || 9999) : o === 't' ? cmp(a.t, b.t) : cmp(a.a, b.a) || (a.y || 0) - (b.y || 0));
  $('#hay').hidden = $('#cub').hidden = !vista.length; $('#nada').hidden = !!vista.length;
  if (!vista.length) {
    $('#nada').innerHTML = todos.length ? '<p>Ningún disco coincide con la búsqueda.</p>' : `<p>${sec === 'casa' ? 'La cubeta está vacía. Añade el primer disco.' : 'Aún no hay ninguno. Añade el próximo que te quieras comprar.'}</p><button class="b f" id="otro">Buscar discos</button>`;
    if ($('#otro')) $('#otro').onclick = () => ir('busca'); return;
  }
  visibles.clear(); riel.innerHTML = vista.map((d, i) => `<div class="hueco"><button data-i="${i}" tabindex="-1" aria-label="${esc(d.t)}, ${esc(d.a)}"></button></div>`).join('');
  pos = Math.max(0, vista.findIndex(d => d.id === id)); ve(pos, false); coloca(); actual();
  const uno = vista.length === 1; $('#rt').textContent = q ? (uno ? 'resultado' : 'resultados') : sec === 'casa' ? (uno ? 'vinilo en casa' : 'vinilos en casa') : soloReg ? 'para regalar' : uno ? 'vinilo que quiero' : 'vinilos que quiero';
  cuenta(vista.length);
  const art = new Set(vista.map(d => norm(d.a))).size, an = vista.map(d => d.y).filter(Boolean);
  $('#resumen').textContent = `${art} ${art === 1 ? 'artista' : 'artistas'}${an.length > 1 ? `, de ${Math.min(...an)} a ${Math.max(...an)}` : ''}`;
  const gal = modo === 'gal'; $$('.seg [data-m]').forEach(b => b.setAttribute('aria-pressed', b.dataset.m === modo));
  $('#gal').hidden = $('#zoom').hidden = !gal; $('#lista').hidden = gal;
  if (gal) { $('#lista').innerHTML = ''; mosaico(); }
  else {
    $('#mosaico').innerHTML = ''; let l = '';
    $('#lista').innerHTML = vista.map(d => {
      const g = grupo(d), cab = g !== l && g ? `<div class="letra">${g}</div>` : ''; l = g;
      return `${cab}<button class="fila" data-id="${d.id}"><span class="mini">${tapa(d, 120)}</span><span><b>${esc(o === 'a' ? d.a || 'Sin artista' : d.t)}</b><small>${esc(o === 'a' ? d.t : d.a)}</small></span><i>${d.y || ''}<br>${sec === 'casa' ? FMT[d.fmt || 'lp'] : d.regalo ? 'Regalo' : ''}</i></button>`;
    }).join('');
  }
  $('#ej').hidden = !discos.some(d => d.ej);
}
function ir(s, reg = false) { sec = s; soloReg = reg; $('#busca').value = ''; pos = 0; vista = []; history.replaceState(null, '', reg ? '#regalos' : s === 'pend' ? '#quiero' : s === 'busca' ? '#descubrir' : location.pathname); pinta(); if (s === 'busca' && !$('#qexp').value && matchMedia('(hover:hover)').matches) $('#qexp').focus(); }
function muestra(d) { if (d.sitio !== sec) { sec = d.sitio; } soloReg = soloReg && !!d.regalo; $('#busca').value = ''; pinta(d.id); }
$('.tabs').addEventListener('click', e => { const b = e.target.closest('button'); if (b && b.dataset.s !== sec) ir(b.dataset.s); });
$('.tabs').addEventListener('keydown', e => { if (/Arrow(Left|Right)/.test(e.key)) { e.preventDefault(); ir(SECS[(SECS.indexOf(sec) + (e.key === 'ArrowRight' ? 1 : 2)) % 3]); $('.tabs [aria-selected=true]').focus(); } });
$('#busca').oninput = $('#orden').onchange = () => pinta();
$('#soloreg').onclick = () => { const r = !soloReg; ir('pend', r); };
$('#lista').addEventListener('click', e => { const b = e.target.closest('.fila'); if (b) { const i = vista.findIndex(d => d.id === b.dataset.id); ve(i, false); ficha(vista[i]); } });
$('#quitaej').onclick = async () => { if (await manda('quitar_ejemplos', {})) { para(); tost('Discos inventados quitados'); } };

// ---------- Galería: portadas pegadas, con zoom de pellizco ----------
let modo = mem.get('vinilos-modo') === 'lis' ? 'lis' : 'gal';
const TAM = () => innerWidth < 700 ? [2, 3, 4, 6, 9] : [4, 6, 8, 12, 18];
let niv = Math.max(0, Math.min(4, +(mem.get('vinilos-zoom') ?? 2)));
const moz = $('#mosaico');
function mosaico() {
  const n = TAM()[niv]; moz.style.setProperty('--n', n); $('#cerca').disabled = !niv; $('#lejos').disabled = niv === 4;
  const px = Math.min(600, Math.max(120, Math.ceil(Math.min(innerWidth, 1500) / n * Math.min(devicePixelRatio, 2) / 60) * 60));
  moz.innerHTML = vista.map(d => `<button data-id="${d.id}" aria-label="${esc(d.t)}, ${esc(d.a)}">${tapa(d, px)}</button>`).join('');
}
function zoom(v) {
  v = Math.max(0, Math.min(4, v)); if (v === niv || modo !== 'gal') return;
  const c = moz.getBoundingClientRect(), alto = moz.firstElementChild.offsetHeight + 3, medio = innerHeight / 2, dentro = c.top < medio;
  const i = Math.min(vista.length - 1, Math.max(0, Math.floor((medio - c.top) / alto) * TAM()[niv] + (TAM()[niv] >> 1))); // el disco que se está mirando
  moz.style.setProperty('--de', v < niv ? .9 : 1.1); niv = v; mem.set('vinilos-zoom', v); mosaico();
  if (dentro) { const b = moz.children[i].getBoundingClientRect(); scrollBy(0, b.top + b.height / 2 - medio); }
  moz.classList.remove('crece'); moz.offsetWidth; moz.classList.add('crece');
}
$('#cerca').onclick = () => zoom(niv - 1); $('#lejos').onclick = () => zoom(niv + 1);
let pz = 0; const sep = t => Math.hypot(t[0].clientX - t[1].clientX, t[0].clientY - t[1].clientY);
$('#gal').addEventListener('touchstart', e => { if (e.touches.length === 2) pz = sep(e.touches); }, { passive: true });
$('#gal').addEventListener('touchmove', e => {
  if (e.touches.length !== 2) return; if (e.cancelable) e.preventDefault(); if (!pz) return;
  const k = sep(e.touches) / pz; if (k > 1.35) { pz = sep(e.touches); zoom(niv - 1); } else if (k < .74) { pz = sep(e.touches); zoom(niv + 1); }
}, { passive: false });
$('#gal').addEventListener('touchend', () => pz = 0);
$('#gal').addEventListener('gesturestart', e => e.preventDefault());
$('#gal').addEventListener('wheel', e => { if (!e.ctrlKey) return; e.preventDefault(); if (Date.now() - pz < 350) return; pz = Date.now(); zoom(niv + Math.sign(e.deltaY)); }, { passive: false });
moz.addEventListener('click', e => { const b = e.target.closest('button'); if (b) { const i = vista.findIndex(d => d.id === b.dataset.id); ve(i, false); ficha(vista[i]); } });
$('.seg').addEventListener('click', e => { const b = e.target.closest('button'); if (b) { modo = b.dataset.m; mem.set('vinilos-modo', modo); pinta(); } });
let ancho = innerWidth; addEventListener('resize', () => { if (innerWidth !== ancho) { ancho = innerWidth; if (cargado && vista.length && modo === 'gal') mosaico(); } });
let tg; addEventListener('scroll', () => { // letra o década por la que vas
  if (modo !== 'gal' || !moz.firstElementChild) return;
  const c = moz.getBoundingClientRect(), g = $('#guia'), alto = moz.firstElementChild.offsetHeight + 3;
  if (c.top > 0 || c.bottom < 120) { g.classList.remove('ve'); return; }
  const t = grupo(vista[Math.min(vista.length - 1, Math.floor((30 - c.top) / alto) * TAM()[niv])]); if (!t) return;
  g.firstElementChild.textContent = t; g.classList.add('ve'); clearTimeout(tg); tg = setTimeout(() => g.classList.remove('ve'), 1100);
}, { passive: true });
let hasta = 0, contado = false, rc; // el número sube solo la primera vez que se ve
function cuenta(n) { hasta = n; if (contado) { cancelAnimationFrame(rc); $('#num').textContent = n; } else $('#num').textContent = $('#num').textContent || '0'; }
new IntersectionObserver(es => {
  if (!es[0].isIntersecting || contado || !cargado) return; contado = true;
  if (matchMedia('(prefers-reduced-motion:reduce)').matches) return cuenta(hasta);
  const t0 = performance.now(), sube = t => { const k = Math.min(1, (t - t0) / 1300); $('#num').textContent = Math.round(hasta * (1 - (1 - k) ** 3)); if (k < 1) rc = requestAnimationFrame(sube); }; rc = requestAnimationFrame(sube);
}, { threshold: .4 }).observe($('#num'));

// ---------- Descubrir: discos que aún no tiene ----------
const hallazgos = new Map(); let exp = null, expn = 0;
const pelado = s => norm(s).replace(/\(.*?\)|\[.*?\]/g, '').replace(/&/g, 'and').replace(/[^a-z0-9]+/g, '') || norm(s);
const quienes = a => /^(vario[su]s?( artist(a)?s)?)$/i.test(norm(a).trim()) ? 'variosartistas' : pelado(a);
const tengo = x => { // el mismo disco, aunque sea otra edición
  const t = pelado(x.t), a = quienes(x.a);
  return discos.find(d => d.cid && d.cid === x.cid) || discos.find(d => { const b = quienes(d.a); return pelado(d.t) === t && b && a && (b === a || b.includes(a) || a.includes(b)); });
};
const botones = x => { const d = tengo(x); return d?.sitio === 'casa' ? '' : `${d ? '' : '<button class="b f" data-alta="pend">Lo quiero</button>'}<button class="b" data-alta="casa">${d ? 'Ya lo tengo' : 'Lo tengo'}</button>`; };
function explora() {
  const c = $('#expcab'), z = $('#expres');
  if (!exp) {
    const n = new Map(); for (const d of discos) if (d.a && quienes(d.a) !== 'variosartistas') n.set(d.a, (n.get(d.a) || 0) + 1);
    const suyos = [...n].sort((a, b) => b[1] - a[1]).slice(0, 8).map(x => x[0]);
    c.innerHTML = `<h2>Encuentra tu próximo vinilo</h2><p>Escribe un artista para ver todos sus discos, o una película, serie o musical para ver su banda sonora.</p>${suyos.length ? `<div class="fichas">${suyos.map(a => `<button class="b s" data-art="${esc(a)}">${esc(a)}</button>`).join('')}</div>` : ''}`;
    z.innerHTML = ''; return;
  }
  if (exp.estado) { c.innerHTML = `<p>${exp.estado}</p>`; z.innerHTML = ''; return; }
  const pel = exp.modo === 'cine', dos = exp.r.length && exp.cine.length;
  const todos = pel ? exp.cine : exp.r.filter(x => exp.cortos || x.tipo === 'disco'), hay = todos.filter(x => tengo(x)?.sitio === 'casa').length, cortos = pel ? 0 : exp.r.length - exp.r.filter(x => x.tipo === 'disco').length;
  c.innerHTML = `<h2>${esc(!pel && exp.artista || `«${exp.q}»`)}</h2>${dos ? `<div class="seg cual" role="group" aria-label="Qué discos ver"><button data-modo="disco" aria-pressed="${!pel}">Discos</button><button data-modo="cine" aria-pressed="${pel}">Bandas sonoras</button></div>` : ''}<p>${todos.length ? `${todos.length} ${pel ? (todos.length === 1 ? 'banda sonora' : 'bandas sonoras') : todos.length === 1 ? 'disco' : 'discos'}${hay ? `, tienes ${hay}` : ''}` : 'No sale ningún disco. Prueba a escribirlo de otra forma.'}</p>${cortos ? `<div class="fichas"><button class="b s" data-cortos>${exp.cortos ? 'Ocultar' : 'Ver también'} singles y EP (${cortos})</button></div>` : ''}`;
  z.innerHTML = todos.map(x => { const d = tengo(x);
    return `<article class="nuevo" data-id="${x.id}"><button class="cub" data-ver aria-label="Ver ${esc(x.t)}">${tapa(x, 300)}${d ? `<span class="ya">${d.sitio === 'casa' ? 'Lo tienes' : 'Lo quieres'}</span>` : ''}</button><h3>${esc(x.t)}</h3><p>${esc(!pel && exp.artista ? [x.y, x.tipo === 'disco' ? '' : x.tipo === 'ep' ? 'EP' : 'single'].filter(Boolean).join(', ') : [x.a, x.y].filter(Boolean).join(', '))}</p><div class="dos2">${botones(x)}</div></article>`; }).join('');
}
async function busca(q) {
  q = q.trim(); const id = ++expn; if (q.length < 2) { exp = null; return explora(); }
  exp = { estado: 'Buscando…' }; explora();
  try {
    const r = await fetch('/api/buscar?nuevo=' + encodeURIComponent(q.toLowerCase())); if (!r.ok) throw 0; const j = await r.json(); if (id !== expn) return;
    hallazgos.clear(); j.cine ||= []; [...j.r, ...j.cine].forEach(x => { x.id = 'n' + x.cid; x.sitio = 'nuevo'; x.color = 'negro'; hallazgos.set(x.id, x); });
    exp = { ...j, q, cortos: !j.r.some(x => x.tipo === 'disco') };
    // Si lo escrito es una película y no un artista conocido, primero su banda sonora
    const lp = j.r.filter(x => x.tipo === 'disco').length, clava = j.cine.some(x => x.puntos > 7 && pelado(x.t) === pelado(q));
    exp.modo = j.cine.length && (!j.r.length || (!j.artista && j.cine[0].puntos > 2) || (clava && lp < 20)) ? 'cine' : 'disco';
  } catch { if (id !== expn) return; exp = { estado: 'El buscador no responde. Espera un momento y vuelve a probar.' }; }
  if (sec === 'busca') explora();
}
let te; $('#qexp').oninput = () => { clearTimeout(te); te = setTimeout(() => busca($('#qexp').value), 700); };
$('#fexp').onsubmit = e => { e.preventDefault(); clearTimeout(te); $('#qexp').blur(); busca($('#qexp').value); };
$('#expcab').addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; if (b.dataset.modo) { exp.modo = b.dataset.modo; explora(); } else if ('cortos' in b.dataset) { exp.cortos = !exp.cortos; explora(); } else { $('#qexp').value = b.dataset.art; busca(b.dataset.art); } });
async function alta(x, sitio, b) {
  const d = tengo(x); b.disabled = true; b.textContent = 'Guardando…';
  const antes = new Set(discos.map(y => y.id));
  const ok = d ? await manda('cambiar', { id: d.id, sitio }) : await manda('poner', { t: x.t, a: x.a, y: x.y, p: x.p, cid: x.cid, sitio, ganas: 1 });
  if (!ok) return explora();
  if (abierta === x.id) fic.close();
  const nuevo = d ? null : discos.find(y => !antes.has(y.id) && y.cid === x.cid);
  tost(sitio === 'casa' ? `${x.t}, en los que tienes` : `${x.t}, en los que quieres`, 'Deshacer', () => d ? manda('cambiar', { ...d }) : nuevo && manda('quitar', { id: nuevo.id }));
}

// ---------- Ficha ----------
const guardadas = new Map(); // canciones de cada disco, ya pedidas
const canciones = async d => {
  if (!d.cid) return { r: [] }; if (guardadas.has(d.cid)) return guardadas.get(d.cid);
  const r = await fetch('/api/buscar?pistas=' + d.cid); if (!r.ok) throw 0; const j = await r.json(); guardadas.set(d.cid, j); return j;
};
const buscaSp = t => 'https://open.spotify.com/search/' + encodeURIComponent(t);
const min = s => s ? `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}` : '';
async function lista(d) {
  let j; try { j = await canciones(d); } catch { j = null; }
  const c = $('#temas'); if (abierta !== d.id || !c) return;
  if (!j) { c.innerHTML = '<p>No se han podido cargar las canciones. Cierra la ficha y vuelve a abrirla.</p>'; return; }
  if (!j.r.length) { c.innerHTML = `<p>De este disco no tengo las canciones.${d.sitio === 'nuevo' ? '' : ' Pulsa «Editar» y elígelo en el buscador para que salgan.'}</p><div class="acc"><a class="b s" href="${esc(buscaSp(`${d.a} ${d.t}`))}" target="_blank" rel="noopener">Buscar el disco en Spotify</a></div>`; return; }
  const varios = j.r.some(x => x.d > 1); let cd = 0;
  c.innerHTML = `<h3>Canciones</h3><p>Toca una canción para abrirla en Spotify, o su número para oír un trozo.</p><ol class="canc">${j.r.map((x, i) => { const cab = varios && x.d !== cd ? `<li class="cara">Disco ${x.d}</li>` : ''; cd = x.d;
    return `${cab}<li><button class="oy" data-pista="${i}" ${x.u ? '' : 'disabled'} aria-label="Escuchar un fragmento de ${esc(x.n)}">${x.i}</button><a href="${esc(x.sp || buscaSp(`${x.n} ${x.a}`))}" target="_blank" rel="noopener" aria-label="${esc(x.n)}, en Spotify"><span>${esc(x.n)}</span><small>${min(x.s)}</small><svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 11 11.500 4.500M6 4.500h5.500V10"/></svg></a></li>`; }).join('')}</ol><div class="acc"><a class="b f s" href="${esc(j.sp || buscaSp(`${d.a} ${d.t}`))}" target="_blank" rel="noopener">Abrir el disco en Spotify</a></div>`;
  marca();
}
const marca = () => $$('#temas .oy').forEach(b => b.classList.toggle('on', puesto?.id === abierta && cola[n]?.k === +b.dataset.pista));

const fic = $('#fic'); let abierta = null;
function ficha(d) {
  abierta = d.id; const c = d.sitio === 'casa', nuevo = d.sitio === 'nuevo', eur = d.pr ? d.pr.toLocaleString('es-ES', { style: 'currency', currency: 'EUR' }) : '';
  const datos = nuevo ? [] : [['Formato', FMT[d.fmt || 'lp']], c && ['Color', d.color[0].toUpperCase() + d.color.slice(1)], c && ['Estado', EST[d.est || 0]], c && ['De dónde salió', d.de], c && ['Desde', d.fe && new Date(d.fe + 'T12:00').toLocaleDateString('es-ES', { day: 'numeric', month: 'long', year: 'numeric' })], !c && ['Ganas', GANAS[d.ganas || 1]], ['Precio', eur], ['Nota', d.n]].filter(x => x && x[1]);
  $('#fi').innerHTML = `<div data-id="${d.id}"><button class="equis" data-cierra aria-label="Cerrar"><svg viewBox="0 0 16 16" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="m2.500 2.500 11 11M13.500 2.500l-11 11"/></svg></button><div class="top"><div class="caj${puesto?.id === d.id ? ' suena' : ''}" style="${colores(d)}"><span class="v"></span>${tapa(d, 600)}</div><div><h2 tabindex="-1">${esc(d.t)}</h2><p>${linea(d)}</p></div></div>
  ${nuevo ? `<div class="acc" style="margin:22px 0 0">${botones(d)}</div>` : ''}<div id="temas"><p>Buscando las canciones…</p></div>
  <dl>${datos.map(x => `<dt>${x[0]}</dt><dd>${esc(x[1])}</dd>`).join('')}</dl>
  ${c ? '' : `<h3>Dónde encontrarlo</h3><div class="acc">${d.u ? `<a class="b s oro" href="${esc(d.u)}" target="_blank" rel="noopener">Mi enlace</a>` : ''}${tiendas(d).map(t => enlace(t, d)).join('')}</div>${nuevo ? '' : `<div class="acc"><button class="b f s" data-ya>Ya lo tengo</button><button class="b s" data-reg>${d.regalo ? 'Sacar de regalos' : 'Guardar en regalos'}</button></div>`}`}
  <div class="fin"><button class="b s iz" data-oye>${puesto?.id === d.id ? 'Parar' : 'Escuchar'}</button>${nuevo ? '' : '<button class="b s" data-ed>Editar</button>'}</div></div>`;
  if (!fic.open) fic.showModal(); $('#fi h2').focus({ preventScroll: true }); lista(d);
}
fic.addEventListener('close', () => abierta = null);
fic.addEventListener('click', e => { if (e.target === fic) fic.close(); });
document.addEventListener('click', async e => {
  const b = e.target.closest('[data-id] button'); if (!b) return; const id = b.closest('[data-id]').dataset.id, d = discos.find(x => x.id === id) || hallazgos.get(id); if (!d) return; const k = b.dataset;
  if ('alta' in k) return alta(d, k.alta, b);
  if ('cierra' in k) fic.close();
  if ('pista' in k) { const i = +k.pista; puesto?.id === d.id && cola[n]?.k === i ? para() : pon(d, i); return; }
  if ('ver' in k) ficha(d);
  if ('ed' in k) { fic.close(); abre(d); }
  if ('oye' in k) { puesto?.id === d.id ? para() : pon(d); }
  if ('ya' in k && await manda('cambiar', { id: d.id, sitio: 'casa' })) { fic.close(); tost(`${d.t}, en los que tienes`, 'Deshacer', () => manda('cambiar', { ...d })); }
  if ('reg' in k && await manda('cambiar', { id: d.id, regalo: d.regalo ? 0 : 1 })) { const n = discos.find(x => x.id === d.id); if (abierta && n) ficha(n); tost(d.regalo ? 'Fuera de la carpeta de regalos' : 'Guardado en regalos'); }
});

// ---------- Sonido ----------
const audio = $('#audio'), MUDO = 'data:audio/wav;base64,UklGRiQAAABXQVZFZm10IBAAAAABAAEARKwAAIhYAQACABAAZGF0YQAAAAA=';
let puesto = null, cola = [], n = 0, turno = 0;
async function pon(d, i = 0) {
  const t = ++turno; audio.pause(); audio.src = MUDO; audio.play().catch(() => {}); // desbloquea el sonido en iPhone
  puesto = d; cola = []; n = 0; $('#ahora').hidden = false; $('#ahora b').textContent = d.t; $('#ahora small').textContent = d.a; $('#sig').hidden = true; estado();
  let fallo = false;
  try { cola = (await canciones(d)).r.map((x, k) => ({ ...x, k })).filter(x => x.u); } catch { fallo = true; }
  if (t !== turno) return;
  if (cola.length) { n = Math.max(0, cola.findIndex(x => x.k === i)); $('#sig').hidden = cola.length < 2; pista(); } else { para(); tost(fallo ? 'No se ha podido cargar el sonido' : 'De este disco no hay fragmentos para escuchar'); }
}
function estado() { const x = $('#fi [data-oye]'); if (x) x.textContent = puesto?.id === abierta ? 'Parar' : 'Escuchar'; $('#fi .caj')?.classList.toggle('suena', puesto?.id === abierta); marca(); }
function pista() { audio.src = cola[n].u; audio.play().catch(() => {}); $('#ahora small').textContent = `${cola[n].n}, ${puesto.a}`; estado(); }
function sig() { if (cola.length) { n = (n + 1) % cola.length; pista(); } }
function para() { turno++; audio.pause(); puesto = null; cola = []; $('#ahora').hidden = true; estado(); }
audio.addEventListener('ended', () => cola.length && sig());
$('#sig').onclick = sig; $('#para').onclick = para;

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
  } catch { if (!cargado) { $('#nada').innerHTML = '<p>No se han podido cargar los discos. Comprueba la conexión.</p><button class="b" id="re">Volver a intentarlo</button>'; $('#re').onclick = carga; }; }
}
let ult = Date.now(); addEventListener('visibilitychange', () => { if (!document.hidden && Date.now() - ult > 20000) { ult = Date.now(); carga(); } });

const pideCodigo = mal => new Promise(ok => {
  const d = $('#dcod'); $('#cmsg').textContent = mal ? 'Ese código no es. Prueba otra vez.' : 'Solo hace falta una vez en este dispositivo.'; $('#cod').value = '';
  let v = null; $('#fcod').onsubmit = () => { v = $('#cod').value.trim(); }; $('#ccanc').onclick = () => d.close(); d.onclose = () => ok(v); d.showModal();
});
let fila = Promise.resolve(); // los cambios van de uno en uno, aunque se toquen varios botones seguidos
const manda = (op, a) => fila = fila.then(() => envia(op, a));
async function envia(op, a) {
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
const lados = () => { const c = f.sitio.value === 'casa'; $('#gcasa').hidden = !c; $('#gpend').hidden = c; };
function abre(d) {
  edit = d || null; f.reset(); $('#res').innerHTML = '';
  const x = d || { sitio: sec === 'pend' ? 'pend' : 'casa', color: 'negro', ganas: 1, fmt: 'lp', est: 0, regalo: soloReg ? 1 : 0 };
  for (const k of ['t', 'a', 'y', 'u', 'n', 'sitio', 'color', 'ganas', 'fmt', 'est', 'de', 'fe', 'pr']) f[k].value = x[k] ?? ({ fmt: 'lp', est: 0 }[k] ?? '');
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
  const a = { t: f.t.value, a: f.a.value, y: f.y.value, sitio: f.sitio.value, color: f.color.value, ganas: f.ganas.value, regalo: f.regalo.checked ? 1 : 0, u: f.u.value, fmt: f.fmt.value, est: f.est.value, de: f.de.value, fe: f.fe.value, pr: f.pr.value.replace(',', '.'), n: f.n.value, ...port };
  $('#guarda').disabled = true;
  const era = edit, ok = await manda(era ? 'cambiar' : 'poner', era ? { id: era.id, ...a } : a);
  $('#guarda').disabled = false;
  if (ok) { dlg.close(); if (!era) muestra(discos.at(-1)); tost(era ? 'Cambios guardados' : a.sitio === 'casa' ? `${a.t}, en la cubeta` : `${a.t}, en los que quieres`); }
};
$('#borra').onclick = async () => { const d = edit; if (await manda('quitar', { id: d.id })) { dlg.close(); if (puesto?.id === d.id) para(); tost(`${d.t} quitado`, 'Deshacer', () => manda('poner', d)); } };

const h0 = location.hash; if (h0 === '#regalos') { sec = 'pend'; soloReg = true; } else if (h0 === '#descubrir') sec = 'busca'; else if (h0 === '#quiero' || h0 === '#pend') sec = 'pend';
pinta(); carga();

// ---------- Portada: el disco crece hasta convertirse en la rueda de la web ----------
(() => {
  const p = $('#portada'), d = p.querySelector('.d'), quieto = matchMedia('(prefers-reduced-motion:reduce)').matches; let ido = false;
  const fuera = () => {
    if (ido) return; ido = true; scrollTo(0, 0);
    const a = d.getBoundingClientRect(), b = $('#rueda').getBoundingClientRect();
    if (b.width && !quieto) d.style.transform = `translate(${b.left + b.width / 2 - a.left - a.width / 2}px,${b.top + b.height / 2 - a.top - a.height / 2}px) scale(${b.width / a.width})`;
    p.classList.add('fuera'); setTimeout(() => document.body.classList.remove('espera'), quieto ? 0 : 650); setTimeout(() => p.remove(), 1500);
  };
  p.addEventListener('click', fuera);
  const letras = document.fonts ? Promise.race([Promise.all([document.fonts.load('40px "Gilda Display"'), document.fonts.load('16px Jost')]), new Promise(r => setTimeout(r, 1500))]) : Promise.resolve();
  letras.catch(() => {}).then(() => setTimeout(fuera, quieto ? 900 : 2500));
})();
