import { scrypt as sc, randomBytes, createHmac, timingSafeEqual, createHash } from 'node:crypto';
import { promisify } from 'node:util';
import { todos } from './_almacen.js';
const scrypt = promisify(sc); export const azar = (n, f = 'hex') => randomBytes(n).toString(f); export { randomBytes };
export const json = (o, s = 200) => new Response(JSON.stringify(o), { status: s, headers: { 'content-type': 'application/json', 'cache-control': 'no-store' } }); export const fallo = (t, s = 400) => json({ error: t }, s);
export const firma = (id, sal) => createHmac('sha256', process.env.VIDORRA_SECRETO).update(id + '.' + sal).digest('base64url');
export const igual = (a, b) => { const x = Buffer.from(String(a)), y = Buffer.from(String(b)); return x.length === y.length && timingSafeEqual(x, y); };
export const hash = async (c, sal) => (await scrypt(String(c), sal, 32)).toString('base64url');
export const quien = req => createHash('sha256').update((req.headers.get('x-forwarded-for') || 'x').split(',')[0] + process.env.VIDORRA_SECRETO).digest('hex').slice(0, 16);
export async function sesion(req) { const [id, f] = String(req.headers.get('authorization') || '').replace(/^Bearer /, '').split('.'); const base = await todos(), yo = base.j[id]; return yo && f && igual(f, firma(yo.id, yo.sal)) ? { base, yo } : { base }; }
