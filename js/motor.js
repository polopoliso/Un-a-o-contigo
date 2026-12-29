// Reglas y matemáticas. No toca la pantalla: así se puede simular una partida de semanas.
import { NEG, NN, COMBOS, RAREZA, TIPOS, HAB, ARBOL, LOGROS, MISIONES, TITULOS } from './datos.js';

export const TOPE = 1e300;
const tipo = id => TIPOS.find(t => t.id === id) || TIPOS[0];
export const nuevoEstado = (t = Date.now()) => ({
  v: 1, m: 8, run: 0, vida: 0, n: Array(NN).fill(0), up: Array(NN).fill(0), upT: 0,
  orden: [], p: 0, polvo: 0, polvoTot: 0, arbol: {}, cartas: {}, tipo: 'prado', mundos: [], sellos: [],
  hab: {}, combos: [], logros: [], sobres: { n: 0, d: 0 }, sinOro: 0, nivCobrado: 0,
  st: { toques: 0, compras: 0, cometas: 0, fiebres: 0, hab: 0, mejoras: 0, inspector: 0 },
  mis: null, racha: { d: '', n: 0, max: 0 }, turismo: {}, buff: { x: 1, hasta: 0 }, gorro: 'chistera', guia: 0, t, creado: t,
});
export const arb = (S, id) => S.arbol[id] || 0;
export const nivel = S => Math.floor(3 * Math.log10(1 + S.vida));
export const nivelDe = vida => Math.floor(3 * Math.log10(1 + (vida || 0)));
export const vidaPara = niv => Math.pow(10, niv / 3) - 1;
export const titulo = niv => TITULOS.filter(t => t[0] <= niv).pop()[1];

/* ---------- precios ---------- */
export const crece = i => 1.13 + i * .002;
export const precioBase = S => Math.pow(.94, arb(S, 'rebajas')) * (tipo(S.tipo).f.precio || 1);
export function costeN(S, i, k) { // k niveles de golpe
  const g = crece(i); return NEG[i].c * precioBase(S) * Math.pow(g, S.n[i]) * (Math.pow(g, k) - 1) / (g - 1);
}
export function cuantos(S, i, dinero = S.m) {
  const g = crece(i), c1 = NEG[i].c * precioBase(S) * Math.pow(g, S.n[i]);
  return Math.max(0, Math.floor(Math.log(1 + dinero * (g - 1) / c1) / Math.log(g) + 1e-9));
}
export const HITOS = [10, 25, 50, 100];
export const nivelSobre = S => (Math.max(0, Math.floor(nivel(S) / 8) - 3) + 4) * 8;
export const siguienteHito = n => HITOS.find(h => h > n) || (Math.floor(n / 50) + 1) * 50;
export const xHito = h => h % 200 === 0 ? 4 : h === 100 ? 3 : 2;
const memoH = new Map();
export function multHitos(n) {
  if (memoH.has(n)) return memoH.get(n);
  let x = 1; for (const h of HITOS) if (n >= h) x *= xHito(h);
  for (let h = 150; h <= n; h += 50) x *= xHito(h);
  memoH.set(n, x); return x;
}
export const costeMejora = (S, i) => { const k = S.up[i]; return NEG[i].c * precioBase(S) * 40 * Math.pow(10, k * (k + 5) / 2); };
export const costeMejoraToque = S => 150 * precioBase(S) * Math.pow(10, S.upT * 1.6 + S.upT * S.upT * .05);

/* ---------- cartas ---------- */
export const cartaX = (r, k) => k ? RAREZA[r].x * (1 + .5 * (k - 1)) : 1;
export const distintas = S => Object.keys(S.cartas).length;
export const paginaLlena = (S, i) => [0, 1, 2, 3].every(r => S.cartas[i + '-' + r]);
export const paginas = S => { let k = 0; for (let i = 0; i < NN; i++) if (paginaLlena(S, i)) k++; return k; };
export function multCartas(S, i) {
  let x = 1; for (let r = 0; r < 4; r++) x *= cartaX(r, S.cartas[i + '-' + r] || 0);
  return paginaLlena(S, i) ? x * 3 : x;
}
export function abreSobre(S, dorado, rnd = Math.random) {
  const k = dorado ? 'd' : 'n'; if (!S.sobres[k]) return null; S.sobres[k]--;
  const max = S.n.reduce((a, n, i) => n ? i : a, 0), tope = Math.min(NN, Math.max(4, S.maxNeg || 0, max + 2));
  const suerte = arb(S, 'suerte'), N = (dorado ? 5 : 3) + arb(S, 'sobres'), out = [];
  for (let j = 0; j < N; j++) {
    S.sinOro++;
    const w = [60, 27 + suerte * 3, 11 + suerte * 2.5, 2 + suerte * .8];
    if (dorado && j === 0) { w[0] = 0; w[1] = 0; w[3] = 8 + suerte * 2; }
    let r = 0, x = rnd() * w.reduce((a, b) => a + b); while (x >= w[r] && r < 3) x -= w[r++];
    if (S.sinOro >= 45) r = 3;
    if (r === 3) S.sinOro = 0;
    // Tira un poco hacia los negocios más avanzados y hacia las que faltan
    let i = Math.floor(Math.pow(rnd(), .75) * tope);
    if (S.cartas[i + '-' + r] && rnd() < .35) i = Math.floor(rnd() * tope);
    const id = i + '-' + r, nueva = !S.cartas[id]; S.cartas[id] = (S.cartas[id] || 0) + 1;
    out.push({ i, r, nueva, k: S.cartas[id] });
  }
  return out.sort((a, b) => a.r - b.r);
}

/* ---------- vecinos ---------- */
export function combosActivos(S) {
  const o = S.orden, L = o.length, act = [];
  if (L < 2) return act;
  const junto = (a, b) => { const x = o.indexOf(a), y = o.indexOf(b); if (x < 0 || y < 0) return false; const d = Math.abs(x - y); return d === 1 || (L === NN && d === NN - 1); };
  for (const c of COMBOS) if (junto(c.a, c.b)) act.push(c);
  return act;
}
export const comboX = (S, c) => c.x * (1 + .2 * arb(S, 'vecindad')) * (tipo(S.tipo).f.combo || 1);

/* ---------- ingresos ---------- */
export const giroMax = S => 3 + .5 * arb(S, 'giro');
export const giroMin = S => .08 * arb(S, 'piloto');
export function multGlobal(S, now = Date.now()) {
  const f = tipo(S.tipo).f;
  const turismo = Object.values(S.turismo).filter(h => h > now).length;
  return Math.pow(3, S.p) * Math.pow(1.3, arb(S, 'motor')) * (f.todo || 1) * (1 + .25 * S.sellos.length) * Math.pow(1.5, paginas(S)) * (1 + .02 * distintas(S)) * (1 + .05 * S.logros.length) * (1 + .05 * Math.min(10, turismo));
}
export function calcula(S, now = Date.now()) {
  const act = combosActivos(S), cx = Array(NN).fill(1);
  for (const c of act) { const x = comboX(S, c); cx[c.a] *= x; cx[c.b] *= x; }
  const G = multGlobal(S, now), r = NEG.map((b, i) => S.n[i] ? b.r * S.n[i] * multHitos(S.n[i]) * Math.pow(3, S.up[i]) * multCartas(S, i) * cx[i] * G : 0);
  const base = Math.min(TOPE, r.reduce((a, b) => a + b, 0));
  const f = tipo(S.tipo).f, sol = (S.hab.sol?.hasta || 0) > now ? 5 : 1, buf = S.buff.hasta > now ? S.buff.x : 1;
  const lluvia = (S.hab.billetes?.hasta || 0) > now ? 10 : 1;
  const toque = (1 + S.upT + base * .02) * (1 + .25 * S.upT) * (1 + .25 * arb(S, 'manos')) * (f.toque || 1) * lluvia;
  return { r, base, activo: base * sol * buf, toque, act, cx, G, sol, buf, fiebreX: 3 * (f.fiebre || 1) };
}
export function gana(S, x) { if (!(x > 0)) return; S.m = Math.min(TOPE, S.m + x); S.run = Math.min(TOPE, S.run + x); S.vida = Math.min(TOPE, S.vida + x); }

/* ---------- compras ---------- */
export function compra(S, i, k) {
  const c = costeN(S, i, k); if (k < 1 || c > S.m) return false;
  if (i && !S.n[i - 1]) return false;
  S.m -= c; const antes = S.n[i]; S.n[i] += k; S.st.compras += k; S.maxNeg = Math.max(S.maxNeg || 0, i + 1);
  if (!antes) { S.orden.push(i); if (S.pref) { const q = x => { const k = S.pref.indexOf(x); return k < 0 ? 99 + x : k; }; S.orden.sort((a, b) => q(a) - q(b)); } }
  return true;
}
export function compraMejora(S, i) { const c = costeMejora(S, i); if (!S.n[i] || c > S.m) return false; S.m -= c; S.up[i]++; S.st.mejoras++; return true; }
export function compraMejoraToque(S) { const c = costeMejoraToque(S); if (c > S.m) return false; S.m -= c; S.upT++; S.st.mejoras++; return true; }
export function mejorasVisibles(S) {
  const l = [{ i: -1, c: costeMejoraToque(S) }];
  for (let i = 0; i < NN; i++) if (S.n[i]) l.push({ i, c: costeMejora(S, i) });
  return l.sort((a, b) => a.c - b.c);
}
export const costeArbol = (S, a) => Math.ceil(a.c * Math.pow(a.g, arb(S, a.id)));
export function compraArbol(S, id) { const a = ARBOL.find(x => x.id === id), c = costeArbol(S, a); if (arb(S, id) >= a.max || c > S.polvo) return false; S.polvo -= c; S.arbol[id] = arb(S, id) + 1; return true; }

/* ---------- habilidades ---------- */
export const recarga = (S, h) => h.cd * Math.pow(.94, arb(S, 'reloj')) * (tipo(S.tipo).f.recarga || 1);
export function usaHab(S, id, now = Date.now()) {
  const h = HAB.find(x => x.id === id), e = S.hab[id] || {};
  if (nivel(S) < h.niv || (e.lista || 0) > now) return false;
  S.hab[id] = { hasta: now + h.dur * 1000, lista: now + recarga(S, h) * 1000 }; S.st.hab++;
  return true;
}

/* ---------- Big Bang ---------- */
export const meta = p => Math.pow(10, Math.min(290, p <= 30 ? 13 + 3 * p - .0325 * p * p : 73.75 + 1.2 * (p - 30)));
export const polvoBang = S => S.run < meta(S.p) ? 0 : Math.floor(10 * Math.pow(1 + S.p, 1.25) * (1 + .5 * Math.log10(S.run / meta(S.p))));
export function mundosAElegir(S, rnd = Math.random) {
  const l = TIPOS.filter(t => t.id !== S.tipo && t.id !== 'oro').map(t => [rnd() - (S.sellos.includes(t.id) ? 0 : .35), t.id]).sort((a, b) => a[0] - b[0]).map(x => x[1]).slice(0, 3);
  if (rnd() < .12) l[2] = 'oro'; return l;
}
export function bigBang(S, nuevoTipo) {
  const d = polvoBang(S); if (!d) return null;
  const sello = !S.sellos.includes(S.tipo); if (sello) S.sellos.push(S.tipo);
  S.mundos.push(S.tipo); if (S.mundos.length > 60) S.mundos.shift();
  S.polvo += d; S.polvoTot += d; S.p++; S.sobres.d++; S.tipo = nuevoTipo;
  S.m = 8 * Math.pow(3, S.p); S.run = 0; S.n = Array(NN).fill(0); S.up = Array(NN).fill(0); S.upT = 0; S.orden = []; S.buff = { x: 1, hasta: 0 };
  return { polvo: d, sello };
}

/* ---------- fuera del juego ---------- */
export const horasHucha = S => 8 + 2 * arb(S, 'hucha');
export const eficFuera = S => (.5 + .1 * arb(S, 'sueno')) * (tipo(S.tipo).f.fuera || 1);
export function fuera(S, now = Date.now()) {
  const s = Math.max(0, (now - S.t) / 1000), ut = Math.min(s, horasHucha(S) * 3600); S.t = Math.max(now, S.t);
  if (s < 60) return null; const x = calcula(S, now).base * ut * eficFuera(S); if (!(x > 0)) return null; gana(S, x); return { x, s, llena: s > ut };
}

/* ---------- premios ---------- */
export function cobraNivel(S) { const n = Math.max(0, Math.floor(nivel(S) / 8) - 3), k = n - S.nivCobrado; if (k > 0) { S.nivCobrado = n; S.sobres.n += Math.min(k, 6); } return Math.max(0, k); }
export function valorLogro(S, k) {
  return { toques: S.st.toques, niveles: S.n.reduce((a, b) => a + b, 0), negocios: S.orden.length, bang: S.p, cometas: S.st.cometas, cartas: distintas(S), combos: S.combos.length, fiebres: S.st.fiebres, inspector: S.st.inspector, racha: S.racha.max, sellos: S.sellos.length }[k];
}
export function revisaLogros(S) { const nuevos = LOGROS.filter(l => !S.logros.includes(l.id) && valorLogro(S, l.k) >= l.v); nuevos.forEach(l => S.logros.push(l.id)); return nuevos; }
export const hoy = (now = Date.now()) => { const d = new Date(now); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); };
export function dia(S, now = Date.now()) { // regalo diario + misiones nuevas
  const h = hoy(now); if (S.racha.d === h) return null;
  if (S.racha.d > h) return null;
  const seguido = S.racha.d === hoy(now - 864e5); S.racha = { d: h, n: seguido ? S.racha.n + 1 : 1, max: Math.max(S.racha.max, seguido ? S.racha.n + 1 : 1) };
  const dorado = S.racha.n % 7 === 0; S.sobres[dorado ? 'd' : 'n']++;
  let s = [...h].reduce((a, c) => (a * 31 + c.charCodeAt(0)) >>> 0, 7); const al = () => (s = (s * 1664525 + 1013904223) >>> 0) / 2 ** 32;
  const pool = MISIONES.map((m, i) => [al(), i]).sort((a, b) => a[0] - b[0]).slice(0, 3);
  S.mis = { d: h, l: pool.map(([, i]) => { const m = MISIONES[i]; return { i, v: m.v[Math.min(2, Math.floor(S.p / 5))], de: S.st[m.k], ok: false }; }) };
  return { n: S.racha.n, dorado };
}
export const progresoMis = (S, m) => Math.min(m.v, S.st[MISIONES[m.i].k] - m.de);
export function cobraMis(S, j) { const m = S.mis?.l[j]; if (!m || m.ok || progresoMis(S, m) < m.v) return false; m.ok = true; S.sobres.n++; if (S.mis.l.every(x => x.ok)) S.sobres.n++; return true; }
export function premioCometa(S, now = Date.now(), rnd = Math.random) {
  S.st.cometas++; const c = calcula(S, now), x = rnd();
  if (x < .05) { S.sobres.n++; return { t: 'sobre' }; }
  if (x < .2) { S.buff = { x: 7, hasta: now + 3e4 }; return { t: 'buff' }; }
  if (x < .3 && S.p) { const d = Math.ceil(1 + S.p * .6); S.polvo += d; S.polvoTot += d; return { t: 'polvo', x: d }; }
  const d = Math.max(25, c.base * 100); gana(S, d); return { t: 'dinero', x: d };
}
export const cadaCometa = S => 75 * Math.pow(.85, arb(S, 'iman')) / (tipo(S.tipo).f.cometas || 1);

/* ---------- números: 1,23 M · T · AA · AB … ---------- */
const SUF = ['', 'K', 'M', 'B', 'T'];
export function fmt(x) {
  if (!(x >= 0)) return '0'; if (x < 1000) return x < 10 && x % 1 ? x.toFixed(1).replace('.', ',') : String(Math.floor(x));
  let e = Math.floor(Math.log10(x) / 3 + 1e-12), v = x / Math.pow(1000, e); if (v >= 999.5) { v /= 1000; e++; }
  const k = e - 5, s = SUF[e] ?? String.fromCharCode(65 + Math.floor(k / 26)) + String.fromCharCode(65 + k % 26);
  return (v < 10 ? (Math.floor(v * 100) / 100).toFixed(2) : v < 100 ? (Math.floor(v * 10) / 10).toFixed(1) : String(Math.floor(v))).replace('.', ',') + ' ' + s;
}
export const reloj = s => { s = Math.max(0, Math.ceil(s)); const h = Math.floor(s / 3600), m = Math.floor(s % 3600 / 60); return h ? h + ' h ' + String(m).padStart(2, '0') : m ? m + ':' + String(s % 60).padStart(2, '0') : s + ' s'; };

export function repara(o) { // partidas guardadas de versiones anteriores
  const b = nuevoEstado(); if (!o || typeof o !== 'object') return b; const s = { ...b, ...o };
  for (const k of ['n', 'up']) s[k] = Array.from({ length: NN }, (_, i) => Math.max(0, Math.floor(Number(o[k]?.[i]) || 0)));
  for (const k of ['m', 'run', 'vida', 'polvo', 'polvoTot', 'p']) s[k] = Number.isFinite(s[k]) ? Math.max(0, s[k]) : k === 'p' ? 0 : b[k];
  s.st = { ...b.st, ...o.st }; s.sobres = { ...b.sobres, ...o.sobres }; s.racha = { ...b.racha, ...o.racha };
  s.orden = [...new Set((o.orden || []).filter(i => s.n[i]))]; s.n.forEach((n, i) => n && !s.orden.includes(i) && s.orden.push(i));
  return s;
}
