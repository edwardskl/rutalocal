// Mini sistema de migraciones: aplica en orden los .sql de /migrations
// que todavía no estén registrados en la tabla schema_migrations.
import fs from 'node:fs/promises';
import path from 'node:path';
import { pool } from './db.js';

const dir = path.resolve(import.meta.dirname, '../migrations');

await pool.query(`CREATE TABLE IF NOT EXISTS schema_migrations (
  nombre TEXT PRIMARY KEY, aplicada_en TIMESTAMPTZ DEFAULT now())`);

const { rows } = await pool.query('SELECT nombre FROM schema_migrations');
const aplicadas = new Set(rows.map((r) => r.nombre));

for (const archivo of (await fs.readdir(dir)).filter((f) => f.endsWith('.sql')).sort()) {
  if (aplicadas.has(archivo)) continue;
  const sql = await fs.readFile(path.join(dir, archivo), 'utf8');
  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    await client.query(sql);
    await client.query('INSERT INTO schema_migrations (nombre) VALUES ($1)', [archivo]);
    await client.query('COMMIT');
    console.log(`✔ ${archivo}`);
  } catch (e) {
    await client.query('ROLLBACK');
    throw e;
  } finally {
    client.release();
  }
}
await pool.end();
