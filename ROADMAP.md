# 🗺️ RutaLocal: ruta de aprendizaje

**El proyecto:** un directorio de negocios locales en un mapa. Cualquier persona ve los negocios.
Los dueños se registran, publican su negocio con foto y pagan para aparecer "Destacados".
El sistema manda correos, avisa al equipo por Slack y respalda la base de datos cada noche.

## Cómo usar este roadmap

La mayor parte del código **ya está escrita y comentada en español**. Tu trabajo en cada fase es:

1. 📖 **Leer** los archivos indicados hasta entender cada línea. Si algo no lo entiendes, investígalo o pregúntalo.
2. 🧪 **Experimentar:** cambia cosas, rómpelas a propósito, pon breakpoints.
3. ✍️ **Hacer** los ejercicios. Están en el código marcados con `EJERCICIO` y en [PENDIENTES.md](PENDIENTES.md).

**Regla de oro:** cada ejercicio en su **rama**, y entra a `main` solo por **Pull Request**.

**Ritmo sugerido:** con 2 horas diarias, de 3 a 5 meses.
Leer código ajeno y entenderlo es exactamente lo que harás en tu primer trabajo.

---

## Fase 0: Fundamentos (2-4 semanas, antes de todo)

Recursos gratis: [MDN](https://developer.mozilla.org/es/), [javascript.info](https://es.javascript.info/), [The Odin Project](https://www.theodinproject.com/).

- [ ] **HTML + CSS:** flexbox y grid.
- [ ] **JS:** variables, funciones, arrays, objetos, `async/await`, `fetch`, módulos (`import`/`export`).
- [ ] **JSON:** `JSON.stringify` / `JSON.parse`.
- [ ] **Terminal:** `cd`, `ls`, `mkdir`, `cat`, `grep`, pipes `|`, redirección `>`.
- [ ] **Git:** `add`, `commit`, `log`, `status`, `diff`, `switch -c`, `push`.

---

## Fase 1: Git, GitHub y Pull Requests

*Git · Repository in GitHub · Feature branch · Create/Review PRs · Git hooks · package.json / package-lock.json*

📖 Lee: [.githooks/pre-commit](.githooks/pre-commit), [backend/package.json](backend/package.json), [.gitignore](.gitignore), [.gitattributes](.gitattributes)

✍️ Te toca:
- [ ] `git config core.hooksPath .githooks` e intenta hacer commit de un `.env`: el hook lo bloquea.
- [ ] Revisa el Pull Request `feature/fases-2-a-9`: lee los cambios archivo por archivo, deja comentarios en líneas concretas y apruébalo.
- [ ] Explica con tus palabras: `dependencies` vs `devDependencies`, `npm install` vs `npm ci`, y para qué sirve el `^` en `"^5.3.0"`.
- [ ] Provoca un conflicto de merge a propósito (dos ramas que cambian la misma línea) y resuélvelo.
- [ ] Protege `main`: Settings → Branches → *Require a pull request*.

---

## Fase 2: API con Express + PostgreSQL

*Backend Node.js Express · PostgreSQL · DB migrations · ENV variables · HTTP status codes · HTTP headers · JSON · Postman/Bruno · Docker*

📖 Lee, en este orden:
1. [backend/src/index.js](backend/src/index.js): el arranque
2. [backend/src/config.js](backend/src/config.js): variables de entorno
3. [backend/src/app.js](backend/src/app.js): middlewares, headers y manejo de errores (400, 404, 500, 502, 503)
4. [backend/src/db.js](backend/src/db.js) y [backend/src/migrar.js](backend/src/migrar.js): Postgres y migraciones
5. [backend/migrations/](backend/migrations/): los 4 archivos `.sql`, en orden
6. [backend/src/routes/negocios.js](backend/src/routes/negocios.js): CRUD con validación (201, 400, 401, 403, 404, 501)
7. [backend/test/negocios.test.js](backend/test/negocios.test.js): cómo se prueba una API

✍️ Te toca:
- [ ] **EJERCICIO:** implementar `DELETE /api/negocios/:id`.
- [ ] Abre [api-collection/](api-collection/) en **Bruno** y lanza todas las peticiones. Mira status y headers de cada respuesta.
- [ ] Crea la migración `005_...sql` que agregue una columna `telefono` a negocios, y úsala en la API.
- [ ] Instala Docker Desktop, cambia `DATABASE_URL` en `.env` a Postgres real y corre `docker compose up -d postgres`. Conéctate con `docker compose exec postgres psql -U rutalocal` y haz consultas a mano.
- [ ] Lee el [Dockerfile](Dockerfile): ¿por qué se copia `package.json` antes que el resto del código?

---

## Fase 3: Frontend con Vite, Vue, MapLibre y HTMX

*Vite · CSS · JS · HTMX · MapLibre · Chrome DevTools · Chrome debugger · VSCode debugger (map files)*

📖 Lee: [frontend/vite.config.js](frontend/vite.config.js) (proxy y source maps), [frontend/src/main.js](frontend/src/main.js), [frontend/src/router.js](frontend/src/router.js), [frontend/src/components/MapaNegocios.vue](frontend/src/components/MapaNegocios.vue), [frontend/src/views/MapaView.vue](frontend/src/views/MapaView.vue), [frontend/src/estilos.css](frontend/src/estilos.css), y el panel HTMX en [backend/src/routes/admin.js](backend/src/routes/admin.js)

✍️ Te toca:
- [ ] **EJERCICIO:** media query responsive en `estilos.css`.
- [ ] Hazte admin (`npm run crear-admin -- tu@correo.com`), entra a `/admin`, busca y borra negocios. En Network observa que HTMX recibe **HTML**, no JSON.
- [ ] **Chrome DevTools:** en Network, recarga el mapa y encuentra el request a `/api/negocios` que responde **304**.
- [ ] **Chrome debugger:** en Sources, pon un breakpoint dentro de `cargar()` en `MapaView.vue`.
- [ ] **Source maps:** `npm run build`, mira `dist/assets/*.js` (ilegible) y su `.map`. Con `.vscode/launch.json` → "Frontend: Chrome", tus breakpoints en `.vue` funcionan gracias a ellos.
- [ ] **VSCode debugger:** F5 con "Backend: arrancar con depurador" y un breakpoint en una ruta.

---

## Fase 4: Autenticación

*Frontend authentication system · Local Storage and Cookies · HTTP headers · 401 vs 403*

📖 Lee: [backend/src/middleware/sesion.js](backend/src/middleware/sesion.js), [backend/src/routes/auth.js](backend/src/routes/auth.js), [frontend/src/sesion.js](frontend/src/sesion.js), [frontend/src/router.js](frontend/src/router.js) (la guardia), [frontend/src/tema.js](frontend/src/tema.js)

✍️ Te toca:
- [ ] DevTools → Application → **Cookies**: encuentra `sesion` y fíjate en la columna HttpOnly. Escribe `document.cookie` en la consola: no aparece. ¿Por qué eso es bueno?
- [ ] DevTools → Application → **Local Storage**: `tema` e `idioma`.
- [ ] Copia el valor de la cookie y pégalo en [jwt.io](https://jwt.io). ¿Qué datos lleva? ¿Por qué no se puede falsificar?
- [ ] Intenta editar el negocio de otro usuario desde Bruno: **403**. Sin cookie: **401**.

---

## Fase 5: MongoDB y caché

*Mongo NoSQL DB · Caching and cache invalidation*

📖 Lee: [backend/src/mongo.js](backend/src/mongo.js), [backend/src/routes/resenas.js](backend/src/routes/resenas.js), [backend/src/cache.js](backend/src/cache.js), y en `routes/negocios.js` busca `cache` y `Cache-Control`. En `app.js`, lee cómo se cachean los assets del frontend (`immutable`).

✍️ Te toca:
- [ ] Configura MongoDB ([docs/SERVICIOS.md](docs/SERVICIOS.md)) y deja reseñas. Míralas con MongoDB Compass.
- [ ] **EJERCICIO:** invalidar la caché en `PUT`. Antes, reprodúcelo: edita un negocio y mira que el mapa no cambia.
- [ ] Cambia `Cache-Control` de la lista a `public, max-age=30` y observa qué pasa en Network. Regrésalo.

---

## Fase 6: Correos, colas e idiomas

*Mail sending · Gmail · Postgres queues · i18n localization*

📖 Lee: [backend/src/cola.js](backend/src/cola.js) (sobre todo `FOR UPDATE SKIP LOCKED`), [backend/src/trabajos.js](backend/src/trabajos.js), [backend/src/servicios/correo.js](backend/src/servicios/correo.js), [backend/src/correos/plantillas.js](backend/src/correos/plantillas.js), [frontend/src/i18n.js](frontend/src/i18n.js), [frontend/src/locales/](frontend/src/locales/)

✍️ Te toca:
- [ ] Configura Gmail ([docs/SERVICIOS.md](docs/SERVICIOS.md)) y regístrate: llega el correo de bienvenida.
- [ ] Pon un `SMTP_PASS` incorrecto y regístrate. Mira en la tabla `trabajos` cómo se reintenta (`intentos`, `ultimo_error`, `ejecutar_en`).
- [ ] **EJERCICIO:** traducir `resumen_semanal` al inglés.
- [ ] Agrega un tercer idioma al frontend (por ejemplo `pt.json`).

---

## Fase 7: Pagos, webhooks y Slack

*Stripe (Sandbox) · Webhooks · Slack*

📖 Lee: [backend/src/routes/pagos.js](backend/src/routes/pagos.js), [backend/src/routes/webhooks.js](backend/src/routes/webhooks.js), [backend/test/webhooks.test.js](backend/test/webhooks.test.js), [backend/src/servicios/slack.js](backend/src/servicios/slack.js)

✍️ Te toca:
- [ ] Configura Stripe y Slack ([docs/SERVICIOS.md](docs/SERVICIOS.md)) y haz un pago con `4242 4242 4242 4242`.
- [ ] Reenvía el mismo evento desde el dashboard de Stripe y comprueba que **no** suma 30 días más (idempotencia).
- [ ] **EJERCICIO:** pagos con OXXO (`async_payment_succeeded`), con su test.

---

## Fase 8: AWS, respaldos y cron

*S3 Storage · AWS EC2 Linux · DB backup · Cron jobs · Bash scripts*

📖 Lee: [backend/src/servicios/s3.js](backend/src/servicios/s3.js), [scripts/backup-db.sh](scripts/backup-db.sh), [scripts/restaurar-db.sh](scripts/restaurar-db.sh), [scripts/setup-ec2.sh](scripts/setup-ec2.sh), [scripts/crontab.example](scripts/crontab.example), [backend/src/resumen.js](backend/src/resumen.js), [docker-compose.prod.yml](docker-compose.prod.yml), [Caddyfile](Caddyfile)

✍️ Te toca (guía completa en [docs/AWS.md](docs/AWS.md)):
- [ ] Bucket S3 y subir la foto de un negocio.
- [ ] EC2 de staging funcionando con HTTPS.
- [ ] Respaldo diario con cron, y **restaurar uno** de prueba.
- [ ] **EJERCICIO:** borrar respaldos locales viejos en `backup-db.sh`.

---

## Fase 9: Staging, producción y CI/CD

*Server with Staging and Production environments · GitHub Actions · secrets*

📖 Lee: [.github/workflows/ci.yml](.github/workflows/ci.yml), [scripts/deploy.sh](scripts/deploy.sh)

✍️ Te toca:
- [ ] Secrets y variables en GitHub ([docs/AWS.md](docs/AWS.md#4-despliegue-automático-con-github-actions)).
- [ ] Merge a `main` → mira cómo se despliega solo a staging.
- [ ] `git tag v1.0.0 && git push --tags` → aprueba → producción. 🎉

---

## Lenguaje C (en paralelo, 3-4 horas por semana)

Recurso: **CS50 de Harvard** (gratis, semanas 1 a 5) o el libro *C Programming: A Modern Approach*.

📖 Lee: [c-tools/README.md](c-tools/README.md), y luego `geo.h`, `geo.c`, `haversine.c` y `cercanos.c`.

✍️ Te toca: `punteros.c`, gdb, valgrind y el reto de `logs.c` (detalles en el README de c-tools).

---

## Tabla de cobertura

| Tema de tu lista | Dónde está en el proyecto |
|---|---|
| Git, GitHub, feature branch, PRs | Todo el flujo de trabajo (Fase 1) |
| Git hooks | `.githooks/pre-commit` |
| Server con staging y producción | `docker-compose.prod.yml`, `scripts/deploy.sh`, `ci.yml` |
| PostgreSQL, DB migrations | `db.js`, `migrar.js`, `migrations/` |
| DB backup | `scripts/backup-db.sh`, `scripts/restaurar-db.sh` |
| Docker | `Dockerfile`, `docker-compose.yml` |
| GitHub Actions | `.github/workflows/ci.yml` |
| Bash scripts | `scripts/*.sh` |
| AWS EC2 | `scripts/setup-ec2.sh`, `docs/AWS.md` |
| S3 Storage | `servicios/s3.js`, `MisNegociosView.vue` (subirFoto) |
| Cron jobs | `scripts/crontab.example`, `cli/resumen-semanal.js` |
| Webhooks | `routes/webhooks.js` (entrante), `servicios/slack.js` (saliente) |
| Postgres queues | `cola.js`, `trabajos.js` |
| CSS, JS | `frontend/src/` |
| HTMX | `routes/admin.js` |
| Vite | `frontend/vite.config.js` |
| Stripe sandbox | `routes/pagos.js`, `routes/webhooks.js` |
| i18n | `frontend/src/locales/`, `correos/plantillas.js` |
| Chrome DevTools / debugger, VSCode debugger, map files | `.vscode/launch.json`, `build.sourcemap` |
| ENV variables and secrets | `config.js`, `.env.example`, GitHub Secrets |
| package.json / package-lock.json | `backend/` y `frontend/` |
| Postman/Bruno | `api-collection/` |
| Frontend (Vue) authentication | `frontend/src/sesion.js`, `router.js`, `LoginView.vue` |
| Backend Node.js Express | `backend/src/` |
| Mongo NoSQL DB | `mongo.js`, `routes/resenas.js` |
| Mail sending, Gmail | `servicios/correo.js` |
| MapLibre | `components/MapaNegocios.vue` |
| Local Storage and Cookies | `tema.js`, `i18n.js` / `middleware/sesion.js` |
| HTTP status codes, headers, JSON | `app.js`, `routes/*`, los tests |
| Caching and cache invalidation | `cache.js`, ETag/304, assets `immutable` |
| Slack | `servicios/slack.js` |
| Lenguaje C | `c-tools/` |

---

## Consejos para conseguir el trabajo

- **Entiende cada línea:** en la entrevista te pedirán explicar tu proyecto. "Lo generó una IA" no es respuesta; "lo leí, lo rompí, lo arreglé y lo extendí" sí.
- **Commits pequeños y mensajes claros:** los reclutadores técnicos miran tu historial de Git.
- **README con capturas y el link a la app en vivo:** es tu portafolio.
- **Escribe un `DECISIONES.md`:** te preguntarán *por qué*, no solo *qué*.
