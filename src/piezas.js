// Taller de piezas: materiales, vajilla, montones y botellas con los que se modela toda la comida.
import * as T from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
export { T };
export const azar = s => () => { s |= 0; s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
const memo = f => { const c = new Map(); return (...a) => { const k = JSON.stringify(a); if (!c.has(k)) c.set(k, f(...a)); return c.get(k); }; };
export const C = { azul: 0x86aec4, mosta: 0xe2a52f, granate: 0x8d2242, verde: 0x3f7a5c, hueso: 0xf3ecdf, madera: 0xb97a45, pizarra: 0x3c4249, plata: 0xc9ced3 };
export const mat = memo((c, r = .6, o = {}) => new T.MeshStandardMaterial({ color: c, roughness: r, ...o }));
export const vidrio = memo((c, op = .45) => new T.MeshStandardMaterial({ color: c, roughness: .08, metalness: 0, transparent: true, opacity: op, envMapIntensity: 1.6, depthWrite: op > .8 }));
export const metal = memo((c = C.plata, r = .25) => new T.MeshStandardMaterial({ color: c, roughness: r, metalness: .9 }));
// Textura moteada: base + manchas [color, cuántas, radio mínimo, radio máximo, opacidad]
export const motas = memo((base, M, r = .7) => {
  const c = document.createElement('canvas'); c.width = c.height = 256; const x = c.getContext('2d'), z = azar(7);
  x.fillStyle = base; x.fillRect(0, 0, 256, 256);
  for (const [col, n, a, b, op = 1] of M) { x.fillStyle = col; x.globalAlpha = op; for (let i = 0; i < n; i++) { x.beginPath(); x.ellipse(z() * 256, z() * 256, a + z() * (b - a), (a + z() * (b - a)) * .8, z() * 3, 0, 7); x.fill(); } }
  const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.wrapS = t.wrapT = 1000; t.anisotropy = 4;
  return new T.MeshStandardMaterial({ map: t, roughness: r });
});
export const caja = memo((x, y, z, r = .04) => new RoundedBoxGeometry(x, y, z, 3, Math.min(r, x / 2.01, y / 2.01, z / 2.01)));
export const bola = memo((r = 1, a = 20, b = 14) => new T.SphereGeometry(r, a, b));
export const cil = memo((a, b, h, s = 32, ab = false, t0 = 0, t = Math.PI * 2) => new T.CylinderGeometry(a, b, h, s, 1, ab, t0, t));
export const toro = memo((r, t, arc = Math.PI * 2, a = 10, b = 28) => new T.TorusGeometry(r, t, a, b, arc));
export const cono = memo((r, h, s = 24, ab = false) => new T.ConeGeometry(r, h, s, 1, ab));
export const torno = memo((P, s = 40) => new T.LatheGeometry(P.map(p => new T.Vector2(...p)), s));
export const capsula = memo((r, l) => new T.CapsuleGeometry(r, l, 6, 14));
export const casq = memo((r, th) => new T.SphereGeometry(r, 18, 6, 0, Math.PI * 2, 0, th));
// Disco con canto redondeado (tortillas, pizzas, tartas)
export const disco = memo((r, h, k = .05) => { k = Math.min(k, h / 2.01); const P = [[0, 0], [r - k, 0]]; for (let i = 1; i <= 5; i++) { const a = -Math.PI / 2 + i / 5 * Math.PI / 2; P.push([r - k + Math.cos(a) * k, k + Math.sin(a) * k]); } for (let i = 0; i <= 5; i++) { const a = i / 5 * Math.PI / 2; P.push([r - k + Math.cos(a) * k, h - k + Math.sin(a) * k]); } P.push([0, h]); const g = new T.LatheGeometry(P.map(p => new T.Vector2(...p)), 48); const u = g.attributes.uv, q = g.attributes.position; for (let i = 0; i < u.count; i++) u.setXY(i, q.getX(i) / r / 2 + .5 + q.getY(i) * .3, q.getZ(i) / r / 2 + .5); return g; });
export const pon = (g, geo, m, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0, s = 1) => {
  const o = new T.Mesh(geo, m); o.position.set(x, y, z); o.rotation.set(rx, ry, rz); Array.isArray(s) ? o.scale.set(...s) : o.scale.setScalar(s);
  o.castShadow = !(m.transparent && m.opacity < .6); o.receiveShadow = true; g.add(o); return o;
};
const _o = new T.Object3D(), _c = new T.Color();
// Muchas piezas iguales de una vez. L: [x,y,z,rx,ry,rz,escala,color]
export const varios = (g, geo, m, L) => {
  const o = new T.InstancedMesh(geo, m, L.length);
  L.forEach(([x, y, z, a = 0, b = 0, c = 0, s = 1, col], i) => { _o.position.set(x, y, z); _o.rotation.set(a, b, c); Array.isArray(s) ? _o.scale.set(...s) : _o.scale.setScalar(s); _o.updateMatrix(); o.setMatrixAt(i, _o.matrix); if (col != null) o.setColorAt(i, _c.set(col)); });
  o.castShadow = o.receiveShadow = true; o.frustumCulled = false; g.add(o); return o;
};
// Montón en cúpula, de abajo arriba. giro: cuánto se tumban las piezas (0 planas, 1 al azar)
export const monton = (g, geo, cols, z, { n = 40, r = .5, h = .3, y = .1, giro = 1, s = 1, ro = .6, m, dob } = {}) => varios(g, geo, m || mat(0xffffff, ro, dob ? { side: 2 } : {}), Array.from({ length: n }, (_, i) => {
  const a = i * 2.39996 + z() * .5, q = Math.sqrt((i + .5) / n), d = r * q; const alto = h * (1 - q * q);
  return [Math.cos(a) * d, y + alto + (z() - .5) * .05, Math.sin(a) * d, (z() - .5) * 3 * giro, z() * 6.3, (z() - .5) * 3 * giro, Array.isArray(s) ? s : s * (.88 + z() * .24), cols[i % cols.length]];
}));
export const anillo = (n, r, y, f = () => [], a0 = 0) => Array.from({ length: n }, (_, i) => { const a = a0 + i / n * Math.PI * 2; return [Math.sin(a) * r, y, Math.cos(a) * r, ...f(a, i)]; });
export const plato = (g, r = .72, c = C.azul, borde = C.hueso) => { pon(g, torno([[0, .03], [r * .5, .03], [r * .62, .035], [r * .9, .1], [r, .125], [r, .145], [r * .88, .12], [r * .64, .065], [0, .06]]), mat(c, .28, { side: 2 })); pon(g, toro(r, .013), mat(borde, .3), 0, .137, 0, Math.PI / 2); return .065; };
export const bol = (g, r = .6, h = .42, c = C.mosta, dentro = C.hueso) => { pon(g, torno([[0, .02], [r * .45, .0], [r * .5, .03], [r * .8, h * .4], [r * .97, h * .8], [r, h]]), mat(c, .28, { side: 2 })); pon(g, torno([[0, .06], [r * .45, .06], [r * .76, h * .42], [r * .93, h * .8], [r * .97, h]]), mat(dentro, .35, { side: 2 })); pon(g, toro(r * .985, .016), mat(c, .28), 0, h, 0, Math.PI / 2); return h; };
export const tabla = (g, x = 1.4, z = .95, c = C.madera) => { pon(g, caja(x, .08, z, .035), motas('#' + new T.Color(c).getHexString(), [['#8a5429', 26, 1, 26, .13], ['#e0a870', 20, 1, 24, .14]], .65), 0, .045, 0); return .085; };
export const pizarra = (g, x = 1.4, z = .9) => { pon(g, caja(x, .05, z, .02), mat(C.pizarra, .75), 0, .03, 0); return .055; };
export const fuente = (g, x = 1.4, z = .95, c = C.granate, relleno, y = .24) => { // de horno
  const e = .05, m = mat(c, .3); pon(g, caja(x, .06, z, .03), m, 0, .04, 0);
  for (const s of [-1, 1]) { pon(g, caja(x, .28, e, .024), m, 0, .16, s * (z - e) / 2); pon(g, caja(e, .28, z, .024), m, s * (x - e) / 2, .16, 0); pon(g, caja(.14, .05, .42, .024), m, s * (x / 2 + .04), .25, 0); }
  if (relleno) pon(g, caja(x - e * 1.6, .2, z - e * 1.6, .05), relleno, 0, y - .1, 0); return y;
};
export const olla = (g, c, sopa, r = .58, h = .52) => { pon(g, torno([[0, .02], [r * .92, .02], [r, .08], [r, h], [r * 1.04, h + .02], [r * .95, h + .02], [r * .94, .1], [0, .1]]), mat(c, .3)); for (const s of [-1, 1]) pon(g, toro(.11, .032, Math.PI), mat(c, .3), s * r, h * .72, 0, Math.PI / 2, 0, -s * Math.PI / 2); pon(g, cil(r * .94, r * .94, .02, 40), sopa, 0, h * .84, 0); return h * .86; };
export const cuenco = (g, x, z, c, relleno, y = .06, r = .17) => { pon(g, torno([[0, 0], [r * .6, 0], [r, r * .8], [r * .9, r * .8], [0, r * .4]], 24), mat(c, .3, { side: 2 }), x, y, z); pon(g, disco(r * .88, .03, .01), relleno, x, y + r * .6, z); };
export const hoja = memo(() => { const g = new T.SphereGeometry(1, 10, 8); g.scale(.09, .012, .045); return g; });
export const verde = (g, L, c = 0x4c8a3a) => varios(g, hoja(), mat(0xffffff, .6), L.map(p => [...p, 0, p[0] * 9, .25, 1, c]));
const etiqueta = memo((txt, fondo, tinta, op) => {
  const c = document.createElement('canvas'); c.width = 256; c.height = 160; const x = c.getContext('2d'); x.fillStyle = fondo; x.fillRect(0, 0, 256, 160); x.fillStyle = tinta; x.fillRect(0, 12, 256, 5); x.fillRect(0, 143, 256, 5);
  let s = 84; do x.font = `800 ${s -= 4}px "Sansita Swashed",cursive`; while (x.measureText(txt).width > 214); x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(txt, 128, 84);
  const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; return new T.MeshStandardMaterial({ map: t, roughness: .7 });
});
const FORMA = { // [perfil, y de la etiqueta, alto, radio]
  cava: [[[0, 0], [.17, 0], [.19, .04], [.19, .62], [.16, .82], [.09, 1.05], [.07, 1.2], [.075, 1.36], [0, 1.36]], .36, .34, .19],
  vino: [[[0, 0], [.155, 0], [.17, .03], [.17, .86], [.15, .95], [.07, 1.04], [.062, 1.1], [.062, 1.4], [0, 1.4]], .48, .46, .17],
  birra: [[[0, 0], [.115, 0], [.13, .03], [.13, .52], [.1, .64], [.052, .78], [.05, .92], [0, .92]], .3, .26, .13],
  licor: [[[0, 0], [.2, 0], [.225, .03], [.225, .72], [.19, .83], [.075, .9], [.07, 1.1], [0, 1.1]], .4, .4, .225],
  pet: [[[0, 0], [.16, 0], [.19, .05], [.18, .4], [.195, .5], [.195, .85], [.14, 1.08], [.06, 1.2], [.06, 1.27], [0, 1.27]], .67, .3, .197],
};
export const botella = (g, forma, { v, txt, fondo = '#f6efe0', tinta = '#5a1230', tapa = C.mosta, x = 0, z = 0, op = .92, ry = 0, s = 1 }) => {
  const b = new T.Group(), [P, y, h, r] = FORMA[forma], top = P.at(-1)[1]; b.position.set(x, 0, z); b.rotation.y = ry; b.scale.setScalar(s); g.add(b);
  const cu = pon(b, torno(P, 28), vidrio(v, op)); cu.castShadow = true;
  if (forma === 'cava') { pon(b, cil(.081, .105, .36, 24), mat(tapa, .35, { metalness: .5 }), 0, top - .2, 0); pon(b, bola(.085), mat(tapa, .35, { metalness: .5 }), 0, top, 0, 0, 0, 0, [1, .7, 1]); }
  else if (forma === 'vino') pon(b, cil(.068, .07, .28, 24), mat(tapa, .4), 0, top - .13, 0);
  else pon(b, cil(P.at(-2)[0] * 1.15, P.at(-2)[0] * 1.15, .08, 20), mat(tapa, .4), 0, top, 0);
  if (txt) pon(b, cil(r + .004, r + .004, h, 24, true, -1.25, 2.5), etiqueta(txt, fondo, tinta), 0, y, 0).castShadow = false;
  return b;
};
export const copa = (g, x, z, bebida, tipo = 'flauta', s = 1) => {
  const o = new T.Group(); o.position.set(x, 0, z); o.scale.setScalar(s); g.add(o); const v = vidrio(0xdfeaf0, .34);
  if (tipo === 'vaso') { pon(o, torno([[0, .02], [.13, .02], [.16, .4]], 24), new T.MeshStandardMaterial({ color: 0xdfeaf0, transparent: true, opacity: .34, roughness: .08, side: 2, depthWrite: false })); if (bebida != null) pon(o, cil(.145, .125, .28, 24), vidrio(bebida, .85), 0, .17, 0); return o; }
  const f = tipo === 'flauta'; pon(o, cil(.12, .13, .015, 24), v, 0, .01, 0); pon(o, cil(.013, .013, .34, 8), v, 0, .18, 0);
  pon(o, torno(f ? [[0, .34], [.05, .38], [.085, .55], [.08, .84]] : [[0, .34], [.1, .4], [.16, .54], [.13, .74]], 24), v);
  pon(o, torno(f ? [[0, .35], [.045, .39], [.078, .55], [.076, .72], [0, .72]] : [[0, .35], [.09, .4], [.15, .54], [0, .55]], 24), vidrio(bebida, .85)); return o;
};
// Sitios para n botellas
export const corro = n => [[[0, 0]], [[-.24, .04], [.24, -.04]], [[-.3, .16], [.3, .16], [0, -.26]], [[-.26, .26], [.26, .26], [-.26, -.26], [.26, -.26]], [[-.38, .22], [.38, .22], [0, .34], [-.22, -.24], [.24, -.24]], [[-.44, .24], [0, .28], [.44, .24], [-.44, -.24], [0, -.2], [.44, -.24]]][n - 1];
