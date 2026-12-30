import { T, C, mat, motas, pon, varios, caja, cil, toro, disco, azar } from './piezas.js';
import { COSAS, modelo, reconoce, separa, llano } from './cosas.js';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
const $ = s => document.getElementById(s), quieto = matchMedia('(prefers-reduced-motion: reduce)').matches;
const guardado = { get: k => { try { return localStorage.getItem('mesa:' + k); } catch { return null; } }, set: (k, v) => { try { v == null ? localStorage.removeItem('mesa:' + k) : localStorage.setItem('mesa:' + k, v); } catch { } } };
const COL = ['#8d2242', '#2f6f8f', '#3f7a5c', '#b5651d', '#6b4a9c', '#c2452d', '#4d5b2a', '#a83a78'];
let M = { v: -1, gente: ['Pol', 'Cesc', 'Steph', 'Diego', 'Jaime'], cosas: [] }, yo = guardado.get('yo'), sel = null, cargada = false;
const color = q => COL[Math.max(0, M.gente.findIndex(g => llano(g) === llano(q))) % COL.length];
const mia = c => yo && llano(c.q) === llano(yo);

// ---------- Escena
// Sin WebGL (móviles muy viejos) no hay dibujo: se ve la lista y todo lo demás funciona igual.
let R = null; try { R = new T.WebGLRenderer({ canvas: $('lienzo'), antialias: true, powerPreference: 'high-performance' }); } catch { document.body.classList.add('plano'); }
if (R) {
R.setPixelRatio(Math.min(devicePixelRatio, 2)); R.shadowMap.enabled = true; R.shadowMap.type = T.PCFSoftShadowMap; R.toneMapping = T.NeutralToneMapping; R.toneMappingExposure = 1.02; }
const E = new T.Scene(); E.background = new T.Color(0x8fb0c2);
if (R) E.environment = new T.PMREMGenerator(R).fromScene(new RoomEnvironment(), .04).texture; E.environmentIntensity = .3;
const luces = s => { s.add(new T.HemisphereLight(0xfff8f0, 0xb8c4cc, .62)); const l = new T.DirectionalLight(0xfff0dc, 2); l.position.set(-5, 11, 4); s.add(l); s.add(l.target); return l; };
const sol = luces(E); sol.castShadow = true; sol.shadow.mapSize.set(2048, 2048); sol.shadow.bias = -.0004; sol.shadow.normalBias = .025; sol.shadow.radius = 5;
const cam = new T.PerspectiveCamera(28, 1, 1, 120), K = new OrbitControls(cam, $('lienzo'));
K.enableDamping = !quieto; K.dampingFactor = .09; K.minPolarAngle = .12; K.maxPolarAngle = 1.2; K.minAzimuthAngle = -1.1; K.maxAzimuthAngle = 1.1; K.zoomToCursor = true;
let tocada = false, pinta = 3; K.addEventListener('start', () => { tocada = true; }); K.addEventListener('change', () => { pinta = Math.max(pinta, 2); });

// Suelo de mosaico hidráulico
const ALTO = 1.9;
{ const c = document.createElement('canvas'); c.width = c.height = 512; const x = c.getContext('2d'), P = Math.PI;
  const tile = (ox, oy, a) => { x.save(); x.translate(ox + 128, oy + 128); x.rotate(a); x.translate(-128, -128); x.beginPath(); x.rect(0, 0, 256, 256); x.clip();
    x.fillStyle = '#a5c0cd'; x.fillRect(0, 0, 256, 256);
    const arco = (r, f) => { x.fillStyle = f; x.beginPath(); x.moveTo(0, 0); x.arc(0, 0, r, 0, P / 2); x.fill(); };
    arco(214, '#d5dadb'); arco(190, '#7f9fb0'); arco(150, '#d5dadb');
    x.fillStyle = '#a8697b'; for (let i = 0; i < 3; i++) { x.save(); x.rotate(P / 12 + i * P / 6); x.beginPath(); x.ellipse(84, 0, 52, 17, 0, 0, 7); x.fill(); x.restore(); }
    arco(30, '#d3b27a'); x.fillStyle = '#d3b27a'; x.beginPath(); x.moveTo(256, 256); x.arc(256, 256, 44, P, P * 1.5); x.fill();
    x.strokeStyle = 'rgba(70,90,100,.4)'; x.lineWidth = 3; x.strokeRect(0, 0, 256, 256); x.restore(); };
  tile(0, 0, 0); tile(256, 0, P / 2); tile(0, 256, -P / 2); tile(256, 256, P);
  const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.set(38, 38); t.anisotropy = 8;
  const s = new T.Mesh(new T.PlaneGeometry(78, 78), new T.MeshStandardMaterial({ map: t, roughness: .7, color: 0xdfe6ea })); s.rotation.x = -Math.PI / 2; s.position.y = -ALTO; s.receiveShadow = true; E.add(s); E.fog = new T.Fog(0x8fb0c2, 28, 60); }

// Mantel: tapa lisa y caída con ondas
let mantel = null; const lino = new T.MeshStandardMaterial({ color: 0xffffff, roughness: .92, side: 2 });
{ const c = document.createElement('canvas'); c.width = c.height = 128; const x = c.getContext('2d'); x.fillStyle = '#808080'; x.fillRect(0, 0, 128, 128); const z = azar(3); for (let i = 0; i < 128; i += 2) { x.fillStyle = `rgba(255,255,255,${z() * .35})`; x.fillRect(i, 0, 1, 128); x.fillStyle = `rgba(0,0,0,${z() * .35})`; x.fillRect(0, i, 128, 1); } const t = new T.CanvasTexture(c); t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.set(1.2, 1.2); lino.bumpMap = t; lino.bumpScale = .6; }
const haceMantel = (W, D) => {
  if (mantel) { E.remove(mantel); mantel.traverse(o => o.geometry?.dispose()); }
  mantel = new T.Group(); const r = .35, a = W / 2, b = D / 2, borde = [];
  const N = Math.round((W + D) * 2 * 9), per = 2 * (W + D - 4 * r) + 2 * Math.PI * r;
  for (let i = 0; i <= N; i++) { let s = i / N * per; const L = [[W - 2 * r, -a + r, b, 1, 0, 0, 1], [D - 2 * r, a, b - r, 0, -1, 1, 0], [W - 2 * r, a - r, -b, -1, 0, 0, -1], [D - 2 * r, -a, -b + r, 0, 1, -1, 0]], E4 = [[a - r, b - r, 0], [a - r, -b + r, 1], [-a + r, -b + r, 2], [-a + r, b - r, 3]];
    for (let k = 0; k < 4; k++) { const [l, x, z, dx, dz, nx, nz] = L[k]; if (s <= l || (k === 3 && s <= l)) { borde.push([x + dx * s, z + dz * s, nx, nz]); break; } s -= l; const q = Math.PI * r / 2; if (s <= q || k === 3) { const t = Math.PI / 2 - (k * Math.PI / 2 + s / r); const [cx, cz] = E4[k]; borde.push([cx + Math.cos(t) * r, cz + Math.sin(t) * r, Math.cos(t), Math.sin(t)]); break; } s -= q; } }
  const f = new T.Shape(); borde.forEach(([x, z], i) => i ? f.lineTo(x, z) : f.moveTo(x, z)); const g = new T.ShapeGeometry(f); g.rotateX(Math.PI / 2);
  const tapa = new T.Mesh(g, lino); tapa.receiveShadow = true; mantel.add(tapa);
  const filas = 9, P = [], I = [], H = .85; borde.forEach(([x, z, nx, nz], i) => { const s = i / N * per, q = Math.round(per / .62), onda = Math.sin(s / per * Math.PI * 2 * q) * .6 + Math.sin(s / per * Math.PI * 2 * Math.round(q * .43) + 1) * .4; for (let j = 0; j <= filas; j++) { const t = j / filas, c = Math.min(1, t * 4), sal = .05 * Math.sin(c * Math.PI / 2) + t * .1 + onda * t * .085; P.push(x + nx * sal, -(t < .12 ? t * t * 8 : t) * H + 0, z + nz * sal); } });
  for (let i = 0; i < N; i++) for (let j = 0; j < filas; j++) { const p = i * (filas + 1) + j, q = p + filas + 1; I.push(p, p + 1, q, q, p + 1, q + 1); }
  const h = new T.BufferGeometry(); h.setAttribute('position', new T.Float32BufferAttribute(P, 3)); h.setAttribute('uv', new T.Float32BufferAttribute(P.flatMap((_, i) => i % 3 ? [] : [P[i], P[i + 1]]), 2)); h.setIndex(I); h.computeVertexNormals();
  const falda = new T.Mesh(h, lino); falda.castShadow = falda.receiveShadow = true; mantel.add(falda);
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) pon(mantel, cil(.11, .08, ALTO, 16), mat(C.madera, .6), sx * (a - .5), -ALTO / 2 - .02, sz * (b - .5));
  E.add(mantel);
};

// Letreros en lienzo
const letrero = (w, h, dib) => { const c = document.createElement('canvas'); c.width = w; c.height = h; dib(c.getContext('2d'), w, h); const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; return t; };
const escribe = (x, t, cx, cy, max, s, peso, fam) => { do x.font = `${peso} ${s}px ${fam}`; while (x.measureText(t).width > max && (s -= 2) > 12); x.fillText(t, cx, cy); };
const tarjeta = c => { const m = new T.MeshStandardMaterial({ roughness: .9, map: letrero(512, 208, (x, w, h) => {
    x.fillStyle = color(c.q); x.fillRect(0, 0, w, h); x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillStyle = '#fff';
    const F = 'Sansita,sans-serif', t = c.t[0].toUpperCase() + c.t.slice(1), W = t.split(' '); x.font = `700 72px ${F}`; let L = [t];
    if (x.measureText(t).width > w - 30 && W.length > 1) { let k = 1, m = 1e9; for (let i = 1; i < W.length; i++) { const a = Math.max(x.measureText(W.slice(0, i).join(' ')).width, x.measureText(W.slice(i).join(' ')).width); if (a < m) { m = a; k = i; } } L = [W.slice(0, k).join(' '), W.slice(k).join(' ')]; }
    L.forEach((l, i) => escribe(x, l, w / 2, L.length > 1 ? 40 + i * 62 : 68, w - 30, L.length > 1 ? 66 : 84, 700, F)); x.globalAlpha = .9; escribe(x, c.q, w / 2, h - 36, w - 40, 50, 400, F); }) });
  const u = new T.Mesh(new T.PlaneGeometry(1.46, .593), m); u.castShadow = true; return u; };

// ---------- Mesa y sitios
const objetos = new Map(), bancos = new Map(), blancos = []; const DX = 1.78, DZ = 2.2;
const vertical = () => innerWidth / innerHeight < 1.05;
const rejilla = n => { const v = vertical(), corto = v ? (n <= 24 ? 3 : 4) : (n <= 18 ? 3 : 4); let largo = Math.max(v ? 4 : 5, Math.ceil(n / corto)); if (corto * largo - n < 1 && n) largo += 1; return v ? [corto, largo] : [largo, corto]; };
let medida = [0, 0], clave = '';
const sitios = n => { const [a, b] = rejilla(n), L = []; for (let i = 0; i < a; i++) for (let j = 0; j < b; j++) L.push([(i - (a - 1) / 2) * DX, (j - (b - 1) / 2) * DZ - .2]); const v = vertical(); return { a, b, L: L.sort((p, q) => (v ? Math.abs(p[1] + .2) * 1 + Math.abs(p[0]) * .9 - Math.abs(q[1] + .2) - Math.abs(q[0]) * .9 : Math.hypot(...p) - Math.hypot(...q)) || p[1] - q[1] || p[0] - q[0]) }; };
const banco = q => { const g = new T.Group(), c = new T.Color(color(q)), m = mat(C.madera, .6); for (let i = 0; i < 4; i++) { const a = i * Math.PI / 2 + .78; pon(g, cil(.045, .035, 1.05, 10), m, Math.cos(a) * .38, .52, Math.sin(a) * .38, Math.sin(a) * .12, 0, -Math.cos(a) * .12); } pon(g, toro(.4, .025), m, 0, .4, 0, Math.PI / 2);
  pon(g, disco(.62, .2, .09), mat(c.getHex(), .8), 0, 1, 0); const t = letrero(256, 256, (x, w) => { x.fillStyle = color(q); x.fillRect(0, 0, w, w); x.fillStyle = '#fff'; x.textAlign = 'center'; x.textBaseline = 'middle'; escribe(x, q, w / 2, w / 2, w * .84, 84, 800, '"Sansita Swashed",cursive'); });
  const s = new T.Mesh(new T.CircleGeometry(.52, 40), new T.MeshStandardMaterial({ map: t, roughness: .8 })); s.rotation.x = -Math.PI / 2; const gi = new T.Group(); gi.add(s); gi.position.y = 1.206; s.receiveShadow = true; g.add(gi); g.userData.gira = gi; g.position.y = -ALTO; return g; };
const sientaGente = () => {
  const [W, D] = medida, n = M.gente.length, v = vertical();
  // Los sitios se reparten entre los dos lados largos y, si hace falta, las cabeceras.
  const largo = v ? D : W, corto = v ? W : D, cab = n % 2 ? 1 : 0, porLado = (n - cab) / 2;
  M.gente.forEach((q, i) => { let o = bancos.get(q); if (!o) { bancos.set(q, o = banco(q)); E.add(o); }
    let l, c; if (cab && i === 0) { l = v ? -(largo / 2 + 1.25) : -(largo / 2 + .9); c = 0; } else { const k = i - cab, lado = k % 2 ? 1 : -1, j = k >> 1; l = (j - (porLado - 1) / 2) * Math.min(3.1, largo / porLado); c = lado * (corto / 2 + (v ? .74 : lado < 0 ? 1.45 : .85)); }
    o.position.x = v ? c : l; o.position.z = v ? l : c; });
};
const soltar = o => o.traverse(x => { if (x.isInstancedMesh) x.dispose(); });
const cae = []; // animaciones de caída
const monta = primera => {
  if (!R) return dibujaLista($('plano'));
  const S = sitios(M.cosas.length), W = S.a * DX + .5, D = S.b * DZ + .35, k = W + 'x' + D + M.gente.join();
  if (k !== clave) { if (W !== medida[0] || D !== medida[1]) { medida = [W, D]; haceMantel(W, D); encuadra(!primera); const m = Math.max(W, D) / 2 + 2.6; Object.assign(sol.shadow.camera, { left: -m, right: m, top: m, bottom: -m, near: 1, far: 30 }); sol.shadow.camera.updateProjectionMatrix(); } clave = k; sientaGente(); }
  const vivos = new Set(M.cosas.map(c => c.i));
  for (const [i, o] of objetos) if (!vivos.has(i)) { E.remove(o); soltar(o); objetos.delete(i); if (sel === i) cierraGlobo(); }
  M.cosas.forEach((c, j) => { let o = objetos.get(c.i); const firma = c.d + c.n + c.t; const [x, z] = S.L[j];
    if (o && o.userData.firma !== firma) { E.remove(o); soltar(o); objetos.delete(c.i); o = null; }
    if (!o) { o = new T.Group(); const pieza = modelo(c.d, c.n, [...c.i].reduce((a, l) => a * 31 + l.charCodeAt(0) | 0, 7)); o.add(pieza);
      const eje = new T.Group(), t = tarjeta(c); t.position.set(0, .13, 1.06); t.rotation.x = -1.12; eje.add(t); o.add(eje); o.userData = { firma, gira: eje, pieza, id: c.i }; o.position.set(x, 0, z);
      const toque = new T.Mesh(cil(.82, .82, .9, 12), new T.MeshBasicMaterial({ visible: false })); toque.position.y = .4; toque.userData.id = c.i; o.add(toque); o.userData.toque = toque;
      E.add(o); objetos.set(c.i, o); if (!quieto) { o.position.y = 7; o.visible = false; cae.push({ o, t: -(primera ? j * .07 : cae.length * .16) }); } }
    o.userData.x = x; o.userData.z = z; });
  blancos.length = 0; for (const o of objetos.values()) blancos.push(o.userData.toque); pinta = 4;
};

// Encuadre: la mesa y los taburetes enteros en el hueco libre entre la cabecera y el pie
const v3 = new T.Vector3(); let vuelo = null;
const encuadra = suave => {
  if (!R || !medida[0]) return; const an = innerWidth, al = innerHeight, v = vertical(), arriba = al < 520 ? 10 : v ? 118 : 70, abajo = $('pie').offsetHeight + 8, util = al - arriba - abajo;
  cam.aspect = an / al; const pol = v ? .62 : .72, dir = new T.Vector3(0, Math.cos(pol), Math.sin(pol)), [W, D] = medida, ex = v ? 1.2 : 1.5, ez = v ? .5 : 1.45, P = []; for (const x of [-W / 2 - ex, W / 2 + ex]) for (const z of [-D / 2 - ez - (v ? 1.3 : .5), D / 2 + ez]) for (const y of [-.7, .5]) P.push([x, y, z]);
  cam.clearViewOffset(); let lo = 6, hi = 90, caja4; for (let i = 0; i < 26; i++) { const d = (lo + hi) / 2; cam.position.copy(dir).multiplyScalar(d); cam.lookAt(0, 0, 0); cam.updateMatrixWorld(); cam.updateProjectionMatrix(); let a = 9, b = -9, c = 9, e = -9; for (const p of P) { v3.set(...p).project(cam); a = Math.min(a, v3.x); b = Math.max(b, v3.x); c = Math.min(c, v3.y); e = Math.max(e, v3.y); } caja4 = [c, e]; (b - a) / 2 * an > an - 6 || (e - c) / 2 * al > util ? lo = d : hi = d; }
  const centro = al / 2 - (caja4[0] + caja4[1]) / 2 * al / 2, dy = centro - (arriba + util / 2); cam.setViewOffset(an, al, 0, dy, an, al);
  const fin = dir.multiplyScalar(hi); K.minDistance = 5; K.maxDistance = hi * 1.25; E.fog.near = hi * 1.3; E.fog.far = hi * 2.6;
  if (suave && !quieto) { vuelo = { t: 0, a: cam.position.clone(), b: fin, ta: K.target.clone() }; } else { cam.position.copy(fin); K.target.set(0, 0, 0); } pinta = 4;
};
const tam = () => { if (!R) return; R.setSize(innerWidth, innerHeight, false); clave = ''; tocada = false; if (medida[0]) { const m = medida; medida = [0, 0]; monta2(m); } else encuadra(); pinta = 4; };
const monta2 = () => { monta(true); for (const o of objetos.values()) { o.position.x = o.userData.x; o.position.z = o.userData.z; } encuadra(); };
let anchoAntes = 0, t0r; addEventListener('resize', () => { clearTimeout(t0r); t0r = setTimeout(() => { if (innerWidth === anchoAntes && document.activeElement?.tagName === 'INPUT') return; anchoAntes = innerWidth; tam(); }, 120); }); // el teclado del móvil no debe mover la mesa

// Confeti
let conf = null; const confeti = (x, z, n = 60, alto = 1.2, ancho = .4) => { if (quieto || !R) return; const z0 = Math.random, L = Array.from({ length: n }, () => ({ p: [x + (z0() - .5) * ancho, alto * z0(), z + (z0() - .5) * ancho], v: [(z0() - .5) * 4, 3 + z0() * 4, (z0() - .5) * 4], r: [z0() * 6, z0() * 6, z0() * 6] })); if (conf) { E.remove(conf.o); conf.o.dispose(); } const o = varios(E, caja(.11, .01, .07, .004), mat(0xffffff, .5), L.map(p => [...p.p, 0, 0, 0, 1, [C.granate, C.mosta, C.azul, C.verde, C.hueso][z0() * 5 | 0]])); o.castShadow = false; conf = { o, L, t: 0 }; };
const o3 = new T.Object3D(); let antes = performance.now();
const cuadro = ahora => {
  requestAnimationFrame(cuadro); const dt = Math.min(.05, (ahora - antes) / 1000); antes = ahora; let mueve = false;
  if (vuelo) { vuelo.t += dt / .9; const k = 1 - Math.pow(1 - Math.min(1, vuelo.t), 3); cam.position.lerpVectors(vuelo.a, vuelo.b, k); K.target.lerpVectors(vuelo.ta, new T.Vector3(), k); if (vuelo.t >= 1) vuelo = null; mueve = true; }
  for (let i = cae.length; i--;) { const c = cae[i]; c.t += dt; mueve = true; if (c.t < 0) continue; c.o.visible = true; const p = c.o.userData.pieza, t = c.t; if (t < .42) c.o.position.y = 5 * (1 - (t / .42) ** 2); else { c.o.position.y = 0; const u = t - .42, s = Math.exp(-u * 7) * Math.cos(u * 21) * .22; p.scale.set(1 + s * .6, 1 - s, 1 + s * .6); if (!c.f) { c.f = 1; if (c.o.userData.id === ultima) confeti(c.o.position.x, c.o.position.z); } if (u > .8) { p.scale.setScalar(1); cae.splice(i, 1); } } }
  for (const o of objetos.values()) { const u = o.userData, dx = u.x - o.position.x, dz = u.z - o.position.z; if (Math.abs(dx) + Math.abs(dz) > .004) { const k = Math.min(1, dt * 7); o.position.x += dx * k; o.position.z += dz * k; mueve = true; } }
  if (conf) { conf.t += dt; mueve = true; conf.L.forEach((c, i) => { c.v[1] -= 9 * dt; for (let k = 0; k < 3; k++) { c.p[k] += c.v[k] * dt; c.v[k] *= .985; c.r[k] += dt * 6; } if (c.p[1] < -ALTO) c.p[1] = -ALTO; o3.position.set(...c.p); o3.rotation.set(...c.r); o3.scale.setScalar(Math.max(.001, Math.min(1, (2.6 - conf.t) * 2))); o3.updateMatrix(); conf.o.setMatrixAt(i, o3.matrix); }); conf.o.instanceMatrix.needsUpdate = true; if (conf.t > 2.6) { E.remove(conf.o); conf.o.dispose(); conf = null; } }
  if (K.update()) mueve = true;
  if (mueve) pinta = 2; if (pinta <= 0 || document.hidden) return; pinta--;
  const a = K.getAzimuthalAngle(); for (const o of objetos.values()) o.userData.gira.rotation.y = a; for (const o of bancos.values()) o.userData.gira.rotation.y = a;
  R.render(E, cam); if (sel) situaGlobo();
};

// ---------- Miniaturas de cada dibujo
let mini; const minis = {}; const miniatura = id => { if (!R) return 'data:image/gif;base64,R0lGODlhAQABAAAAACw='; if (minis[id]) return minis[id];
  if (!mini) { const r = new T.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true }); r.setSize(168, 168); r.toneMapping = T.NeutralToneMapping; const s = new T.Scene(); s.environment = new T.PMREMGenerator(r).fromScene(new RoomEnvironment(), .04).texture; s.environmentIntensity = .5; luces(s); const c = new T.PerspectiveCamera(26, 1, .1, 30); mini = { r, s, c }; }
  const g = modelo(id), b = new T.Box3().setFromObject(g), h = Math.max(.35, b.max.y), t = Math.max(1.62, h * 1.25); mini.s.add(g); mini.c.position.set(0, h / 2 + t * 1.75, t * 1.95); mini.c.lookAt(0, h * .42, 0); mini.r.render(mini.s, mini.c); mini.s.remove(g); soltar(g); return minis[id] = mini.r.domElement.toDataURL(); };

// ---------- Datos
const api = async cuerpo => { const r = await fetch('/api/mesa' + (cargada || cuerpo ? '' : '?t=' + Date.now()), cuerpo ? { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(cuerpo) } : {}); const j = await r.json().catch(() => ({})); if (!r.ok) throw new Error(j.error || 'No se ha podido conectar. Prueba otra vez'); recibe(j); };
const recibe = j => { if (j.v < M.v || (j.v === M.v && cargada)) return; const primera = !cargada; cargada = true; const G = M.gente.join(); M = j; if (G !== M.gente.join()) { for (const o of bancos.values()) E.remove(o); bancos.clear(); } monta(primera); dibujaPie(); if ($('dlista').open) dibujaLista(); };
let gesto = Date.now(), tm; ['pointerdown', 'keydown'].forEach(e => addEventListener(e, () => { if (Date.now() - gesto > 2e5) { gesto = Date.now(); sondea(); } gesto = Date.now(); }));
// Con la web abierta y en uso se mira cada 12 s; si nadie la toca, cada vez menos, y a la media hora para.
const sondea = async () => { clearTimeout(tm); const q = Date.now() - gesto; if (document.hidden || q > 18e5) return; try { await api(); } catch (e) { if (!cargada) avisa(e.message); } clearTimeout(tm); tm = setTimeout(sondea, q < 2e5 ? 12e3 : 45e3); };
document.addEventListener('visibilitychange', () => { if (!document.hidden) { gesto = Date.now(); pinta = 4; sondea(); } });

// ---------- Interfaz
let ta; const avisa = t => { const a = $('aviso'); a.textContent = t; a.hidden = false; clearTimeout(ta); ta = setTimeout(() => a.hidden = true, 4200); };
const el = (t, p = {}, ...h) => { const e = Object.assign(document.createElement(t), p); e.append(...h); return e; };
const BASICOS = [['Uvas', 'uvas'], ['Cava', 'cava'], ['Hielo', 'hielo'], ['Vasos', 'vasos'], ['Pan', 'pan'], ['Turrón', 'turron'], ['Refrescos', 'refresco'], ['Altavoz', 'musica'], ['Cotillón', 'cotillon'], ['Platos', 'platos']];
const dibujaPie = () => {
  $('entrar').hidden = !!yo; $('traer').hidden = !yo;
  if (!yo) { $('nombres').replaceChildren(...M.gente.map(g => { const b = el('button', { className: 'n', textContent: g, onclick: () => entra(g) }); b.style.setProperty('--c', color(g)); return b; }), el('button', { className: 'n otro', textContent: 'Otra persona', onclick: () => { $('fnombre').hidden = false; $('nombre').focus(); encuadra(true); } })); }
  else { const n = M.cosas.filter(mia).length; $('hola').textContent = n ? `${yo}, ¿traes algo más?` : `${yo}, ¿qué traes?`;
    const hay = new Set(M.cosas.map(c => c.d)), F = BASICOS.filter(b => !hay.has(b[1])).slice(0, 6); $('faltan').replaceChildren(...(F.length ? ['Nadie trae:', ...F.map(([t]) => el('button', { type: 'button', textContent: t, onclick: () => { const i = $('cosa'); i.value = i.value.trim() ? i.value.trim().replace(/,$/, '') + ', ' + t.toLowerCase() : t; i.focus({ preventScroll: true }); } }))] : [])); }
};
const entra = async g => { yo = g; guardado.set('yo', g); $('fnombre').hidden = true; dibujaPie(); encuadra(true); if (!M.gente.some(x => llano(x) === llano(g))) try { await api({ op: 'sentarse', quien: g }); } catch (e) { yo = null; guardado.set('yo', null); dibujaPie(); avisa(e.message); } };
$('fnombre').onsubmit = e => { e.preventDefault(); const n = $('nombre').value.trim(); if (llano(n)) entra(M.gente.find(g => llano(g) === llano(n)) || n[0].toUpperCase() + n.slice(1)); };
$('cambiar').onclick = () => { yo = null; guardado.set('yo', null); cierraGlobo(); dibujaPie(); encuadra(true); };
let ultima = null; const nuevoId = () => Array.from(crypto.getRandomValues(new Uint8Array(6)), b => b.toString(36).padStart(2, '0')).join('').slice(0, 10);
const elige = (titulo, ok, no) => { $('tdibujo').textContent = titulo; const d = $('ddibujo'); let hecho = false; d.onclose = () => { if (!hecho) no?.(); };
  const orden = ['sorpresa', ...Object.keys(COSAS).filter(k => k !== 'sorpresa')]; $('rej').replaceChildren(...orden.map(id => { const i = el('img', { alt: '', width: 84, height: 84 }); i.dataset.id = id; return el('button', { type: 'button', onclick: () => { hecho = true; d.close(); ok(id); } }, i, COSAS[id][0]); })); d.showModal(); d.scrollTop = 0;
  const ob = new IntersectionObserver(L => L.forEach(x => { if (x.isIntersecting) { x.target.src = miniatura(x.target.dataset.id); ob.unobserve(x.target); } }), { root: d, rootMargin: '120px' }); $('rej').querySelectorAll('img').forEach(i => ob.observe(i)); };
$('fcosa').onsubmit = async e => {
  e.preventDefault(); const campo = $('cosa'), L = separa(campo.value); if (!L.length) return campo.focus(); campo.blur();
  for (const c of L) if (!c.d) { const id = await new Promise(r => elige(`«${c.t}»: ¿a qué se parece más?`, r, () => r(null))); if (!id) return; c.d = id; }
  const rep = L.map(c => [c, M.cosas.find(x => x.d === c.d && !mia(x))]).find(x => x[1]); $('poner').disabled = true; const cosas = L.map(c => ({ ...c, i: nuevoId() })); ultima = cosas.at(-1).i;
  try { await api({ op: 'poner', quien: yo, cosas }); campo.value = ''; if (rep) avisa(`Puesto. ${rep[1].q} también trae ${rep[1].t.toLowerCase()}, por si queréis repartiros.`); } catch (x) { avisa(x.message); } $('poner').disabled = false;
};
const cierraGlobo = () => { sel = null; $('globo').hidden = true; };
const cambiaDibujo = c => elige(`¿Cómo dibujo «${c.t}»?`, async d => { try { await api({ op: 'dibujo', quien: yo, i: c.i, d }); } catch (e) { avisa(e.message); } });
const quita = async c => { cierraGlobo(); try { await api({ op: 'quitar', quien: yo, i: c.i }); avisa(`Has quitado «${c.t}».`); } catch (e) { avisa(e.message); } };
const abreGlobo = id => { const c = M.cosas.find(c => c.i === id); if (!c) return; sel = id; const g = $('globo'); g.replaceChildren(el('b', { textContent: c.t }), mia(c) ? 'Lo traes tú' : `Lo trae ${c.q}`); if (mia(c)) g.append(el('div', {}, el('button', { className: 'lk', textContent: 'Cambiar dibujo', onclick: () => { cierraGlobo(); cambiaDibujo(c); } }), el('button', { className: 'lk', textContent: 'Quitar', onclick: () => quita(c) }))); g.hidden = false; situaGlobo(); };
const situaGlobo = () => { const o = objetos.get(sel); if (!o) return cierraGlobo(); v3.set(o.position.x, 1.0, o.position.z - .2).project(cam); const g = $('globo'), w = g.offsetWidth / 2 + 8; g.style.left = Math.min(innerWidth - w, Math.max(w, (v3.x + 1) / 2 * innerWidth)) + 'px'; g.style.top = Math.max(g.offsetHeight + 8, (1 - v3.y) / 2 * innerHeight) + 'px'; };
{ const ray = new T.Raycaster(); let p0; const lz = $('lienzo'); lz.addEventListener('pointerdown', e => { p0 = [e.clientX, e.clientY]; document.activeElement?.blur?.(); }); lz.addEventListener('pointerup', e => { if (!p0 || Math.hypot(e.clientX - p0[0], e.clientY - p0[1]) > 8) return; ray.setFromCamera(new T.Vector2(e.clientX / innerWidth * 2 - 1, 1 - e.clientY / innerHeight * 2), cam); const h = ray.intersectObjects(blancos)[0]; h && h.object.userData.id !== sel ? abreGlobo(h.object.userData.id) : cierraGlobo(); });
  lz.addEventListener('dblclick', () => encuadra(true)); }
const dibujaLista = (en = $('lista')) => en.replaceChildren(...M.gente.map(g => { const L = M.cosas.filter(c => llano(c.q) === llano(g)), h = el('h3', {}, el('i'), g); h.style.setProperty('--c', color(g)); return el('section', {}, h, L.length ? el('ul', {}, ...L.map(c => el('li', {}, el('img', { alt: '', src: miniatura(c.d) }), el('span', { textContent: c.t }), ...(mia(c) ? [el('button', { className: 'lk', textContent: 'Quitar', onclick: () => quita(c) })] : [])))) : el('p', { textContent: 'Aún no ha dicho qué trae' })); }));
$('verlista').onclick = () => { cierraGlobo(); dibujaLista(); $('dlista').showModal(); };
document.querySelectorAll('dialog').forEach(d => { d.querySelector('[data-cerrar]').onclick = () => d.close(); d.addEventListener('click', e => { if (e.target === d) d.close(); }); });
$('invitar').onclick = async () => { const url = location.origin, text = 'La mesa de fin de año: entra y di qué traes el 31'; if (navigator.share && matchMedia('(pointer: coarse)').matches) { try { await navigator.share({ title: 'La mesa de fin de año', text, url }); } catch { } } else try { await navigator.clipboard.writeText(`${text} ${url}`); avisa('Enlace copiado. Pégalo en el grupo.'); } catch { avisa(url); } };

// Cuenta atrás hasta las doce, hora de aquí
const DOCE = Date.UTC(2026, 11, 31, 23, 0, 0); let sono = Date.now() >= DOCE;
const reloj = () => { const s = Math.ceil((DOCE - Date.now()) / 1000); if (s <= 0) { $('cuenta').textContent = '¡Feliz 2027!'; if (!sono) { sono = true; confeti(0, 0, 500, 5, 8); } return; } const d = s / 86400 | 0, h = s % 86400 / 3600 | 0, m = s % 3600 / 60 | 0; $('cuenta').textContent = s <= 12 ? `¡${s}!` : s < 3600 ? `${m} min ${s % 60} s para las uvas` : `${d ? d + ' d ' : ''}${h} h ${m} min para las uvas`; };
reloj(); setInterval(reloj, 1000);

(async () => { await Promise.all([document.fonts.load('800 40px "Sansita Swashed"'), document.fonts.load('700 40px Sansita')]).catch(() => { }); dibujaPie(); anchoAntes = innerWidth; if (R) R.setSize(innerWidth, innerHeight, false); monta(true); encuadra(); if (R) requestAnimationFrame(cuadro); sondea(); })();
if (location.hash === '#prueba') window.prueba = { miniatura, COSAS, recibe, M: () => M };
