// Punto de entrada del backend. Empieza aquí.
import express from 'express';
import { negociosRouter } from './routes/negocios.js';

const app = express();
app.use(express.json()); // Permite leer JSON en req.body

// Ejemplo de HTTP headers: añadimos uno propio a todas las respuestas
app.use((req, res, next) => {
  res.set('X-App', 'RutaLocal');
  console.log(`${req.method} ${req.url}`);
  next();
});

// 200 OK: el servidor está vivo
app.get('/health', (req, res) => {
  res.status(200).json({ ok: true, env: process.env.NODE_ENV ?? 'development' });
});

app.use('/api/negocios', negociosRouter);

// 404 Not Found: ninguna ruta coincidió
app.use((req, res) => res.status(404).json({ error: 'No encontrado' }));

// 500 Internal Server Error: algo falló en nuestro código
app.use((err, req, res, next) => {
  console.error(err);
  res.status(500).json({ error: 'Error interno' });
});

const port = process.env.PORT ?? 3000;
app.listen(port, () => console.log(`RutaLocal escuchando en http://localhost:${port}`));
