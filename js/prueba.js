import { escena, capas } from './digital.js';
const L = [[41.235, 1.812, 14], [41.235, 1.812, 15.6], [41.3917, 2.1649, 16], [42.1815, 2.489, 15.5], [41.4, 1.9, 9.5], [40.7, -74.0, 15]];
for (const [a, b, z] of L) { const c = document.createElement('canvas'), p = document.createElement('div'); p.append(c); document.body.append(p); const t = performance.now(); escena(c, a, b, z).then(() => { p.append(z + ': ' + Math.round(performance.now() - t) + ' ms'); }).catch(e => p.append('ERROR ' + e.stack)); }
