#!/bin/sh
# =============================================================================
# generate-usage-summary.sh — Daily Usage Summary Generator
# =============================================================================
# Generates a summary of platform usage for the previous day.
# Called by cron daily at 4:00 AM UTC.
#
# Environment variables:
#   BACKEND_URL     - Backend API base URL
#   SLACK_WEBHOOK_URL - Optional Slack webhook for notifications
# =============================================================================

set -e

BACKEND_URL="${BACKEND_URL:-http://backend:3000}"
PID_FILE="/tmp/generate-usage-summary.pid"

mkdir -p "$(dirname "$PID_FILE")"

if [ -f "$PID_FILE" ] && kill -0 "$(cat "$PID_FILE")" 2>/dev/null; then
    echo "[$(date -u +%Y-%m-%dT%H:%M:%SZ)] Usage summary generation already running"
    exit 0
fi

echo $$ > "$PID_FILE"
trap 'rm -f "$PID_FILE"' EXIT

YESTERDAY=$(date -u -d "1 day ago" +%Y-%m-%d 2>/dev/null || date -u -v-1d +%Y-%m-%d)
echo "[$(date -u +%Y-%m-%dT%H:%M:%SZ)] Generating usage summary for ${YESTERDAY}..."

HTTP_RESPONSE=$(curl -s -o /tmp/usage-summary-response.json -w "%{http_code}" \
    -X POST "${BACKEND_URL}/api/admin/usage-summary" \
    -H "Content-Type: application/json" \
    -H "X-Cron-Secret: ${CRON_SECRET:-}" \
    -d "{\"date\": \"${YESTERDAY}\", \"format\": \"json\"}" \
    --max-time 300 \
    --connect-timeout 10 2>&1)

if [ "$HTTP_RESPONSE" = "200" ]; then
    SUMMARY=$(cat /tmp/usage-summary-response.json 2>/dev/null || echo '{}')
    echo "[$(date -u +%Y-%m-%dT%H:%M:%SZ)] Usage summary generated for ${YESTERDAY}"

    # Post to Slack if webhook is configured
    if [ -n "${SLACK_WEBHOOK_URL:-}" ]; then
        curl -s -X POST "$SLACK_WEBHOOK_URL" \
            -H "Content-Type: application/json" \
            -d "{\"text\": \"📊 *AI Studio Daily Summary - ${YESTERDAY}*\n\`\`\`${SUMMARY}\`\`\`\"}" \
            --max-time 10 2>/dev/null || true
        echo "[$(date -u +%Y-%m-%dT%H:%M:%SZ)] Summary posted to Slack"
    fi
elif [ "$HTTP_RESPONSE" = "404" ]; then
    echo "[$(date -u +%Y-%m-%dT%H:%M:%SZ)] Usage summary endpoint not available"
else
    echo "[$(date -u +%Y-%m-%dT%H:%M:%SZ)] Usage summary returned HTTP ${HTTP_RESPONSE}"
    exit 1
fi
