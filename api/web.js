const fs = require('fs'), path = require('path'), c = require('crypto'), z = require('zlib');
let B;
function web() {
  if (B) return B;
  const d = fs.readFileSync(path.join(__dirname, '_b', 'web.enc')), k = Buffer.from(process.env.PANACHE_CLAU, 'hex');
  const x = c.createDecipheriv('aes-256-gcm', k, d.subarray(0, 12)); x.setAuthTag(d.subarray(12, 28));
  return B = JSON.parse(z.gunzipSync(Buffer.concat([x.update(d.subarray(28)), x.final()])));
}
const T = { html: 'text/html; charset=utf-8', js: 'text/javascript; charset=utf-8', json: 'application/manifest+json', png: 'image/png', jpg: 'image/jpeg', webp: 'image/webp' };
const LLIURE = /^(manifest\.json|icona-\d+\.png|portada\.png|logo\.png)$/;
const net = s => String(s || '').toLowerCase().trim().replace(/[\s-]+/g, '-');
const segell = () => c.createHmac('sha256', process.env.PANACHE_CLAU).update('v1:' + net(process.env.PANACHE_CODI)).digest('hex');
const igual = (a, b) => { const h = s => c.createHash('sha256').update(s).digest(); return c.timingSafeEqual(h(a), h(b)); };
const porta = (host, mal) => `<!DOCTYPE html><html lang="ca"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Panaché</title><meta name="robots" content="noindex,nofollow"><meta name="theme-color" content="#250c10"><meta property="og:title" content="Panaché"><meta property="og:description" content="Sitges, carnaval 2027"><meta property="og:image" content="https://${host}/portada.png"><link rel="manifest" href="/manifest.json"><link rel="apple-touch-icon" href="/icona-180.png"><link rel="icon" href="/icona-192.png"><meta name="apple-mobile-web-app-capable" content="yes"><meta name="apple-mobile-web-app-title" content="Panaché"><style>*{box-sizing:border-box}body{margin:0;min-height:100vh;min-height:100dvh;display:grid;place-items:center;padding:20px;background:linear-gradient(#250c10,#5a1621);color:#fff6ec;font:500 17px/1.5 system-ui,sans-serif;text-align:center}form{width:min(360px,100%)}img{width:100%;height:auto}label{display:block;margin:6px 0 10px}input,button{width:100%;font:inherit;font-size:18px;border:0;border-radius:99px;min-height:52px;padding:0 20px;text-align:center}input{background:#fff6ec;color:#250c10}button{background:#e85b0e;color:#250c10;font-weight:800;margin-top:10px;cursor:pointer}:focus-visible{outline:3px solid #ffc24a;outline-offset:2px}p{color:#ffc9a4}</style></head><body><form method="post" action="/"><img src="/logo.png" width="1000" height="450" alt="Panaché"><label for="codi">Digues la paraula secreta i passa</label><input id="codi" name="codi" autocomplete="off" autocapitalize="none" autocorrect="off" spellcheck="false" required>${mal ? '<p role="alert">Aquesta no és. Pregunta-ho a les caps!</p>' : ''}<button>Entra</button></form></body></html>`;
module.exports = async (req, res) => {
  const p = String((req.query && req.query.p) || '').replace(/^\/+/, '') || 'index.html', host = req.headers.host;
  res.setHeader('X-Robots-Tag', 'noindex, nofollow');
  const env = (t, b, s = 200) => { res.statusCode = s; res.setHeader('Content-Type', t); res.end(b); };
  if (req.method === 'POST') {
    if (igual(net(req.body && req.body.codi), net(process.env.PANACHE_CODI))) {
      res.setHeader('Set-Cookie', `panache=${segell()}; Path=/; Max-Age=31536000; HttpOnly; Secure; SameSite=Lax`);
      res.statusCode = 303; res.setHeader('Location', '/'); return res.end();
    }
    await new Promise(r => setTimeout(r, 900));
    res.setHeader('Cache-Control', 'no-store'); return env(T.html, porta(host, true), 401);
  }
  const m = /(?:^|;\s*)panache=([0-9a-f]+)/.exec(req.headers.cookie || ''), dins = !!m && igual(m[1], segell()), lliure = LLIURE.test(p);
  if (!dins && !lliure) { res.setHeader('Cache-Control', 'no-store'); return env(T.html, porta(host), p === 'index.html' ? 200 : 401); }
  const f = web(); if (!Object.hasOwn(f, p)) return env('text/plain; charset=utf-8', 'No hi és', 404);
  res.setHeader('Cache-Control', lliure ? 'public, max-age=86400' : /\.(webp|jpg)$/.test(p) ? 'private, max-age=604800' : 'private, no-cache');
  env(T[p.split('.').pop()] || 'application/octet-stream', Buffer.from(f[p], 'base64'));
};
