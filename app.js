const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
const norm = s => String(s || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
const mem = { get(k) { try { return localStorage.getItem(k); } catch { return null; } }, set(k, v) { try { localStorage.setItem(k, v); } catch {} } };
const COL = { negro: '#231019', rosa: '#FF4F9A', rojo: '#D3202F', lila: '#8E5BD0', azul: '#3F8FE0', verde: '#2E9E6B', amarillo: '#F2B705', blanco: '#FFFDF8' };
const FUNDAS = [['#263C61', '#EFCCCA'], ['#EFCCCA', '#263C61'], ['#fff', '#263C61'], ['#5B7299', '#fff'], ['#D9A5A8', '#1b2c49'], ['#1b2c49', '#fff']];
const GANAS = ['', 'Me gusta', 'Lo quiero mucho', 'Lo necesito'], FMT = { lp: 'LP', '2lp': 'Doble LP', 7: 'Single 7"', box: 'Caja' }, EST = ['', 'Gastado', 'Bueno', 'Muy bueno', 'Como nuevo'];
let discos = [], sec = 'casa', soloReg = false, cargado = false, vista = [], pos = 0;

// ---------- Cubeta: se pasan las portadas con el dedo ----------
const riel = $('#riel'), paso = () => riel.firstElementChild?.offsetWidth || 1;
const colores = d => { const f = FUNDAS[[...d.t + d.a].reduce((s, c) => (s * 31 + c.charCodeAt(0)) >>> 0, 7) % FUNDAS.length]; return `--cv:${COL[d.color]};--cc:${f[0]};--ct:${f[1]}`; };
const tapa = (d, px) => `<span class="tapa" style="${colores(d)}"><em>${esc(d.t)}</em>${d.p ? `<img src="${esc(d.p.replace('600x600', px + 'x' + px))}" alt="" loading="lazy" draggable="false" onerror="this.remove()">` : ''}</span>`;
const linea = d => esc([d.a, d.y].filter(Boolean).join(', '));
const ANG = 27; let cuadro = 0;
function coloca() {
  cuadro = 0; const p = paso(), x0 = riel.scrollLeft / p, k = [...riel.children];
  const alcance = 4; $('#brillo').style.transform = `rotate(${-x0 * ANG}deg)`;
  k.forEach((h, i) => {
    const x = i - x0, b = h.firstElementChild, lejos = Math.abs(x) > alcance;
    h.style.visibility = lejos ? 'hidden' : ''; if (lejos) return;
    const g = x * ANG, ap = Math.min(1, Math.abs(x)); // cada disco ocupa su sitio en el borde de la rueda
    b.style.transform = `translateX(${-x * p}px) rotate(${g}deg)`; b.style.setProperty('--e', 1 - ap * .24);
    h.style.zIndex = 500 - Math.round(Math.abs(x) * 10);
  });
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
const letra = s => { const c = norm(s).replace(/^[^a-z0-9]+/, '')[0] || '#'; return /[a-z]/.test(c) ? c.toUpperCase() : '0-9'; };

function pinta(id = vista[pos]?.id) {
  $$('.tabs button').forEach(b => { const on = b.dataset.s === sec; b.setAttribute('aria-selected', on); b.tabIndex = on ? 0 : -1; if (cargado) b.lastElementChild.textContent = delaSec(b.dataset.s).length; });
  $('.tabs').classList.toggle('der', sec === 'pend');
  if (!cargado) return;
  const todos = delaSec(sec), regs = todos.filter(d => d.regalo).length, q = norm($('#busca').value.trim()), o = $('#orden').value;
  if (!regs && sec === 'pend') soloReg = false;
  $('#soloreg').hidden = sec !== 'pend' || !regs; $('#soloreg').textContent = `Carpeta de regalos (${regs})`; $('#soloreg').setAttribute('aria-pressed', soloReg);
  const cmp = (a, b) => norm(a).localeCompare(norm(b), 'es');
  vista = todos.filter(d => (sec === 'casa' || !soloReg || d.regalo) && (!q || norm(`${d.t} ${d.a} ${d.n} ${d.y} ${d.de}`).includes(q)))
    .sort((a, b) => o === 'f' ? b.f - a.f : o === 'y' ? (a.y || 9999) - (b.y || 9999) : o === 't' ? cmp(a.t, b.t) : cmp(a.a, b.a) || (a.y || 0) - (b.y || 0));
  $('#hay').hidden = $('#cub').hidden = !vista.length; $('#nada').hidden = !!vista.length;
  if (!vista.length) {
    $('#nada').innerHTML = todos.length ? '<p>Ningún disco coincide con la búsqueda.</p>' : `<p>${sec === 'casa' ? 'La cubeta está vacía. Añade el primer disco.' : 'Aún no hay ninguno. Añade el próximo que te quieras comprar.'}</p><button class="b f" id="otro">Añadir disco</button>`;
    if ($('#otro')) $('#otro').onclick = () => abre(); return;
  }
  riel.innerHTML = vista.map((d, i) => `<div class="hueco"><button data-i="${i}" tabindex="-1" aria-label="${esc(d.t)}, ${esc(d.a)}">${tapa(d, 600)}</button></div>`).join('');
  pos = Math.max(0, vista.findIndex(d => d.id === id)); ve(pos, false); coloca(); actual();
  $('#rt').textContent = q ? 'Resultados' : sec === 'pend' && soloReg ? 'Carpeta de regalos' : 'Registro completo';
  const art = new Set(vista.map(d => norm(d.a))).size, an = vista.map(d => d.y).filter(Boolean);
  $('#resumen').textContent = `${vista.length} ${vista.length === 1 ? 'disco' : 'discos'}, ${art} ${art === 1 ? 'artista' : 'artistas'}${an.length > 1 ? `, de ${Math.min(...an)} a ${Math.max(...an)}` : ''}`;
  let l = ''; $('#lista').innerHTML = vista.map(d => {
    const g = o === 'a' ? letra(d.a) : o === 't' ? letra(d.t) : o === 'y' ? (d.y ? `Años ${String(d.y).slice(2, 3)}0` : 'Sin año') : '', cab = g !== l && g ? `<div class="letra">${g}</div>` : ''; l = g;
    return `${cab}<button class="fila" data-id="${d.id}"><span class="mini">${tapa(d, 120)}</span><span><b>${esc(o === 'a' ? d.a || 'Sin artista' : d.t)}</b><small>${esc(o === 'a' ? d.t : d.a)}</small></span><i>${d.y || ''}<br>${sec === 'casa' ? FMT[d.fmt || 'lp'] : d.regalo ? 'Regalo' : ''}</i></button>`;
  }).join('');
  $('#ej').hidden = !discos.some(d => d.ej);
}
function ir(s, reg = false) { sec = s; soloReg = reg; $('#busca').value = ''; pos = 0; vista = []; history.replaceState(null, '', reg ? '#regalos' : s === 'pend' ? '#quiero' : location.pathname); pinta(); }
function muestra(d) { if (d.sitio !== sec) { sec = d.sitio; } soloReg = soloReg && !!d.regalo; $('#busca').value = ''; pinta(d.id); }
$('.tabs').addEventListener('click', e => { const b = e.target.closest('button'); if (b && b.dataset.s !== sec) ir(b.dataset.s); });
$('.tabs').addEventListener('keydown', e => { if (/Arrow(Left|Right)/.test(e.key)) { e.preventDefault(); ir(sec === 'casa' ? 'pend' : 'casa'); $('.tabs [aria-selected=true]').focus(); } });
$('#busca').oninput = $('#orden').onchange = () => pinta();
$('#soloreg').onclick = () => { const r = !soloReg; ir('pend', r); };
$('#lista').addEventListener('click', e => { const b = e.target.closest('.fila'); if (b) { const i = vista.findIndex(d => d.id === b.dataset.id); ve(i, false); ficha(vista[i]); } });
$('#quitaej').onclick = async () => { if (await manda('quitar_ejemplos', {})) { para(); tost('Discos inventados quitados'); } };

// ---------- Ficha ----------
const fic = $('#fic'); let abierta = null;
function ficha(d) {
  abierta = d.id; const c = d.sitio === 'casa', eur = d.pr ? d.pr.toLocaleString('es-ES', { style: 'currency', currency: 'EUR' }) : '';
  const datos = [['Formato', FMT[d.fmt || 'lp']], c && ['Color', d.color[0].toUpperCase() + d.color.slice(1)], c && ['Estado', EST[d.est || 0]], c && ['De dónde salió', d.de], c && ['Desde', d.fe && new Date(d.fe + 'T12:00').toLocaleDateString('es-ES', { day: 'numeric', month: 'long', year: 'numeric' })], !c && ['Ganas', GANAS[d.ganas || 1]], ['Precio', eur], ['Nota', d.n]].filter(x => x && x[1]);
  $('#fi').innerHTML = `<div data-id="${d.id}"><div class="top"><div class="caj${puesto?.id === d.id ? ' suena' : ''}" style="${colores(d)}"><span class="v"></span>${tapa(d, 600)}</div><div><h2 tabindex="-1">${esc(d.t)}</h2><p>${linea(d)}</p></div></div>
  <dl>${datos.map(x => `<dt>${x[0]}</dt><dd>${esc(x[1])}</dd>`).join('')}</dl>
  ${c ? '' : `<h3>Dónde encontrarlo</h3><div class="acc">${d.u ? `<a class="b s oro" href="${esc(d.u)}" target="_blank" rel="noopener">Mi enlace</a>` : ''}${tiendas(d).map(t => enlace(t, d)).join('')}</div><div class="acc"><button class="b f s" data-ya>Ya lo tengo</button><button class="b s" data-reg>${d.regalo ? 'Sacar de regalos' : 'Guardar en regalos'}</button></div>`}
  <div class="fin"><button class="b s iz" data-oye>${puesto?.id === d.id ? 'Parar' : 'Escuchar'}</button><button class="b s" data-ed>Editar</button><button class="b s" data-cierra>Cerrar</button></div></div>`;
  if (!fic.open) fic.showModal(); $('#fi h2').focus({ preventScroll: true });
}
fic.addEventListener('close', () => abierta = null);
fic.addEventListener('click', e => { if (e.target === fic) fic.close(); });
document.addEventListener('click', async e => {
  const b = e.target.closest('[data-id] button'); if (!b) return; const d = discos.find(x => x.id === b.closest('[data-id]').dataset.id); if (!d) return; const k = b.dataset;
  if ('cierra' in k) fic.close();
  if ('ver' in k) ficha(d);
  if ('ed' in k) { fic.close(); abre(d); }
  if ('oye' in k) { puesto?.id === d.id ? para() : pon(d); if (abierta) ficha(d); }
  if ('ya' in k && await manda('cambiar', { id: d.id, sitio: 'casa' })) { fic.close(); tost(`${d.t} ya está en la cubeta`, 'Deshacer', () => manda('cambiar', { ...d })); }
  if ('reg' in k && await manda('cambiar', { id: d.id, regalo: d.regalo ? 0 : 1 })) { const n = discos.find(x => x.id === d.id); if (abierta && n) ficha(n); tost(d.regalo ? 'Fuera de la carpeta de regalos' : 'Guardado en regalos'); }
});

// ---------- Sonido ----------
const audio = $('#audio'), MUDO = 'data:audio/wav;base64,UklGRiQAAABXQVZFZm10IBAAAAABAAEARKwAAIhYAQACABAAZGF0YQAAAAA=';
let puesto = null, cola = [], n = 0, turno = 0;
async function pon(d) {
  const t = ++turno; audio.pause(); audio.src = MUDO; audio.play().catch(() => {}); // desbloquea el sonido en iPhone
  puesto = d; cola = []; n = 0; $('#ahora').hidden = false; $('#ahora b').textContent = d.t; $('#ahora small').textContent = d.a; $('#sig').hidden = true;
  let fallo = false;
  try { if (d.cid) cola = (await (await fetch('/api/buscar?pistas=' + d.cid)).json()).r || []; } catch { fallo = true; }
  if (t !== turno) return;
  if (cola.length) { $('#sig').hidden = cola.length < 2; pista(); } else { para(); if (abierta === d.id) ficha(d); tost(fallo ? 'No se ha podido cargar el sonido' : 'De este disco no hay fragmentos para escuchar'); }
}
function pista() { audio.src = cola[n].u; audio.play().catch(() => {}); $('#ahora small').textContent = `${cola[n].n}, ${puesto.a}`; }
function sig() { if (cola.length) { n = (n + 1) % cola.length; pista(); } }
function para() { turno++; audio.pause(); puesto = null; cola = []; $('#ahora').hidden = true; }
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
const lados = () => { const c = f.sitio.value === 'casa'; $('#gcasa').hidden = !c; $('#gpend').hidden = c; };
function abre(d) {
  edit = d || null; f.reset(); $('#res').innerHTML = '';
  const x = d || { sitio: sec, color: 'negro', ganas: 1, fmt: 'lp', est: 0, regalo: soloReg ? 1 : 0 };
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

const h0 = location.hash; if (h0 === '#regalos') { sec = 'pend'; soloReg = true; } else if (h0 === '#quiero' || h0 === '#pend') sec = 'pend';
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
  const letras = document.fonts ? Promise.race([document.fonts.load('40px Niconne'), new Promise(r => setTimeout(r, 1500))]) : Promise.resolve();
  letras.catch(() => {}).then(() => setTimeout(fuera, quieto ? 1200 : 3300));
})();
