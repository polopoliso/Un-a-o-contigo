// Cuentas, guardado y amigos. Una sola puerta: POST { op, … }
import { scrypt as sc, randomBytes, createHmac, timingSafeEqual, createHash } from 'node:crypto';
import { promisify } from 'node:util';
import { todos, guarda, cuenta, estado } from './_almacen.js';

const scrypt = promisify(sc), json = (o, s = 200) => new Response(JSON.stringify(o), { status: s, headers: { 'content-type': 'application/json', 'cache-control': 'no-store' } });
const fallo = (t, s = 400) => json({ error: t }, s);
const llave = s => String(s).normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/\s+/g, ' ').trim();
const NOMBRE = /^[\p{L}\p{N}][\p{L}\p{N} _.-]{1,14}[\p{L}\p{N}]$/u;
const firma = (id, sal) => createHmac('sha256', process.env.MUNDILLO_SECRETO).update(id + '.' + sal).digest('base64url');
const igual = (a, b) => { const x = Buffer.from(String(a)), y = Buffer.from(String(b)); return x.length === y.length && timingSafeEqual(x, y); };
const hash = async (clave, sal) => (await scrypt(String(clave), sal, 32)).toString('base64url');
const num = (x, max = 1e300) => Number.isFinite(+x) ? Math.min(max, Math.max(0, +x)) : 0;
const enteros = (a, n, max) => Array.isArray(a) ? a.slice(0, n).map(x => Math.floor(num(x, max))) : [];
const palabra = x => /^[a-z]{1,14}$/.test(x) ? x : 'prado';
const CODIGO = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';

const resumen = S => ({
  vida: num(S.vida), p: Math.floor(num(S.p, 1e5)), tipo: palabra(S.tipo), gorro: palabra(S.gorro),
  orden: [...new Set(enteros(S.orden, 16, 15))], n: enteros(S.n, 16, 1e6), mundos: (Array.isArray(S.mundos) ? S.mundos.slice(-14) : []).map(palabra),
  cartas: Math.min(64, Object.keys(S.cartas || {}).length), logros: Math.min(99, (S.logros || []).length), racha: Math.floor(num(S.racha?.max, 1e4)), combos: Math.min(30, (S.combos || []).length),
});
const publico = x => ({ id: x.id, nombre: x.nombre, codigo: x.codigo, t: x.t, creado: x.creado, ...x.r });
const amigosDe = (b, yo) => Object.values(b.j).filter(x => x.id !== yo.id && !yo.fuera?.includes(x.id) && !x.fuera?.includes(yo.id) && (yo.am.includes(x.id) || x.am.includes(yo.id))).map(publico);
const cara = (b, yo, mas) => ({ yo: publico(yo), amigos: amigosDe(b, yo), ...(mas && { todos: Object.values(b.j).sort((a, c) => c.r.vida - a.r.vida).slice(0, 50).map(publico) }) });
const partidaOk = p => p && typeof p === 'object' && !Array.isArray(p) && Array.isArray(p.n) && Number.isFinite(p.vida) && JSON.stringify(p).length < 40000;

export async function GET() { try { return json({ ok: true, ...(await estado()) }); } catch (e) { console.error('estado', e?.message); return json({ ok: false }, 503); } }
export async function POST(req) {
  try {
    if (+(req.headers.get('content-length') || 0) > 60000) return fallo('Demasiados datos', 413);
    let b; try { b = await req.json(); } catch { return fallo('Datos rotos'); }
    const ip = createHash('sha256').update((req.headers.get('x-forwarded-for') || 'x').split(',')[0] + process.env.MUNDILLO_SECRETO).digest('hex').slice(0, 16);
    if (b?.op === 'alta' || b?.op === 'entra') {
      const nombre = String(b.nombre || '').replace(/\s+/g, ' ').trim(), k = llave(nombre), clave = String(b.clave || '');
      if (!NOMBRE.test(nombre)) return fallo('El nombre tiene que tener entre 3 y 16 letras o números');
      if (clave.length < 4 || clave.length > 60) return fallo('La clave tiene que tener 4 letras o números como mínimo');
      const base = await todos(), ya = Object.values(base.j).find(x => llave(x.nombre) === k);
      if (b.op === 'alta') {
        if (ya) return fallo('Ese nombre ya está cogido. Si es tuyo, pulsa «Ya tengo cuenta»', 409);
        if (!partidaOk(b.partida)) return fallo('Partida no válida');
        if (Object.keys(base.j).length >= 400) return fallo('El juego está lleno por ahora', 507);
        if (!await cuenta('alta:' + ip, 6, 3600)) return fallo('Demasiadas cuentas seguidas. Prueba dentro de una hora', 429);
        const id = randomBytes(6).toString('hex'), sal = randomBytes(12).toString('base64url'), usados = new Set(Object.values(base.j).map(x => x.codigo)); let codigo;
        do codigo = Array.from(randomBytes(6), v => CODIGO[v % CODIGO.length]).join(''); while (usados.has(codigo));
        const x = { id, nombre, codigo, sal, h: await hash(clave, sal), am: [], fuera: [], creado: Date.now(), t: Date.now(), disp: String(b.disp || '').slice(0, 20), r: resumen(b.partida), partida: b.partida };
        const inv = Object.values(base.j).find(y => y.codigo === String(b.invita || '').toUpperCase()); if (inv) x.am.push(inv.id);
        await guarda(x, true); base.j[id] = x; return json({ token: id + '.' + firma(id, sal), ...cara(base, x, true) });
      }
      if (!await cuenta('entra:' + k, 10, 900) || !await cuenta('entraip:' + ip, 40, 900)) return fallo('Demasiados intentos. Espera 15 minutos', 429);
      if (!ya || !igual(await hash(clave, ya.sal), ya.h)) return fallo('El nombre o la clave no coinciden', 401);
      return json({ token: ya.id + '.' + firma(ya.id, ya.sal), partida: ya.partida, ...cara(base, ya, true) });
    }
    const [id, f] = String(req.headers.get('authorization') || '').replace(/^Bearer /, '').split('.');
    const base = await todos(), yo = base.j[id]; if (!yo || !f || !igual(f, firma(yo.id, yo.sal))) return fallo('Vuelve a entrar en tu cuenta', 401);
    if (b?.op === 'sync') {
      if (!partidaOk(b.partida)) return fallo('Partida no válida');
      const disp = String(b.disp || '').slice(0, 20);
      // Otro dispositivo ha llegado más lejos: que este se ponga al día
      if (!b.forzar && yo.disp !== disp && yo.partida.vida > b.partida.vida) { yo.disp = disp; await guarda(yo); return json({ adelanta: yo.partida, ...cara(base, yo, b.todos) }); }
      Object.assign(yo, { t: Date.now(), disp, r: resumen(b.partida), partida: b.partida }); await guarda(yo); return json(cara(base, yo, b.todos));
    }
    if (b?.op === 'amigo') {
      const q = String(b.quien || '').trim(), x = Object.values(base.j).find(y => y.codigo === q.toUpperCase() || llave(y.nombre) === llave(q));
      if (!x) return fallo('No encuentro a nadie con ese nombre o código', 404); if (x.id === id) return fallo('Ese eres tú');
      if (yo.am.length >= 100) return fallo('Has llegado al máximo de 100 amigos');
      yo.fuera = (yo.fuera || []).filter(z => z !== x.id); if (!yo.am.includes(x.id)) yo.am.push(x.id); await guarda(yo); return json({ nuevo: x.nombre, ...cara(base, yo, true) });
    }
    if (b?.op === 'quita') { const q = String(b.id); yo.am = yo.am.filter(z => z !== q); if (base.j[q]) yo.fuera = [...new Set([...(yo.fuera || []), q])]; await guarda(yo); return json(cara(base, yo, true)); }
    return fallo('No entiendo la petición');
  } catch (e) { console.error('mundo', e?.message); return fallo('El servidor está ocupado. Tu partida sigue guardada en el móvil', 503); }
}
