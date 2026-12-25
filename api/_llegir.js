// Lee la foto de un cartón con un modelo de visión (Vercel AI Gateway).
import { getVercelOidcToken } from '@vercel/functions/oidc';
const MODELS = ['anthropic/claude-haiku-5.5', 'anthropic/claude-opus-5.5']; // barato primero; si no cuadra, el bueno
const PROMPT = `La foto muestra un cartón de quinto (juego catalán tipo bingo) de la imprenta Corominas. Puede estar girado 90 o 180 grados: léelo como si los números estuvieran derechos.
El cartón tiene 9 filas de 10 números: 5 a la izquierda de la franja central y 5 a la derecha. Las filas van de tres en tres, separadas por una línea gruesa. Contiene TODOS los números del 1 al 90, cada uno una sola vez.
No incluyas la fila pequeña de cabecera (0, U, 1, 2...). En la franja central hay un recuadro con el número de serie.
Si un brillo o un objeto tapa un número, dedúcelo por la columna y por el que falta del 1 al 90. Si hay varios cartones, lee solo el que se ve entero y más grande.
Responde SOLO con JSON: {"serie": número o null, "filas": [[10 números], ... 9 filas de arriba abajo]}. Si no hay ningún cartón, {"serie": null, "filas": []}.`;

export const orden = f => [0, 1, 2].flatMap(b => [0, 5].flatMap(h => f.slice(b * 3, b * 3 + 3).flatMap(r => r.slice(h, h + 5))));
function repasa(t) {
  let j; try { j = JSON.parse(t.slice(t.indexOf('{'), t.lastIndexOf('}') + 1)); } catch { return null; }
  if (!Array.isArray(j.filas) || j.filas.length !== 9 || j.filas.some(r => !Array.isArray(r) || r.length !== 10)) return null;
  const f = j.filas.map(r => r.map(x => Number.isInteger(+x) && +x >= 1 && +x <= 90 ? +x : 0));
  const all = f.flat(), falten = Array.from({ length: 90 }, (_, i) => i + 1).filter(x => !all.includes(x));
  if (falten.length === 1 && all.filter(x => !x).length === 1) f.forEach(r => r.forEach((x, i) => { if (!x) r[i] = falten[0]; }));
  const ok = new Set(f.flat()).size === 90 && !f.flat().includes(0), s = +j.serie;
  return { ok, serie: Number.isInteger(s) && s > 0 && s < 10000 ? s : null, nums: orden(f), falten: ok ? [] : falten };
}
export async function llegir(foto) {
  const token = await getVercelOidcToken(); let best = null, err = null;
  for (const model of MODELS) {
    try {
      const r = await fetch('https://ai-gateway.vercel.sh/v1/chat/completions', { method: 'POST', signal: AbortSignal.timeout(50000),
        headers: { authorization: 'Bearer ' + token, 'content-type': 'application/json' },
        body: JSON.stringify({ model, max_tokens: 6000, messages: [{ role: 'user', content: [{ type: 'image_url', image_url: { url: foto } }, { type: 'text', text: PROMPT }] }] }) });
      if (!r.ok) { err = model + ' ' + r.status + ' ' + (await r.text()).slice(0, 300); console.error(err); continue; }
      const x = repasa((await r.json()).choices?.[0]?.message?.content || '');
      if (x?.ok) return { ...x, model };
      best = x || best;
    } catch (e) { err = model + ' ' + e.message; console.error(err); }
  }
  return best || { ok: false, serie: null, nums: [], falten: [], error: err ? 'lector' : 'nada' };
}
