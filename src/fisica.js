// Física de PUTTADA. La usan el juego, el servidor y el robot que comprueba los hoyos.
export const R = 0.17, COPA = 0.27, VMAX = 9, MAXG = 8, DT = 1 / 120;
const G = 9.5, ROCE = 2.1;

// Las puñeterías que se pueden colocar. r = radio de acción
export const TRAMPAS = {
  ventilador: { n: 'Ventilador', d: 'Sopla fuerte y desvía la bola', r: 1.5, gira: 1 },
  chicle: { n: 'Chicle', d: 'La bola se queda pegada', r: .75 },
  aceite: { n: 'Aceite', d: 'La bola resbala y no frena', r: 1.05 },
  muelle: { n: 'Muelle', d: 'Rebote salvaje', r: .42, solida: 1 },
  iman: { n: 'Imán', d: 'Atrae la bola hacia él', r: 1.5 },
  topo: { n: 'Topo', d: 'Sale y se esconde. Si te pilla, a volar', r: .42, solida: 1 },
  desague: { n: 'Desagüe', d: 'Te devuelve a la salida', r: .3, solida: 1 },
  mareo: { n: 'Botella', d: 'Marea: el siguiente tiro sale torcido', r: .6 },
  barrera: { n: 'Barrera', d: 'Un muro donde más molesta', r: .75, gira: 1, solida: 1 },
};
const DIAG = { 1: [0, 1, 1, 0, -1, -1], 2: [0, 0, 1, 1, 1, -1], 3: [0, 1, 1, 0, 1, 1], 4: [0, 0, 1, 1, -1, 1] };

export function prepara(h, trampas = []) {
  const m = { ...h, alto: h.g.length, ancho: h.g[0].length, trampas };
  const c = (x, y) => (m.g[y] && m.g[y][x]) || '#';
  m.celda = c;
  // contorno: aristas de suelo contra vacío, unidas si están alineadas
  const lados = { x: h.g[0].length, y: h.g.length }, S = [];
  const abierto = (x, y, l) => { const k = c(x, y); if (k === '#') return false; const d = DIAG[k]; if (!d) return true; return l === 'n' ? d[5] < 0 ? false : true : l === 's' ? d[5] > 0 ? false : true : l === 'o' ? d[4] < 0 ? false : true : d[4] > 0 ? false : true; };
  for (let y = 0; y <= lados.y; y++) { let ini = -1; for (let x = 0; x <= lados.x; x++) { const a = abierto(x, y - 1, 's') !== abierto(x, y, 'n') && x < lados.x; if (a && ini < 0) ini = x; if (!a && ini >= 0) { S.push([ini, y, x, y]); ini = -1; } } }
  for (let x = 0; x <= lados.x; x++) { let ini = -1; for (let y = 0; y <= lados.y; y++) { const a = abierto(x - 1, y, 'e') !== abierto(x, y, 'o') && y < lados.y; if (a && ini < 0) ini = y; if (!a && ini >= 0) { S.push([x, ini, x, y]); ini = -1; } } }
  for (let y = 0; y < lados.y; y++) for (let x = 0; x < lados.x; x++) { const d = DIAG[c(x, y)]; if (d) S.push([x + d[0], y + d[1], x + d[2], y + d[3]]); }
  m.muros = S;
  m.lomas = h.o.filter(o => o.t === 'loma'); m.mov = h.o.filter(o => o.t !== 'loma');
  return m;
}
export const esSuelo = (m, x, y) => { const k = m.celda(Math.floor(x), Math.floor(y)); if (k === '#') return false; const d = DIAG[k]; if (!d) return true; const u = x - Math.floor(x) - .5, v = y - Math.floor(y) - .5; return u * d[4] + v * d[5] < 0; };
export function altura(m, x, y) { let z = 0; for (const o of m.lomas) z += o.a * Math.exp(-(((x - o.x) / o.rx) ** 2 + ((y - o.y) / o.ry) ** 2)); return z; }
export const topoFuera = t => (t % 2.6) < 1.5;
export const barra = (o, t) => (o.f || 0) + o.w * t;
export function bloque(o, t) { const s = Math.sin(o.f + t * 6.2832 / o.T), v = Math.cos(o.f + t * 6.2832 / o.T) * 6.2832 / o.T; return [o.x + o.dx * s, o.y + o.dy * s, o.dx * v, o.dy * v]; }

function choque(b, px, py, rad, e, vx = 0, vy = 0) {
  let dx = b.x - px, dy = b.y - py, d2 = dx * dx + dy * dy; if (d2 >= rad * rad) return 0;
  let d = Math.sqrt(d2); if (d < 1e-6) { dx = -b.vx || 1; dy = -b.vy; d = Math.hypot(dx, dy); b.x = px + dx / d * rad; b.y = py + dy / d * rad; } else { b.x = px + dx / d * rad; b.y = py + dy / d * rad; }
  const nx = dx / d, ny = dy / d, vn = (b.vx - vx) * nx + (b.vy - vy) * ny; if (vn < 0) { b.vx -= (1 + e) * vn * nx; b.vy -= (1 + e) * vn * ny; } return Math.max(.01, -vn);
}
const cerca = (b, x1, y1, x2, y2) => { const ux = x2 - x1, uy = y2 - y1, k = Math.max(0, Math.min(1, ((b.x - x1) * ux + (b.y - y1) * uy) / (ux * ux + uy * uy))); return [x1 + ux * k, y1 + uy * k]; };

// Avanza un paso. ev(tipo, dato) avisa de lo que pasa. Devuelve 'rueda' | 'quieta' | 'dentro' | 'agua' | 'desague'
export function paso(m, b, t, ev = () => { }) {
  const dt = DT; let ax = 0, ay = 0, roce = ROCE; const k = m.celda(Math.floor(b.x), Math.floor(b.y));
  if (k === 'a') return 'agua';
  if (k === 's') roce = 8.5; else if (k === 'h') roce = .55; else if (k === '^') ay = -15; else if (k === 'v') ay = 15; else if (k === '<') ax = -15; else if (k === '>') ax = 15;
  const correa = ax || ay;
  for (const o of m.lomas) { const u = (b.x - o.x) / o.rx, v = (b.y - o.y) / o.ry, z = o.a * Math.exp(-(u * u + v * v)); ax += G * z * 2 * u / o.rx; ay += G * z * 2 * v / o.ry; }
  for (const p of m.trampas) {
    const dx = b.x - p.x, dy = b.y - p.y, d = Math.hypot(dx, dy), T = TRAMPAS[p.t];
    if (p.t === 'barrera') { const c = Math.cos(p.a) * .7, s = Math.sin(p.a) * .7, q = cerca(b, p.x - c, p.y - s, p.x + c, p.y + s), v = choque(b, q[0], q[1], R + .1, .75); if (v) { ev('trampa', p); ev('golpe', v); } continue; }
    if (p.t === 'muelle') { if (choque(b, p.x, p.y, T.r + R, 1)) { const s = Math.hypot(b.vx, b.vy) || 1, q = Math.max(6, s) / s; b.vx *= q; b.vy *= q; ev('trampa', p); ev('muelle', p); } continue; }
    if (p.t === 'topo') { if (topoFuera(t) && choque(b, p.x, p.y, T.r + R, 1)) { const s = Math.hypot(b.vx, b.vy) || 1, q = Math.max(4.5, s) / s; if (s < .02) { b.vx = 3; b.vy = 3; } else { b.vx *= q; b.vy *= q; } ev('trampa', p); ev('muelle', p); } continue; }
    if (d > T.r) continue;
    if (p.t === 'desague') { if (Math.hypot(b.vx, b.vy) < 6.5) { ev('trampa', p); return 'desague'; } continue; }
    if (p.t === 'ventilador') { const f = 9 * (1.15 - d / T.r); ax += Math.cos(p.a) * f; ay += Math.sin(p.a) * f; if (d < 1.2) ev('trampa', p); if (b.t0 > 4) { ax *= .1; ay *= .1; } }
    else if (p.t === 'iman') { if (d > .12) { const f = Math.min(7, 3.4 / d); ax -= dx / d * f; ay -= dy / d * f; } roce = Math.max(roce, 2.6); ev('trampa', p); if (d < .3) { b.vx *= .93; b.vy *= .93; if (Math.hypot(b.vx, b.vy) < .6) { b.vx = b.vy = 0; return 'quieta'; } } if (b.t0 > 6) { b.vx *= .95; b.vy *= .95; ax = ay = 0; } }
    else if (p.t === 'chicle') { roce = 24; ev('trampa', p); }
    else if (p.t === 'aceite') { roce = .25; ev('trampa', p); }
    else if (p.t === 'mareo') { b.mareo = 1; ev('trampa', p); }
  }
  b.vx += ax * dt; b.vy += ay * dt; let s = Math.hypot(b.vx, b.vy);
  if (s > 11) { b.vx *= 11 / s; b.vy *= 11 / s; s = 11; }
  const q = roce * dt; if (s <= q) { if (Math.hypot(ax, ay) <= roce) { b.vx = b.vy = 0; } } else { b.vx -= b.vx / s * q; b.vy -= b.vy / s * q; }
  b.x += b.vx * dt; b.y += b.vy * dt; b.t0 = (b.t0 || 0) + dt;
  for (const w of m.muros) { if (Math.abs(b.x - (w[0] + w[2]) / 2) > Math.abs(w[2] - w[0]) / 2 + R || Math.abs(b.y - (w[1] + w[3]) / 2) > Math.abs(w[3] - w[1]) / 2 + R) continue; const p = cerca(b, ...w), v = choque(b, p[0], p[1], R, .78); if (v) ev('golpe', v); }
  for (const o of m.mov) {
    if (o.t === 'pilar') { const v = choque(b, o.x, o.y, o.r + R, .8); if (v) ev('golpe', v); }
    else if (o.t === 'seta') { if (choque(b, o.x, o.y, o.r + R, 1)) { const s = Math.hypot(b.vx, b.vy) || 1, q = Math.max(5, s) / s; b.vx *= q; b.vy *= q; ev('muelle', o); } }
    else if (o.t === 'barra') { const a = barra(o, t), c = Math.cos(a) * o.l, s = Math.sin(a) * o.l, p = cerca(b, o.x - c, o.y - s, o.x + c, o.y + s), v = choque(b, p[0], p[1], R + .12, .7, -(p[1] - o.y) * o.w, (p[0] - o.x) * o.w); if (v) ev('golpe', v); }
    else if (o.t === 'bloque') { const [x, y, vx, vy] = bloque(o, t), px = Math.max(x - o.w / 2, Math.min(x + o.w / 2, b.x)), py = Math.max(y - o.h / 2, Math.min(y + o.h / 2, b.y)), v = choque(b, px, py, R, .7, vx, vy); if (v) ev('golpe', v); }
    else if (o.t === 'tubo') { if (Math.hypot(b.x - o.x, b.y - o.y) < .36) { const s = Math.max(3.2, Math.hypot(b.vx, b.vy) * .9); b.x = o.x2; b.y = o.y2; b.vx = Math.cos(o.a) * s; b.vy = Math.sin(o.a) * s; ev('tubo', o); } }
  }
  if (!esSuelo(m, b.x, b.y)) { // nunca fuera del campo
    let mejor = null, dm = 9; for (const w of m.muros) { const p = cerca(b, ...w), d = Math.hypot(p[0] - b.x, p[1] - b.y); if (d < dm) { dm = d; mejor = p; } }
    if (mejor && dm > 1e-6) { const nx = (mejor[0] - b.x) / dm, ny = (mejor[1] - b.y) / dm; b.x = mejor[0] + nx * R; b.y = mejor[1] + ny * R; const vn = b.vx * nx + b.vy * ny; if (vn < 0) { b.vx -= 1.7 * vn * nx; b.vy -= 1.7 * vn * ny; } } if (!esSuelo(m, b.x, b.y)) return 'agua';
  }
  s = Math.hypot(b.vx, b.vy); const cx = m.copa[0] - b.x, cy = m.copa[1] - b.y, d = Math.hypot(cx, cy);
  if (d < COPA) { if (s < 5.2 - 6 * Math.max(0, d - .12)) return 'dentro'; if (!b.labio) { b.labio = 1; b.vx = b.vx * .8 + cx * 3; b.vy = b.vy * .8 + cy * 3; ev('labio'); } } else b.labio = 0;
  if (s === 0 && !correa) return 'quieta'; if (b.t0 > 13) { b.vx = b.vy = 0; return 'quieta'; }
  return 'rueda';
}
// Un tiro entero, sin dibujar
export function tiro(m, x, y, a, f, t = 0, ev) { const b = { x, y, vx: Math.cos(a) * f * VMAX, vy: Math.sin(a) * f * VMAX }; let e; do { e = paso(m, b, t, ev); t += DT; } while (e === 'rueda'); return { ...b, e, t }; }

// Distancia a la copa por el camino de verdad (rejilla de 1/3)
export function mapaDist(m, solidas = []) {
  const K = 3, W = m.ancho * K, H = m.alto * K, D = new Float32Array(W * H).fill(1e9), libre = (i, j) => {
    const x = (i + .5) / K, y = (j + .5) / K; if (!esSuelo(m, x, y) || m.celda(Math.floor(x), Math.floor(y)) === 'a') return false;
    for (const p of solidas) { if (p.t === 'barrera') { const c = Math.cos(p.a) * .7, s = Math.sin(p.a) * .7, q = cerca({ x, y }, p.x - c, p.y - s, p.x + c, p.y + s); if (Math.hypot(q[0] - x, q[1] - y) < .34) return false; } else if (Math.hypot(p.x - x, p.y - y) < TRAMPAS[p.t].r + .24) return false; }
    for (const o of m.mov) if ((o.t === 'pilar' || o.t === 'seta') && Math.hypot(o.x - x, o.y - y) < o.r + .2) return false; return true;
  };
  const cola = []; const ci = Math.floor(m.copa[0] * K), cj = Math.floor(m.copa[1] * K); D[cj * W + ci] = 0; cola.push(ci, cj);
  for (let q = 0; q < cola.length; q += 2) { const i = cola[q], j = cola[q + 1], d = D[j * W + i]; for (const [u, v, c] of [[1, 0, 1], [-1, 0, 1], [0, 1, 1], [0, -1, 1], [1, 1, 1.41], [1, -1, 1.41], [-1, 1, 1.41], [-1, -1, 1.41]]) { const a = i + u, b = j + v; if (a < 0 || b < 0 || a >= W || b >= H || D[b * W + a] <= d + c || !libre(a, b)) continue; D[b * W + a] = d + c; cola.push(a, b); } 
    for (const o of m.mov) if (o.t === 'tubo' && Math.hypot((i + .5) / K - o.x2, (j + .5) / K - o.y2) < .5) { const a = Math.floor(o.x * K), b = Math.floor(o.y * K); if (D[b * W + a] > d + 1) { D[b * W + a] = d + 1; cola.push(a, b); } } }
  return (x, y) => { const i = Math.floor(x * K), j = Math.floor(y * K); let r = 1e9; for (let u = -1; u < 2; u++) for (let v = -1; v < 2; v++) { const a = i + u, b = j + v; if (a >= 0 && b >= 0 && a < W && b < H) r = Math.min(r, D[b * W + a] + (u || v ? 1 : 0)); } return r / K; };
}
// ¿Se puede poner esta trampa aquí? Devuelve '' si sí, o el motivo
export function pegaTrampa(h, otras, p) {
  const m = prepara(h), T = TRAMPAS[p.t]; if (!T) return 'Esa trampa no existe';
  if (![p.x, p.y, p.a].every(Number.isFinite)) return 'No cabe ahí';
  if (Math.hypot(p.x - h.tee[0], p.y - h.tee[1]) < 1.5) return 'Demasiado cerca de la salida';
  if (Math.hypot(p.x - h.copa[0], p.y - h.copa[1]) < 1.15) return 'Demasiado cerca del agujero';
  const c = m.celda(Math.floor(p.x), Math.floor(p.y)); if (!esSuelo(m, p.x, p.y) || c === 'a') return 'Tiene que ir sobre el campo';
  const q = Math.min(T.r, .45); for (let i = 0; i < 8; i++) if (!esSuelo(m, p.x + Math.cos(i * .785) * q, p.y + Math.sin(i * .785) * q)) return 'No cabe, apártala del borde';
  for (const o of m.mov) { if (Math.hypot(o.x - p.x, o.y - p.y) < (o.r || .5) + .5 || (o.t === 'tubo' && Math.hypot(o.x2 - p.x, o.y2 - p.y) < 1.1)) return 'Ahí ya hay algo'; }
  for (const o of otras) if (Math.hypot(o.x - p.x, o.y - p.y) < 1.1) return 'Muy pegada a otra trampa';
  if (mapaDist(m, [...otras, p].filter(o => TRAMPAS[o.t].solida))(h.tee[0], h.tee[1]) > 1e6) return 'Taparía el paso del todo';
  return '';
}
export function azar(s) { let a = 0; for (const c of String(s)) a = Math.imul(a ^ c.charCodeAt(0), 2654435761) + 0x9e3779b9 | 0; return () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
