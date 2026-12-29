import { randomUUID } from 'node:crypto';
import { leer, guardar } from './_estado.js';
import { encontrar, porId } from './_itunes.js';
import ALTAS from './_altas.js';

const txt = (v, n = 160) => String(v ?? '').replace(/\s+/g, ' ').trim().slice(0, n);
const COLORES = ['negro', 'rosa', 'rojo', 'lila', 'azul', 'verde', 'amarillo', 'blanco'];

function limpiar(d) {
  const y = Math.round(Number(d.y));
  return {
    t: txt(d.t), a: txt(d.a),
    y: y >= 1900 && y <= 2100 ? y : null,
    sitio: d.sitio === 'pend' ? 'pend' : 'casa',
    color: COLORES.includes(d.color) ? d.color : 'negro',
    regalo: d.regalo && d.sitio === 'pend' ? 1 : 0,
    ganas: Math.max(1, Math.min(3, Math.round(Number(d.ganas)) || 1)),
    fmt: ['lp', '2lp', '7', 'box'].includes(d.fmt) ? d.fmt : 'lp',
    est: Math.max(0, Math.min(4, Math.round(Number(d.est)) || 0)),
    de: txt(d.de),
    fe: /^\d{4}-\d{2}-\d{2}$/.test(d.fe || '') ? d.fe : '',
    pr: Number(d.pr) > 0 && Number(d.pr) < 1e5 ? Math.round(Number(d.pr) * 100) / 100 : null,
    n: txt(d.n, 300),
    u: /^https?:\/\/\S+$/i.test(d.u || '') ? String(d.u).slice(0, 600) : '',
    p: /^(https:\/\/[\w-]+\.mzstatic\.com\/\S+|https:\/\/[\w-]+(\.[\w-]+)*\.dzcdn\.net\/\S+|\/portadas\/[\w-]+\.jpg)$/.test(d.p || '') ? d.p : '',
    cid: /^\d{1,14}$/.test(String(d.cid || '')) ? Number(d.cid) : /^dz\d{1,14}$/.test(d.cid || '') ? d.cid : null,
  };
}
const nuevo = d => {
  const x = { id: randomUUID().slice(0, 8), f: Date.now(), ...limpiar(d) };
  if (d.ej) x.ej = 1;
  if (!x.p) x.b = 1;
  return x;
};

function aplicar(e, op, a) {
  const i = e.discos.findIndex(d => d.id === a.id), d = e.discos[i];
  if (op === 'poner') { const x = nuevo(a); if (!x.t) throw new Error('op'); if (e.discos.length < 20000) e.discos.push(x); }
  else if (op === 'cambiar') {
    if (!d) return;
    const x = { id: d.id, f: d.f, ...limpiar({ ...d, ...a }) };
    if (!x.t) throw new Error('op');
    if (d.ej) x.ej = 1;
    if (!x.p) x.b = 1;
    e.discos[i] = x;
  }
  else if (op === 'quitar') { if (d) e.discos.splice(i, 1); }
  else if (op === 'quitar_ejemplos') e.discos = e.discos.filter(x => !x.ej);
  else throw new Error('op');
}

// Busca la portada de los discos que no la tienen (b = intentos).
async function portadas(e) {
  const faltan = e.discos.filter(d => d.b && d.b < 5).slice(0, 8);
  await Promise.all(faltan.map(async d => {
    try {
      const r = d.cid ? await porId(d.cid) : await encontrar(d.t, d.a);
      if (r) { d.p = r.p; d.cid = r.cid; d.y ||= r.y; }
      delete d.b;
    } catch (err) { if (!/itunes (403|429)/.test(err.message)) d.b++; }
  }));
  return faltan.length > 0;
}

export default async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  try {
    if (!['GET', 'POST'].includes(req.method)) return res.status(405).end();
    if (req.method === 'POST' && (!process.env.APP_CODE || req.headers['x-codigo'] !== process.env.APP_CODE)) return res.status(401).json({ error: 'codigo' });
    const { estado, blobs } = await leer();
    const e = estado || { discos: [], altas: [] };
    let cambia = false;
    for (const tanda of ALTAS) if (!e.altas.includes(tanda.id)) {
      if (tanda.cambia_ejemplos) e.discos = e.discos.filter(d => !d.ej);
      for (const c of tanda.corrige || []) {
        const d = e.discos.find(x => x.t === c.t && x.a === c.a);
        if (d) { Object.assign(d, c); delete d.b; }
      }
      e.discos.push(...(tanda.discos || []).map(nuevo)); e.altas.push(tanda.id); cambia = true;
    }
    if (req.method === 'POST') { const b = req.body || {}; aplicar(e, b.op, b.a || {}); cambia = true; }
    if (await portadas(e)) cambia = true;
    if (cambia) await guardar(e, blobs);
    return res.status(200).json({ discos: e.discos, rev: e.rev });
  } catch (err) {
    console.error(err);
    return res.status(err.message === 'op' ? 400 : 500).json({ error: 'servidor' });
  }
}
