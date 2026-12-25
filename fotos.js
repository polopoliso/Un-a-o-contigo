// Subir fotos de cartones, borrar todos y recuperar lo borrado
{
const $ = i => document.getElementById(i);
let cola = Promise.resolve(), t = 0, antes = null;

async function encoge(f) { // máx. 1600 px, para que suba rápido con datos
  const u = URL.createObjectURL(f);
  try { const im = new Image(); im.src = u; await im.decode();
    const k = Math.min(1, 1600 / Math.max(im.naturalWidth, im.naturalHeight)), c = document.createElement('canvas');
    c.width = Math.round(im.naturalWidth * k); c.height = Math.round(im.naturalHeight * k);
    c.getContext('2d').drawImage(im, 0, 0, c.width, c.height); return c.toDataURL('image/jpeg', .85);
  } finally { URL.revokeObjectURL(u); }
}
async function una(f, own) {
  const li = document.createElement('li'), im = document.createElement('img'), sp = document.createElement('span'); im.alt = '';
  sp.textContent = 'Leyendo la foto…'; li.append(im, sp); $('ups').prepend(li);
  const boton = (txt, fn) => { li.querySelector('button')?.remove(); const b = document.createElement('button'); b.type = 'button'; b.textContent = txt; b.onclick = fn; li.append(b); };
  let foto; try { foto = await encoge(f); im.src = foto; } catch { im.remove(); sp.textContent = 'Este archivo no se puede abrir como foto. Prueba con otra.'; return; }
  const va = async () => { li.querySelector('button')?.remove(); sp.textContent = 'Leyendo la foto…';
    try {
      const r = await self.quinto.foto(foto), base = r.serie ? 'Cartón ' + r.serie : 'Cartón nuevo', name = base + (own ? ' · ' + own : '');
      if (!r.ok) {
        if (r.nums.length) { sp.textContent = base + (r.falten.length ? ': no me cuadran todos los números. No están: ' + r.falten.join(', ') + '.' : ': no lo leo con seguridad. Repásalo antes de guardarlo, o haz otra foto más recta y sin brillos.'); boton('Revisar', () => self.quintoPagina.abrir(name, r.nums)); }
        else { sp.textContent = r.error === 'lector' ? 'El lector de fotos no responde ahora.' : 'No veo un cartón entero en esta foto.'; boton('Otra vez', va); }
        return;
      }
      await (cola = cola.catch(() => {}).then(async () => {
        const id = 'c' + (r.serie || Date.now()), ya = self.quinto.copia()[id];
        const nom = ya && !own ? ya.name : name;
        await self.quinto.poner(id, { name: nom, nums: r.nums, order: ya?.order ?? (r.serie || Date.now()), cols: 2 });
        sp.textContent = nom + (ya ? ' ya estaba: actualizado.' : ' añadido.') + ' Comprueba la primera fila: ' + [...r.nums.slice(0, 5), ...r.nums.slice(15, 20)].join(' ') + '.';
      }));
    } catch (e) { sp.textContent = e.message === 'codi' ? 'Pulsa «Marcar yo» y pon el código.' : 'No se ha podido subir. Mira la conexión.'; boton('Otra vez', va); }
  };
  await va();
}
$('fotos').onchange = async e => {
  const fs = [...e.target.files], own = $('own').value.trim(); e.target.value = '';
  const obre = async () => { while (fs.length) await una(fs.shift(), own); };
  await Promise.all([obre(), obre(), obre()]);
};
self.quinto.borrado = (copia, txt) => { antes = copia; $('undoc').firstElementChild.textContent = txt; $('undoc').hidden = false; };
$('undoc').querySelector('button').onclick = async () => { try { await self.quinto.todos({ ...self.quinto.copia(), ...antes }); $('undoc').hidden = true; } catch { $('undoc').firstElementChild.textContent = 'No se ha podido recuperar. Prueba otra vez.'; } };
$('all').onclick = async () => {
  const copia = self.quinto.copia(), n = Object.keys(copia).length; if (!n) return;
  if (Date.now() - t > 4000) { t = Date.now(); $('all').textContent = '¿Borrar los ' + n + '? Toca otra vez'; setTimeout(() => { $('all').textContent = 'Borrar todos'; }, 4000); return; }
  t = 0; $('all').textContent = 'Borrar todos';
  try { await self.quinto.todos({}); self.quinto.borrado(copia, n === 1 ? 'Cartón borrado.' : n + ' cartones borrados.'); } catch { $('all').textContent = 'No va. Prueba otra vez'; }
};
}
