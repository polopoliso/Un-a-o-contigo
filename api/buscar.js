import { buscar, cine, explorar, pistas } from './_itunes.js';
import { enSpotify, hayClaves } from './_spotify.js';

export default async function handler(req, res) {
  try {
    const cid = String(req.query.pistas || ''), q = String(req.query.q || '').trim().slice(0, 100);
    const nuevo = String(req.query.nuevo || '').trim().slice(0, 100);
    let out = { r: [] }, dura = 86400;
    if (/^(dz)?\d{1,14}$/.test(cid)) {
      out = await pistas(cid);
      if (hayClaves()) try {
        const s = await enSpotify(out.t, out.a, out.r.map(x => x.n));
        if (s) { out.sp = s.disco; s.canciones.forEach((u, i) => { if (u) out.r[i].sp = u; }); }
      } catch (e) { console.error(e); dura = 60; }
      else dura = 3600;
      if (/^dz/.test(cid)) dura = Math.min(dura, 300); // sus fragmentos caducan al rato
    } else if (nuevo.length > 1) {
      const [e, c] = await Promise.all([explorar(nuevo), cine(nuevo).catch(() => null)]);
      out = { ...e, cine: c || [] }; if (!c) dura = 60;
    }
    else if (q.length > 1) out.r = await buscar(q);
    res.setHeader('Cache-Control', `public, s-maxage=${dura}`);
    return res.status(200).json(out);
  } catch (e) {
    console.error(e);
    return res.status(502).json({ error: 'buscador' });
  }
}
