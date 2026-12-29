// Foto carnet: la que ponga cada uno, o sus iniciales. Se reduce en el móvil antes de guardarla.
const lim = s => String(s ?? '').replace(/[&<>"']/g, '');
const ini = n => lim(n).trim().split(/\s+/).slice(0, 2).map(p => p[0] || '').join('').toUpperCase() || '·';
export const valida = f => typeof f === 'string' && /^data:image\/jpeg;base64,[A-Za-z0-9+/=]{100,7000}$/.test(f);
export const cara = p => valida(p?.foto) ? `<img class="ret" src="${p.foto}" alt="">` : `<span class="ret" aria-hidden="true">${ini(p?.nombre)}</span>`;
export const caraURL = p => valida(p?.foto) ? p.foto : 'data:image/svg+xml,' + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="90" height="90"><rect width="90" height="90" fill="#e1e5e8"/><text x="45" y="57" font-family="Arial,sans-serif" font-size="34" font-weight="600" fill="#3b444c" text-anchor="middle">${ini(p?.nombre)}</text></svg>`);
export async function reduce(archivo) {
  const u = URL.createObjectURL(archivo); try { const i = new Image(); i.src = u; await i.decode(); const w = 104, h = 128, c = document.createElement('canvas'); c.width = w; c.height = h; const e = Math.max(w / i.naturalWidth, h / i.naturalHeight), a = i.naturalWidth * e, b = i.naturalHeight * e; c.getContext('2d').drawImage(i, (w - a) / 2, (h - b) * .35, a, b); for (const q of [.72, .55, .4, .25]) { const f = c.toDataURL('image/jpeg', q); if (valida(f)) return f; } return null; } finally { URL.revokeObjectURL(u); }
}
