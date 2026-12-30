import { TRAMPAS, azar, pegaTrampa } from './fisica.js';
const f = new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/Madrid', year: 'numeric', month: '2-digit', day: '2-digit' });
const BASE = Date.UTC(2026, 11, 28) / 864e5; // un lunes: el día 0
export const diaDe = (ms = Date.now()) => Date.parse(f.format(ms) + 'T00:00:00Z') / 864e5 - BASE;
export const lunesDe = d => d - ((d % 7) + 7) % 7;
export const fecha = d => new Date((d + BASE) * 864e5);
export const PUESTOS = [10, 7, 5, 4, 3, 2];
export const TEMAS = ['pinar', 'playa', 'cocina', 'nieve', 'verbena'];
export const temaDe = d => TEMAS[((d % 5) + 5) % 5];
// Tres hoyos al día: fácil, medio y difícil. El cuarto es el del jefe
let orden; export function hoyosDe(H, d) {
  if (!orden) { const s = H.map((h, i) => [h.dif, i]).sort((a, b) => a[0] - b[0]).map(x => x[1]), n = Math.floor(s.length / 3), rn = azar('orden-1'); orden = [0, 1, 2].map(k => { const a = s.slice(k * n, k * n + n); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rn() * (i + 1));[a[i], a[j]] = [a[j], a[i]]; } return a; }); }
  const n = orden[0].length, k = ((d % n) + n) % n; return [orden[0][k], orden[1][k], orden[2][k], orden[2][(k + (n >> 1)) % n]];
}
export function ofrecidas(d, id, n = 3) { const rn = azar(d + ':' + id), k = Object.keys(TRAMPAS), r = []; while (r.length < n) r.push(k.splice(Math.floor(rn() * k.length), 1)[0]); return r; }
// Puntos de un día. x = { r: rondas, t: trampas, jefe }
export function puntosDia(x) {
  const P = {}, de = id => P[id] ||= { pts: 0, gol: 0, por: [] }; if (!x) return P;
  const L = Object.entries(x.r || {}).map(([id, r]) => ({ id, s: r.g.reduce((a, b) => a + b, 0), r })).sort((a, b) => a.s - b.s || a.r.ts - b.r.ts);
  L.forEach(e => { const q = L.findIndex(o => o.s === e.s), p = PUESTOS[q] ?? 1, o = de(e.id); o.puesto = q + 1; o.gol = e.s; o.ts = e.r.ts; o.pts += p; o.por.push([p, q ? `${q + 1}º del día` : 'Primero del día']); const a = e.r.g.filter(g => g === 1).length; if (a) { o.pts += a * 2; o.por.push([a * 2, a > 1 ? `${a} hoyos en uno` : 'Hoyo en uno']); } });
  const m = [...L].sort((a, b) => a.r.ts - b.r.ts)[0]; if (m && L.length > 1) { de(m.id).pts++; de(m.id).por.push([1, 'Primero en jugar']); }
  for (const t of x.t || []) { const v = L.filter(e => e.id !== t.o && e.r.hit?.includes(t.id)).length; if (v) { const o = de(t.o), n = Math.min(6, v); o.pts += n; o.por.push([n, `${v} en tu ${TRAMPAS[t.t].n.toLowerCase()}`]); } }
  const j = x.jefe; if (j) { let mal = 0; for (const [id, r] of Object.entries(j.r || {})) if (r.g <= j.g) { de(id).pts += 3; de(id).por.push([3, 'Has podido con el jefe']); } else mal++; if (mal) { de(j.o).pts += mal; de(j.o).por.push([mal, `${mal} sin poder con tu hoyo`]); } }
  return P;
}
export function ganadorDe(x) { return Object.entries(puntosDia(x)).filter(e => e[1].puesto).sort((a, b) => b[1].pts - a[1].pts || a[1].gol - b[1].gol || a[1].ts - b[1].ts)[0]?.[0] || null; }
export function semana(L, lunes) { const S = {}; for (let d = lunes; d < lunes + 7; d++) { const P = L.d[d] ? Object.fromEntries(Object.entries(puntosDia(L.d[d])).map(([k, v]) => [k, v.pts])) : L.h[d] || {}; for (const k in P) S[k] = (S[k] || 0) + P[k]; } return S; }

export function trampasCasa(h, semilla, n = 1) { const rn = azar(semilla), k = Object.keys(TRAMPAS), r = []; for (let i = 0; i < 80 && r.length < n; i++) { const p = { id: 'casa' + r.length, o: null, t: k[Math.floor(rn() * k.length)], x: +(rn() * h.g[0].length).toFixed(2), y: +(rn() * h.g.length).toFixed(2), a: Math.floor(rn() * 8) * .785 }; if (!pegaTrampa(h, r, p)) r.push(p); } return r; }
// Trampas de un hoyo del día; si nadie ha puesto ninguna, pone una la casa
export function trampasDe(H, x, d, i) { const t = (x?.t || []).filter(t => t.h === i); return t.length ? t : trampasCasa(H[hoyosDe(H, d)[i]], 'casa' + d + i); }
