const base = 'https://itunes.apple.com/';
const norm = s => String(s || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/\(.*?(deluxe|remaster|edition|anniversary|version|soundtrack).*?\)|\[.*?\]/g, '').replace(/&/g, 'and').replace(/[^a-z0-9]+/g, ' ').trim();

async function pedir(ruta) {
  const r = await fetch(base + ruta, { signal: AbortSignal.timeout(6000) });
  if (!r.ok) throw new Error('itunes ' + r.status);
  return (await r.json()).results || [];
}

export async function buscar(q, limit = 12) {
  const rs = await pedir(`search?media=music&entity=album&country=ES&limit=${limit}&term=${encodeURIComponent(q)}`);
  return rs.filter(x => x.collectionId && x.artworkUrl100).map(x => ({
    cid: x.collectionId,
    t: x.collectionName.replace(/ - (Single|EP)$/, ''),
    a: x.artistName,
    y: Number(String(x.releaseDate).slice(0, 4)) || null,
    p: x.artworkUrl100.replace(/\/\d+x\d+bb\./, '/600x600bb.'),
  }));
}

// El disco de la lista que coincide de verdad con título y artista, o null.
export async function encontrar(t, a) {
  const nt = norm(t), na = norm(a);
  let mejor = null, nota = 0;
  for (const r of await buscar(`${a} ${t}`, 25)) {
    const rt = norm(r.t), ra = norm(r.a);
    if (/karaoke|tribute|made famous/.test(rt + ra)) continue;
    const artista = ra === na ? 3 : (ra.includes(na) || na.includes(ra) || na.split(' ').every(w => ra.split(' ').includes(w))) ? 2 : 0;
    const titulo = rt === nt ? 4 : rt.startsWith(nt + ' ') ? 2 : 0;
    if (!titulo || (!artista && na)) continue;
    const n = artista + titulo - (r.t.length > t.length ? 0.5 : 0);
    if (n > nota) { nota = n; mejor = r; }
  }
  return mejor;
}

export async function pistas(cid) {
  const rs = await pedir(`lookup?id=${cid}&entity=song&country=ES`);
  return rs.filter(x => x.previewUrl).map(x => ({ n: x.trackName, u: x.previewUrl }));
}
