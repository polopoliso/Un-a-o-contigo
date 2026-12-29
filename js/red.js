// Conexión con el servidor. Si falla, se sigue jugando con la partida guardada en el móvil.
const lee = k => { try { return JSON.parse(localStorage.getItem(k)); } catch { return null; } };
const pon = (k, v) => { try { v == null ? localStorage.removeItem(k) : localStorage.setItem(k, JSON.stringify(v)); return true; } catch { return false; } };
export const caja = { lee, pon };
export const disp = lee('mundillo-disp') || (() => { const d = Math.random().toString(36).slice(2, 14); pon('mundillo-disp', d); return d; })();
export const red = { token: lee('mundillo-token'), yo: lee('mundillo-yo'), amigos: lee('mundillo-amigos') || [], todos: [] };
export async function pide(op, datos = {}) {
  let r, j; try { r = await fetch('/api/mundo', { method: 'POST', headers: { 'content-type': 'application/json', ...(red.token && { authorization: 'Bearer ' + red.token }) }, body: JSON.stringify({ op, disp, ...datos }), signal: AbortSignal.timeout(20000) }); j = await r.json(); } catch { throw new Error('Sin conexión. Prueba dentro de un momento'); }
  if (!r.ok) { const e = new Error(j.error || 'Algo ha fallado'); e.estado = r.status; throw e; }
  if (j.token) { red.token = j.token; pon('mundillo-token', j.token); }
  if (j.yo) { red.yo = j.yo; red.amigos = j.amigos; pon('mundillo-yo', j.yo); pon('mundillo-amigos', j.amigos); }
  if (j.todos) red.todos = j.todos; return j;
}
export function sal() { red.token = red.yo = null; red.amigos = []; red.todos = []; for (const k of ['token', 'yo', 'amigos']) pon('mundillo-' + k, null); }
