// El planeta en 3D: giro, día y noche, negocios, hámster, lunas y Big Bang.
import * as T from '../vendor/three.js';
import { NEG, NN, TIPOS } from './datos.js';
import { negocio, anima, hamster, arbolGeo, malla } from './modelos.js';

const PASO = Math.PI * 2 / NN, suave = (a, b, x) => { x = Math.min(1, Math.max(0, (x - a) / (b - a))); return x * x * (3 - 2 * x); };
export const tipoDe = id => TIPOS.find(t => t.id === id) || TIPOS[0];
const azar = s => () => ((s = (s * 1664525 + 1013904223) >>> 0) / 2 ** 32);
const ruido = (x, y, z, f) => Math.sin(x * 4.6 + f + Math.sin(y * 3 + f)) * Math.cos(y * 4.9 + f * 1.7) * 1.25 + Math.sin(z * 3.1 + f * .6 + x) * .35 + Math.sin(y * 9.3 + z * 4.1 + f * 2.3) * .3 + Math.cos(x * 10.1 - z * 5.2 + f) * .3 + .25;
const ZA = .1, ZH = .47; // latitud de los negocios y del camino del hámster

export function crearEscena(lienzo) {
  const R = new T.WebGLRenderer({ canvas: lienzo, antialias: true, alpha: true, powerPreference: 'high-performance' });
  R.shadowMap.enabled = true; R.shadowMap.type = T.PCFShadowMap; R.toneMapping = T.NoToneMapping;
  const E = new T.Scene(), cam = new T.PerspectiveCamera(26, 1, .5, 60);
  const cielo = new T.HemisphereLight(0xffffff, 0x6a4fb8, 1.55), sol = new T.DirectionalLight(0xfff0d0, 2.7);
  sol.position.set(-1.6, 4.4, 3.4); sol.castShadow = true; sol.shadow.mapSize.set(1024, 1024); sol.shadow.bias = -.0012; sol.shadow.normalBias = .012;
  Object.assign(sol.shadow.camera, { left: -1.7, right: 1.7, top: 1.7, bottom: -1.7, near: 1, far: 9 });
  E.add(cielo, sol);
  const eje = new T.Group(), gira = new T.Group(), nubes = new T.Group(), lunas = new T.Group(); eje.rotation.x = .2; eje.add(gira, nubes); E.add(eje, lunas);
  const aire = new T.Mesh(new T.SphereGeometry(1, 40, 28), new T.ShaderMaterial({ transparent: true, depthWrite: false, side: T.BackSide, uniforms: { c: { value: new T.Color('#a9ecff') } },
    vertexShader: 'varying vec3 n;varying float y;void main(){n=normalize(normalMatrix*normal);y=normal.y;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader: 'uniform vec3 c;varying vec3 n;varying float y;void main(){float a=pow(clamp(-n.z*1.9,0.,1.),2.6);gl_FragColor=vec4(c,a*(.42+.4*y));}' }));
  aire.scale.setScalar(1.3); E.add(aire);
  let suelo, bosque, camino; const casas = Array(NN).fill(null); // casas[hueco] = {g,i}
  const bolo = new T.Group(); let ham = null; eje.add(bolo);

  function planeta(tid) {
    const t = tipoDe(tid), f = [...tid].reduce((a, c) => a + c.charCodeAt(0), 0) % 40; if (suelo) { gira.remove(suelo, bosque, camino); suelo.geometry.dispose(); bosque.geometry.dispose(); }
    let g = new T.IcosahedronGeometry(1, 15); const p = g.attributes.position, n = p.count, c = new Float32Array(n * 3), v = new T.Vector3(), cc = ['mar', 't1', 't2', 'roca'].map(k => new T.Color(t[k])), arena = new T.Color(t.t1).lerp(new T.Color('#fff2cc'), .55), k = new T.Color();
    const alt = (x, y, z) => { const an = Math.max(0, 1 - Math.abs(z - ZA) / .3); const h = ruido(x, y, z, f) + Math.min(1, an * 2.2) * (2.6 - ruido(x, y, z, f) * .72); return h; };
    const H = new Float32Array(n);
    for (let i = 0; i < n; i++) { v.fromBufferAttribute(p, i).normalize(); const h = alt(v.x, v.y, v.z); H[i] = h; const banda = Math.abs(v.z - ZA) < .27; const r = h < .25 ? .968 : banda ? 1 : 1 + Math.min(.07, Math.max(0, h - .9) * .06); p.setXYZ(i, v.x * r, v.y * r, v.z * r); }
    for (let i = 0; i < n; i += 3) { const h = (H[i] + H[i + 1] + H[i + 2]) / 3, z = (p.getZ(i) + p.getZ(i + 1) + p.getZ(i + 2)) / 3, r = ((i * 7919) % 97) / 97;
      if (h < .25) k.copy(cc[0]).offsetHSL(0, 0, (r - .5) * .03 + (h > .02 ? .07 : 0)); else if (h < .42) k.copy(arena); else if (h > 1.75 && Math.abs(z - ZA) > .3) k.copy(cc[3]); else k.copy(cc[1]).lerp(cc[2], h > 1 && Math.abs(z - ZA) > .29 ? .75 : r * .22);
      for (let j = 0; j < 3; j++) k.toArray(c, (i + j) * 3); }
    g.setAttribute('color', new T.BufferAttribute(c, 3)); g.computeVertexNormals();
    suelo = new T.Mesh(g, new T.MeshStandardMaterial({ vertexColors: true, roughness: .8, flatShading: true })); suelo.receiveShadow = true; suelo.castShadow = true;
    const rh = Math.sqrt(1 - ZH * ZH); camino = new T.Mesh(new T.TorusGeometry(rh + .004, .05, 6, 90), new T.MeshStandardMaterial({ color: new T.Color(t.roca).lerp(new T.Color('#fff0d0'), .45), roughness: .9 })); camino.position.z = ZH; camino.scale.z = .5; camino.receiveShadow = true;
    const rnd = azar(f * 77 + 5), l = []; let q = 0;
    while (l.length < 120 && q++ < 4000) { const z = rnd() * 1.5 - .55, a = rnd() * 6.283, s = Math.sqrt(Math.max(0, 1 - z * z)); if (z > .97 || Math.abs(z - ZH) < .1 || (z > ZA - .3 && z < ZA + .21)) continue; const x = Math.cos(a) * s, y = Math.sin(a) * s, h = alt(x, y, z); if (h < .5 || l.some(o => Math.hypot(o[0] - x, o[1] - y, o[2] - z) < .075)) continue; l.push([x, y, z, .3 + rnd() * .3]); }
    bosque = new T.InstancedMesh(arbolGeo(t.id, t.hoja), new T.MeshStandardMaterial({ vertexColors: true, roughness: .8 }), l.length); bosque.castShadow = true; const m = new T.Matrix4(), Q = new T.Quaternion(), up = new T.Vector3(0, 1, 0);
    l.forEach(([x, y, z, s], i) => { v.set(x, y, z); Q.setFromUnitVectors(up, v); m.compose(v.clone().multiplyScalar(.99), Q, new T.Vector3(s, s, s)); bosque.setMatrixAt(i, m); });
    gira.add(suelo, bosque, camino); aire.material.uniforms.c.value.set(t.aire);
  }
  for (let i = 0; i < 6; i++) { const s = (x, y, r) => { const g = new T.SphereGeometry(r, 14, 10); g.scale(1, .72, .9); g.translate(x, y, 0); const c = new Float32Array(g.attributes.position.count * 3).fill(1); g.setAttribute('color', new T.BufferAttribute(c, 3)); g.deleteAttribute('uv'); return g; };
    const m = new T.Mesh(T.mergeGeometries([s(0, 0, .1), s(.11, -.01, .075), s(-.1, -.015, .07), s(.03, .05, .07)]), new T.MeshStandardMaterial({ color: 0xffffff, roughness: 1, transparent: true, opacity: .94, emissive: 0xffffff, emissiveIntensity: .08 }));
    const z = .62 + (i % 3) * .14, a = i * 1.05 + (i % 2) * .4, r = Math.sqrt(1.34 ** 2 - z * z) * .86; m.position.set(Math.cos(a) * r, Math.sin(a) * r, z); m.rotation.z = a - Math.PI / 2; m.scale.setScalar(.7 + (i % 3) * .22); nubes.add(m); }

  const escala = n => n <= 0 ? 0 : (.72 + .28 * Math.min(1, Math.log10(1 + n) / 2.2)) * .355;
  const quita = h => { const o = casas[h]; if (!o) return; gira.remove(o.g); o.g.traverse(m => { if (m.isMesh) m.geometry.dispose(); }); casas[h] = null; };
  function base(o, n) { // plataforma: madera → piedra → oro al subir niveles
    const r = n >= 200 ? 3 : n >= 100 ? 2 : n >= 25 ? 1 : 0; if (o.r === r) return; o.r = r; if (o.b) { o.g.remove(o.b); o.b.traverse(m => m.geometry?.dispose()); }
    const g = new T.CylinderGeometry(.74, .82, .1, 24), c = ['#d9b98a', '#dfe6ee', '#ffd23f', '#8ff0ff'][r]; g.translate(0, .0, 0); o.b = new T.Mesh(g, new T.MeshStandardMaterial({ color: c, roughness: r > 1 ? .3 : .8, metalness: 0, emissive: r > 1 ? c : '#000', emissiveIntensity: r > 1 ? .18 : 0 })); o.b.receiveShadow = true; o.g.add(o.b);
  }
  let datos = { orden: [], n: [] };
  function pon(orden, n, tipo, gorro, brinca) {
    const nuevoTipo = datos.tipo !== tipo; if (nuevoTipo) planeta(tipo);
    for (let h = 0; h < NN; h++) { const i = orden[h]; if (casas[h] && casas[h].i !== i) quita(h);
      if (i != null && !casas[h]) { const g = negocio(NEG[i].id), a = Math.PI / 2 - h * PASO - .2, r = Math.sqrt(1 - ZA * ZA); g.position.set(Math.cos(a) * r, Math.sin(a) * r, ZA); g.rotation.z = a - Math.PI / 2; gira.add(g); casas[h] = { g, i, a, s: brinca && !nuevoTipo ? 0 : 1, salto: 0 }; }
      if (casas[h]) base(casas[h], n[i]); }
    if (datos.gorro !== gorro) { if (ham) bolo.remove(ham); ham = hamster(gorro); ham.scale.setScalar(.62); bolo.add(ham); const y = Math.sqrt(1 - ZH * ZH) + .03; ham.position.set(0, y, ZH); ham.rotation.set(Math.PI * .1, Math.PI * .27, 0, 'XYZ'); }
    datos = { orden: [...orden], n: [...n], tipo, gorro };
  }
  function ponLunas(l) { while (lunas.children.length) { const m = lunas.children[0]; lunas.remove(m); m.geometry.dispose(); }
    const L = l.slice(-14); L.forEach((id, i) => { const t = tipoDe(id), g = new T.IcosahedronGeometry(1, 3), c = new Float32Array(g.attributes.position.count * 3), a = new T.Color(t.t1), b = new T.Color(t.mar); for (let j = 0; j < c.length / 3; j += 3) { const k = ruido(g.attributes.position.getX(j) * 1.6, g.attributes.position.getY(j) * 1.6, g.attributes.position.getZ(j) * 1.6, i) > 0 ? a : b; for (let q = 0; q < 3; q++) k.toArray(c, (j + q) * 3); } g.setAttribute('color', new T.BufferAttribute(c, 3));
      const m = new T.Mesh(g, new T.MeshStandardMaterial({ vertexColors: true, roughness: .8, flatShading: true })); m.userData = { a: i * 2.399 + .5, r: 2.15 + (i % 4) * .34, s: .1 + (i * 37 % 5) * .016, v: .03 + (i % 3) * .012 }; m.scale.setScalar(m.userData.s); lunas.add(m); }); }

  /* cámara: se coloca el planeta donde diga la interfaz (centro y radio en píxeles) */
  let W = 1, H = 1; const vista = { x: 0, y: 0, r: 100 }, obj = { x: 0, y: 0, r: 100 }; let primera = true;
  function encuadra(x, y, r) { obj.x = x; obj.y = y; obj.r = r; if (primera) { Object.assign(vista, obj); primera = false; } }
  function medida(w, h) { W = w; H = h; R.setPixelRatio(Math.min(calidad, window.devicePixelRatio || 1)); R.setSize(w, h, false); cam.aspect = w / h; }
  let calidad = 2;
  function camara() { const d = (H / 2) / (vista.r * Math.tan(cam.fov * Math.PI / 360)); cam.position.set(0, d * .06, d); cam.lookAt(0, 0, 0); cam.setViewOffset(W, H, W / 2 - vista.x, H / 2 - vista.y, W, H); }

  let gira2 = 0, t = 0, angulo = 0, bang = null, sacude = 0, lento = 0, cuadros = 0, visita = false; const api = { alMediodia: null };
  function paso(dt, giro) { // giro 0..1
    t += dt; const v = .16 + giro * 1.9; const antes = angulo; angulo += v * dt; if (gira2 > 0) { const q = Math.min(gira2, Math.max(.4, gira2 * 5) * dt); angulo += q; gira2 -= q; } gira.rotation.z = angulo; nubes.rotation.z -= dt * .03; lunas.children.forEach(m => { const u = m.userData, a = u.a + t * u.v; m.position.set(Math.cos(a) * u.r * .8, -.75 + Math.sin(a) * 1.45, -1.2 + Math.sin(a * 2) * .3); m.rotation.y = t * .3; });
    for (let h = 0; h < NN; h++) { const o = casas[h]; if (!o) continue; const w = o.a + angulo, alt = Math.sin(w), noche = suave(.3, -.35, alt), n = datos.n[o.i] || 1;
      if (o.s < 1) o.s = Math.min(1, o.s + dt * 2.2); o.salto = Math.max(0, o.salto - dt * 3.4); const e = o.s < 1 ? 1 + Math.sin(o.s * Math.PI * 1.0) * .35 - (1 - o.s) : 1, k = escala(n) * Math.max(.001, e), q = Math.sin(o.salto * Math.PI) * .22; o.g.scale.set(k * (1 - q * .5), k * (1 + q), k * (1 - q * .5));
      for (const m of o.g.userData.luces) m.material.emissiveIntensity = .28 + noche * 1.05; anima(o.g, t, h * 1.3);
      if (api.alMediodia && Math.floor((w - Math.PI / 2) / 6.28318) > Math.floor((o.a + antes - Math.PI / 2) / 6.28318)) { o.salto = 1; api.alMediodia(o.i); } }
    if (ham) { const u = ham.userData, f = 5 + giro * 24, am = .5 + giro * .55; ham.position.y = Math.sqrt(1 - ZH * ZH) + .03 + Math.abs(Math.sin(t * f)) * (.012 + giro * .03); u.pa.forEach((p, i) => { p.rotation.x = Math.sin(t * f + (i === 0 || i === 3 ? 0 : Math.PI)) * am; }); u.ca.rotation.x = Math.sin(t * f * .5) * .06 - giro * .12; u.ca.rotation.z = Math.sin(t * 1.3) * .06; u.cu.rotation.z = Math.sin(t * f) * .05; }
    const z = Math.min(1, dt * 7); for (const k of ['x', 'y', 'r']) vista[k] += (obj[k] - vista[k]) * z;
    let s = 1; if (bang) { bang.t += dt; const b = bang.t; if (b < 1.5) { s = 1 + Math.sin(b * 40) * .03 * b - Math.pow(b / 1.5, 4) * .92; sacude = b * .05; angulo += dt * b * 9; } else { if (!bang.hecho) { bang.hecho = true; bang.f(); } const c = Math.min(1, (b - 1.5) / 1.1); s = c === 0 ? .08 : Math.pow(2, -9 * c) * Math.sin((c * 8 - .75) * 2.09) + 1; if (c >= 1) { bang = null; s = 1; } } }
    eje.scale.setScalar(Math.max(.02, s)); aire.scale.setScalar(1.3 * Math.max(.02, s)); sacude = Math.max(0, sacude - dt * .3);
    camara(); if (sacude) { cam.position.x += (Math.random() - .5) * sacude; cam.position.y += (Math.random() - .5) * sacude; }
    R.render(E, cam);
    cuadros++; lento = lento * .97 + dt * .03; if (cuadros > 90 && lento > .03 && calidad > 1) { calidad = Math.max(1, calidad - .5); cuadros = 0; medida(W, H); }
  }

  /* retratos: cada negocio, mundo y gorro se fotografía una vez para los menús */
  const fotos = {};
  function foto(clave) {
    if (fotos[clave]) return fotos[clave]; const [k, id] = clave.split(':'), S = new T.Scene(), c = new T.PerspectiveCamera(24, 1, .1, 30), g = new T.Group();
    const li = new T.DirectionalLight(0xfff2da, 2.8); li.position.set(-2, 4, 4); S.add(li, new T.HemisphereLight(0xffffff, 0xa58be0, 1.7), g);
    if (k === 'neg') { const m = negocio(NEG[id].id); anima(m, .8); for (const l of m.userData.luces) l.material.emissiveIntensity = .5; g.add(m); g.rotation.y = -.45; g.position.y = -.78; c.position.set(0, 1.35, 5.1); c.lookAt(0, .02, 0); }
    else if (k === 'ham') { const m = hamster(id); g.add(m); m.position.y = -.5; g.rotation.y = .35; c.position.set(0, .24, 2.15); c.lookAt(0, .06, 0); }
    else if (k === 'cara') { const m = hamster(id); g.add(m); m.position.y = -.5; g.rotation.y = .3; c.position.set(0, .2, 1.62); c.lookAt(0, .09, 0); }
    else if (k === 'mundo') { const t0 = datos.tipo, s = suelo, b = bosque, ca = camino; suelo = null; const p0 = gira.children.slice(); planeta(id); g.add(suelo, bosque); suelo = s; bosque = b; camino = ca; gira.children.slice().forEach(x => { if (!p0.includes(x)) gira.remove(x); }); aire.material.uniforms.c.value.set(tipoDe(t0).aire); g.rotation.set(.3, -.3, .3); c.position.set(0, 0, 5.6); }
    R.shadowMap.autoUpdate = false; R.setPixelRatio(1); R.setSize(200, 200, false); R.render(S, c); const u = lienzo.toDataURL('image/png'); R.shadowMap.autoUpdate = true; medida(W, H); g.traverse(m => m.geometry?.dispose()); return fotos[clave] = u;
  }
  const v3 = new T.Vector3();
  api.punto = i => { const h = casas.findIndex(o => o && o.i === i); if (h < 0) return null; casas[h].g.getWorldPosition(v3); v3.multiplyScalar(1.35).project(cam); return [(v3.x + 1) / 2 * W, (1 - v3.y) / 2 * H]; };
  api.mira = i => { const o = casas.find(o => o && o.i === i); if (o) { const q = (Math.PI * .5 - o.a - angulo) % 6.28318; gira2 = q < 0 ? q + 6.28318 : q; } };
  api.brinca = i => { const o = casas.find(o => o && o.i === i); if (o) o.salto = 1; };
  api.estalla = f => { bang = { t: 0, f }; };
  api.sacude = x => { sacude = x; };
  return Object.assign(api, { pon, ponLunas, medida, encuadra, paso, foto, vista });
}
