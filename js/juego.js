// Arranque, bucle, toques, eventos del cielo y guardado.
import * as M from './motor.js';
import { NEG, HAB, COMBOS } from './datos.js';
import { crearEscena, tipoDe } from './escena.js';
import { crearFx } from './fx.js';
import { suena, sonido, despierta } from './sonido.js';
import { red, pide, caja, disp } from './red.js';
import { COMETA, OVNI } from './iconos.js';
import * as UI from './ui.js';

const $ = id => document.getElementById(id), raiz = document.documentElement;
export const J = { S: null, c: null, giro: 0, fiebre: 0, esc: null, fx: null, visita: null, cola: 0, hoja: 1, aj: { son: true, vib: true, ...(caja.lee('mundillo-ajustes') || {}) } };
export const { fmt } = M;

/* ---------- guardar ---------- */
let ultimoSync = 0, sincro = false;
export function guardaLocal() { if (!J.S) return; J.S.t = Date.now(); caja.pon('mundillo-partida', J.S); }
export async function sync({ forzar = false, todos = false } = {}) {
  if (!red.token || sincro) return; sincro = true; ultimoSync = Date.now();
  try { const r = await pide('sync', { partida: J.S, forzar, todos }); if (r.adelanta) { cargaPartida(r.adelanta); UI.aviso('Tu partida de otro móvil iba más adelantada. Ya está aquí.'); } UI.refrescaAmigos(); }
  catch (e) { if (e.estado === 401) { UI.aviso('Vuelve a entrar en tu cuenta para guardar'); red.token = null; caja.pon('mundillo-token', null); } } finally { sincro = false; }
}
export function cargaPartida(p) { J.S = M.repara(p); J.giro = 0; J.fiebre = 0; recalcula(); pintaMundo(); guardaLocal(); UI.todo(); }
export function borraPartida() { J.S = M.nuevoEstado(); cargaPartida(J.S); M.dia(J.S); if (red.token) sync({ forzar: true }); }

/* ---------- cálculo ---------- */
export function recalcula() {
  J.c = M.calcula(J.S); const nuevos = J.c.act.filter(c => !J.S.combos.includes(c.id));
  for (const c of nuevos) { J.S.combos.push(c.id); UI.aviso(`¡Combo! ${c.n}: los dos ganan ×${(+M.comboX(J.S, c).toFixed(1)).toLocaleString('es')}`, 1); suena('hito'); }
}
export function pintaMundo(brinca) { const S = J.S; if (J.visita) return; J.esc.pon(S.orden, S.n, S.tipo, S.gorro, brinca); J.esc.ponLunas(S.mundos); raiz.style.setProperty('--aire', tipoDe(S.tipo).aire); }
export const factorGiro = () => { const max = M.giroMax(J.S); return J.fiebre > 0 ? max * J.c.fiebreX : 1 + (max - 1) * J.giro; };

/* ---------- comprar ---------- */
export function compra(i, k) {
  const S = J.S, antes = S.n[i]; if (!M.compra(S, i, k)) { suena('no'); return false; }
  recalcula(); pintaMundo(true); J.esc.brinca(i); vibra(8);
  if (!antes) { J.esc.mira(i); suena('nuevo'); UI.aviso(`¡Abres ${NEG[i].n}!`, 1); setTimeout(() => { const p = J.esc.punto(i); if (p) J.fx.chispas(p[0], p[1], 34); }, 650); }
  else { let h = M.siguienteHito(antes), t = 0; while (h <= S.n[i]) { t = h; h = M.siguienteHito(h); } if (t) { suena('hito'); const p = J.esc.punto(i); if (p) { J.fx.chispas(p[0], p[1], 22); J.fx.texto(p[0], p[1] - 20, '×' + M.xHito(t), '#ffc52e', 32); } } else suena('compra'); }
  if (S.guia === 1) S.guia = 2; UI.todo(); return true;
}
export function vibra(ms) { if (J.aj.vib) try { navigator.vibrate?.(ms); } catch {} }

/* ---------- tocar el planeta ---------- */
const IMPULSO = .062; let ultTexto = 0;
function toca(e) {
  if (J.visita || !J.S || !J.listo) return; e.preventDefault(); despierta(); const S = J.S;
  const x = e.clientX, y = e.clientY; S.st.toques++; const v = J.c.toque * (J.fiebre > 0 ? J.c.fiebreX : 1); M.gana(S, v);
  if (J.fiebre <= 0) { J.giro = Math.min(1, J.giro + IMPULSO); if (J.giro >= 1) { J.fiebre = 8; S.st.fiebres++; suena('fiebre'); vibra([20, 40, 20]); J.esc.sacude(.05); document.body.classList.add('fiebre'); UI.aviso(`¡Fiebre! Todo gana ×${J.c.fiebreX}`, 1); if (S.guia === 2) S.guia = 3; } }
  const lluvia = (S.hab.billetes?.hasta || 0) > Date.now(); J.fx.billetes(x, y, lluvia ? 7 : J.fiebre > 0 ? 3 : 1 + (Math.random() < .5), lluvia ? 1.4 : 1);
  const n = performance.now(); if (n - ultTexto > 75) { ultTexto = n; J.fx.texto(x, y - 24, '+' + fmt(v), '#fff', 21); }
  suena('toque', J.giro); vibra(5); if (S.guia === 0 && S.m >= 10) { S.guia = 1; UI.guia(); }
}

/* ---------- habilidades ---------- */
export function usaHab(id) {
  const S = J.S; if (!M.usaHab(S, id)) { suena('no'); const h = HAB.find(h => h.id === id); UI.aviso(M.nivel(S) < h.niv ? `${h.n}: se abre en el nivel ${h.niv}` : `${h.n}: faltan ${M.reloj((S.hab[id].lista - Date.now()) / 1000)}`); return; }
  suena('hab'); vibra(20); recalcula(); const [x, y] = centro();
  if (id === 'siesta') { const v = J.c.base * 1800; M.gana(S, v); J.fx.billetes(x, y, 40, 1.8); J.fx.texto(x, y - 60, '+' + fmt(v), '#ffc52e', 36); suena('oro'); }
  if (id === 'cometas') J.cola = 6; if (id === 'viento') J.giro = Math.max(J.giro, .95); J.fx.chispas(x, y, 20); UI.todo();
}
const centro = () => [J.esc.vista.x, J.esc.vista.y - J.esc.vista.r * .8];

/* ---------- cometas e inspector ---------- */
let proxCometa = 25, proxInsp = 210; const vuelos = [];
function lanza(tipo) {
  const W = anchoMundo(), b = document.createElement('button'), izq = Math.random() < .5, alto = innerHeight; b.innerHTML = tipo === 'c' ? COMETA : OVNI; b.setAttribute('aria-label', tipo === 'c' ? 'Atrapar cometa' : 'Echar al inspector');
  const o = { b, tipo, t: 0, d: tipo === 'c' ? 6.5 : 14, izq, y0: alto * (.17 + Math.random() * .08), y1: alto * (.26 + Math.random() * .16), W, vida: 8, x: 0, y: 0 }; $('vuelos').append(b); vuelos.push(o);
  b.addEventListener('pointerdown', e => { e.preventDefault(); e.stopPropagation(); if (o.fuera) return; if (tipo === 'i' && --o.vida > 0) { suena('toque', .9); vibra(12); J.fx.texto(o.x + 37, o.y, o.vida + '', '#ffc52e', 28); o.golpe = .18; return; } o.fuera = true; b.remove(); tipo === 'c' ? cazado(o) : echado(o); });
  if (tipo === 'i') UI.aviso('¡Un inspector de Hacienda! Tócalo 8 veces para echarlo');
}
function cazado(o) {
  const x = Math.min(anchoMundo() - 70, Math.max(70, o.x + 37)), y = o.y + 37, r = M.premioCometa(J.S); suena('cometa'); vibra(18); J.fx.chispas(x, y, 26);
  if (r.t === 'dinero') { J.fx.texto(x, y - 14, '+' + fmt(r.x), '#ffc52e', 29); J.fx.billetes(x, y, 9); } else if (r.t === 'buff') { UI.aviso('¡Estrella fugaz! Todo gana ×7 durante 30 s', 1); recalcula(); } else if (r.t === 'polvo') UI.aviso(`+${r.x} de polvo de estrellas`, 1); else UI.aviso('¡Un sobre de cartas!', 1); UI.todo();
}
function echado(o) { const v = Math.max(100, J.c.base * 420); M.gana(J.S, v); J.S.st.inspector++; suena('hito'); J.fx.chispas(o.x + 37, o.y + 37, 40); J.fx.billetes(o.x + 37, o.y + 37, 18, 1.4); J.fx.texto(anchoMundo() / 2, o.y - 10, '+' + fmt(v), '#ffc52e', 32); UI.aviso('El inspector sale corriendo y se deja el maletín', 1); }
function mueveVuelos(dt) {
  for (let i = vuelos.length - 1; i >= 0; i--) { const o = vuelos[i]; if (o.fuera) { vuelos.splice(i, 1); continue; } o.t += dt / o.d; if (o.t >= 1) { o.b.remove(); vuelos.splice(i, 1); continue; }
    const u = o.izq ? o.t : 1 - o.t; o.x = -80 + (o.W + 90) * u; o.y = o.tipo === 'c' ? o.y0 + (o.y1 - o.y0) * o.t + Math.sin(o.t * 7) * 12 : o.y0 + 50 + Math.sin(o.t * 16) * 22; o.golpe = Math.max(0, (o.golpe || 0) - dt);
    o.b.style.transform = `translate(${o.x}px,${o.y}px) ${o.tipo === 'c' ? (o.izq ? 'scaleX(1)' : 'scaleX(-1)') : `rotate(${Math.sin(o.t * 20) * 7}deg)`} scale(${1 + (o.golpe || 0)})`; }
}

/* ---------- Big Bang ---------- */
export function bigBang(tipo) {
  const S = J.S; if (!M.polvoBang(S) || J.bang) return; J.bang = true; suena('bang'); vibra([30, 60, 30, 60, 200]);
  const f = document.createElement('div'); f.id = 'flash'; document.body.append(f); f.animate([{ opacity: 0, offset: 0 }, { opacity: 0, offset: .42 }, { opacity: 1, offset: .54 }, { opacity: 1, offset: .6 }, { opacity: 0, offset: 1 }], { duration: 2700, fill: 'forwards' }).onfinish = () => f.remove();
  J.esc.estalla(() => { const r = M.bigBang(S, tipo); J.giro = 0; J.fiebre = 0; document.body.classList.remove('fiebre'); recalcula(); pintaMundo(); const [x, y] = centro(); J.fx.chispas(x, y + 90, 130); J.bang = false; guardaLocal(); UI.nuevoMundo(r); sync(); });
}

/* ---------- colocación ---------- */
export const anchoMundo = () => innerWidth >= 900 ? innerWidth - 430 : innerWidth;
export function encuadra() {
  const W = anchoMundo(), H = innerHeight, pc = innerWidth >= 900, st = parseFloat(getComputedStyle(raiz).getPropertyValue('padding-top')) || 0, sup = (pc ? 158 : 112) + (J.muesca || 0) + st;
  if (J.visita || J.portada) { const r = Math.min(innerWidth * .32, H * .2); return J.esc.encuadra(innerWidth / 2, J.portada ? H * .57 : H * .45, r); }
  const libre = pc ? H - 20 : H - (J.hoja === 0 ? 0 : J.hoja === 1 ? H * .46 : H * .74) - 94;
  if (J.hoja === 0 || pc) { const r = Math.min(W * .33, (libre - sup) / 3.1); return J.esc.encuadra(W / 2, sup + (libre - sup) / 2 + 8, r); }
  const r = Math.min(W * .4, Math.max(105, (libre - sup) * .62)); J.esc.encuadra(W / 2, sup + r * 1.5, r);
}
function medida() { J.esc.medida(innerWidth, innerHeight); J.fx.medida(innerWidth, innerHeight); encuadra(); }

/* ---------- bucle ---------- */
let ant = 0, seg = 0, pinta = 0; 
function cuadro(n) {
  requestAnimationFrame(cuadro); const dt = Math.min(.1, (n - ant) / 1000 || 0), real = Math.min(5, (n - ant) / 1000 || 0); ant = n; const S = J.S, ya = Date.now();
  if (J.listo && !J.visita && !J.bang) {
    M.gana(S, J.c.activo * factorGiro() * real);
    const viento = (S.hab.viento?.hasta || 0) > ya;
    if (J.fiebre > 0) { J.fiebre -= real; if (J.fiebre <= 0) { J.fiebre = 0; J.giro = viento ? .95 : .35; document.body.classList.remove('fiebre'); } }
    else if (viento) J.giro = Math.max(J.giro, .95); else J.giro = Math.max(M.giroMin(S), J.giro - real * .13 / (1 + .3 * M.arb(S, 'inercia')));
    if (S.vida > 300 && (proxCometa -= real) < 0) { proxCometa = M.cadaCometa(S) * (.7 + Math.random() * .6); lanza('c'); }
    if (J.cola > 0 && (J.pausaCola = (J.pausaCola || 0) - real) < 0) { J.cola--; J.pausaCola = .8; lanza('c'); }
    if (S.vida > 1e6 && (proxInsp -= real) < 0) { proxInsp = 360 + Math.random() * 300; lanza('i'); } mueveVuelos(dt);
  }
  J.esc.paso(dt, J.visita || J.portada ? .06 : J.fiebre > 0 ? 1.25 : J.giro); J.fx.paso(dt);
  if (!J.listo) return;
  if ((pinta += dt) > .08) { pinta = 0; UI.tic(); }
  if ((seg += real) > 1) { seg = 0; recalcula(); const k = M.cobraNivel(S); if (k) { UI.aviso(`¡Nivel ${M.nivel(S)}! Ganas ${k > 1 ? k + ' sobres' : 'un sobre'} de cartas`, 1); suena('hito'); } for (const l of M.revisaLogros(S)) UI.aviso(`Logro: ${l.n}. Todo gana +5 %`, 1); const d = M.dia(S); if (d) UI.regalo(d); UI.lento(); J.n = (J.n || 0) + 1; if (J.n % 5 === 0) guardaLocal(); if (ya - ultimoSync > 24e4 && document.visibilityState === 'visible') sync(); }
}

/* ---------- arranque ---------- */
function empieza() {
  despierta(); suena('nuevo'); $('intro').classList.add('fin'); document.body.classList.remove('con-intro'); setTimeout(() => $('intro').remove(), 500); J.portada = false; J.listo = true; encuadra();
  const S = J.S, f = M.fuera(S), d = M.dia(S); recalcula(); UI.todo(); if (f) UI.volviste(f, () => d && UI.regalo(d)); else if (d && S.vida > 0) UI.regalo(d);
  const inv = new URLSearchParams(location.search).get('amigo'); if (inv) { if (red.token) pide('amigo', { quien: inv }).then(r => { UI.aviso(`${r.nuevo} y tú ya sois amigos`, 1); UI.refrescaAmigos(); }).catch(() => {}); else { caja.pon('mundillo-invita', inv.slice(0, 12)); } history.replaceState(0, '', '/'); }
  sync();
}
function arranca() {
  document.body.classList.add('con-intro'); sonido.pon(J.aj.son); J.S = M.repara(caja.lee('mundillo-partida')); J.muesca = Math.max(0, Math.round($('hud').getBoundingClientRect().top) - 8);
  try { J.esc = crearEscena($('mundo')); } catch { $('jugar').textContent = 'Este navegador no puede mostrar gráficos 3D'; return; }
  J.fx = crearFx($('fx')); J.portada = true; J.c = M.calcula(J.S); medida(); pintaMundo();
  if (!J.S.orden.length) { J.esc.pon([0, 3, 1, 4, 10, 2, 9, 11, 8, 12, 6, 13, 5, 14, 7, 15], NEG.map(() => 40), 'prado', J.S.gorro); }
  J.esc.alMediodia = i => { if (!J.listo || J.visita || J.bang) return; const p = J.esc.punto(i); if (!p || !J.S.n[i]) return; const v = J.c.r[i] * J.c.sol * J.c.buf * factorGiro() * 3; J.fx.monedas(p[0], p[1], 3); if (J.giro < .8 && J.fiebre <= 0) J.fx.texto(p[0], p[1] - 14, '+' + fmt(v), '#ffe27a', 17); };
  UI.monta(J); addEventListener('resize', medida); $('toque').addEventListener('pointerdown', toca);
  addEventListener('keydown', e => { if (e.code === 'Space' && !/INPUT|BUTTON/.test(document.activeElement?.tagName)) { e.preventDefault(); if (!e.repeat) toca({ preventDefault() {}, clientX: J.esc.vista.x, clientY: J.esc.vista.y }); } });
  for (const k of ['gesturestart', 'dblclick', 'contextmenu']) document.addEventListener(k, e => e.preventDefault());
  addEventListener('pagehide', () => J.listo && guardaLocal());
  document.addEventListener('visibilitychange', () => { if (!J.listo) return; if (document.visibilityState === 'hidden') { guardaLocal(); if (Date.now() - ultimoSync > 3e4) sync(); } else { const f = M.fuera(J.S); if (f && f.s > 120) UI.volviste(f); if (Date.now() - ultimoSync > 6e4) sync(); } });
  requestAnimationFrame(cuadro); const b = $('jugar'); b.disabled = false; b.textContent = J.S.vida ? 'Seguir jugando' : 'Jugar'; b.onclick = () => { pintaMundo(); empieza(); }; window.J = J; window.listo = 1;
}
export { empieza };
arranca();
