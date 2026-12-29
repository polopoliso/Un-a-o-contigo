// El mercado: velas mensuales. Hasta diciembre de 2026, precios reales; desde que empieza tu vida, inventados pero con la misma forma de moverse.
import { VELAS } from './velas.js';
// s: cuánto se mueve al mes. g: tendencia. k: cuánto tira hacia su nivel de siempre
export const ACTIVOS = {
  btc: { n: 'Bitcoin', c: 'BTC', t: 'cripto', col: '#e07b00', s: .15, g: .003, k: .015, x: 'La más conocida. Puede subir un 40 % en un mes y perderlo al siguiente.' },
  eth: { n: 'Ethereum', c: 'ETH', t: 'cripto', col: '#5b6fd6', s: .19, g: .003, k: .015, x: 'La segunda más grande. Suele moverse más que Bitcoin.' },
  sol: { n: 'Solana', c: 'SOL', t: 'cripto', col: '#8a3fd1', s: .24, g: .002, k: .015, x: 'Rápida para todo, también para caer.' },
  doge: { n: 'Dogecoin', c: 'DOGE', t: 'cripto', col: '#a8842c', s: .28, g: 0, k: .02, x: 'Nació como una broma. La broma sigue.' },
  croq: { n: 'Croqueta Coin', c: 'CROQ', t: 'cripto', col: '#b8500f', s: .5, g: -.004, k: .03, p0: .0042, x: 'Moneda inventada para este juego. Nadie sabe para qué sirve, y su creador tampoco.' },
  eurusd: { n: 'Euro / dólar', c: '€/$', t: 'forex', col: '#137a4b', s: .021, g: 0, k: .02, d: 4, otra: 'el dólar' },
  eurgbp: { n: 'Euro / libra', c: '€/£', t: 'forex', col: '#2468c9', s: .014, g: 0, k: .02, d: 4, otra: 'la libra' },
  eurjpy: { n: 'Euro / yen', c: '€/¥', t: 'forex', col: '#c42b2b', s: .026, g: 0, k: .015, d: 2, otra: 'el yen' },
  eurchf: { n: 'Euro / franco suizo', c: '€/Fr', t: 'forex', col: '#6240c4', s: .013, g: 0, k: .02, d: 4, otra: 'el franco' },
  fondo: { n: 'Fondo mundial', c: 'FON', t: 'calma', col: '#0b6f7d', s: .035, g: .003, k: 0, p0: 100, x: 'Muchas empresas a la vez. Sube despacio y a veces baja: cerca de un 4 % al año de media en el juego.' },
  oro: { n: 'Oro', c: 'ORO', t: 'calma', col: '#9a7200', s: .034, g: .0015, k: .006, x: 'La onza de toda la vida. Se compra por miedo y se vende por necesidad.' },
};
const lim = (x, a, b) => Math.min(b, Math.max(a, x));
const azar = (a, b, c, j) => { let h = (a ^ 0x9e3779b9) >>> 0; for (const v of [b, c + 5000, j]) { h = Math.imul(h ^ v, 0x85ebca6b) >>> 0; h ^= h >>> 13; h = Math.imul(h, 0xc2b2ae35) >>> 0; h ^= h >>> 16; } return (h >>> 0) / 4294967296; };
const num = id => [...id].reduce((s, c) => s * 31 + c.charCodeAt(0) | 0, 7);
function paso(A, sm, id, k, o, ancla) { const q = j => azar(sm, num(id), k, j), z = (q(1) + q(2) + q(3) + q(4) + q(5) + q(6) - 3) / .71, r = A.g + A.k * (ancla - Math.log(o)) + A.s * z * (q(7) < .06 ? 1.7 : .97), c = o * Math.exp(r); return [o, Math.max(o, c) * Math.exp(A.s * .5 * q(8)), Math.min(o, c) * Math.exp(-A.s * .5 * q(9)), c]; }
// Los dos que no tienen pasado real llevan uno inventado, igual para todos
const pasado = {}; const antes = id => pasado[id] ||= VELAS[id] || (() => { const A = ACTIVOS[id], l = []; let o = 1; for (let k = 0; k < 48; k++) { const v = paso(A, 77, id, k, o, A.g * k); l.push(v); o = v[3]; } return l.map(v => v.map(x => x / o * A.p0)); })();
const hechas = new Map();
// Velas ya cerradas hasta el mes m (sin incluirlo). La posición 48 es enero de 2027
function serie(sm, id, m) { const k = sm + id; let l = hechas.get(k); if (!l) { if (hechas.size > 60) hechas.clear(); hechas.set(k, l = antes(id).slice()); } const A = ACTIVOS[id], a0 = Math.log(antes(id)[47][3]); while (l.length < 48 + m) { const i = l.length - 48; l.push(paso(A, sm, id, i, l[l.length - 1][3], a0 + A.g * i)); } return l; }
const sm = V => V.sm ||= 1 + Math.floor(Math.random() * 2e9);
export const velas = (V, id) => serie(sm(V), id, V.mes).slice(0, 48 + V.mes);
export const precio = (V, id, m = V.mes) => serie(sm(V), id, m)[47 + m][3];
export const cambio = (V, id) => precio(V, id) / precio(V, id, V.mes - 1) - 1;
const vale = (V, id, m) => (V.inv?.[id]?.u || 0) * precio(V, id, m);
export const valeFx = (V, p, m = V.mes) => Math.max(0, p.m * (1 + p.lev * p.dir * (precio(V, p.par, m) / p.p0 - 1)));
const de = t => Object.keys(ACTIVOS).filter(i => ACTIVOS[i].t === t); export const GRUPOS = [['Cripto', de('cripto')], ['Forex', de('forex')], ['Más tranquilo', de('calma')]];
const suma = (V, l, m) => l.reduce((s, i) => s + vale(V, i, m), 0);
// V.fondo, V.cripto y V.otros resumen la cartera para el resto del juego
function resume(V) { V.fondo = vale(V, 'fondo'); V.cripto = suma(V, de('cripto')); V.otros = vale(V, 'oro') + (V.fx || []).reduce((s, p) => s + valeFx(V, p), 0); }
// Si otra parte del juego (o una partida antigua) cambió V.fondo o V.cripto, la cartera se ajusta a esa cifra
export function cuadra(V) { V.inv ||= {}; V.fx ||= []; V.ig ||= []; for (const [campo, l, base] of [['fondo', ['fondo'], 'fondo'], ['cripto', de('cripto'), 'btc']]) { const hay = suma(V, l), q = Math.max(0, +V[campo] || 0); if (Math.abs(hay - q) <= Math.max(1, hay * .001)) continue; if (q < hay) for (const i of l) { const x = V.inv[i]; if (x) { x.u *= q / hay; x.c *= q / hay; if (x.u * precio(V, i) < .5) delete V.inv[i]; } } else { const x = V.inv[base] ||= { u: 0, c: 0, g: [] }; x.u += (q - hay) / precio(V, base); x.c += q - hay; } } resume(V); return V; }
export function compra(V, id, e) { cuadra(V); e = Math.min(e, V.cash); if (!(e >= 1)) return 0; const x = V.inv[id] ||= { u: 0, c: 0, g: [] }, com = ACTIVOS[id].t === 'cripto' ? .003 : .001; V.cash -= e; x.u += e * (1 - com) / precio(V, id); x.c += e; resume(V); return e; }
export function vende(V, id, f) { cuadra(V); const x = V.inv[id]; if (!x) return 0; const com = ACTIVOS[id].t === 'cripto' ? .003 : .001, e = x.u * f * precio(V, id) * (1 - com), gana = e - x.c * f; V.cash += e; x.u *= 1 - f; x.c *= 1 - f; if (f >= 1) delete V.inv[id]; resume(V); return { e, gana }; }
export function abreFx(V, par, dir, lev, e) { cuadra(V); e = Math.min(e, V.cash); if (!(e >= 1) || V.fx.length > 7) return 0; V.cash -= e; V.fx.push({ id: Math.random().toString(36).slice(2, 8), par, dir, lev, m: e, p0: precio(V, par) * (1 + dir * .0002), mes: V.mes, g: [] }); resume(V); return e; }
export function cierraFx(V, id) { cuadra(V); const p = V.fx.find(p => p.id === id); if (!p) return 0; const e = valeFx(V, p); V.cash += e; V.fx = V.fx.filter(q => q !== p); resume(V); return { e, gana: e - p.m }; }
// Se llama al pasar de mes, con V.mes ya subido. Devuelve las operaciones de forex que se han ido a cero
export function pasaMercado(V) {
  V.mes--; cuadra(V); V.mes++; const m = V.mes, antesDe = [...Object.keys(V.inv).map(i => vale(V, i, m - 1)), ...V.fx.map(p => valeFx(V, p, m - 1))].reduce((a, b) => a + b, 0); if (!antesDe) { V.fondo = V.cripto = V.otros = 0; return []; } let t = 0; const rotas = [];
  for (const i in V.inv) { const d = vale(V, i, m) - vale(V, i, m - 1); t += d; (V.inv[i].g ||= []).push([m - 1, Math.round(d * 100) / 100]); V.inv[i].g = V.inv[i].g.slice(-24); }
  V.fx = V.fx.filter(p => { const v = serie(sm(V), p.par, m)[47 + m], peor = p.dir > 0 ? v[2] : v[1], a = valeFx(V, p, m - 1); if (1 + p.lev * p.dir * (peor / p.p0 - 1) <= .05) { t -= a; rotas.push({ ...p, perdido: p.m }); return false; } const d = valeFx(V, p, m) - a; t += d; p.g.push([m - 1, Math.round(d * 100) / 100]); p.g = p.g.slice(-24); return true; });
  V.ig.push([m - 1, Math.round(t * 100) / 100, Math.round(antesDe)]); V.ig = V.ig.slice(-60); resume(V); return rotas;
}
export const invertido = V => (V.fondo || 0) + (V.cripto || 0) + (V.otros || 0);
export const puesto = V => Object.values(V.inv || {}).reduce((s, x) => s + x.c, 0) + (V.fx || []).reduce((s, p) => s + p.m, 0);
export const vacia = V => { V.inv = {}; V.fx = []; V.fondo = V.cripto = V.otros = 0; };

/* ---- gráficos ---- */
const MES = ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic'];
export const fechaV = i => `${MES[i % 12]} ${2023 + Math.floor(i / 12)}`; // i: posición en la serie, 0 = enero de 2023
export const pre = (id, x) => { const d = ACTIVOS[id].d ?? (x >= 1000 ? 0 : x >= 1 ? 2 : x >= .01 ? 4 : 6), t = x.toLocaleString('es-ES', { minimumFractionDigits: d, maximumFractionDigits: d, useGrouping: 'always' }); return ACTIVOS[id].t === 'forex' ? t : t + ' €'; };
export const pct = x => (x > 0 ? '+' : x < 0 ? '−' : '') + (Math.abs(x) * 100).toLocaleString('es-ES', { maximumFractionDigits: 1, minimumFractionDigits: 1 }) + ' %';
export function chispa(V, id, n = 14) { const l = velas(V, id).slice(-n).map(v => v[3]), a = Math.min(...l), b = Math.max(...l) || 1, s = l[l.length - 1] >= l[0]; return `<svg class="chispa" viewBox="0 0 70 28" aria-hidden="true"><polyline points="${l.map((y, i) => `${(i / (l.length - 1) * 66 + 2).toFixed(1)},${(25 - (y - a) / (b - a || 1) * 22).toFixed(1)}`).join(' ')}" fill="none" stroke="${s ? '#17885a' : '#c42b2b'}" stroke-width="2.2" stroke-linejoin="round" stroke-linecap="round"/></svg>`; }
export function grafico(V, id, n, media) {
  const T = velas(V, id), l = T.slice(-n), i0 = T.length - l.length, W = 360, H = 232, R = 58, B = 20, w = (W - R) / l.length; let a = Math.min(...l.map(v => v[2])), b = Math.max(...l.map(v => v[1])); const dentro = media && media > a * .7 && media < b * 1.3; if (dentro) { a = Math.min(a, media); b = Math.max(b, media); } const mg = (b - a) * .07 || b * .01; a = Math.max(0, a - mg); b += mg;
  const y = p => 6 + (b - p) / (b - a) * (H - B - 10), X = i => (i + .5) * w, u = l[l.length - 1][3], sube = u >= l[l.length - 1][0], cor = p => pre(id, p).replace(' €', ''), an = Math.max(1.4, Math.min(13, w * .66)); let h = '';
  const br = (b - a) / 4.6, d10 = 10 ** Math.floor(Math.log10(br)), st = [1, 2, 2.5, 5, 10].find(x => x * d10 >= br) * d10; for (let p = Math.ceil(a / st) * st; p < b; p += st) { const q = y(p); if (q < 9) continue; h += `<line x1="0" x2="${W - R}" y1="${q}" y2="${q}" stroke="#e6e8f1"/>`; if (Math.abs(q - y(u)) > 13 && (!dentro || Math.abs(q - y(media)) > 15)) h += `<text x="${W - R + 5}" y="${q + 4}" class="eje">${cor(p)}</text>`; }
  const salto = Math.ceil(l.length / 5); l.forEach((v, i) => { if (l.length < 14 ? i % 3 === 1 : (i0 + i) % 12 === 0 && (l.length < 90 || (i0 + i) % (12 * Math.ceil(l.length / 84)) === 0)) h += `<line x1="${X(i)}" x2="${X(i)}" y1="4" y2="${H - B}" stroke="#eff1f7"/><text x="${X(i)}" y="${H - 5}" class="eje" text-anchor="${X(i) < 20 ? 'start' : 'middle'}">${l.length < 14 ? fechaV(i0 + i).slice(0, 3) : fechaV(i0 + i).slice(4)}</text>`; });
  const nace = 48 - i0; if (nace > 0 && nace < l.length) h += `<line x1="${nace * w}" x2="${nace * w}" y1="4" y2="${H - B}" stroke="#6240c4" stroke-dasharray="3 4" stroke-width="1.3"/>`;
  l.forEach((v, i) => { const s = v[3] >= v[0], c = s ? '#17885a' : '#d03a3a', t = y(Math.max(v[0], v[3])), z = Math.max(1.4, Math.abs(y(v[0]) - y(v[3]))); h += `<line x1="${X(i).toFixed(1)}" x2="${X(i).toFixed(1)}" y1="${y(v[1]).toFixed(1)}" y2="${y(v[2]).toFixed(1)}" stroke="${c}" stroke-width="${Math.min(1.6, w * .3).toFixed(2)}"/><rect x="${(X(i) - an / 2).toFixed(1)}" y="${t.toFixed(1)}" width="${an.toFixed(1)}" height="${z.toFixed(1)}" rx="${an > 5 ? 1.5 : 0}" fill="${c}"/>`; });
  if (dentro) h += `<line x1="0" x2="${W - R}" y1="${y(media)}" y2="${y(media)}" stroke="#2468c9" stroke-width="1.6" stroke-dasharray="6 4"/>` + (Math.abs(y(media) - y(u)) > 17 ? `<rect x="${W - R + 1}" y="${y(media) - 9}" width="${R - 2}" height="18" rx="5" fill="#2468c9"/><text x="${W - R + 5}" y="${y(media) + 4}" class="eje bl">${cor(media)}</text>` : '');
  h += `<line x1="0" x2="${W - R}" y1="${y(u)}" y2="${y(u)}" stroke="${sube ? '#17885a' : '#d03a3a'}" stroke-dasharray="2 3"/><rect x="${W - R + 1}" y="${y(u) - 9}" width="${R - 2}" height="18" rx="5" fill="${sube ? '#137a4b' : '#c42b2b'}"/><text x="${W - R + 5}" y="${y(u) + 4}" class="eje bl">${cor(u)}</text><line class="cruz" opacity="0" x1="-9" x2="-9" y1="4" y2="${H - B}" stroke="#1c2140" stroke-width="1"/>`;
  return `<svg class="velas" viewBox="0 0 ${W} ${H}" data-i="${i0}" data-n="${l.length}" data-a="${id}" role="img" aria-label="Gráfico de velas mensuales de ${ACTIVOS[id].n}">${h}</svg>`;
}
// Lo ganado y lo perdido cada mes, en barras
export function barras(g, n = 12) { const l = g.slice(-n); if (!l.length) return ''; const mx = Math.max(1, ...l.map(x => Math.abs(x[1]))), hayP = l.some(x => x[1] > 0), hayN = l.some(x => x[1] < 0), W = 360, H = 118, c = !hayN ? H - 20 : !hayP ? 16 : H / 2 - 4, al = Math.min(hayP ? c - 14 : 999, hayN ? H - c - 24 : 999), w = W / Math.max(6, l.length); return `<svg class="meses" viewBox="0 0 ${W} ${H}" role="img" aria-label="Ganancias y pérdidas de cada mes"><line x1="0" x2="${W}" y1="${c}" y2="${c}" stroke="#c9ccdb"/>${l.map((x, i) => { const h = Math.max(2, Math.abs(x[1]) / mx * al), s = x[1] >= 0; return `<rect x="${(i * w + w * .16).toFixed(1)}" y="${(s ? c - h : c).toFixed(1)}" width="${(w * .68).toFixed(1)}" height="${h.toFixed(1)}" rx="3" fill="${s ? '#1d9a62' : '#d9534f'}" style="animation-delay:${i * 35}ms"/><text x="${((i + .5) * w).toFixed(1)}" y="${H - 3}" text-anchor="middle" class="eje">${MES[((x[0] % 12) + 12) % 12]}</text>`; }).join('')}</svg>`; }
export const mesDe = m => `${['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'][m % 12]} de ${2027 + Math.floor(m / 12)}`;
