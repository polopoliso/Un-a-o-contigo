# Mundillo

Tycoon de toques: haces girar un planeta 3D y sus negocios ganan dinero según la velocidad.

- `js/datos.js`: negocios, precios, cartas, combos, mundos y logros. Aquí se cambia el contenido.
- `js/motor.js`: reglas y matemáticas (no toca la pantalla).
- `js/escena.js` y `js/modelos.js`: gráficos 3D.
- `js/juego.js` y `js/ui.js`: bucle del juego y pantallas.
- `api/`: cuentas, guardado y amigos. Usa Vercel Blob con un tope mensual de escrituras.

Variables: `MUNDILLO_SECRETO`, `BLOB_READ_WRITE_TOKEN`.
