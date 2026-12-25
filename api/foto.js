// POST {foto: dataURL} con el código de la mesa: devuelve los números. La foto no se guarda.
import { llegir } from './_llegir.js';
import { codiBo } from './_codi.js';
const json = (o, status = 200) => new Response(JSON.stringify(o), { status, headers: { 'content-type': 'application/json', 'cache-control': 'no-store' } });
export async function POST(req) {
  if (!codiBo(req)) { await new Promise(r => setTimeout(r, 700)); return json({ error: 'codi' }, 401); }
  let b; try { b = await req.json(); } catch { return json({ error: 'json' }, 400); }
  if (typeof b?.foto !== 'string' || b.foto.length > 4e6 || !/^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/=]+$/.test(b.foto)) return json({ error: 'foto' }, 400);
  return json(await llegir(b.foto));
}
