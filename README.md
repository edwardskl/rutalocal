# RutaLocal 📍

Directorio de negocios locales en un mapa. Los dueños se registran, publican su negocio con foto
y pagan para aparecer destacados. Es mi proyecto de aprendizaje para trabajar como desarrollador web.

- 🗺️ **[ROADMAP.md](ROADMAP.md)**: el plan por fases y qué archivo leer para entender cada tema
- ✅ **[PENDIENTES.md](PENDIENTES.md)**: lo que falta por hacer

## Tecnologías

**Frontend:** Vue 3 · Vite · MapLibre · vue-i18n · HTMX (panel admin)
**Backend:** Node.js · Express 5 · PostgreSQL · MongoDB · JWT en cookies httpOnly · cola de trabajos en Postgres
**Servicios:** Stripe (pagos y webhooks) · AWS S3 (fotos y respaldos) · Gmail (correos) · Slack (avisos)
**Infraestructura:** Docker · GitHub Actions (CI/CD) · AWS EC2 (staging y producción) · Caddy (HTTPS) · cron
**Extra:** herramientas en C (distancias geográficas y análisis de logs)

## Arrancar en tu computadora (sin Docker)

Requisitos: Node.js 22 LTS y Git.

```bash
# 1. Configuración (la primera vez)
cp .env.example .env

# 2. Backend: terminal 1
cd backend
npm install
npm run dev          # http://localhost:3000, con PostgreSQL embebido y datos de ejemplo

# 3. Frontend: terminal 2
cd frontend
npm install
npm run dev          # abre http://localhost:5173
```

Sin configurar nada más, los correos y los avisos de Slack se imprimen en la terminal del backend.
Para activar pagos, fotos, reseñas y correos reales, sigue [docs/SERVICIOS.md](docs/SERVICIOS.md) y [docs/AWS.md](docs/AWS.md).

## Con Docker

```bash
cp .env.example .env
docker compose up -d --build      # http://localhost:3000
docker compose logs -f app worker
```

## Comandos útiles

| Dónde | Comando | Qué hace |
|---|---|---|
| `backend/` | `npm test` | Corre los tests |
| `backend/` | `npm run debug` | Servidor con depurador (VSCode → "conectarse") |
| `backend/` | `npm run crear-admin -- tu@correo.com` | Te hace admin para entrar a `/admin` |
| `frontend/` | `npm run build` | Compila a `frontend/dist` (con source maps) |
| raíz | `make -C c-tools test` | Compila y prueba los programas en C |
| raíz | `git config core.hooksPath .githooks` | Activa el git hook (una vez por clon) |

## Estructura

```
rutalocal/
├── backend/
│   ├── src/
│   │   ├── index.js            arranque del servidor
│   │   ├── app.js              middlewares, rutas, manejo de errores
│   │   ├── config.js           variables de entorno
│   │   ├── db.js · migrar.js   PostgreSQL y migraciones
│   │   ├── mongo.js            MongoDB (reseñas)
│   │   ├── cola.js             cola de trabajos en Postgres + worker
│   │   ├── cache.js            caché en memoria
│   │   ├── routes/             auth, negocios, reseñas, pagos, webhooks, subidas, admin (HTMX)
│   │   ├── servicios/          Stripe, S3, Gmail, Slack
│   │   └── cli/                comandos: migrar, worker, resumen semanal, crear admin
│   ├── migrations/             archivos .sql
│   └── test/
├── frontend/src/
│   ├── views/                  páginas (mapa, negocio, login, registro, mis negocios)
│   ├── components/             MapaNegocios.vue
│   └── locales/                traducciones es/en
├── c-tools/                    programas en C
├── scripts/                    deploy, respaldos, setup de EC2, crontab
├── api-collection/             colección de Bruno
├── docs/                       guías de servicios y AWS
├── Dockerfile · docker-compose*.yml · Caddyfile
└── .github/workflows/ci.yml    CI/CD
```
