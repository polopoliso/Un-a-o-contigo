// Paneles, ventanas y botones.
import * as M from './motor.js';
import { NEG, NN, COMBOS, RAREZA, TIPOS, HAB, ARBOL, GORROS, LOGROS, MISIONES } from './datos.js';
import { ICO } from './iconos.js';
import { suena, sonido } from './sonido.js';
import { red, pide, sal, caja } from './red.js';
import { J, compra, usaHab, bigBang, encuadra, pintaMundo, recalcula, guardaLocal, sync, cargaPartida, borraPartida, vibra } from './juego.js';

const $ = id => document.getElementById(id), { fmt, reloj } = M;
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const pon = (e, t) => { if (e && e._t !== t) { e._t = t; e.textContent = t; } };
const clase = (e, c, v) => { if (e && e.classList.contains(c) !== !!v) e.classList.toggle(c, !!v); };
const foto = k => J.esc.foto(k), img = k => `<img src="${foto(k)}" alt="" draggable="false">`;
const coma = (x, d = 1) => (+x.toFixed(d)).toLocaleString('es');
const TABS = [['negocios', 'Negocios'], ['mejoras', 'Mejoras'], ['cartas', 'Cartas'], ['bang', 'Big Bang'], ['amigos', 'Amigos']];
let tab = 'negocios', modo = 1, firma = '', verTodos = false, capaCierra = null;

export function monta() {
  $('tabs').innerHTML = TABS.map(([k, n]) => `<button data-tab="${k}">${ICO[k]}<span>${n}</span></button>`).join('');
  $('izq').innerHTML = `<button data-ven="misiones" aria-label="Misiones y logros">${ICO.misiones}</button><button data-ven="vecinos" aria-label="Ordenar el planeta">${ICO.vecinos}</button>`;
  $('habs').innerHTML = HAB.map(h => `<button data-hab="${h.id}" style="--c:${h.col}" aria-label="${h.n}: ${h.d}">${ICO[h.id]}<small></small></button>`).join('');
  document.addEventListener('click', clic); asa(); $('perfil').querySelector('img').src = foto('cara:' + J.S.gorro);
}
function clic(e) {
  const b = e.target.closest('button,[data-f]'); if (!b) { if (e.target.id === 'capa') cierra(); return; } const d = b.dataset;
  if (d.tab) { suena('clic'); if (tab === d.tab && J.hoja) altura(0); else { tab = d.tab; if (!J.hoja) altura(1); panel(true); if (tab === 'amigos' && red.token) sync({ todos: true }); } }
  else if (d.ven) { suena('clic'); VEN[d.ven](); } else if (d.hab) usaHab(d.hab); else if (b.id === 'perfil') { suena('clic'); VEN.perfil(); } else if (b.id === 'ajustes') { suena('clic'); VEN.ajustes(); }
  else if (d.f) F[d.f]?.(b, d);
}
/* ---------- altura del panel ---------- */
const ALT = ['0px', '46dvh', '74dvh'];
function altura(n) { J.hoja = n; document.documentElement.style.setProperty('--alto', ALT[n]); $('hoja').style.height = ''; clase($('hoja'), 'cerrada', !n); encuadra(); guia(); }
function asa() { const a = $('asa'), h = $('hoja'); let y0 = null, h0, mov;
  a.onpointerdown = e => { a.setPointerCapture(e.pointerId); y0 = e.clientY; h0 = h.offsetHeight; mov = 0; h.classList.add('tira'); };
  a.onpointermove = e => { if (y0 == null) return; mov = y0 - e.clientY; if (Math.abs(mov) > 8) h.classList.remove('cerrada'); h.style.height = Math.max(94, Math.min(innerHeight * .84, h0 + mov)) + 'px'; };
  a.onpointerup = a.onpointercancel = () => { if (y0 == null) return; y0 = null; h.classList.remove('tira'); altura(Math.abs(mov) < 8 ? (J.hoja === 0 ? 1 : 0) : mov > 0 ? Math.min(2, J.hoja + (mov > innerHeight * .4 ? 2 : 1)) : Math.max(0, J.hoja - (mov < -innerHeight * .4 ? 2 : 1))); }; }

/* ---------- avisos ---------- */
export function aviso(t, oro) { const p = document.createElement('p'); p.textContent = t; if (oro) p.className = 'oro'; const a = $('aviso'); a.append(p); while (a.children.length > 3) a.firstChild.remove(); setTimeout(() => p.remove(), 2800); }
const GUIA = ['Toca el planeta sin parar para hacerlo girar', '¡Ya tienes dinero! Compra croquetas aquí abajo', 'Toca muy rápido: llena la barra y entrarás en fiebre'];
export function guia() { const g = $('guia'), t = J.S && GUIA[J.S.guia]; clase(g, 'on', t && J.listo && J.hoja === 1 && !J.visita); if (t && g._t !== t) { g._t = t; g.innerHTML = `<p>${t}</p>`; } }

/* ---------- lo que cambia todo el rato ---------- */
let mostrado = 0;
export function tic() {
  const S = J.S, c = J.c; mostrado = Math.abs(S.m - mostrado) < S.m * .002 || !(mostrado > 0) || S.m < mostrado ? S.m : mostrado + (S.m - mostrado) * .55; pon($('dinero'), fmt(mostrado));
  const f = J.giro && (J.fiebre > 0 ? M.giroMax(S) * c.fiebreX : 1 + (M.giroMax(S) - 1) * J.giro) || 1; pon($('seg'), fmt(c.activo * f) + ' por segundo'); pon($('mult'), 'giro ×' + coma(f)); $('giro').firstChild.style.transform = `scaleX(${J.fiebre > 0 ? J.fiebre / 8 : J.giro})`;
  if (tab === 'negocios' && J.hoja) ticNegocios(); else if (tab === 'mejoras' && J.hoja) ticMejoras(); else if (tab === 'bang' && J.hoja) ticBang();
}
export function lento() {
  const S = J.S, ya = Date.now(), niv = M.nivel(S); pon($('niv'), String(niv));
  for (const b of $('habs').children) { const h = HAB.find(x => x.id === b.dataset.hab), e = S.hab[h.id] || {}, no = niv < h.niv, uso = (e.hasta || 0) > ya, falta = ((e.lista || 0) - ya) / 1000; clase(b, 'no', no || (!uso && falta > 0)); clase(b, 'lista', !no && !uso && falta <= 0); clase(b, 'uso', uso); pon(b.lastChild, no ? 'Nv ' + h.niv : uso || falta <= 0 ? '' : falta > 3600 ? Math.ceil(falta / 3600) + ' h' : falta > 60 ? Math.ceil(falta / 60) + ' m' : Math.ceil(falta) + ''); }
  const es = []; if (S.buff.hasta > ya) es.push(['×7 cometa', (S.buff.hasta - ya) / 1000]); if ((S.hab.sol?.hasta || 0) > ya) es.push(['×5 sol', (S.hab.sol.hasta - ya) / 1000]); if ((S.hab.billetes?.hasta || 0) > ya) es.push(['Toques ×10', (S.hab.billetes.hasta - ya) / 1000]); if ((S.hab.viento?.hasta || 0) > ya) es.push(['Viento', (S.hab.viento.hasta - ya) / 1000]);
  const h = es.map(([a, b]) => `<b>${a} · ${reloj(b)}</b>`).join(''); if ($('estados')._t !== h) { $('estados')._t = h; $('estados').innerHTML = h; } puntos(); guia();
}
function puntos() {
  const S = J.S, n = { cartas: S.sobres.n + S.sobres.d, bang: M.polvoBang(S) ? '!' : ARBOL.some(a => M.arb(S, a.id) < a.max && M.costeArbol(S, a) <= S.polvo) ? '+' : 0, mejoras: M.mejorasVisibles(S).filter(x => x.c <= S.m).length };
  for (const b of $('tabs').children) { const v = n[b.dataset.tab]; v ? b.dataset.n = v : delete b.dataset.n; clase(b, 'on', b.dataset.tab === tab && J.hoja > 0); }
  const m = S.mis?.l.filter(x => !x.ok && M.progresoMis(S, x) >= x.v).length, b = $('izq').firstChild; m ? b.dataset.n = m : delete b.dataset.n;
}
export function todo() { panel(); lento(); tic(); }

/* ---------- panel inferior ---------- */
function panel(limpio) { const c = $('cuerpo'), S = J.S; const f = { negocios: () => tab + S.n.map(n => n > 0 ? 1 : 0).join('') + modo, mejoras: () => tab + S.n.map(n => n > 0 ? 1 : 0).join('') + S.up.join() + S.upT, cartas: () => tab + JSON.stringify(S.cartas) + JSON.stringify(S.sobres), bang: () => tab + S.p + JSON.stringify(S.arbol) + S.polvo + !!M.polvoBang(S), amigos: () => tab + (red.yo?.id || '') + verTodos + JSON.stringify([red.amigos, red.todos.length]) + M.nivel(S) }[tab](); if (!limpio && f === firma) return; firma = f; const y = c.scrollTop; c.innerHTML = PAN[tab](); c.scrollTop = limpio ? 0 : y; puntos(); }
const cuantos = i => { const S = J.S; if (modo === 'max') return Math.max(1, M.cuantos(S, i)); if (modo === 'hito') return M.siguienteHito(S.n[i]) - S.n[i]; return modo; };
const PAN = {
  negocios() {
    const S = J.S; let h = `<div class="barra">${[[1, '×1'], [10, '×10'], ['hito', 'Premio'], ['max', 'Máx.']].map(([k, n]) => `<button data-f="modo" data-m="${k}" class="${String(modo) === String(k) ? 'on' : ''}">${n}</button>`).join('')}</div>`;
    const ult = S.n.findLastIndex(n => n > 0);
    for (let i = 0; i <= Math.min(NN - 1, ult + 1); i++) h += `<div class="fila" data-i="${i}"><div class="foto" style="--c:${NEG[i].col}55">${img('neg:' + i)}<b></b></div><div><strong>${NEG[i].n}</strong><span></span><div class="hito"><div class="prog"><i></i></div><small></small></div></div><button class="compra" data-f="compra" data-i="${i}"><small></small><span style="color:inherit;font-size:inherit"></span></button></div>`;
    if (ult + 2 < NN) h += `<div class="fila oculto"><div class="foto">${img('neg:' + (ult + 2))}</div><div><strong>¿Qué será esto?</strong><span>Abre antes ${NEG[ult + 1].n.toLowerCase()}</span></div></div>`; return h;
  },
  mejoras() { const S = J.S, l = M.mejorasVisibles(S); return `<button class="gordo v" data-f="todasMejoras" style="margin:2px 0 8px;min-height:48px;font-size:18px">Comprar todas las que pueda</button>` + l.map(({ i }) => i < 0 ? `<div class="fila" data-u="-1"><div class="foto" style="--c:#ffe1a6">${img('cara:' + S.gorro)}<b>${S.upT}</b></div><div><strong>Guantes de Bolo</strong><span>Cada toque vale más</span></div><button class="compra" data-f="mejora" data-i="-1"><small>Mejorar</small><span style="color:inherit"></span></button></div>` : `<div class="fila" data-u="${i}"><div class="foto" style="--c:${NEG[i].col}55">${img('neg:' + i)}<b>${S.up[i]}</b></div><div><strong>${NEG[i].n}</strong><span>Gana <em>×3</em> para siempre en este mundo</span></div><button class="compra" data-f="mejora" data-i="${i}"><small>×3</small><span style="color:inherit"></span></button></div>`).join(''); },
  cartas() {
    const S = J.S, T = S.sobres.n + S.sobres.d, k = S.sobres.d ? 'd' : 'n'; let h = T ? `<div class="caja sobres"><div class="sobre ${k}">${img('cara:' + S.gorro)}<b>${k === 'd' ? 'Dorado' : 'Sobre'}</b></div><div style="flex:1"><h3>${T === 1 ? 'Tienes 1 sobre' : `Tienes ${T} sobres`}</h3><p class="nota" style="margin:5px 0 11px">${k === 'd' ? 'Trae al menos una carta Neón u Oro.' : 'Trae cartas que multiplican tus negocios.'}</p><button class="gordo" data-f="abre">Abrir</button></div></div>` : `<div class="caja"><h3>No te quedan sobres</h3><p class="nota">Consigue más con misiones, cometas, el regalo diario, el nivel ${M.nivelSobre(S)} y cada Big Bang.</p></div>`;
    h += `<h3 class="t">Álbum: ${M.distintas(S)} de 64</h3><p class="nota">Las cartas no se pierden nunca. Las repetidas suben su poder. Página completa: ese negocio gana ×3 y todo lo demás ×1,5.</p>`;
    const vis = Math.min(NN, Math.max(4, (S.maxNeg || 0) + 2)); for (let i = vis - 1; i >= 0; i--) h += `<div class="pag"><div><strong>${NEG[i].n}</strong><span>${M.multCartas(S, i) > 1 ? 'Total ×' + fmt(M.multCartas(S, i)) : ''}</span></div><div class="cuatro">${[0, 1, 2, 3].map(r => carta(i, r, S.cartas[i + '-' + r] || 0)).join('')}</div></div>`; return h + (vis < NN ? `<p class="nota centro" style="padding:14px">Faltan ${NN - vis} páginas por descubrir</p>` : '');
  },
  bang() {
    const S = J.S, d = M.polvoBang(S), t = TIPOS.find(t => t.id === S.tipo); let h = `<div class="caja osc"><div style="display:flex;gap:12px;align-items:center"><div class="foto" style="--c:#ffffff14;width:76px;height:76px">${img('mundo:' + S.tipo)}</div><div><h3>Mundo ${S.p + 1}: ${t.n}</h3><p class="nota">${t.t}</p></div></div>
    <p>${d ? '¡Tu mundo está a punto de estallar!' : 'Llena la barra y haz estallar tu mundo para empezar otro mucho mejor.'}</p><div class="prog"><i id="bp"></i></div><p class="nota" id="bt"></p>
    <div class="dos"><div><b>×3</b><span>más ingresos, para siempre</span></div><div><b id="bd">${d || '+' + Math.floor(10 * Math.pow(1 + S.p, 1.25))}</b><span>de polvo de estrellas</span></div></div><button class="gordo ${d ? '' : 'no'}" data-ven="bang">Hacer Big Bang<small>Te llevas también un sobre dorado</small></button></div>`;
    h += `<div class="caja sol" style="display:flex;justify-content:space-between;align-items:center"><h3>Polvo de estrellas</h3><b class="num" style="font-size:27px">${fmt(S.polvo)}</b></div><p class="nota" style="margin:0!important">Estas mejoras son para siempre, no se pierden con el Big Bang.</p>`;
    h += ARBOL.map(a => { const n = M.arb(S, a.id), c = M.costeArbol(S, a), max = n >= a.max; return `<div class="fila" style="grid-template-columns:minmax(0,1fr) auto"><div><strong>${a.n} <span style="display:inline">nivel ${n}</span></strong><span>${a.d}</span></div><button class="compra p ${max || c > S.polvo ? 'no' : ''}" data-f="arbol" data-id="${a.id}">${max ? 'Máximo' : `<small>Polvo</small>${fmt(c)}`}</button></div>`; }).join('');
    return h + (S.sellos.length ? `<h3 class="t">Pasaporte: ${S.sellos.length} de ${TIPOS.length} sellos</h3><p class="nota">Cada sello da +25 % a todo.</p><div class="gorros" style="margin-top:8px">${TIPOS.map(t => `<button data-f="nada" class="${S.sellos.includes(t.id) ? '' : 'no'}" aria-label="${t.n}">${img('mundo:' + t.id)}</button>`).join('')}</div>` : '');
  },
  amigos() {
    if (!red.token) return `<div class="caja sol"><h3>Juega con tus amigos</h3><p>Crea tu cuenta para guardar la partida, ver los planetas de tus amigos y picarte en el ranking.</p></div>${formu('alta')}`;
    const yo = { ...red.yo, vida: J.S.vida, gorro: J.S.gorro, p: J.S.p }, l = verTodos ? red.todos.map(x => x.id === yo.id ? yo : x) : [...red.amigos, yo]; l.sort((a, b) => b.vida - a.vida);
    return `<div class="barra"><button data-f="ranking" data-v="" class="${verTodos ? '' : 'on'}">Amigos</button><button data-f="ranking" data-v="1" class="${verTodos ? 'on' : ''}">Todo el mundo</button></div>${l.map((x, i) => `<button class="amigo ${x.id === yo.id ? 'yo' : ''}" data-f="amigo" data-id="${esc(x.id)}"><i>${i + 1}</i>${img('cara:' + gorroOk(x.gorro))}<div><strong>${esc(x.nombre)}</strong><span>Nivel ${M.nivelDe(x.vida)}, mundo ${(+x.p || 0) + 1}</span></div><b>${fmt(x.vida)}<small>${x.id === yo.id ? 'tú' : hace(x.t)}</small></b></button>`).join('')}
    ${!verTodos && !red.amigos.length ? '<p class="nota centro" style="padding:12px">Todavía no tienes amigos aquí. Mándales tu enlace.</p>' : ''}<div class="caja" style="margin-top:14px"><h3>Añadir amigos</h3><button class="gordo" data-f="invita">Enviar mi enlace</button><form class="junto" data-form="amigo"><input id="quien" maxlength="16" placeholder="Nombre o código" aria-label="Nombre o código de tu amigo" autocomplete="off" autocapitalize="off"><button class="compra">Añadir</button></form><p class="error" id="ea"></p><p class="nota">Tu código es <b>${esc(yo.codigo)}</b></p></div>`;
  },
};
const gorroOk = g => GORROS.some(x => x.id === g) ? g : 'chistera';
const hace = t => { const s = (Date.now() - t) / 1000; return s < 420 ? 'jugando' : s < 3600 ? `hace ${Math.floor(s / 60)} min` : s < 86400 ? `hace ${Math.floor(s / 3600)} h` : `hace ${Math.floor(s / 86400)} d`; };
const carta = (i, r, k, x = '') => `<div class="carta r${r} ${k ? '' : 'falta'} ${x}" style="--r:${RAREZA[r].col};--c:${NEG[i].col}66"><div>${img('neg:' + i)}</div><b>×${coma(k ? M.cartaX(r, k) : RAREZA[r].x)}</b>${k > 1 ? `<u>${k}</u>` : ''}</div>`;
const formu = (op, e = '') => `<form class="caja" data-form="${op}"><h3>${op === 'alta' ? 'Crear cuenta' : 'Entrar en mi cuenta'}</h3><label class="campo">Tu nombre en el juego<input id="fn" maxlength="16" autocomplete="username" autocapitalize="words" required></label><label class="campo">Clave (4 letras o números mínimo)<input id="fc" type="password" maxlength="60" autocomplete="${op === 'alta' ? 'new' : 'current'}-password" required></label><p class="error" id="ef">${e}</p><button class="gordo v">${op === 'alta' ? 'Crear cuenta' : 'Entrar'}</button><button type="button" class="gordo b" data-f="cambiaForm" data-op="${op === 'alta' ? 'entra' : 'alta'}">${op === 'alta' ? 'Ya tengo cuenta' : 'Crear una cuenta nueva'}</button>${op === 'alta' ? '<p class="nota">No hace falta correo. Apúntate la clave: no se puede recuperar. Los demás jugadores verán tu nombre y tu planeta.</p>' : ''}</form>`;

function ticNegocios() {
  const S = J.S, c = J.c; for (const f of $('cuerpo').querySelectorAll('.fila[data-i]')) { const i = +f.dataset.i, n = S.n[i], k = cuantos(i), co = M.costeN(S, i, k), h = M.siguienteHito(n), p = [0, ...M.HITOS].concat(n >= 100 ? [Math.floor(n / 50) * 50] : []).filter(x => x <= n).pop(), b = f.lastChild;
    pon(f.querySelector('.foto b'), n ? String(n) : ''); f.querySelector('.foto b').hidden = !n; pon(f.querySelector('span'), n ? `${fmt(c.r[i])}/s${c.cx[i] > 1 ? `, combo ×${coma(c.cx[i])}` : ''}` : NEG[i].d); clase(f.querySelector('.hito'), 'fin', !n); pon(f.querySelector('.hito small'), `×${M.xHito(h)} al ${h}`); f.querySelector('.prog i').style.transform = `scaleX(${n ? (n - p) / (h - p) : 0})`;
    pon(b.children[0], n ? `+${k}` : 'Abrir'); pon(b.children[1], fmt(co)); clase(b, 'no', co > S.m); }
}
function ticMejoras() { const S = J.S; for (const f of $('cuerpo').querySelectorAll('.fila[data-u]')) { const i = +f.dataset.u, c = i < 0 ? M.costeMejoraToque(S) : M.costeMejora(S, i); pon(f.lastChild.children[1], fmt(c)); clase(f.lastChild, 'no', c > S.m); } }
function ticBang() { const S = J.S, m = M.meta(S.p), d = M.polvoBang(S), p = $('bp'); if (!p) return; const base = Math.max(1, Math.log10(m) - 9), a = Math.max(0, Math.min(1, S.run >= m ? 1 : (Math.log10(1 + S.run) - base) / (Math.log10(m) - base))); p.style.transform = `scaleX(${a})`; pon($('bt'), d ? `Has ganado ${fmt(S.run)}. Si esperas más, te llevas más polvo.` : `${fmt(S.run)} ganados de ${fmt(m)}`); if (d) pon($('bd'), '+' + fmt(d)); if (!!d === $('cuerpo').querySelector('[data-ven=bang]').classList.contains('no')) panel(); }
export function refrescaAmigos() { if (tab === 'amigos' && !$('cuerpo').contains(document.activeElement)) panel(); }

/* ---------- acciones ---------- */
const F = {
  nada() {}, cierra, modo(b, d) { suena('clic'); modo = isNaN(d.m) ? d.m : +d.m; panel(); tic(); },
  compra(b, d) { const i = +d.i; let k = cuantos(i); if (modo === 'hito' || modo === 10) { const c = M.costeN(J.S, i, k); if (c > J.S.m) return suena('no'); } compra(i, k); },
  mejora(b, d) { const i = +d.i; if (i < 0 ? M.compraMejoraToque(J.S) : M.compraMejora(J.S, i)) { suena('hito'); vibra(10); recalcula(); if (i >= 0) { J.esc.brinca(i); const p = J.esc.punto(i); if (p) J.fx.texto(p[0], p[1] - 16, '×3', '#ffc52e', 34); } todo(); } else suena('no'); },
  todasMejoras() { let n = 0; for (; n < 300; n++) { const l = M.mejorasVisibles(J.S)[0]; if (!(l.i < 0 ? M.compraMejoraToque(J.S) : M.compraMejora(J.S, l.i))) break; } if (!n) return suena('no'); suena('hito'); recalcula(); aviso(n === 1 ? '1 mejora comprada' : n + ' mejoras compradas', 1); todo(); },
  arbol(b, d) { if (M.compraArbol(J.S, d.id)) { suena('hito'); vibra(10); recalcula(); todo(); } else suena('no'); },
  abre: () => abreSobre(), ranking(b, d) { suena('clic'); verTodos = !!d.v; panel(true); if (verTodos) sync({ todos: true }); },
  amigo(b, d) { const x = [...red.amigos, ...red.todos].find(x => x.id === d.id); if (d.id === red.yo?.id) return VEN.perfil(); if (x) fichaAmigo(x); },
  cambiaForm(b, d) { b.closest('form').outerHTML = formu(d.op); },
  async invita() { const url = location.origin + '/?amigo=' + red.yo.codigo, t = 'Juega conmigo a Mundillo. Haz girar tu planeta y a ver quién gana más.'; try { if (navigator.share) return await navigator.share({ title: 'Mundillo', text: t, url }); } catch (e) { if (e.name === 'AbortError') return; } try { await navigator.clipboard.writeText(t + ' ' + url); aviso('Enlace copiado. Pégalo en WhatsApp', 1); } catch { aviso(url); } },
  mision(b, d) { if (M.cobraMis(J.S, +d.j)) { suena('oro'); aviso(J.S.mis.l.every(x => x.ok) ? '¡Las tres misiones! Ganas 2 sobres' : '¡Ganas un sobre!', 1); VEN.misiones(); lento(); panel(); } },
  gorro(b, d) { const g = GORROS.find(g => g.id === d.g); if (M.nivel(J.S) < g.niv) { suena('no'); return aviso(`${g.n}: se abre en el nivel ${g.niv}`); } suena('compra'); J.S.gorro = g.id; $('perfil').querySelector('img').src = foto('cara:' + g.id); pintaMundo(); VEN.perfil(); panel(); },
  hueco(b, d) { const h = +d.h; if (sel == null) { sel = h; suena('clic'); } else if (sel === h) sel = null; else { const o = J.S.orden; [o[sel], o[h]] = [o[h], o[sel]]; sel = null; J.S.pref = [...o, ...(J.S.pref || []).filter(i => !o.includes(i))]; suena('compra'); recalcula(); pintaMundo(); lento(); } VEN.vecinos(true); },
  elige(b, d) { suena('clic'); eleg = d.t; for (const x of b.parentNode.children) clase(x, 'on', x === b); const g = $('ya'); g.disabled = false; }, explota() { if (!eleg) return; const t = eleg; cierra(); altura(1); bigBang(t); },
  ajuste(b, d) { J.aj[d.k] = !J.aj[d.k]; clase(b, 'on', J.aj[d.k]); b.setAttribute('aria-checked', J.aj[d.k]); if (d.k === 'son') sonido.pon(J.aj.son); caja.pon('mundillo-ajustes', J.aj); suena('clic'); vibra(15); },
  salir() { sync(); setTimeout(() => { sal(); cierra(); panel(true); aviso('Has salido de tu cuenta. La partida sigue en este móvil.'); }, 300); },
  borrar(b) { if (!b._ok) { b._ok = 1; b.innerHTML = 'Pulsa otra vez para borrarlo todo<small>No se puede recuperar</small>'; return; } borraPartida(); cierra(); aviso('Empiezas de cero. ¡Suerte!'); },
  visita(b, d) { const x = [...red.amigos, ...red.todos].find(x => x.id === d.id); if (x) visita(x); }, volver() { J.visita = null; $('visita')?.remove(); document.body.classList.remove('visitando'); pintaMundo(); encuadra(); suena('clic'); },
  async quita(b, d) { if (!b._ok) { b._ok = 1; b.textContent = 'Pulsa otra vez para quitarlo'; return; } try { await pide('quita', { id: d.id }); cierra(); panel(); } catch (e) { aviso(e.message); } },
  async anade(b, d) { b.disabled = true; try { const r = await pide('amigo', { quien: d.c }); cierra(); aviso(`${r.nuevo} y tú ya sois amigos`, 1); suena('hito'); panel(); } catch (e) { aviso(e.message); b.disabled = false; } },
  nube() { const p = pend; pend = null; cargaPartida(p); cierra(); aviso('Partida de tu cuenta cargada', 1); sync({ forzar: true }); }, movil() { pend = null; cierra(); sync({ forzar: true }); aviso('Tu cuenta guarda ahora esta partida', 1); },
};
let pend = null;
document.addEventListener('submit', async e => {
  e.preventDefault(); const f = e.target, op = f.dataset.form, b = f.querySelector('button'); b.disabled = true; document.activeElement?.blur();
  try {
    if (op === 'amigo') { const q = $('quien').value.trim(); if (q) { const r = await pide('amigo', { quien: q }); suena('hito'); aviso(`${r.nuevo} y tú ya sois amigos`, 1); panel(true); } }
    else { guardaLocal(); const r = await pide(op, { nombre: $('fn').value, clave: $('fc').value, ...(op === 'alta' && { partida: J.S, invita: caja.lee('mundillo-invita') || '' }) }); const inv = caja.lee('mundillo-invita'); if (op === 'entra' && inv) await pide('amigo', { quien: inv }).catch(() => {}); caja.pon('mundillo-invita', null); suena('oro'); aviso(op === 'alta' ? '¡Cuenta creada! Tu partida ya se guarda sola' : `¡Hola otra vez, ${red.yo.nombre}!`, 1);
      if (r.partida) { if (J.S.vida > 1e4 && Math.abs(Math.log10(1 + J.S.vida) - Math.log10(1 + r.partida.vida)) > .3) { pend = r.partida; elegirPartida(r.partida); } else cargaPartida(r.partida.vida >= J.S.vida ? r.partida : J.S); } panel(true); }
  } catch (x) { const p = f.querySelector('.error') || $('ea'); if (p) p.textContent = x.message; suena('no'); } finally { b.disabled = false; }
});

/* ---------- ventanas ---------- */
const equis = `<button class="x" data-f="cierra" aria-label="Cerrar">${ICO.x}</button>`;
function ven(h, c = '', alCerrar) { const k = $('capa'), v = k.querySelector('.ven'), y = v?.scrollTop, igual = v?.dataset.c === c && c; capaCierra = alCerrar || null; k.innerHTML = `<div class="ven ${c}" data-c="${c}" role="dialog" aria-modal="true" ${igual ? 'style="animation:none"' : ''}>${h}</div>`; k.classList.add('on'); if (igual) k.firstChild.scrollTop = y; }
export function cierra() { if (J.fija) return; const k = $('capa'); k.classList.remove('on'); k.innerHTML = ''; sel = null; eleg = null; const f = capaCierra; capaCierra = null; f?.(); }
let sel = null, eleg = null;
const VEN = {
  misiones() {
    const S = J.S; ven(`${equis}<h2>Misiones de hoy</h2><p class="nota">Racha: ${S.racha.n} ${S.racha.n === 1 ? 'día' : 'días'}. Cada 7 días seguidos cae un sobre dorado.</p>${(S.mis?.l || []).map((m, j) => { const p = M.progresoMis(S, m), ok = p >= m.v; return `<div class="fila" style="grid-template-columns:minmax(0,1fr) auto;margin:0"><div><strong>${MISIONES[m.i].n(m.v)}</strong><span>${p} de ${m.v}</span><div class="prog"><i style="transform:scaleX(${p / m.v})"></i></div></div><button class="compra ${ok && !m.ok ? '' : 'no'}" data-f="mision" data-j="${j}">${m.ok ? 'Hecha' : '<small>Premio</small>Sobre'}</button></div>`; }).join('')}<p class="nota">Si haces las tres, te llevas un sobre extra.</p>
    <h2 style="margin-top:22px">Logros: ${S.logros.length} de ${LOGROS.length}</h2><p class="nota">Cada logro da +5 % a todo, para siempre.</p><div>${LOGROS.map(l => { const on = S.logros.includes(l.id); return `<div class="logro ${on ? 'on' : ''}"><i>${ICO.trofeo}</i><div><strong>${l.n}</strong><span>${l.f(l.v.toLocaleString('es'))}${on ? '' : ` (llevas ${Math.min(l.v, M.valorLogro(S, l.k)).toLocaleString('es')})`}</span></div></div>`; }).join('')}</div>`, 'mis');
  },
  vecinos(sigue) {
    if (sigue !== true) sel = null; const S = J.S, act = M.combosActivos(S), P = h => { const a = h / NN * Math.PI * 2 - Math.PI / 2; return [50 + Math.cos(a) * 42, 50 + Math.sin(a) * 42]; };
    const lin = act.map(c => { const [a, b] = [P(S.orden.indexOf(c.a)), P(S.orden.indexOf(c.b))]; return `<path d="M${a} L${b}" stroke="#2fae4e" stroke-width="5"/>`; }).join('');
    ven(`${equis}<h2>Tu planeta</h2><p class="nota">Hay negocios que juntos ganan más. Toca dos para cambiarlos de sitio.</p><div class="anillo"><svg viewBox="0 0 100 100">${lin}</svg>${Array.from({ length: NN }, (_, h) => { const i = S.orden[h], [x, y] = P(h); return i == null ? `<button class="vac" data-f="nada" tabindex="-1" aria-label="Hueco libre" style="left:${x}%;top:${y}%"></button>` : `<button data-f="hueco" data-h="${h}" class="${sel === h ? 'sel' : ''}" aria-label="${NEG[i].n}" style="left:${x}%;top:${y}%;--c:${NEG[i].col}55">${img('neg:' + i)}</button>`; }).join('')}<p>${sel == null ? (act.length ? `${act.length} ${act.length === 1 ? 'combo activo' : 'combos activos'}` : 'Sin combos todavía') : NEG[S.orden[sel]].n + '<br>¿Con cuál lo cambias?'}</p></div>
    <h3 class="t">Combos descubiertos: ${S.combos.length} de ${COMBOS.length}</h3><div>${COMBOS.filter(c => Math.max(c.a, c.b) <= (S.maxNeg || 0)).sort((a, b) => S.combos.includes(b.id) - S.combos.includes(a.id)).map(c => { const v = S.combos.includes(c.id), on = act.includes(c); return `<div class="combo ${on ? 'on' : ''}"><div>${v ? [c.a, c.b].map(i => `<i class="foto" style="--c:${NEG[i].col}55">${img('neg:' + i)}</i>`).join('') : ''}</div><div style="display:block"><strong>${v ? c.n : 'Pista'}</strong><span>${v ? (on ? 'Funcionando' : 'Ponlos juntos') : c.h}</span></div><b>${v ? '×' + coma(M.comboX(S, c)) : '?'}</b></div>`; }).join('') || '<p class="nota">Abre más negocios para ver pistas.</p>'}</div>`, 'vec');
  },
  bang() {
    const S = J.S, d = M.polvoBang(S); if (!d) { suena('no'); return aviso(`Te falta llegar a ${fmt(M.meta(S.p))} en este mundo`); }
    if (S.opc?.p !== S.p) S.opc = { p: S.p, l: M.mundosAElegir(S) }; eleg = null;
    ven(`${equis}<h2>¿Cómo será tu mundo ${S.p + 2}?</h2><p>Pierdes el dinero, los negocios y las mejoras de este mundo. Conservas cartas, polvo, nivel y combos.</p><div class="tres">${S.opc.l.map(id => { const t = TIPOS.find(t => t.id === id); return `<button data-f="elige" data-t="${id}">${img('mundo:' + id)}<b>${t.n}</b>${t.t}${S.sellos.includes(id) ? '' : '<br><b style="font-size:13px;color:var(--si2);margin-top:4px">Sello nuevo</b>'}</button>`; }).join('')}</div><button class="gordo" id="ya" data-f="explota" disabled>¡Big Bang!<small>+${fmt(d)} de polvo, ingresos ×3 y un sobre dorado</small></button>`);
  },
  perfil() {
    const S = J.S, n = M.nivel(S), a = Math.log10(1 + S.vida) * 3 - n; ven(`${equis}<div style="display:flex;gap:14px;align-items:center"><img src="${foto('cara:' + S.gorro)}" alt="" width="92" height="92" style="border-radius:26px;background:#ffe1a6"><div style="flex:1"><h2 style="padding:0">${esc(red.yo?.nombre || 'Tu perfil')}</h2><p style="font-weight:600">${M.titulo(n)}</p></div></div><div><div style="display:flex;justify-content:space-between;font-weight:600"><span>Nivel ${n}</span><span class="nota">Siguiente: ${fmt(M.vidaPara(n + 1))}</span></div><div class="prog" style="height:13px"><i style="transform:scaleX(${a})"></i></div><p class="nota" style="margin-top:4px">El nivel sube con todo el dinero que has ganado: ${fmt(S.vida)}</p></div>${datos({ mundo: S.p + 1, cartas: M.distintas(S), logros: S.logros.length, combos: S.combos.length, racha: S.racha.max, toques: S.st.toques })}<h3 class="t">Sombrero de Bolo</h3><div class="gorros">${GORROS.map(g => `<button data-f="gorro" data-g="${g.id}" class="${n < g.niv ? 'no' : ''} ${S.gorro === g.id ? 'on' : ''}" aria-label="${g.n}">${img('cara:' + g.id)}${n < g.niv ? `<small>Nivel ${g.niv}</small>` : ''}</button>`).join('')}</div>${red.token ? '<button class="gordo" data-f="invita">Invitar a un amigo</button>' : ''}`, 'per');
  },
  ajustes() { const s = (k, n) => `<button class="sw ${J.aj[k] ? 'on' : ''}" role="switch" aria-checked="${J.aj[k]}" data-f="ajuste" data-k="${k}">${n}<i></i></button>`; ven(`${equis}<h2>Ajustes</h2><div>${s('son', 'Sonido')}${s('vib', 'Vibración (solo Android)')}</div><div class="caja"><h3>Ponlo como una app</h3><p class="nota">iPhone: abre esta web en Safari, pulsa Compartir y «Añadir a pantalla de inicio». Android: menú de Chrome y «Instalar aplicación».</p></div>${red.token ? '<button class="gordo b" data-f="salir">Salir de mi cuenta</button>' : ''}<button class="gordo b" data-f="borrar" style="color:#c0271c">Borrar partida y empezar de cero</button>`); },
};
const datos = o => `<div class="datos">${Object.entries({ mundo: 'Mundo', cartas: 'Cartas', logros: 'Logros', combos: 'Combos', racha: 'Mejor racha', toques: 'Toques' }).filter(([k]) => o[k] != null).map(([k, n]) => `<div><b>${(+o[k] || 0).toLocaleString('es')}</b>${n}</div>`).join('')}</div>`;
export function volviste(f, luego) { suena('oro'); ven(`<img src="${foto('ham:' + J.S.gorro)}" width="130" alt=""><h2>¡Has vuelto!</h2><p>Bolo ha seguido corriendo ${reloj(f.s)} sin ti.</p><p class="enorme">+${fmt(f.x)}</p>${f.llena ? `<p class="nota">La hucha se llenó a las ${M.horasHucha(J.S)} horas. Puedes ampliarla con polvo de estrellas.</p>` : ''}<button class="gordo v" data-f="cierra">¡A por más!</button>`, 'c', luego); }
export function regalo(d) { suena('hito'); ven(`<div class="sobre ${d.dorado ? 'd' : ''}" style="margin-inline:auto">${img('cara:' + J.S.gorro)}<b>${d.dorado ? 'Dorado' : 'Sobre'}</b></div><h2>${d.n === 1 ? 'Regalo de hoy' : `¡${d.n} días seguidos!`}</h2><p>Un sobre ${d.dorado ? 'dorado ' : ''}de cartas y tres misiones nuevas. Vuelve mañana para no perder la racha.</p><button class="gordo v" data-f="cierra">Recoger</button>`, 'c'); lento(); }
export function nuevoMundo(r) { tab = 'negocios'; panel(true); lento(); const t = TIPOS.find(t => t.id === J.S.tipo); setTimeout(() => ven(`<img src="${foto('mundo:' + t.id)}" width="170" alt=""><h2>Mundo ${J.S.p + 1}: ${t.n}</h2><p>${t.t}</p><div class="datos"><div><b>×${fmt(Math.pow(3, J.S.p))}</b>ingresos</div><div><b>+${fmt(r.polvo)}</b>polvo</div><div><b>+1</b>sobre dorado</div></div>${r.sello ? '<p style="font-weight:600">Sello nuevo en tu pasaporte: +25 % a todo</p>' : ''}<button class="gordo v" data-f="cierra">¡A girar!</button>`, 'c'), 1500); }
function elegirPartida(p) { ven(`<h2>¿Con qué partida sigues?</h2><p>En este móvil hay una partida distinta a la de tu cuenta. La otra se perderá.</p><button class="gordo v" data-f="nube">La de mi cuenta<small>Nivel ${M.nivelDe(p.vida)}</small></button><button class="gordo b" data-f="movil">La de este móvil (nivel ${M.nivel(J.S)})</button>`, 'c'); }
function fichaAmigo(x) { const am = red.amigos.some(a => a.id === x.id), n = M.nivelDe(x.vida); ven(`${equis}<div style="display:flex;gap:14px;align-items:center"><img src="${foto('cara:' + gorroOk(x.gorro))}" alt="" width="92" height="92" style="border-radius:26px;background:#ffe1a6"><div><h2 style="padding:0 40px 0 0">${esc(x.nombre)}</h2><p style="font-weight:600">${M.titulo(n)}</p><p class="nota">Nivel ${n}, ${hace(x.t)}</p></div></div><p>Ha ganado <b>${fmt(x.vida)}</b> en total.</p>${datos({ mundo: (+x.p || 0) + 1, cartas: x.cartas, logros: x.logros, combos: x.combos, racha: x.racha })}<button class="gordo v" data-f="visita" data-id="${esc(x.id)}">Visitar su planeta${am ? '<small>+5 % de ingresos durante 24 horas</small>' : ''}</button>${am ? `<button class="gordo b" data-f="quita" data-id="${esc(x.id)}">Quitar de mis amigos</button>` : `<button class="gordo" data-f="anade" data-c="${esc(x.codigo)}">Añadir a mis amigos</button>`}`); }
function visita(x) {
  cierra(); J.visita = x; document.body.classList.add('visitando'); const t = TIPOS.find(t => t.id === x.tipo) || TIPOS[0]; J.esc.pon(x.orden.filter(i => i < NN && x.n[i]), x.n, t.id, gorroOk(x.gorro)); J.esc.ponLunas(x.mundos.filter(m => TIPOS.some(t => t.id === m))); document.documentElement.style.setProperty('--aire', t.aire); encuadra(); suena('nuevo');
  const ya = Date.now(), am = red.amigos.some(a => a.id === x.id), T = J.S.turismo; for (const k in T) if (T[k] < ya) delete T[k]; const nuevo = am && !T[x.id]; if (nuevo) T[x.id] = ya + 864e5;
  const d = document.createElement('div'); d.id = 'visita'; d.innerHTML = `<h3>El planeta de ${esc(x.nombre)}</h3><p class="nota">Mundo ${(+x.p || 0) + 1} (${t.n}), ${x.orden.length} ${x.orden.length === 1 ? 'negocio' : 'negocios'}</p>${am ? `<p style="font-weight:600">${nuevo ? '¡Turismo! Todo gana +5 % durante 24 horas' : 'Ya tienes el premio de visitarle hoy'}</p>` : ''}<button class="gordo" data-f="volver">Volver a mi planeta</button>`; document.body.append(d);
}
function abreSobre() {
  const S = J.S, dor = S.sobres.d > 0, l = M.abreSobre(S, dor); if (!l) return; guardaLocal(); recalcula(); suena('clic'); J.fija = true; const k = $('capa'); k.classList.add('on'); k.innerHTML = `<div class="abre"><button class="sobre ${dor ? 'd' : ''}" id="sb" aria-label="Rasgar sobre">${img('cara:' + S.gorro)}<b>Toca</b></button></div>`;
  $('sb').onclick = () => { suena('hab'); vibra(25); const a = k.firstChild; a.innerHTML = `<div class="reparto">${l.map((c, j) => `<div><button class="gira g${c.r}" data-j="${j}" aria-label="Girar carta"><div>${carta(c.i, c.r, c.k)}<div class="carta dorso"><b style="color:#fff;font-size:44px">M</b></div></div></button><p style="visibility:hidden;font-size:13px;margin-top:4px"><b>${RAREZA[c.r].n}</b><br>${c.nueva ? '¡Nueva!' : 'Sube de poder'}</p></div>`).join('')}</div><button class="gordo v" id="sg" style="max-width:300px;visibility:hidden">Seguir</button>`;
    const g = [...a.querySelectorAll('.gira')], abre = b => { if (b.classList.contains('ya')) return; b.classList.add('ya'); const c = l[+b.dataset.j]; suena(c.r === 3 ? 'oro' : c.r === 2 ? 'hito' : 'carta'); vibra(c.r > 1 ? [20, 30, 40] : 12); b.parentNode.lastChild.style.visibility = ''; if (g.every(x => x.classList.contains('ya'))) $('sg').style.visibility = ''; };
    g.forEach((b, j) => { b.onclick = () => abre(b); setTimeout(() => abre(b), 700 + j * 480); });
    $('sg').onclick = () => { J.fija = false; panel(); lento(); if (S.sobres.n + S.sobres.d) abreSobre(); else cierra(); }; };
}
