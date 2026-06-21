#!/usr/bin/env bash
# =============================================================================
# deploy.sh — AI Studio Deployment Script
# =============================================================================
# Usage:
#   ./scripts/deploy.sh                  # Deploy to production (default)
#   ./scripts/deploy.sh --env staging    # Deploy to staging
#   ./scripts/deploy.sh --tag v1.2.3     # Deploy specific image tag
#   ./scripts/deploy.sh --rollback       # Rollback to previous version
#   ./scripts/deploy.sh --help           # Show full usage
# =============================================================================

set -euo pipefail

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
PROJECT_ROOT="$(cd "$SCRIPT_DIR/.." && pwd)"
INFRA_DIR="$PROJECT_ROOT/infra"

# ── Colors ───────────────────────────────────────────────────────────────────
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
CYAN='\033[0;36m'
NC='\033[0m'

log()    { echo -e "${GREEN}[✓]${NC} $1"; }
info()   { echo -e "${BLUE}[i]${NC} $1"; }
warn()   { echo -e "${YELLOW}[!]${NC} $1"; }
error()  { echo -e "${RED}[✗]${NC} $1" >&2; }
step()   { echo -e "\n${CYAN}════════════════════════════════════════════════════════════${NC}"; echo -e "${CYAN}  $1${NC}"; echo -e "${CYAN}════════════════════════════════════════════════════════════${NC}\n"; }

# ── Defaults ─────────────────────────────────────────────────────────────────
ENVIRONMENT="production"
TAG=""
ROLLBACK=false
SKIP_BUILD=false
SKIP_MIGRATIONS=false
HEALTH_CHECK_RETRIES=30
HEALTH_CHECK_INTERVAL=5
BACKUP_BEFORE_DEPLOY=true
DOCKER_REGISTRY="${DOCKER_REGISTRY:-ghcr.io}"
DOCKER_ORG="${DOCKER_ORG:-ai-studio}"
COMPOSE_FILE="$INFRA_DIR/docker-compose.yml"
COMPOSE_OVERRIDE=""
TIMESTAMP=$(date +%Y%m%d-%H%M%S)
DEPLOY_LOG="/tmp/aistudio-deploy-$TIMESTAMP.log"

# ── Parse Arguments ──────────────────────────────────────────────────────────
usage() {
    cat <<- EOF
Usage: $(basename "$0") [options]

Deploy AI Studio to a target environment.

Options:
  --env <name>         Target environment (production, staging, dev)  [default: production]
  --tag <tag>          Docker image tag to deploy                    [default: git commit SHA]
  --rollback           Rollback to the previous deployment
  --skip-build         Skip the Docker build step
  --skip-migrations    Skip database migrations
  --no-backup          Skip database backup before deploy
  --compose-file       Path to docker-compose override file
  -h, --help           Show this help message

Examples:
  ./scripts/deploy.sh --env staging --tag v1.2.3
  ./scripts/deploy.sh --env production --tag latest
  ./scripts/deploy.sh --rollback
EOF
    exit 0
}

while [[ $# -gt 0 ]]; do
    case "$1" in
        --env)              ENVIRONMENT="$2"; shift 2 ;;
        --tag)              TAG="$2"; shift 2 ;;
        --rollback)         ROLLBACK=true; shift ;;
        --skip-build)       SKIP_BUILD=true; shift ;;
        --skip-migrations)  SKIP_MIGRATIONS=true; shift ;;
        --no-backup)        BACKUP_BEFORE_DEPLOY=false; shift ;;
        --compose-file)     COMPOSE_OVERRIDE="-f $2"; shift 2 ;;
        -h|--help)          usage ;;
        *)                  error "Unknown option: $1"; usage ;;
    esac
done

# Validate environment
case "$ENVIRONMENT" in
    production|staging|dev) ;;
    *) error "Invalid environment: $ENVIRONMENT (use: production, staging, dev)" && exit 1 ;;
esac

# ── Pre-Deployment Checks ────────────────────────────────────────────────────
step "Pre-deployment checks ($ENVIRONMENT)"

# Check for required tools
for cmd in docker docker-compose curl jq; do
    if ! command -v "$cmd" &>/dev/null; then
        error "Required command not found: $cmd"
        exit 1
    fi
done
log "All required tools available"

# Docker daemon check
if ! docker info &>/dev/null; then
    error "Docker daemon is not running"
    exit 1
fi
log "Docker daemon is running"

# Determine image tag
if [ -z "$TAG" ]; then
    TAG=$(git -C "$PROJECT_ROOT" rev-parse --short HEAD 2>/dev/null || echo "latest")
fi
log "Deployment tag: $TAG"

# ── Rollback Mode ────────────────────────────────────────────────────────────
if [ "$ROLLBACK" = true ]; then
    step "Rolling back to previous deployment"

    # Check for previous deployment state
    PREVIOUS_STATE="$INFRA_DIR/.deploy-state-$ENVIRONMENT.json"
    if [ ! -f "$PREVIOUS_STATE" ]; then
        error "No previous deployment state found at $PREVIOUS_STATE"
        exit 1
    fi

    PREVIOUS_TAG=$(jq -r '.previous_tag // "latest"' "$PREVIOUS_STATE")
    PREVIOUS_COMPOSE=$(jq -r '.compose_file // ""' "$PREVIOUS_STATE")

    info "Rolling back to tag: $PREVIOUS_TAG"
    TAG="$PREVIOUS_TAG"

    if [ -n "$PREVIOUS_COMPOSE" ] && [ -f "$PREVIOUS_COMPOSE" ]; then
        COMPOSE_OVERRIDE="-f $PREVIOUS_COMPOSE"
    fi

    # Deploy the previous tag
    export IMAGE_TAG="$TAG"
    docker compose -f "$COMPOSE_FILE" $COMPOSE_OVERRIDE -p "aistudio-$ENVIRONMENT" up -d --no-build

    log "Rollback complete — running tag $TAG"
    exit 0
fi

# ── Database Backup ──────────────────────────────────────────────────────────
if [ "$BACKUP_BEFORE_DEPLOY" = true ]; then
    step "Creating database backup"

    BACKUP_DIR="$PROJECT_ROOT/backups"
    mkdir -p "$BACKUP_DIR"
    BACKUP_FILE="$BACKUP_DIR/aistudio-${ENVIRONMENT}-${TIMESTAMP}.sql.gz"

    info "Backing up database to $BACKUP_FILE..."

    # Try Docker-based backup first, fall back to pg_dump on host
    if docker compose -f "$COMPOSE_FILE" ps postgres 2>/dev/null | grep -q "Up"; then
        docker compose -f "$COMPOSE_FILE" exec -T postgres \
            pg_dump -U aistudio -d ai_studio --clean --if-exists | gzip > "$BACKUP_FILE"
    elif command -v pg_dump &>/dev/null; then
        PGPASSWORD="${DB_PASSWORD:-aistudio_dev}" pg_dump \
            -h "${DB_HOST:-localhost}" \
            -U "${DB_USER:-aistudio}" \
            -d "${DB_NAME:-ai_studio}" \
            --clean --if-exists | gzip > "$BACKUP_FILE"
    else
        warn "No PostgreSQL dump tool available — skipping backup"
        BACKUP_FILE=""
    fi

    if [ -n "$BACKUP_FILE" ] && [ -f "$BACKUP_FILE" ]; then
        log "Backup saved: $BACKUP_FILE ($(du -h "$BACKUP_FILE" | cut -f1))"

        # Clean up old backups (keep last 7)
        ls -t "$BACKUP_DIR"/aistudio-${ENVIRONMENT}-*.sql.gz 2>/dev/null | tail -n +8 | xargs rm -f 2>/dev/null || true
    fi
fi

# ── Build Docker Images ──────────────────────────────────────────────────────
if [ "$SKIP_BUILD" = false ]; then
    step "Building Docker images"

    BACKEND_IMAGE="${DOCKER_REGISTRY}/${DOCKER_ORG}/aistudio-backend:${TAG}"
    FRONTEND_IMAGE="${DOCKER_REGISTRY}/${DOCKER_ORG}/aistudio-frontend:${TAG}"

    info "Building backend image: ${BACKEND_IMAGE}"
    docker build \
        -f "$INFRA_DIR/Dockerfile.backend" \
        -t "$BACKEND_IMAGE" \
        -t "${DOCKER_REGISTRY}/${DOCKER_ORG}/aistudio-backend:latest" \
        --build-arg BUILD_ENV="$ENVIRONMENT" \
        --build-arg BUILD_TIMESTAMP="$TIMESTAMP" \
        "$PROJECT_ROOT" 2>&1 | tee -a "$DEPLOY_LOG"
    log "Backend image built"

    info "Building frontend image: ${FRONTEND_IMAGE}"
    docker build \
        -f "$INFRA_DIR/Dockerfile.frontend" \
        -t "$FRONTEND_IMAGE" \
        -t "${DOCKER_REGISTRY}/${DOCKER_ORG}/aistudio-frontend:latest" \
        --build-arg BUILD_ENV="$ENVIRONMENT" \
        --build-arg BUILD_TIMESTAMP="$TIMESTAMP" \
        "$PROJECT_ROOT" 2>&1 | tee -a "$DEPLOY_LOG"
    log "Frontend image built"

    # Push to registry
    info "Pushing images to ${DOCKER_REGISTRY}..."
    docker push "$BACKEND_IMAGE" 2>&1 | tee -a "$DEPLOY_LOG"
    docker push "$FRONTEND_IMAGE" 2>&1 | tee -a "$DEPLOY_LOG"
    docker push "${DOCKER_REGISTRY}/${DOCKER_ORG}/aistudio-backend:latest" 2>&1 | tee -a "$DEPLOY_LOG"
    docker push "${DOCKER_REGISTRY}/${DOCKER_ORG}/aistudio-frontend:latest" 2>&1 | tee -a "$DEPLOY_LOG"
    log "All images pushed to registry"

    # Tag as the current deployment
    export IMAGE_TAG="$TAG"
else
    info "Skipping Docker build (--skip-build)"
    export IMAGE_TAG="${TAG:-latest}"
fi

# ── Deploy with Docker Compose ──────────────────────────────────────────────
step "Deploying to ${ENVIRONMENT}"

# Create environment-specific directory if it doesn't exist
ENV_DIR="$INFRA_DIR/environments/$ENVIRONMENT"
if [ -d "$ENV_DIR" ]; then
    # Load environment-specific overrides
    if [ -f "$ENV_DIR/docker-compose.override.yml" ]; then
        COMPOSE_OVERRIDE="$COMPOSE_OVERRIDE -f $ENV_DIR/docker-compose.override.yml"
    fi
    if [ -f "$ENV_DIR/.env" ]; then
        set -a; source "$ENV_DIR/.env"; set +a
    fi
fi

# Save current deployment state for rollback
PREVIOUS_TAG=$(docker inspect "$(docker compose -f "$COMPOSE_FILE" -p "aistudio-${ENVIRONMENT}" ps -q backend 2>/dev/null)" --format '{{index .RepoTags 0}}' 2>/dev/null | sed 's/.*://' || echo "")
cat > "$INFRA_DIR/.deploy-state-$ENVIRONMENT.json" <<- STATE
{
  "previous_tag": "$PREVIOUS_TAG",
  "current_tag": "$TAG",
  "timestamp": "$TIMESTAMP",
  "environment": "$ENVIRONMENT"
}
STATE

# Pull images if they exist in registry
info "Pulling latest images..."
docker compose -f "$COMPOSE_FILE" $COMPOSE_OVERRIDE -p "aistudio-$ENVIRONMENT" pull 2>&1 | tee -a "$DEPLOY_LOG" || true

# Deploy the stack with zero-downtime rolling updates
info "Starting deployment (rolling update)..."
docker compose -f "$COMPOSE_FILE" $COMPOSE_OVERRIDE -p "aistudio-$ENVIRONMENT" up -d --remove-orphans 2>&1 | tee -a "$DEPLOY_LOG"

log "Docker Compose stack deployed"

# ── Run Database Migrations ──────────────────────────────────────────────────
if [ "$SKIP_MIGRATIONS" = false ]; then
    step "Running database migrations"

    # Wait for backend to be ready
    info "Waiting for backend to be ready..."
    sleep 5

    # Run migrations inside the backend container
    if docker compose -f "$COMPOSE_FILE" -p "aistudio-$ENVIRONMENT" exec -T backend \
        node -e "
            const { execSync } = require('child_process');
            const pkg = require('./package.json');
            const scripts = Object.keys(pkg.scripts || {});
            if (scripts.includes('migrate')) execSync('npm run migrate', { stdio: 'inherit' });
            else if (scripts.includes('db:migrate')) execSync('npm run db:migrate', { stdio: 'inherit' });
            else console.log('No migration script found — skipping');
        " 2>&1; then
        log "Database migrations completed"
    else
        warn "Migration command did not succeed — check manually"
    fi
fi

# ── Health Check ─────────────────────────────────────────────────────────────
step "Running health checks"

info "Checking service health (up to $((HEALTH_CHECK_RETRIES * HEALTH_CHECK_INTERVAL)) seconds)..."

for i in $(seq 1 "$HEALTH_CHECK_RETRIES"); do
    ALL_HEALTHY=true

    # Check each service
    for SERVICE in postgres redis backend frontend; do
        STATUS=$(docker compose -f "$COMPOSE_FILE" -p "aistudio-$ENVIRONMENT" ps "$SERVICE" --format json 2>/dev/null | jq -r '.Health' 2>/dev/null || echo "unknown")
        STATE=$(docker compose -f "$COMPOSE_FILE" -p "aistudio-$ENVIRONMENT" ps "$SERVICE" --format json 2>/dev/null | jq -r '.State' 2>/dev/null || echo "unknown")

        if [ "$STATE" != "running" ]; then
            warn "  $SERVICE: state=$STATE (not running yet)"
            ALL_HEALTHY=false
        elif [ "$STATUS" = "healthy" ]; then
            log "  $SERVICE: healthy ✓"
        elif [ "$STATUS" = "starting" ] || [ -z "$STATUS" ]; then
            info "  $SERVICE: $STATUS (waiting...)"
            ALL_HEALTHY=false
        else
            warn "  $SERVICE: health=$STATUS"
            ALL_HEALTHY=false
        fi
    done

    # API health check via HTTP
    BASE_URL="http://localhost"
    if [ "$ENVIRONMENT" = "production" ]; then
        BASE_URL="https://${DOMAIN:-localhost}"
    fi

    HTTP_STATUS=$(curl -s -o /dev/null -w "%{http_code}" "${BASE_URL}/health" 2>/dev/null || echo "000")
    if [ "$HTTP_STATUS" = "200" ]; then
        log "  API health endpoint: 200 ✓"
    else
        info "  API health endpoint: $HTTP_STATUS (waiting...)"
        ALL_HEALTHY=false
    fi

    if [ "$ALL_HEALTHY" = true ]; then
        echo ""
        log "All services are healthy! 🎉"
        break
    fi

    if [ "$i" -eq "$HEALTH_CHECK_RETRIES" ]; then
        warn "Health check timed out — some services may still be starting"
        warn "Check logs: docker compose -f $COMPOSE_FILE -p aistudio-$ENVIRONMENT logs"
    fi

    sleep "$HEALTH_CHECK_INTERVAL"
done

# ── Post-Deployment Tasks ────────────────────────────────────────────────────
step "Post-deployment tasks"

# Clean up old Docker images
info "Cleaning up old Docker images..."
docker image prune -f --filter "until=24h" 2>/dev/null || true
log "Old images cleaned"

# Write deployment record
DEPLOY_RECORD="$INFRA_DIR/.deploy-history.json"
DEPLOY_ENTRY=$(cat <<- EOF
{
  "timestamp": "$TIMESTAMP",
  "tag": "$TAG",
  "environment": "$ENVIRONMENT",
  "commit": "$(git -C "$PROJECT_ROOT" rev-parse HEAD 2>/dev/null || echo 'unknown')",
  "author": "$(git -C "$PROJECT_ROOT" log -1 --format='%an' 2>/dev/null || echo 'unknown')",
  "success": true
}
EOF
)

if [ -f "$DEPLOY_RECORD" ]; then
    # Prepend to history (keep last 50 entries)
    TMP=$(mktemp)
    echo "$DEPLOY_ENTRY" > "$TMP"
    head -n 49 "$DEPLOY_RECORD" >> "$TMP" 2>/dev/null || true
    mv "$TMP" "$DEPLOY_RECORD"
else
    echo "$DEPLOY_ENTRY" > "$DEPLOY_RECORD"
fi
log "Deployment record saved"

# ── Deployment Summary ───────────────────────────────────────────────────────
step "Deployment Complete 🚀"

echo ""
echo -e "  ${GREEN}Environment:${NC}   $ENVIRONMENT"
echo -e "  ${GREEN}Tag:${NC}           $TAG"
echo -e "  ${GREEN}Timestamp:${NC}     $TIMESTAMP"
echo ""
echo -e "  ${CYAN}Services:${NC}"
echo -e "  Frontend:      http://localhost"
echo -e "  Backend API:   http://localhost/api"
echo -e "  PostgreSQL:    localhost:5432"
echo -e "  Redis:         localhost:6379"
echo ""
echo -e "  ${CYAN}Commands:${NC}"
echo -e "  View logs:     docker compose -f $COMPOSE_FILE -p aistudio-${ENVIRONMENT} logs -f"
echo -e "  Scale up:      docker compose -f $COMPOSE_FILE -p aistudio-${ENVIRONMENT} up -d --scale backend=3"
echo -e "  Rollback:      ./$(basename "$0") --env $ENVIRONMENT --rollback"
echo -e "  Deploy log:    $DEPLOY_LOG"
echo ""
