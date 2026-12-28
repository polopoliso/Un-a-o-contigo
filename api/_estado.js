// Estado compartido en Vercel Blob. Cada cambio es un archivo nuevo; se lee el último y se guardan
// los 15 anteriores por si hay que recuperar algo.
import { put, list, del } from '@vercel/blob';
import fs from 'node:fs';
const LOCAL = process.env.ESTADO_LOCAL; // solo para probar en el ordenador

export async function leer() {
  if (LOCAL) return { estado: fs.existsSync(LOCAL) ? JSON.parse(fs.readFileSync(LOCAL)) : null, blobs: [] };
  const { blobs } = await list({ prefix: 'vinilos/', limit: 1000 });
  if (!blobs.length) return { estado: null, blobs };
  blobs.sort((a, b) => new Date(b.uploadedAt) - new Date(a.uploadedAt));
  const r = await fetch(blobs[0].url, { cache: 'no-store' });
  if (!r.ok) throw new Error('blob ' + r.status);
  return { estado: await r.json(), blobs };
}

export async function guardar(estado, blobs) {
  estado.rev = Date.now();
  if (LOCAL) { fs.writeFileSync(LOCAL, JSON.stringify(estado)); return; }
  await put(`vinilos/${estado.rev}.json`, JSON.stringify(estado), {
    access: 'public', contentType: 'application/json', addRandomSuffix: true,
  });
  const viejos = blobs.slice(15).map(b => b.url);
  if (viejos.length) await del(viejos).catch(() => {});
}
