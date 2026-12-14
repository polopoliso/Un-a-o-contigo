/* Paisajes de fondo de cada parada, inspirados en el dibujo de Cecilu de «las cosas que nos unen»:
   Lego, la granja del Hay Day, esquiar, playa con paddle surf, Guitar Hero y Minecraft.
   Cada paisaje mide 400×240 y se recorta por los lados en el móvil (lo importante va en el centro). */
(() => {
  const A = window.APP; if (!A) return;
  const r = (n, s = 1) => { let x = Math.sin(n * 12.9898 + s * 78.233) * 43758.5453; return x - Math.floor(x); };

  /* ---------- LEGO (Así somos) ---------- */
  function lego() {
    let o = '';
    const fila = (alt, base, h, ancho, cols, y0) => {
      alt.forEach((n, c) => {
        for (let k = 0; k < n; k++) {
          const x = c * ancho, y = y0 - (k + 1) * h, col = cols[(k + c) % cols.length];
          o += `<rect x="${x + .5}" y="${y + .5}" width="${ancho - 1}" height="${h - 1}" rx="1.2" fill="${col}"/><rect x="${x + .5}" y="${y + h - 2.5}" width="${ancho - 1}" height="2" fill="#000" opacity=".08"/>`;
          if (k === n - 1) for (const sx of [ancho * .28, ancho * .72]) o += `<rect x="${x + sx - 3}" y="${y - 3}" width="6" height="3.5" rx="1" fill="${col}"/><rect x="${x + sx - 3}" y="${y - 3}" width="6" height="1.2" fill="#fff" opacity=".35"/>`;
        }
      });
    };
    fila([5, 6, 7, 8, 9, 9, 8, 7, 7, 8, 10, 11, 11, 10, 9, 8, 8, 9, 10, 9, 8, 7, 6, 6, 7], 0, 9, 16, ['#a9dca0', '#9bd394'], 170);
    fila([3, 4, 4, 5, 6, 5, 4, 3, 3, 4, 5, 4, 3, 3, 4, 5, 6, 6, 5, 4], 0, 11, 20, ['#62c062', '#55b356', '#6fcd6c'], 192);
    // corazón de ladrillos rojos
    const H = ['0110110', '1111111', '1111111', '0111110', '0011100', '0001000'];
    H.forEach((f, y) => [...f].forEach((v, x) => { if (v === '1') { const X = 165 + x * 10, Y = 94 + y * 8; o += `<rect x="${X + .4}" y="${Y + .4}" width="9.2" height="7.2" rx="1" fill="${(x + y) % 2 ? '#e2325a' : '#f0436a'}"/>`; if (y === 0 || H[y - 1][x] !== '1') o += `<rect x="${X + 2.5}" y="${Y - 2}" width="5" height="2.6" rx=".8" fill="#f0436a"/>`; } }));
    // árboles de Lego
    const arbol = (x, y, s) => {
      let t = `<g transform="translate(${x} ${y}) scale(${s})"><rect x="-4" y="-22" width="8" height="22" fill="#9b5b2a"/><rect x="-4" y="-22" width="2.5" height="22" fill="#fff" opacity=".18"/>`;
      [[26, -28], [21, -38], [16, -47], [10, -55]].forEach(([w, yy], i) => { t += `<rect x="${-w / 2}" y="${yy}" width="${w}" height="10" rx="2" fill="${i % 2 ? '#2f9a49' : '#38ad55'}"/><rect x="${-w / 2}" y="${yy}" width="${w}" height="2.5" rx="1" fill="#fff" opacity=".18"/>`; });
      return t + '<rect x="-3" y="-60" width="6" height="5" rx="1" fill="#38ad55"/></g>';
    };
    o += arbol(118, 176, 1) + arbol(284, 178, 1.1) + arbol(40, 168, .8) + arbol(362, 168, .85);
    // flores de una pieza
    [[140, 182, '#ffd23f'], [262, 184, '#ff7a96'], [210, 186, '#4b8bff'], [88, 184, '#ff7a96'], [330, 184, '#ffd23f']].forEach(([x, y, c]) => {
      o += `<path d="M${x} ${y}v-10" stroke="#2f9a49" stroke-width="2"/><circle cx="${x}" cy="${y - 12}" r="4.5" fill="${c}"/><circle cx="${x}" cy="${y - 12}" r="1.8" fill="#fff" opacity=".7"/>`;
    });
    return o;
  }

  /* ---------- GRANJA (Fotos) ---------- */
  function granja() {
    let o = `<path d="M0 132Q60 110 130 122T260 116T400 124V240H0Z" fill="#b7e07c"/>
      <path d="M0 150Q80 128 170 142T400 138V240H0Z" fill="#f4cf5d"/>`;
    for (let i = 0; i < 18; i++) o += `<path d="M${-20 + i * 24} 240Q${10 + i * 22} 190 ${30 + i * 21} 146" stroke="#e2b742" stroke-width="2" fill="none" opacity=".7"/>`;
    o += `<path d="M0 168Q100 156 200 164T400 160V240H0Z" fill="#8fd16b"/>`;
    // granero rojo
    o += `<g transform="translate(232 98)">
      <path d="M-6 30L18 6H70L94 30Z" fill="#8f2a2a"/><path d="M-2 30L20 10H68L90 30Z" fill="#b73534"/>
      <rect x="0" y="30" width="88" height="56" fill="#d9413c"/><rect x="0" y="30" width="88" height="5" fill="#000" opacity=".12"/>
      <rect x="28" y="48" width="32" height="38" fill="#fff"/><rect x="31" y="51" width="26" height="35" fill="#b73534"/><path d="M31 51L57 86M57 51L31 86" stroke="#fff" stroke-width="3"/>
      <rect x="35" y="14" width="18" height="12" fill="#fff"/><rect x="37.5" y="16.5" width="13" height="9.5" fill="#5a2a1a"/>
      <rect x="-1" y="29" width="90" height="3" fill="#fff"/></g>
      <g transform="translate(330 92)"><rect x="0" y="16" width="26" height="76" fill="#c9cfd8"/><path d="M0 16Q13 -4 26 16Z" fill="#9aa5b4"/>${[30, 46, 62, 78].map(y => `<rect x="0" y="${y}" width="26" height="2" fill="#a9b2bf"/>`).join('')}</g>`;
    // valla
    let v = ''; for (let x = 96; x < 400; x += 14) v += `<rect x="${x}" y="164" width="4" height="22" rx="1" fill="#fff"/>`;
    o += `<g>${v}<rect x="94" y="168" width="306" height="3.5" fill="#fff"/><rect x="94" y="177" width="306" height="3.5" fill="#fff"/></g>`;
    // balas de paja
    [[150, 176], [176, 180], [300, 180]].forEach(([x, y]) => { o += `<g transform="translate(${x} ${y})"><circle r="11" fill="#f2c94c"/><circle r="11" fill="none" stroke="#d9a92f" stroke-width="1.5"/><path d="M0 0m-7 0a7 7 0 1 0 7 -7a5 5 0 1 0 -5 5" stroke="#d9a92f" stroke-width="1.5" fill="none"/></g>`; });
    // manzano
    o += `<g transform="translate(118 170)"><rect x="-3.5" y="-26" width="7" height="26" fill="#8a5a2b"/><circle cx="0" cy="-36" r="18" fill="#4fae4c"/><circle cx="-12" cy="-28" r="11" fill="#5cbc57"/><circle cx="12" cy="-29" r="12" fill="#5cbc57"/>${[[-8, -38], [6, -42], [10, -26], [-4, -24]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="2.6" fill="#e2325a"/>`).join('')}</g>`;
    return o;
  }

  /* ---------- NIEVE Y ESQUÍ (Viajes) ---------- */
  function nieve() {
    let o = `<path d="M-10 150L60 70L95 105L150 40L205 100L250 60L320 130L360 90L410 150V240H-10Z" fill="#b9c4ec"/>
      <path d="M60 70L46 86L56 84L63 92L72 82ZM150 40L132 62L144 58L152 68L162 58L170 64ZM250 60L236 76L247 74L254 82L262 74ZM360 90L350 102L360 100L368 106Z" fill="#fff"/>
      <path d="M150 40L205 100L250 60L320 130L410 150V240H200Z" fill="#a5b1e3" opacity=".6"/>
      <path d="M-10 160Q70 120 150 132Q230 112 300 128Q360 118 410 140V240H-10Z" fill="#fff"/>
      <path d="M150 132Q230 112 300 128Q360 118 410 140V240H230Z" fill="#e4ebfb"/>`;
    // pistas de esquí
    o += `<path d="M196 118Q180 132 204 142T190 166T214 186" stroke="#c9d6f4" stroke-width="2.4" fill="none" stroke-dasharray="1 5" stroke-linecap="round"/>
      <path d="M262 124Q250 140 270 150T258 176" stroke="#c9d6f4" stroke-width="2.4" fill="none" stroke-dasharray="1 5" stroke-linecap="round"/>`;
    // telesilla
    o += `<path d="M104 154L262 62" stroke="#5b5f74" stroke-width="1.3"/><rect x="100" y="150" width="4" height="34" fill="#5b5f74"/><rect x="260" y="58" width="4" height="30" fill="#5b5f74"/>`;
    [0.25, 0.55, 0.82].forEach((t, i) => { const x = 104 + 158 * t, y = 154 - 92 * t; o += `<g class="silla" style="animation-delay:-${i * 2}s"><path d="M${x} ${y}v8" stroke="#5b5f74" stroke-width="1.2"/><path d="M${x - 6} ${y + 8}h12v6h-12z" fill="${['#e2325a', '#ffc93c', '#4b8bff'][i]}"/></g>`; });
    // pinos nevados
    const pino = (x, y, s) => `<g transform="translate(${x} ${y}) scale(${s})"><rect x="-2" y="-6" width="4" height="6" fill="#7a4a2a"/><path d="M0 -44L-14 -18H-8L-18 -6H18L8 -18H14Z" fill="#2f7d5b"/><path d="M0 -44L-7 -31Q0 -28 7 -31ZM-10 -19Q0 -15 10 -19L8 -18H-8Z" fill="#fff"/></g>`;
    o += pino(126, 176, 1) + pino(140, 182, .8) + pino(296, 176, 1.1) + pino(316, 182, .85) + pino(30, 160, .8) + pino(380, 164, .9) + pino(60, 168, .7);
    // esquís clavados en la nieve
    o += `<g transform="translate(166 188)"><g transform="rotate(-14)"><rect x="-4" y="-58" width="8" height="58" rx="4" fill="#e2325a"/><rect x="-4" y="-58" width="3" height="58" rx="1.5" fill="#fff" opacity=".35"/></g>
      <g transform="rotate(12)"><rect x="-4" y="-56" width="8" height="56" rx="4" fill="#ffc93c"/><rect x="-4" y="-56" width="3" height="56" rx="1.5" fill="#fff" opacity=".4"/></g>
      <path d="M14 0L24 -46M22 0L30 -44" stroke="#3b3f55" stroke-width="2"/><circle cx="16" cy="-4" r="3.5" fill="none" stroke="#3b3f55" stroke-width="1.4"/><circle cx="23.5" cy="-4" r="3.5" fill="none" stroke="#3b3f55" stroke-width="1.4"/>
      <ellipse cx="6" cy="0" rx="26" ry="4" fill="#dfe7fb"/></g>`;
    // copos
    for (let i = 0; i < 26; i++) o += `<circle class="copo" cx="${(r(i) * 400).toFixed(0)}" cy="${(r(i, 2) * 150).toFixed(0)}" r="${(1 + r(i, 3) * 1.8).toFixed(1)}" fill="#fff" style="animation-duration:${(5 + r(i, 4) * 5).toFixed(1)}s;animation-delay:-${(r(i, 5) * 9).toFixed(1)}s"/>`;
    return o;
  }

  /* ---------- PLAYA CON PADDLE SURF (Restaurantes) ---------- */
  function playa() {
    let o = `<g transform="translate(-12 18)"><g class="huevo"><path d="M224 92Q218 74 238 72Q252 62 262 76Q278 78 274 94Q282 110 262 112Q248 122 236 110Q218 110 224 92Z" fill="#fff"/><circle cx="248" cy="92" r="11" fill="#ffc93c"/><circle cx="244" cy="88" r="3.5" fill="#fff3b0"/></g></g>
      <path d="M0 116H400V240H0Z" fill="#4fbbe6"/><path d="M0 116H400V128H0Z" fill="#7fd0ef"/>
      <path d="M300 116Q320 106 350 110T400 112V116H300Z" fill="#eadba8"/><rect x="368" y="96" width="5" height="16" fill="#fff"/><path d="M366 96h9l-4.5-6z" fill="#e2325a"/>
      <path d="M0 116Q30 108 60 113T110 116Z" fill="#d9ca96"/>`;
    for (let i = 0; i < 14; i++) o += `<path class="ola" d="M${(r(i, 7) * 380).toFixed(0)} ${(128 + r(i, 8) * 30).toFixed(0)}q5 -3 10 0" stroke="#fff" stroke-width="1.6" fill="none" stroke-linecap="round" opacity=".8" style="animation-delay:-${(r(i, 9) * 3).toFixed(1)}s"/>`;
    // tabla de paddle surf con remo
    o += `<g class="tabla"><ellipse cx="200" cy="152" rx="46" ry="7" fill="#2a8fbd" opacity=".35"/>
      <path d="M156 148Q200 138 248 146Q252 150 246 152Q200 158 158 154Q150 151 156 148Z" fill="#ff7a96"/><path d="M162 149Q200 142 240 148" stroke="#fff" stroke-width="2.4" fill="none" stroke-linecap="round"/>
      <path d="M186 150L166 106" stroke="#5b3a22" stroke-width="2.6" stroke-linecap="round"/><path d="M168 110l-6 -16q-3 -2 -4 1l3 17q2 3 7 -2z" fill="#ffc93c"/></g>`;
    o += `<path d="M0 166Q100 156 200 162T400 160V240H0Z" fill="#f6dfa0"/><path d="M0 170Q100 162 200 168T400 166" stroke="#fff" stroke-width="3" fill="none" opacity=".7"/>`;
    // chiringuito
    o += `<g transform="translate(110 176)"><rect x="-26" y="-34" width="4" height="34" fill="#9b6a3a"/><rect x="22" y="-34" width="4" height="34" fill="#9b6a3a"/>
      <rect x="-24" y="-16" width="48" height="16" fill="#c48a52"/><rect x="-24" y="-16" width="48" height="4" fill="#e2325a"/>
      <path d="M-34 -32L0 -54L34 -32Z" fill="#e0b25a"/>${[-28, -20, -12, -4, 4, 12, 20, 28].map(x => `<path d="M${x} -32l2 6l2 -6" fill="#c9962f"/>`).join('')}</g>`;
    // palmera
    o += `<g transform="translate(300 178)"><path d="M0 0Q-6 -36 6 -70" stroke="#9b6a3a" stroke-width="6" fill="none" stroke-linecap="round"/>
      ${[[-34, -62, -20], [-26, -82, 20], [30, -84, -20], [36, -62, 20], [4, -94, 0]].map(([x, y, c]) => `<path d="M6 -70Q${(6 + x) / 2 + c / 3} ${(-70 + y) / 2 - 10} ${6 + x} ${y}Q${(6 + x) / 2} ${(-70 + y) / 2 + 2} 6 -70Z" fill="#3fae5a"/>`).join('')}
      <circle cx="2" cy="-68" r="3.5" fill="#7a4a2a"/><circle cx="9" cy="-67" r="3.5" fill="#7a4a2a"/></g>`;
    o += `<g transform="translate(244 184)"><path d="M0 0L-10 -34" stroke="#fff" stroke-width="2"/><path d="M-10 -34Q-30 -30 -34 -22Q-10 -40 14 -30Q2 -38 -10 -34Z" fill="#ff7a96"/><path d="M-34 -22Q-10 -40 14 -30" stroke="#fff" stroke-width="1.5" fill="none" stroke-dasharray="4 4"/></g>`;
    return o;
  }

  /* ---------- ESCENARIO TIPO GUITAR HERO (Música) ---------- */
  function escenario() {
    let o = '';
    // focos
    [[90, '#ff7ad1', -18], [200, '#7ad7ff', 0], [310, '#ffd23f', 18]].forEach(([x, c, a], i) => {
      o += `<g class="foco" style="transform-origin:${x}px 0px;animation-delay:-${i * 1.3}s"><path d="M${x - 6} 0L${x - 60 + a} 190H${x + 60 + a}L${x + 6} 0Z" fill="${c}" opacity=".16"/></g>`;
    });
    o += `<path d="M0 132H400V240H0Z" fill="#2a1840"/><path d="M0 132H400" stroke="#ff7ad1" stroke-width="2" opacity=".7"/>`;
    // público
    for (let i = 0; i < 40; i++) { const x = i * 10 + r(i) * 6; o += `<circle cx="${x}" cy="${140 + r(i, 2) * 5}" r="${5 + r(i, 3) * 2}" fill="#1a0e2c"/>`; if (i % 4 === 1) o += `<path class="mano" d="M${x} 138l3 -14" stroke="#1a0e2c" stroke-width="3" stroke-linecap="round" style="animation-delay:-${(r(i, 4) * 1).toFixed(2)}s;transform-origin:${x}px 138px"/>`; }
    // altavoces
    const alt = x => `<g transform="translate(${x} 104)"><rect x="-18" y="0" width="36" height="74" rx="3" fill="#24152f"/><rect x="-18" y="0" width="36" height="74" rx="3" fill="none" stroke="#3e2756" stroke-width="2"/><circle cy="22" r="11" fill="#140b1f" stroke="#4d3270" stroke-width="2"/><circle class="bum" cy="22" r="5" fill="#4d3270"/><circle cy="54" r="7" fill="#140b1f" stroke="#4d3270" stroke-width="2"/></g>`;
    o += alt(104) + alt(296);
    // la pista de notas
    const top = 72, bot = 196, tw = 26, bw = 172, lanes = 5, cols = ['#3ccf5b', '#ff4d5e', '#ffd23f', '#3d8bff', '#ff9f3a'];
    o += `<path d="M${200 - tw / 2} ${top}H${200 + tw / 2}L${200 + bw / 2} ${bot}H${200 - bw / 2}Z" fill="#160c24" stroke="#7a5cc4" stroke-width="1.5"/>`;
    for (let l = 1; l < lanes; l++) { const xt = 200 - tw / 2 + tw * l / lanes, xb = 200 - bw / 2 + bw * l / lanes; o += `<path d="M${xt} ${top}L${xb} ${bot}" stroke="#3b2a5c" stroke-width="1"/>`; }
    for (let k = 0; k < 6; k++) o += `<path class="traste" d="M${200 - bw / 2} ${bot}H${200 + bw / 2}" stroke="#4d3a73" stroke-width="1.2" style="animation-delay:-${k * 0.5}s"/>`;
    const notas = [[0, 0], [2, 0.5], [1, 1.1], [4, 1.5], [3, 2.0], [2, 2.4], [0, 2.7]];
    notas.forEach(([l, d]) => {
      const xt = 200 - tw / 2 + tw * (l + 0.5) / lanes, xb = 200 - bw / 2 + bw * (l + 0.5) / lanes;
      o += `<ellipse rx="1.5" ry="1" fill="${cols[l]}" stroke="#fff" stroke-width=".6"><animate attributeName="cx" values="${xt};${xb}" dur="3s" begin="-${d}s" repeatCount="indefinite"/><animate attributeName="cy" values="${top};${bot - 6}" dur="3s" begin="-${d}s" repeatCount="indefinite"/><animate attributeName="rx" values="1.5;13" dur="3s" begin="-${d}s" repeatCount="indefinite"/><animate attributeName="ry" values="1;6" dur="3s" begin="-${d}s" repeatCount="indefinite"/></ellipse>`;
    });
    cols.forEach((c, l) => { const xb = 200 - bw / 2 + bw * (l + 0.5) / lanes; o += `<ellipse cx="${xb}" cy="${bot - 6}" rx="14" ry="6.5" fill="none" stroke="${c}" stroke-width="2.5"/>`; });
    return o;
  }

  /* ---------- MUNDO DE BLOQUES (Retos) ---------- */
  function bloques() {
    const B = 16; let o = '';
    // sol cuadrado y nubes de bloques
    o += `<rect x="262" y="30" width="30" height="30" fill="#fff6a8"/><rect x="266" y="34" width="22" height="22" fill="#ffe14d"/>`;
    [[40, 40, 5], [150, 26, 4], [330, 64, 6]].forEach(([x, y, n]) => { o += `<rect x="${x}" y="${y}" width="${n * 12}" height="10" fill="#fff" opacity=".95"/><rect x="${x + 12}" y="${y - 8}" width="${(n - 2) * 12}" height="8" fill="#fff" opacity=".95"/>`; });
    // montañas de piedra al fondo
    const piedra = [2, 3, 3, 4, 5, 5, 4, 3, 3, 3, 4, 5, 6, 6, 5, 4, 4, 3, 3, 4, 5, 4, 3, 3, 2, 2];
    piedra.forEach((n, c) => { for (let k = 0; k < n; k++) { const x = c * B, y = 172 - (k + 1) * B; o += `<rect x="${x}" y="${y}" width="${B}" height="${B}" fill="${k === n - 1 && n > 4 ? '#f4f6ff' : (r(c, k) > .5 ? '#a3a9b6' : '#959baa')}"/>`; if (r(c, k + 9) > .6) o += `<rect x="${x + 4}" y="${y + 6}" width="4" height="4" fill="#80869a"/>`; } });
    // terreno de hierba y tierra
    const alt = [1, 1, 2, 2, 2, 1, 1, 1, 2, 3, 3, 2, 1, 1, 1, 1, 2, 2, 3, 3, 2, 1, 1, 2, 2, 1];
    alt.forEach((n, c) => {
      for (let k = 0; k < n + 3; k++) {
        const x = c * B, y = 200 - (k + 1) * B + 3 * B, top = k === n + 2;
        o += `<rect x="${x}" y="${y}" width="${B}" height="${B}" fill="${top ? '#5fbf3f' : '#8a5a35'}"/>`;
        if (top) o += `<rect x="${x}" y="${y + 10}" width="${B}" height="6" fill="#8a5a35"/><rect x="${x + (r(c) * 10 | 0)}" y="${y + 10}" width="4" height="4" fill="#5fbf3f"/><rect x="${x + 3}" y="${y + 2}" width="4" height="3" fill="#78d25a"/>`;
        else if (r(c, k) > .45) o += `<rect x="${x + 3 + (r(c, k + 3) * 8 | 0)}" y="${y + 4 + (r(c, k + 5) * 7 | 0)}" width="4" height="4" fill="#6e4528"/>`;
      }
    });
    // árboles de bloques
    const arbol = (c, base) => {
      const x = c * B, n = alt[c]; let y = 200 + 2 * B - (n + 3) * B + B;
      let t = ''; for (let k = 1; k <= 2; k++) t += `<rect x="${x}" y="${y - k * B}" width="${B}" height="${B}" fill="#6b4a2b"/><rect x="${x + 3}" y="${y - k * B}" width="3" height="${B}" fill="#55391f"/>`;
      for (let dx = -1; dx <= 1; dx++) for (let dy = 0; dy < 2; dy++) t += `<rect x="${x + dx * B}" y="${y - (3 + dy) * B}" width="${B}" height="${B}" fill="${r(c + dx, dy) > .5 ? '#3f9b2f' : '#4aab37'}"/><rect x="${x + dx * B + 5}" y="${y - (3 + dy) * B + 5}" width="4" height="4" fill="#327f25"/>`;
      return t + `<rect x="${x}" y="${y - 5 * B}" width="${B}" height="${B}" fill="#4aab37"/>`;
    };
    o += arbol(7, 0) + arbol(17, 0) + arbol(2, 0) + arbol(23, 0);
    // flores pixeladas
    [[11, '#ff4d5e'], [14, '#ffd23f'], [20, '#ff4d5e']].forEach(([c, col]) => { const x = c * B + 6, y = 200 + 2 * B - (alt[c] + 3) * B + B; o += `<rect x="${x + 1}" y="${y - 7}" width="2" height="7" fill="#2f7d22"/><rect x="${x - 1}" y="${y - 11}" width="6" height="5" fill="${col}"/>`; });
    return o;
  }

  /* ---------- INSTITUTO MUSICAL (Pelis) ---------- */
  function instituto() {
    let o = `<path d="M0 132Q100 120 200 128T400 126V240H0Z" fill="#9fd48a"/>`;
    // edificio del instituto
    o += `<g transform="translate(206 58)"><rect x="0" y="22" width="150" height="104" fill="#c0463d"/>
      ${[0, 1, 2, 3].map(r => [0, 1, 2, 3, 4].map(c => `<rect x="${12 + c * 27}" y="${32 + r * 22}" width="18" height="14" rx="1.5" fill="#fff4d6"/><rect x="${12 + c * 27}" y="${32 + r * 22}" width="18" height="4" fill="#ffd98a"/>`).join('')).join('')}
      ${Array.from({ length: 14 }, (_, i) => `<path d="M0 ${30 + i * 7}H150" stroke="#a83a33" stroke-width=".7" opacity=".5"/>`).join('')}
      <path d="M-6 22L75 -2L156 22Z" fill="#8f2a2a"/><rect x="-6" y="20" width="162" height="5" fill="#fff"/>
      <circle cx="75" cy="10" r="8" fill="#fff"/><path d="M75 5v5l3 2" stroke="#3a0a1e" stroke-width="1.4" fill="none" stroke-linecap="round"/>
      <rect x="62" y="96" width="26" height="30" fill="#fff"/><rect x="65" y="99" width="20" height="27" fill="#7a2a24"/></g>`;
    // gradas rojas y blancas
    for (let k = 0; k < 4; k++) o += `<rect x="${92 - k * 6}" y="${132 + k * 9}" width="${110 + k * 12}" height="9" fill="${k % 2 ? '#fff' : '#d8403a'}"/><rect x="${92 - k * 6}" y="${132 + k * 9}" width="${110 + k * 12}" height="2" fill="#000" opacity=".1"/>`;
    // pista de baloncesto y canasta
    o += `<path d="M60 168H400V240H60Z" fill="#e7a35d"/><path d="M60 168H400" stroke="#fff" stroke-width="2"/>
      ${Array.from({ length: 12 }, (_, i) => `<path d="M${70 + i * 30} 168V240" stroke="#d18c4a" stroke-width="1"/>`).join('')}
      <path d="M230 168Q230 186 270 186T310 168" stroke="#fff" stroke-width="2" fill="none"/>
      <g transform="translate(118 112)"><rect x="-2" y="0" width="5" height="64" fill="#5b5f74"/><rect x="-18" y="-24" width="34" height="24" rx="2" fill="#fff" stroke="#5b5f74" stroke-width="2"/><rect x="-6" y="-14" width="12" height="9" fill="none" stroke="#e2325a" stroke-width="1.8"/>
      <ellipse cx="0" cy="2" rx="9" ry="2.5" fill="none" stroke="#ff7a1a" stroke-width="2"/><path d="M-8 3l3 10M8 3l-3 10M0 4v10" stroke="#fff" stroke-width=".9" opacity=".9"/></g>
      <g class="balon"><circle cx="160" cy="160" r="6.5" fill="#f08a2c"/><path d="M153.5 160h13M160 153.5v13M155 155q5 5 0 10M165 155q-5 5 0 10" stroke="#9b4a12" stroke-width=".8" fill="none"/></g>`;
    // banderines y notas
    let b = ''; for (let i = 0; i < 14; i++) b += `<path d="M${30 + i * 26} ${84 + Math.sin(i / 2) * 3}l8 14l8 -14z" fill="${i % 2 ? '#fff' : '#e2325a'}"/>`;
    o += `<path d="M30 84Q200 100 394 84" stroke="#fff" stroke-width="1" fill="none"/>${b}`;
    [[150, 104, '♪'], [184, 92, '♫'], [330, 46, '♪']].forEach(([x, y, n], i) => { o += `<text class="nota" x="${x}" y="${y}" font-size="16" fill="#e2325a" style="animation-delay:-${i * 1.2}s">${n}</text>`; });
    return o;
  }

  /* ---------- MUNDO DE PLATAFORMAS: TUBERÍAS, BLOQUES «?» Y CASTILLO (Ruleta) ---------- */
  function plataformas() {
    let o = '';
    // colinas redondas con contorno
    [[60, 150, 70, '#6fd06d'], [300, 150, 90, '#5cc25b'], [190, 158, 50, '#7fdb7a']].forEach(([x, y, w, c]) => {
      o += `<path d="M${x - w} 200V${y}A${w} ${w} 0 0 1 ${x + w} ${y}V200Z" fill="${c}" stroke="#1d5f2a" stroke-width="3"/><ellipse cx="${x - w * .3}" cy="${y - w * .35}" rx="3" ry="7" fill="#1d5f2a"/><ellipse cx="${x + w * .1}" cy="${y - w * .35}" rx="3" ry="7" fill="#1d5f2a"/>`;
    });
    // castillo de tejados rosas
    o += `<g transform="translate(318 78)"><rect x="0" y="30" width="60" height="70" fill="#f3efe6" stroke="#b9ad98" stroke-width="2"/>
      <rect x="-12" y="20" width="18" height="80" fill="#f3efe6" stroke="#b9ad98" stroke-width="2"/><rect x="54" y="20" width="18" height="80" fill="#f3efe6" stroke="#b9ad98" stroke-width="2"/>
      <path d="M-15 20L-3 -6L9 20Z" fill="#ff7a96"/><path d="M51 20L63 -6L75 20Z" fill="#ff7a96"/><path d="M-4 30L30 -2L64 30Z" fill="#ff7a96"/>
      <circle cx="30" cy="42" r="7" fill="#7fd0ff" stroke="#b9ad98" stroke-width="2"/><path d="M22 100V82a8 8 0 0 1 16 0V100Z" fill="#8a5a35"/>
      <path d="M30 -2V-16" stroke="#5b5f74" stroke-width="1.5"/><path d="M30 -16l10 4l-10 4z" fill="#e2325a"/></g>`;
    // tuberías verdes
    const tubo = (x, h) => `<g><rect x="${x - 13}" y="${200 - h}" width="26" height="${h}" fill="#2fbf4a" stroke="#155f24" stroke-width="2.5"/><rect x="${x - 17}" y="${200 - h - 12}" width="34" height="14" rx="2" fill="#38d156" stroke="#155f24" stroke-width="2.5"/><rect x="${x - 9}" y="${200 - h}" width="5" height="${h}" fill="#7ff08f" opacity=".6"/><rect x="${x - 13}" y="${200 - h - 10}" width="5" height="10" fill="#9ff7a8" opacity=".6"/></g>`;
    o += tubo(132, 34) + tubo(282, 52);
    // fila de bloques flotando
    const ladrillo = x => `<g><rect x="${x}" y="98" width="18" height="18" fill="#c9692e" stroke="#5a2a10" stroke-width="2"/><path d="M${x} 107h18M${x + 9} 98v9M${x + 5} 107v9M${x + 14} 107v9" stroke="#5a2a10" stroke-width="1.3"/></g>`;
    const preg = (x, i) => `<g class="salta" style="animation-delay:-${i * 0.4}s"><rect x="${x}" y="98" width="18" height="18" rx="2" fill="#ffc93c" stroke="#8a4a0a" stroke-width="2"/><circle cx="${x + 3}" cy="101" r="1" fill="#8a4a0a"/><circle cx="${x + 15}" cy="101" r="1" fill="#8a4a0a"/><circle cx="${x + 3}" cy="113" r="1" fill="#8a4a0a"/><circle cx="${x + 15}" cy="113" r="1" fill="#8a4a0a"/><text x="${x + 9}" y="112.5" text-anchor="middle" font-size="13" font-weight="900" fill="#8a4a0a">?</text></g>`;
    o += ladrillo(156) + preg(174, 0) + ladrillo(192) + preg(210, 1) + ladrillo(228);
    // monedas
    [[100, 126], [114, 126], [258, 122], [272, 122]].forEach(([x, y], i) => { o += `<g class="moneda" style="animation-delay:-${i * 0.3}s;transform-origin:${x}px ${y}px"><ellipse cx="${x}" cy="${y}" rx="5" ry="7" fill="#ffd23f" stroke="#b07a00" stroke-width="1.5"/><rect x="${x - 1}" y="${y - 4}" width="2" height="8" fill="#b07a00"/></g>`; });
    // huevo verde con manchas y arbustos
    o += `<g transform="translate(168 186)"><ellipse cx="0" cy="-10" rx="9" ry="11" fill="#fff" stroke="#3a3a3a" stroke-width="1.5"/><circle cx="-3" cy="-14" r="2.6" fill="#3fbf4a"/><circle cx="4" cy="-8" r="2.4" fill="#3fbf4a"/><circle cx="-4" cy="-5" r="1.8" fill="#3fbf4a"/><circle cx="3" cy="-17" r="1.6" fill="#3fbf4a"/></g>`;
    [[96, 192], [238, 194], [360, 192]].forEach(([x, y]) => { o += `<path d="M${x - 22} ${y}a9 9 0 0 1 12 -10a11 11 0 0 1 20 0a9 9 0 0 1 12 10Z" fill="#3fbf4a" stroke="#155f24" stroke-width="2.5"/>`; });
    return o;
  }

  /* ---------- ENCUESTAS DE HISTORIAS (Juego) ---------- */
  function encuestas() {
    const [n1, n2] = A.S.names;
    let o = '';
    // círculos de historias
    [[140, 66], [170, 64], [200, 63], [230, 64], [260, 66]].forEach(([x, y], i) => {
      o += `<circle cx="${x}" cy="${y}" r="11.5" fill="none" stroke="url(#ig)" stroke-width="3"/><circle cx="${x}" cy="${y}" r="8.6" fill="${['#ffd9e2', '#fff1a8', '#d6efff', '#e9dcff', '#ffe0d2'][i]}"/><text x="${x}" y="${y + 3.6}" text-anchor="middle" font-size="10">${['💕', '🍣', '⛷️', '🎸', '🍳'][i]}</text>`;
    });
    // encuesta grande
    const poll = (x, y, w, q, a, b, pa, rot) => `<g transform="translate(${x} ${y}) rotate(${rot})"><rect x="0" y="0" width="${w}" height="${w * .62}" rx="10" fill="#fff"/><rect x="0" y="0" width="${w}" height="${w * .62}" rx="10" fill="none" stroke="#000" stroke-opacity=".06"/>
      <text x="${w / 2}" y="${w * .13}" text-anchor="middle" font-size="${w * .07}" font-weight="800" fill="#3a0a1e">${q}</text>
      <rect x="${w * .06}" y="${w * .19}" width="${w * .88}" height="${w * .15}" rx="${w * .075}" fill="#f1edf5"/><rect class="barra" x="${w * .06}" y="${w * .19}" width="${w * .88 * pa / 100}" height="${w * .15}" rx="${w * .075}" fill="url(#ig2)"/>
      <text x="${w * .1}" y="${w * .295}" font-size="${w * .06}" font-weight="800" fill="#fff">${a}</text><text x="${w * .9}" y="${w * .295}" text-anchor="end" font-size="${w * .06}" font-weight="800" fill="#3a0a1e">${pa}%</text>
      <rect x="${w * .06}" y="${w * .39}" width="${w * .88}" height="${w * .15}" rx="${w * .075}" fill="#f1edf5"/><rect x="${w * .06}" y="${w * .39}" width="${w * .88 * (100 - pa) / 100}" height="${w * .15}" rx="${w * .075}" fill="#d9cfe6"/>
      <text x="${w * .1}" y="${w * .495}" font-size="${w * .06}" font-weight="800" fill="#3a0a1e">${b}</text><text x="${w * .9}" y="${w * .495}" text-anchor="end" font-size="${w * .06}" font-weight="800" fill="#3a0a1e">${100 - pa}%</text></g>`;
    o += poll(148, 88, 104, '¿Quién quiere más?', n2, n1, 90, -3);
    o += poll(40, 118, 74, '¿Peli o serie?', 'Peli', 'Serie', 90, -8);
    o += poll(288, 112, 78, '¿Sushi hoy?', 'Sí', 'No', 90, 7);
    // deslizador de emoji
    o += `<g transform="translate(150 166)"><rect width="100" height="22" rx="11" fill="#fff"/><rect x="10" y="9.5" width="80" height="3" rx="1.5" fill="url(#ig2)"/><circle cx="82" cy="11" r="6" fill="#fff" stroke="#e9dcff"/><text x="82" y="15" text-anchor="middle" font-size="10">😍</text></g>`;
    // corazones subiendo
    for (let i = 0; i < 10; i++) o += `<text class="sube" x="${(60 + r(i, 11) * 280).toFixed(0)}" y="200" font-size="${(9 + r(i, 12) * 8).toFixed(0)}" fill="${['#ff4d7a', '#ff7a96', '#ffc93c'][i % 3]}" style="animation-delay:-${(r(i, 13) * 6).toFixed(1)}s;animation-duration:${(5 + r(i, 14) * 3).toFixed(1)}s">♥</text>`;
    return `<defs><linearGradient id="ig" x1="0" y1="1" x2="1" y2="0"><stop offset="0" stop-color="#ffc93c"/><stop offset=".5" stop-color="#ff4d7a"/><stop offset="1" stop-color="#9b5cff"/></linearGradient>
      <linearGradient id="ig2" x1="0" x2="1"><stop offset="0" stop-color="#ff7a96"/><stop offset="1" stop-color="#9b5cff"/></linearGradient></defs>` + o;
  }

  /* ---------- COCINA ACOGEDORA, COMO EN TOMODACHI LIFE (Vales) ---------- */
  function cocina() {
    const madera = '#e2823f', madera2 = '#c96a2c', encimera = '#9a9ca2';
    let o = `<rect x="-20" y="-20" width="440" height="280" fill="#f6ece0"/>
      <rect x="-20" y="-20" width="440" height="280" fill="url(#cz)" opacity=".5"/>
      <defs><pattern id="cz" width="10" height="10" patternUnits="userSpaceOnUse"><circle cx="5" cy="5" r=".6" fill="#e9dccb"/></pattern></defs>`;
    // armarios altos y estante con platos y vasos
    o += `<rect x="190" y="18" width="80" height="40" rx="3" fill="${madera}"/><path d="M230 20V56" stroke="${madera2}" stroke-width="2"/><rect x="221" y="32" width="2.5" height="12" rx="1" fill="#3a2a20"/><rect x="236" y="32" width="2.5" height="12" rx="1" fill="#3a2a20"/>
      <rect x="120" y="40" width="68" height="34" fill="${madera}"/><rect x="124" y="44" width="60" height="26" fill="#f0d8bf"/>
      ${[0, 1, 2, 3].map(i => `<rect x="${152 + i * 2}" y="${66 - i * 4}" width="26" height="3.5" rx="1.5" fill="${['#8a4a2a', '#a35a33', '#8a4a2a', '#a35a33'][i]}"/>`).join('')}
      <rect x="128" y="54" width="7" height="12" rx="1" fill="#7fb5e6" opacity=".85"/><rect x="138" y="56" width="7" height="10" rx="1" fill="#6fa0d8" opacity=".85"/>`;
    // estantes flotantes
    const estante = (x, y, w) => `<rect x="${x}" y="${y}" width="${w}" height="5" rx="1.5" fill="${madera}"/><path d="M${x + 8} ${y + 5}v8h6M${x + w - 8} ${y + 5}v8h-6" stroke="#3a2a20" stroke-width="2" fill="none"/>`;
    o += `<g transform="translate(0 14)">` + estante(14, 96, 116) + `<rect x="26" y="80" width="30" height="16" rx="2" fill="#a35a33"/><rect x="26" y="80" width="30" height="4" fill="#8a4a2a"/>
      <path d="M78 96V78Q78 70 86 70H92Q100 70 100 78V96Z" fill="#f4f0e6" stroke="#d9d2c2"/><path d="M100 76q8 2 0 12" stroke="#d9d2c2" stroke-width="2.5" fill="none"/><path d="M78 74l-5 -3" stroke="#d9d2c2" stroke-width="2.5"/>
      <rect x="108" y="84" width="14" height="12" rx="2" fill="#e8e1d3"/><rect x="108" y="82" width="14" height="4" rx="1" fill="#8a4a2a"/></g>`;
    o += estante(290, 82, 100) + [0, 1, 2].map(i => `<rect x="${300 + i * 22}" y="${60 - (i % 2) * 4}" width="16" height="${22 + (i % 2) * 4}" rx="3" fill="${['#7d8794', '#9a8b7a', '#e8e1d3'][i]}"/><rect x="${300 + i * 22}" y="${58 - (i % 2) * 4}" width="16" height="5" rx="2" fill="#5b4a3a"/>`).join('');
    // sartenes colgadas
    o += `<path d="M330 100H392" stroke="#3a2a20" stroke-width="2.5"/>${[[344, 26], [372, 32]].map(([x, l]) => `<path d="M${x} 100v${l}" stroke="#3a2a20" stroke-width="2.5"/><ellipse cx="${x}" cy="${100 + l + 12}" rx="11" ry="13" fill="#2f2f33"/><ellipse cx="${x}" cy="${100 + l + 12}" rx="7" ry="9" fill="#46464c"/>`).join('')}`;
    // nevera
    o += `<rect x="158" y="86" width="48" height="100" rx="5" fill="#f3ead2"/><path d="M158 120H206" stroke="#ddd2b6" stroke-width="2"/><rect x="164" y="96" width="3" height="16" rx="1.5" fill="#8d8f93"/><rect x="164" y="126" width="3" height="26" rx="1.5" fill="#8d8f93"/>`;
    // muebles bajos con cajones
    o += `<rect x="-20" y="150" width="178" height="50" fill="${madera}"/><rect x="206" y="150" width="214" height="50" fill="${madera}"/>
      ${[0, 1, 2, 3, 4, 5].map(i => `<rect x="${-14 + i * 28}" y="158" width="24" height="16" rx="2" fill="none" stroke="${madera2}" stroke-width="1.5"/><rect x="${-6 + i * 28}" y="165" width="8" height="2.5" rx="1" fill="#3a2a20"/>`).join('')}
      ${[0, 1, 2, 3, 4, 5, 6].map(i => `<rect x="${212 + i * 28}" y="158" width="24" height="16" rx="2" fill="none" stroke="${madera2}" stroke-width="1.5"/><rect x="${220 + i * 28}" y="165" width="8" height="2.5" rx="1" fill="#3a2a20"/>`).join('')}
      <rect x="-20" y="146" width="178" height="6" fill="${encimera}"/><rect x="206" y="146" width="214" height="6" fill="${encimera}"/>`;
    // cosas encima: planta, frutero, molinillo, botes
    o += `<g transform="translate(24 146)"><path d="M-9 0L-7 -14H7L9 0Z" fill="#5d8fb0"/>${[[-10, -26, -30], [8, -28, 30], [0, -34, 0], [-14, -18, -50], [14, -20, 50]].map(([x, y, a]) => `<ellipse cx="${x}" cy="${y}" rx="5" ry="10" transform="rotate(${a} ${x} ${y})" fill="#3f9b4a"/>`).join('')}</g>
      <g transform="translate(70 146)"><path d="M-18 -10Q0 4 18 -10Z" fill="#c9962f"/><circle cx="-8" cy="-14" r="6" fill="#e2323a"/><circle cx="3" cy="-15" r="6.5" fill="#f08a2c"/><circle cx="-2" cy="-20" r="5.5" fill="#e2323a"/><path d="M8 -12Q16 -24 12 -30Q20 -22 14 -10Z" fill="#ffd23f"/></g>
      <g transform="translate(124 146)"><rect x="-8" y="-8" width="16" height="8" fill="#5b5f74"/><rect x="-5" y="-20" width="10" height="12" rx="3" fill="#7d8794"/><path d="M-6 -20L0 -30L6 -20Z" fill="#a7aeb9"/><circle cy="-30" r="2" fill="#3a2a20"/></g>
      <g transform="translate(228 146)"><rect x="-6" y="-14" width="12" height="14" rx="2" fill="#d9e2e5"/><path d="M-2 -14l-4 -14M2 -14l3 -16" stroke="#8a4a2a" stroke-width="2.5" stroke-linecap="round"/><ellipse cx="-6" cy="-28" rx="2.5" ry="3.5" fill="#8a4a2a"/></g>`;
    // fogón con sartén roja y verduras saltando
    o += `<rect x="262" y="140" width="72" height="8" rx="2" fill="#3a3a3f"/><path d="M276 140q4 -6 8 0q4 -6 8 0" stroke="#3d8bff" stroke-width="2" fill="none"/><circle cx="314" cy="141" r="5" fill="none" stroke="#5b5f63" stroke-width="2"/>
      <g class="sarten"><ellipse cx="284" cy="132" rx="20" ry="6" fill="#c9302c"/><ellipse cx="284" cy="130" rx="16" ry="4" fill="#2f2f33"/><path d="M302 131l20 -4" stroke="#c9302c" stroke-width="4" stroke-linecap="round"/></g>
      ${[['#3fbf4a', 0], ['#ffd23f', .25], ['#f08a2c', .5], ['#e2323a', .75], ['#3fbf4a', .4]].map(([c, d], i) => `<circle class="verdura" cx="${276 + i * 4}" cy="126" r="3" fill="${c}" style="animation-delay:-${d}s"/>`).join('')}`;
    // lámpara cálida
    o += `<path d="M200 -20V40" stroke="#3a2a20" stroke-width="1.5"/><path d="M190 40h20l-4 -8h-12z" fill="#e2823f"/><circle class="luz" cx="200" cy="44" r="16" fill="#ffd98a" opacity=".35"/>`;
    return o;
  }

  const ESC = {
    nosotros: { f: lego, suelo: 'lego' },
    fotos: { f: granja },
    viajes: { f: nieve, suelo: 'nieve' },
    restaurantes: { f: playa, suelo: 'arena', sinSol: true },
    musica: { f: escenario, suelo: 'escenario' },
    retos: { f: bloques, suelo: 'bloques', sinSol: true },
    pelis: { f: instituto, suelo: 'pista' },
    ruleta: { f: plataformas, suelo: 'ladrillos' },
    juego: { f: encuestas },
    vales: { f: cocina, suelo: 'parquet', sinSol: true, dentro: true },
  };
  window.SIN_SOL = Object.keys(ESC).filter(k => ESC[k].sinSol);
  window.DENTRO = Object.keys(ESC).filter(k => ESC[k].dentro);
  // la primera parada ya se pintó antes de cargar este archivo: aplicar sol y nubes ahora
  const ahora = A.ST[A.cur()] && A.ST[A.cur()][0];
  if (window.SIN_SOL.includes(ahora)) { const sun = document.getElementById('sunE'); sun.style.top = '90%'; sun.style.opacity = 0; }
  if (window.DENTRO.includes(ahora)) document.getElementById('Lc').style.opacity = 0;

  function suelo(t) {
    if (t === 'nieve') return `<svg viewBox="0 0 100 100" preserveAspectRatio="none"><path d="M0 85Q25 80 50 84T100 84V100H0Z" fill="#fff"/><path d="M0 91Q30 87 60 90T100 89V100H0Z" fill="#e4ebfb"/></svg>`;
    if (t === 'arena') return `<svg viewBox="0 0 100 100" preserveAspectRatio="none"><path d="M0 85Q25 81 50 85T100 85V100H0Z" fill="#f6dfa0"/><path d="M0 91Q30 88 60 91T100 90V100H0Z" fill="#ecd08a"/></svg>`;
    if (t === 'escenario') return `<svg viewBox="0 0 100 100" preserveAspectRatio="none"><path d="M0 85H100V100H0Z" fill="#3a2350"/><path d="M0 85H100" stroke="#ff7ad1" stroke-width=".6"/><path d="M0 87.5H100" stroke="#ffd23f" stroke-width=".25" stroke-dasharray="1 2"/></svg>`;
    if (t === 'pista') return `<svg viewBox="0 0 100 100" preserveAspectRatio="none"><path d="M0 85H100V100H0Z" fill="#e7a35d"/><path d="M0 85H100" stroke="#fff" stroke-width=".5"/>${Array.from({ length: 20 }, (_, i) => `<path d="M${i * 5} 85V100" stroke="#d18c4a" stroke-width=".25"/>`).join('')}</svg>`;
    if (t === 'parquet') return `<svg viewBox="0 0 100 100" preserveAspectRatio="none"><path d="M0 85H100V100H0Z" fill="#d9844a"/>${Array.from({ length: 6 }, (_, i) => `<path d="M0 ${87 + i * 2.5}H100" stroke="#c06d35" stroke-width=".25"/>`).join('')}${Array.from({ length: 30 }, (_, i) => `<path d="M${(i * 7.3) % 100} ${87 + (i % 6) * 2.5}v2.5" stroke="#c06d35" stroke-width=".25"/>`).join('')}</svg>`;
    if (t === 'ladrillos') return `<div class="ladrillos"></div>`;
    if (t === 'lego') return `<div class="baseplate"></div>`;
    if (t === 'bloques') return `<div class="mcsuelo"></div>`;
    return '';
  }

  const ln = document.getElementById('Ln'), lt = document.getElementById('Lt');
  if (!lt) return;
  lt.style.width = (A.ST.length * 100) + 'vw';
  A.ST.forEach((s, i) => {
    const e = ESC[s[0]]; if (!e) return;
    lt.insertAdjacentHTML('beforeend', `<div class="esc esc-${s[0]}" style="left:${i * 100}vw"><svg viewBox="0 0 400 240" preserveAspectRatio="xMidYMax slice" aria-hidden="true">${e.f()}</svg></div>`);
    if (e.suelo) ln.firstElementChild.insertAdjacentHTML('afterend', `<div class="suelo" style="left:${i * 100}vw">${suelo(e.suelo)}</div>`);
  });
})();
