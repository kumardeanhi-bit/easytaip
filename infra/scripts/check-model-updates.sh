#!/bin/sh
# =============================================================================
# check-model-updates.sh — Weekly Model Update Checker
# =============================================================================
# Checks for new AI model versions from configured providers.
# Called by cron every Sunday at 6:00 AM UTC.
#
# Environment variables:
#   BACKEND_URL      - Backend API base URL
#   PROVIDERS        - Comma-separated list of providers to check
#   NOTIFY_SLACK     - Whether to post results to Slack
# =============================================================================

set -e

BACKEND_URL="${BACKEND_URL:-http://backend:3000}"
PROVIDERS="${PROVIDERS:-openai,anthropic,huggingface,ollama}"
NOTIFY_SLACK="${NOTIFY_SLACK:-true}"
PID_FILE="/tmp/check-model-updates.pid"

mkdir -p "$(dirname "$PID_FILE")"

if [ -f "$PID_FILE" ] && kill -0 "$(cat "$PID_FILE")" 2>/dev/null; then
    echo "[$(date -u +%Y-%m-%dT%H:%M:%SZ)] Model update check already running"
    exit 0
fi

echo $$ > "$PID_FILE"
trap 'rm -f "$PID_FILE"' EXIT

echo "[$(date -u +%Y-%m-%dT%H:%M:%SZ)] Checking for model updates from: ${PROVIDERS}..."

# Fetch current model list from backend
CURRENT_MODELS=$(curl -s -f "${BACKEND_URL}/api/admin/models" \
    -H "X-Cron-Secret: ${CRON_SECRET:-}" \
    --max-time 30 \
    --connect-timeout 10 2>/dev/null || echo '{}')

if [ -z "$CURRENT_MODELS" ] || [ "$CURRENT_MODELS" = "{}" ]; then
    echo "[$(date -u +%Y-%m-%dT%H:%M:%SZ)] No current model data available from backend"
fi

# Check each provider for updates
UPDATES_FOUND="false"
UPDATES_JSON=""

IFS=','
for PROVIDER in $PROVIDERS; do
    PROVIDER=$(echo "$PROVIDER" | tr -d ' ')
    echo "[$(date -u +%Y-%m-%dT%H:%M:%SZ)] Checking ${PROVIDER}..."

    PROVIDER_UPDATES=$(curl -s -f -X POST "${BACKEND_URL}/api/admin/check-provider-models" \
        -H "Content-Type: application/json" \
        -H "X-Cron-Secret: ${CRON_SECRET:-}" \
        -d "{\"provider\": \"${PROVIDER}\"}" \
        --max-time 120 \
        --connect-timeout 10 2>/dev/null || echo '{"updates":[]}')

    UPDATE_COUNT=$(echo "$PROVIDER_UPDATES" | sed 's/.*"updates"://' | sed 's/].*/]/' | tr -d '[]' | tr ',' '\n' | wc -l | tr -d ' ')

    if [ "$UPDATE_COUNT" -gt 0 ] && [ "$UPDATE_COUNT" != "0" ]; then
        UPDATES_FOUND="true"
        echo "[$(date -u +%Y-%m-%dT%H:%M:%SZ)] ${UPDATE_COUNT} update(s) available for ${PROVIDER}"
        UPDATES_JSON="${UPDATES_JSON}${PROVIDER}: ${UPDATE_COUNT} updates, "
    else
        echo "[$(date -u +%Y-%m-%dT%H:%M:%SZ)] No updates for ${PROVIDER}"
    fi
done

# Post results
if [ "$UPDATES_FOUND" = "true" ]; then
    echo "[$(date -u +%Y-%m-%dT%H:%M:%SZ)] Model updates available: ${UPDATES_JSON}"

    if [ "$NOTIFY_SLACK" = "true" ] && [ -n "${SLACK_WEBHOOK_URL:-}" ]; then
        curl -s -X POST "$SLACK_WEBHOOK_URL" \
            -H "Content-Type: application/json" \
            -d "{
                \"text\": \"*🤖 Model Update Check Complete*\nUpdates found: ${UPDATES_JSON}\nReview at: ${BACKEND_URL}/admin/models/pending\"
            }" \
            --max-time 10 2>/dev/null || true
        echo "[$(date -u +%Y-%m-%dT%H:%M:%SZ)] Notification sent to Slack"
    fi
else
    echo "[$(date -u +%Y-%m-%dT%H:%M:%SZ)] All models up to date"
fi

# Save pending updates for review
echo "{\"checked_at\": \"$(date -u +%Y-%m-%dT%H:%M:%SZ)\", \"updates_found\": ${UPDATES_FOUND}, \"details\": \"${UPDATES_JSON}\"}" \
    > /tmp/pending-model-updates.json

echo "[$(date -u +%Y-%m-%dT%H:%M:%SZ)] Model update check complete"
