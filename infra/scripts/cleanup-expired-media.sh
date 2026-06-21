#!/bin/sh
# =============================================================================
# cleanup-expired-media.sh — Daily Expired Media Cleanup
# =============================================================================
# Removes expired/orphaned media files from storage and database.
# Called by cron daily at 3:00 AM UTC.
#
# Environment variables (set in docker-compose):
#   BACKEND_URL           - Backend API base URL
#   MEDIA_RETENTION_DAYS  - Days to retain media (default: 90)
#   DRY_RUN               - Set to "true" to simulate without deleting
# =============================================================================

set -e

BACKEND_URL="${BACKEND_URL:-http://backend:3000}"
MEDIA_RETENTION_DAYS="${MEDIA_RETENTION_DAYS:-90}"
DRY_RUN="${DRY_RUN:-false}"
LOCK_FILE="/tmp/cron-locks/cleanup-expired-media.lock"
PID_FILE="/tmp/cleanup-expired-media.pid"

mkdir -p "$(dirname "$LOCK_FILE")" "$(dirname "$PID_FILE")"

if [ -f "$PID_FILE" ] && kill -0 "$(cat "$PID_FILE")" 2>/dev/null; then
    echo "[$(date -u +%Y-%m-%dT%H:%M:%SZ)] Media cleanup already running (PID: $(cat "$PID_FILE"))"
    exit 0
fi

echo $$ > "$PID_FILE"
trap 'rm -f "$PID_FILE"' EXIT

echo "[$(date -u +%Y-%m-%dT%H:%M:%SZ)] Starting media cleanup (retention: ${MEDIA_RETENTION_DAYS} days, dry-run: ${DRY_RUN})..."

# Call the backend API
HTTP_RESPONSE=$(curl -s -o /tmp/cleanup-response.json -w "%{http_code}" \
    -X POST "${BACKEND_URL}/api/admin/cleanup-media" \
    -H "Content-Type: application/json" \
    -H "X-Cron-Secret: ${CRON_SECRET:-}" \
    -d "{\"retention_days\": ${MEDIA_RETENTION_DAYS}, \"dry_run\": ${DRY_RUN}}" \
    --max-time 3600 \
    --connect-timeout 10 2>&1)

if [ "$HTTP_RESPONSE" = "200" ]; then
    RESULT=$(cat /tmp/cleanup-response.json 2>/dev/null || echo '{}')
    DELETED=$(echo "$RESULT" | sed 's/.*"deleted"://' | sed 's/[ ,}].*//')
    SPACE=$(echo "$RESULT" | sed 's/.*"space_freed"://' | sed 's/[ "}].*//')
    echo "[$(date -u +%Y-%m-%dT%H:%M:%SZ)] Cleanup complete: ${DELETED:-0} files removed, ${SPACE:-0}B freed"
elif [ "$HTTP_RESPONSE" = "404" ]; then
    echo "[$(date -u +%Y-%m-%dT%H:%M:%SZ)] Cleanup endpoint not available (not yet implemented)"
else
    echo "[$(date -u +%Y-%m-%dT%H:%M:%SZ)] Cleanup returned HTTP ${HTTP_RESPONSE} — may need manual intervention"
    exit 1
fi
