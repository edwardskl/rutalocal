// Punto de entrada del servidor. Empieza a leer aquí.
import { crearApp } from './app.js';
import { config } from './config.js';
import * as db from './db.js';
import { migrar } from './migrar.js';
import { sembrarSiVacio } from './semilla.js';
import { iniciarWorker } from './cola.js';
import { manejadores } from './trabajos.js';
import { desconectarMongo } from './mongo.js';

// En desarrollo aplicamos migraciones y datos de ejemplo al arrancar.
// En producción las corre scripts/deploy.sh (npm run migrate) ANTES de reiniciar el servidor.
if (!config.esProduccion) {
  await migrar();
  await sembrarSiVacio();
}

// Con PGlite solo un proceso puede abrir la base de datos, así que el worker corre aquí mismo.
// Con Postgres real (Docker/EC2) el worker es un proceso aparte: npm run worker
const workerAqui = db.usaPglite() || process.env.WORKER_EN_PROCESO === 'true';
const detenerWorker = workerAqui ? iniciarWorker(manejadores) : null;

const servidor = crearApp().listen(config.puerto, () => {
  console.log(`📍 RutaLocal escuchando en http://localhost:${config.puerto} (${config.entorno})`);
  if (workerAqui) console.log('⚙️  Worker de la cola corriendo dentro del servidor');
});

// Apagado ordenado: Docker manda SIGTERM al detener el contenedor, y Ctrl+C manda SIGINT.
// Terminamos las peticiones en curso y cerramos la base de datos antes de salir.
for (const senal of ['SIGINT', 'SIGTERM']) {
  process.once(senal, () => {
    console.log(`\n${senal} recibido, apagando...`);
    detenerWorker?.();
    servidor.close(async () => {
      await Promise.all([db.cerrar(), desconectarMongo()]);
      process.exit(0);
    });
  });
}
