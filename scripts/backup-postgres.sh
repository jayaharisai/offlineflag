#!/usr/bin/env bash
# Backs up the Postgres database to a compressed file and removes backups older than KEEP_DAYS.
# Works with the docker-compose database: ./scripts/backup-postgres.sh [backup-folder]
# Schedule it (cron, systemd timer, your platform's scheduler) and copy the files off this machine.
set -euo pipefail

BACKUP_DIR="${1:-backups}"
KEEP_DAYS="${KEEP_DAYS:-14}"
CONTAINER="${POSTGRES_CONTAINER:-offlineflag-postgres}"
set -a; [ -f .env ] && . ./.env; set +a

mkdir -p "$BACKUP_DIR"
FILE="$BACKUP_DIR/offlineflag-$(date -u +%Y%m%dT%H%M%SZ).sql.gz"

# pg_dump runs inside the container so no client tools are needed on the host.
docker exec "$CONTAINER" pg_dump -U "$POSTGRES_USER" -d "$POSTGRES_DB" --no-owner --clean --if-exists | gzip > "$FILE"
# An empty or tiny file means the dump failed; do not keep it as if it were a backup.
if [ "$(wc -c < "$FILE")" -lt 200 ]; then rm -f "$FILE"; echo "backup failed" >&2; exit 1; fi

find "$BACKUP_DIR" -name 'offlineflag-*.sql.gz' -mtime +"$KEEP_DAYS" -delete
echo "backup written: $FILE"
