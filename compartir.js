// Une la página con /api/estado: todos ven la partida, y marca quien tiene el código.
{
const ls = { get(k) { try { return localStorage.getItem(k); } catch { return null; } }, set(k, v) { try { localStorage.setItem(k, v); } catch {} } };
let code = ls.get('q-codi') || '', state = null, gameCb = [], cardCb = [], lastGame = '', lastCards = '';
const snap = (id, d) => ({ id, exists: !!d, data: () => d, metadata: { fromCache: false } });

function take(s) {
  if (!s || !Array.isArray(s.called) || !s.cards || (state && s.rev < state.rev)) return;
  state = s; if (code && s.rev) ls.set('q-copia', JSON.stringify(s)); emit();
}
function emit() {
  if (!state) return;
  const g = JSON.stringify(state.called), c = JSON.stringify(state.cards);
  if (g !== lastGame) { lastGame = g; gameCb.forEach(f => f(snap('current', { called: [...state.called] }))); }
  if (c !== lastCards) { lastCards = c; const docs = Object.entries(state.cards).map(([id, d]) => snap(id, d)); cardCb.forEach(f => f({ docs, metadata: { fromCache: false } })); }
}
async function send(body, codi = code) {
  const r = await fetch('/api/estado', { method: 'POST', headers: { 'content-type': 'application/json', 'x-codi': codi }, body: JSON.stringify(body) });
  if (r.status === 401) { if (codi === code) { code = ''; ls.set('q-codi', ''); mode(); } throw Error('codi'); }
  if (!r.ok) throw Error('red');
  return r.json();
}
let restoring = false;
async function poll() {
  if (!document.hidden) try {
    const r = await fetch('/api/estado', { cache: 'no-store' }); if (!r.ok) throw Error('red');
    const s = await r.json();
    // Si el servidor ha perdido la partida, el móvil que marca la vuelve a subir
    let copy = null; if (s.rev === 0 && code) try { copy = JSON.parse(ls.get('q-copia')); } catch {}
    if (copy?.rev && !restoring) { restoring = true; try { take(await send({ op: 'restaura', called: copy.called, cards: copy.cards })); } catch { take(s); } restoring = false; }
    else take(s);
    document.body.classList.remove('sinred');
  } catch { document.body.classList.add('sinred'); }
}
const db = {
  doc(p) { const id = p.split('/')[1]; return p === 'game/current'
    ? { set: async d => take(await send({ op: 'called', called: d.called })), onSnapshot(f) { gameCb.push(f); lastGame = ''; emit(); } }
    : { set: async d => take(await send({ op: 'card', id, card: d })), delete: async () => take(await send({ op: 'del', id })) }; },
  collection: () => ({ onSnapshot(f) { cardCb.push(f); lastCards = ''; emit(); } })
};
self.quinto = {
  copia: () => structuredClone(state?.cards || {}),
  todos: async cards => take(await send({ op: 'cards', cards })),
  poner: async (id, card) => take(await send({ op: 'card', id, card })),
  async foto(foto) {
    const r = await fetch('/api/foto', { method: 'POST', headers: { 'content-type': 'application/json', 'x-codi': code }, body: JSON.stringify({ foto }) });
    if (!r.ok) throw Error(r.status === 401 ? 'codi' : 'red'); return r.json();
  }
};
self.claude = { use: async n => n === 'db' ? db : null };

// Mirar o marcar
document.head.insertAdjacentHTML('beforeend', `<style>
.mira .call,.mira #undo,.mira #mic,.mira #draw,.mira #new,.mira #up,.mira #undoc,.mira .cb{display:none!important}
.mira #board{pointer-events:none}
#dir{display:flex;flex-wrap:wrap;gap:6px 12px;align-items:center;margin:10px 0 0;font-size:15px}
#dir button{background:transparent;border:2px solid var(--ink);padding:4px 12px}
.sinred #dirt::after{content:" Sin conexión: reintentando…";color:var(--red);font-weight:800}
</style>`);
const h1 = document.querySelector('h1');
h1.insertAdjacentHTML('afterend', '<div id="dir"><span id="dirt"></span><button id="dirb" type="button"></button></div>');
document.body.insertAdjacentHTML('beforeend', '<dialog id="cd"><h2>¿Marcas tú?</h2><form id="cf"><label for="ci">Código de la mesa</label><input id="ci" inputmode="numeric" autocomplete="off"><p id="ce" role="alert" style="min-height:24px;margin:8px 0 0;font-weight:800;color:var(--red)"></p><div class="row"><button class="go">Entrar</button><button type="button" id="cc">Cancelar</button></div></form></dialog>');
const $ = i => document.getElementById(i);
function mode() {
  document.body.classList.toggle('mira', !code);
  for (const b of $('board').children) b.tabIndex = code ? 0 : -1;
  $('dirt').textContent = code ? 'Marcas tú. Los demás lo ven en directo.' : 'Partida en directo. Se actualiza sola.';
  $('dirb').textContent = code ? 'Solo mirar' : 'Marcar yo';
}
$('dirb').onclick = () => { if (code) { code = ''; ls.set('q-codi', ''); mode(); } else { $('ce').textContent = ''; $('ci').value = ''; $('cd').showModal(); } };
$('cc').onclick = () => $('cd').close();
$('cf').onsubmit = async e => { e.preventDefault(); const c = $('ci').value.trim(); if (!c) return;
  try { await send({ op: 'prova' }, c); code = c; ls.set('q-codi', c); mode(); $('cd').close(); poll(); }
  catch (x) { $('ce').textContent = x.message === 'codi' ? 'Ese código no es.' : 'No hay conexión. Prueba otra vez.'; } };
mode(); document.addEventListener('DOMContentLoaded', mode);
poll(); setInterval(poll, 3000); document.addEventListener('visibilitychange', poll);
}
