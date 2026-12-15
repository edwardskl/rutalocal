#!/usr/bin/env bash
# Despliega una versión en el servidor (Fase 9). Lo ejecuta GitHub Actions por SSH,
# pero también puedes correrlo a mano:
#
#   ./scripts/deploy.sh            → despliega lo último de main (staging)
#   ./scripts/deploy.sh v1.2.0     → despliega ese tag (producción)
set -euo pipefail
cd "$(dirname "$0")/.."

VERSION="${1:-main}"
COMPOSE="docker compose -f docker-compose.yml -f docker-compose.prod.yml"

echo "▶ Descargando $VERSION..."
git fetch --all --tags --prune
git checkout --force "$VERSION"
if [ "$VERSION" = "main" ]; then git reset --hard origin/main; fi

echo "▶ Construyendo imagen..."
$COMPOSE build

echo "▶ Encendiendo la base de datos (--wait espera a que esté sana)..."
$COMPOSE up -d --wait postgres

echo "▶ Respaldo antes de migrar (por si algo sale mal)..."
./scripts/backup-db.sh

echo "▶ Aplicando migraciones..."
$COMPOSE run --rm app node src/cli/migrar.js

echo "▶ Reiniciando servicios..."
$COMPOSE up -d --remove-orphans

echo "▶ Verificando salud..."
for i in $(seq 1 20); do
  if $COMPOSE exec -T app wget -qO- http://localhost:3000/health > /dev/null 2>&1; then
    echo "✔ Desplegado $VERSION ($(git rev-parse --short HEAD))"
    docker image prune -f > /dev/null
    exit 0
  fi
  sleep 3
done

echo "✖ La app no respondió en /health. Revisa: $COMPOSE logs app" >&2
exit 1
