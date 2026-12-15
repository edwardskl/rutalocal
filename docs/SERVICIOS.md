# Configurar los servicios externos

Todos tienen un plan gratuito. Cada valor que obtengas va en tu archivo `.env`, nunca en el código.
Después de editar `.env`, reinicia el backend.

## Gmail: envío de correos (Fase 6)

Gmail no deja usar tu contraseña normal desde un programa. Necesitas una **contraseña de aplicación**:

1. Entra a myaccount.google.com → **Seguridad** → activa la **Verificación en 2 pasos**.
2. Busca **Contraseñas de aplicaciones**, crea una llamada "RutaLocal" y copia las 16 letras.
3. En `.env`:
   ```
   SMTP_USER=tucorreo@gmail.com
   SMTP_PASS=abcdefghijklmnop
   ```
4. Regístrate en la app con otro correo tuyo: te debe llegar el de bienvenida.

> Gmail sirve para aprender (límite de ~500 correos al día). En una empresa se usan servicios como Amazon SES, Resend o Postmark.

## Stripe: pagos en modo prueba (Fase 7)

1. Crea una cuenta en stripe.com. **No necesitas activar la cuenta**: quédate en modo de prueba (*test mode*).
2. **Developers → API keys** → copia la *Secret key* (empieza con `sk_test_`) a `STRIPE_SECRET_KEY`.
3. Instala **Stripe CLI** (en Windows: `winget install Stripe.StripeCLI`) y corre:
   ```
   stripe login
   stripe listen --forward-to localhost:3000/api/webhooks/stripe
   ```
   Te muestra un `whsec_...`: cópialo a `STRIPE_WEBHOOK_SECRET`. Deja esa terminal abierta.
4. En la app, ve a **Mis negocios → Destacar** y paga con la tarjeta `4242 4242 4242 4242`, cualquier fecha futura y cualquier CVC.
5. En la terminal de `stripe listen` verás llegar `checkout.session.completed → 200`, y tu negocio aparecerá con ⭐.

Otras tarjetas de prueba: `4000 0000 0000 0002` (rechazada) y `4000 0025 0000 3155` (pide autenticación 3D Secure).

En el servidor (staging), en lugar de `stripe listen` crea un endpoint en **Developers → Webhooks** apuntando a `https://TU_DOMINIO/api/webhooks/stripe` con el evento `checkout.session.completed`.

## Slack: avisos al equipo (Fase 7)

1. Crea un workspace gratis en slack.com (por ejemplo, "rutalocal-dev") con un canal `#ventas`.
2. Ve a api.slack.com/apps → **Create New App → From scratch**.
3. **Incoming Webhooks** → actívalo → **Add New Webhook to Workspace** → elige `#ventas`.
4. Copia la URL (`https://hooks.slack.com/services/...`) a `SLACK_WEBHOOK_URL`.
5. Haz un pago de prueba: llega "💰 Nuevo negocio destacado" al canal.

> La URL del webhook ES un secreto: quien la tenga puede escribir en tu canal.

## MongoDB: reseñas (Fase 5)

Elige una opción:

- **Con Docker:** `docker compose up -d mongo` y `MONGO_URL=mongodb://localhost:27017/rutalocal`
- **Sin Docker:** crea un cluster gratis (M0) en mongodb.com/atlas. En **Network Access** agrega tu IP, crea un usuario y copia el *connection string* a `MONGO_URL`.

Para ver tus datos, instala **MongoDB Compass**.
