// Mini sistema de migraciones: aplica en orden los .sql de /migrations que todavía
// no estén registrados en la tabla schema_migrations. Cada archivo corre en una transacción.
// Regla de oro: NUNCA edites una migración que ya se aplicó; crea una nueva (005_..., 006_...).
import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import * as db from './db.js';

const DIR = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../migrations');

export async function migrar({ silencioso = false } = {}) {
  await db.exec(`CREATE TABLE IF NOT EXISTS schema_migrations (
    nombre TEXT PRIMARY KEY,
    aplicada_en TIMESTAMPTZ NOT NULL DEFAULT now()
  )`);

  const { rows } = await db.query('SELECT nombre FROM schema_migrations');
  const aplicadas = new Set(rows.map((r) => r.nombre));
  const archivos = (await fs.readdir(DIR)).filter((f) => f.endsWith('.sql')).sort();

  for (const archivo of archivos) {
    if (aplicadas.has(archivo)) continue;
    const sql = await fs.readFile(path.join(DIR, archivo), 'utf8');
    await db.transaction(async (tx) => {
      await tx.exec(sql);
      await tx.query('INSERT INTO schema_migrations (nombre) VALUES ($1)', [archivo]);
    });
    if (!silencioso) console.log(`✔ migración aplicada: ${archivo}`);
  }
}
