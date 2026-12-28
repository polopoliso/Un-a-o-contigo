const base = 'https://itunes.apple.com/';
const norm = s => String(s || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/\(.*?(deluxe|remaster|edition|anniversary|version|soundtrack).*?\)|\[.*?\]/g, '').replace(/&/g, 'and').replace(/[^a-z0-9]+/g, ' ').trim();

async function pedir(ruta) {
  const r = await fetch(base + ruta, { signal: AbortSignal.timeout(6000) });
  if (!r.ok) throw new Error('itunes ' + r.status);
  return (await r.json()).results || [];
}

export async function buscar(q, limit = 12, pais = 'ES') {
  const rs = await pedir(`search?media=music&entity=album&country=${pais}&limit=${limit}&term=${encodeURIComponent(q)}`);
  return rs.filter(x => x.collectionId && x.artworkUrl100).map(x => ({
    cid: x.collectionId,
    t: x.collectionName.replace(/ - (Single|EP)$/, ''),
    a: x.artistName,
    y: Number(String(x.releaseDate).slice(0, 4)) || null,
    p: x.artworkUrl100.replace(/\/\d+x\d+bb\./, '/600x600bb.'),
  }));
}

// El disco que coincide de verdad con título y artista, o null.
export async function encontrar(t, a) {
  const na = norm(a), sin = x => (na && x.startsWith(na + ' ') ? x.slice(na.length + 1) : x), nt = sin(norm(t));
  for (const pais of ['ES', 'US']) {
    let mejor = null, nota = 0;
    for (const r of await buscar(`${a} ${t.replace(/[()?!:]/g, ' ')}`, 25, pais)) {
      const rt = sin(norm(r.t)), ra = norm(r.a);
      if (/karaoke|tribute|made famous|lullaby|piano/.test(rt + ' ' + ra)) continue;
      const artista = ra === na ? 3 : (ra.includes(na) || na.includes(ra) || na.split(' ').every(w => ra.split(' ').includes(w))) ? 2 : 0;
      const titulo = rt === nt ? 4 : rt.startsWith(nt + ' ') ? 2 : 0;
      if (!titulo || (!artista && na)) continue;
      const n = artista + titulo - (r.t.length > t.length ? 0.5 : 0);
      if (n > nota) { nota = n; mejor = r; }
    }
    if (mejor) return mejor;
  }
  return null;
}

export async function pistas(cid) {
  let rs = await pedir(`lookup?id=${cid}&entity=song&limit=200&country=ES`);
  if (!rs.some(x => x.trackId)) rs = await pedir(`lookup?id=${cid}&entity=song&limit=200&country=US`);
  const d = rs.find(x => x.wrapperType === 'collection');
  return { t: d?.collectionName || '', a: d?.artistName || '', r: rs.filter(x => x.wrapperType === 'track' && x.kind === 'song').map(x => ({ n: x.trackName, a: x.artistName, d: x.discNumber || 1, i: x.trackNumber, s: Math.round((x.trackTimeMillis || 0) / 1000), u: x.previewUrl || '' })) };
}
