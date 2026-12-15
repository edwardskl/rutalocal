# ✅ Lo que falta para terminar RutaLocal

El proyecto está hecho en un ~90%. Lo que queda es a propósito: son las partes donde más se aprende,
o cosas que solo tú puedes hacer (crear cuentas, servidores, llaves).

Haz una **rama y un Pull Request por cada punto**. Así practicas Git al mismo tiempo.

## 1. Ejercicios de código (con pistas en el propio archivo)

Busca `EJERCICIO` en VSCode (`Ctrl+Shift+F`) para encontrarlos todos.

| # | Fase | Archivo | Qué hacer | Cómo sabes que quedó |
|---|---|---|---|---|
| 1 | 2 | [backend/src/routes/negocios.js](backend/src/routes/negocios.js) | Implementar `DELETE /api/negocios/:id` (hoy responde 501) | Quita el `todo` del test en `negocios.test.js` y `npm test` pasa |
| 2 | 5 | [backend/src/routes/negocios.js](backend/src/routes/negocios.js) | Invalidar la caché al editar (PUT) | Quita el `todo` del test correspondiente |
| 3 | 6 | [backend/src/correos/plantillas.js](backend/src/correos/plantillas.js) | Traducir al inglés el correo `resumen_semanal` | Quita el `todo` en `correos.test.js` |
| 4 | 7 | [backend/src/routes/webhooks.js](backend/src/routes/webhooks.js) | Manejar pagos en OXXO (`async_payment_succeeded`) | Escribe tú el test en `webhooks.test.js` (copia el del pago normal) |
| 5 | 3 | [frontend/src/estilos.css](frontend/src/estilos.css) | Media query para que se vea bien en el celular | DevTools → modo dispositivo (`Ctrl+Shift+M`) |
| 6 | 8 | [scripts/backup-db.sh](scripts/backup-db.sh) | Borrar respaldos locales de más de 7 días | `bash -n scripts/backup-db.sh` no da errores, y lo pruebas en EC2 |
| 7 | C | [c-tools/logs.c](c-tools/logs.c) | Completar el reporte de status codes | `./logs < servidor.log` imprime el reporte |
| 8 | C | `c-tools/punteros.c` | Crear el archivo desde cero (ver [c-tools/README.md](c-tools/README.md)) | Compila con `make` sin warnings |

## 2. Configurar servicios (no hay código que escribir)

- [ ] Gmail con contraseña de aplicación → [docs/SERVICIOS.md](docs/SERVICIOS.md#gmail-envío-de-correos-fase-6)
- [ ] Stripe en modo prueba + Stripe CLI → [docs/SERVICIOS.md](docs/SERVICIOS.md#stripe-pagos-en-modo-prueba-fase-7)
- [ ] Slack Incoming Webhook → [docs/SERVICIOS.md](docs/SERVICIOS.md#slack-avisos-al-equipo-fase-7)
- [ ] MongoDB (Docker o Atlas) → [docs/SERVICIOS.md](docs/SERVICIOS.md#mongodb-reseñas-fase-5)
- [ ] Instalar Docker Desktop y correr todo con `docker compose up -d --build`
- [ ] Crear una colección en Bruno abriendo la carpeta [api-collection/](api-collection/)

## 3. Infraestructura (Fases 8 y 9)

- [ ] Alerta de presupuesto en AWS
- [ ] Usuario IAM, bucket S3 de fotos con CORS, bucket de backups → [docs/AWS.md](docs/AWS.md)
- [ ] EC2 de **staging** con `scripts/setup-ec2.sh`, dominio y HTTPS (Caddy lo hace solo)
- [ ] `crontab -e` con [scripts/crontab.example](scripts/crontab.example) y **restaurar un respaldo** de prueba
- [ ] Secrets y variables en GitHub → despliegue automático a staging al hacer merge
- [ ] EC2 de **producción** y tu primer `git tag v1.0.0`

## 4. Practicar las herramientas

- [ ] **Chrome DevTools:** en Network, recarga el mapa dos veces y encuentra el **304**. En Application, ve la cookie `sesion` (httpOnly) y `tema`/`idioma` en Local Storage.
- [ ] **Source maps:** `npm run build` en `frontend/`, abre un `.js` de `dist/assets` y luego su `.map`.
- [ ] **VSCode debugger:** F5 con "Backend: arrancar con depurador" y un breakpoint en `routes/auth.js` dentro de login.
- [ ] **Revisar un PR:** pídele a alguien que revise el tuyo, o revisa uno de un proyecto open source.
- [ ] **Escribir `DECISIONES.md`:** por qué Postgres y Mongo, por qué cookies y no localStorage, por qué una cola... Te lo van a preguntar en la entrevista.
