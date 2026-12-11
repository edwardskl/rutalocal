#!/usr/bin/env bash
# Respaldo de PostgreSQL. Fase 8: súbelo a S3 y prográmalo con cron:
#   0 3 * * * /home/ubuntu/rutalocal/scripts/backup-db.sh >> /var/log/rutalocal-backup.log 2>&1
set -euo pipefail

: "${DATABASE_URL:?Falta la variable DATABASE_URL}"
DESTINO="${BACKUP_DIR:-./backups}"
FECHA="$(date +%Y-%m-%d_%H%M%S)"
ARCHIVO="$DESTINO/rutalocal_$FECHA.sql.gz"

mkdir -p "$DESTINO"
pg_dump "$DATABASE_URL" | gzip > "$ARCHIVO"
echo "Respaldo creado: $ARCHIVO"

# EJERCICIO (fase 8): descomenta cuando tengas AWS CLI y un bucket
# aws s3 cp "$ARCHIVO" "s3://$S3_BUCKET/backups/"

# EJERCICIO: borra respaldos locales con más de 7 días
# find "$DESTINO" -name '*.sql.gz' -mtime +7 -delete
