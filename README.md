# RutaLocal 📍

Directorio de negocios locales en un mapa. Es un proyecto de aprendizaje para convertirme en desarrollador web.

👉 **Empieza por [ROADMAP.md](ROADMAP.md)**: ahí está el plan completo, fase por fase.

## Estructura

```
rutalocal/
├── ROADMAP.md              Plan de aprendizaje (fases 0 a 9 + lenguaje C)
├── docker-compose.yml      Postgres + Mongo + backend con Docker
├── .env.example            Plantilla de variables de entorno (copiar a .env)
├── .githooks/pre-commit    Git hook: bloquea .env y corre tests
├── .github/workflows/      GitHub Actions (CI)
├── backend/                API en Node.js + Express
│   ├── src/index.js        Servidor, middlewares, status codes
│   ├── src/routes/         Rutas de la API
│   ├── src/migrate.js      Sistema de migraciones
│   ├── migrations/         Archivos .sql de migraciones
│   └── test/               Tests (node --test)
├── scripts/backup-db.sh    Respaldo de la base de datos (Bash + cron)
├── api-collection/         Colección de Bruno/Postman
└── c-tools/                Herramientas en C (distancia entre coordenadas)
```

## Arrancar en local

Requisitos: Node.js 22+, Docker, Git, gcc/make (para C).

```bash
cp .env.example .env
cd backend
npm install
npm run dev
```

Abre http://localhost:3000/health y http://localhost:3000/api/negocios

Herramienta en C:

```bash
make -C c-tools test
```
