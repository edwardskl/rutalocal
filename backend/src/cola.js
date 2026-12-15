// Cola de trabajos en PostgreSQL (Fase 6).
//
// En lugar de mandar un correo DENTRO de la petición HTTP (lento, y si Gmail falla se pierde),
// guardamos una fila en la tabla "trabajos" y un proceso aparte (el worker) la ejecuta.
//
// Ventaja de que la cola esté en Postgres: puedes encolar DENTRO de la misma transacción
// que guarda los datos. Si el registro del usuario falla, el correo tampoco se encola.
import * as db from './db.js';

export const MAX_INTENTOS = 5;

/**
 * @param {string} tipo      ej. 'enviar_correo' o 'avisar_slack'
 * @param {object} payload   datos que necesita el trabajo
 * @param {object} conexion  opcional: una transacción (tx) para encolar dentro de ella
 */
export async function encolar(tipo, payload, conexion = db) {
  await conexion.query('INSERT INTO trabajos (tipo, payload) VALUES ($1, $2)', [tipo, JSON.stringify(payload)]);
}

/**
 * Toma UN trabajo pendiente, lo ejecuta y lo marca como hecho o con error.
 * Devuelve el trabajo procesado, o null si no había nada que hacer.
 *
 * FOR UPDATE SKIP LOCKED es la magia: bloquea la fila elegida, y si otro worker
 * está tomando trabajos al mismo tiempo, se salta las filas bloqueadas en vez de esperar.
 * Así puedes correr varios workers sin que dos ejecuten el mismo trabajo.
 */
export async function procesarSiguiente(manejadores) {
  return db.transaction(async (tx) => {
    const { rows } = await tx.query(`
      SELECT id::text AS id, tipo, payload, intentos
      FROM trabajos
      WHERE estado = 'pendiente' AND ejecutar_en <= now()
      ORDER BY id
      FOR UPDATE SKIP LOCKED
      LIMIT 1`);
    const trabajo = rows[0];
    if (!trabajo) return null;

    try {
      const manejador = manejadores[trabajo.tipo];
      if (!manejador) throw new Error(`No hay manejador para el tipo "${trabajo.tipo}"`);
      await manejador(trabajo.payload);
      await tx.query(
        `UPDATE trabajos SET estado = 'hecho', intentos = intentos + 1, actualizado_en = now() WHERE id = $1`,
        [trabajo.id],
      );
      return { ...trabajo, estado: 'hecho' };
    } catch (error) {
      const intentos = trabajo.intentos + 1;
      const estado = intentos >= MAX_INTENTOS ? 'error' : 'pendiente';
      // Espera exponencial: 20s, 40s, 80s, 160s... entre reintentos
      const esperaSegundos = 10 * 2 ** intentos;
      await tx.query(
        `UPDATE trabajos
         SET estado = $2, intentos = $3, ultimo_error = $4,
             ejecutar_en = now() + ($5::int * interval '1 second'), actualizado_en = now()
         WHERE id = $1`,
        [trabajo.id, estado, intentos, String(error.message).slice(0, 500), esperaSegundos],
      );
      console.error(`✖ trabajo ${trabajo.id} (${trabajo.tipo}) falló [intento ${intentos}]: ${error.message}`);
      return { ...trabajo, estado, error: error.message };
    }
  });
}

/** Bucle del worker: procesa trabajos mientras haya; si no hay, espera un poco. */
export function iniciarWorker(manejadores, { intervaloMs = 2000 } = {}) {
  let activo = true;
  let temporizador;

  async function ciclo() {
    if (!activo) return;
    try {
      while (activo && (await procesarSiguiente(manejadores))) {
        // seguimos mientras haya trabajos
      }
    } catch (error) {
      console.error('✖ error en el worker:', error.message);
    }
    if (activo) temporizador = setTimeout(ciclo, intervaloMs);
  }

  ciclo();
  return () => {
    activo = false;
    clearTimeout(temporizador);
  };
}
