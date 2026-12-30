import { prepara, tiro, mapaDist, azar, VMAX, DT } from '../src/fisica.js'; import fs from 'fs';
const S = (g, o = [], k = 1) => ({ g: g.split('|'), o, k });
const P = (x, y, r) => ({ t: 'pilar', x, y, r }), T = (x, y, r = .36) => ({ t: 'seta', x, y, r });
const recta = [
  S('1...2|.....|.....|.....|4...3', [T(1.2, 2.5), T(3.8, 2.5), T(2.5, 1.5), T(2.5, 3.5)]),
  S('#...#|#...#|#...#|#...#|#...#', [{ t: 'barra', x: 2.5, y: 2.5, l: 1.15, w: 1.5 }]),
  S('1...2|.....|.....|.....|4...3', [{ t: 'barra', x: 2.5, y: 2.5, l: 1.9, w: -1.1 }]),
  S('#...#|#...#|aa.aa|#...#|#...#'), S('1...2|.aaa.|.aaa.|.aaa.|4...3'),
  S('#...#|#...#|#...#|#...#|#...#', [{ t: 'loma', x: 2.5, y: 2.5, rx: 3, ry: 1.1, a: .85 }]),
  S('1...2|.....|.....|.....|4...3', [{ t: 'loma', x: 2.5, y: 2.5, rx: 1.3, ry: 1.3, a: 1 }]),
  S('1...2|sssss|ss.ss|sssss|4...3'), S('#...#|hhhhh|hhhhh|hhhhh|#...#', [P(1, 2.5, .4), P(4, 2.5, .4)]),
  S('#...#|#...#|#.#.#|#...#|#...#'), S('#...#|....#|.####|....#|#...#'),
  S('#...#|#...#|#...#|#...#|#...#', [{ t: 'bloque', x: 2.5, y: 2.5, w: 1.3, h: .5, dx: .85, dy: 0, T: 3.4 }]),
  S('#...#|#...#|#...#|#...#|#...#', [{ t: 'bloque', x: 2.5, y: 1.3, w: 1.2, h: .4, dx: .9, dy: 0, T: 2.8 }, { t: 'bloque', x: 2.5, y: 3.7, w: 1.2, h: .4, dx: -.9, dy: 0, T: 2.8 }]),
  S('1...2|.....|..#..|.....|4...3', [P(.9, 2.5, .3), P(4.1, 2.5, .3)]),
  S('#...#|#^^^#|#^^^#|#aaa#|#...#', []), S('#...#|#v.v#|#v.v#|#v.v#|#...#'),
  S('1...2|.....|a.a.a|.....|4...3', [T(2.5, 1.2)]), S('#...#|#...#|##.##|#...#|#...#', [{ t: 'loma', x: 2.5, y: 2.5, rx: 2, ry: .8, a: .3 }]),
  S('1...2|>>>>.|.....|.<<<<|4...3'), S('#...#|#hhh#|#hhh#|#hhh#|#...#', [{ t: 'loma', x: 2.5, y: 2.5, rx: .8, ry: 3, a: .35 }]),
];
const curva = [ // entra por el sur, sale por el este
  S('12###|..2##|.....|.....|4....'), S('1..2#|.....|.#...|.....|4...#', []), S('1...2|.....|.....|.....|4...#', [P(2.5, 2.5, .75)]),
  S('1...#|.....|..s..|.sss.|4...#'), S('1...#|.....|.aa..|.aa..|4...#'), S('1...2|.....|.....|.....|4...#', [{ t: 'barra', x: 2.3, y: 2.5, l: 1.7, w: 1.2 }]),
  S('1....|.....|..##.|..#..|4...#', []), S('1...2|.....|.....|.....|4...#', [{ t: 'loma', x: 4.4, y: 4.4, rx: 1.5, ry: 1.5, a: 1.1 }]),
  S('1...#|.....|.....|.....|4...#', [T(1.1, 1.1, .5), T(3.6, 3.7)]), S('1hhh#|hhh..|hhh..|hhh..|4...#'), S('1>>.#|^....|^.a..|^....|4...#'),
];
const inicio = [S('1...2|.....|.....|.....|4...3'), S('#...#|1...2|.....|4...3|#####'), S('#...#|#...#|#...#|#...#|#####'), S('#...#|#...#|#...#|4...3|#4.3#')];
const fin = [ // entra por el sur, copa en k
  S('1...2|.....|.....|.....|4...3', [], [2.5, 1.5]), S('1...2|.....|.....|.....|4...3', [{ t: 'loma', x: 2.5, y: 2, rx: 1.6, ry: 1.4, a: .5 }], [2.5, 2]),
  S('1...2|.....|.....|.....|4...3', [P(2.5, 2.9, .45)], [2.5, 1.5]), S('1...2|.aaa.|.....|.....|4...3', [], [2.5, 2.5]), S('1..##|....2|.....|.....|4...3', [T(2.5, 3)], [1.2, 1.2]),
  S('1...2|.sss.|.s.s.|.sss.|4...3', [], [2.5, 2.5]), S('#...#|#...#|#...#|4...3|#...#', [{ t: 'bloque', x: 2.5, y: 2.6, w: 1.2, h: .4, dx: .9, dy: 0, T: 3 }], [2.5, 1.2]),
  S('1...2|.....|.....|.....|4...3', [{ t: 'loma', x: 2.5, y: 2.5, rx: 1.9, ry: 1.9, a: -.4 }], [2.5, 2.5]), S('1...2|.....|..##.|.....|4...3', [], [3.6, 1.4]),
  S('1...2|.....|.....|.....|4...3', [{ t: 'barra', x: 2.5, y: 2.5, l: 1.5, w: 1.6 }], [2.5, .75]), S('1...2|hhhhh|hhhhh|hhhhh|4...3', [], [3.8, 1.8]), S('#...#|1...2|.....|4...3|#...#', [T(1.3, 2.5, .3), T(3.7, 2.5, .3)], [2.5, .8]),
];
const rot = { '^': '>', '>': 'v', v: '<', '<': '^', 1: '2', 2: '3', 3: '4', 4: '1' }, esp = { '<': '>', '>': '<', 1: '2', 2: '1', 3: '4', 4: '3' };
const gira = (s, n, mir) => {
  let g = s.g, o = s.o.map(q => ({ ...q })), k = Array.isArray(s.k) ? { x: s.k[0], y: s.k[1] } : null; const pts = () => [...o, ...(k ? [k] : [])];
  if (mir) { g = g.map(r => [...r].reverse().map(c => esp[c] || c).join('')); for (const q of pts()) { q.x = 5 - q.x; if (q.w && q.t === 'barra') q.w = -q.w; if (q.dx) q.dx = -q.dx; } }
  for (let i = 0; i < n; i++) { g = [0, 1, 2, 3, 4].map(y => [0, 1, 2, 3, 4].map(x => { const c = g[4 - x][y]; return rot[c] || c; }).join('')); for (const q of pts()) { [q.x, q.y] = [5 - q.y, q.x]; if (q.t === 'loma') [q.rx, q.ry] = [q.ry, q.rx]; if (q.t === 'bloque') { [q.w, q.h] = [q.h, q.w];[q.dx, q.dy] = [-q.dy, q.dx]; } } }
  return { g, o, k };
};
const D = [[0, -1], [1, 0], [0, 1], [-1, 0]];
function genera(rn) {
  const n = 2 + Math.floor(rn() * 3), cam = [[0, 0]], dirs = []; let d = 0;
  for (let i = 1; i < n; i++) { let ok = 0; for (let z = 0; z < 8 && !ok; z++) { const e = (d + [0, 0, 1, 3][Math.floor(rn() * 4)]) % 4, p = [cam.at(-1)[0] + D[e][0], cam.at(-1)[1] + D[e][1]]; if (!cam.some(q => q[0] === p[0] && q[1] === p[1])) { cam.push(p); dirs.push(e); d = e; ok = 1; } } if (!ok) return null; }
  const x0 = Math.min(...cam.map(p => p[0])), y0 = Math.min(...cam.map(p => p[1])), x1 = Math.max(...cam.map(p => p[0])), y1 = Math.max(...cam.map(p => p[1])); if (x1 - x0 > 2) return null;
  const W = (x1 - x0 + 1) * 6 + 1, H = (y1 - y0 + 1) * 6 + 1, G = Array.from({ length: H }, () => Array(W).fill('#')), o = []; let tee, copa; const pick = a => a[Math.floor(rn() * a.length)], usa = [];
  cam.forEach((p, i) => {
    const ox = (p[0] - x0) * 6 + 1, oy = (p[1] - y0) * 6 + 1; let s, r;
    if (i === 0) { s = pick(inicio); r = gira(s, dirs[0], rn() < .5); const q = [[2.5, 3.4], [1.6, 2.5], [2.5, 1.6], [3.4, 2.5]][dirs[0]]; tee = [ox + q[0], oy + q[1]]; }
    else if (i === n - 1) { s = pick(fin); r = gira(s, dirs[i - 1], rn() < .5); copa = [ox + r.k.x, oy + r.k.y]; }
    else { const a = dirs[i - 1], b = dirs[i], v = (b - a + 4) % 4; s = v === 0 ? pick(recta) : pick(curva); r = gira(s, a, v === 0 ? rn() < .5 : v === 3); }
    usa.push(s); r.g.forEach((f, y) => [...f].forEach((c, x) => G[oy + y][ox + x] = c)); for (const q of r.o) o.push({ ...q, x: q.x + ox, y: q.y + oy });
    if (i < n - 1) { const e = dirs[i]; for (let j = 1; j < 4; j++) { if (e === 0) G[oy - 1][ox + j] = '.'; if (e === 2) G[oy + 5][ox + j] = '.'; if (e === 1) G[oy + j][ox + 5] = '.'; if (e === 3) G[oy + j][ox - 1] = '.'; } }
  });
  if (new Set(usa).size < n) return null;
  // túnel: atajo de vez en cuando
  if (n > 2 && rn() < .28) { const a = Math.floor(rn() * (n - 2)), c = i => [(cam[i][0] - x0) * 6 + 3.5, (cam[i][1] - y0) * 6 + 3.5], u = c(a), v = c(n - 1), e = dirs[n - 2]; const p = [u[0] + (rn() < .5 ? -1.6 : 1.6), u[1] - 1.2 + (a ? 0 : -.2)], q = [v[0] - D[e][0] * 1.9, v[1] - D[e][1] * 1.9]; if (a > 0) o.push({ t: 'tubo', x: p[0], y: p[1], x2: q[0], y2: q[1], a: Math.atan2(D[e][1], D[e][0]) }); }
  for (const q of o) if (q.t === 'bloque' || q.t === 'barra') q.f = +(rn() * 6.28).toFixed(2);
  for (const q of o) for (const k in q) if (typeof q[k] === 'number') q[k] = +q[k].toFixed(3) + 0;
  let g = G.map(r => r.join('')); // de pie, para que quepa bien en el móvil
  if (W > H) { const M = H; g = Array.from({ length: W }, (_, y) => Array.from({ length: H }, (_, x) => { const c = G[x][W - 1 - y]; let q = c; for (let i = 0; i < 3; i++) q = rot[q] || q; return q; }).join('')); const R = (x, y) => [y, W - x].map(v => +v.toFixed(3)); tee = R(...tee); copa = R(...copa);
    for (const q of o) { [q.x, q.y] = R(q.x, q.y); if (q.t === 'tubo') { [q.x2, q.y2] = R(q.x2, q.y2); q.a = +(q.a - Math.PI / 2).toFixed(3); } if (q.t === 'loma') [q.rx, q.ry] = [q.ry, q.rx]; if (q.t === 'bloque') { [q.w, q.h] = [q.h, q.w]; [q.dx, q.dy] = [q.dy, -q.dx]; } if (q.t === 'barra') q.f -= Math.PI / 2; } }
  return { g, o, tee, copa };
}
export function resuelve(h, trampas = [], max = 5, NA = 30) {
  const m = prepara(h, trampas), solid = trampas.filter(p => ['muelle', 'topo', 'barrera', 'desague'].includes(p.t)), dist = mapaDist(m, solid), d0 = dist(...h.tee); if (d0 > 1e6) return null;
  let front = [{ x: h.tee[0], y: h.tee[1], t: 0 }]; for (let n = 1; n <= max; n++) { const sig = []; let hits = 0, tot = 0; for (const p of front) for (let i = 0; i < NA; i++) for (const f of [.18, .32, .46, .62, .8, 1]) { const r = tiro(m, p.x, p.y, (i + (n % 2) * .5) * 6.2832 / NA, f, p.t); tot++; if (r.e === 'dentro') hits++; else if (r.e === 'quieta') sig.push({ x: r.x, y: r.y, t: r.t, d: dist(r.x, r.y) }); } if (hits) return { n, facil: hits / tot, d0 }; sig.sort((a, b) => a.d - b.d); front = []; for (const s of sig) { if (front.length >= 7) break; if (front.every(q => Math.hypot(q.x - s.x, q.y - s.y) > .5)) front.push(s); } if (!front.length) return null; }
  return null;
}
if (process.argv[1].endsWith('genera.mjs')) {
  const N = +process.argv[2] || 150, rn = azar('puttada-1'), out = [], cu = {}; let inten = 0; const t0 = Date.now();
  while (out.length < N && inten++ < 6000) {
    const h = genera(rn); if (!h) continue; const w = h.g[0].length, al = h.g.length; if (al > 25) continue;
    const c = Math.floor(h.copa[1]), cc = h.g[c][Math.floor(h.copa[0])]; if ('a#'.includes(cc)) continue; const mm = prepara(h); if (mm.mov.some(o => o.t !== 'barra' && o.t !== 'bloque' && (Math.hypot(o.x - h.copa[0], o.y - h.copa[1]) < (o.r || .4) + .5))) continue;
    if (mm.mov.some(o => o.t === 'tubo' && (!'.sh'.includes(mm.celda(Math.floor(o.x), Math.floor(o.y))) || !'.sh'.includes(mm.celda(Math.floor(o.x2), Math.floor(o.y2))) || mm.mov.some(q => q !== o && (Math.hypot(q.x - o.x, q.y - o.y) < 1.1 || Math.hypot(q.x - o.x2, q.y - o.y2) < 1) )))) continue;
    const r = resuelve(h); if (!r || r.d0 < 6) continue; let par = r.n + 1; if (r.n === 1 && r.facil > .04) continue; if (par > 5) continue; if ((cu[par] = (cu[par] || 0)) >= N * .45) continue; cu[par]++;
    h.par = par; h.dif = +(r.n + (1 - Math.min(.05, r.facil) * 20) * .9 + r.d0 / 40).toFixed(2); out.push(h);
  }
  console.log(out.length, inten, cu, Date.now() - t0, 'ms'); fs.writeFileSync('src/hoyos.js', 'export default ' + JSON.stringify(out)); for (const h of out.slice(0, 5)) console.log(h.g.join('\n'), h.par, h.dif, JSON.stringify(h.o), '\n');
}
