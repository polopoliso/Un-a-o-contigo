// Guarda cada partida: copia rápida en Runtime Cache y copia fija en Vercel Blob (partidas/<inicio>.json)
import { getCache, waitUntil } from '@vercel/functions';
import { put, get, list } from '@vercel/blob';
const KEY = 'quinto-hist-v1', TTL = 60 * 60 * 24 * 90;
const ops = { access: 'private', addRandomSuffix: false, allowOverwrite: true, contentType: 'application/json' };
const llegeix = async p => { const r = await get(p, { access: 'private', useCache: false }); return r?.stream ? new Response(r.stream).json() : null; };

const trozos = (a, n) => Array.from({ length: Math.ceil(a.length / n) }, (_, i) => a.slice(i * n, i * n + n));
// Premio con filas de 5 (quinto) o cajas de 15 (plena): en qué bola, quién, y a quién le faltaba 1 en ese momento
export function premio(called, cards, n) {
  const pos = new Map(called.map((x, i) => [x, i + 1]));
  const r = Object.values(cards).map(c => ({ c: c.name, g: trozos(c.nums, n).map(g => g.filter(Boolean)).filter(g => g.length) }));
  const at = Math.min(...r.flatMap(x => x.g.map(g => Math.max(...g.map(v => pos.get(v) || Infinity)))));
  if (!Number.isFinite(at)) return null;
  const falta = x => Math.min(...x.g.map(g => g.filter(v => !(pos.get(v) <= at)).length));
  return { bola: at, num: called[at - 1], gana: r.filter(x => falta(x) === 0).map(x => x.c), a1: r.filter(x => falta(x) === 1).map(x => x.c) };
}
export function ficha(s, enCurso = false) {
  return { ini: s.ini || Date.now(), fin: Date.now(), bolas: s.called, cartones: Object.values(s.cards).map(c => c.name), quinto: premio(s.called, s.cards, 5), plena: premio(s.called, s.cards, 15), ...(enCurso && { enCurso }) };
}
async function carga(cache) {
  const h = await cache.get(KEY); if (h) return h;
  const out = []; let cursor;
  do { const l = await list({ prefix: 'partidas/', cursor, limit: 1000 }); cursor = l.hasMore ? l.cursor : null;
    for (let i = 0; i < l.blobs.length; i += 20) out.push(...(await Promise.all(l.blobs.slice(i, i + 20).map(b => llegeix(b.pathname).catch(() => null)))).filter(Boolean).map(({ nums, ...f }) => f)); } while (cursor);
  let d = await llegeix('desde.json').catch(() => null);
  if (!d) { d = { desde: Date.now() }; await put('desde.json', JSON.stringify(d), ops); }
  const n = { desde: d.desde, partidas: out.sort((a, b) => a.ini - b.ini) };
  await cache.set(KEY, n, { ttl: TTL, tags: ['quinto-hist'] }); return n;
}
let cola = Promise.resolve();
const turno = f => { const r = cola.then(f); cola = r.catch(() => {}); return r; };
export const historial = () => turno(() => carga(getCache()));
export async function guarda(s) {
  const f = ficha(s), nums = Object.fromEntries(Object.values(s.cards).map(c => [c.name, c.nums]));
  waitUntil(put('partidas/' + f.ini + '.json', JSON.stringify({ ...f, nums }), ops).catch(e => console.error('blob', e.message)));
  try { await turno(async () => { const c = getCache(), h = await carga(c); h.partidas = [...h.partidas.filter(p => p.ini !== f.ini), f].sort((a, b) => a.ini - b.ini); await c.set(KEY, h, { ttl: TTL, tags: ['quinto-hist'] }); }); } catch (e) { console.error('historial', e.message); }
}
