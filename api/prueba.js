import { readFile } from 'node:fs/promises'; import { getCache } from '@vercel/functions'; import { mira, pinta, edita, edades, ESTILO } from './avatar.js';
const b = async n => 'data:image/jpeg;base64,' + (await readFile(new URL('../prueba/' + n + '.jpg', import.meta.url))).toString('base64');
export async function GET(req) { const q = new URL(req.url).searchParams.get('q'), c = getCache(), t0 = Date.now(); try {
  if (q === 'mira') return Response.json(await mira(await b('foto')));
  let u = await c.get('prueba1:' + q); if (!u) {
    if (q === 'foto') u = await pinta(await b('foto'), edades(50));
    else { const m = /^(s[12])(55|75)$/.exec(q); if (!m) return new Response('no', { status: 400 }); u = await edita(await b(m[1]), `Redraw this avatar sheet with every one of the 8 people naturally aged to about ${m[2]} years old. Keep the identical 4 by 2 grid, equal cells touching edge to edge, identical position, scale, pose, clothes, background and art style in each cell. Each person stays clearly the same individual: same bone structure, eyes, skin tone, glasses and overall hairstyle. ${m[2] === '55' ? 'Realistic middle age: greying hair in different degrees, crow\'s feet, smile lines, slightly fuller faces.' : 'Realistic elegant old age: mostly grey or white, thinner hair, clear wrinkles, looser skin.'} No text. ${ESTILO}`); }
    await c.set('prueba1:' + q, u, { ttl: 86400 }).catch(() => {}); console.log(q, Date.now() - t0, u.length); }
  return new Response(Buffer.from(u.split(',')[1], 'base64'), { headers: { 'content-type': 'image/jpeg' } }); } catch (e) { return new Response(String(e?.message), { status: 500 }); } }
