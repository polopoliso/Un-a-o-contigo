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
  if (/^dz/.test(cid)) return dzPistas(cid.slice(2));
  let rs = await pedir(`lookup?id=${cid}&entity=song&limit=200&country=ES`);
  if (!rs.some(x => x.trackId)) rs = await pedir(`lookup?id=${cid}&entity=song&limit=200&country=US`);
  const d = rs.find(x => x.wrapperType === 'collection');
  return { t: d?.collectionName || '', a: d?.artistName || '', r: rs.filter(x => x.wrapperType === 'track' && x.kind === 'song').map(x => ({ n: x.trackName, a: x.artistName, d: x.discNumber || 1, i: x.trackNumber, s: Math.round((x.trackTimeMillis || 0) / 1000), u: x.previewUrl || '' })) };
}

const album = x => ({ cid: x.collectionId, t: x.collectionName.replace(/ - (Single|EP)$/, ''), a: x.artistName, y: Number(String(x.releaseDate).slice(0, 4)) || null, p: x.artworkUrl100.replace(/\/\d+x\d+bb\./, '/600x600bb.'), n: x.trackCount || 0, tipo: / - Single$/.test(x.collectionName) ? 'single' : / - EP$/.test(x.collectionName) ? 'ep' : 'disco' });
const basura = /karaoke|tribute|made famous|lullab|in the style of|originally performed/i;

// Para descubrir: si lo buscado es un artista, toda su discografía; si no, los discos que encajan.
export async function explorar(q) {
  const nq = norm(q), sinThe = s => s.replace(/^the /, '');
  const [artistas, sueltos] = await Promise.all([
    pedir(`search?media=music&entity=musicArtist&country=ES&limit=5&term=${encodeURIComponent(q)}`).catch(() => []),
    pedir(`search?media=music&entity=album&country=ES&limit=60&term=${encodeURIComponent(q)}`),
  ]);
  const quien = artistas.find(x => sinThe(norm(x.artistName)) === sinThe(nq));
  let rs = sueltos;
  if (quien) {
    const suyos = await pedir(`lookup?id=${quien.artistId}&entity=album&country=ES&limit=200`).catch(() => []);
    rs = [...suyos, ...sueltos.filter(x => x.artistId === quien.artistId)];
  }
  const vistos = new Map();
  for (const x of rs) {
    if (!x.collectionId || !x.artworkUrl100 || basura.test(`${x.collectionName} ${x.artistName}`)) continue;
    const d = album(x), k = norm(d.t) + '|' + norm(d.a), otro = vistos.get(k);
    if (!otro) vistos.set(k, d); // de varias ediciones, la de título más corto y el año más antiguo
    else vistos.set(k, { ...(d.t.length < otro.t.length ? d : otro), y: Math.min(d.y || 9999, otro.y || 9999) });
  }
  const r = [...vistos.values()];
  if (quien) r.sort((a, b) => (b.y || 0) - (a.y || 0));
  return { artista: quien?.artistName || '', r };
}

// Bandas sonoras de películas, series y musicales: se buscan por el título del disco, en varias tiendas.
// Deezer, segundo catálogo. Sus discos llevan cid 'dz123'.
async function dz(ruta) {
  const x = await (await fetch('https://api.deezer.com/' + ruta, { signal: AbortSignal.timeout(6000) })).json();
  if (x.error) throw new Error('deezer ' + x.error.message); return x;
}
async function dzCine(q) {
  const rs = await Promise.all([`album:"${q}"`, q + ' soundtrack', q + ' banda sonora'].map(t => dz('search/album?limit=60&q=' + encodeURIComponent(t)).then(x => x.data || []).catch(() => [])));
  return rs.flat().filter(x => x.cover_big).map(x => ({ cid: 'dz' + x.id, t: x.title, a: x.artist?.name || '', y: null, p: x.cover_big, n: x.nb_tracks || 0, tipo: x.record_type === 'single' ? 'single' : x.record_type === 'ep' ? 'ep' : 'disco', g: x.genre_id }));
}
async function dzPistas(id) {
  const d = await dz('album/' + id);
  return { t: d.title, a: d.artist?.name || '', y: Number(String(d.release_date).slice(0, 4)) || null, r: (d.tracks?.data || []).map((x, i) => ({ n: x.title, a: x.artist?.name || '', d: 1, i: i + 1, s: x.duration || 0, u: x.preview || '' })) };
}
const esCine = /soundtrack|motion picture|banda sonora|\bb\.?s\.?o\b|broadway|cast recording|\bcast\b|(music|songs|score) (from|inspired)|original score|musical|the movie|television|\bfilm\b/i;
const VARIOS = /^(varios( artistas)?|various( artists)?|v\.?a\.?)$/i;
const limpio = t => t.replace(/\s*[([][^)\]]*(soundtrack|motion picture|banda sonora|music from|songs from)[^)\]]*[)\]]/gi, '').replace(/\s*[-:]?\s*(the )?(original|official|music from the)( motion picture)?( original)? soundtrack$/i, '').trim() || t;
export async function cine(q) {
  const nq = norm(q).replace(/\b(banda sonora|bso|soundtrack|pelicula|la pelicula|the movie|disco de)\b/g, ' ').replace(/ +/g, ' ').trim(); if (nq.length < 2) return [];
  const term = encodeURIComponent(nq), pals = nq.split(' ');
  const tandas = await Promise.all([
    `search?media=music&entity=album&attribute=albumTerm&country=ES&limit=150&term=${term}`,
    `search?media=music&entity=album&attribute=albumTerm&country=US&limit=150&term=${term}`,
    `search?media=music&entity=album&country=US&limit=50&term=${encodeURIComponent(nq + ' soundtrack')}`,
    `search?media=music&entity=album&attribute=albumTerm&country=GB&limit=150&term=${term}`,
  ].map(u => pedir(u).catch(() => null)).concat(dzCine(nq)));
  const deDz = tandas.pop();
  if (tandas.every(x => !x)) throw new Error('itunes');
  const vistos = new Map();
  const cands = tandas.flatMap(y => y || []).filter(x => x.collectionId && x.artworkUrl100 && (/soundtrack|banda|musical/i.test(x.primaryGenreName || '') || esCine.test(x.collectionName))).map(album)
    .concat(deDz.filter(x => x.g === 173 || esCine.test(x.t)));
  for (const d of cands) {
    if (basura.test(`${d.t} ${d.a}`)) continue;
    const nt = norm(limpio(d.t)), hay = norm(d.t).split(' ');
    if (d.tipo !== 'disco' || !pals.every(w => hay.includes(w) || nt.includes(w))) continue;
    const va = VARIOS.test(d.a);
    d.puntos = (nt === nq ? 6 : nt.startsWith(nq + ' ') ? 3 : 0) + (/motion picture|banda sonora|the movie|original soundtrack/i.test(d.t) ? 2 : 0) + (va ? 2 : 0) - (/live|concert|karaoke|kids|inspired|piano|orchestra/i.test(d.t + d.a) ? 3 : 0) - (d.n < 6 ? 2 : 0);
    d.t = limpio(d.t); if (va) d.a = 'Varios artistas'; d.cine = 1;
    const k = norm(d.t) + '|' + norm(d.a), otro = [...vistos.values()].find(o => (o.k === k && (o.y === d.y || !d.y)) || (!d.y && o.n === d.n && norm(o.t) === norm(d.t) && norm(o.a).replace(/^the /, '') === norm(d.a).replace(/^the /, '')));
    if (!otro) vistos.set(d.cid, { ...d, k }); else if (d.y && otro.puntos < d.puntos) { vistos.delete(otro.cid); vistos.set(d.cid, { ...d, k }); }
  }
  const r = [...vistos.values()].sort((a, b) => b.puntos - a.puntos || (a.y || 9999) - (b.y || 9999)).slice(0, 40);
  await Promise.all(r.filter(d => !d.y).slice(0, 15).map(async d => { try { d.y = (await dzPistas(d.cid.slice(2))).y; } catch {} }));
  return r.map(({ k, g, ...d }) => d);
}

export async function porId(cid) {
  if (/^dz/.test(cid)) { const d = await dz('album/' + String(cid).slice(2)); return { cid, t: d.title, a: d.artist?.name || '', y: Number(String(d.release_date).slice(0, 4)) || null, p: d.cover_big }; }
  for (const pais of ['ES', 'US']) {
    const x = (await pedir(`lookup?id=${cid}&country=${pais}`)).find(y => y.collectionId && y.artworkUrl100);
    if (x) return album(x);
  }
  return null;
}
