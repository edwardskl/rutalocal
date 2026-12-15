// Datos de ejemplo para desarrollo: si la tabla de negocios está vacía, la llenamos.
import * as db from './db.js';

const NEGOCIOS = [
  ['Café de Edward', 'cafe', 'El mejor café de la colonia.', 19.4326, -99.1332],
  ['Tacos El Güero', 'restaurante', 'Tacos al pastor hasta las 2 a.m.', 19.4204, -99.1619],
  ['Panadería La Espiga', 'tienda', 'Pan dulce recién horneado.', 19.4142, -99.1716],
  ['Ferretería Don Pepe', 'servicios', 'Llaves, plomería y más.', 19.4285, -99.1438],
  ['Librería El Sótano', 'tienda', 'Libros nuevos y usados.', 19.4361, -99.1415],
  ['Café Avellaneda', 'cafe', 'Café de especialidad.', 19.3497, -99.1622],
];

export async function sembrarSiVacio() {
  const { rows } = await db.query('SELECT count(*)::int AS total FROM negocios');
  if (rows[0].total > 0) return;
  for (const [nombre, categoria, descripcion, lat, lng] of NEGOCIOS) {
    await db.query('INSERT INTO negocios (nombre, categoria, descripcion, lat, lng) VALUES ($1, $2, $3, $4, $5)', [
      nombre,
      categoria,
      descripcion,
      lat,
      lng,
    ]);
  }
  console.log(`🌱 Se crearon ${NEGOCIOS.length} negocios de ejemplo`);
}
