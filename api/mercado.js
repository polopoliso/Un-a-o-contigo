// Solo para la rama de pruebas: velas mensuales reales de Kraken y cambios del BCE (Frankfurter)
const r5 = x => +Number(x).toPrecision(6);
export async function GET() {
  const out = {}, err = [], meter = (id, t, o, h, l, c) => { const m = new Date(t).toISOString().slice(0, 7), M = (out[id] ||= {}); if (!M[m]) M[m] = [o, h, l, c]; else { M[m][1] = Math.max(M[m][1], h); M[m][2] = Math.min(M[m][2], l); M[m][3] = c; } };
  for (const [id, par] of [['btc', 'XBTEUR'], ['eth', 'ETHEUR'], ['sol', 'SOLEUR'], ['doge', 'XDGEUR'], ['oro', 'PAXGEUR']]) try { let n = 0; for (const [int, desde] of [[10080, 1672531200]]) { const j = await (await fetch(`https://api.kraken.com/0/public/OHLC?pair=${par}&interval=${int}&since=${desde}`)).json(); if (j.error?.length) throw new Error(j.error.join()); const k = Object.keys(j.result).find(x => x !== 'last'); for (const v of j.result[k]) { meter(id, v[0] * 1000 + 3 * 864e5, +v[1], +v[2], +v[3], +v[4]); n++; } } if (!n) err.push(id + ' vacío'); } catch (e) { err.push(id + ' ' + e.message); }
  try { const j = await (await fetch('https://api.frankfurter.dev/v1/2023-01-01..2026-12-29?base=EUR&symbols=USD,GBP,JPY,CHF')).json(); for (const [d, x] of Object.entries(j.rates)) for (const k in x) meter('eur' + k.toLowerCase(), d, x[k], x[k], x[k], x[k]); } catch (e) { err.push('fx ' + e.message); }
  for (const id in out) out[id] = Object.entries(out[id]).sort().map(([m, v]) => [m, ...v.map(r5)]);
  return Response.json({ err, out });
}
