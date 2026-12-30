// Cuentas, guardado, amigos, tronos. POST { op, … }
import { todos, guarda, partida, cuenta, estado, nota } from './_almacen.js';
import { json, fallo, firma, igual, hash, quien, sesion, azar, randomBytes } from './_llave.js';
const llave = s => String(s).normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/\s+/g, ' ').trim(), NOMBRE = /^[\p{L}\p{N}][\p{L}\p{N} ._'-]{1,22}[\p{L}\p{N}.]$/u, COD = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';
const num = (x, a = -1e15, b = 1e15) => Number.isFinite(+x) ? Math.min(b, Math.max(a, +x)) : 0, tx = (x, n) => String(x ?? '').replace(/[<>]/g, '').slice(0, n), lista = (a, n, f) => Array.isArray(a) ? a.slice(0, n).map(f) : [];
const resumen = r => ({ edad: num(r.edad, 0, 130), pueblo: { cod: tx(r.pueblo?.cod, 40), nombre: tx(r.pueblo?.nombre, 50), lat: num(r.pueblo?.lat, -90, 90), lon: num(r.pueblo?.lon, -180, 180) }, pat: num(r.pat), fama: num(r.fama, 0, 100), gen: num(r.gen, 1, 999), hace: tx(r.hace, 70), carcel: num(r.carcel, 0, 999), fin: !!r.fin,
  neg: lista(r.neg, 8, n => ({ nombre: tx(n.nombre, 40), tipo: tx(n.tipo, 14), l: num(n.l, 0, 1e6), s: lista(n.s, 6, s => ({ lat: num(s.lat, -90, 90), lon: num(s.lon, -180, 180), nombre: tx(s.nombre, 40) })) })), voc: lista(r.voc, 6, v => ({ nombre: tx(v.nombre, 30), area: tx(v.area, 14), niv: num(v.niv, 0, 7) })), tit: lista(r.tit, 4, t => ({ t: num(t.t), x: tx(t.x, 110) })),
  cv: { titular: tx(r.cv?.titular, 90), resumen: tx(r.cv?.resumen, 260), exp: lista(r.cv?.exp, 7, e => ({ p: tx(e.p, 40), e: tx(e.e, 40), d: num(e.d, 0, 9e4), h: e.h == null ? null : num(e.h, 0, 9e4) })), for: lista(r.cv?.for, 5, f => ({ x: tx(f.x, 80), a: num(f.a, 0, 9999) })) }, look: Array.isArray(r.look) && r.look.length === 8 ? r.look.map(x => num(x, 0, 20)) : undefined, ropa: r.ropa == null ? undefined : num(r.ropa, 0, 8), foto: /^data:image\/jpeg;base64,[A-Za-z0-9+/=]{100,14000}$/.test(r.foto || '') ? r.foto : undefined, publico: !!r.publico });
const pub = (x, amigo) => amigo || x.r.publico ? { id: x.id, nombre: x.nombre, codigo: amigo ? x.codigo : undefined, t: x.t, ...x.r, foto: amigo ? x.r.foto : undefined } : { id: x.id, oculto: true, nombre: 'Alguien', t: x.t, pat: x.r.pat, edad: x.r.edad, pueblo: x.r.pueblo, look: x.r.look, ropa: x.r.ropa };
const amigos = (b, yo) => Object.values(b.j).filter(x => x.id !== yo.id && !yo.fuera?.includes(x.id) && !x.fuera?.includes(yo.id) && (yo.am.includes(x.id) || x.am.includes(yo.id)));
function tronos(b, yo) { // un solo número 1 en cada cosa
  const V = Object.values(b.j).filter(x => !x.r.fin), am = new Set(amigos(b, yo).map(x => x.id).concat(yo.id)), n = x => x.id === yo.id ? 'Tú' : am.has(x.id) || x.r.publico ? x.nombre : 'Alguien de ' + x.r.pueblo.nombre, o = {}; const rico = V.sort((a, c) => c.r.pat - a.r.pat)[0]; if (rico) o.dinero = { n: n(rico), v: rico.r.pat, id: rico.id };
  for (const x of V) for (const v of x.r.voc || []) if (v.niv >= 2 && !(o[v.area]?.k >= v.niv + x.r.fama / 1000)) o[v.area] = { n: n(x), v: v.niv, k: v.niv + x.r.fama / 1000, id: x.id }; return { l: o, total: V.length, puesto: V.findIndex(x => x.id === yo.id) + 1 };
}
const cara = (b, yo, mas) => ({ yo: { id: yo.id, nombre: yo.nombre, codigo: yo.codigo }, amigos: amigos(b, yo).map(x => pub(x, 1)), piden: Object.values(b.j).filter(x => x.pi?.includes(yo.id) && !yo.am.includes(x.id) && !x.am.includes(yo.id) && !yo.fuera?.includes(x.id)).slice(0, 20).map(x => ({ id: x.id, nombre: x.nombre })), tronos: tronos(b, yo), ...(mas && { todos: Object.values(b.j).filter(x => !x.r.fin).sort((a, c) => c.r.pat - a.r.pat).slice(0, 40).map(x => pub(x, x.id === yo.id || amigos(b, yo).includes(x))) }) });
const ok = p => p && p.v === 1 && Array.isArray(p.neg) && JSON.stringify(p).length < 140000;
export async function GET() { try { return json({ ok: true, ...(await estado()) }); } catch (e) { console.error('estado', e?.message); return json({ ok: false }, 503); } }
export async function POST(req) {
  try {
    let b; try { b = await req.json(); } catch { return fallo('Datos rotos'); } const ip = quien(req);
    if (b?.op === 'alta' || b?.op === 'entra') {
      const nombre = String(b.nombre || '').replace(/\s+/g, ' ').trim(), k = llave(nombre), clave = String(b.clave || ''); if (!NOMBRE.test(nombre)) return fallo('El nombre tiene que tener entre 3 y 24 letras'); if (clave.length < 4 || clave.length > 60) return fallo('La clave tiene que tener 4 letras o números como mínimo');
      const base = await todos(), ya = Object.values(base.j).find(x => llave(x.nombre) === k);
      if (b.op === 'alta') {
        if (ya) return fallo('Ese nombre ya está cogido. Si es tuyo, entra con tu clave', 409); if (Object.keys(base.j).length >= 300) return fallo('El juego está lleno por ahora', 507); if (!await cuenta('alta:' + ip, 8, 3600)) return fallo('Demasiadas cuentas seguidas. Prueba dentro de una hora', 429);
        const id = azar(6), sal = azar(12, 'base64url'), us = new Set(Object.values(base.j).map(x => x.codigo)); let codigo; do codigo = Array.from(randomBytes(6), v => COD[v % COD.length]).join(''); while (us.has(codigo));
        const x = { id, nombre, codigo, sal, h: await hash(clave, sal), am: [], fuera: [], creado: Date.now(), t: Date.now(), disp: tx(b.disp, 20), r: resumen({}) }; const inv = Object.values(base.j).find(y => y.codigo === String(b.invita || '').toUpperCase()); if (inv) x.am.push(inv.id); await guarda(x, null, true); base.j[id] = x; return json({ token: id + '.' + firma(id, sal), ...cara(base, x) });
      }
      if (!await cuenta('entra:' + k, 10, 900) || !await cuenta('ip:' + ip, 40, 900)) return fallo('Demasiados intentos. Espera 15 minutos', 429); if (!ya || !igual(await hash(clave, ya.sal), ya.h)) return fallo('El nombre o la clave no coinciden', 401); return json({ token: ya.id + '.' + firma(ya.id, ya.sal), partida: await partida(ya.id), rev: ya.rev ?? null, ...cara(base, ya) });
    }
    if (b?.op === 'verpase' || b?.op === 'usapase') { const cod = String(b.codigo || '').toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 8); if (!await cuenta('pase:' + ip, 30, 900)) return fallo('Demasiados intentos. Espera 15 minutos', 429); const id = cod.length === 8 && await nota(cod), base = id && await todos(), x = id && base.j[id]; if (!x) return fallo('Ese código no vale o ya ha caducado. Pide otro', 404); if (b.op === 'verpase') return json({ nombre: x.nombre, id: x.id }); await nota(cod, null); return json({ token: x.id + '.' + firma(x.id, x.sal), partida: await partida(x.id), rev: x.rev ?? null, ...cara(base, x) }); }
    const { base, yo } = await sesion(req); if (!yo) return fallo('Vuelve a entrar en tu cuenta', 401);
    if (b?.op === 'sync') {
      if (!ok(b.partida)) return fallo('Partida no válida'); const disp = tx(b.disp, 20), rev = yo.rev || 0, suya = Number.isInteger(b.base) ? b.base : null;
      // Manda siempre el último guardado. Quien trae una versión anterior recibe la buena y no la pisa. Solo una vida empezada de cero (nueva) sustituye a otra.
      if (!b.nueva && (suya === null ? yo.disp !== disp : suya < rev)) { const p = await partida(yo.id); if (p) return json({ [suya === null ? 'duda' : 'adelanta']: p, rev, ...cara(base, yo, b.todos) }); }
      const igual = rev && !b.nueva && JSON.stringify(await partida(yo.id)) === JSON.stringify(b.partida); // abrir sin tocar nada no cuenta como cambio
      Object.assign(yo, { rev: igual ? rev : Math.max(rev, suya || 0) + 1, t: Date.now(), disp, r: resumen(b.resumen || {}), mes: num(b.partida.mes, 0, 1e5) }); await guarda(yo, b.partida); return json({ rev: yo.rev, ...cara(base, yo, b.todos) });
    }
    if (b?.op === 'rev') return json({ rev: yo.rev ?? null });
    if (b?.op === 'pase') { if (!await cuenta('daPase:' + yo.id, 20, 3600)) return fallo('Has pedido muchos códigos. Espera un rato', 429); const cod = Array.from(randomBytes(8), v => COD[v % COD.length]).join(''); await nota(cod, yo.id, 600); return json({ codigo: cod }); }
    if (b?.op === 'amigo') { const q = String(b.quien || '').trim(), x = Object.values(base.j).find(y => y.codigo === q.toUpperCase() || llave(y.nombre) === llave(q)); if (!x) return fallo('No encuentro a nadie con ese nombre o código', 404); if (x.id === yo.id) return fallo('Ese eres tú'); if (yo.am.length >= 150) return fallo('No caben más amigos'); yo.fuera = (yo.fuera || []).filter(z => z !== x.id); const directo = x.codigo === q.toUpperCase() || x.pi?.includes(yo.id) || amigos(base, yo).includes(x); if (directo) { if (!yo.am.includes(x.id)) yo.am.push(x.id); } else yo.pi = [...new Set([...(yo.pi || []), x.id])].slice(-50); await guarda(yo); return json({ nuevo: x.nombre, espera: !directo, ...cara(base, yo) }); }
    if (b?.op === 'acepta') { const x = base.j[String(b.id)]; if (!x?.pi?.includes(yo.id)) return fallo('Esa petición ya no está'); if (b.si) { if (!yo.am.includes(x.id)) yo.am.push(x.id); yo.fuera = (yo.fuera || []).filter(z => z !== x.id); } else yo.fuera = [...new Set([...(yo.fuera || []), x.id])]; await guarda(yo); return json(cara(base, yo)); }
    if (b?.op === 'quita') { const q = String(b.id); yo.am = yo.am.filter(z => z !== q); if (base.j[q]) yo.fuera = [...new Set([...(yo.fuera || []), q])]; await guarda(yo); return json(cara(base, yo)); }
    return fallo('No entiendo la petición');
  } catch (e) { console.error('vida', e?.message); return fallo('El servidor está ocupado. Tu vida sigue guardada en el móvil', 503); }
}
