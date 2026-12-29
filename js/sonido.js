// Efectos de sonido hechos en el momento, sin archivos.
let c, sal, on = true; const ult = {};
export const sonido = { get on() { return on; }, pon(v) { on = v; if (v) despierta(); } };
export function despierta() { try { if (!c) { c = new (window.AudioContext || window.webkitAudioContext)(); sal = c.createGain(); sal.gain.value = .32; const k = c.createDynamicsCompressor(); sal.connect(k); k.connect(c.destination); } if (c.state !== 'running') c.resume(); } catch {} }
function nota(f, d, { t = 'sine', v = .3, a = 0, f2 = f } = {}) { const o = c.createOscillator(), g = c.createGain(), n = c.currentTime + a; o.type = t; o.frequency.setValueAtTime(f, n); o.frequency.exponentialRampToValueAtTime(Math.max(20, f2), n + d); g.gain.setValueAtTime(0, n); g.gain.linearRampToValueAtTime(v, n + .006); g.gain.exponentialRampToValueAtTime(.0008, n + d); o.connect(g); g.connect(sal); o.start(n); o.stop(n + d + .02); }
function soplo(d, v, f, a = 0) { const b = c.createBuffer(1, c.sampleRate * d, c.sampleRate), x = b.getChannelData(0); for (let i = 0; i < x.length; i++) x[i] = (Math.random() * 2 - 1) * (1 - i / x.length) ** 2; const s = c.createBufferSource(), q = c.createBiquadFilter(), g = c.createGain(); s.buffer = b; q.type = 'lowpass'; q.frequency.value = f; g.gain.value = v; s.connect(q); q.connect(g); g.connect(sal); s.start(c.currentTime + a); }
const PENTA = [523, 587, 659, 784, 880, 1047, 1175, 1319]; let i = 0;
const S = {
  toque: g => nota(PENTA[(i++ * 3 + Math.floor(g * 3)) % (3 + Math.floor(g * 5))] * (1 + g * .5), .11, { t: 'triangle', v: .16 }),
  compra: () => { nota(660, .1, { t: 'square', v: .07 }); nota(990, .16, { t: 'square', v: .07, a: .06 }); },
  hito: () => [523, 659, 784, 1047].forEach((f, k) => nota(f, .22, { t: 'triangle', v: .22, a: k * .07 })),
  nuevo: () => [392, 523, 659, 784, 1047].forEach((f, k) => nota(f, .3, { t: 'triangle', v: .22, a: k * .08 })),
  no: () => nota(180, .14, { t: 'square', v: .06, f2: 120 }),
  fiebre: () => { nota(300, .5, { t: 'sawtooth', v: .1, f2: 1400 }); [784, 988, 1175].forEach((f, k) => nota(f, .3, { v: .18, a: .3 + k * .06 })); },
  cometa: () => [1568, 1319, 1760, 2093].forEach((f, k) => nota(f, .25, { v: .14, a: k * .05 })),
  carta: () => { soplo(.12, .5, 4000); nota(880, .2, { t: 'triangle', v: .15, a: .05 }); },
  oro: () => [523, 659, 784, 1047, 1319, 1568].forEach((f, k) => nota(f, .7, { t: 'triangle', v: .2, a: k * .09 })),
  bang: () => { nota(60, 1.5, { t: 'sawtooth', v: .12, f2: 700 }); soplo(1.6, 1.6, 900, 1.45); nota(120, 1.4, { v: .5, a: 1.45, f2: 28 }); [392, 523, 659, 1047].forEach((f, k) => nota(f, .9, { t: 'triangle', v: .2, a: 2.1 + k * .11 })); },
  hab: () => { soplo(.35, .5, 2500); nota(440, .35, { t: 'triangle', v: .2, f2: 1320 }); },
  hoja: () => { soplo(.16, .55, 3200); soplo(.09, .3, 1400, .13); },
  aguja: () => { for (let k = 0; k < 17; k++) nota(520, .03, { t: 'triangle', v: .07, a: 1.75 * (1 - (1 - k / 17) ** .5) }); },
  grande: () => { nota(98, 2.2, { v: .3 }); [196, 294, 392, 587].forEach((f, k) => nota(f, 1.9, { v: .1, a: .12 + k * .16 })); soplo(1.2, .18, 900); },
  golpe: () => { nota(110, 1.6, { v: .32, f2: 55 }); nota(156, 1.4, { v: .1, a: .1 }); soplo(.5, .35, 500); },
  clic: () => nota(720, .05, { t: 'triangle', v: .1 }),
};
export function suena(k, x) { if (!on || !c || c.state !== 'running') return; const n = performance.now(); if (n - (ult[k] || 0) < 45) return; ult[k] = n; try { S[k](x); } catch {} }
