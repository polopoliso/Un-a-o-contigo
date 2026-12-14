import { leer, guardar, codigoOk } from './_estado.js';

const txt = v => String(v ?? '').slice(0, 200).trim();
const esFoto = s => typeof s === 'string' && (/^fotos\/[\w.-]+$/.test(s) || /^https:\/\/[\w-]+\.public\.blob\.vercel-storage\.com\//.test(s));

function aplicar(e, op, a) {
  const peli = t => e.movies.find(m => m.t === t);
  switch (op) {
    case 'movie_add': { const t = txt(a.t); if (t && !e.movies.some(m => m.t.toLowerCase() === t.toLowerCase())) e.movies.push({ t, s: 0, r: 0 }); break; }
    case 'movie_set': { const m = peli(a.t); if (m) { if ('s' in a) m.s = a.s ? 1 : 0; if ('r' in a) m.r = Math.max(0, Math.min(5, a.r | 0)); } break; }
    case 'movie_del': e.movies = e.movies.filter(m => m.t !== a.t); break;
    case 'coupon_set': { const c = e.coupons.find(x => x.t === a.t); if (c) c.u = a.u ? 1 : 0; break; }
    case 'plan_set': { const p = e.plans.find(x => x.t === a.t); if (p) p.d = a.d ? 1 : 0; break; }
    case 'photo_add': if (esFoto(a.src) && !e.photos.some(p => p.src === a.src)) e.photos.push({ src: a.src, c: txt(a.c) }); break;
    case 'photo_del': e.photos = e.photos.filter(p => p.src !== a.src); break;
    default: throw new Error('op');
  }
}

function limpiarSemilla(s) {
  return {
    movies: (s.movies || []).map(m => ({ t: txt(m.t), s: m.s ? 1 : 0, r: Math.max(0, Math.min(5, m.r | 0)) })).filter(m => m.t),
    coupons: (s.coupons || []).map(c => ({ t: txt(c.t), u: c.u ? 1 : 0 })),
    plans: (s.plans || []).map(p => ({ t: txt(p.t), d: p.d ? 1 : 0 })),
    photos: (s.photos || []).filter(p => esFoto(p.src)).map(p => ({ src: p.src, c: txt(p.c) })),
  };
}

export default async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  try {
    if (req.method === 'GET') { const { estado } = await leer(); return res.status(200).json({ estado }); }
    if (req.method !== 'POST') return res.status(405).end();
    if (!codigoOk(req)) return res.status(401).json({ error: 'codigo' });
    const body = typeof req.body === 'string' ? JSON.parse(req.body) : (req.body || {});
    let { estado, blobs } = await leer();
    if (!estado) estado = limpiarSemilla(body.semilla || {});
    if (body.op) aplicar(estado, body.op, body.args || {});
    estado = await guardar(estado, blobs);
    return res.status(200).json({ estado });
  } catch (e) {
    return res.status(500).json({ error: 'servidor' });
  }
}
