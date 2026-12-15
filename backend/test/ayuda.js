// Utilidades para los tests. Cada archivo de test corre en su propio proceso con
// su propia base de datos PostgreSQL en memoria (PGlite), así que no se pisan entre sí.
import Stripe from 'stripe';

process.env.NODE_ENV = 'test';
process.env.DATABASE_URL = 'pglite://memoria';
process.env.JWT_SECRET = 'secreto-de-test';
process.env.STRIPE_SECRET_KEY = 'sk_test_falsa';
process.env.STRIPE_WEBHOOK_SECRET = 'whsec_test_falso';
delete process.env.MONGO_URL;

/** Arranca la app en un puerto libre y devuelve funciones para hacerle peticiones. */
export async function iniciarServidor() {
  const { crearApp } = await import('../src/app.js');
  const { migrar } = await import('../src/migrar.js');
  const db = await import('../src/db.js');
  await migrar({ silencioso: true });

  const servidor = crearApp().listen(0);
  await new Promise((resolver) => servidor.once('listening', resolver));
  const base = `http://localhost:${servidor.address().port}`;

  /** Hace una petición y devuelve { status, headers, body }. */
  async function pedir(ruta, { method = 'GET', body, cookie, headers = {} } = {}) {
    const respuesta = await fetch(base + ruta, {
      method,
      headers: {
        ...(body !== undefined && typeof body !== 'string' ? { 'Content-Type': 'application/json' } : {}),
        ...(cookie ? { Cookie: cookie } : {}),
        ...headers,
      },
      body: body === undefined ? undefined : typeof body === 'string' ? body : JSON.stringify(body),
    });
    const texto = await respuesta.text();
    let datos = texto;
    try {
      datos = texto ? JSON.parse(texto) : null;
    } catch {
      // no era JSON (por ejemplo, HTML del panel admin)
    }
    return { status: respuesta.status, headers: respuesta.headers, body: datos };
  }

  /** Registra un usuario y devuelve la cookie de sesión lista para usar. */
  async function registrar(email, idioma = 'es') {
    const r = await pedir('/api/auth/registro', { method: 'POST', body: { email, password: 'contrasena123', idioma } });
    const cookie = r.headers.get('set-cookie').split(';')[0];
    return { cookie, usuario: r.body };
  }

  async function cerrar() {
    await new Promise((resolver) => servidor.close(resolver));
    await db.cerrar();
  }

  return { pedir, registrar, cerrar, db };
}

/** Firma un evento falso igual que lo haría Stripe, para probar el webhook. */
export function firmarEventoStripe(evento) {
  const payload = JSON.stringify(evento);
  const firma = Stripe.webhooks.generateTestHeaderString({ payload, secret: process.env.STRIPE_WEBHOOK_SECRET });
  return { payload, firma };
}
