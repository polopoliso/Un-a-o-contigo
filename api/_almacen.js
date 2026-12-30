// Jugadores (fichas) y partidas. Copia rápida en Runtime Cache; copia fija en dos archivos de Vercel Blob.
// El Blob gratis se comparte con las otras webs de la cuenta: se escribe como mucho cada 2 horas y con tope mensual.
import { getCache } from '@vercel/functions';
import { put, get } from '@vercel/blob';
import { readFile, writeFile } from 'node:fs/promises';
const FICHAS = 'vidorra/fichas.json', PARTIDAS = 'vidorra/partidas.json', DIA = 86400, HORA = 36e5, TOPE = 300, LOCAL = process.env.ARCHIVO_LOCAL;
const mes = () => new Date().toISOString().slice(0, 7), op = { ttl: 14 * DIA, tags: ['vidorra'] };
async function lee(ruta, vacio) { if (LOCAL) return JSON.parse(await readFile(LOCAL + ruta.replace('/', '_'), 'utf8').catch(() => 'null')) || vacio; const r = await get(ruta, { access: 'private', useCache: false }); if (!r) return vacio; if (!r.stream) throw new Error('blob vacío'); return new Response(r.stream).json(); }
const escribe = (ruta, d) => LOCAL ? writeFile(LOCAL + ruta.replace('/', '_'), JSON.stringify(d)) : put(ruta, JSON.stringify(d), { access: 'private', addRandomSuffix: false, allowOverwrite: true, contentType: 'application/json' });
const nuevo = () => ({ j: {}, mes: mes(), usos: 0, t: 0 });
export async function todos() {
  const c = getCache(); let b = await c.get('v1:base'); if (!b) { b = await lee(FICHAS, nuevo()); await c.set('v1:base', b, op); }
  b = structuredClone(b); const s = (await c.get('v1:sucios')) || []; for (const x of await Promise.all(s.map(i => c.get('v1:j:' + i)))) if (x && !(b.j[x.id]?.mod > x.mod)) b.j[x.id] = x; return b;
}
export async function partida(id) { const c = getCache(); return (await c.get('v1:p:' + id)) || (await lee(PARTIDAS, {}))[id] || null; }
export async function guarda(x, p, urgente) {
  const c = getCache(); x.mod = Date.now(); await c.set('v1:j:' + x.id, x, op); if (p) await c.set('v1:p:' + x.id, p, op);
  const s = (await c.get('v1:sucios')) || []; if (!s.includes(x.id)) await c.set('v1:sucios', [...s, x.id], op); return fija(c, urgente);
}
async function fija(c, urgente) {
  const b = (await c.get('v1:base')) || nuevo(), usos = b.mes === mes() ? b.usos : 0; if (Date.now() - b.t < (usos >= TOPE ? 12 * HORA : urgente ? 3 * 60e3 : 2 * HORA) || await c.get('v1:turno')) return; await c.set('v1:turno', 1, { ttl: 25 });
  const s = (await c.get('v1:sucios')) || [], [f, ps] = await Promise.all([lee(FICHAS, nuevo()), lee(PARTIDAS, {})]);
  for (const i of s) { const [x, p] = await Promise.all([c.get('v1:j:' + i), c.get('v1:p:' + i)]); if (x && !(f.j[i]?.mod > x.mod)) { f.j[i] = x; if (p) ps[i] = p; } }
  f.usos = (f.mes === mes() ? f.usos : 0) + 1; f.mes = mes(); f.t = Date.now(); await escribe(PARTIDAS, ps); await escribe(FICHAS, f); await c.set('v1:base', f, op); await c.set('v1:sucios', ((await c.get('v1:sucios')) || []).filter(i => !s.includes(i)), op);
}
export async function cuenta(k, max, seg) { const c = getCache(), q = 'v1:lim:' + k, n = ((await c.get(q)) || 0) + 1; await c.set(q, n, { ttl: seg }); return n <= max; }
// Notas cortas que caducan (códigos para entrar desde otro navegador)
export const nota = async (k, v, seg) => { const c = getCache(); if (v === undefined) return c.get('v1:nota:' + k); return v === null ? c.delete('v1:nota:' + k) : c.set('v1:nota:' + k, v, { ttl: seg }); };
export async function estado() { const f = await lee(FICHAS, nuevo()); if (!f.t) { f.t = Date.now(); f.usos = 1; await escribe(FICHAS, f); await getCache().set('v1:base', f, op); } return { jugadores: Object.keys((await todos()).j).length, escrituras: f.usos }; }
