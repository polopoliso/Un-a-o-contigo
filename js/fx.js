// Billetes, monedas y números que saltan. Todo en un lienzo encima del planeta.
export function crearFx(cv) {
  const x = cv.getContext('2d'); let W = 1, H = 1, D = 1; const P = [], N = 150; const bil = document.createElement('canvas'); bil.width = 84; bil.height = 46;
  { const b = bil.getContext('2d'); b.fillStyle = '#2f9e44'; b.beginPath(); b.roundRect(0, 0, 84, 46, 8); b.fill(); b.fillStyle = '#7ddc7f'; b.beginPath(); b.roundRect(4, 4, 76, 38, 5); b.fill(); b.fillStyle = '#2f9e44'; b.beginPath(); b.arc(42, 23, 13, 0, 7); b.fill(); b.fillStyle = '#d6ffd0'; b.font = '400 20px Lilita,sans-serif'; b.textAlign = 'center'; b.textBaseline = 'middle'; b.fillText('M', 42, 24); b.fillStyle = '#2f9e44'; for (const [a, c] of [[13, 13], [71, 13], [13, 33], [71, 33]]) { b.beginPath(); b.arc(a, c, 3.5, 0, 7); b.fill(); } }
  const mete = o => { if (P.length >= N) P.shift(); P.push(o); };
  return {
    medida(w, h) { W = w; H = h; D = Math.min(2, devicePixelRatio || 1); cv.width = w * D; cv.height = h * D; },
    billetes(a, b, n, f = 1) { for (let i = 0; i < n; i++) mete({ t: 'b', x: a, y: b, vx: (Math.random() - .5) * 330 * f, vy: -200 - Math.random() * 330 * f, r: Math.random() * 6, vr: (Math.random() - .5) * 9, s: .34 + Math.random() * .22, g: 640, v: 1.15 }); },
    monedas(a, b, n) { for (let i = 0; i < n; i++) mete({ t: 'm', x: a, y: b, vx: (Math.random() - .5) * 150, vy: -120 - Math.random() * 160, r: Math.random() * 6, vr: 8, s: 5 + Math.random() * 3, g: 560, v: .8 }); },
    texto(a, b, s, c = '#fff', z = 21) { mete({ t: 't', x: a, y: b, vx: (Math.random() - .5) * 26, vy: -88, s: z, txt: s, c, g: 0, v: 1 }); },
    chispas(a, b, n, cs = ['#ffc52e', '#ff5a4e', '#fff', '#51d6c8', '#ff7fb0']) { for (let i = 0; i < n; i++) { const g = Math.random() * 6.28, q = 90 + Math.random() * 430; mete({ t: 'c', x: a, y: b, vx: Math.cos(g) * q, vy: Math.sin(g) * q - 80, r: g, vr: 6, s: 4 + Math.random() * 6, c: cs[i % cs.length], g: 330, v: 1.3 }); } },
    paso(dt) {
      if (!P.length) { if (this.sucio) { x.setTransform(1, 0, 0, 1, 0, 0); x.clearRect(0, 0, cv.width, cv.height); this.sucio = false; } return; } this.sucio = true;
      x.setTransform(D, 0, 0, D, 0, 0); x.clearRect(0, 0, W, H);
      for (let i = P.length - 1; i >= 0; i--) { const p = P[i]; p.v -= dt; if (p.v <= 0) { P.splice(i, 1); continue; } p.vy += p.g * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.r += (p.vr || 0) * dt; x.globalAlpha = Math.min(1, p.v * 3);
        if (p.t === 't') { x.font = `400 ${p.s}px Lilita,sans-serif`; x.textAlign = 'center'; x.lineWidth = 5; x.lineJoin = 'round'; x.strokeStyle = '#2a1636'; x.strokeText(p.txt, p.x, p.y); x.fillStyle = p.c; x.fillText(p.txt, p.x, p.y); continue; }
        x.save(); x.translate(p.x, p.y); if (p.t === 'b') { x.rotate(p.r * .5); x.scale(p.s, p.s * Math.cos(p.r * 1.7)); x.drawImage(bil, -42, -23); } else if (p.t === 'm') { x.scale(Math.cos(p.r) || .01, 1); x.fillStyle = '#e79a16'; x.beginPath(); x.arc(0, 0, p.s, 0, 7); x.fill(); x.fillStyle = '#ffd84d'; x.beginPath(); x.arc(0, 0, p.s * .68, 0, 7); x.fill(); } else { x.rotate(p.r); x.fillStyle = p.c; x.fillRect(-p.s / 2, -p.s / 3, p.s, p.s * .66); } x.restore(); }
      x.globalAlpha = 1;
    },
  };
}
