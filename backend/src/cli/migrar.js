// npm run migrate: aplica las migraciones pendientes y termina.
import { migrar } from '../migrar.js';
import * as db from '../db.js';

await migrar();
await db.cerrar();
console.log('Migraciones al día.');
