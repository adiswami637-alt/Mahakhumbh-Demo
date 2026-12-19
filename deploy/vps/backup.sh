#!/usr/bin/env bash
set -euo pipefail

backup_dir="${BACKUP_DIR:-./backups}"
mkdir -p "$backup_dir"
backup_file="$backup_dir/project-faridabad-$(date -u +%Y%m%dT%H%M%SZ).sql.gz"

docker compose --env-file .env -f deploy/vps/compose.yaml \
  exec -T db sh -c 'pg_dump -U "$POSTGRES_USER" "$POSTGRES_DB"' \
  | gzip > "$backup_file"

find "$backup_dir" -type f -name 'project-faridabad-*.sql.gz' -mtime +14 -delete
printf 'Database backup created: %s\n' "$backup_file"
