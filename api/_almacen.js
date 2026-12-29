// Jugadores: copia rápida en Runtime Cache y copia fija en un solo archivo de Vercel Blob.
// El Blob gratis es compartido con las otras webs de la cuenta, así que se escribe como mucho una vez por hora.
import { getCache } from '@vercel/functions';
import { put, get } from '@vercel/blob';
import { readFile, writeFile } from 'node:fs/promises';

const RUTA = 'mundillo/jugadores.json', DIA = 86400, HORA = 36e5, TOPE_MES = 700;
const LOCAL = process.env.ARCHIVO_LOCAL;
const mes = () => new Date().toISOString().slice(0, 7);
const vacio = () => ({ j: {}, mes: mes(), usos: 0, t: 0 });
async function leeFijo() {
  if (LOCAL) return JSON.parse(await readFile(LOCAL, 'utf8').catch(() => 'null')) || vacio();
  const r = await get(RUTA, { access: 'private', useCache: false });
  if (!r) return vacio();
  if (!r.stream) throw new Error('blob sin contenido');
  return new Response(r.stream).json();
}
const escribeFijo = d => LOCAL ? writeFile(LOCAL, JSON.stringify(d)) : put(RUTA, JSON.stringify(d), { access: 'private', addRandomSuffix: false, allowOverwrite: true, contentType: 'application/json' });
const guardaBase = (c, d) => c.set('m1:base', d, { ttl: 7 * DIA, tags: ['mundillo'] });

// Junta lo fijo con lo que ha cambiado desde la última escritura
export async function todos() {
  const c = getCache(); let b = await c.get('m1:base');
  if (!b) { b = await leeFijo(); await guardaBase(c, b); }
  b = structuredClone(b); const sucios = (await c.get('m1:sucios')) || [];
  for (const x of await Promise.all(sucios.map(id => c.get('m1:j:' + id)))) if (x && !(b.j[x.id]?.mod > x.mod)) b.j[x.id] = x;
  return b;
}
export async function guarda(x, urgente = false) {
  const c = getCache(); x.mod = Date.now();
  await c.set('m1:j:' + x.id, x, { ttl: 7 * DIA, tags: ['mundillo'] });
  const s = (await c.get('m1:sucios')) || []; if (!s.includes(x.id)) await c.set('m1:sucios', [...s, x.id], { ttl: 7 * DIA, tags: ['mundillo'] });
  return fija(c, urgente);
}
async function fija(c, urgente) {
  const b0 = (await c.get('m1:base')) || vacio(), usos = b0.mes === mes() ? b0.usos : 0;
  const espera = usos >= TOPE_MES ? 12 * HORA : urgente ? 60e3 : HORA;
  if (Date.now() - b0.t < espera || await c.get('m1:turno')) return;
  await c.set('m1:turno', 1, { ttl: 20 });
  const sucios = (await c.get('m1:sucios')) || [], f = await leeFijo();
  const nuevos = (await Promise.all(sucios.map(id => c.get('m1:j:' + id)))).filter(Boolean);
  for (const x of nuevos) if (!(f.j[x.id]?.mod > x.mod)) f.j[x.id] = x;
  f.usos = (f.mes === mes() ? f.usos : 0) + 1; f.mes = mes(); f.t = Date.now();
  await escribeFijo(f); await guardaBase(c, f);
  const ya = new Set(nuevos.map(x => x.id)), quedan = ((await c.get('m1:sucios')) || []).filter(id => !ya.has(id) || (f.j[id]?.mod || 0) < 0);
  await c.set('m1:sucios', quedan, { ttl: 7 * DIA, tags: ['mundillo'] });
}
export async function cuenta(clave, max, seg) { // límite de intentos
  const c = getCache(), k = 'm1:lim:' + clave, n = ((await c.get(k)) || 0) + 1; await c.set(k, n, { ttl: seg }); return n <= max;
}
// Comprobación: crea el archivo la primera vez y dice si se puede leer y escribir
export async function estado() { const c = getCache(), f = await leeFijo(); if (!f.t) { f.t = Date.now(); f.usos++; await escribeFijo(f); await guardaBase(c, f); } return { jugadores: Object.keys((await todos()).j).length, escrituras: f.usos, mes: f.mes }; }
