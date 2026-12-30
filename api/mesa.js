// Una sola mesa compartida, guardada como un JSON en Vercel Blob (privado).
import { get, put, BlobPreconditionFailedError } from '@vercel/blob';
const RUTA = 'mesa/nochevieja-2026.json', LOCAL = process.env.MESA_LOCAL === '1';
let mem = null;
const vacia = () => ({ v: 0, gente: ['Pol', 'Cesc', 'Steph', 'Diego', 'Jaime'], cosas: [] });
class Fallo extends Error { constructor(m, s = 400) { super(m); this.s = s; } }

async function lee() {
  if (LOCAL) return mem ? { M: JSON.parse(mem.s), e: mem.e } : { M: vacia(), e: null };
  const r = await get(RUTA, { access: 'private', useCache: false });
  if (!r?.stream) return { M: vacia(), e: null };
  // Comprimido, el etag llega como W/"…" y put lo rechaza.
  return { M: JSON.parse(await new Response(r.stream).text()), e: r.blob.etag.replace(/^W\//, '') };
}
async function guarda(M, e) {
  const s = JSON.stringify(M);
  if (LOCAL) { if ((mem?.e ?? null) !== e) return false; mem = { s, e: String(Math.random()) }; return true; }
  try {
    await put(RUTA, s, { access: 'private', contentType: 'application/json', allowOverwrite: !!e, ...(e && { ifMatch: e }), cacheControlMaxAge: 60 });
    return true;
  } catch (x) {
    if (x instanceof BlobPreconditionFailedError || (!e && /already exists/i.test(x.message))) return false;
    throw x;
  }
}
async function cambia(f) {
  for (let i = 0; i < 7; i++) {
    const { M, e } = await lee();
    if (f(M) === false) return M; // nada que guardar
    M.v++;
    if (await guarda(M, e)) return M;
    await new Promise(r => setTimeout(r, 60 + Math.random() * 250 * (i + 1)));
  }
  throw new Fallo('Hay mucha gente a la vez. Prueba otra vez', 503);
}
const json = (x, s = 200, h = {}) => new Response(JSON.stringify(x), { status: s, headers: { 'content-type': 'application/json', 'cache-control': 'no-store', ...h } });
const mal = e => { if (!(e instanceof Fallo)) console.error(e); return json({ error: e instanceof Fallo ? e.message : 'No se ha podido guardar. Prueba otra vez' }, e.s || 500); };
const limpio = (t, n) => String(t ?? '').replace(/[\u0000-\u001f\u200b-\u200f\u202a-\u202e<>]/g, ' ').replace(/\s+/g, ' ').trim().slice(0, n);
export const llano = t => t.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();

export async function GET() {
  // La CDN responde por nosotros unos segundos: muchos móviles mirando gastan una sola lectura.
  try { return json((await lee()).M, 200, { 'cache-control': 'public, max-age=0, must-revalidate', 'vercel-cdn-cache-control': 'max-age=10' }); } catch (e) { return mal(e); }
}
export async function POST(req) {
  try {
    const crudo = await req.text(); if (crudo.length > 5000) throw new Fallo('Demasiado largo');
    let b; try { b = JSON.parse(crudo); } catch { throw new Fallo('Datos rotos'); }
    const quien = limpio(b.quien, 16); if (!quien) throw new Fallo('Falta tu nombre');
    const mia = c => c && llano(c.q) === llano(quien);
    const M = await cambia(M => {
      let p = M.gente.find(g => llano(g) === llano(quien)), nuevo = !p;
      if (nuevo) { if (M.gente.length >= 14) throw new Fallo('Ya no caben más sillas (máximo 14)'); M.gente.push(p = quien); }
      if (b.op === 'sentarse') return nuevo;
      if (b.op === 'poner') {
        const L = (Array.isArray(b.cosas) ? b.cosas : []).slice(0, 8).map(c => ({ i: limpio(c.i, 12), t: limpio(c.t, 40), d: limpio(c.d, 20), n: Math.min(6, Math.max(1, c.n | 0)), q: p })).filter(c => c.t && c.i && !M.cosas.some(x => x.i === c.i));
        if (!L.length) return nuevo;
        if (M.cosas.length + L.length > 90) throw new Fallo('La mesa está llena: no cabe nada más');
        M.cosas.push(...L); return true;
      }
      const c = M.cosas.find(c => c.i === b.i); if (!c) return nuevo;
      if (!mia(c)) throw new Fallo('Eso lo trae otra persona', 403);
      if (b.op === 'quitar') M.cosas = M.cosas.filter(x => x !== c);
      else if (b.op === 'dibujo') c.d = limpio(b.d, 20);
      else throw new Fallo('Datos rotos');
      return true;
    });
    return json(M);
  } catch (e) { return mal(e); }
}
