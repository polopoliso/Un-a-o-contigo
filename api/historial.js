// Todas las partidas guardadas, más la que está en curso
import { historial, ficha } from './_historial.js';
import { actual } from './estado.js';
export async function GET() {
  try {
    const [h, s] = await Promise.all([historial(), actual()]);
    const partidas = h.partidas.filter(p => p.ini !== s.ini);
    if (s.called.length) partidas.push(ficha(s, true));
    return Response.json({ desde: h.desde, partidas }, { headers: { 'cache-control': 'public, s-maxage=4' } });
  } catch (e) { console.error('historial', e.message); return Response.json({ error: 'historial' }, { status: 500 }); }
}
