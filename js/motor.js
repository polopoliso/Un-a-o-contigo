// Reglas de la vida. Un mes de juego = una hora real. No toca la pantalla.
import { pasaMercado, vacia, ACTIVOS } from './mercado.js';
import { PROV, pais, SMI, RIQUEZA, TIPOS, AREAS, PELDANOS, PAGA, SALTO, EMPLEOS, EMPRESAS, VIDA } from './datos.js';
import { EVENTOS as E1 } from './eventos.js';
import { SUCESOS } from './sucesos.js';
const EVENTOS = [...E1, ...SUCESOS];
// Momentos que merecen pantalla completa; la app los enseña y los borra
export function momento(V, m) { (V.mom ||= []).push(m); if (V.mom.length > 4) V.mom.shift(); }

export const HORA = 3600e3, TOPE_AUSENCIA = 12, MAX_JUGADAS = 10;
const R = Math.random, lim = (x, a, b) => Math.min(b, Math.max(a, x)), n0 = x => Number.isFinite(+x) ? +x : 0;
export const alea = (a, b) => a + R() * (b - a), uno = l => l[Math.floor(R() * l.length)], id = () => R().toString(36).slice(2, 9);
const campana = (m, s) => m + s * (R() + R() + R() + R() + R() + R() - 3) / .71;

/* ---------- formatos ---------- */
export function eur(x, corto) {
  const s = x < 0 ? '−' : '', a = Math.abs(x); if (a >= 1e15) return s + (a / 1e12).toFixed(0) + ' B€';
  if (a >= 1e9) return s + (a / 1e9).toFixed(a < 1e10 ? 2 : 1).replace('.', ',') + ' mil M€'; if (a >= 1e6 && (corto || a >= 1e7)) return s + (a / 1e6).toFixed(a < 1e7 ? 2 : 1).replace('.', ',') + ' M€';
  if (corto && a >= 1e4) return s + Math.round(a / 1e3).toLocaleString('es') + ' mil €'; const r = Math.round(a); return s + String(r).replace(/\B(?=(\d{3})+$)/g, '.') + ' €';
}
const MESES = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];
export const fecha = m => MESES[m % 12] + ' de ' + (2027 + Math.floor(m / 12)); export const anyo = m => 2027 + Math.floor(m / 12);
export const edad = V => Math.floor(V.edad0 + (V.mes - V.mes0) / 12);
export const km = (a, b) => { const r = Math.PI / 180, x = Math.sin((b.lat - a.lat) * r / 2) ** 2 + Math.cos(a.lat * r) * Math.cos(b.lat * r) * Math.sin((b.lon - a.lon) * r / 2) ** 2; return 12742 * Math.asin(Math.sqrt(x)); };

/* ---------- pueblo ---------- */
let nomPais; export const pueblosFuera = c => { try { nomPais ||= new Intl.DisplayNames(['es'], { type: 'region' }); return nomPais.of(c); } catch { return c; } };
export const ficha = c => ['x' + c[1] + c[0], c[0], c[2], c[3], c[4], c[1]]; // una ciudad de fuera, con la misma forma que un municipio
export function hazPueblo([cod, nombre, pob, lat, lon, cc], ia) {
  if (cc) { const q = pais(cc), f = lim(.66 + Math.log10(Math.max(2000, pob) / 2000) * .15, .62, 1.5); return { cod, nombre, pob, lat, lon, cc, prov: pueblosFuera(cc), venta: Math.round(lim(n0(ia?.venta_m2) || q[0] * f, q[0] * .3, q[0] * 3.5)), alq: +lim(n0(ia?.alquiler_m2) || q[1] * f, q[1] * .4, q[1] * 2.8).toFixed(1), sal: q[2], vida: q[3], imp: q[4], dice: ia?.dice || '', zonas: ia?.zonas || [] }; }
  const p = PROV[cod.slice(0, 2)] || ['España', 2981, 15.2], f = lim(.62 + Math.log10(Math.max(500, pob) / 500) * .19, .55, 1.25);
  return { cod, nombre, pob, lat, lon, prov: p[0], venta: Math.round(lim(n0(ia?.venta_m2) || p[1] * f, p[1] * .35, p[1] * 3)), alq: +lim(n0(ia?.alquiler_m2) || p[2] * f, p[2] * .45, p[2] * 2.4).toFixed(1), dice: ia?.dice || '', zonas: ia?.zonas || [] };
}

/* ---------- impuestos de verdad ---------- */
const TRAMOS = [[12450, .19], [20200, .24], [35200, .3], [60000, .37], [300000, .45], [Infinity, .47]];
const cuota = b => { let c = 0, a = 0; for (const [t, p] of TRAMOS) { if (b <= a) break; c += (Math.min(b, t) - a) * p; a = t; } return c; };
export const netoDe = (V, b) => b - (b - neto(b)) * (V.pueblo.imp ?? 1);
export function neto(bruto) { const ss = Math.min(bruto, 61214) * .065; if (bruto <= SMI * 1.01) return bruto - ss; const r = bruto - ss, red = r <= 14852 ? 7302 : r < 19747 ? Math.max(0, 7302 - (r - 14852) * 1.5) : 0, b = Math.max(0, r - 2000 - red); return r - Math.max(0, cuota(b) - cuota(5550)); }

/* ---------- nacer ---------- */
export function nace(f, t = Date.now()) { // f: ficha del formulario
  const V = { v: 1, vid: Math.random().toString(36).slice(2, 12), nombre: f.nombre, el: f.el || 'e', edad0: f.edad, mes0: f.mes ?? 0, mes: f.mes ?? 0, t, pueblo: f.pueblo, casa: { tipo: f.casa, nombre: '' }, cash: Math.max(0, f.dinero), deudas: [], estudios: f.estudios, nivel: 1,
    trabajo: null, neg: [], voc: [], prop: [], fondo: 0, cripto: 0, dormir: 8, salud: lim(94 - Math.max(0, f.edad - 25) * .7, 45, 94), animo: 65, fama: 1, ley: 0, carcel: 0, eco: 1, jugadas: 7, saltos: 6, diaSalto: '',
    dotes: Object.fromEntries(Object.keys(AREAS).map(a => [a, Math.round(lim(campana(44, 19), 2, 99))])), gente: [], hijos: 0, marcha: [], pend: [], diario: [], tit: [], hist: [], vistos: {}, cv: { titular: '', resumen: '', exp: [], for: [], hab: [] }, gen: f.gen || 1, antes: f.antes || [], look: f.look, gusta: f.gusta || '' };
  if (f.trabajo?.puesto) contrata(V, { puesto: f.trabajo.puesto, empresa: f.trabajo.empresa || '', bruto: f.trabajo.bruto, h: f.trabajo.h || 8 }, true);
  V.hist.push(Math.round(patrimonio(V))); V.pat0 = V.hist[0]; return V;
}

/* ---------- el día tiene 24 horas ---------- */
const FIJO = 3; // comer, ducharse, vivir
export function dia(V) {
  const b = [['Dormir', V.dormir, 'dormir']], sitios = {}; const va = (l, h) => { if (h > 0 && l?.cod !== V.pueblo.cod && l?.lat != null) sitios[l.cod || l.nombre] = l; };
  if (V.trabajo) { b.push([V.trabajo.puesto, V.trabajo.h, 'trabajo']); va(V.trabajo.lugar, V.trabajo.h); }
  for (const n of V.neg) if (n.h > 0) { b.push([n.nombre, n.h, 'neg']); va(n.sitios[0], n.h); } for (const v of V.voc) if (v.h > 0) b.push([v.nombre, v.h, 'voc']);
  const viaje = Object.values(sitios).reduce((s, l) => s + Math.max(.5, km(V.pueblo, l) * 2 / 60), 0); if (viaje) b.push(['Viajes', Math.round(viaje * 2) / 2, 'viaje']);
  const usa = b.reduce((s, x) => s + x[1], 0) + FIJO; return { bloques: b, libre: Math.round((24 - usa) * 2) / 2 };
}
export const cabe = (V, h) => dia(V).libre >= h;

/* ---------- negocios ---------- */
export const locales = n => n.sitios.reduce((s, x) => s + x.n, 0);
export function beneficio(V, n, medio) {
  const L = locales(n), ger = n.ger ? .9 : lim(n.h / n.hMin, .15, 1.05), sat = n.sitios.reduce((s, x) => s + x.n * Math.min(1, (1 + (x.pob || 3e5) / 22000) / x.n), 0) / L, orden = 1 / (1 + (L - 1) * .02 / (1 + n.dir * n.dir * 1.6)), mad = lim(.12 + n.mad / 10, 0, 1);
  const b = n.base * L * n.cal * mad * ger * sat * orden * V.eco * (V.carcel && !n.ger ? .3 : 1) * (medio ? 1 : alea(.72, 1.28)); return b - (n.ger ? 1950 + L * 170 : 0) - n.dir * n.dir * 9000;
}
export const valor = n => Math.max(n.inv * .3 * locales(n), (n.med || 0) * 12 * (n.bolsa ? 11 : 2.6));
export function fundaNegocio(V, d, lugar = V.sitio || V.pueblo) {
  const T = TIPOS[d.tipo] || TIPOS.tienda, inv = lim(n0(d.inversion) || T[1], 200, 5e8), tope = inv / 11 + 1300, base = lim(n0(d.beneficio_mes) || inv / 17, 60, tope), dote = V.dotes[T[5]] ?? 45, hMin = lim(n0(d.horas_dia) || T[3], 1, 12);
  const n = { id: id(), nombre: String(d.nombre || T[0]).slice(0, 40), tipo: TIPOS[d.tipo] ? d.tipo : 'tienda', inv, base, hMin, h: 0, cal: +(.62 + dote / 230 + R() * .12).toFixed(2), mad: 0, ger: 0, dir: 0, med: 0, emp: Math.round(lim(n0(d.empleados), 0, 5e4)), sitios: [{ cod: lugar.cod, nombre: lugar.nombre, pob: lugar.pob, lat: lugar.lat, lon: lugar.lon, n: 1 }] };
  n.h = lim(Math.min(hMin, dia(V).libre), 0, 12); V.neg.push(n); V.cv.exp.unshift({ p: 'Fundador', e: n.nombre, d: V.mes, id: n.id }); titular(V, `${V.nombre} abre ${n.nombre} en ${lugar.nombre}`); momento(V, { a: lugar.nombre, t: n.nombre, x: `Abre sus puertas. ${T[0]}, inversión de ${eur(inv, 1)}.`, lat: lugar.lat, lon: lugar.lon, z: 16 }); return n;
}
export const costeLocal = (n, l) => n.inv * 1.05 * (l?.pais ? 1.6 : 1);
export const lote = n => [1, 5, 25, 100][n.dir];
export function abreLocal(V, n, l, k = 1) {
  const c = costeLocal(n, l) * k; if (c > V.cash) return 'No te llega el dinero'; if (!n.ger) return 'Antes necesitas un gerente: no puedes estar en dos sitios a la vez'; if (V.jugadas < 1) return 'No te quedan jugadas';
  V.jugadas--; V.cash -= c; const s = n.sitios.find(x => x.cod === l.cod); s ? s.n += k : n.sitios.push({ cod: l.cod, nombre: l.nombre, pob: l.pob, lat: l.lat, lon: l.lon, n: k, pais: l.pais }); n.mad = n.mad * (1 - k / locales(n)); n.emp += Math.round(k * Math.max(1, n.emp / Math.max(1, locales(n) - k))); diario(V, `${n.nombre} abre ${k > 1 ? k + ' locales' : 'local'} en ${l.nombre}`, -c); titular(V, `${n.nombre}, de ${V.nombre}, llega a ${l.nombre}`); return '';
}
export function vende(V, n) { const x = valor(n) * alea(.88, 1.05), g = Math.max(0, x - n.inv * locales(n)) * .23; V.cash += x - g; V.neg = V.neg.filter(z => z !== n); cierraExp(V, n.id); diario(V, `Vendes ${n.nombre}. Hacienda se queda ${eur(g, 1)}`, x - g); if (x > 1e5) titular(V, `${V.nombre} vende ${n.nombre} por ${eur(x, 1)}`); }

/* ---------- trabajo ---------- */
export function contrata(V, t, inicio) { if (V.trabajo) deja(V); V.trabajo = { id: id(), puesto: String(t.puesto).slice(0, 40), empresa: String(t.empresa || '').slice(0, 40), bruto: lim(n0(t.bruto) || SMI, 3000, 6e5), h: lim(Math.round(n0(t.h) || 8), 1, 12), meses: 0, lugar: t.lugar || { cod: V.pueblo.cod, nombre: V.pueblo.nombre } }; V.cv.exp.unshift({ p: V.trabajo.puesto, e: V.trabajo.empresa, d: V.mes, id: V.trabajo.id }); if (!inicio) diario(V, `Empiezas como ${V.trabajo.puesto}${V.trabajo.empresa ? ' en ' + V.trabajo.empresa : ''}`, 0); }
const cierraExp = (V, i) => { const e = V.cv.exp.find(x => x.id === i); if (e) e.h = V.mes; };
export function deja(V, echan) { if (!V.trabajo) return; cierraExp(V, V.trabajo.id); if (echan && V.trabajo.meses >= 12) V.paro = { m: Math.min(24, Math.floor(V.trabajo.meses / 3)), n: 0, base: Math.min(4900, V.trabajo.bruto / 12) }; V.trabajo = null; }
// Prestación por desempleo: 70 % de la base seis meses y luego 60 %, con mínimo y máximo aproximados
export const cobraParo = V => V.paro && !V.trabajo && V.paro.m > 0 ? Math.round(lim(V.paro.base * (V.paro.n < 6 ? .7 : .6), 560, V.hijos ? 1575 : 1225)) : 0;
// Pensión desde los 67 (o antes, con recorte): según lo cotizado, con mínimo y máximo aproximados
export const pension = V => V.jub ? Math.round(V.jub) : 0;
export function calculaPension(V) { const a = (V.cot || 0) / 12 + Math.max(0, V.edad0 - 22) * .85, media = V.cotSuma && V.cot ? V.cotSuma / V.cot : 1500, e = edad(V); return a < 15 ? 565 : lim(media * lim(.5 + (a - 15) * .0238, .5, 1) * (e < 67 ? 1 - (67 - e) * .07 : 1), 880, 3270) * .92; }
export function jubila(V) { if (V.jub || edad(V) < 63) return; if (V.trabajo) deja(V); V.jub = calculaPension(V); V.paro = null; diario(V, `Te jubilas con ${eur(V.jub)} al mes`, 0, 'ok'); momento(V, { a: `${edad(V)} años`, t: 'Jubilación', x: `${eur(V.jub)} al mes y todo el tiempo por delante.`, lat: V.pueblo.lat, lon: V.pueblo.lon, z: 15 }); }
export const experiencia = (V, area) => V.cv.exp.reduce((s, e) => { const j = EMPLEOS.find(x => x[0] === e.p); return s + (!area || j?.[1] === area ? (e.h ?? V.mes) - e.d : 0); }, 0) + (V.edad0 - 18) * 5;
export function ofertas(V, cerca = [], txt = '') { // tres anuncios creíbles
  const xp = experiencia(V), ok = EMPLEOS.filter(e => (!V.jub || e[6] < 5) && e[4] <= V.estudios + (R() < .15) && e[5] <= xp + 6 && e[0] !== V.trabajo?.puesto), l = []; while (l.length < 3 && ok.length) l.push(ok.splice(Math.floor(R() ** 1.25 * ok.length * .999), 1)[0]);
  const m = Math.max(...ok.map(e => e[3]), 0), top = ok.find(e => e[3] === m); if (top && R() < .5) l[2] = top;
  const lla = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase(), pal = lla(txt).split(/[^a-z]+/).filter(p => p.length > 4 && !/^(busca|trabaj|quier|emple|encontr)/.test(p)), pido = EMPLEOS.find(e => pal.some(p => lla(e[0]).split(/[^a-z]+/).some(q => q.length > 4 && q.slice(0, 6) === p.slice(0, 6)))); if (pido) { const k = l.indexOf(pido); if (k > 0) l.splice(k, 1); if (k) l.unshift(pido); l.length = Math.min(3, l.length); }
  return l.map(e => { const lugar = R() < .45 && cerca.length ? uno(cerca) : V.pueblo, f = V.pueblo.sal || lim(PROV[V.pueblo.cod.slice(0, 2)]?.[2] / 13, .92, 1.16); return { puesto: e[0], empresa: uno(EMPRESAS[e[1]] || EMPRESAS.negocios), bruto: Math.max(e[6] >= 7 ? SMI * (V.pueblo.sal ? V.pueblo.sal * .85 : 1) : 0, Math.round(alea(e[2], e[3]) * f / 100) * 100), h: e[6], dif: (edad(V) > 60 ? .4 : edad(V) > 54 ? .65 : 1) * lim(.82 - (e[2] - 17000) / 90000 + Math.min(.2, xp / 300) - (e[4] > V.estudios ? .45 : 0), .08, .93), lugar: { cod: lugar.cod, nombre: lugar.nombre, lat: lugar.lat, lon: lugar.lon } }; });
}

/* ---------- vocaciones ---------- */
export const peldano = v => (PELDANOS[v.area] || PELDANOS._)[v.niv];
export function empiezaVoc(V, d) { const area = AREAS[d.area] ? d.area : 'arte', ya = V.voc.find(v => v.area === area); if (ya) { ya.prac = Math.min(100, ya.prac + 15); return ya; } const v = { id: id(), nombre: String(d.nombre || AREAS[area]).slice(0, 30), area, niv: 0, prac: 10, h: 0 }; v.h = lim(Math.min(n0(d.horas_dia) || 2, dia(V).libre), 0, 8); V.voc.push(v); return v; }
export function probSalto(V, v) { let p = SALTO[v.niv] || 0; const d = V.dotes[v.area], e = edad(V); p *= (d / 50) ** (1 + v.niv * .55); p *= 1 + Math.min(1, V.fama / 100); if (v.area === 'deporte') p *= e > 34 ? 0 : e > 29 ? .15 : e > 24 ? .45 : e > 20 ? .8 : 1; return lim(p * .8 ** (v.f || 0), 0, .95); }
export function salta(V, v) { // presentarse: casting, prueba, concurso
  if (v.prac < 100) return null; const p = probSalto(V, v), ok = R() < p; v.prac = ok ? 0 : 45; v.f = ok ? 0 : (v.f || 0) + 1; if (ok) { v.niv++; if (v.niv > 1) momento(V, { a: v.nombre, t: peldano(v), x: v.niv >= 5 ? 'De cada cien mil que empiezan, llega uno.' : v.niv >= 3 ? 'Casi nadie llega a este escalón.' : 'Un escalón más.', lat: v.niv >= 4 ? 40.42 : V.pueblo.lat, lon: v.niv >= 4 ? -3.69 : V.pueblo.lon, z: v.niv >= 4 ? 13 : 15 }); V.fama = lim(V.fama + v.niv * 2.4, 0, 100); V.animo = lim(V.animo + 16, 0, 100); diario(V, `${v.nombre}: ${peldano(v)}`, 0); titular(V, v.niv >= 5 ? `${V.nombre} alcanza la cima: ${peldano(v).toLowerCase()}` : `${V.nombre} da un paso en ${AREAS[v.area].toLowerCase()}: ${peldano(v).toLowerCase()}`); V.cv.hab = [...new Set([...V.cv.hab, `${v.nombre} (${peldano(v).toLowerCase()})`])].slice(-8); } else { V.animo = lim(V.animo - 7, 0, 100); diario(V, `${v.nombre}: esta vez no`, 0); } return { ok, p };
}

/* ---------- dinero ---------- */
export const economia = V => V.eco > 1.09 ? ['En auge', 'Se vende más y los negocios ganan más de lo normal.', 1] : V.eco > 1.025 ? ['Creciendo', 'Buen momento para abrir o ampliar.', 1] : V.eco > .965 ? ['Estable', 'Ni ayuda ni estorba.', 0] : V.eco > .89 ? ['Floja', 'Los negocios ganan algo menos. Cuidado con las deudas.', -1] : ['En crisis', 'Se vende poco. Quien tiene efectivo compra barato.', -1];
export const deuda = V => V.deudas.reduce((s, d) => s + d.pend, 0);
export const patrimonio = V => V.cash + V.fondo + V.cripto + (V.otros || 0) + V.neg.reduce((s, n) => s + valor(n), 0) + V.prop.reduce((s, p) => s + p.valor, 0) - deuda(V);
export function percentil(x) { for (let i = 1; i < RIQUEZA.length; i++) { const [a, p] = RIQUEZA[i - 1], [b, q] = RIQUEZA[i]; if (x <= b) { if (x <= a) return p; const f = a > 1e5 ? Math.log(x / a) / Math.log(b / a) : (x - a) / (b - a); return q > 99 ? 100 - (100 - p) * Math.pow((100 - q) / (100 - p), f) : p + (q - p) * f; } } return 99.9999999; }
export const vivienda = V => V.casa.tipo === 'padres' ? 0 : V.casa.tipo === 'habitacion' ? Math.round(V.pueblo.alq * 24) : V.casa.tipo === 'alquiler' ? Math.round(V.pueblo.alq * 52) : 140;
export function cuentas(V) { // lo que entra y sale cada mes
  const e = [], s = []; if (V.trabajo && !V.carcel) e.push(['Nómina: ' + V.trabajo.puesto, netoDe(V, V.trabajo.bruto) / 12]);
  if (cobraParo(V)) e.push(['Paro', cobraParo(V)]); if (V.jub) e.push(['Pensión', V.jub]); let bruto = 0; for (const n of V.neg) { const b = beneficio(V, n, 1); bruto += b; (b >= 0 ? e : s).push([n.nombre, Math.abs(b)]); } for (const v of V.voc) if (PAGA[v.niv] && v.h) e.push([v.nombre, paga(V, v, 1)]); for (const p of V.prop) if (p.alq) e.push(['Alquiler: ' + p.nombre, p.alq * .9]);
  if (bruto > 0) s.push(['Impuestos y autónomos', impNeg(bruto)]); const v = vivienda(V); if (v) s.push([{ habitacion: 'Habitación', alquiler: 'Alquiler de casa', propia: 'IBI y comunidad' }[V.casa.tipo], v]); s.push(['Gastos de vida (' + VIDA[V.nivel][0].toLowerCase() + ')', VIDA[V.nivel][1] * (V.pueblo.vida || 1) * (V.casa.tipo === 'padres' ? .55 : 1)]); if (V.hijos) s.push(['Familia', V.hijos * 340]); for (const d of V.deudas) s.push([d.nombre, Math.min(d.cuota, d.pend * 1.01)]);
  return { e, s, saldo: e.reduce((a, x) => a + x[1], 0) - s.reduce((a, x) => a + x[1], 0) };
}
const impNeg = b => b < 1200 ? 88 + b * .06 : b < 5000 ? 300 + b * .15 : 560 + b * .235;
const paga = (V, v, medio) => PAGA[v.niv] * Math.min(1, v.h / 3) * (medio ? 1 : alea(.4, 1.6)) * (v.niv > 3 ? .56 : .8);
export const prestable = V => { const c = cuentas(V), ing = c.e.reduce((s, x) => s + x[1], 0), pagos = V.deudas.reduce((s, d) => s + d.cuota, 0); return Math.max(0, Math.round((ing * .35 - pagos) * 52 / 500) * 500); };
export function presta(V, x, nombre = 'Préstamo', tin = .078, meses = 72) { const r = tin / 12, cu = x * r / (1 - (1 + r) ** -meses); V.deudas.push({ id: id(), nombre, pend: x, cuota: cu, r }); }
export const pisoTuyo = V => ({ m2: 70, precio: Math.round(V.pueblo.venta * 70 / 1000) * 1000 });
export function compraPiso(V, m2, vivir) { const p = Math.round(V.pueblo.venta * m2), ent = p * .3; if (V.cash < ent) return `Necesitas ${eur(ent)} para la entrada y los gastos`; const c = cuentas(V), ing = c.e.reduce((s, x) => s + x[1], 0), h = p * .8, cu = h * .0027 / (1 - 1.0027 ** -300); if (cu + V.deudas.reduce((s, d) => s + d.cuota, 0) > ing * .38) return `El banco dice que no: la cuota serían ${eur(cu)} al mes`; V.cash -= ent; const z = V.pueblo.zonas?.length ? ' en ' + uno(V.pueblo.zonas) : ''; V.prop.push({ id: id(), nombre: `Piso de ${m2} m²${z}`, valor: p, alq: vivir ? 0 : Math.round(V.pueblo.alq * m2), lat: V.pueblo.lat, lon: V.pueblo.lon, cod: V.pueblo.cod }); V.deudas.push({ id: id(), nombre: 'Hipoteca', pend: h, cuota: cu, r: .0027 }); if (vivir) V.casa = { tipo: 'propia' }; diario(V, `Compras un piso en ${V.pueblo.nombre}`, -ent); titular(V, `${V.nombre} firma su piso en ${V.pueblo.nombre}`); momento(V, { a: V.pueblo.nombre, t: 'Las llaves son tuyas', x: `${m2} m²${z}. Quedan 300 cuotas.`, lat: V.pueblo.lat, lon: V.pueblo.lon, z: 17 }); return ''; }

/* ---------- memoria ---------- */
export function diario(V, x, din, t) { V.diario.unshift({ m: V.mes, x: String(x).slice(0, 240), d: Math.round(din || 0), t }); if (V.diario.length > 90) V.diario.pop(); }
export function titular(V, x) { V.tit.unshift({ m: V.mes, t: Date.now(), x: x.slice(0, 110) }); if (V.tit.length > 8) V.tit.pop(); }

/* ---------- consecuencias: la IA propone y el motor pone los límites ---------- */
// Si una cosa te deja en negativo, lo que falta va a la tarjeta
export function cubre(V) { if (V.cash >= 0) return; const x = -V.cash; V.cash = 0; const t = V.deudas.find(d => d.nombre === 'Tarjeta'); if (t) { t.pend += x; t.cuota = t.pend * .045; } else V.deudas.push({ id: id(), nombre: 'Tarjeta', pend: x, cuota: x * .045 + 10, r: .017 }); }
export function aplica(V, ef = {}, libre) { const c = aplica0(V, ef, libre); cubre(V); return c; }
function aplica0(V, ef, libre) {
  const pat = Math.max(2000, patrimonio(V)), c = []; let x = n0(ef.din); if (!libre) x = lim(x, -Math.max(600, pat * .6), Math.max(2500, pat * .22)); if (x) { V.cash += x; c.push([x > 0 ? '+' + eur(x, 1) : eur(x, 1), x > 0]); }
  if (Array.isArray(ef.muda) && ef.muda[0] !== V.pueblo.cod && (ef.muda[5] || PROV[String(ef.muda[0]).slice(0, 2)])) { const vj = V.pueblo, q = vj.nombre; V.pueblo = hazPueblo(ef.muda); if (V.casa.tipo === 'padres' || V.casa.tipo === 'propia') V.casa = { tipo: 'habitacion' }; if (V.trabajo && !ef.trabajo && km(V.trabajo.lugar?.lat != null ? V.trabajo.lugar : vj, V.pueblo) > 60) deja(V); c.push(['Te mudas a ' + V.pueblo.nombre, 1]); momento(V, { a: 'Nueva dirección', t: V.pueblo.nombre, x: `Dejas ${q}. ${V.pueblo.pob.toLocaleString('es')} habitantes y todo por conocer.`, lat: V.pueblo.lat, lon: V.pueblo.lon, z: 15 }); }
  for (const [k, n] of [['animo', 'ánimo'], ['salud', 'salud'], ['fama', 'fama']]) { let v = lim(n0(ef[k]), -35, k === 'fama' ? 6 : 25); if (v) { V[k] = lim(V[k] + v, 0, 100); c.push([(v > 0 ? '+' : '−') + Math.abs(Math.round(v)) + ' ' + n, v > 0]); } }
  if (n0(ef.ley)) { const v = lim(n0(ef.ley), -30, 40); V.ley = lim(V.ley + v, 0, 100); c.push([v > 0 ? 'La policía te mira más' : 'Menos líos con la ley', v < 0]); }
  if (n0(ef.deuda) > 0) { const d = lim(n0(ef.deuda), 50, Math.max(3000, pat * .8)); presta(V, d, 'Deuda', .09, 60); c.push(['Debes ' + eur(d, 1), 0]); }
  if (ef.deja_trabajo && V.trabajo) { c.push(['Dejas de ser ' + V.trabajo.puesto, 0]); deja(V, ef.deja_trabajo === 'echan'); if (cobraParo(V)) c.push([`Paro: ${eur(cobraParo(V))} al mes, ${V.paro.m} meses`, 1]); }
  if (ef.trabajo?.puesto) { const h = lim(n0(ef.trabajo.horas_dia) || 8, 1, 12), j = { ...ef.trabajo, h, bruto: lim(n0(ef.trabajo.bruto) || SMI, 3000, Math.max(26000 * (V.pueblo.sal || 1), (V.trabajo?.bruto || SMI) * 1.8)) }; contrata(V, j); c.push([`${V.trabajo.puesto}, ${eur(V.trabajo.bruto)} al año`, 1]); }
  if (ef.negocio?.nombre || ef.negocio?.tipo) { const n = fundaNegocio(V, ef.negocio); c.push([`Abres ${n.nombre}`, 1]); }
  if (ef.vocacion?.area) { const v = empiezaVoc(V, ef.vocacion); c.push([`${v.nombre}: ${peldano(v).toLowerCase()}`, 1]); }
  if (n0(ef.practica) && V.voc.length) { const v = V.voc.reduce((a, b) => b.h > a.h ? b : a); v.prac = lim(v.prac + lim(n0(ef.practica), -30, 40), 0, 100); c.push([(ef.practica > 0 ? 'Mejoras en ' : 'Pierdes ritmo en ') + v.nombre, ef.practica > 0]); }
  if (n0(ef.mejora_negocio) && V.neg.length) { const n = V.neg.find(n => ef.cual && n.nombre.toLowerCase().includes(String(ef.cual).toLowerCase())) || V.neg[0], p = lim(n0(ef.mejora_negocio), -30, 25) / 100 * (n0(ef.mejora_negocio) > 0 && n.cal > 1 ? .5 : 1); n.cal = lim(n.cal * (1 + p), .2, 2.2); c.push([`${n.nombre} va ${p > 0 ? 'mejor' : 'peor'}`, p > 0]); }
  if (n0(ef.estudios)) { V.estudios = Math.max(V.estudios, lim(Math.round(ef.estudios), 0, 4)); c.push(['Más formación', 1]); } if (ef.cv) { V.cv.for.unshift({ x: String(ef.cv).slice(0, 80), a: anyo(V.mes) }); V.cv.for = V.cv.for.slice(0, 10); c.push(['Nueva línea en el currículum', 1]); }
  if (ef.relacion?.nombre) { const g = { nombre: String(ef.relacion.nombre).slice(0, 30), que: String(ef.relacion.que || 'amistad').split(/[,.;(]/)[0].trim().toLowerCase().slice(0, 28) }; V.gente = [g, ...V.gente.filter(x => x.nombre !== g.nombre)].slice(0, 9); c.push([`${g.nombre}: ${g.que}`, !/enemig|ex\b/.test(g.que)]); } if (ef.hijo) { V.hijos = Math.min(6, V.hijos + 1); c.push(['Nace tu hijo', 1]); }
  if (n0(ef.carcel) > 0) { const m = lim(Math.round(ef.carcel), 1, 60); V.carcel += m; if (V.trabajo) deja(V); c.push([`${m} meses de cárcel`, 0]); titular(V, `${V.nombre} entra en prisión`); momento(V, { a: fecha(V.mes), t: `${m} meses`, x: 'Ingresas en prisión. Fuera, el mundo sigue sin ti.', mal: 1, lat: V.pueblo.lat, lon: V.pueblo.lon, z: 14 }); }
  return c;
}
export function elige(V, p, k) { // p: propuesta de la IA, k: camino elegido
  const o = p.caminos[k], co = Math.max(0, n0(o.coste)); if (co > V.cash) return { error: `Te faltan ${eur(co - V.cash)}` }; V.cash -= co; const m = lim(Math.round(n0(o.meses)), 0, 48), pr = lim(n0(o.prob), 3, 96); if (co) diario(V, p.titulo + ': ' + o.t, -co);
  if (m > 0) { V.marcha.push({ lugar: p.lugar, id: id(), n: p.titulo, t: o.t, q: m, m, pr, ok: o.ok, mal: o.mal }); if (V.marcha.length > 5) V.marcha.shift(); return { espera: m }; } V.sitio = p.lugar; const z = resuelve(V, p.titulo, pr, o.ok, o.mal); delete V.sitio; return z;
}
function resuelve(V, tit, pr, ok, mal) { const d = Math.ceil(R() * 100), bien = d <= pr, r = (bien ? ok : mal) || {}; const c = aplica(V, r.ef); diario(V, r.x || tit, n0(r.ef?.din), bien ? 'ok' : 'mal'); return { bien, d, pr, x: r.x, c, tit }; }

/* ---------- pasa un mes ---------- */
export function mes(V) {
  V.mes++; const c = cuentas(V), antes = V.cash; let din = 0; V.eco = lim(V.eco + alea(-.022, .022) + (1 - V.eco) * .03, .78, 1.2);
  if (V.trabajo && !V.carcel) { din += netoDe(V, V.trabajo.bruto) / 12; V.trabajo.meses++; V.cot = (V.cot || 0) + 1; V.cotSuma = (V.cotSuma || 0) + V.trabajo.bruto / 12; if (V.trabajo.meses % 12 === 0) V.trabajo.bruto *= 1.012; } else if (V.neg.some(n => n.med > 1300) && !V.jub) { V.cot = (V.cot || 0) + 1; V.cotSuma = (V.cotSuma || 0) + 1450; }
  if (cobraParo(V)) { din += cobraParo(V); V.paro.m--; V.paro.n++; } if (V.jub) din += V.jub; else if (edad(V) >= 67 && !V.carcel) jubila(V);
  let b = 0; for (const n of V.neg) { const x = beneficio(V, n); b += x; n.med = n.mad ? n.med * .8 + x * .2 : x; n.mad++; const obj = (n.ger ? .95 : lim(n.h / n.hMin, .3, 1.1)) * (.75 + (V.dotes[TIPOS[n.tipo][5]] ?? 45) / 180); n.cal = lim(n.cal + (obj - n.cal) * .03 + alea(-.012, .012), .2, 2.2); if (n.tipo === 'almacen') V.ley = lim(V.ley + 2.2, 0, 100); } if (b > 0) b -= impNeg(b); din += b;
  for (const v of V.voc) { din += PAGA[v.niv] && v.h ? paga(V, v) : 0; v.prac = lim(v.prac + v.h * (.55 + V.dotes[v.area] / 90) * [1.9, 1.9, 1.5, .8, .45, .25, .14, 0][v.niv] - (v.h ? 0 : 2), 0, 100); if (v.niv > 3 && R() < .0045 * (v.niv - 3) * (v.h > 3 ? .6 : 1.6)) { v.niv--; v.prac = 30; diario(V, `${v.nombre}: pasas de moda y bajas a ${peldano(v).toLowerCase()}`, 0, 'mal'); } if (v.area === 'deporte' && edad(V) > 34 && v.niv > 2 && R() < .05) { v.niv--; diario(V, `La edad pesa en el rendimiento. Bajas a: ${peldano(v).toLowerCase()}`, 0); } }
  for (const p of V.prop) { if (p.alq && R() > .04) din += p.alq * .9; p.valor *= 1 + alea(-.0045, .0072); }
  din -= vivienda(V) + VIDA[V.nivel][1] * (V.pueblo.vida || 1) * (V.casa.tipo === 'padres' ? .55 : 1) * (V.carcel ? .1 : 1) + V.hijos * 340;
  for (const d of V.deudas) { const i = d.pend * d.r, q = Math.min(d.cuota, d.pend + i); din -= q; d.pend += i - q; } V.deudas = V.deudas.filter(d => d.pend > 1);
  const rotas = pasaMercado(V); V.aCero = rotas.length; for (const p of rotas) { diario(V, `Forex: tu apuesta en ${ACTIVOS[p.par].n.toLowerCase()} por ${p.lev} se queda a cero`, -p.perdido, 'mal'); V.animo = lim(V.animo - 4, 0, 100); } V.cash += din;
  if (V.cash < 0) { cubre(V); V.animo = lim(V.animo - 3, 0, 100); const T = V.deudas.find(d => d.nombre === 'Tarjeta'); if (T.pend > 9000 + Math.max(0, patrimonio(V)) * .5) quiebra(V); }
  const D = dia(V), curra = 24 - D.libre - V.dormir - FIJO, e = edad(V); const meta = 93 - Math.max(0, e - 30) * .75 - (curra > 13 ? 34 : curra > 11 ? 16 : curra > 9.5 ? 5 : 0) - (V.dormir < 6 ? 30 : V.dormir < 7 ? 12 : 0) - (V.nivel ? 0 : 5); V.salud = lim(V.salud + (meta - V.salud) * .03 + alea(-.6, .6), 0, 100);
  const obj = 48 + Math.min(D.libre, 6) * 4 + VIDA[V.nivel][2] + Math.min(8, V.fama / 9) + (V.gente.some(g => /pareja/.test(g.que)) ? 6 : 0) - (V.carcel ? 35 : 0) - (V.casa.tipo === 'padres' && e > 28 ? 8 : 0) - (D.libre < 0 ? 15 : 0); V.animo = lim(V.animo + (obj - V.animo) * .12, 0, 100); V.fama = Math.max(0, V.fama - (V.fama > 25 ? .25 : .05)); V.ley = Math.max(0, V.ley - .8);
  if (V.carcel) V.carcel--; else if (V.ley > 25 && R() < (V.ley - 20) / 900 && !V.pend.some(p => p.id === 'juicio')) V.pend.push({ id: 'juicio', m: V.mes });
  const res = []; for (const m of V.marcha) m.q--; for (const m of V.marcha.filter(m => m.q <= 0)) { V.sitio = m.lugar; res.push(resuelve(V, m.n, m.pr, m.ok, m.mal)); delete V.sitio; } V.marcha = V.marcha.filter(m => m.q > 0);
  V.jugadas = Math.min(MAX_JUGADAS, V.jugadas + 1); V.hist.push(Math.round(patrimonio(V))); if (V.hist.length > 720) V.hist.shift();
  for (const q of (V.cola || []).filter(q => q.m <= V.mes)) if (V.pend.length < 5) { V.cola = V.cola.filter(x => x !== q); if (!V.carcel) V.pend.push({ id: q.id, m: V.mes, k: Math.round(R() * 1e6) }); }
  V.calma = V.pend.length || V.marcha.length ? 0 : (V.calma || 0) + 1; if ((R() < .4 || V.calma > 3) && V.pend.length < 3) { const ev = sortea(V); if (ev) V.pend.push(ev); }
  if (V.mes % 12 === 0 && V.hist.length > 12) { const h = V.hist.slice(-13), b = h[12], a = h[0], y = anyo(V.mes) - 1, l = (V.logros || []).filter(x => x.m > V.mes - 13).length; V.anual = { y, a, b, l, mejor: V.diario.filter(d => d.m > V.mes - 13 && d.m <= V.mes && d.d > 0).sort((p, q) => q.d - p.d)[0] || null, peor: V.diario.filter(d => d.m > V.mes - 13 && d.m <= V.mes && d.d < 0).sort((p, q) => p.d - q.d)[0] || null }; V.jugadas = Math.min(MAX_JUGADAS, V.jugadas + 1); }
  hitos(V); if (muere(V, e)) V.fin = { edad: e, mes: V.mes, pat: Math.round(patrimonio(V)) }; return { din: V.cash - antes, res };
}
function hitos(V) { const p = patrimonio(V); for (const h of [1e5, 1e6, 1e7, 1e8, 1e9, 1e10, 1e11]) if (p >= h && !V.vistos['h' + h]) { V.vistos['h' + h] = 1; if (V.pat0 < h) { titular(V, `${V.nombre} pasa de ${eur(h, 1)}`); momento(V, { a: 'Tu patrimonio', num: h, t: eur(h, 1), x: h < 1e6 ? 'Hace falta mucho tiempo para llegar aquí.' : h < 1e8 ? `Ya tienes más que el ${percentil(h).toFixed(1).replace('.', ',')} % de los hogares del país.` : 'A esta altura quedan muy pocos nombres.', lat: h < 1e7 ? V.pueblo.lat : 40.42, lon: h < 1e7 ? V.pueblo.lon : -3.69, z: h < 1e6 ? 15 : h < 1e7 ? 13 : 11 }); diario(V, `Tu patrimonio pasa de ${eur(h, 1)}`, 0, 'ok'); } } }
function quiebra(V) { for (const n of V.neg) V.cash += valor(n) * .5; for (const n of V.neg) cierraExp(V, n.id); V.neg = []; for (const p of V.prop) V.cash += p.valor * .7; V.prop = []; if (V.casa.tipo === 'propia') V.casa.tipo = 'habitacion'; let q = V.cash + V.fondo + V.cripto + (V.otros || 0); vacia(V); for (const d of V.deudas) { const x = Math.min(q, d.pend); q -= x; } V.deudas = []; V.cash = Math.max(300, q); V.animo = lim(V.animo - 30, 0, 100); V.fama = lim(V.fama - 5, 0, 100); diario(V, 'Concurso de acreedores: se liquidan tus bienes y se cancela el resto de la deuda', 0, 'mal'); titular(V, `${V.nombre} se declara en concurso de acreedores`); momento(V, { a: fecha(V.mes), t: 'Todo a cero', x: 'Se liquida lo que tenías y se cancela la deuda. Mucha gente ha empezado de nuevo desde aquí.', mal: 1, lat: V.pueblo.lat, lon: V.pueblo.lon, z: 15 }); }
function muere(V, e) { if (V.salud <= 0) return R() < .25; if (e < 65) return false; return R() < ((e - 60) / 38) ** 3.4 * .019 * (1.7 - V.salud / 100); }
export function hereda(V, f) { const p = Math.max(0, patrimonio(V)), imp = p > 1e6 ? .2 : p > 1e5 ? .08 : .01, x = p * (1 - imp) * .8; const N = nace({ ...f, dinero: x, mes: V.mes, pueblo: V.pueblo, casa: V.casa.tipo === 'propia' ? 'habitacion' : 'padres', gen: V.gen + 1, antes: [...V.antes, { n: V.nombre, e: V.fin.edad, p: Math.round(p) }].slice(-6) }); for (const a in N.dotes) N.dotes[a] = Math.round(lim(N.dotes[a] * .6 + V.dotes[a] * .45, 2, 99)); N.sm = V.sm; N.fama = V.fama * .4; N.tit = V.tit; return N; }

/* ---------- lo que te pasa ---------- */
const cosas = V => ({ V, jubila, pension: calculaPension(V), mm: V.mes % 12, e: edad(V), p: patrimonio(V), n: V.neg[0], uno: V.neg.length ? uno(V.neg) : null, escala: x => Math.round(x * Math.max(1, Math.sqrt(Math.max(0, patrimonio(V)) / 30000)) / 10) * 10 });
const SOLO_ES = new Set(['renta', 'mesa', 'jurado', 'curso', 'loteria', 'casaTia', 'hacienda', 'huelga', 'jubilacion', 'pueblo']);
export function sortea(V) { if (V.carcel) return null; const C = cosas(V), l = EVENTOS.filter(e => e.id !== 'juicio' && !e.solo && !(V.pueblo.cc && SOLO_ES.has(e.id)) && (V.vistos[e.id] || -99) < V.mes - (e.cada || 40) && (!e.si || e.si(C))); if (!l.length) return null; const nuevos = l.filter(e => V.vistos[e.id] == null), e = uno(nuevos.length && R() < .8 ? nuevos : l); V.vistos[e.id] = V.mes; return { id: e.id, m: V.mes, k: Math.round(R() * 1e6), n: C.uno?.id }; }
export function pintaEvento(V, p) { if (p.ia) return p.ia; const e = EVENTOS.find(x => x.id === p.id); if (!e) return null; const C = cosas(V); C.uno = V.neg.find(n => n.id === p.n) || V.neg[0]; if (e.si && e.id !== 'juicio' && !e.si(C)) return null; C.k = p.k; return e.haz(C); }
export function contesta(V, p, i) { const e = pintaEvento(V, p), o = e?.op[i]; if (!o) return null; if (o.coste > V.cash) return { error: `Te faltan ${eur(o.coste - V.cash)}` }; V.pend = V.pend.filter(x => x !== p); if (o.coste) V.cash -= o.coste; const bien = R() * 100 < (o.prob ?? 100), r = bien ? o.ok : o.mal; if (r.haz) r.haz(V); if (r.tras) (V.cola ||= []).push({ id: r.tras[0], m: V.mes + r.tras[1] }); const g = n0(r.ef?.din), ne = g > 3000 ? Math.round(3000 + (g - Math.max(3000, o.coste || 0)) * .45 + Math.max(0, (o.coste || 0) - 3000)) : g, c = aplica(V, r.ef && { ...r.ef, din: ne }, true); diario(V, r.x, ne - (o.coste || 0), bien ? 'ok' : 'mal'); return { bien, x: r.x, c, pr: o.prob }; }

/* ---------- reloj ---------- */
export function alDia(V, now = Date.now()) { const k = Math.floor((now - V.t) / HORA); if (k <= 0 || V.fin) return null; const n = Math.min(k, TOPE_AUSENCIA); V.t = k > TOPE_AUSENCIA ? now : V.t + k * HORA; let din = 0, h = 0; const res = []; for (; h < n && !V.fin; h++) { const r = mes(V); din += r.din; res.push(...r.res); } return { n: h, din, res, pausa: k > TOPE_AUSENCIA }; }
export function recargaSaltos(V, d) { if (V.diaSalto === d) return 0; V.diaSalto = d; const a = V.saltos; V.saltos = Math.min(8, V.saltos + 3); return V.saltos - a; }
// Marca de cada vida. Las antiguas no la tienen: se saca de sus talentos, que no cambian nunca
const marca = V => 'a' + [...JSON.stringify([V.edad0, V.mes0, V.gen, V.gusta, Object.entries(V.dotes || {}).sort()])].reduce((h, c) => Math.imul(h ^ c.charCodeAt(0), 16777619) >>> 0, 2166136261).toString(36);
export const repara = V => V && V.v === 1 && V.pueblo && Array.isArray(V.neg) ? (V.vid ||= marca(V), Object.keys(AREAS).forEach(a => V.dotes[a] ??= Math.round(lim(campana(44, 19), 2, 99))), V) : null;

/* ---------- resumen para la IA ---------- */
export function retrato(V) { const D = dia(V), g = { e: 'el', a: 'ella' }; return `${V.nombre}, ${edad(V)} años (${V.el === 'a' ? 'mujer' : V.el === 'o' ? 'hombre' : 'género neutro'}). Vive en ${V.pueblo.nombre} (${V.pueblo.prov}${V.pueblo.cc ? ', fuera de España: adapta leyes, costumbres, empresas y precios a ese país, siempre en euros' : ''}, ${V.pueblo.pob} hab.), ${({ padres: 'con sus padres', habitacion: 'en una habitación alquilada', alquiler: 'de alquiler', propia: 'en su propio piso' })[V.casa.tipo]}. ${fecha(V.mes)}. Estudios nivel ${V.estudios}/4. ${V.jub ? 'Con pensión de jubilación.' : cobraParo(V) ? 'Cobra el paro.' : ''} ${V.trabajo ? `Trabaja de ${V.trabajo.puesto}${V.trabajo.empresa ? ' en ' + V.trabajo.empresa : ''}, ${Math.round(V.trabajo.bruto)} € brutos al año, ${V.trabajo.h} h al día.` : 'Sin empleo.'} Efectivo ${Math.round(V.cash)} €. Patrimonio ${Math.round(patrimonio(V))} €. Deudas ${Math.round(deuda(V))} €. Salud ${Math.round(V.salud)}, ánimo ${Math.round(V.animo)}, fama ${Math.round(V.fama)}, riesgo legal ${Math.round(V.ley)}. Horas libres al día: ${D.libre}. Negocios: ${V.neg.map(n => `${n.nombre} (${TIPOS[n.tipo][0]}, ${locales(n)} locales, ${Math.round(n.med)} €/mes${n.ger ? ', con gerente' : ''})`).join('; ') || 'ninguno'}. Vocaciones: ${V.voc.map(v => `${v.nombre} (${peldano(v)})`).join('; ') || 'ninguna'}. Gente: ${V.gente.map(x => x.nombre + ' (' + x.que + ')').join(', ') || 'nadie destacado'}. Le gusta: ${V.gusta || 'no lo ha dicho'}. Últimas cosas: ${V.diario.slice(0, 6).map(d => d.x).join(' | ') || 'acaba de empezar'}.`; }
