# 🗺️ RutaLocal: ruta de aprendizaje

**El proyecto:** un directorio de negocios locales en un mapa. Cualquier persona ve los negocios en el mapa.
Los dueños se registran, publican su negocio con fotos y pagan una suscripción "Destacado".
El sistema les manda correos, avisa al equipo por Slack y respalda la base de datos cada noche.

**Regla de oro:** cada fase se hace en una **rama nueva** y entra a `main` solo mediante un **Pull Request**.
Así practicas Git y GitHub desde el día 1 hasta el último.

**Ritmo sugerido:** con 2 horas diarias, de 5 a 7 meses. No te saltes fases: cada una usa lo de la anterior.

---

## Fase 0: Fundamentos (2-4 semanas)

Antes de tocar el proyecto aprende lo básico. Recursos gratis: [MDN Web Docs](https://developer.mozilla.org/es/), [javascript.info](https://es.javascript.info/), [The Odin Project](https://www.theodinproject.com/).

- [ ] **HTML + CSS:** maqueta una página estática con flexbox y grid.
- [ ] **JS:** variables, funciones, arrays, objetos, `async/await`, `fetch`.
- [ ] **JSON:** entiende que es solo texto con forma de objeto (`JSON.stringify` / `JSON.parse`).
- [ ] **Terminal / Bash:** `cd`, `ls`, `mkdir`, `cat`, `grep`, pipes `|`, redirección `>`.
- [ ] **Git:** `init`, `add`, `commit`, `log`, `status`, `diff`.
- [ ] **C, primera parte** (ver la sección [Lenguaje C](#lenguaje-c) más abajo).

✅ **Listo cuando** puedas hacer una página con un botón que pida datos a una API pública con `fetch` y los muestre.

---

## Fase 1: Repositorio, ramas y Pull Requests (1 semana)

Temas: *Git, Repository hosted in GitHub, Feature branch, Create/Review Pull Requests, Git hooks, Dependency management*

1. Crea un repositorio en GitHub y sube este proyecto:
   ```bash
   git init && git add . && git commit -m "Proyecto inicial"
   git remote add origin git@github.com:TU_USUARIO/rutalocal.git
   git push -u origin main
   ```
2. Activa el git hook: `git config core.hooksPath .githooks` (lee `.githooks/pre-commit`).
3. En `backend/`, corre `npm install`. Fíjate que se crea `package-lock.json`: **súbelo a Git**.
   Aprende la diferencia entre `npm install` y `npm ci`, y entre `dependencies` y `devDependencies`.
4. Crea una rama: `git switch -c feature/put-delete-negocios`.
5. Implementa el EJERCICIO de `backend/src/routes/negocios.js` (PUT y DELETE).
6. Haz push y **abre un Pull Request** en GitHub. Mira cómo corre GitHub Actions (`.github/workflows/ci.yml`).
7. **Revisión de PR:** pide a un amigo que revise tu PR, o revísalo tú mismo al día siguiente: deja comentarios en líneas concretas y usa "Request changes" / "Approve".
8. Practica un conflicto a propósito: dos ramas que cambian la misma línea, y resuélvelo.

✅ **Listo cuando** `main` solo reciba cambios por PR y protejas la rama (Settings → Branches → Require PR).

---

## Fase 2: API con Node + Express + PostgreSQL (2-3 semanas)

Temas: *Backend nodejs express, PostgreSQL DB, DB migrations, ENV variables and secrets, HTTP Status codes, HTTP headers, JSON, Postman/Bruno, Docker*

1. **Docker:** instala Docker Desktop y levanta las bases de datos: `docker compose up -d postgres mongo`.
   Aprende `docker ps`, `docker logs`, `docker exec -it <id> psql -U rutalocal`.
2. **Variables de entorno:** `cp .env.example .env`. Entiende por qué `.env` está en `.gitignore`.
3. **Migraciones:** `cd backend && npm run migrate`. Lee `src/migrate.js` línea por línea.
   Luego crea tú `003_agregar_categoria.sql` (añade una columna `categoria`).
   Regla: **nunca edites una migración ya aplicada**: crea una nueva.
4. Cambia `routes/negocios.js` para que use `pool.query(...)` de `src/db.js` en vez del array en memoria.
   Usa siempre parámetros `$1, $2` y nunca concatenes strings en SQL (busca "SQL injection").
5. **Bruno o Postman:** crea una colección con todas las rutas (ver `api-collection/README.md`).
6. **Status codes:** asegúrate de usar bien 200, 201, 204, 400, 401, 403, 404, 409, 500.
7. **Headers:** observa `Content-Type`, `Location`, `Authorization`, `Cache-Control` en Bruno y en DevTools.
8. Escribe tests reales en `backend/test/` (el hook y la CI los ejecutan).

✅ **Listo cuando** puedas crear, leer, editar y borrar negocios desde Bruno y los datos sobrevivan a reiniciar el servidor.

---

## Fase 3: Frontend con Vite, HTMX y el mapa (2-3 semanas)

Temas: *Vite, CSS, JS, HTMX, Maplibre, Chrome dev tools, Chrome debugger, VSCode debugger (map files)*

1. Crea el frontend: `npm create vite@latest frontend -- --template vue` (o `react`, tú eliges).
2. **Maplibre:** `npm install maplibre-gl`. Muestra un mapa y pon un marcador por cada negocio de tu API.
   (Para el estilo del mapa puedes usar tiles gratuitos de OpenFreeMap o MapTiler).
3. **Proxy de Vite:** en `vite.config.js` configura `server.proxy` para que `/api` vaya a `localhost:3000`.
4. **HTMX:** crea una página pequeña aparte, `/admin`, servida por Express, que devuelva **HTML** (no JSON).
   Una tabla de negocios con un botón "Borrar" que use `hx-delete` sin escribir JS. Compárala con Vue/React.
5. **CSS:** diseño responsive (que se vea bien en el celular) con media queries.
6. **Chrome DevTools:** aprende las pestañas Elements, Console, Network (mira status y headers), Application.
7. **Depurar:** pon un `debugger;` en el frontend y mira cómo se detiene en Chrome.
   Corre `npm run build` y abre `dist/`: el código está minificado. Activa `build.sourcemap: true` en Vite
   y verás que Chrome te muestra tu código original. **Eso son los source maps (map files).**
8. **VSCode debugger:** corre `npm run debug` en el backend y conéctate con "Attach to Node Process".
   Pon breakpoints dentro de una ruta de Express.

✅ **Listo cuando** veas tus negocios en el mapa, y puedas detener la ejecución con un breakpoint en el front y en el back.

---

## Fase 4: Autenticación (2 semanas)

Temas: *Frontend authentication system, Local Storage and Cookies, HTTP headers, HTTP status codes*

1. Rutas `POST /api/auth/registro`, `POST /api/auth/login`, `POST /api/auth/logout`, `GET /api/auth/yo`.
2. Guarda contraseñas con `bcrypt` (nunca en texto plano). La tabla `usuarios` ya existe en la migración 002.
3. Al hacer login, manda una **cookie** `httpOnly`, `secure`, `sameSite=lax` con el token o la sesión.
4. Experimento: guarda también algo en **localStorage** (por ejemplo el tema claro/oscuro) y entiende
   por qué un token en localStorage es más vulnerable a XSS que una cookie `httpOnly`.
5. En Vue/React: página de login, registro, rutas protegidas, y "cerrar sesión".
6. Devuelve **401** si no hay sesión y **403** si hay sesión pero no tiene permiso (editar el negocio de otro).

✅ **Listo cuando** solo el dueño pueda editar su negocio y puedas ver la cookie en DevTools → Application.

---

## Fase 5: MongoDB y caché (1-2 semanas)

Temas: *Mongo NoSQL DB, Caching and Caching invalidation*

1. **MongoDB:** guarda las **reseñas** de los negocios (texto libre, estrellas, fotos opcionales). Usa `mongoose`.
   Reflexiona: ¿por qué tiene sentido aquí un documento flexible y no una tabla?
2. **Caché HTTP:** en `GET /api/negocios` manda `Cache-Control: public, max-age=60` y un `ETag`.
   Observa en Network la respuesta **304 Not Modified**.
3. **Caché en servidor:** guarda en memoria (un `Map`) el resultado de la lista de negocios.
4. **Invalidación:** cuando alguien crea, edita o borra un negocio, **borra esa caché**. Prueba qué pasa si se te olvida.

✅ **Listo cuando** puedas explicar con tus palabras "hay dos cosas difíciles en programación: nombrar cosas e invalidar la caché".

---

## Fase 6: Correos y colas en Postgres (1-2 semanas)

Temas: *Mail sending, Gmail, Postgres queues, i18n localization*

1. **Gmail:** activa la verificación en 2 pasos y crea una "App Password". Ponla en `SMTP_PASS` del `.env`.
2. Usa `nodemailer` para mandar un correo de bienvenida al registrarse.
3. **Cola:** en vez de mandar el correo dentro de la petición, inserta una fila en la tabla `trabajos`.
   Crea `backend/src/worker.js` que en un bucle tome trabajos con `FOR UPDATE SKIP LOCKED` (ver migración 002),
   los ejecute, y los marque `hecho` o `error` (con reintentos).
   ¿Por qué? Si Gmail tarda 5 segundos, el usuario no espera. Y si falla, se reintenta.
4. **i18n:** en el frontend instala `vue-i18n` (o `react-i18next`). Archivos `es.json` y `en.json`.
   Usa el campo `idioma` del usuario para que también los correos lleguen en su idioma.
   Formatea fechas y precios con `Intl.DateTimeFormat` / `Intl.NumberFormat`.

✅ **Listo cuando** apagues el worker, te registres, lo enciendas, y el correo llegue de todas formas.

---

## Fase 7: Pagos, webhooks y Slack (2 semanas)

Temas: *Stripe (Sandbox), Webhooks, Slack*

1. Crea una cuenta de **Stripe** y quédate en modo **test** (claves `sk_test_...`).
2. Usa **Stripe Checkout** para cobrar la suscripción "Destacado". Paga con la tarjeta de prueba `4242 4242 4242 4242`.
3. **Webhooks:** crea `POST /api/webhooks/stripe`. Stripe te llama cuando un pago se completa.
   - Verifica la firma con `STRIPE_WEBHOOK_SECRET` (si no, cualquiera podría falsificarlo).
   - Para probar en local usa `stripe listen --forward-to localhost:3000/api/webhooks/stripe`.
   - Responde 200 rápido y mete el trabajo pesado en tu cola (fase 6).
   - Hazlo **idempotente**: si Stripe manda el mismo evento dos veces, no lo proceses dos veces.
4. **Slack:** crea un workspace gratis, una app con "Incoming Webhook" y pon la URL en `SLACK_WEBHOOK_URL`.
   Cada pago nuevo genera un trabajo `avisar_slack` que manda "💰 Nuevo negocio destacado: ...".
   Fíjate en que aquí **tú** llamas al webhook de otro, y en Stripe **te llaman a ti**.

✅ **Listo cuando** pagues con la tarjeta de prueba y el negocio aparezca destacado en el mapa, y llegue un mensaje a Slack.

---

## Fase 8: AWS: S3, EC2, respaldos y cron (2-3 semanas)

Temas: *S3 Storage, AWS EC2 Linux server, DB backup, Cron jobs, Bash scripts*

> ⚠️ Activa una **alerta de presupuesto** en AWS Billing ANTES de crear nada. Usa la capa gratuita.

1. **S3:** crea un bucket. Permite subir la foto del negocio usando una **URL prefirmada**
   (el navegador sube directo a S3; tu servidor solo firma el permiso).
2. **IAM:** crea un usuario con permisos *solo* para ese bucket. Nunca uses las llaves de la cuenta raíz.
3. **EC2:** lanza una instancia Ubuntu (t3.micro). Conéctate por SSH. Instala Docker y Git.
   Clona tu repo y levanta todo con `docker compose up -d`.
4. **Respaldos:** lee `scripts/backup-db.sh`, complétalo para subir a S3, y prográmalo con **cron**:
   `crontab -e` → `0 3 * * * /ruta/scripts/backup-db.sh >> /var/log/backup.log 2>&1`.
   **Prueba restaurar un respaldo**: un respaldo que nunca restauraste no es un respaldo.
5. Otro cron: un resumen semanal por correo a cada dueño ("tu negocio tuvo 23 visitas").
6. **Bash:** escribe `scripts/deploy.sh` que haga `git pull`, `docker compose build`, corra migraciones y reinicie.

✅ **Listo cuando** tu app esté en internet con una IP pública y haya respaldos de cada noche en S3.

---

## Fase 9: Staging y Producción + CI/CD (1-2 semanas)

Temas: *Server with Staging and Production environments, GitHub Actions, ENV variables and secrets*

1. Crea **dos** EC2: `staging` y `production`, cada una con su propio `.env`, su propia base de datos y Stripe en modo test.
2. Flujo de trabajo profesional:
   - PR abierto → CI corre tests.
   - Merge a `main` → GitHub Actions despliega **automáticamente a staging**.
   - Crear un tag `v1.0.0` (o un "release") → despliega **a producción**.
3. Guarda las llaves SSH y secretos en **GitHub Secrets**, nunca en el código.
4. Usa **GitHub Environments** con aprobación manual para producción.

✅ **Listo cuando** puedas hacer un cambio, abrir un PR, mergearlo, verlo en staging, y con un tag pasarlo a producción, sin entrar a ningún servidor a mano.

---

## Lenguaje C

C te enseña cómo funciona la computadora por debajo (memoria, punteros, compilación).
Hazlo **en paralelo** al resto, unas 3-4 horas por semana. Recurso: el libro *"C Programming: A Modern Approach"* (K. N. King) o el curso gratis **CS50 de Harvard** (semanas 1 a 5 son C).

Ejercicios conectados con RutaLocal, en la carpeta `c-tools/`:

1. **Compila y lee `haversine.c`.** `make && ./haversine 19.43 -99.13 19.42 -99.16`. Entiende `argc/argv`, `#include`, `-lm`, y el código de salida (`echo $?`).
2. **Punteros:** escribe `void intercambiar(int *a, int *b)` e imprime direcciones de memoria con `%p`.
3. **Structs y arrays:** define `struct Negocio { char nombre[64]; double lat, lng; }` y ordena un arreglo por distancia con `qsort`.
4. **Archivos:** lee un CSV de negocios (`nombre,lat,lng`) con `fopen`/`fgets` y muestra los 5 más cercanos a un punto.
5. **Memoria dinámica:** cambia el arreglo fijo por `malloc`/`realloc`/`free`. Ejecuta con `valgrind --leak-check=full` hasta tener 0 fugas.
6. **Depurador:** usa `gdb ./haversine` (por eso compilamos con `-g`): `break`, `run`, `next`, `print`.
7. **Reto final:** un analizador de logs en C que lea los logs de tu servidor Express y cuente peticiones por status code (200, 404, 500...).
8. **Integración:** desde Node llama a tu programa con `child_process.execFile` para un endpoint `/api/negocios/cerca?lat=..&lng=..`.

---

## Tabla de cobertura

| Tema de tu lista | Fase |
|---|---|
| Git, Repository en GitHub, Feature branch, Create/Review PRs | 1 (y todas) |
| Git hooks | 1 |
| Dependency management (package.json / lock) | 1 |
| Docker | 2, 8 |
| Backend Node.js Express | 2 |
| PostgreSQL, DB migrations | 2 |
| ENV variables and secrets | 2, 9 |
| HTTP status codes, HTTP headers, JSON | 2, 4, 5 |
| Postman/Bruno | 2 |
| Vite, CSS, JS | 3 |
| HTMX | 3 |
| Maplibre | 3 |
| Chrome dev tools / debugger, VSCode debugger (map files) | 3 |
| Frontend (Vue/React) authentication system | 4 |
| Local Storage and Cookies | 4 |
| Mongo NoSQL DB | 5 |
| Caching and cache invalidation | 5 |
| Mail sending, Gmail | 6 |
| Postgres queues | 6 |
| i18n localization | 6 |
| Stripe sandbox, Webhooks | 7 |
| Slack | 7 |
| S3 Storage | 8 |
| AWS EC2 Linux (staging y producción) | 8, 9 |
| DB backup, Cron jobs, Bash scripts | 8 |
| Server con staging y producción | 9 |
| GitHub Actions | 1, 9 |
| Lenguaje C | En paralelo |

---

## Consejos para conseguir el trabajo

- **Commits pequeños y mensajes claros**: los reclutadores técnicos miran tu historial de Git.
- **README con capturas y un link a la app en vivo**: es tu portafolio.
- **Escribe un `DECISIONES.md`**: "usé Mongo para reseñas porque...". En la entrevista te preguntarán *por qué*.
- Cuando te atores más de 30 minutos, pregunta (a un mentor, en un foro, o a una IA), pero **escribe tú el código**.
