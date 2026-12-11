// Conexión a PostgreSQL (fase 2). La URL viene de una variable de entorno,
// nunca escrita directamente en el código.
import pg from 'pg';

export const pool = new pg.Pool({ connectionString: process.env.DATABASE_URL });
