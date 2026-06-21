#!/bin/sh
# =============================================================================
# process-generation-queue.sh — Hourly Generation Queue Processor
# =============================================================================
# Processes pending AI generation requests from the Redis queue.
# Called by cron every hour.
#
# Environment variables (set in docker-compose):
#   BACKEND_URL      - Backend API base URL (default: http://backend:3000)
#   QUEUE_BATCH_SIZE - Max items to process per batch (default: 10)
#   NODE_ENV         - Environment name
# =============================================================================

set -e

BACKEND_URL="${BACKEND_URL:-http://backend:3000}"
QUEUE_BATCH_SIZE="${QUEUE_BATCH_SIZE:-10}"
LOCK_FILE="/tmp/cron-locks/process-generation-queue.lock"
PID_FILE="/tmp/process-generation-queue.pid"

# Ensure lock directory exists
mkdir -p "$(dirname "$LOCK_FILE")" "$(dirname "$PID_FILE")"

# Simple file-based lock to prevent concurrent runs
if [ -f "$PID_FILE" ] && kill -0 "$(cat "$PID_FILE")" 2>/dev/null; then
    echo "[$(date -u +%Y-%m-%dT%H:%M:%SZ)] Generation queue processor already running (PID: $(cat "$PID_FILE"))"
    exit 0
fi

echo $$ > "$PID_FILE"
trap 'rm -f "$PID_FILE"' EXIT

echo "[$(date -u +%Y-%m-%dT%H:%M:%SZ)] Starting generation queue processor..."

# Call the backend API to process the queue
HTTP_RESPONSE=$(curl -s -o /tmp/process-queue-response.json -w "%{http_code}" \
    -X POST "${BACKEND_URL}/api/admin/process-generation-queue" \
    -H "Content-Type: application/json" \
    -H "X-Cron-Secret: ${CRON_SECRET:-}" \
    -d "{\"batch_size\": ${QUEUE_BATCH_SIZE}}" \
    --max-time 600 \
    --connect-timeout 10 2>&1)

if [ "$HTTP_RESPONSE" = "200" ]; then
    RESULT=$(cat /tmp/process-queue-response.json 2>/dev/null || echo '{}')
    PROCESSED=$(echo "$RESULT" | sed 's/.*"processed"://' | sed 's/[ ,}].*//')
    FAILED=$(echo "$RESULT" | sed 's/.*"failed"://' | sed 's/[ ,}].*//')
    echo "[$(date -u +%Y-%m-%dT%H:%M:%SZ)] Queue processed: ${PROCESSED:-0} succeeded, ${FAILED:-0} failed"
elif [ "$HTTP_RESPONSE" = "404" ]; then
    echo "[$(date -u +%Y-%m-%dT%H:%M:%SZ)] Generation queue endpoint not available (not yet implemented)"
else
    echo "[$(date -u +%Y-%m-%dT%H:%M:%SZ)] Queue processing returned HTTP ${HTTP_RESPONSE}"
    curl -s -X POST "${BACKEND_URL}/api/admin/cron-failure" \
        -H "Content-Type: application/json" \
        -H "X-Cron-Secret: ${CRON_SECRET:-}" \
        -d "{\"job\":\"process-generation-queue\",\"status\":${HTTP_RESPONSE}}" \
        --max-time 10 2>/dev/null || true
    exit 1
fi
