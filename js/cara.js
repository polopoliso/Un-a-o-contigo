// Avatares 3D: cada persona se monta con piezas ya dibujadas (cara, ropa, barba, pelo y gafas) y se tiñe en el móvil.
// look: [forma, piel, pelo, color de pelo, barba, gafas, ropa de casa, color de ropa]
const PIEL = [[241, 205, 180], [232, 186, 154], [208, 160, 124], [176, 126, 92], [138, 94, 66], [96, 64, 47]];
const PELO = [[40, 32, 30], [72, 50, 38], [116, 80, 53], [158, 112, 66], [206, 168, 112], [150, 74, 44], [178, 178, 182]];
const TELA = [[255, 255, 255], [96, 112, 132], [60, 74, 92], [128, 58, 58], [74, 104, 88], [172, 150, 118], [58, 58, 62]];
export const RASGOS = [['Cara', 6], ['Piel', PIEL.length], ['Pelo', 12], ['Color de pelo', PELO.length], ['Barba', 5], ['Gafas', 4], ['Ropa', 4], ['Color de ropa', TELA.length]];
const CASA = [0, 1, 3, 5]; // camiseta, camisa, jersey, sudadera
const lim = s => String(s ?? '').replace(/[&<>"']/g, ''), num = s => { let h = 7; for (const c of String(s || '·')) h = (h * 31 + c.charCodeAt(0)) >>> 0; return h; };
export const valida = f => typeof f === 'string' && /^data:image\/jpeg;base64,[A-Za-z0-9+/=]{100,7000}$/.test(f);
export function caraAzar(el, s = Math.floor(Math.random() * 1e9)) { const r = n => { s = (s * 48271 + 11) % 2147483647; return s % n; }, m = el === 'a' ? 1 : el === 'o' ? 0 : r(2); return m ? [[1, 3, 5][r(3)], r(6), [3, 4, 5, 6, 7, 10][r(6)], r(6), 0, r(5) ? 0 : 1 + r(3), r(4), r(7)] : [[0, 2, 4][r(3)], r(6), [0, 1, 2, 8, 9, 6][r(20) === 0 ? 3 : r(3) ? r(3) : 4 + r(2)], r(6), r(3) ? 0 : 1 + r(4), r(5) ? 0 : 1 + r(3), r(4), r(7)]; }
const mira = p => { const l = Array.isArray(p?.look) && p.look.length === 8 ? p.look : caraAzar(p?.el, num(p?.nombre || p?.id) % 2147483646 + 1); return l.map((x, i) => Math.abs(Math.round(+x || 0)) % RASGOS[i][1]); };
// Lo que llevas puesto depende de a qué te dedicas y de cuánto tienes
export const viste = (puesto, area, pat) => /médic|enfermer|farmac|laborat|veterin|biólog|psicól|fisio|dentist/i.test(puesto) ? 8 : /cocin|chef|panad|carnic/i.test(puesto) ? 6 : /albañil|soldad|grúa|electric|fontan|mecán|obra|solar|ascensor|almac|bomber|topógraf|agríc|pesca|buzo/i.test(puesto) ? 7 : pat > 1.5e6 || /director|abogad|juez|notari|diplom|interventor/i.test(puesto) ? 4 : pat > 4e5 || /comercial|gestor|asesor|proyecto|inmobiliari|contable/i.test(puesto) ? 2 : null;
const piezas = {}, img = n => piezas[n] ||= new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => { delete piezas[n]; no(new Error(n)); }; i.src = `/img/av/${n}.webp`; });
const hechas = new Map(), haciendo = new Map();
function tinte(i, c) { const k = document.createElement('canvas'); k.width = i.width; k.height = i.height; const x = k.getContext('2d'); x.drawImage(i, 0, 0); x.globalCompositeOperation = 'multiply'; x.fillStyle = `rgb(${c})`; x.fillRect(0, 0, k.width, k.height); x.globalCompositeOperation = 'destination-in'; x.drawImage(i, 0, 0); return k; }
const datos = p => { const l = mira(p), e = +p?.edad || 30, ed = e < 42 ? 0 : e < 63 ? 1 : 2, cana = Math.round(Math.max(0, Math.min(1, (e - 46) / 24)) * 5), ropa = p?.ropa ?? CASA[l[6]]; return { l, ed, cana, ropa, k: [...l, ed, cana, ropa].join('-') }; };
async function monta({ l, ed, cana, ropa, k }) {
  const [f, piel, pelo, cp, ba, ga, , ct] = l, c = f % 2, P = PELO[cp].map((v, i) => Math.round(v + ([196, 197, 202][i] - v) * cana / 5));
  const [cuerpo, tela, barba, cab, gaf] = await Promise.all([img(`p${f}${ed}`), img(`r${c}${ropa}`), ba ? img(`b${f}${ba - 1}`) : 0, pelo < 11 ? img(`h${c}${pelo}`) : 0, ga ? img(`g${ga - 1}`) : 0]);
  const v = document.createElement('canvas'); v.width = 240; v.height = 292; const x = v.getContext('2d'), g = x.createLinearGradient(0, 0, 0, 292); g.addColorStop(0, '#5a7083'); g.addColorStop(1, '#263440'); x.fillStyle = g; x.fillRect(0, 0, 240, 292);
  x.drawImage(tinte(cuerpo, PIEL[piel]), 0, 0); x.drawImage([0, 1, 3, 5].includes(ropa) ? tinte(tela, TELA[ct]) : tela, 0, 0); if (barba) x.drawImage(tinte(barba, P), 0, 0); if (cab) x.drawImage(tinte(cab, P), 0, 0); if (gaf) x.drawImage(gaf, 0, 0); return v.toDataURL('image/webp', .9);
}
export function retrato(p) { const d = datos(p); if (hechas.has(d.k)) return Promise.resolve(hechas.get(d.k)); let q = haciendo.get(d.k); if (!q) { q = monta(d).then(u => { hechas.set(d.k, u); if (hechas.size > 80) hechas.delete(hechas.keys().next().value); return u; }).finally(() => haciendo.delete(d.k)); haciendo.set(d.k, q); } return q; }
export function cara(p) {
  if (valida(p?.foto)) return `<img class="ret" src="${p.foto}" alt="">`; const d = datos(p), u = hechas.get(d.k); if (u) return `<img class="ret" src="${u}" alt="">`;
  retrato(p).then(u => { for (const i of document.querySelectorAll(`img[data-av="${d.k}"]`)) { i.src = u; i.removeAttribute('data-av'); } }).catch(() => {}); return `<img class="ret" data-av="${d.k}" src="data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7" alt="">`;
}
export const caraURL = p => valida(p?.foto) ? Promise.resolve(p.foto) : retrato(p);
export async function reduce(archivo) {
  const u = URL.createObjectURL(archivo); try { const i = new Image(); i.src = u; await i.decode(); const w = 104, h = 128, c = document.createElement('canvas'); c.width = w; c.height = h; const e = Math.max(w / i.naturalWidth, h / i.naturalHeight), a = i.naturalWidth * e, b = i.naturalHeight * e; c.getContext('2d').drawImage(i, (w - a) / 2, (h - b) * .35, a, b); for (const q of [.72, .55, .4, .25]) { const f = c.toDataURL('image/jpeg', q); if (valida(f)) return f; } return null; } finally { URL.revokeObjectURL(u); }
}
