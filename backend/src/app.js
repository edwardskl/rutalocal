// Arma la aplicación Express. Está separada de index.js para que los tests
// puedan crear la app sin dejar un servidor escuchando para siempre.
import fs from 'node:fs';
import path from 'node:path';
import express from 'express';
import cookieParser from 'cookie-parser';
import * as db from './db.js';
import { config, RAIZ_PROYECTO } from './config.js';
import { leerSesion } from './middleware/sesion.js';
import { authRouter } from './routes/auth.js';
import { negociosRouter } from './routes/negocios.js';
import { pagosRouter } from './routes/pagos.js';
import { subidasRouter } from './routes/subidas.js';
import { webhooksRouter } from './routes/webhooks.js';
import { adminRouter } from './routes/admin.js';

export function crearApp() {
  const app = express();

  // HTTP headers: no le digas al mundo qué tecnología usas (Express pone "X-Powered-By: Express")
  app.disable('x-powered-by');
  // En producción estaremos detrás de un proxy (Caddy/Nginx): confiamos en sus headers X-Forwarded-*
  app.set('trust proxy', 1);

  if (config.entorno !== 'test') app.use(registrarPeticiones);
  app.use((req, res, next) => {
    res.set('X-App', 'RutaLocal'); // un header propio, para verlo en DevTools
    next();
  });

  // Los webhooks van ANTES de express.json(): Stripe necesita el cuerpo crudo para verificar la firma
  app.use('/api/webhooks', webhooksRouter);

  app.use(express.json({ limit: '100kb' })); // convierte el cuerpo JSON en req.body
  app.use(cookieParser()); // convierte el header Cookie en req.cookies
  app.use(leerSesion); // deja req.usuario si hay una cookie de sesión válida

  // 200 si todo bien, 503 Service Unavailable si la base de datos no responde.
  // Los balanceadores de carga y los scripts de deploy usan esto para saber si el servidor está sano.
  app.get('/health', async (req, res) => {
    try {
      await db.query('SELECT 1');
      res.json({ ok: true, entorno: config.entorno });
    } catch {
      res.status(503).json({ ok: false, error: 'Base de datos no disponible' });
    }
  });

  app.use('/api/auth', authRouter);
  app.use('/api/negocios', negociosRouter);
  app.use('/api/pagos', pagosRouter);
  app.use('/api/subidas', subidasRouter);
  app.use('/admin', adminRouter);

  // 404 Not Found para cualquier /api/... que no exista
  app.use('/api', (req, res) => res.status(404).json({ error: 'No encontrado' }));

  servirFrontend(app);

  app.use((req, res) => res.status(404).json({ error: 'No encontrado' }));
  app.use(manejarErrores);
  return app;
}

// En producción, el mismo servidor entrega el frontend ya compilado (frontend/dist)
function servirFrontend(app) {
  const dist = path.join(RAIZ_PROYECTO, 'frontend', 'dist');
  if (!fs.existsSync(path.join(dist, 'index.html'))) return;

  app.use(
    express.static(dist, {
      index: false,
      setHeaders(res, archivo) {
        // Los archivos de /assets llevan un hash en el nombre (app-3f9a1c.js): si cambian, cambia el nombre.
        // Por eso el navegador puede guardarlos 1 año sin preguntar ("immutable").
        if (archivo.includes(`${path.sep}assets${path.sep}`)) {
          res.set('Cache-Control', 'public, max-age=31536000, immutable');
        }
      },
    }),
  );
  // Cualquier otra ruta (/login, /mis-negocios...) devuelve index.html y Vue Router decide qué mostrar
  app.use((req, res, next) => {
    if (req.method !== 'GET' || !req.accepts('html')) return next();
    res.set('Cache-Control', 'no-cache'); // index.html siempre fresco, para que apunte a los assets nuevos
    res.sendFile(path.join(dist, 'index.html'));
  });
}

// Una línea por petición. El formato lo puede leer c-tools/logs.c:
// 2026-12-14T18:00:00.000Z GET /api/negocios 200 12ms
function registrarPeticiones(req, res, next) {
  const inicio = performance.now();
  res.on('finish', () => {
    const ms = Math.round(performance.now() - inicio);
    console.log(`${new Date().toISOString()} ${req.method} ${req.originalUrl} ${res.statusCode} ${ms}ms`);
  });
  next();
}

// Express 5 atrapa los errores de funciones async y los manda aquí
// eslint-disable-next-line no-unused-vars
function manejarErrores(err, req, res, next) {
  // Errores de un servicio externo (Stripe, S3...) → 502 Bad Gateway: "el de atrás falló, no tú".
  // Si pasáramos tal cual el 401 de Stripe, el frontend creería que TU sesión es inválida.
  if (err.type?.startsWith?.('Stripe') || err.$metadata) {
    console.error(`✖ servicio externo: ${err.message}`);
    return res.status(502).json({ error: `Error del servicio externo: ${err.message}` });
  }
  const status = err.status ?? err.statusCode ?? 500;
  if (status >= 500 && status !== 503) console.error(err); // 500 Internal Server Error: es culpa nuestra, hay que verlo
  res.status(status).json({ error: status >= 500 && status !== 503 ? 'Error interno del servidor' : err.message });
}
