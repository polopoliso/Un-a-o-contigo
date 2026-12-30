import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { prepara, altura, esSuelo, azar, TRAMPAS, R, COPA, topoFuera, barra, bloque } from './fisica.js';
export const COLORES = ['#ff4b3e', '#ffb800', '#2f7bff', '#19b36b', '#ff6fb5', '#8a4bff', '#ff7a1a', '#12c4d6', '#ffffff', '#30343f', '#a8d600', '#b0673a'];
export const GORROS = ['Sin nada', 'Chef', 'Lana', 'Copa', 'Fiesta', 'Cuernos', 'Flor', 'Tupé', 'Patito', 'Aletas'];
const TEMA = {
  pinar: { cielo: '#9fe0f5', suelo: '#8fcf5b', suelo2: '#7fc04e', a: '#2fae5a', b: '#29a152', muro: '#fff4d6', pie: '#c98a4b', sol: '#fff3d0', amb: '#d9f3ff' },
  playa: { cielo: '#7fdcf2', suelo: '#ffe0a0', suelo2: '#f8d288', a: '#17b8a6', b: '#12ab9a', muro: '#ffffff', pie: '#ff7f5c', sol: '#fff0c8', amb: '#dff7ff' },
  cocina: { cielo: '#ffd9c2', suelo: '#fff8ee', suelo2: '#ef5b4c', a: '#ffc93c', b: '#fabd27', muro: '#d8433a', pie: '#8f2a2a', sol: '#ffffff', amb: '#ffeede' },
  nieve: { cielo: '#bcd9f7', suelo: '#ffffff', suelo2: '#e9f2fc', a: '#5a8fe6', b: '#5184dc', muro: '#ffd34d', pie: '#7a4d35', sol: '#fff6ea', amb: '#dfeaff' },
  verbena: { cielo: '#2a1f5c', suelo: '#43338a', suelo2: '#4c3b99', a: '#ff5d8f', b: '#f55084', muro: '#ffe14d', pie: '#1d1647', sol: '#ffd9f0', amb: '#a99bff' },
};
const C = h => new THREE.Color(h), mat = (o = {}) => new THREE.MeshLambertMaterial(o), VC = mat({ vertexColors: true });
const caja = (x, y, z) => new THREE.BoxGeometry(x, y, z), cil = (a, b, h, n = 14) => new THREE.CylinderGeometry(a, b, h, n), bola = (r, n = 14) => new THREE.SphereGeometry(r, n, Math.ceil(n * .7)), aro = (r, g, n = 24, arc) => new THREE.TorusGeometry(r, g, 8, n, arc), cono = (r, h, n = 12) => new THREE.ConeGeometry(r, h, n);
// pieza: geometría + color + posición + escala + giro
const pz = (g, c, p = [0, 0, 0], s = 1, r = [0, 0, 0]) => { g = g.index ? g.toNonIndexed() : g; g.applyMatrix4(new THREE.Matrix4().compose(new THREE.Vector3(...p), new THREE.Quaternion().setFromEuler(new THREE.Euler(...r)), Array.isArray(s) ? new THREE.Vector3(...s) : new THREE.Vector3(s, s, s))); const n = g.attributes.position.count, k = C(c), a = new Float32Array(n * 3); for (let i = 0; i < n; i++) k.toArray(a, i * 3); g.setAttribute('color', new THREE.BufferAttribute(a, 3)); g.deleteAttribute('uv'); return g; };
const malla = (ps, m = VC, sombra = 1) => { const q = new THREE.Mesh(mergeGeometries(ps), m); q.castShadow = !!sombra; q.receiveShadow = true; return q; };

const ADORNOS = {
  pinar: [
    [10, () => [pz(cil(.18, .26, 1.3), '#8a5a33', [0, .65, 0]), pz(bola(1.1, 9), '#2c8f4b', [0, 2, 0], [1.25, .75, 1.25]), pz(bola(.8, 9), '#38a558', [.5, 2.5, .2], [1.1, .7, 1.1])]],
    [6, () => [pz(cono(.95, 1.7, 8), '#1f7d46', [0, 1.5, 0]), pz(cono(.7, 1.3, 8), '#2a9354', [0, 2.4, 0]), pz(cil(.15, .18, .8), '#8a5a33', [0, .4, 0])]],
    [5, () => [pz(new THREE.DodecahedronGeometry(.6), '#c9c2b4', [0, .25, 0], [1.2, .8, 1]), pz(new THREE.DodecahedronGeometry(.35), '#b7af9f', [.7, .15, .3])]],
    [9, () => [pz(cil(.09, .13, .32), '#fff3dc', [0, .16, 0]), pz(bola(.28, 10), '#e8792e', [0, .34, 0], [1, .55, 1]), pz(cil(.06, .08, .2), '#fff3dc', [.36, .1, .1]), pz(bola(.17, 10), '#e8792e', [.36, .21, .1], [1, .55, 1])]],
    [8, () => [0, 1, 2, 3, 4].map(i => pz(bola(.09, 6), i ? '#ffffff' : '#ffd02e', i ? [Math.cos(i * 1.57) * .13, .3, Math.sin(i * 1.57) * .13] : [0, .32, 0])).concat(pz(cil(.02, .02, .3, 5), '#3b9a4c', [0, .15, 0]))]],
  playa: [
    [6, () => [pz(cil(.12, .2, 2.6), '#b98045', [0, 1.3, 0], 1, [0, 0, .12]), ...[0, 1, 2, 3, 4, 5].map(i => pz(bola(.8, 8), i % 2 ? '#22a35a' : '#2fbb6a', [-.16 + Math.cos(i * 1.05) * .7, 2.55, Math.sin(i * 1.05) * .7], [1, .13, .34], [0, -i * 1.05, -.3])), pz(bola(.14, 8), '#7a4a26', [0, 2.35, .15])]],
    [7, () => [pz(cil(.04, .04, 2), '#ffffff', [0, 1, 0]), ...[0, 1, 2, 3, 4, 5, 6, 7].map(i => pz(new THREE.ConeGeometry(1.15, .55, 3, 1, false, i * .785, .785), i % 2 ? '#ff4b3e' : '#ffffff', [0, 1.95, 0])), pz(caja(.7, .06, 1.6), '#2f7bff', [1.3, .04, .2], 1, [0, .3, 0])]],
    [5, () => [pz(cil(.55, .7, .55, 8), '#f0c06a', [0, .27, 0]), pz(cil(.3, .42, .5, 8), '#f0c06a', [0, .78, 0]), pz(cono(.1, .4, 4), '#ff4b3e', [0, 1.2, 0])]],
    [6, () => [pz(bola(.34, 12), '#ffffff', [0, .34, 0]), pz(bola(.345, 12), '#ffb800', [0, .34, 0], [1.01, 1.01, .5]), pz(bola(.345, 12), '#ff4b3e', [0, .34, 0], [.5, 1.02, 1.01])]],
    [4, () => [0, 1, 2, 3, 4].map(i => pz(cono(.16, .6, 5), '#ff8d5c', [Math.cos(i * 1.257) * .2, .08, Math.sin(i * 1.257) * .2], [1, 1, .5], [Math.PI / 2, 0, -i * 1.257 + Math.PI / 2 - Math.PI])).concat(pz(bola(.16, 8), '#ff8d5c', [0, .08, 0], [1, .5, 1]))]],
  cocina: [
    [4, () => [pz(cil(1.1, .95, .4, 24), '#333a46', [0, .25, 0]), pz(cil(1, 1, .02, 24), '#1f242d', [0, .46, 0]), pz(caja(1.7, .14, .28), '#22262e', [1.8, .36, 0]), pz(bola(.62, 14), '#ffffff', [0, .48, 0], [1.1, .1, 1]), pz(bola(.26, 12), '#ffb800', [.08, .54, 0], [1, .6, 1])]],
    [8, () => [pz(bola(.6, 14), '#f0382b', [0, .5, 0], [1, .86, 1]), ...[0, 1, 2, 3, 4].map(i => pz(cono(.1, .42, 4), '#2fa14c', [Math.cos(i * 1.257) * .18, 1.02, Math.sin(i * 1.257) * .18], [1, 1, .4], [0, -i * 1.257, -1.3]))]],
    [6, () => [pz(bola(.5, 14), '#ffdf3a', [0, .42, 0], [1.3, .84, .9]), pz(bola(.14, 8), '#ffdf3a', [.66, .42, 0]), pz(bola(.14, 8), '#6cbf3f', [-.66, .42, 0], [.6, .8, .8])]],
    [5, () => [pz(cil(.34, .3, 1, 12), '#ffffff', [0, .5, 0]), pz(cil(.36, .36, .28, 12), '#8d98a8', [0, 1.12, 0]), pz(bola(.36, 12), '#8d98a8', [0, 1.25, 0], [1, .5, 1])]],
    [5, () => [pz(cil(.16, .2, 1.1, 10), '#c58b4e', [0, .55, 0], 1), pz(bola(.42, 12), '#c58b4e', [0, 1.45, 0], [1, 1.35, .35])]],
    [5, () => [pz(bola(.42, 12), '#f7efe6', [0, .36, 0], [1, .9, 1]), pz(cono(.18, .5, 8), '#f7efe6', [0, .86, 0]), pz(bola(.43, 12), '#c69bd0', [0, .3, 0], [.6, .8, 1.01])]]],
  nieve: [
    [11, () => [pz(cil(.15, .2, .7), '#6f4a33', [0, .35, 0]), pz(cono(1.05, 1.5, 9), '#2d6f63', [0, 1.3, 0]), pz(cono(.8, 1.2, 9), '#36806f', [0, 2.1, 0]), pz(cono(.82, .5, 9), '#ffffff', [0, 2.52, 0], [.72, 1, .72]), pz(cono(1.07, .5, 9), '#ffffff', [0, 1.83, 0], [.7, .7, .7])]],
    [4, () => [pz(bola(.6, 14), '#ffffff', [0, .5, 0]), pz(bola(.42, 14), '#ffffff', [0, 1.28, 0]), pz(cono(.08, .4, 7), '#ff7a1a', [0, 1.28, .5], 1, [1.57, 0, 0]), pz(bola(.05, 6), '#22283a', [-.14, 1.4, .37]), pz(bola(.05, 6), '#22283a', [.14, 1.4, .37]), pz(aro(.36, .09), '#ff4b3e', [0, .98, 0], 1, [1.57, 0, 0])]],
    [4, () => [pz(caja(1.5, 1, 1.2), '#a8683c', [0, .5, 0]), pz(caja(1.25, .16, 1.6), '#ffffff', [-.42, 1.28, 0], 1, [0, 0, .75]), pz(caja(1.25, .16, 1.6), '#ffffff', [.42, 1.28, 0], 1, [0, 0, -.75]), pz(caja(1.4, .7, 1.18), '#a8683c', [0, 1, 0], [.6, 1, 1]), pz(caja(.34, .6, .06), '#5d3820', [0, .3, .61]), pz(caja(.26, .26, .06), '#ffe07a', [.5, .6, .61])]],
    [6, () => [pz(new THREE.DodecahedronGeometry(.6), '#8d9ab3', [0, .2, 0], [1.2, .8, 1]), pz(bola(.6, 9), '#ffffff', [0, .5, 0], [1.05, .35, .9])]]],
  verbena: [
    [5, () => [pz(caja(1.7, .9, 1), '#ffffff', [0, .45, 0]), ...[0, 1, 2, 3, 4].map(i => pz(caja(.36, .1, 1.3), i % 2 ? '#ffffff' : '#ff4b3e', [-.72 + i * .36, 1.95, .1], 1, [.22, 0, 0])), pz(cil(.04, .04, 1.9), '#ffe14d', [-.8, .95, .5]), pz(cil(.04, .04, 1.9), '#ffe14d', [.8, .95, .5]), pz(caja(1.72, .1, 1.02), '#12c4d6', [0, .92, 0])]],
    [8, () => [pz(cil(.05, .07, 2.6), '#241b57', [0, 1.3, 0]), pz(bola(.26, 12), '#ffe37a', [0, 2.7, 0]), pz(bola(.16, 10), '#ff8fc0', [.35, 2.35, 0]), pz(bola(.16, 10), '#7fe8ff', [-.35, 2.35, 0]), pz(caja(.8, .03, .03), '#241b57', [0, 2.5, 0])]],
    [6, () => [['#ff4b3e', 0, 0], ['#12c4d6', .4, -.2], ['#ffb800', -.35, .15]].flatMap(([c, x, z], i) => [pz(bola(.34, 12), c, [x, 2 + i * .22, z], [1, 1.2, 1]), pz(cil(.012, .012, 1.8, 4), '#ffffff', [x * .5, .9, z * .5])]).concat(pz(caja(.4, .3, .4), '#8a4bff', [0, .15, 0]))],
    [4, () => [pz(cil(1, 1.1, .25, 18), '#8a4bff', [0, .12, 0]), pz(cil(.1, .1, 1.6), '#ffe14d', [0, 1, 0]), pz(cono(1.25, .7, 12), '#ff5d8f', [0, 2.05, 0]), ...[0, 1, 2, 3].map(i => pz(bola(.24, 8), ['#ffffff', '#ffb800', '#12c4d6', '#a8d600'][i], [Math.cos(i * 1.57) * .75, .65, Math.sin(i * 1.57) * .75], [1.3, .8, .7]))]]],
};
const GO = {
  1: () => [pz(cil(.12, .11, .12), '#fff', [0, .19, 0]), pz(bola(.13, 10), '#fff', [0, .3, 0], [1, .7, 1]), pz(bola(.09, 8), '#f1f1f1', [.09, .3, .04]), pz(bola(.09, 8), '#f1f1f1', [-.08, .31, -.04])],
  2: () => [pz(bola(.17, 12), '#2f7bff', [0, .1, 0], [1.02, .85, 1.02]), pz(aro(.155, .035), '#fff', [0, .1, 0], 1, [1.57, 0, 0]), pz(bola(.06, 8), '#fff', [0, .27, 0])],
  3: () => [pz(cil(.17, .17, .02, 18), '#22242c', [0, .145, 0]), pz(cil(.125, .115, .22, 16), '#22242c', [0, .25, 0]), pz(cil(.127, .122, .05, 16), '#ff4b3e', [0, .175, 0])],
  4: () => [pz(cono(.12, .32, 14), '#ff6fb5', [0, .3, 0]), pz(aro(.075, .014), '#ffe14d', [0, .27, 0], 1, [1.57, 0, 0]), pz(bola(.045, 8), '#ffe14d', [0, .47, 0])],
  5: () => [-1, 1].map(s => pz(cono(.05, .2, 8), '#fff2d8', [s * .13, .2, 0], 1, [0, 0, -s * .5])).concat(pz(aro(.14, .025), '#8a5a33', [0, .1, 0], 1, [1.57, 0, 0])),
  6: () => [pz(cil(.012, .012, .16, 5), '#2fa14c', [0, .23, 0]), ...[0, 1, 2, 3, 4].map(i => pz(bola(.055, 8), '#ff6fb5', [Math.cos(i * 1.257) * .075, .32, Math.sin(i * 1.257) * .075], [1, .6, 1])), pz(bola(.045, 8), '#ffe14d', [0, .34, 0])],
  7: () => [pz(bola(.13, 10), '#3a2113', [0, .15, -.02], [1.1, .5, 1.15]), pz(bola(.1, 10), '#4a2b19', [0, .2, .08], [1.2, .9, .9]), pz(bola(.07, 10), '#5a3520', [0, .25, .13])],
  8: () => [pz(bola(.11, 10), '#ffd61f', [0, .22, -.02], [1, .75, 1.25]), pz(bola(.08, 10), '#ffd61f', [0, .33, .06]), pz(cono(.035, .08, 6), '#ff7a1a', [0, .32, .16], [1.2, 1, .6], [1.57, 0, 0]), pz(bola(.014, 5), '#222', [.045, .35, .12]), pz(bola(.014, 5), '#222', [-.045, .35, .12])],
  9: () => [pz(cono(.1, .26, 4), '#19b36b', [0, .24, -.03], [.3, 1, 1], [-.35, 0, 0]), ...[-1, 1].map(s => pz(cono(.07, .2, 4), '#19b36b', [s * .2, 0, 0], [1, 1, .3], [0, 0, -s * 1.9]))],
  corona: () => [pz(cil(.13, .12, .07, 14), '#ffcf23', [0, .18, 0]), ...[0, 1, 2, 3, 4].flatMap(i => [pz(cono(.04, .12, 5), '#ffcf23', [Math.cos(i * 1.257) * .11, .26, Math.sin(i * 1.257) * .11]), pz(bola(.022, 6), '#ff4b3e', [Math.cos(i * 1.257) * .11, .33, Math.sin(i * 1.257) * .11])])],
};
const GC = {};
export class Bola {
  constructor(c, g, fantasma) {
    this.g = new THREE.Group(); const o = fantasma ? { transparent: true, opacity: .62 } : {};
    this.cuerpo = new THREE.Mesh(mergeGeometries([pz(bola(R, 24), COLORES[c] || COLORES[0]), pz(aro(R * .985, .018, 30), c === 8 ? '#ff4b3e' : '#ffffff')]), mat({ vertexColors: true, ...o })); this.cuerpo.castShadow = !fantasma;
    this.cara = new THREE.Group(); const k = GC[g] ||= g && GO[g] ? mergeGeometries(GO[g]()) : null; if (k) { const q = new THREE.Mesh(k, mat({ vertexColors: true, ...o })); q.castShadow = !fantasma; q.rotation.x = -.3; q.scale.setScalar(.92); this.cara.add(q); }
    this.ojos = new THREE.Mesh(GC.ojos ||= mergeGeometries([-1, 1].flatMap(s => [pz(bola(.062, 12), '#ffffff', [s * .067, .055, .132]), pz(bola(.034, 10), '#1b1e2b', [s * .065, .06, .176])])), mat({ vertexColors: true, ...o })); this.cara.add(this.ojos);
    this.g.add(this.cuerpo, this.cara); this.rumbo = 0;
  }
  pon(x, z, y, mira) { // rueda de verdad según lo que se mueve
    const dx = x - this.g.position.x, dz = z - this.g.position.z, d = Math.hypot(dx, dz); if (d > 1e-5 && d < 1.2) { this.cuerpo.quaternion.premultiply(new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(dz / d, 0, -dx / d), d / R)); this.rumbo = Math.atan2(dx, dz); }
    this.g.position.set(x, y + R, z); let a = (mira ?? this.rumbo) - this.cara.rotation.y; a = Math.atan2(Math.sin(a), Math.cos(a)); this.cara.rotation.y += a * .14;
  }
}
const FT = { // cómo se ve cada trampa; anima(g,t)
  ventilador: p => { const g = new THREE.Group(), a = new THREE.Group(); g.add(malla([pz(cil(.2, .26, .08), '#30343f', [0, .04, 0]), pz(cil(.05, .05, .3), '#30343f', [0, .2, 0]), pz(aro(.34, .03, 28), '#12c4d6', [0, .48, 0], 1, [0, 1.57, 0])])); const asp = malla([0, 1, 2].map(i => pz(bola(.16, 8), '#ffffff', [0, Math.cos(i * 2.094) * .16, Math.sin(i * 2.094) * .16], [.15, 1, .55], [i * 2.094, 0, 0])).concat(pz(bola(.07, 8), '#ff4b3e'))); asp.position.y = .48; a.add(asp); a.rotation.y = 0; g.add(a); const vi = [0, 1, 2].map(i => { const q = new THREE.Mesh(caja(.42, .015, .05), mat({ color: '#ffffff', transparent: true, opacity: .8 })); g.add(q); return q; }); g.rotation.y = -p.a; return [g, t => { asp.rotation.x = t * 14; vi.forEach((q, i) => { const k = (t * 1.3 + i / 3) % 1; q.position.set(.3 + k * 1.1, .1, (i - 1) * .3); q.material.opacity = .85 * Math.sin(k * 3.14); }); }]; },
  chicle: () => { const g = malla([pz(bola(.62, 16), '#ff79c6', [0, 0, 0], [1.1, .09, .95]), pz(bola(.36, 12), '#ff8fd2', [.42, 0, .3], [1, .16, 1]), pz(bola(.28, 12), '#ff8fd2', [-.4, 0, -.28], [1.1, .2, 1]), pz(bola(.2, 12), '#ffb3e1', [-.1, .04, .1], [1, .5, 1])], VC, 0); return [g]; },
  aceite: () => { const g = malla([pz(cil(.9, .9, .02, 26), '#3a2d6b', [0, .012, 0], [1.08, 1, .92]), pz(cil(.4, .4, .02, 20), '#3a2d6b', [.72, .012, .35]), pz(cil(.3, .3, .02, 20), '#5a4aa3', [-.25, .018, -.2], [1.5, 1, .6]), pz(cil(.12, .12, .02, 14), '#c9bcff', [-.35, .024, -.3], [1.8, 1, .7])], new THREE.MeshPhongMaterial({ vertexColors: true, shininess: 90 }), 0); return [g]; },
  muelle: () => { const g = new THREE.Group(), q = malla([...[0, 1, 2, 3].map(i => pz(aro(.26, .045), '#dfe5ee', [0, .08 + i * .1, 0], 1, [1.57 + .12, 0, 0])), pz(cil(.4, .4, .12, 20), '#ff4b3e', [0, .5, 0]), pz(cil(.24, .24, .02, 20), '#ffffff', [0, .57, 0])]); g.add(q); return [g, (t, z) => { const k = z ? Math.max(0, 1 - (t - z) * 2.5) : 0; q.scale.y = 1 + Math.sin(k * 14) * k * .7; }]; },
  iman: () => { const g = new THREE.Group(), q = malla([pz(aro(.3, .1, 20, Math.PI), '#ff3b30', [0, .55, 0], 1, [0, 0, Math.PI]), pz(cil(.1, .1, .2), '#ff3b30', [-.3, .65, 0]), pz(cil(.1, .1, .2), '#ff3b30', [.3, .65, 0]), pz(cil(.102, .102, .13), '#eef2f7', [-.3, .8, 0]), pz(cil(.102, .102, .13), '#eef2f7', [.3, .8, 0])]); g.add(q); const os = [0, 1].map(() => { const o = new THREE.Mesh(new THREE.RingGeometry(.94, 1, 40), new THREE.MeshBasicMaterial({ color: '#ff3b30', transparent: true })); o.rotation.x = -1.5708; o.position.y = .03; g.add(o); return o; }); return [g, t => { q.rotation.y = Math.sin(t * 1.5) * .5; q.position.y = Math.sin(t * 3) * .05; os.forEach((o, i) => { const k = (t * .6 + i / 2) % 1; o.scale.setScalar(1.5 * (1 - k) + .1); o.material.opacity = k * .7; }); }]; },
  topo: () => { const g = new THREE.Group(); g.add(malla([pz(aro(.42, .14, 18), '#8a5a33', [0, .02, 0], [1, 1, .8], [1.57, 0, 0]), pz(cil(.4, .4, .02, 18), '#3a2415', [0, .02, 0])])); const q = malla([pz(new THREE.CapsuleGeometry(.3, .3, 6, 14), '#7a5236', [0, .28, 0]), pz(bola(.13, 10), '#e8b48c', [0, .42, .26], [1.3, .9, .7]), pz(bola(.055, 8), '#ff6f8f', [0, .5, .36]), pz(bola(.04, 6), '#15161c', [-.12, .58, .25]), pz(bola(.04, 6), '#15161c', [.12, .58, .25]), pz(caja(.05, .09, .03), '#ffffff', [-.03, .33, .34]), pz(caja(.05, .09, .03), '#ffffff', [.03, .33, .34])]); g.add(q); q.position.y = -.9; return [g, t => { const k = topoFuera(t) ? 0 : -.9; q.position.y += (k - q.position.y) * .3; q.visible = q.position.y > -.8; }]; },
  desague: () => { const g = new THREE.Group(); g.add(malla([pz(aro(.3, .07, 26), '#c6ced9', [0, .03, 0], 1, [1.57, 0, 0]), pz(cil(.29, .29, .01, 24), '#0f1522', [0, .015, 0])], VC, 0)); const q = malla([0, 1, 2].map(i => pz(aro(.1 + i * .06, .012, 16, 3.6), '#6ec8ff', [0, .03, 0], 1, [1.57, 0, i * 2])), VC, 0); g.add(q); return [g, t => { q.rotation.y = -t * 5; }]; },
  mareo: () => { const g = new THREE.Group(); const q = malla([0, 1, 2, 3].map(i => pz(aro(.14 + i * .13, .022, 26, 4.8), i % 2 ? '#b8f04a' : '#7a2bd0', [0, .02, 0], 1, [1.57, 0, i * 1.6])), VC, 0); g.add(q, malla([pz(cil(.12, .13, .42), '#1f8f4d', [0, .24, 0]), pz(cil(.045, .11, .14), '#1f8f4d', [0, .52, 0]), pz(cil(.045, .045, .16), '#1f8f4d', [0, .66, 0]), pz(cil(.05, .05, .06), '#c98a4b', [0, .76, 0]), pz(cil(.133, .137, .18), '#fff4d6', [0, .25, 0])])); return [g, t => { q.rotation.y = t * 1.6; g.children[1].rotation.z = Math.sin(t * 4) * .16; }]; },
  barrera: p => { const g = malla([...[0, 1, 2, 3, 4, 5, 6].map(i => pz(caja(.2, .3, .2), i % 2 ? '#ffffff' : '#ff3b30', [-.6 + i * .2, .34, 0])), pz(cil(.12, .14, .5), '#30343f', [-.7, .25, 0]), pz(cil(.12, .14, .5), '#30343f', [.7, .25, 0]), pz(bola(.09, 8), '#ffb800', [-.7, .56, 0]), pz(bola(.09, 8), '#ffb800', [.7, .56, 0])]); g.rotation.y = -p.a; return [g]; },
};
export const hazTrampa = p => { const [g, anima] = FT[p.t](p); return { g, anima, p }; };

export class Mundo {
  constructor(cv) {
    try { this.r = new THREE.WebGLRenderer({ canvas: cv, antialias: true, powerPreference: 'high-performance' }); } catch { this.sin3d = 1; this.r = { setPixelRatio() { }, setSize() { }, render() { }, shadowMap: {} }; } this.r.setPixelRatio(Math.min(devicePixelRatio || 1, 2)); this.r.shadowMap.enabled = true; this.r.shadowMap.type = THREE.PCFShadowMap;
    this.e = new THREE.Scene(); this.c = new THREE.PerspectiveCamera(42, 1, .1, 160); this.sol = new THREE.DirectionalLight('#fff', 2.1); this.sol.castShadow = true; this.sol.shadow.mapSize.set(2048, 2048); Object.assign(this.sol.shadow.camera, { left: -13, right: 13, top: 13, bottom: -13, near: 1, far: 50 }); this.sol.shadow.bias = -.0012; this.sol.shadow.normalBias = .06;
    this.amb = new THREE.HemisphereLight('#fff', '#888', 1.7); this.e.add(this.sol, this.sol.target, this.amb); this.hoyo = null; this.obj = new THREE.Vector3(); this.dist = 11; this.yaw = 0; this.inc = .92; this.ch = []; this.mide();
  }
  mide() { const w = innerWidth, h = innerHeight; this.r.setSize(w, h, false); this.c.aspect = w / h; this.c.fov = w / h < .7 ? 50 : 42; this.c.updateProjectionMatrix(); }
  // Construye el hoyo entero
  monta(h, trampas, tema, semilla = 1) {
    if (this.hoyo) { this.e.remove(this.hoyo); this.hoyo.traverse(o => { if (o.geometry && !Object.values(GC).includes(o.geometry)) o.geometry.dispose(); }); }
    const T = TEMA[tema] || TEMA.pinar, G = this.hoyo = new THREE.Group(), m = this.m = prepara(h, trampas); this.tema = T; this.e.add(G); this.e.background = C(T.cielo); this.e.fog = new THREE.Fog(T.cielo, 34, 75); this.sol.color = C(T.sol); this.sol.intensity = tema === 'verbena' ? 2 : 2.1; this.amb.color = C(T.amb); this.amb.groundColor = C(tema === 'verbena' ? '#a08be8' : T.suelo); this.anim = []; this.tr = {};
    const ps = [], cs = [], tri = (a, b, c, k) => { for (const p of [a, b, c]) { ps.push(...p); cs.push(k.r, k.g, k.b); } }, z = (x, y) => altura(m, x, y);
    const K = { s: C('#f3d38a'), h: C('#d5f3ff'), a: C('#2b9fe8') }, cA = C(T.a), cB = C(T.b), cor = C('#ff9f1c'), corrientes = [];
    for (let y = 0; y < m.alto; y++) for (let x = 0; x < m.ancho; x++) {
      const k = m.celda(x, y); if (k === '#') continue; if ('^v<>'.includes(k)) corrientes.push([x, y, k]); let co = K[k] || ('^v<>'.includes(k) ? cor : (x + y) % 2 ? cA : cB);
      const cerca = m.lomas.some(o => Math.abs(o.x - x - .5) < o.rx * 2.4 + 1 && Math.abs(o.y - y - .5) < o.ry * 2.4 + 1), n = cerca ? 6 : 1, d = '1234'.indexOf(k);
      for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) {
        const x0 = x + i / n, x1 = x + (i + 1) / n, y0 = y + j / n, y1 = y + (j + 1) / n, w = k === 'a' ? -.14 : 0; const v = (a, b) => [a, z(a, b) + w, b], a = v(x0, y0), b = v(x1, y0), c = v(x1, y1), e = v(x0, y1); let q = co;
        if (cerca && !K[k]) { const zz = z((x0 + x1) / 2, (y0 + y1) / 2); q = co.clone().offsetHSL(0, 0, Math.max(-.1, Math.min(.1, zz * .14))); }
        const s = i + j; // diagonales: media celda
        if (d < 0) { tri(a, e, b, q); tri(b, e, c, q); } else if (d === 0) { if (s >= n) { tri(a, e, b, q); tri(b, e, c, q); } else if (s === n - 1) tri(b, e, c, q); } else if (d === 2) { if (s < n - 1) { tri(a, e, b, q); tri(b, e, c, q); } else if (s === n - 1) tri(a, e, b, q); } else if (d === 1) { if (j > i) { tri(a, e, b, q); tri(b, e, c, q); } else if (i === j) tri(a, e, c, q); } else { if (i > j) { tri(a, e, b, q); tri(b, e, c, q); } else if (i === j) tri(a, c, b, q); }
      }
      if (k === 'a') { const c2 = C('#e9dcb8'); for (const [dx, dy, p, r] of [[-1, 0, [x, y + 1], [x, y]], [1, 0, [x + 1, y], [x + 1, y + 1]], [0, -1, [x, y], [x + 1, y]], [0, 1, [x + 1, y + 1], [x, y + 1]]]) if (m.celda(x + dx, y + dy) !== 'a') { const A = [p[0], 0, p[1]], B = [r[0], 0, r[1]], D = [p[0], -.14, p[1]], E = [r[0], -.14, r[1]]; tri(A, B, D, c2); tri(B, E, D, c2); tri(B, A, D, c2); tri(B, D, E, c2); } }
    }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(ps, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(cs, 3)); g.computeVertexNormals(); const f = new THREE.Mesh(g, mat({ vertexColors: true, side: THREE.DoubleSide })); f.receiveShadow = true; G.add(f);
    // muros que siguen el relieve, con su faldón
    const mu = [], cm = C(T.muro), cp = C(T.pie), pu = (a, b, c, d, k) => { for (const p of [a, b, c, a, c, d]) mu.push([p, k]); }, pts = new Map();
    for (const [x1, y1, x2, y2] of m.muros) {
      const L = Math.hypot(x2 - x1, y2 - y1), ux = (x2 - x1) / L, uy = (y2 - y1) / L; let nx = -uy, ny = ux; if (esSuelo(m, (x1 + x2) / 2 + nx * .08, (y1 + y2) / 2 + ny * .08) || esSuelo(m, x1 + ux * .3 + nx * .08, y1 + uy * .3 + ny * .08)) { nx = -nx; ny = -ny; } const n = m.lomas.length ? Math.ceil(L * 3) : 1, g = .17; for (const [a, b] of [[x1, y1], [x2, y2]]) pts.set(a + ',' + b, [a, b]);
      for (let i = 0; i < n; i++) { const a = L * i / n, b = L * (i + 1) / n, ax = x1 + ux * a, ay = y1 + uy * a, bx = x1 + ux * b, by = y1 + uy * b, za = z(ax, ay) + .24, zb = z(bx, by) + .24, P = (x, h, y) => [x, h, y], o = [ax + nx * g, ay + ny * g, bx + nx * g, by + ny * g];
        pu(P(ax, za, ay), P(bx, zb, by), P(o[2], zb, o[3]), P(o[0], za, o[1]), cm); pu(P(ax, -.2, ay), P(bx, -.2, by), P(bx, zb, by), P(ax, za, ay), cm); pu(P(o[0], za - .16, o[1]), P(o[2], zb - .16, o[3]), P(o[2], zb, o[3]), P(o[0], za, o[1]), cm); pu(P(o[0], -.5, o[1]), P(o[2], -.5, o[3]), P(o[2], zb - .16, o[3]), P(o[0], za - .16, o[1]), cp); }
    }
    const gm = new THREE.BufferGeometry(); gm.setAttribute('position', new THREE.Float32BufferAttribute(mu.flatMap(q => q[0]), 3)); gm.setAttribute('color', new THREE.Float32BufferAttribute(mu.flatMap(q => [q[1].r, q[1].g, q[1].b]), 3)); gm.computeVertexNormals(); const w = new THREE.Mesh(gm, mat({ vertexColors: true, side: THREE.DoubleSide })); w.castShadow = w.receiveShadow = true; G.add(w);
    const po = []; for (const [x, y] of pts.values()) { const h = z(x, y) + .27; po.push(pz(cil(.17, .17, h + .5, 12), T.muro, [x, h / 2 - .25, y])); } if (po.length) G.add(malla(po));
    // copa y bandera
    const [hx, hy] = h.copa, hz = z(hx, hy), copa = malla([pz(cil(COPA + .05, COPA + .05, .012, 28), '#ffffff', [0, .012, 0]), pz(cil(COPA, COPA, .016, 28), '#10131c', [0, .014, 0])], VC, 0); copa.position.set(hx, hz, hy); G.add(copa);
    const pal = malla([pz(cil(.025, .025, 1.9), '#ffffff', [0, .95, 0]), pz(bola(.05, 8), '#ffcf23', [0, 1.92, 0])]); const tela = new THREE.Mesh(new THREE.PlaneGeometry(.75, .45, 8, 1), mat({ color: '#ff3b30', side: THREE.DoubleSide })); tela.position.set(.4, 1.62, 0); tela.castShadow = true; const p0 = tela.geometry.attributes.position.array.slice(); this.bandera = new THREE.Group(); this.bandera.add(pal, tela); this.bandera.position.set(hx, hz, hy); G.add(this.bandera); this.anim.push(t => { const a = tela.geometry.attributes.position; for (let i = 0; i < a.count; i++) { const u = (p0[i * 3] + .375) / .75; a.array[i * 3 + 1] = p0[i * 3 + 1] * (1 - u * .85); a.array[i * 3 + 2] = Math.sin(u * 5 - t * 5) * .08 * u; } a.needsUpdate = true; });
    // salida
    const te = malla([pz(caja(.9, .02, .6), '#ffffff', [0, .012, 0]), pz(caja(.8, .024, .5), '#30343f', [0, .013, 0])], VC, 0); te.position.set(h.tee[0], z(...h.tee), h.tee[1]); G.add(te);
    for (const [x, y, k] of corrientes) { const q = malla([-1, 1].map(s => pz(caja(.4, .02, .12), '#ffffff', [s * .13, .02, 0], 1, [0, -s * .7, 0])), VC, 0); const a = { '^': 0, v: Math.PI, '<': 1.5708, '>': -1.5708 }[k], d = { '^': [0, -1], v: [0, 1], '<': [-1, 0], '>': [1, 0] }[k]; q.rotation.y = a; G.add(q); this.anim.push(t => { const u = (t * 1.6) % 1 - .5; q.position.set(x + .5 + d[0] * u, .02, y + .5 + d[1] * u); q.scale.setScalar(1 - Math.abs(u) * .9); }); }
    for (const o of m.mov) {
      let q; const zz = z(o.x, o.y);
      if (o.t === 'pilar') q = malla([pz(cil(o.r, o.r, .55, 22), T.muro, [0, .2, 0]), pz(cil(o.r + .04, o.r + .04, .1, 22), '#ff4b3e', [0, .46, 0])]);
      if (o.t === 'seta') { q = new THREE.Group(); const s = malla([pz(cil(o.r * .62, o.r * .75, .4), '#fff4d6', [0, .2, 0]), pz(bola(o.r * 1.18, 18), '#ff3b30', [0, .4, 0], [1, .72, 1]), ...[0, 1, 2, 3, 4].map(i => pz(bola(o.r * .26, 8), '#ffffff', i ? [Math.cos(i * 1.57) * o.r * .78, .56, Math.sin(i * 1.57) * o.r * .78] : [0, .4 + o.r * .82, 0], [1, .5, 1]))]); q.add(s); o.m = s; this.anim.push(t => { const k = o.z ? Math.max(0, 1 - (t - o.z) * 3) : 0; s.scale.set(1 + k * .3, 1 - Math.sin(k * 9) * k * .35, 1 + k * .3); }); }
      if (o.t === 'barra') { const n = Math.round(o.l * 2 / .3); q = malla([...Array(n)].map((_, i) => pz(cil(.12, .12, o.l * 2 / n, 10), i % 2 ? '#ffffff' : '#2f7bff', [-o.l + (i + .5) * o.l * 2 / n, .22, 0], 1, [0, 0, 1.5708])).concat(pz(cil(.24, .28, .42), '#30343f', [0, .2, 0]), pz(bola(.2, 10), '#ffcf23', [0, .42, 0], [1, .6, 1]), pz(bola(.12, 8), '#2f7bff', [-o.l, .22, 0]), pz(bola(.12, 8), '#2f7bff', [o.l, .22, 0]))); this.anim.push(t => q.rotation.y = -barra(o, t)); }
      if (o.t === 'bloque') { q = malla([pz(caja(o.w, .5, o.h), '#8a4bff', [0, .27, 0]), pz(caja(o.w * .9, .06, o.h * .9), '#b48aff', [0, .53, 0]), ...[-1, 1].flatMap(s => [pz(bola(.1, 10), '#ffffff', [s * .17, .62, .02]), pz(bola(.055, 8), '#1b1e2b', [s * .17, .65, .09])])]); this.anim.push(t => { const b = bloque(o, t); q.position.set(b[0], z(b[0], b[1]), b[1]); }); }
      if (o.t === 'tubo') { q = malla([pz(aro(.36, .09, 26), '#ff7a1a', [0, .06, 0], 1, [1.57, 0, 0]), pz(cil(.33, .33, .02, 24), '#0f1522', [0, .015, 0])]); const s = malla([pz(cil(.36, .36, .6, 20, 1), '#ff7a1a', [0, 0, 0], 1, [0, 0, 1.57]), pz(cil(.28, .28, .62, 20), '#0f1522', [0, 0, 0], 1, [0, 0, 1.57])]); s.position.set(o.x2 - Math.cos(o.a) * .5, z(o.x2, o.y2) + .28, o.y2 - Math.sin(o.a) * .5); s.rotation.y = -o.a; G.add(s); }
      if (q) { q.position.set(o.x, zz, o.y); G.add(q); }
    }
    for (const p of trampas) this.ponTrampa(p);
    // terreno y decorado
    const su = new THREE.Mesh(new THREE.CircleGeometry(90, 40), mat({ color: T.suelo })); su.rotation.x = -1.5708; su.position.set(m.ancho / 2, -.5, m.alto / 2); su.receiveShadow = true; G.add(su);
    const rn = azar(tema + semilla + h.g.length + h.copa), man = []; if (tema === 'cocina') { for (let x = -8; x < 14; x++) for (let y = -8; y < 18; y++) if ((x + y) % 2) man.push(pz(new THREE.PlaneGeometry(1.8, 1.8), T.suelo2, [x * 1.8, -.49, y * 1.8], 1, [-1.5708, 0, 0])); } else for (let i = 0; i < 26; i++) man.push(pz(new THREE.CircleGeometry(1 + rn() * 2.2, 18), T.suelo2, [m.ancho / 2 + (rn() - .5) * 46, -.49 + i * .0004, m.alto / 2 + (rn() - .5) * 52], [1.4, 1, 1], [-1.5708, 0, rn() * 3])); const ma = malla(man, VC, 0); G.add(ma);
    if (tema === 'playa') { const mar = new THREE.Mesh(new THREE.PlaneGeometry(60, 90), mat({ color: '#25b5e0' })); mar.rotation.x = -1.5708; mar.position.set(m.ancho + 38, -.47, m.alto / 2); G.add(mar); const es = new THREE.Mesh(new THREE.PlaneGeometry(1.2, 90), mat({ color: '#ffffff' })); es.rotation.x = -1.5708; es.position.set(m.ancho + 8, -.46, m.alto / 2); G.add(es); this.anim.push(t => es.position.x = m.ancho + 7.6 + Math.sin(t * .7) * .5); }
    const libre = (x, y, r) => { for (let a = -r; a <= r; a += .5) for (let b = -r; b <= r; b += .5) if (m.celda(Math.floor(x + a), Math.floor(y + b)) !== '#') return false; return !(tema === 'playa' && x > m.ancho + 5.5); }, pues = [], M4 = new THREE.Matrix4(), Q = new THREE.Quaternion(), Y = new THREE.Vector3(0, 1, 0);
    for (const [n, f] of ADORNOS[tema]) { const g = mergeGeometries(f()); g.computeBoundingSphere(); const r = Math.min(1.7, g.boundingSphere.radius), im = new THREE.InstancedMesh(g, VC, n); let k = 0; for (let i = 0; i < 260 && k < n; i++) { const x = -5 + rn() * (m.ancho + 10), y = -5 + rn() * (m.alto + 10), s = .85 + rn() * .45; if (!libre(x, y, Math.min(1.5, r * s + .2)) || pues.some(p => Math.hypot(p[0] - x, p[1] - y) < p[2] + r * .8)) continue; pues.push([x, y, r * .8]); im.setMatrixAt(k++, M4.compose(new THREE.Vector3(x, -.5, y), Q.setFromAxisAngle(Y, tema === 'cocina' || rn() < .5 ? rn() * 6 : (rn() - .5) * .8), new THREE.Vector3(s, s, s))); } im.count = k; im.castShadow = im.receiveShadow = true; im.frustumCulled = false; G.add(im); }
    if (tema === 'verbena') { const bo = [], cc = ['#ffe37a', '#ff8fc0', '#7fe8ff', '#b6ff7a']; for (let l = 0; l < 4; l++) for (let i = 0; i < 16; i++) { const u = i / 15, y = m.alto * (l + .5) / 4; bo.push(pz(bola(.09, 8), cc[(i + l) % 4], [-3 + u * (m.ancho + 6), 4.6 - Math.sin(u * 3.14) * 1.1, y + (u - .5) * 2])); } G.add(new THREE.Mesh(mergeGeometries(bo), new THREE.MeshBasicMaterial({ vertexColors: true }))); }
    return m;
  }
  ponTrampa(p) { const q = hazTrampa(p); q.g.position.set(p.x, altura(this.m, p.x, p.y), p.y); this.hoyo.add(q.g); this.tr[p.id] = q; return q; }
  quitaTrampa(id) { const q = this.tr[id]; if (q) { this.hoyo.remove(q.g); delete this.tr[id]; } }
  chispas(x, y, z, cols, n = 24, v = 4) { const g = GC.ch ||= caja(.09, .09, .03); for (let i = 0; i < n; i++) { const q = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ color: cols[i % cols.length] })); const a = Math.random() * 6.28, s = v * (.3 + Math.random() * .7); q.position.set(x, y, z); q.v = [Math.cos(a) * s * .5, s * (.7 + Math.random() * .5), Math.sin(a) * s * .5]; q.f = 1.3 + Math.random() * .5; this.e.add(q); this.ch.push(q); } }
  cuadro(t, dt) {
    for (const f of this.anim || []) f(t); for (const k in this.tr) { const q = this.tr[k]; q.anima?.(t, q.z); }
    this.ch = this.ch.filter(q => { q.f -= dt; if (q.f <= 0) { this.e.remove(q); q.material.dispose(); return false; } q.v[1] -= 11 * dt; q.position.x += q.v[0] * dt; q.position.y = Math.max(.03, q.position.y + q.v[1] * dt); q.position.z += q.v[2] * dt; q.rotation.x += dt * 9; q.rotation.y += dt * 7; return true; });
    const o = this.obj, d = this.dist, i = this.inc; this.c.position.set(o.x + Math.sin(this.yaw) * Math.cos(i) * d, o.y + Math.sin(i) * d, o.z + Math.cos(this.yaw) * Math.cos(i) * d); this.c.lookAt(o); this.sol.target.position.copy(o); this.sol.position.set(o.x - 7, o.y + 15, o.z + 5 * (Math.cos(this.yaw) || 1)); this.r.render(this.e, this.c);
  }
  proy(x, y, z) { const v = new THREE.Vector3(x, y, z).project(this.c); return [(v.x + 1) / 2 * innerWidth, (1 - v.y) / 2 * innerHeight, v.z < 1]; }
  suelo(px, py) { const r = new THREE.Raycaster(); r.setFromCamera(new THREE.Vector2(px / innerWidth * 2 - 1, 1 - py / innerHeight * 2), this.c); const p = new THREE.Vector3(); return r.ray.intersectPlane(new THREE.Plane(new THREE.Vector3(0, 1, 0), 0), p) ? [p.x, p.z] : null; }
}
