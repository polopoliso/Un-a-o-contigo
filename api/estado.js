import { leer, guardar, codigoOk } from './_estado.js';

const txt = v => String(v ?? '').slice(0, 200).trim();
const num = (v, lo, hi) => { if (v === null || v === undefined || v === '') return null; const n = Number(v); return Number.isFinite(n) && n >= lo && n <= hi ? n : null; };
const limpiaResto = a => ({ t: txt(a.t), c: txt(a.c), lat: num(a.lat, 34, 46), lon: num(a.lon, -10, 6), s: a.s ? 1 : 0, r: Math.max(0, Math.min(5, a.r | 0)) });
const okSpot = u => typeof u === 'string' && /^https:\/\/open\.spotify\.com\//.test(u);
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
    case 'song_add': { const t = txt(a.t); if (t && !e.rsongs.some(s => s.t.toLowerCase() === t.toLowerCase())) e.rsongs.push({ t, a: txt(a.a), u: okSpot(a.u) ? a.u : '' }); break; }
    case 'artist_add': { const t = txt(a.t); if (t && !e.rartists.some(s => s.t.toLowerCase() === t.toLowerCase())) e.rartists.push({ t, u: okSpot(a.u) ? a.u : '' }); break; }
    case 'artist_del': e.rartists = e.rartists.filter(s => s.t !== a.t); break;
    case 'resto_add': { const t = txt(a.t); if (t && !e.restos.some(r => r.t.toLowerCase() === t.toLowerCase())) e.restos.push(limpiaResto(a)); break; }
    case 'resto_set': { const r = e.restos.find(r => r.t === a.t); if (r) { if (a.s !== undefined) r.s = a.s ? 1 : 0; if (a.r !== undefined) r.r = Math.max(0, Math.min(5, a.r | 0)); if (a.lat !== undefined) { const la = num(a.lat, 34, 46), lo = num(a.lon, -10, 6); if (la !== null && lo !== null) { r.lat = la; r.lon = lo; } } } break; }
    case 'resto_del': e.restos = e.restos.filter(r => r.t !== a.t); break;
    case 'song_del': e.rsongs = e.rsongs.filter(s => s.t !== a.t); break;
    case 'idea_add': { const t = txt(a.t); if (t && !e.ideas.some(s => s.t.toLowerCase() === t.toLowerCase())) e.ideas.push({ t }); break; }
    case 'idea_del': e.ideas = e.ideas.filter(s => s.t !== a.t); break;
    case 'next_set': { const lat = +a.lat, lon = +a.lon; if (txt(a.p) && isFinite(lat) && isFinite(lon) && Math.abs(lat) <= 90 && Math.abs(lon) <= 180) e.next = { p: txt(a.p), lat, lon, f: /^\d{4}-\d{2}-\d{2}$/.test(a.f) ? a.f : '' }; break; }
    case 'next_clear': e.next = null; break;
    case 'score_set': { const d = String(a.d), w = String(a.w), p = Math.round(+a.p); if (!/^\d{4}-\d{2}-\d{2}$/.test(d) || !['polete', 'cecilu'].includes(w) || !isFinite(p) || p < 0 || p > 100000) break;
      e.scores[d] = e.scores[d] || { g: a.g | 0 }; if (e.scores[d][w] === undefined) e.scores[d][w] = p; break; }
    default: throw new Error('op');
  }
}

function limpiarSemilla(s) {
  return {
    movies: (s.movies || []).map(m => ({ t: txt(m.t), s: m.s ? 1 : 0, r: Math.max(0, Math.min(5, m.r | 0)) })).filter(m => m.t),
    coupons: (s.coupons || []).map(c => ({ t: txt(c.t), u: c.u ? 1 : 0 })),
    plans: (s.plans || []).map(p => ({ t: txt(p.t), d: p.d ? 1 : 0 })),
    photos: (s.photos || []).filter(p => esFoto(p.src)).map(p => ({ src: p.src, c: txt(p.c) })),
    rartists: (s.rartists || []).map(x => ({ t: txt(x.t), u: okSpot(x.u) ? x.u : '' })).filter(x => x.t),
    restos: (s.restos || []).map(limpiaResto).filter(x => x.t),
    rsongs: (s.rsongs || []).map(x => ({ t: txt(x.t), a: txt(x.a), u: okSpot(x.u) ? x.u : '' })).filter(x => x.t),
    ideas: (s.ideas || []).map(x => ({ t: txt(x.t) })).filter(x => x.t),
    scores: {},
    next: null,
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
    const semilla = limpiarSemilla(body.semilla || {});
    if (!estado) estado = semilla;
    for (const k of ['movies', 'coupons', 'plans', 'photos', 'rsongs', 'rartists', 'ideas', 'scores', 'restos']) if (estado[k] === undefined) estado[k] = semilla[k];
    if (estado.next === undefined) estado.next = null;
    if (body.op) aplicar(estado, body.op, body.args || {});
    estado = await guardar(estado, blobs);
    return res.status(200).json({ estado });
  } catch (e) {
    return res.status(500).json({ error: 'servidor' });
  }
}
