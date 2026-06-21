#!/bin/sh
# =============================================================================
# generate-analytics-report.sh — Weekly Analytics Report Generator
# =============================================================================
# Generates a comprehensive weekly analytics report.
# Called by cron every Monday at 5:00 AM UTC.
#
# Environment variables:
#   BACKEND_URL       - Backend API base URL
#   REPORT_WEEK_OFFSET - Number of weeks to look back (default: 1)
#   SLACK_WEBHOOK_URL  - Optional Slack webhook
# =============================================================================

set -e

BACKEND_URL="${BACKEND_URL:-http://backend:3000}"
REPORT_WEEK_OFFSET="${REPORT_WEEK_OFFSET:-1}"
PID_FILE="/tmp/generate-analytics-report.pid"

mkdir -p "$(dirname "$PID_FILE")"

if [ -f "$PID_FILE" ] && kill -0 "$(cat "$PID_FILE")" 2>/dev/null; then
    echo "[$(date -u +%Y-%m-%dT%H:%M:%SZ)] Analytics report generation already running"
    exit 0
fi

echo $$ > "$PID_FILE"
trap 'rm -f "$PID_FILE"' EXIT

# Calculate the week range
END_DATE=$(date -u +%Y-%m-%d)
START_DATE=$(date -u -d "$((REPORT_WEEK_OFFSET * 7)) days ago" +%Y-%m-%d 2>/dev/null || \
             date -u -v- "$((REPORT_WEEK_OFFSET * 7))"d +%Y-%m-%d)

echo "[$(date -u +%Y-%m-%dT%H:%M:%SZ)] Generating weekly analytics report (${START_DATE} to ${END_DATE})..."

HTTP_RESPONSE=$(curl -s -o /tmp/analytics-report.json -w "%{http_code}" \
    -X POST "${BACKEND_URL}/api/admin/analytics-report" \
    -H "Content-Type: application/json" \
    -H "X-Cron-Secret: ${CRON_SECRET:-}" \
    -d "{
        \"start_date\": \"${START_DATE}\",
        \"end_date\": \"${END_DATE}\",
        \"formats\": [\"json\",\"html\",\"csv\"]
    }" \
    --max-time 600 \
    --connect-timeout 10 2>&1)

if [ "$HTTP_RESPONSE" = "200" ]; then
    REPORT_DATA=$(cat /tmp/analytics-report.json 2>/dev/null || echo '{}')
    echo "[$(date -u +%Y-%m-%dT%H:%M:%SZ)] Weekly analytics report generated"

    # Post summary to Slack
    if [ -n "${SLACK_WEBHOOK_URL:-}" ]; then
        TOTAL_USERS=$(echo "$REPORT_DATA" | sed 's/.*"total_users"://' | sed 's/[ ,}].*//')
        TOTAL_GENERATIONS=$(echo "$REPORT_DATA" | sed 's/.*"total_generations"://' | sed 's/[ ,}].*//')
        AVG_LATENCY=$(echo "$REPORT_DATA" | sed 's/.*"avg_latency_ms"://' | sed 's/[ ,}].*//')
        ERROR_RATE=$(echo "$REPORT_DATA" | sed 's/.*"error_rate"://' | sed 's/[ ,}].*//')

        curl -s -X POST "$SLACK_WEBHOOK_URL" \
            -H "Content-Type: application/json" \
            -d "{
                \"text\": \"*📈 AI Studio Weekly Report*\n*Period:* ${START_DATE} to ${END_DATE}\n*Active Users:* ${TOTAL_USERS:-N/A}\n*Generations:* ${TOTAL_GENERATIONS:-N/A}\n*Avg Latency:* ${AVG_LATENCY:-N/A}ms\n*Error Rate:* ${ERROR_RATE:-N/A}%\"
            }" \
            --max-time 10 2>/dev/null || true
        echo "[$(date -u +%Y-%m-%dT%H:%M:%SZ)] Report summary posted to Slack"
    fi
elif [ "$HTTP_RESPONSE" = "404" ]; then
    echo "[$(date -u +%Y-%m-%dT%H:%M:%SZ)] Analytics report endpoint not available"
else
    echo "[$(date -u +%Y-%m-%dT%H:%M:%SZ)] Analytics report returned HTTP ${HTTP_RESPONSE}"
    exit 1
fi
