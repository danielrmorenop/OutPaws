#!/usr/bin/env bash
# ============================================================================
# OutPaws — restore.sh
# Restores a Postgres dump into a FRESH database (safer than overwriting a
# live one), then optionally restores the uploads archive. Destructive:
# you must type YES to confirm.
#
# Usage:
#   ./restore.sh                          # restores the NEWEST db dump
#   ./restore.sh path/to/some.sql.gz      # restores a specific db dump
#   UPLOADS=path/to/up.tar.gz ./restore.sh
#
# The script stops the backend before dropping the DB and restarts it after.
# ============================================================================
set -euo pipefail

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
cd "$SCRIPT_DIR"

BACKUP_DIR="${BACKUP_DIR:-$SCRIPT_DIR/backups}"

if [[ -f .env ]]; then
  set -a
  # shellcheck disable=SC1091
  source .env
  set +a
fi

PG_USER="${POSTGRES_USER:-outpaws}"
PG_DB="${POSTGRES_DB:-outpaws}"

# ---------------------------------------------------------------------------
# 1. Resolve the DB dump to restore (arg #1, else newest).
# ---------------------------------------------------------------------------
if [[ $# -ge 1 && -f "${1}" ]]; then
  DB_FILE="$1"
else
  DB_FILE="$(ls -1t "$BACKUP_DIR/db"/outpaws-*.sql.gz 2>/dev/null | head -n1 || true)"
fi

if [[ -z "${DB_FILE:-}" || ! -f "$DB_FILE" ]]; then
  echo "No DB dump found in $BACKUP_DIR/db. Pass a .sql.gz path as arg #1." >&2
  exit 1
fi

echo "[restore] DB dump : $DB_FILE"
echo "[restore] target  : database '$PG_DB' (user '$PG_USER') — will be DROPPED & recreated"

# ---------------------------------------------------------------------------
# 2. Hard confirmation (this destroys existing data in the target DB).
# ---------------------------------------------------------------------------
read -r -p "Type YES to continue: " CONFIRM
if [[ "$CONFIRM" != "YES" ]]; then
  echo "[restore] Aborted (no confirmation)."
  exit 1
fi

# ---------------------------------------------------------------------------
# 3. Stop the backend (it holds the DB connections — DROP DATABASE fails while
#    any session is attached), then recreate the database + stream the dump.
# ---------------------------------------------------------------------------
echo "[restore] stopping backend so it releases its DB connections ..."
docker compose stop backend

echo "[restore] dropping + creating '$PG_DB' ..."
docker compose exec -T postgres psql -U "$PG_USER" -d postgres -v ON_ERROR_STOP=1 \
  -c "DROP DATABASE IF EXISTS ${PG_DB};" \
  -c "CREATE DATABASE ${PG_DB} OWNER ${PG_USER};"

echo "[restore] restoring dump ..."
gunzip -c "$DB_FILE" | docker compose exec -T postgres psql \
  -U "$PG_USER" -d "$PG_DB" -v ON_ERROR_STOP=1

echo "[restore] restarting backend ..."
docker compose start backend
echo "[restore] DB restore complete."

# ---------------------------------------------------------------------------
# 4. Optional uploads restore.
# ---------------------------------------------------------------------------
UP_FILE="${UPLOADS:-$(ls -1t "$BACKUP_DIR/uploads"/outpaws-uploads-*.tar.gz 2>/dev/null | head -n1 || true)}"
if [[ -n "${UP_FILE:-}" && -f "$UP_FILE" ]]; then
  echo "[restore] restoring uploads from $UP_FILE ..."
  docker compose cp "$UP_FILE" "backend:/tmp/up.tar.gz"
  docker compose exec -T backend sh -c \
    "mkdir -p /app/apps/backend/static && tar -xzf /tmp/up.tar.gz -C /app/apps/backend/static && rm -f /tmp/up.tar.gz"
  echo "[restore] uploads restore complete."
else
  echo "[restore] (skipping uploads — none provided/found)"
fi

echo "[restore] DONE. (Backend was stopped during the swap and is now running.)"
echo "          If anything looks stale:  docker compose restart backend"
