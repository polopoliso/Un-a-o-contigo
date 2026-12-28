// Tandas de discos. Cada tanda entra una sola vez: para añadir más, pon una nueva con otro id.
// sitio: 'casa' (los tiene) | 'pend' (los quiere). ej: 1 = disco inventado (se quitan de golpe desde la web).
// Campos: t título, a artista, y año, color, fmt lp|2lp|7|box, est 0-4, de (origen), fe (fecha), pr precio, n nota, ganas 1-3, regalo.
const c = (t, a, y, o = {}) => ({ t, a, y, sitio: 'casa', ej: 1, ...o });
const q = (t, a, y, o = {}) => ({ t, a, y, sitio: 'pend', ej: 1, ...o });
export default [
  { id: 'ejemplos-3', cambia_ejemplos: 1, discos: [
    c('Thriller', 'Michael Jackson', 1982, { est: 2, de: 'Mercadillo', fe: '2024-05-12', pr: 18 }),
    c('Off the Wall', 'Michael Jackson', 1979, { est: 3 }),
    c('High School Musical', 'High School Musical Cast', 2006, { color: 'rojo', est: 4, de: 'Regalo de cumpleaños' }),
    c("Short n' Sweet", 'Sabrina Carpenter', 2024, { color: 'azul', est: 4, pr: 32 }),
    c("emails i can't send", 'Sabrina Carpenter', 2022, { est: 4 }),
    c('SOUR', 'Olivia Rodrigo', 2021, { color: 'lila', est: 4, fe: '2025-01-06' }),
    c('GUTS', 'Olivia Rodrigo', 2023, { color: 'lila', est: 4 }),
    c('Messy', 'Olivia Dean', 2023, { est: 4 }),
    c('Definitely Maybe', 'Oasis', 1994, { fmt: '2lp', est: 3 }),
    c('Parachutes', 'Coldplay', 2000, { color: 'amarillo', est: 4 }),
    c('Doo-Wops & Hooligans', 'Bruno Mars', 2010, { est: 3 }),
    c('24K Magic', 'Bruno Mars', 2016, { est: 4 }),
    c('Gold: Greatest Hits', 'ABBA', 1992, { fmt: '2lp', color: 'amarillo', est: 4 }),
    c('Rumours', 'Fleetwood Mac', 1977, { est: 2, de: 'Tienda de segunda mano', pr: 15 }),
    c('Back to Black', 'Amy Winehouse', 2006, { est: 3 }),
    c('A Night at the Opera', 'Queen', 1975, { est: 1, n: 'Tiene un salto en la cara B' }),
    q('The Art of Loving', 'Olivia Dean', 2025, { regalo: 1, ganas: 3 }),
    q("(What's the Story) Morning Glory?", 'Oasis', 1995, { fmt: '2lp', regalo: 1, ganas: 3 }),
    q("Man's Best Friend", 'Sabrina Carpenter', 2025, { regalo: 1, ganas: 2 }),
    q('Bad', 'Michael Jackson', 1987, { ganas: 2 }),
    q('A Rush of Blood to the Head', 'Coldplay', 2002, { ganas: 2 }),
    q('Unorthodox Jukebox', 'Bruno Mars', 2012, { ganas: 1 }),
    q('High School Musical 2', 'High School Musical Cast', 2007, { ganas: 1 }),
  ] },
];
