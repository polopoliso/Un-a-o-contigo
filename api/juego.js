import { createHash, randomBytes } from 'node:crypto';
import { get, put, BlobPreconditionFailedError } from '@vercel/blob';
import H from '../src/hoyos.js';
import { pegaTrampa, TRAMPAS, MAXG } from '../src/fisica.js'; import { diaDe, hoyosDe, ofrecidas, ganadorDe, puntosDia } from '../src/reglas.js';
const sha = s => createHash('sha256').update(s).digest('hex').slice(0, 32), nuevo = n => { const A = 'abcdefghjkmnpqrstuvwxyz23456789'; return [...randomBytes(n)].map(b => A[b % A.length]).join(''); };
const json = (o, status = 200) => new Response(JSON.stringify(o), { status, headers: { 'content-type': 'application/json', 'cache-control': 'no-store' } });
class Fallo extends Error { constructor(m, c = 400) { super(m); this.c = c; } } const no = (m, c) => { throw new Fallo(m, c); };
const MEM = globalThis.__mem ||= new Map(), LOCAL = process.env.PUTTADA_LOCAL === '1', ruta = l => `ligas/${l}.json`;
async function lee(l) { if (LOCAL) { const x = MEM.get(l); return x ? { L: JSON.parse(x.s), e: x.e } : null; } const r = await get(ruta(l), { access: 'private', useCache: false }); if (!r?.stream) return null; return { L: JSON.parse(await new Response(r.stream).text()), e: r.blob.etag.replace(/^W\//, '') }; } // comprimido llega como W/"…" y put lo rechaza
async function guarda(l, L, e) { const s = JSON.stringify(L); if (s.length > 9e5) no('El grupo está lleno', 507); if (LOCAL) { const x = MEM.get(l); if (x && x.e !== e) return false; MEM.set(l, { s, e: String(Math.random()) }); return true; } try { await put(ruta(l), s, { access: 'private', contentType: 'application/json', allowOverwrite: !!e, ...(e && { ifMatch: e }), cacheControlMaxAge: 60 }); return true; } catch (x) { if (x instanceof BlobPreconditionFailedError) return false; throw x; } }
async function cambia(l, f) { for (let i = 0; i < 7; i++) { const x = await lee(l); if (!x) no('Este grupo no existe. Pide otra vez el enlace', 404); const r = await f(x.L); limpia(x.L); if (await guarda(l, x.L, x.e)) return { L: x.L, r }; await new Promise(r => setTimeout(r, 60 + Math.random() * 250 * (i + 1))); } console.error('sin guardar tras 7 intentos', l.slice(0, 3)); no('Hay mucha gente a la vez. Prueba otra vez', 503); }
function limpia(L) { const hoy = diaDe(); for (const d of Object.keys(L.d)) if (+d < hoy - 2) { const P = puntosDia(L.d[d]); if (Object.keys(P).length) L.h[d] = Object.fromEntries(Object.entries(P).map(([k, v]) => [k, v.pts])); delete L.d[d]; } for (const d of Object.keys(L.h)) if (+d < hoy - 63) delete L.h[d]; }
const V = new Map(); const freno = (k, n, s) => { if (LOCAL) return; const t = Date.now(), a = (V.get(k) || []).filter(x => t - x < s * 1000); if (a.length >= n) no('Demasiados intentos seguidos. Espera un poco', 429); a.push(t); V.set(k, a); if (V.size > 5000) V.clear(); };
const txt = (s, n) => String(s ?? '').replace(/[\u0000-\u001f<>]/g, ' ').replace(/\s+/g, ' ').trim().slice(0, n), ent = (v, a, b) => Number.isInteger(v) && v >= a && v <= b, llave = s => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
const CAM = /^[A-Za-z0-9_-]{0,700}$/, camino = (p, n) => Array.isArray(p) && p.length <= n ? p.map(s => CAM.test(s) ? s : no('Datos rotos')) : no('Datos rotos');
const cara = (L, yo) => { const hoy = diaDe(), d = {}; for (const k in L.d) { if (+k <= hoy) d[k] = L.d[k]; } const m = L.d[hoy + 1]?.t || []; return { ok: true, hoy, nombre: L.n, jug: Object.fromEntries(Object.entries(L.j).map(([k, v]) => [k, { n: v.n, c: v.c, g: v.g }])), d, h: L.h, manana: m.map(t => ({ h: t.h, x: t.x, y: t.y, mia: t.o === yo, ...(t.o === yo && { t: t.t, a: t.a, msg: t.msg }) })), yo }; };
const quien = (L, tok) => { const s = sha(String(tok || '')); return Object.keys(L.j).find(k => L.j[k].tok.includes(s)) || null; };
const yoDe = (L, b) => quien(L, b.tok) || no('Vuelve a entrar con tu nombre y tu PIN', 401);
const LIGA = l => /^[a-z0-9]{8}$/.test(l || '') ? l : no('El enlace no está completo', 404);
const pon = (h, otras, b, ids) => { const p = { t: String(b.t), x: +(+b.x).toFixed(2), y: +(+b.y).toFixed(2), a: +(+b.a || 0).toFixed(3) }; if (!ids.includes(p.t)) no('Esa trampa no te toca'); const e = pegaTrampa(h, otras, p); if (e) no(e); return p; };

export async function GET(req) { try { const u = new URL(req.url), l = LIGA(u.searchParams.get('l')), x = await lee(l); if (!x) no('Este grupo no existe. Pide otra vez el enlace', 404); return json(cara(x.L, quien(x.L, req.headers.get('x-tok')))); } catch (e) { return mal(e); } }
const mal = e => e instanceof Fallo ? json({ ok: false, e: e.message }, e.c) : (console.error(e?.name, e?.message), json({ ok: false, e: 'No se ha podido guardar. Prueba otra vez' }, 503));
export async function POST(req) {
  try {
    const crudo = await req.text(); if (crudo.length > 40000) no('Datos rotos'); let b; try { b = JSON.parse(crudo); } catch { no('Datos rotos'); } const ip = (req.headers.get('x-forwarded-for') || '').split(',')[0], hoy = diaDe();
    if (b.op === 'crear') { freno('c' + ip, 6, 3600); const n = txt(b.nombre, 24); if (n.length < 2) no('Ponle un nombre al grupo'); const l = nuevo(8); if (!await guarda(l, { v: 1, n, d0: hoy, j: {}, d: {}, h: {} }, null)) no('Prueba otra vez', 409); await cambia(l, L => { L.ok = 1; }); return json({ ok: true, l }); } // relee y reescribe: el enlace solo se entrega si el grupo funciona
    const l = LIGA(b.l);
    if (b.op === 'entrar') {
      freno('e' + ip + l, 15, 600); const n = txt(b.nombre, 12), pin = String(b.pin || ''); if (n.length < 2) no('Pon tu nombre, con 2 letras o más'); if (!/^\d{4}$/.test(pin)) no('El PIN son 4 números'); const tok = nuevo(24);
      const { L, r } = await cambia(l, L => { let id = Object.keys(L.j).find(k => llave(L.j[k].n) === llave(n)); if (id) { if (L.j[id].pin !== sha(l + id + pin)) no(`Ya hay alguien que se llama ${n}. Si eres tú, pon tu PIN de siempre`, 403); L.j[id].tok = [...L.j[id].tok, sha(tok)].slice(-4); } else { if (Object.keys(L.j).length >= 16) no('El grupo ya tiene 16 personas'); id = nuevo(4); while (L.j[id]) id = nuevo(4); L.j[id] = { n, c: ent(b.c, 0, 11) ? b.c : 0, g: ent(b.g, 0, 9) ? b.g : 0, pin: sha(l + id + pin), tok: [sha(tok)] }; } return id; }); return json({ ...cara(L, r), tok });
    }
    freno('o' + ip + l, 60, 300);
    const { L, r } = await cambia(l, L => {
      const yo = yoDe(L, b), D = d => L.d[d] ||= { r: {}, t: [] }, dia = b.dia;
      if (b.op === 'perfil') { if (ent(b.c, 0, 11)) L.j[yo].c = b.c; if (ent(b.g, 0, 9)) L.j[yo].g = b.g; return yo; }
      if (!(dia === hoy || (dia === hoy - 1 && diaDe(Date.now() - 72e5) === dia))) no('Ese día ya se ha cerrado. Actualiza la página', 409);
      if (b.op === 'ronda') { const x = D(dia); if (x.r[yo]) no('Hoy ya has jugado', 409); if (!Array.isArray(b.g) || b.g.length !== 3 || !b.g.every(g => ent(g, 1, MAXG))) no('Datos rotos'); const ids = new Set(x.t.map(t => t.id)); x.r[yo] = { g: b.g, p: (Array.isArray(b.p) && b.p.length === 3 ? b.p : no('Datos rotos')).map(p => camino(p, MAXG)), hit: [...new Set(b.hit || [])].filter(i => ids.has(i)), ts: Date.now() }; }
      else if (b.op === 'trampa') { if (!L.d[dia]?.r[yo]) no('Primero juega los hoyos de hoy'); const x = D(dia + 1); if (x.t.some(t => t.o === yo)) no('Ya has puesto tu trampa', 409); if (!ent(b.h, 0, 2)) no('Datos rotos'); const p = pon(H[hoyosDe(H, dia + 1)[b.h]], x.t.filter(t => t.h === b.h), b, ofrecidas(dia, yo)); x.t.push({ id: nuevo(4), o: yo, h: b.h, ...p, msg: txt(b.msg, 50) }); }
      else if (b.op === 'jefe') { if (ganadorDe(L.d[dia - 1]) !== yo) no('Hoy el jefe es otra persona', 403); const x = D(dia); if (x.jefe) no('Tu hoyo ya está puesto', 409); if (!ent(b.g, 1, MAXG - 1)) no('Tienes que meterla para poder publicarlo'); if (!Array.isArray(b.t) || b.t.length !== 2) no('Coloca las dos trampas'); const t = []; for (const q of b.t) t.push({ id: 'j' + t.length, o: yo, ...pon(H[hoyosDe(H, dia)[3]], t, q, Object.keys(TRAMPAS)) }); x.jefe = { o: yo, t, g: b.g, p: camino(b.p, MAXG), msg: txt(b.msg, 50), r: {} }; }
      else if (b.op === 'reto') { const j = L.d[dia]?.jefe; if (!j) no('Hoy no hay hoyo del jefe'); if (j.o === yo) no('Es tu propio hoyo'); if (j.r[yo]) no('Ya lo has intentado', 409); if (!ent(b.g, 1, MAXG)) no('Datos rotos'); j.r[yo] = { g: b.g, p: camino(b.p, MAXG), ts: Date.now() }; }
      else no('No sé hacer eso'); return yo;
    });
    return json(cara(L, r));
  } catch (e) { return mal(e); }
}
