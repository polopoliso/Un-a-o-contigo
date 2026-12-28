// Enlaces exactos a Spotify. Hace falta SPOTIFY_ID y SPOTIFY_SECRET (app propia en developer.spotify.com).
// Sin esas claves, o si algo falla, la web enlaza a la búsqueda de cada canción.
const norm = s => String(s || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/\(.*?\)|\[.*?\]| - .*$/g, '').replace(/&/g, 'and').replace(/[^a-z0-9]+/g, '');
let ficha = null;
async function token() {
  if (ficha && ficha.hasta > Date.now()) return ficha.t;
  const r = await fetch('https://accounts.spotify.com/api/token', {
    method: 'POST', signal: AbortSignal.timeout(5000),
    headers: { 'content-type': 'application/x-www-form-urlencoded', authorization: 'Basic ' + Buffer.from(`${process.env.SPOTIFY_ID}:${process.env.SPOTIFY_SECRET}`).toString('base64') },
    body: 'grant_type=client_credentials',
  });
  if (!r.ok) throw new Error('spotify token ' + r.status);
  const j = await r.json(); ficha = { t: j.access_token, hasta: Date.now() + (j.expires_in - 60) * 1000 }; return ficha.t;
}
async function pedir(ruta) {
  const r = await fetch('https://api.spotify.com/v1/' + ruta, { signal: AbortSignal.timeout(5000), headers: { authorization: 'Bearer ' + await token() } });
  if (!r.ok) throw new Error('spotify ' + r.status);
  return r.json();
}
export const hayClaves = () => !!(process.env.SPOTIFY_ID && process.env.SPOTIFY_SECRET);

export async function enSpotify(titulo, artista, canciones) {
  const q = encodeURIComponent(`${titulo.replace(/\(.*?\)/g, '')} ${artista}`);
  const { albums } = await pedir(`search?type=album&market=ES&limit=10&q=${q}`);
  const na = norm(artista), nt = norm(titulo);
  const disco = albums.items.filter(Boolean).map(x => {
    const ar = x.artists.some(y => norm(y.name) === na) ? 2 : 0, t = norm(x.name);
    return { x, n: !ar && !/variousartists|variosartistas|cast/.test(na) ? -1 : ar + (t === nt ? 3 : t.includes(nt) || nt.includes(t) ? 1 : -5) + (x.total_tracks === canciones.length ? 1 : 0) };
  }).filter(o => o.n > 0).sort((a, b) => b.n - a.n)[0]?.x;
  if (!disco) return null;
  const { items } = await pedir(`albums/${disco.id}/tracks?market=ES&limit=50`);
  const por = new Map(items.map(t => [norm(t.name), t.id]));
  return { disco: `https://open.spotify.com/album/${disco.id}`, canciones: canciones.map(c => por.has(norm(c)) ? `https://open.spotify.com/track/${por.get(norm(c))}` : '') };
}
