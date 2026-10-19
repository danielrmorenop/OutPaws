#!/usr/bin/env bash
# ============================================================================
# OutPaws — backup.sh
# Dumps Postgres + the uploads volume into ./backups, prunes to a 14-day
# retention window, and (optionally) pushes to S3 if AWS_* is configured.
#
# Usage:
#   ./backup.sh
# Suggested: cron it daily, e.g.
#   0 3 * * * cd /path/to/deploy && ./backup.sh >> /var/log/outpaws-backup.log 2>&1
#
# Runs entirely against the running Compose stack (no local psql needed).
# ============================================================================
set -euo pipefail

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
cd "$SCRIPT_DIR"

TIMESTAMP="$(date +%Y%m%d-%H%M%S)"
BACKUP_DIR="${BACKUP_DIR:-$SCRIPT_DIR/backups}"
RETENTION_DAYS="${RETENTION_DAYS:-14}"
mkdir -p "$BACKUP_DIR/db" "$BACKUP_DIR/uploads"

# Load .env for credentials (compose vars). `set -a` auto-exports them.
if [[ -f .env ]]; then
  set -a
  # shellcheck disable=SC1091
  source .env
  set +a
fi

PG_USER="${POSTGRES_USER:-outpaws}"
PG_DB="${POSTGRES_DB:-outpaws}"
DB_FILE="$BACKUP_DIR/db/outpaws-$TIMESTAMP.sql.gz"
UP_FILE="$BACKUP_DIR/uploads/outpaws-uploads-$TIMESTAMP.tar.gz"

echo "[backup] $(date -Is) — start (db=$PG_DB, retention=${RETENTION_DAYS}d)"

# ---------------------------------------------------------------------------
# 1. Postgres dump (custom-format .dump piped through gzip -> .sql.gz? No:
#    we stream SQL text and gzip it, which is easy to restore with psql.)
# ---------------------------------------------------------------------------
if ! docker compose exec -T postgres pg_dump -U "$PG_USER" -d "$PG_DB" \
     --no-owner --no-privileges \
     | gzip -c > "$DB_FILE"; then
  echo "[backup] ERROR: pg_dump failed" >&2
  rm -f "$DB_FILE"
  exit 1
fi
echo "[backup]   DB   -> $DB_FILE ($(du -h "$DB_FILE" | cut -f1))"

# ---------------------------------------------------------------------------
# 2. Uploads: copy the media dir out of the backend container, tar it locally.
#    (Uses `docker compose cp` so we don't need to know the volume name.)
# ---------------------------------------------------------------------------
TMP_UPLOADS="$(mktemp -d)"
trap 'rm -rf "$TMP_UPLOADS"' EXIT
if docker compose exec -T backend test -d /app/apps/backend/static; then
  docker compose cp "backend:/app/apps/backend/static/." "$TMP_UPLOADS/"
  tar -czf "$UP_FILE" -C "$TMP_UPLOADS" .
  echo "[backup]   uploads -> $UP_FILE ($(du -h "$UP_FILE" | cut -f1))"
else
  echo "[backup]   uploads: no static dir in backend yet — skipping"
fi

# ---------------------------------------------------------------------------
# 3. Retention: delete local backups older than RETENTION_DAYS.
# ---------------------------------------------------------------------------
find "$BACKUP_DIR/db"      -name 'outpaws-*.sql.gz'          -mtime +"$RETENTION_DAYS" -print -delete
find "$BACKUP_DIR/uploads" -name 'outpaws-uploads-*.tar.gz'  -mtime +"$RETENTION_DAYS" -print -delete

# ---------------------------------------------------------------------------
# 4. Optional S3 upload (only if AWS creds are present AND the aws CLI exists).
# ---------------------------------------------------------------------------
if [[ -n "${AWS_ACCESS_KEY_ID:-}" && -n "${AWS_SECRET_ACCESS_KEY:-}" ]]; then
  if command -v aws >/dev/null 2>&1; then
    BUCKET="${BACKUP_S3_BUCKET:?S3 upload enabled (AWS creds set) but BACKUP_S3_BUCKET is empty}"
    echo "[backup]   pushing to s3://$BUCKET"
    aws s3 cp "$DB_FILE"  "s3://$BUCKET/db/$TIMESTAMP.sql.gz"       --only-show-errors
    [[ -f "$UP_FILE" ]] && aws s3 cp "$UP_FILE" "s3://$BUCKET/uploads/outpaws-uploads-$TIMESTAMP.tar.gz" --only-show-errors
  else
    echo "[backup] WARNING: AWS creds set but 'aws' CLI not found — skipping S3 upload." >&2
  fi
fi

echo "[backup] $(date -Is) — done"
