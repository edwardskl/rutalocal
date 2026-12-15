// npm run resumen-semanal: lo ejecuta cron cada lunes (ver scripts/crontab.example).
// Ojo con PGlite: apaga el servidor antes de correrlo (solo un proceso puede abrir la base).
import * as db from '../db.js';
import { encolarResumenesSemanales } from '../resumen.js';

const total = await encolarResumenesSemanales();
await db.cerrar();
console.log(`📬 Se encolaron ${total} resúmenes semanales`);
