// Toda la configuración sale de variables de entorno (ENV).
// En tu computadora vienen del archivo .env (en la raíz del proyecto);
// en Docker, EC2 o GitHub Actions vienen del sistema. El código nunca lleva secretos escritos.
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import dotenv from 'dotenv';

export const RAIZ_PROYECTO = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');

// En los tests NO leemos tu .env, para no mandar correos reales ni tocar tu base de datos.
if (process.env.NODE_ENV !== 'test') {
  dotenv.config({ path: path.join(RAIZ_PROYECTO, '.env') });
}

const entorno = process.env.NODE_ENV ?? 'development';
const esProduccion = entorno === 'production';

function secreto(nombre, valorDesarrollo) {
  const valor = process.env[nombre];
  if (valor) return valor;
  if (esProduccion) throw new Error(`Falta la variable de entorno obligatoria ${nombre}`);
  return valorDesarrollo;
}

export const config = {
  entorno,
  esProduccion,
  puerto: Number(process.env.PORT ?? 3000),
  // URL donde la gente abre la app (para links en correos y para volver de Stripe)
  urlPublica: process.env.PUBLIC_URL ?? 'http://localhost:5173',

  databaseUrl: process.env.DATABASE_URL ?? 'pglite://./.pgdata',
  mongoUrl: process.env.MONGO_URL || null,

  jwtSecret: secreto('JWT_SECRET', 'secreto-solo-para-desarrollo'),

  stripe: {
    claveSecreta: process.env.STRIPE_SECRET_KEY || null,
    secretoWebhook: process.env.STRIPE_WEBHOOK_SECRET || null,
    precioDestacadoCentavos: Number(process.env.PRECIO_DESTACADO_CENTAVOS ?? 9900),
    moneda: process.env.STRIPE_MONEDA ?? 'mxn',
  },

  s3: {
    region: process.env.AWS_REGION ?? 'us-east-1',
    bucket: process.env.S3_BUCKET || null,
  },

  smtp: {
    usuario: process.env.SMTP_USER || null,
    password: process.env.SMTP_PASS || null,
  },

  slackWebhookUrl: process.env.SLACK_WEBHOOK_URL || null,
};
