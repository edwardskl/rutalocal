#!/usr/bin/env bash
# Respaldo de PostgreSQL que corre en Docker, y copia en S3 (Fase 8).
#
# Uso manual:     ./scripts/backup-db.sh
# Con cron:       ver scripts/crontab.example
#
# Requisitos en el servidor: Docker, y AWS CLI configurado (o un IAM Role en la instancia EC2).
set -euo pipefail   # -e: si un comando falla, el script se detiene; -u: error si una variable no existe

cd "$(dirname "$0")/.."              # siempre trabajamos desde la raíz del proyecto
source .env 2>/dev/null || true      # carga S3_BUCKET y demás, si existe el .env

DESTINO="${BACKUP_DIR:-./backups}"
FECHA="$(date +%Y-%m-%d_%H%M%S)"
ARCHIVO="$DESTINO/rutalocal_$FECHA.sql.gz"

mkdir -p "$DESTINO"
echo "[$(date)] Creando respaldo..."

# pg_dump corre DENTRO del contenedor de postgres; su salida viaja por la tubería (|) hasta gzip
docker compose exec -T postgres pg_dump -U rutalocal --no-owner rutalocal | gzip > "$ARCHIVO"

# Un respaldo vacío es peor que no tener respaldo: lo verificamos
if [ ! -s "$ARCHIVO" ]; then
  echo "✖ El respaldo quedó vacío" >&2
  exit 1
fi
echo "✔ Respaldo local: $ARCHIVO ($(du -h "$ARCHIVO" | cut -f1))"

if [ -n "${S3_BUCKET:-}" ]; then
  aws s3 cp "$ARCHIVO" "s3://$S3_BUCKET/backups/$(basename "$ARCHIVO")"
  echo "✔ Copiado a s3://$S3_BUCKET/backups/"
else
  echo "⚠ S3_BUCKET no está definido: el respaldo solo quedó en este servidor"
fi

# EJERCICIO (Fase 8): borra los respaldos LOCALES con más de 7 días para no llenar el disco.
# Pista: el comando find tiene las opciones -name, -mtime y -delete.
# (Para los de S3 no uses el script: configura una "Lifecycle rule" en el bucket.)
