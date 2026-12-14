// Estado compartido guardado en Vercel Blob. Cada cambio se guarda como un archivo nuevo
// (estado/<fecha>.json); se lee siempre el más reciente y se borran los viejos.
import { put, list, del } from '@vercel/blob';

export async function leer() {
  const { blobs } = await list({ prefix: 'estado/', limit: 1000 });
  if (!blobs.length) return { estado: null, blobs };
  blobs.sort((a, b) => new Date(b.uploadedAt) - new Date(a.uploadedAt));
  const r = await fetch(blobs[0].url, { cache: 'no-store' });
  return { estado: await r.json(), blobs };
}

export async function guardar(estado, anteriores) {
  estado.rev = Date.now();
  await put(`estado/${estado.rev}.json`, JSON.stringify(estado), {
    access: 'public', contentType: 'application/json', addRandomSuffix: true, cacheControlMaxAge: 60,
  });
  const viejos = (anteriores || []).slice(4).map(b => b.url);
  if (viejos.length) await del(viejos).catch(() => {});
  return estado;
}

export function codigoOk(req) {
  const c = String(req.headers['x-codigo'] || '');
  return !!process.env.APP_CODE && c === process.env.APP_CODE;
}
