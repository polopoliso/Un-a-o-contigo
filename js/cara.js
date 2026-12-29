// Avatares dibujados. O eliges uno de la galería o se dibuja a partir de tu foto. Los dos envejecen: tres edades cada uno.
// look: [número de la galería, 0…, 9]. El 9 final distingue los nuevos de los antiguos.
import { red, caja } from './red.js';
export const GENTE = 16; const HOMBRE = [0, 1, 2, 3, 8, 9, 10, 11], MUJER = [4, 5, 6, 7, 12, 13, 14, 15];
export const lookDe = n => [n, 0, 0, 0, 0, 0, 0, 9];
export const galeria = el => el === 'a' ? [...MUJER, ...HOMBRE] : [...HOMBRE, ...MUJER];
export const valida = f => typeof f === 'string' && /^data:image\/jpeg;base64,[A-Za-z0-9+/=]{100,14000}$/.test(f);
const num = s => { let h = 7; for (const c of String(s || '·')) h = (h * 31 + c.charCodeAt(0)) >>> 0; return h; };
export function caraAzar(el, s = Math.floor(Math.random() * 1e9)) { const l = el === 'a' ? MUJER : el === 'o' ? HOMBRE : [...HOMBRE, ...MUJER]; return lookDe(l[s % l.length]); }
export const cual = p => { const l = p?.look; if (Array.isArray(l) && l.length === 8) { if (l[7] === 9) return Math.abs(Math.round(+l[0] || 0)) % GENTE; return caraAzar(p.el || (l[0] % 2 ? 'a' : 'o'), num(l.join()))[0]; } return caraAzar(p?.el, num(p?.nombre || p?.id))[0]; };
export const urlGaleria = (n, edad = 30) => `/img/av/${n}-${edad < 45 ? 0 : edad < 66 ? 1 : 2}.webp`;
// El avatar hecho con foto trae tres edades; toca el más cercano a la que tienes ahora
export const deFoto = (av, edad) => { if (!av?.i?.length) return null; let m = 0; av.e.forEach((e, k) => { if (Math.abs(e - edad) < Math.abs(av.e[m] - edad)) m = k; }); return valida(av.i[m]) ? av.i[m] : null; };
const url = p => valida(p?.foto) ? p.foto : urlGaleria(cual(p), +p?.edad || 30);
export const cara = p => `<img class="ret" src="${url(p)}" alt="">`;
export const caraURL = p => Promise.resolve(url(p));

async function abre(archivo) { const u = URL.createObjectURL(archivo); try { const i = new Image(); i.src = u; await i.decode(); return i; } finally { setTimeout(() => URL.revokeObjectURL(u), 1e3); } }
const lienzo = (w, h) => Object.assign(document.createElement('canvas'), { width: w, height: h });
export async function reduce(archivo) { const i = await abre(archivo), e = Math.min(1, 896 / Math.max(i.naturalWidth, i.naturalHeight)), c = lienzo(Math.round(i.naturalWidth * e), Math.round(i.naturalHeight * e)); c.getContext('2d').drawImage(i, 0, 0, c.width, c.height); return c.toDataURL('image/jpeg', .84); }
// Corta la tira en tres retratos, cada uno centrado en altura por donde empieza el pelo
export async function corta(tira) {
  const i = new Image(); i.src = tira; await i.decode(); const W = i.naturalWidth, H = i.naturalHeight, w = W / 3, m = Math.round(w * .014), an = Math.round(w - m * 2), al = Math.min(H, Math.round(an * 4 / 3)), r = [];
  for (let k = 0; k < 3; k++) {
    const x0 = Math.round(k * w) + m, s = lienzo(64, 128), x = s.getContext('2d', { willReadFrequently: true }); x.drawImage(i, x0, 0, an, H, 0, 0, 64, 128); const d = x.getImageData(0, 0, 64, 128).data, f = [0, 1, 2].map(c => (d[4 * (64 * 2 + 2) + c] + d[4 * (64 * 2 + 61) + c]) / 2);
    let y = 0; for (; y < 90; y++) { let n = 0; for (let q = 8; q < 56; q++) { const o = 4 * (y * 64 + q); if (Math.abs(d[o] - f[0]) + Math.abs(d[o + 1] - f[1]) + Math.abs(d[o + 2] - f[2]) > 75) n++; } if (n > 3) break; } if (y >= 90) y = 6;
    const y0 = Math.max(0, Math.min(H - al, Math.round(y / 128 * H - al * .07))), c = lienzo(180, 240), g = c.getContext('2d'); g.imageSmoothingQuality = 'high'; g.drawImage(i, x0, y0, an, al, 0, 0, 180, 240); let u; for (const q of [.86, .78, .68, .55]) { u = c.toDataURL('image/jpeg', q); if (valida(u)) break; } if (!valida(u)) throw new Error('No ha salido el avatar. Prueba con otra foto'); r.push(u);
  } return r;
}
export async function dibujame(archivo, edad) {
  let foto; try { foto = await reduce(archivo); } catch { throw new Error('No puedo abrir esa imagen. Prueba con otra'); }
  let r, j; try { r = await fetch('/api/avatar', { method: 'POST', headers: { 'content-type': 'application/json', ...(red.token && { authorization: 'Bearer ' + red.token }) }, body: JSON.stringify({ foto, edad }), signal: AbortSignal.timeout(115000) }); j = await r.json(); } catch { throw new Error('Se ha cortado la conexión. Prueba otra vez'); }
  if (!r.ok) throw new Error(j.error || 'No ha salido el avatar'); return { e: j.edades, i: await corta(j.tira) };
}
