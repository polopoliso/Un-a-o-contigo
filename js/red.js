// Conexión con el servidor. Si falla, se sigue jugando con la partida guardada en el móvil.
const lee = k => { try { return JSON.parse(localStorage.getItem(k)); } catch { return null; } };
const pon = (k, v) => { try { v == null ? localStorage.removeItem(k) : localStorage.setItem(k, JSON.stringify(v)); return true; } catch { return false; } };
export const caja = { lee, pon };
export const disp = lee('vidorra-disp') || (() => { const d = Math.random().toString(36).slice(2, 14); pon('vidorra-disp', d); return d; })();
export const red = { token: lee('vidorra-token'), yo: lee('vidorra-yo'), amigos: lee('vidorra-amigos') || [], todos: [] };
export const ia = (op, datos) => pide(op, datos, '/api/ia');
export async function pide(op, datos = {}, ruta = '/api/vida') {
  const cuerpo = JSON.stringify({ op, disp, ...datos }); let r, j; try { r = await fetch(ruta, { method: 'POST', headers: { 'content-type': 'application/json', ...(red.token && { authorization: 'Bearer ' + red.token }) }, body: cuerpo, keepalive: cuerpo.length < 6e4, signal: AbortSignal.timeout(32000) }); j = await r.json(); } catch { throw new Error('Sin conexión. Prueba dentro de un momento'); }
  if (!r.ok) { const e = new Error(j.error || 'Algo ha fallado'); e.estado = r.status; throw e; }
  if (j.token) { red.token = j.token; pon('vidorra-token', j.token); }
  if (j.yo) { red.yo = j.yo; red.amigos = j.amigos; red.piden = j.piden || []; pon('vidorra-yo', j.yo); pon('vidorra-amigos', j.amigos); }
  if ('rev' in j && op !== 'rev' && !j.duda) version(j.rev);
  if (j.todos) red.todos = j.todos; if (j.tronos) red.tronos = j.tronos; return j;
}
// Número del último guardado que tiene este navegador, para esta cuenta
export const base = () => { const v = lee('vidorra-rev'); return v && v.id === red.yo?.id ? v.rev : null; }; export const version = rev => pon('vidorra-rev', { id: red.yo?.id, rev });
export function sal() { red.token = red.yo = null; red.amigos = []; red.todos = []; for (const k of ['token', 'yo', 'amigos', 'rev']) pon('vidorra-' + k, null); }
