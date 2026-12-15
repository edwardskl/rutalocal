// Resumen semanal para los dueños (Fase 8, se ejecuta con cron).
// Encola un correo por dueño con sus visitas de la semana y reinicia los contadores.
import * as db from './db.js';
import { encolar } from './cola.js';

export async function encolarResumenesSemanales() {
  return db.transaction(async (tx) => {
    const { rows } = await tx.query(`
      SELECT u.email, u.idioma,
             SUM(n.visitas_semana)::int AS visitas,
             json_agg(json_build_object('nombre', n.nombre, 'visitas', n.visitas_semana)
                      ORDER BY n.visitas_semana DESC) AS detalle
      FROM usuarios u
      JOIN negocios n ON n.usuario_id = u.id
      GROUP BY u.id`);

    for (const r of rows) {
      await encolar(
        'enviar_correo',
        {
          plantilla: 'resumen_semanal',
          para: r.email,
          idioma: r.idioma,
          datos: { email: r.email, visitas: r.visitas, detalle: r.detalle },
        },
        tx,
      );
    }
    await tx.query('UPDATE negocios SET visitas_semana = 0');
    return rows.length;
  });
}
