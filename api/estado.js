// Partida compartida. GET la lee cualquiera; POST pide el código (QUINTO_CODI).
import { getCache } from '@vercel/functions';
import { codiBo } from './_codi.js';
import BASE from './_cartones.js';
import { guarda, premio } from './_historial.js';
import { ID, CARTONES } from './_recuperar.js';

const KEY = 'quinto-estado-v1', TTL = 60 * 60 * 24 * 30;
const num = x => Number.isInteger(x) && x >= 1 && x <= 90;
const json = (o, status = 200) => new Response(JSON.stringify(o), { status, headers: { 'content-type': 'application/json', 'cache-control': 'no-store' } });

function seed() {
  let names = {}; try { names = JSON.parse(process.env.QUINTO_NOMS || '{}'); } catch {}
  const cards = {};
  for (const { n, nums } of BASE) cards['c' + n] = { name: 'Cartón ' + n + (names[n] ? ' · ' + names[n] : ''), nums, order: n, cols: 2 };
  return { rev: 0, partida: 0, recuperado: ID, called: [], cards };
}
// Lee la partida y, la primera vez, devuelve los cartones de _recuperar.js que falten
async function lee(cache) {
  const s = structuredClone((await cache.get(KEY)) || seed());
  if (s.recuperado === ID) return s;
  for (const [n, nums] of Object.entries(CARTONES)) s.cards['c' + n] ??= { name: 'Cartón ' + n, nums, order: +n, cols: 2 };
  s.recuperado = ID; s.rev = Math.max(s.rev + 1, Date.now());
  await cache.set(KEY, s, { ttl: TTL, tags: ['quinto'] });
  return s;
}
// QUINTO_DUENOS: JSON cartón → jugador. Rellena los que no tienen nombre; con {era, es} cambia un nombre concreto
function conDuenos(s) {
  let d = {}; try { d = JSON.parse(process.env.QUINTO_DUENOS || '{}'); } catch {}
  const cards = Object.fromEntries(Object.entries(s.cards).map(([id, c]) => { const n = id.slice(1), v = d[n], base = 'Cartón ' + n, quien = v?.es || v; return [id, v && (c.name === base || c.name === v.era) ? { ...c, name: base + ' · ' + quien } : c]; }));
  return { ...s, cards };
}
const okCalled = a => Array.isArray(a) && a.length <= 90 && a.every(num) && new Set(a).size === a.length;
const okId = id => /^c\d{1,16}$/.test(id);
function card(c) {
  if (!c || !Array.isArray(c.nums) || !c.nums.length || c.nums.length > 90 || c.nums.length % 15 || !c.nums.every(x => x === 0 || num(x))) return null;
  return { name: String(c.name || 'Cartón').slice(0, 60), nums: c.nums, order: Number(c.order) || 0, cols: [1, 2, 3].includes(c.cols) ? c.cols : 2 };
}

// Las escrituras van de una en una: si dos personas marcan a la vez, se guardan las dos
let cola = Promise.resolve();
export const actual = async () => { const r = cola.then(() => lee(getCache())); cola = r.catch(() => {}); return conDuenos(await r); };
export async function GET() {
  return json(await actual());
}
export async function POST(req) {
  if (!codiBo(req)) { await new Promise(r => setTimeout(r, 700)); return json({ error: 'codi' }, 401); }
  let b; try { b = await req.json(); } catch { return json({ error: 'json' }, 400); }
  if (b?.op === 'prova') return json({ ok: true });
  const r = cola.then(() => aplica(b)); cola = r.catch(() => {}); return r;
}
async function aplica(b) {
  const cache = getCache(), s = await lee(cache);
  if (b?.op === 'mas' && num(b.x)) { if (s.called.includes(b.x)) return json(conDuenos(s)); if (!s.called.length || !s.ini) s.ini = Date.now(); s.called.push(b.x); if (premio(s.called, s.cards, 15)?.bola === s.called.length) await guarda(conDuenos(s)); s.quitados = (s.quitados || []).filter(x => x !== b.x); }
  else if (b?.op === 'menos' && num(b.x)) { s.called = s.called.filter(x => x !== b.x); s.quitados = [...new Set([...(s.quitados || []), b.x])]; }
  else if (b?.op === 'nueva') { if (s.called.length) await guarda(conDuenos(s)); s.called = []; s.ini = 0; s.quitados = []; s.partida = (s.partida || 0) + 1; }
  else if (b?.op === 'card' && okId(b.id) && card(b.card) && (s.cards[b.id] || Object.keys(s.cards).length < 200)) s.cards[b.id] = card(b.card);
  else if (b?.op === 'del' && okId(b.id)) delete s.cards[b.id];
  else if (b?.op === 'cards' && b.cards && typeof b.cards === 'object' && Object.entries(b.cards).length <= 200 && Object.entries(b.cards).every(([id, c]) => okId(id) && card(c))) s.cards = Object.fromEntries(Object.entries(b.cards).map(([id, c]) => [id, card(c)]));
  else if (b?.op === 'restaura' && s.rev === 0 && okCalled(b.called) && b.cards && Object.keys(b.cards).length <= 200) {
    s.called = b.called; s.cards = {};
    for (const [id, c] of Object.entries(b.cards)) if (okId(id) && card(c)) s.cards[id] = card(c);
  } else return json({ error: 'dades' }, 400);
  s.rev = Math.max(s.rev + 1, Date.now());
  await cache.set(KEY, s, { ttl: TTL, tags: ['quinto'] });
  return json(conDuenos(s));
}
