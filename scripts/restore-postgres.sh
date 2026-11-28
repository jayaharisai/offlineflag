#!/usr/bin/env bash
# Restores a backup made by backup-postgres.sh into the running docker-compose database.
# DESTRUCTIVE: it replaces what is in the database. Usage: ./scripts/restore-postgres.sh backups/<file>.sql.gz
set -euo pipefail

FILE="${1:?Give the backup file to restore}"
CONTAINER="${POSTGRES_CONTAINER:-offlineflag-postgres}"
set -a; [ -f .env ] && . ./.env; set +a

read -r -p "This replaces the data in '$POSTGRES_DB'. Type the database name to continue: " ANSWER
[ "$ANSWER" = "$POSTGRES_DB" ] || { echo "cancelled"; exit 1; }

gunzip -c "$FILE" | docker exec -i "$CONTAINER" psql -v ON_ERROR_STOP=1 -U "$POSTGRES_USER" -d "$POSTGRES_DB"
echo "restored from $FILE"
