#!/usr/bin/env bash
# =============================================================================
# setup.sh — AI Studio One-Command Setup
# =============================================================================
# Usage:
#   chmod +x scripts/setup.sh && ./scripts/setup.sh
#
# This script:
#   1. Checks prerequisites (Node.js, npm, Docker)
#   2. Installs all dependencies (backend + frontend)
#   3. Sets up environment configuration
#   4. Creates the database and runs migrations
#   5. Seeds default data
#   6. Starts development servers
# =============================================================================

set -euo pipefail

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
PROJECT_ROOT="$(cd "$SCRIPT_DIR/.." && pwd)"

# ── Colors ───────────────────────────────────────────────────────────────────
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
CYAN='\033[0;36m'
NC='\033[0m' # No Color

log()     { echo -e "${GREEN}[✓]${NC} $1"; }
info()    { echo -e "${BLUE}[i]${NC} $1"; }
warn()    { echo -e "${YELLOW}[!]${NC} $1"; }
error()   { echo -e "${RED}[✗]${NC} $1"; }
step()    { echo -e "\n${CYAN}════════════════════════════════════════════════════════════${NC}"; echo -e "${CYAN}  $1${NC}"; echo -e "${CYAN}════════════════════════════════════════════════════════════${NC}\n"; }

# ── Config ───────────────────────────────────────────────────────────────────
NODE_VERSION_REQUIRED="18.0.0"
COMPOSE_FILE="$PROJECT_ROOT/infra/docker-compose.yml"

# Parse optional flags
DB_BACKEND="${1:-docker}"  # docker, sqlite, host
MODE="${2:-dev}"            # dev, prod

# ── Prerequisites ────────────────────────────────────────────────────────────
step "Checking prerequisites"

command_exists() {
    command -v "$1" &> /dev/null
}

# Node.js
if command_exists node; then
    NODE_VERSION=$(node -v | sed 's/v//')
    log "Node.js $NODE_VERSION found"
    if [ "$(printf '%s\n' "$NODE_VERSION_REQUIRED" "$NODE_VERSION" | sort -V | head -n1)" = "$NODE_VERSION_REQUIRED" ]; then
        log "Node.js version $NODE_VERSION meets minimum $NODE_VERSION_REQUIRED"
    else
        error "Node.js $NODE_VERSION_REQUIRED+ required (found $NODE_VERSION)"
        exit 1
    fi
else
    error "Node.js is not installed. Install it from https://nodejs.org/"
    exit 1
fi

# npm
if command_exists npm; then
    NPM_VERSION=$(npm -v)
    log "npm $NPM_VERSION found"
else
    error "npm is not installed."
    exit 1
fi

# Docker (optional — only needed for containerized database)
if [ "$DB_BACKEND" = "docker" ]; then
    if command_exists docker; then
        log "Docker found: $(docker -v)"
        if command_exists docker-compose || docker compose version &>/dev/null; then
            log "Docker Compose found"
        else
            error "Docker Compose not found. Install it from https://docs.docker.com/compose/install/"
            exit 1
        fi
    else
        error "Docker is not installed but is required for DB_BACKEND=docker."
        info "Install Docker: https://docs.docker.com/get-docker/"
        info "Or run with: ./scripts/setup.sh sqlite (for file-based database)"
        exit 1
    fi
fi

log "All prerequisites satisfied!"

# ── Environment Configuration ────────────────────────────────────────────────
step "Setting up environment"

ENV_FILE="$PROJECT_ROOT/.env"
ENV_EXAMPLE="$PROJECT_ROOT/.env.example"

if [ ! -f "$ENV_FILE" ]; then
    if [ -f "$ENV_EXAMPLE" ]; then
        cp "$ENV_EXAMPLE" "$ENV_FILE"
        info "Created .env from .env.example"
    else
        warn "No .env.example found. Creating default .env..."
        cat > "$ENV_FILE" <<- 'EOF'
NODE_ENV=development
PORT=3000

# Database (adjust based on DB_BACKEND)
DB_HOST=localhost
DB_PORT=5432
DB_NAME=ai_studio
DB_USER=aistudio
DB_PASSWORD=aistudio_dev

# Redis
REDIS_HOST=localhost
REDIS_PORT=6379
REDIS_PASSWORD=redis_dev

# Authentication
JWT_SECRET=dev-jwt-secret-change-in-production
JWT_EXPIRES_IN=7d

# AI Providers (set your API keys here)
OPENAI_API_KEY=
ANTHROPIC_API_KEY=

# Storage
UPLOAD_DIR=./uploads
MAX_FILE_SIZE_MB=50

# Logging
LOG_LEVEL=debug
EOF
        info "Created default .env — edit it with your API keys"
    fi
else
    info ".env already exists, skipping"
fi

# Generate a secure random JWT secret for production
if [ "$MODE" = "prod" ]; then
    NEW_SECRET=$(openssl rand -hex 32 2>/dev/null || node -e "console.log(require('crypto').randomBytes(32).toString('hex'))")
    if [[ "$OSTYPE" == "darwin"* ]]; then
        sed -i '' "s/JWT_SECRET=.*/JWT_SECRET=$NEW_SECRET/" "$ENV_FILE"
    else
        sed -i "s/JWT_SECRET=.*/JWT_SECRET=$NEW_SECRET/" "$ENV_FILE"
    fi
    log "Generated secure JWT_SECRET"
fi

# ── Dependencies ─────────────────────────────────────────────────────────────
step "Installing dependencies"

cd "$PROJECT_ROOT"

# Backend dependencies
if [ -d "backend" ]; then
    info "Installing backend dependencies..."
    cd backend
    npm install
    log "Backend dependencies installed"
    cd "$PROJECT_ROOT"
elif [ -f "package.json" ]; then
    # Monorepo or single package
    info "Installing root dependencies..."
    npm install
    log "Root dependencies installed"
fi

# Frontend dependencies
if [ -d "frontend" ] && [ -f "frontend/package.json" ]; then
    info "Installing frontend dependencies..."
    cd frontend
    npm install
    log "Frontend dependencies installed"
    cd "$PROJECT_ROOT"
fi

# ── Database Setup ───────────────────────────────────────────────────────────
step "Setting up database"

start_docker_db() {
    info "Starting PostgreSQL and Redis via Docker Compose..."
    
    # Check if already running
    if docker compose -f "$COMPOSE_FILE" ps postgres 2>/dev/null | grep -q "Up"; then
        info "PostgreSQL is already running"
    else
        docker compose -f "$COMPOSE_FILE" up -d postgres redis
        log "Database containers started"
    fi

    # Wait for PostgreSQL to be healthy
    info "Waiting for PostgreSQL to be ready..."
    for i in $(seq 1 30); do
        if docker compose -f "$COMPOSE_FILE" exec -T postgres pg_isready -U aistudio -d ai_studio &>/dev/null; then
            log "PostgreSQL is accepting connections"
            break
        fi
        if [ "$i" -eq 30 ]; then
            error "PostgreSQL failed to start within 30 seconds"
            info "Check logs: docker compose -f $COMPOSE_FILE logs postgres"
            exit 1
        fi
        sleep 1
    done
}

setup_sqlite() {
    info "Using SQLite (no Docker needed)"
    mkdir -p "$PROJECT_ROOT/data"
}

case "$DB_BACKEND" in
    docker)
        start_docker_db
        ;;
    sqlite)
        setup_sqlite
        ;;
    host)
        info "Assuming PostgreSQL/Redis are already running on host"
        ;;
    *)
        error "Unknown DB backend: $DB_BACKEND (use: docker, sqlite, host)"
        exit 1
        ;;
esac

# Run migrations
if [ -d "$PROJECT_ROOT/backend/migrations" ]; then
    info "Running database migrations..."
    cd "$PROJECT_ROOT/backend"
    if grep -q "knex" package.json 2>/dev/null; then
        npx knex migrate:latest
        log "Migrations complete (Knex)"
    elif grep -q "prisma" package.json 2>/dev/null; then
        npx prisma migrate dev
        log "Migrations complete (Prisma)"
    elif grep -q "typeorm" package.json 2>/dev/null; then
        npx typeorm migration:run
        log "Migrations complete (TypeORM)"
    elif grep -q "sequelize" package.json 2>/dev/null; then
        npx sequelize db:migrate
        log "Migrations complete (Sequelize)"
    else
        # Generic — run SQL files
        if [ -d "$PROJECT_ROOT/infra/migrations" ]; then
            for f in "$PROJECT_ROOT/infra/migrations/"*.sql; do
                [ -f "$f" ] || continue
                info "Running SQL migration: $(basename "$f")"
                if [ "$DB_BACKEND" = "docker" ]; then
                    docker compose -f "$COMPOSE_FILE" exec -T postgres psql -U aistudio -d ai_studio < "$f"
                else
                    psql -U aistudio -d ai_studio < "$f" 2>/dev/null || sqlite3 "$PROJECT_ROOT/data/ai_studio.db" < "$f" 2>/dev/null || warn "Could not run $f"
                fi
            done
            log "SQL migrations complete"
        fi
    fi
    cd "$PROJECT_ROOT"
fi

# ── Seed Data ────────────────────────────────────────────────────────────────
step "Seeding default data"

if [ -d "$PROJECT_ROOT/backend/seeds" ]; then
    cd "$PROJECT_ROOT/backend"
    if grep -q "knex" package.json 2>/dev/null; then
        npx knex seed:run
        log "Seed data inserted (Knex)"
    elif grep -q "prisma" package.json 2>/dev/null; then
        npx prisma db seed
        log "Seed data inserted (Prisma)"
    elif grep -q "typeorm" package.json 2>/dev/null; then
        npx typeorm migration:run
        log "Seed data inserted (TypeORM)"
    else
        warn "No recognized seed runner — run seeds manually if needed"
    fi
    cd "$PROJECT_ROOT"
else
    # Create default admin user if no seeds directory
    info "No seeds directory found, creating default admin user..."
    if [ "$DB_BACKEND" = "docker" ]; then
        docker compose -f "$COMPOSE_FILE" exec -T postgres psql -U aistudio -d ai_studio <<-SQL
INSERT INTO users (email, name, role, password_hash, created_at, updated_at)
SELECT 'admin@aistudio.dev', 'Admin', 'admin', '\$2b\$10\$dummyhashplaceholder', NOW(), NOW()
WHERE NOT EXISTS (SELECT 1 FROM users WHERE email = 'admin@aistudio.dev');
SQL
        log "Default admin user created (admin@aistudio.dev)"
    fi
fi

# ── Build Frontend (Production Mode) ─────────────────────────────────────────
if [ "$MODE" = "prod" ] && [ -d "frontend" ]; then
    step "Building frontend for production"
    cd "$PROJECT_ROOT/frontend"
    npm run build
    log "Frontend build complete"
    cd "$PROJECT_ROOT"
fi

# ── Start Development Servers ────────────────────────────────────────────────
step "Starting development servers"

if [ "$MODE" = "dev" ]; then
    if [ "$DB_BACKEND" = "docker" ]; then
        info "Development environment is ready!"
        echo ""
        echo -e "  ${GREEN}Start the backend:${NC}       cd backend && npm run dev"
        echo -e "  ${GREEN}Start the frontend:${NC}      cd frontend && npm run dev"
        echo -e "  ${GREEN}Run with Docker:${NC}         docker compose -f infra/docker-compose.yml up -d"
        echo -e "  ${GREEN}View logs:${NC}               docker compose -f infra/docker-compose.yml logs -f"
        echo ""
    else
        # Start dev servers in background
        cd "$PROJECT_ROOT/backend" && npm run dev &
        BACKEND_PID=$!
        info "Backend dev server started (PID: $BACKEND_PID)"

        if [ -d "$PROJECT_ROOT/frontend" ]; then
            cd "$PROJECT_ROOT/frontend" && npm run dev &
            FRONTEND_PID=$!
            info "Frontend dev server started (PID: $FRONTEND_PID)"
        fi

        echo ""
        echo -e "  ${GREEN}Backend running:${NC}  http://localhost:3000"
        echo -e "  ${GREEN}Frontend running:${NC} http://localhost:5173"
        echo ""
        info "Press Ctrl+C to stop all servers"

        # Trap SIGINT/SIGTERM and clean up child processes
        cleanup() {
            echo ""
            info "Shutting down..."
            kill "$BACKEND_PID" 2>/dev/null
            [ -n "${FRONTEND_PID:-}" ] && kill "$FRONTEND_PID" 2>/dev/null
            wait
            log "All servers stopped"
        }
        trap cleanup SIGINT SIGTERM
        wait
    fi
elif [ "$MODE" = "prod" ]; then
    info "Production setup complete. Start with:"
    echo ""
    echo -e "  ${GREEN}docker compose -f infra/docker-compose.yml up -d${NC}"
    echo ""
fi

# ── Summary ──────────────────────────────────────────────────────────────────
step "Setup Complete 🚀"

echo ""
echo -e "  ${GREEN}AI Studio${NC} is ready at ${PROJECT_ROOT}"
echo ""
echo -e "  ${CYAN}Quick Links:${NC}"
echo -e "  Backend API:    http://localhost:3000"
echo -e "  Frontend:       http://localhost:5173 (dev) / http://localhost:80 (prod)"
echo -e "  PostgreSQL:     localhost:5432"
echo -e "  Redis:          localhost:6379"
echo ""
echo -e "  ${CYAN}Commands:${NC}"
echo -e "  Dev servers:    npm run dev  (in backend/ and frontend/)"
echo -e "  Docker stack:   docker compose -f infra/docker-compose.yml up -d"
echo -e "  Run tests:      npm test"
echo -e "  View logs:      docker compose -f infra/docker-compose.yml logs -f"
echo ""
