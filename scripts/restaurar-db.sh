#!/usr/bin/env bash
# Restaura un respaldo. "Un respaldo que nunca has restaurado no es un respaldo."
#
# Uso:  ./scripts/restaurar-db.sh backups/rutalocal_2026-12-14_030000.sql.gz
#       ./scripts/restaurar-db.sh s3://mi-bucket/backups/rutalocal_2026-12-14_030000.sql.gz
set -euo pipefail
cd "$(dirname "$0")/.."

ORIGEN="${1:?Uso: $0 <archivo.sql.gz o s3://...>}"

if [[ "$ORIGEN" == s3://* ]]; then
  LOCAL="/tmp/$(basename "$ORIGEN")"
  aws s3 cp "$ORIGEN" "$LOCAL"
  ORIGEN="$LOCAL"
fi

echo "⚠ Esto BORRA la base de datos actual y la reemplaza con: $ORIGEN"
read -r -p "Escribe 'si' para continuar: " RESPUESTA
[ "$RESPUESTA" = "si" ] || { echo "Cancelado."; exit 1; }

docker compose stop app worker
docker compose exec -T postgres psql -U rutalocal -d postgres -c "DROP DATABASE IF EXISTS rutalocal WITH (FORCE);"
docker compose exec -T postgres psql -U rutalocal -d postgres -c "CREATE DATABASE rutalocal;"
gunzip -c "$ORIGEN" | docker compose exec -T postgres psql -U rutalocal -d rutalocal --quiet
docker compose start app worker
echo "✔ Restaurado."
