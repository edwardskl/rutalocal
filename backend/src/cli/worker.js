// npm run worker: proceso aparte que ejecuta los trabajos de la cola (correos, Slack...).
// Solo con Postgres real. Con PGlite el worker ya corre dentro del servidor (ver index.js).
import * as db from '../db.js';
import { iniciarWorker } from '../cola.js';
import { manejadores } from '../trabajos.js';

if (db.usaPglite()) {
  console.error('Con PGlite el worker ya corre dentro del servidor (npm run dev). No hace falta este proceso.');
  process.exit(1);
}

const detener = iniciarWorker(manejadores);
console.log('⚙️  Worker esperando trabajos...');

for (const senal of ['SIGINT', 'SIGTERM']) {
  process.once(senal, async () => {
    detener();
    await db.cerrar();
    process.exit(0);
  });
}
