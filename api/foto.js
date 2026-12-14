import { put } from '@vercel/blob';
import { codigoOk } from './_estado.js';

export const config = { api: { bodyParser: false } };

export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).end();
  if (!codigoOk(req)) return res.status(401).json({ error: 'codigo' });
  if (!String(req.headers['content-type'] || '').startsWith('image/jpeg')) return res.status(415).json({ error: 'tipo' });
  const trozos = []; let total = 0;
  for await (const t of req) { total += t.length; if (total > 4_000_000) return res.status(413).json({ error: 'grande' }); trozos.push(t); }
  const b = await put(`fotos/foto.jpg`, Buffer.concat(trozos), { access: 'public', contentType: 'image/jpeg', addRandomSuffix: true });
  return res.status(200).json({ url: b.url });
}
