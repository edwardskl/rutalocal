// Acceso a PostgreSQL. Según DATABASE_URL usamos uno de dos "motores":
//
//   postgres://usuario:pass@host:5432/db  → un servidor PostgreSQL real (Docker, EC2, CI)
//   pglite://./.pgdata                    → PostgreSQL embebido (PGlite) guardado en la carpeta .pgdata
//   pglite://memoria                      → PostgreSQL embebido que vive solo en memoria (tests)
//
// PGlite es PostgreSQL de verdad compilado a WebAssembly: el SQL que escribas funciona igual
// en los dos. Sirve para programar sin instalar Docker. Ojo: solo UN proceso puede abrir la carpeta
// .pgdata a la vez (por eso, con PGlite, el worker corre dentro del mismo proceso del servidor).
//
// El resto del código solo usa estas funciones: query, exec, transaction, cerrar.
import path from 'node:path';
import pg from 'pg';
import { config, RAIZ_PROYECTO } from './config.js';

let motorPromesa;

function motor() {
  motorPromesa ??= crearMotor(config.databaseUrl);
  return motorPromesa;
}

export function usaPglite() {
  return config.databaseUrl.startsWith('pglite://');
}

async function crearMotor(url) {
  if (url.startsWith('pglite://')) {
    const { PGlite } = await import('@electric-sql/pglite');
    const ruta = url.slice('pglite://'.length);
    const db = ruta === 'memoria' ? await PGlite.create() : await PGlite.create(path.resolve(RAIZ_PROYECTO, 'backend', ruta));
    const adaptar = (con) => ({
      query: async (sql, params = []) => {
        const r = await con.query(sql, params);
        return { rows: r.rows, rowCount: r.affectedRows ?? r.rows.length };
      },
      exec: (sql) => con.exec(sql),
    });
    return {
      ...adaptar(db),
      transaction: (fn) => db.transaction((tx) => fn(adaptar(tx))),
      cerrar: () => db.close(),
    };
  }

  const pool = new pg.Pool({ connectionString: url });
  return {
    query: (sql, params) => pool.query(sql, params),
    exec: (sql) => pool.query(sql),
    async transaction(fn) {
      const cliente = await pool.connect();
      try {
        await cliente.query('BEGIN');
        const resultado = await fn({ query: (s, p) => cliente.query(s, p), exec: (s) => cliente.query(s) });
        await cliente.query('COMMIT');
        return resultado;
      } catch (error) {
        await cliente.query('ROLLBACK');
        throw error;
      } finally {
        cliente.release();
      }
    },
    cerrar: () => pool.end(),
  };
}

/** Ejecuta una consulta con parámetros ($1, $2...). NUNCA metas datos del usuario concatenando strings. */
export async function query(sql, params) {
  return (await motor()).query(sql, params);
}

/** Ejecuta varias sentencias SQL sin parámetros (para migraciones). */
export async function exec(sql) {
  return (await motor()).exec(sql);
}

/**
 * Ejecuta fn dentro de una transacción: o se guarda todo, o nada (ROLLBACK si hay error).
 * fn recibe un objeto con .query y .exec que corren DENTRO de la transacción.
 */
export async function transaction(fn) {
  return (await motor()).transaction(fn);
}

export async function cerrar() {
  if (!motorPromesa) return;
  const m = await motorPromesa;
  motorPromesa = undefined;
  await m.cerrar();
}
