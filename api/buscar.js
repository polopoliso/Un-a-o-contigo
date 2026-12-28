import { buscar, pistas } from './_itunes.js';

export default async function handler(req, res) {
  try {
    const cid = String(req.query.pistas || ''), q = String(req.query.q || '').trim().slice(0, 100);
    let r = [];
    if (/^\d{1,14}$/.test(cid)) r = await pistas(cid);
    else if (q.length > 1) r = await buscar(q);
    res.setHeader('Cache-Control', 'public, s-maxage=86400');
    return res.status(200).json({ r });
  } catch {
    return res.status(502).json({ error: 'buscador' });
  }
}
