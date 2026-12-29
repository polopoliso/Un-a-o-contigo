// Metas de vida: siempre hay tres en marcha (cerca, lejos y muy lejos). f devuelve de 0 a 1.
import { patrimonio, cuentas, dia, deuda, locales, edad, percentil } from './motor.js';
import { TIPOS } from './datos.js';
const p = (a, b) => Math.max(0, Math.min(1, a / b)), maxV = V => Math.max(0, ...V.voc.map(v => v.niv)), sitios = V => new Set(V.neg.flatMap(n => n.sitios.map(s => s.cod))), prov = V => new Set([...sitios(V)].map(c => String(c).slice(0, 2)).filter(c => /^\d\d$/.test(c))), locs = V => V.neg.reduce((s, n) => s + locales(n), 0), gana = V => { const c = cuentas(V); return c.saldo; }, sinT = V => V.trabajo ? 0 : 1;
export const METAS = [
  ['colchon', 1, 'Un colchón', 'Guarda dinero para seis meses de gastos', V => p(V.cash + V.fondo, cuentas(V).s.reduce((s, x) => s + x[1], 0) * 6)],
  ['diez', 1, 'Los primeros 10.000 €', 'Llega a ese patrimonio', V => p(patrimonio(V), 1e4)],
  ['propio', 1, 'Algo tuyo', 'Pon en marcha tu primer negocio', V => V.neg.length ? 1 : 0],
  ['vocacion', 1, 'Descubrir qué se te da bien', 'Sube un escalón en cualquier vocación', V => p(maxV(V) + Math.max(0, ...V.voc.map(v => v.prac)) / 101, 1)],
  ['sueldo', 1, 'Un sueldo decente', 'Cobra 26.000 € al año o más', V => p(V.trabajo?.bruto || 0, 26000)],
  ['animo', 1, 'Estar bien', 'Ánimo por encima de 82', V => p(V.animo, 82)],
  ['circulo', 1, 'No hacerlo en solitario', 'Ten a cuatro personas en tu vida', V => p(V.gente.filter(g => !/ex\b|enemig/.test(g.que)).length, 4)],
  ['titulo', 1, 'Aprender algo nuevo', 'Suma dos formaciones a tu currículum', V => p(V.cv.for.length, 3)],
  ['independencia', 1, 'Tu propia puerta', 'Vive fuera de casa de tus padres con saldo positivo', V => V.casa.tipo === 'padres' ? 0 : gana(V) > 0 ? 1 : .5],
  ['indexado', 1, 'Que el dinero trabaje', 'Ten 5.000 € invertidos', V => p(V.fondo, 5000)],
  ['gerente', 2, 'Que funcione sin ti', 'Un negocio rentable en manos de un gerente', V => Math.max(0, ...V.neg.map(n => n.ger && n.med > 0 ? 1 : n.med > 2100 ? .6 : .2))],
  ['tres', 2, 'Tres persianas', 'Suma tres locales abiertos', V => p(locs(V), 3)],
  ['llaves', 2, 'Las llaves', 'Compra tu primera vivienda', V => V.prop.length ? 1 : p(V.cash, V.pueblo.venta * 21) * .95],
  ['cien', 2, 'Seis cifras', 'Llega a 100.000 € de patrimonio', V => p(patrimonio(V), 1e5)],
  ['oficio', 2, 'Vivir de lo tuyo', 'Llega al tercer escalón de una vocación', V => p(maxV(V), 3)],
  ['mes5', 2, 'Cinco mil al mes', 'Que te queden 5.000 € limpios cada mes', V => p(gana(V), 5000)],
  ['mapa3', 2, 'Salir del pueblo', 'Abre en tres municipios distintos', V => p(sitios(V).size, 3)],
  ['sectores', 2, 'No todo en la misma cesta', 'Negocios en tres sectores distintos', V => p(new Set(V.neg.map(n => TIPOS[n.tipo][5])).size, 3)],
  ['tiempo', 2, 'Dueño de tu tiempo', 'Nueve horas libres al día y saldo positivo', V => gana(V) > 0 ? p(dia(V).libre, 9) : p(dia(V).libre, 9) * .5],
  ['casero', 2, 'Dos alquileres', 'Ten dos viviendas alquiladas', V => p(V.prop.filter(x => x.alq).length, 2)],
  ['nombre', 2, 'Que te conozcan', 'Llega a 35 de fama', V => p(V.fama, 35)],
  ['carrera', 2, 'El diploma', 'Termina una carrera', V => p(V.estudios, 3)],
  ['millon', 3, 'El millón', 'Llega a 1.000.000 € de patrimonio', V => p(patrimonio(V), 1e6)],
  ['cadena', 3, 'Una cadena', 'Cincuenta locales a la vez', V => p(locs(V), 50)],
  ['pais', 3, 'Media España', 'Presencia en diez provincias', V => p(prov(V).size, 10)],
  ['mundo', 3, 'Otro idioma', 'Abre en otro país', V => V.neg.some(n => n.sitios.some(s => s.pais)) ? 1 : p(prov(V).size, 10) * .5],
  ['rentas', 3, 'Vivir de rentas', '10.000 € limpios al mes sin empleo', V => p(gana(V), 1e4) * (sinT(V) ? 1 : .7)],
  ['mejores', 3, 'Entre los mejores', 'Llega al quinto escalón de una vocación', V => p(maxV(V), 5)],
  ['uno', 3, 'El 1 %', 'Ten más que el 99 % de los hogares', V => p(patrimonio(V), 3e6)],
  ['bolsa', 3, 'Tocar la campana', 'Saca una empresa a bolsa', V => V.neg.some(n => n.bolsa) ? 1 : p(Math.max(0, ...V.neg.map(n => (n.med || 0) * 31)), 5e7)],
  ['empleo', 3, 'Mil nóminas', 'Da trabajo a mil personas', V => p(V.neg.reduce((s, n) => s + n.emp, 0), 1000)],
  ['diezM', 3, 'Diez millones', 'Muy poca gente llega aquí', V => p(patrimonio(V), 1e7)],
  ['familia', 3, 'Una casa llena', 'Tres hijos, vivienda propia y buen ánimo', V => (p(V.hijos, 3) + (V.casa.tipo === 'propia') + p(V.animo, 70)) / 3],
  ['vejez', 3, 'Llegar bien', 'Cumple 80 con la salud por encima de 50', V => p(edad(V), 80) * (V.salud > 50 ? 1 : .9)],
  ['cienM', 3, 'Cien millones', 'El juego cambia de escala', V => p(patrimonio(V), 1e8)],
  ['milM', 3, 'Mil millones', 'En España caben en una sala', V => p(patrimonio(V), 1e9)],
].map(([id, n, t, d, f]) => ({ id, n, t, d, f }));
export const meta = i => METAS.find(m => m.id === i);
export function reparte(V) { V.metas ||= []; V.logros ||= []; for (const n of [1, 2, 3]) { if (V.metas.some(i => meta(i)?.n === n)) continue; const l = METAS.filter(m => m.n === n && !V.logros.some(x => x.id === m.id) && m.f(V) < .97); if (!l.length) continue; const c = n === 3 ? l.slice(0, 4) : l; V.metas.push(c[Math.floor(Math.random() * c.length)].id); } V.metas.sort((a, b) => meta(a).n - meta(b).n); }
export function revisa(V) { reparte(V); const h = []; for (const i of V.metas.slice()) { const m = meta(i); if (!m || m.f(V) >= 1) { V.metas = V.metas.filter(x => x !== i); if (!m) continue; V.logros.unshift({ id: i, m: V.mes }); V.jugadas = Math.min(14, V.jugadas + m.n); V.saltos = Math.min(10, V.saltos + 1); V.animo = Math.min(100, V.animo + 4 * m.n); h.push(m); } } if (h.length) reparte(V); return h; }
export function cambia(V, i) { const n = meta(i).n, l = METAS.filter(m => m.n === n && m.id !== i && !V.logros.some(x => x.id === m.id) && m.f(V) < .97); if (!l.length || V.mes - (V.mesMeta ?? -9) < 3) return false; V.mesMeta = V.mes; V.metas = V.metas.map(x => x === i ? l[Math.floor(Math.random() * l.length)].id : x); return true; }
