# El lloro del Quinto

Marcador del Quinto de Nadal: marca los números, ordena los cartones por lo que les falta y avisa del quinto y la plena.

- `index.html`: la página
- `compartir.js`: partida en directo entre móviles
- `api/estado.js`: guarda la partida (Vercel Runtime Cache). Variables: `QUINTO_CODI` (código para marcar) y `QUINTO_NOMS` (JSON cartón → jugador)
- `fotos.js` y `api/foto.js`: subir fotos de cartones; las lee un modelo de visión (Vercel AI Gateway) y no se guardan
- `estadisticas.html` y `api/historial.js`: partidas guardadas en Vercel Blob (`partidas/<inicio>.json`)
