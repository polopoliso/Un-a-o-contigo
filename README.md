# Los vinilos de Ceci
Web para llevar la colección de vinilos: los que tiene en casa, los pendientes y la carpeta de regalos.

- `index.html`, `app.js`: la web. `api/`: guardado compartido (Vercel Blob) y buscador de discos (iTunes).
- `api/_altas.js`: tandas de discos que se añaden solas una única vez, cada una con su id.
- Variables: `BLOB_READ_WRITE_TOKEN` (la crea Vercel) y `APP_CODE` (código para poder hacer cambios).
