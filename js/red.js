// Conexión con el servidor. Si falla, se sigue jugando con la partida guardada en el móvil.
const lee = k => { try { return JSON.parse(localStorage.getItem(k)); } catch { return null; } };
const pon = (k, v) => { try { v == null ? localStorage.removeItem(k) : localStorage.setItem(k, JSON.stringify(v)); return true; } catch { return false; } };
export const caja = { lee, pon };
export const disp = lee('vidorra-disp') || (() => { const d = Math.random().toString(36).slice(2, 14); pon('vidorra-disp', d); return d; })();
export const red = { token: lee('vidorra-token'), yo: lee('vidorra-yo'), amigos: lee('vidorra-amigos') || [], todos: [] };
export const ia = (op, datos) => pide(op, datos, '/api/ia');
export async function pide(op, datos = {}, ruta = '/api/vida') {
  let r, j; try { r = await fetch(ruta, { method: 'POST', headers: { 'content-type': 'application/json', ...(red.token && { authorization: 'Bearer ' + red.token }) }, body: JSON.stringify({ op, disp, ...datos }), signal: AbortSignal.timeout(32000) }); j = await r.json(); } catch { throw new Error('Sin conexión. Prueba dentro de un momento'); }
  if (!r.ok) { const e = new Error(j.error || 'Algo ha fallado'); e.estado = r.status; throw e; }
  if (j.token) { red.token = j.token; pon('vidorra-token', j.token); }
  if (j.yo) { red.yo = j.yo; red.amigos = j.amigos; red.piden = j.piden || []; pon('vidorra-yo', j.yo); pon('vidorra-amigos', j.amigos); }
  if (j.todos) red.todos = j.todos; if (j.tronos) red.tronos = j.tronos; return j;
}
export function sal() { red.token = red.yo = null; red.amigos = []; red.todos = []; for (const k of ['token', 'yo', 'amigos']) pon('vidorra-' + k, null); }
