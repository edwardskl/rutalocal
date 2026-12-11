// CRUD de negocios. En la fase 1 los datos viven en memoria;
// en la fase 2 los moverás a PostgreSQL (ver src/db.js).
import { Router } from 'express';

export const negociosRouter = Router();

const negocios = [
  { id: 1, nombre: 'Café de Edward', lat: 19.4326, lng: -99.1332 },
];
let siguienteId = 2;

negociosRouter.get('/', (req, res) => {
  res.json(negocios); // 200 por defecto
});

negociosRouter.get('/:id', (req, res) => {
  const negocio = negocios.find((n) => n.id === Number(req.params.id));
  if (!negocio) return res.status(404).json({ error: 'Negocio no existe' });
  res.json(negocio);
});

negociosRouter.post('/', (req, res) => {
  const { nombre, lat, lng } = req.body;
  // 400 Bad Request: el cliente mandó datos inválidos
  if (!nombre || typeof lat !== 'number' || typeof lng !== 'number') {
    return res.status(400).json({ error: 'nombre, lat y lng son obligatorios' });
  }
  const nuevo = { id: siguienteId++, nombre, lat, lng };
  negocios.push(nuevo);
  res.status(201).location(`/api/negocios/${nuevo.id}`).json(nuevo); // 201 Created
});

// EJERCICIO: implementa PUT /:id (200 o 404) y DELETE /:id (204 No Content o 404)
