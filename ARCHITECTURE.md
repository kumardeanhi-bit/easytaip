# AI Studio — System Architecture

> **Document Owner:** Research & Documentation Lead  
> **Last Updated:** June 21, 2026  
> **Status:** Active — Living Document

---

## 1. System Architecture Overview

AI Studio follows a **microservices-oriented architecture** with an **API Gateway** fronting domain-specific services, all orchestrated via an **async job queue** for long-running video generation tasks. The system is designed for **horizontal scalability** of GPU-intensive workloads while maintaining **sub-second response times** for interactive API calls.

---

## 2. Architecture Diagram (ASCII)

```
┌─────────────────────────────────────────────────────────────────────────┐
│                              CLIENT LAYER                                │
│                                                                          │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐│
│  │   Web App    │  │   Mobile     │  │  API Client  │  │   3rd Party   ││
│  │ (React/Next) │  │ (React Nat.) │  │ (SDK/CLI)    │  │  Integrations ││
│  └──────┬───────┘  └──────┬───────┘  └──────┬───────┘  └──────┬───────┘│
│         │                 │                 │                 │          │
│         └─────────────────┼─────────────────┼─────────────────┘          │
│                           │                 │                            │
│                           ▼                 ▼                            │
│                    ┌──────────────────────────────┐                      │
│                    │      CDN (Cloudflare)         │                      │
│                    │  Static assets · Videos ·     │                      │
│                    │  Generated content cache       │                     │
│                    └──────────────┬───────────────┘                      │
└───────────────────────────────────┼──────────────────────────────────────┘
                                    │
                                    ▼
┌─────────────────────────────────────────────────────────────────────────┐
│                           EDGE LAYER                                     │
│                                                                          │
│  ┌──────────────────────────────────────────────────────────────────┐    │
│  │                    API Gateway (Vercel Edge + Fastify)            │    │
│  │  ┌──────────┐  ┌──────────┐  ┌──────────┐  ┌──────────────────┐ │    │
│  │  │ Rate     │  │ Auth/    │  │ Request  │  │ Route Dispatcher │ │    │
│  │  │ Limiter  │  │ Sessions │  │ Logger   │  │ (api/v1/*)       │ │    │
│  │  └──────────┘  └──────────┘  └──────────┘  └──────────────────┘ │    │
│  └──────────────────────────────────────────────────────────────────┘    │
└───────────────────────────────────┼──────────────────────────────────────┘
                                    │
                                    ▼
┌─────────────────────────────────────────────────────────────────────────┐
│                      APPLICATION LAYER (Node.js 22)                      │
│                                                                          │
│  ┌────────────────┐  ┌────────────────┐  ┌────────────────────────────┐  │
│  │ Avatar Service │  │  Video Service │  │  Billing Service           │  │
│  │                │  │                │  │                            │  │
│  │ • Create/train │  │ • Generate     │  │ • Subscription management  │  │
│  │ • Manage avatars│  │ • Edit/trim   │  │ • Usage metering           │  │
│  │ • Style presets│  │ • Templates   │  │ • Invoicing                │  │
│  └───────┬────────┘  └───────┬────────┘  └────────────┬───────────────┘  │
│          │                  │                         │                  │
│  ┌───────┴────────┐  ┌──────┴────────┐  ┌─────────────┴────────────┐   │
│  │ User Service   │  │  Script       │  │  Analytics Service       │   │
│  │                │  │  Service      │  │                          │   │
│  │ • Auth/SSO     │  │  • Co-writer  │  │ • Event tracking         │   │
│  │ • Profile mgmt │  │  • Translation│  │ • Dashboard              │   │
│  │ • Permissions  │  │  • Templates  │  │ • Reporting              │   │
│  └────────────────┘  └───────────────┘  └──────────────────────────┘   │
│                                                                          │
│  ┌─────────────────────────────────────────────────────────────────┐    │
│  │                   Orchestration Layer                             │    │
│  │                                                                   │    │
│  │  ┌────────────────────┐    ┌──────────────────────────────────┐   │    │
│  │  │   BullMQ (Redis)   │    │   WebSocket (Socket.io)          │   │    │
│  │  │                    │    │                                  │   │    │
│  │  │ • Generation queue │    │ • Real-time progress updates    │   │    │
│  │  │ • Training queue   │    │ • Live streaming connections    │   │    │
│  │  │ • Webhook delivery │    │ • Collaborative editing events  │   │    │
│  │  │ • Scheduled jobs   │    │ • Notification push             │   │    │
│  │  └────────┬───────────┘    └──────────────────────────────────┘   │    │
│  └───────────┼───────────────────────────────────────────────────────┘    │
└──────────────┼───────────────────────────────────────────────────────────┘
               │
               ▼
┌──────────────────────────────────────────────────────────────────────────┐
│                         AI/ML INFERENCE LAYER                              │
│                                                                           │
│  ┌────────────────────────┐  ┌────────────────────────┐                   │
│  │    Replicate API       │  │    Modal (Custom GPU)   │                  │
│  │                        │  │                         │                  │
│  │  ┌────────────────────┐│  │  ┌─────────────────────┐│                  │
│  │  │ SD3.5 + InstantID ││  │  │ ComfyUI Workflows   ││                  │
│  │  │ Wav2Lip           ││  │  │ Custom Face Encoder ││                  │
│  │  │ AnimateDiff       ││  │  │ Fine-tuning Pipeline││                  │
│  │  │ ControlNet        ││  │  │ SyncNet Evaluator   ││                  │
│  │  └────────────────────┘│  │  └─────────────────────┘│                  │
│  └────────────────────────┘  └────────────────────────┘                   │
│                                                                           │
│  ┌────────────────────────┐  ┌────────────────────────┐                   │
│  │   TTS API (add later)   │  │   Hugging Face Hub      │                  │
│  │   (Google/Azure/etc.)  │  │   (Model Registry)      │                  │
│  └────────────────────────┘  └────────────────────────┘                   │
└──────────────────────────────┬───────────────────────────────────────────┘
                               │
                               ▼
┌──────────────────────────────────────────────────────────────────────────┐
│                         DATA LAYER                                        │
│                                                                           │
│  ┌────────────────────┐  ┌────────────────────┐  ┌──────────────────────┐│
│  │ PostgreSQL 16      │  │ Redis 7            │  │ S3 / MinIO           ││
│  │ (Primary DB)       │  │ (Cache + Queue)    │  │ (Object Storage)     ││
│  │                    │  │                    │  │                      ││
│  │ • Users            │  │ • Session data     │  │ • Raw avatar videos  ││
│  │ • Avatars          │  │ • Generation queue │  │ • Generated clips    ││
│  │ • Projects         │  │ • Rate limit counts│  │ • Training datasets  ││
│  │ • Videos           │  │ • WebSocket state  │  │ • Templates/assets   ││
│  │ • Billing          │  │ • Cache (DB query) │  │ • User exports       ││
│  │ • Analytics events │  │ • Job locks        │  │ • Thumbnails/previews││
│  │ • API keys         │  │                    │  │                      ││
│  └────────────────────┘  └────────────────────┘  └──────────────────────┘│
│                                                                           │
│  ┌────────────────────┐  ┌────────────────────┐                           │
│  │ TimescaleDB        │  │ Elasticsearch      │                           │
│  │ (Time-series)      │  │ (Search)           │                           │
│  │                    │  │                    │                           │
│  │ • Usage metrics    │  │ • Template search  │                           │
│  │ • Performance data │  │ • Script search    │                           │
│  │ • Billing records  │  │ • Logs (via Loki)  │                           │
│  └────────────────────┘  └────────────────────┘                           │
└──────────────────────────────────────────────────────────────────────────┘
```

---

## 3. Component Breakdown

### 3.1 Client-Side Components

#### 3.1.1 Web Application (`/app`)

| Component | Path | Description |
|---|---|---|
| `app/layout.tsx` | Root | Auth guard, theme provider, global nav |
| `app/(auth)/*` | Login/Register | Auth flows, OAuth, magic link |
| `app/dashboard/*` | Main app | Video list, projects, quick actions |
| `app/create/*` | Creation wizard | Step-by-step: avatar → script → generate |
| `app/editor/*` | Video editor | Timeline, trim, background, export |
| `app/studio/*` | Avatar studio | Customize look, voice, expressions |
| `app/templates/*` | Template browser | Browse, preview, customize templates |
| `app/settings/*` | Settings | Profile, billing, API keys, team |
| `app/admin/*` | Admin panel | Usage stats, user mgmt, feature flags |

#### 3.1.2 Shared UI Components (`/components/ui`)

```typescript
// Core primitives (shadcn-based)
Button, Input, Select, Dialog, DropdownMenu,
Tabs, Card, Badge, Avatar, Tooltip, Toast

// Application-specific
VideoPlayer, GenerationProgress, AvatarPreview,
ScriptEditor, Timeline, TemplateCard, PricingTable,
VideoExportDialog, EmotionControls, VoiceSelector
```

#### 3.1.3 Hooks & Utilities (`/hooks`, `/lib`)

```typescript
useGeneration       // React Query mutation for video generation
useSocket           // Socket.io connection + event listeners
useAvatar           // Avatar CRUD + training status
useScript           // Script generation + templates
useProgress         // Real-time generation progress tracking
useBilling          // Subscription + usage state
useMediaQuery       // Responsive breakpoints
useUpload           // S3 presigned-URL direct upload

// Shared utilities
api.ts              // Axios/fetch wrapper with auth headers
utils.ts            // cn() class merge, date formatting
validations.ts      // Zod schemas shared with backend
types.ts            // TypeScript interfaces shared across stack
```

### 3.2 Server-Side Components (Microservices)

#### 3.2.1 API Gateway

| Concern | Implementation |
|---|---|
| Rate limiting | Token bucket (Redis-backed) |
| Authentication | JWT verification + session hydration |
| Request validation | Zod schema middleware |
| Routing | Express Router → service proxy |
| CORS | Domain whitelist |
| WebSocket upgrade | Socket.io handshake with Auth |

#### 3.2.2 Avatar Service

```
POST   /api/v1/avatars              → Create avatar (upload video)
GET    /api/v1/avatars              → List user's avatars
GET    /api/v1/avatars/:id          → Get avatar details
PATCH  /api/v1/avatars/:id          → Update avatar settings
DELETE /api/v1/avatars/:id          → Delete avatar
POST   /api/v1/avatars/:id/train    → Trigger training job
GET    /api/v1/avatars/:id/status   → Training status
POST   /api/v1/avatars/:id/preview  → Generate quick preview
```

**Avatar Processing Pipeline:**

```
User uploads 30-60s video
        │
        ▼
  [Validate video] → Format check, duration, quality
        │
        ▼
  [Extract frames] → FFmpeg → 1 fps → ~60 frames
        │
        ▼
  [Face detection] → RetinaFace → crop + align
        │
        ▼
  [Feature extraction] → InsightFace → embeddings
        │
        ▼
  [Train instant avatar] → SD LoRA fine-tune (Replicate/Modal)
        │
        ▼
  [Save] → Model weights to S3 → Avatar record to DB
        │
        ▼
  return avatar_id
```

#### 3.2.3 Video Generation Service

```
POST   /api/v1/generations              → Submit generation job
GET    /api/v1/generations              → List user's generations
GET    /api/v1/generations/:id          → Get generation status/result
DELETE /api/v1/generations/:id          → Delete generation
POST   /api/v1/generations/:id/cancel   → Cancel queued/job
```

**Generation Pipeline:**

```
Client submits: { avatar_id, script, emotion, background, language }
        │
        ▼
  [Validate] → Zod schema → check quota → check limits
        │
        ▼
  [Enqueue] → BullMQ job with priority tier
        │
        ▼
  [Notify] → WebSocket 'generation:queued' event
        │
        ▼
  [Worker picks up job]
        │
        ├──→ [1. Script rendering] → SSML + timing → phoneme alignment
        │
        ├──→ [2. TTS Generation] → TTS API (add later) → audio stream
        │
        ├──→ [3. Face animation] → Wav2Lip + landmark refinement
        │
        ├──→ [4. Background] → SD Inpainting (if custom)
        │
        ├──→ [5. Video composite] → FFmpeg → overlay + transitions
        │
        ├──→ [6. Export] → H.264 encode → save to S3
        │
        └──→ [Notify] → WebSocket + webhook → { status: "completed", url }
```

#### 3.2.4 Script Service

```
POST   /api/v1/scripts              → Generate script from prompt
POST   /api/v1/scripts/translate    → Translate script
GET    /api/v1/scripts/templates    → List script templates
POST   /api/v1/scripts/:id/refine  → AI refine/enhance script
```

#### 3.2.5 Billing Service

```
GET    /api/v1/billing/plan         → Current plan details
POST   /api/v1/billing/subscribe    → Subscribe/change plan
POST   /api/v1/billing/cancel       → Cancel subscription
GET    /api/v1/billing/invoices     → List invoices
GET    /api/v1/billing/usage        → Current billing period usage
POST   /api/v1/billing/webhook      → Stripe webhook endpoint
```

#### 3.2.6 Analytics Service

```
POST   /api/v1/analytics/event      → Track event (internal)
GET    /api/v1/analytics/overview   → Dashboard metrics
GET    /api/v1/analytics/generations → Generation trends
GET    /api/v1/analytics/usage      → Per-user/per-team usage
```

#### 3.2.7 WebSocket Events (Socket.io)

```
Client → Server:

  join:generation:{id}      → Subscribe to generation updates
  join:streaming:{session}  → Request real-time avatar stream
  generate:script           → Request script generation
  ping                      → Heartbeat

Server → Client:

  generation:queued          → { id, position }
  generation:started         → { id, estimatedTime }
  generation:progress        → { id, step, percentage }
  generation:completed       → { id, url, duration }
  generation:failed          → { id, error }
  streaming:frame            → { session, frameData }
  notification               → { type, title, body }
  pong                       → Heartbeat response
```

---

## 4. Data Flow Diagrams

### 4.1 Video Generation Flow (Happy Path)

```
                User                    API Gateway        Job Queue          GPU Workers          Storage
                 │                         │                  │                   │                 │
                 │  POST /generations       │                  │                   │                 │
                 │─────────────────────────►│                  │                   │                 │
                 │                         │                  │                   │                 │
                 │    201 { id, token }     │                  │                   │                 │
                 │◄─────────────────────────│                  │                   │                 │
                 │                         │                  │                   │                 │
                 │  Socket: join:gen:{id}   │                  │                   │                 │
                 │─────────────────────────►│                  │                   │                 │
                 │                         │  Enqueue job      │                   │                 │
                 │                         │─────────────────►│                   │                 │
                 │                         │                  │                   │                 │
                 │  Socket: generation:queued                 │                   │                 │
                 │◄───────────────────────────────────────────│                   │                 │
                 │                         │                  │  Dequeue job       │                 │
                 │                         │                  │──────────────────►│                 │
                 │                         │                  │                   │                 │
                 │  Socket: generation:started (30s est.)     │                   │                 │
                 │◄───────────────────────────────────────────│                   │                 │
                 │                         │                  │                   │                 │
                 │  Socket: generation:progress (35%)  ◄──────│◄──────────────────│                 │
                 │                         │                  │                   │                 │
                 │                         │                  │        Call TTS API (add later)     │
                 │                         │                  │       ┌─────────────┐               │
                 │                         │                  │       │ TTS Service │               │
                 │                         │                  │       └─────────────┘               │
                 │                         │                  │                   │                 │
                 │  Socket: generation:progress (60%)         │                   │                 │
                 │◄───────────────────────────────────────────│                   │                 │
                 │                         │                  │                   │                 │
                 │                         │                  │  Run Wav2Lip      │                 │
                 │                         │                  │──────────────────►│                 │
                 │                         │                  │                   │                 │
                 │  Socket: generation:progress (80%)         │                   │                 │
                 │◄───────────────────────────────────────────│                   │                 │
                 │                         │                  │                   │ Composite+Encode│
                 │                         │                  │                   │─────► S3 ──────►│
                 │                         │                  │                   │                 │
                 │  Socket: generation:progress (95%)         │                   │                 │
                 │◄───────────────────────────────────────────│                   │                 │
                 │                         │                  │                   │                 │
                 │                         │                  │  Mark complete    │                 │
                 │                         │                  │◄──────────────────│                 │
                 │                         │                  │                   │                 │
                 │  Socket: generation:completed { id, url }  │                   │                 │
                 │◄───────────────────────────────────────────│                   │                 │
                 │                         │                  │                   │                 │
                 │  GET /videos/{id}.mp4 (CDN)◄───────────────│◄──Presigned URL──│                 │
                 │◄───────────────────────────────────────────│     or CDN URL                    │
```

### 4.2 Avatar Training Flow

```
User uploads 30-60s video (direct to S3 via presigned URL)
        │
        ▼
API Gateway receives completion webhook from S3
        │
        ▼
Validator: check resolution, duration, face coverage
        │
        ▼
Extract frames (FFmpeg on worker node)
        │
        ▼
Face detection + alignment (RetinaFace)
        │
        ▼
Launch fine-tuning job (Replicate training API or Modal)
        │
        ▼
Monitor training progress (polls every 30s)
        │
        ▼
On success → save LoRA weights to S3
        │
        ▼
Create avatar record in PostgreSQL
        │
        ▼
Notify user via WebSocket + email
```

### 4.3 Authentication Flow

```
                  Client                    NextAuth           PostgreSQL          Redis
                    │                         │                   │                │
                    │  POST /auth/signin       │                   │                │
                    │─────────────────────────►│                   │                │
                    │                         │  Validate creds   │                │
                    │                         │──────────────────►│                │
                    │                         │◄──────────────────│                │
                    │                         │                   │                │
                    │   Set JWT + Session      │                   │                │
                    │◄─────────────────────────│                   │                │
                    │                         │  Store session    │                │
                    │                         │──────────────────────────────────►│
                    │                         │                   │                │
                    │  API call + JWT          │                   │                │
                    │─────────────────────────►│                   │                │
                    │                         │  Verify JWT       │                │
                    │                         │  Get session      │                │
                    │                         │◄──────────────────────────────────│
                    │                         │                   │                │
                    │    200 OK + data         │                   │                │
                    │◄─────────────────────────│                   │                │
```

---

## 5. API Routes Reference

### 5.1 Versioned API (`/api/v1/`)

#### Authentication

| Method | Path | Description | Auth |
|---|---|---|---|
| POST | `/auth/signup` | Register new user | No |
| POST | `/auth/signin` | Login (email + password) | No |
| POST | `/auth/magic-link` | Request magic link | No |
| POST | `/auth/oauth/:provider` | OAuth login (Google, GitHub) | No |
| POST | `/auth/refresh` | Refresh JWT | Yes |
| POST | `/auth/logout` | Invalidate session | Yes |
| GET | `/auth/me` | Current user profile | Yes |

#### Avatars

| Method | Path | Description | Auth |
|---|---|---|---|
| POST | `/avatars` | Create avatar (video upload) | Yes |
| GET | `/avatars` | List avatars (paginated) | Yes |
| GET | `/avatars/:id` | Get avatar details | Yes |
| PATCH | `/avatars/:id` | Update avatar metadata | Yes |
| DELETE | `/avatars/:id` | Delete avatar | Yes |
| POST | `/avatars/:id/train` | Start avatar training | Yes |
| GET | `/avatars/:id/train/status` | Training progress | Yes |
| POST | `/avatars/:id/preview` | Generate short preview | Yes |
| GET | `/avatars/library` | Public avatar templates | No |

#### Generations (Videos)

| Method | Path | Description | Auth |
|---|---|---|---|
| POST | `/generations` | Start video generation | Yes |
| GET | `/generations` | List generations (paginated) | Yes |
| GET | `/generations/:id` | Get generation status/results | Yes |
| DELETE | `/generations/:id` | Delete generation | Yes |
| POST | `/generations/:id/cancel` | Cancel pending generation | Yes |
| POST | `/generations/:id/export` | Export with different settings | Yes |

#### Scripts

| Method | Path | Description | Auth |
|---|---|---|---|
| POST | `/scripts` | Generate script from keywords | Yes |
| POST | `/scripts/translate` | Translate script | Yes |
| GET | `/scripts/templates` | List script templates | No |
| POST | `/scripts/:id/refine` | AI refine script | Yes |
| POST | `/scripts/:id/customize` | Customize to tone/style | Yes |

#### Templates

| Method | Path | Description | Auth |
|---|---|---|---|
| GET | `/templates` | List templates (paginated, filtered) | No |
| GET | `/templates/:id` | Get template details | No |
| POST | `/templates` | Create template (Admin) | Admin |
| PATCH | `/templates/:id` | Update template (Admin) | Admin |
| DELETE | `/templates/:id` | Delete template (Admin) | Admin |
| POST | `/templates/:id/generate` | Generate from template | Yes |

#### Billing

| Method | Path | Description | Auth |
|---|---|---|---|
| GET | `/billing/plan` | Current plan details | Yes |
| GET | `/billing/plans` | Available plans | No |
| POST | `/billing/subscribe` | Subscribe/change plan | Yes |
| POST | `/billing/cancel` | Cancel subscription | Yes |
| GET | `/billing/invoices` | Invoice history | Yes |
| GET | `/billing/usage` | Current usage stats | Yes |
| POST | `/billing/webhook` | Stripe webhook | No (signed) |

#### Users & Teams

| Method | Path | Description | Auth |
|---|---|---|---|
| GET | `/users/me` | Current user profile | Yes |
| PATCH | `/users/me` | Update profile | Yes |
| DELETE | `/users/me` | Delete account | Yes |
| GET | `/users/me/api-keys` | List API keys | Yes |
| POST | `/users/me/api-keys` | Create API key | Yes |
| DELETE | `/users/me/api-keys/:id` | Revoke API key | Yes |
| GET | `/teams` | List user's teams | Yes |
| POST | `/teams` | Create team | Yes |
| PATCH | `/teams/:id` | Update team | Admin |
| POST | `/teams/:id/invite` | Invite member | Admin |
| DELETE | `/teams/:id/members/:uid` | Remove member | Admin |

#### System & Admin

| Method | Path | Description | Auth |
|---|---|---|---|
| GET | `/health` | Health check | No |
| GET | `/stats` | Public platform stats | No |
| GET | `/admin/users` | List users (Admin) | Admin |
| GET | `/admin/usage` | Platform usage (Admin) | Admin |
| POST | `/admin/feature-flags` | Toggle feature flags | Admin |
| GET | `/admin/jobs` | Queue status (Admin) | Admin |

### 5.2 API Naming Conventions

```
Collection:  GET    /api/v1/{resource}
Create:      POST   /api/v1/{resource}
Read:        GET    /api/v1/{resource}/:id
Update:      PATCH  /api/v1/{resource}/:id
Delete:      DELETE /api/v1/{resource}/:id

Sub-resource:        GET /api/v1/{resource}/:id/{sub}
Async status:        GET /api/v1/{resource}/:id/status
Async cancel:        POST /api/v1/{resource}/:id/cancel
```

### 5.3 Response Envelope

```typescript
// Success
{
  "success": true,
  "data": { ... },
  "meta": {
    "page": 1,
    "pageSize": 20,
    "total": 142,
    "hasMore": true
  }
}

// Error
{
  "success": false,
  "error": {
    "code": "RATE_LIMIT_EXCEEDED",
    "message": "Too many requests. Retry after 30 seconds.",
    "retryAfter": 30,
    "requestId": "req_abc123"
  }
}

// Async Job
{
  "success": true,
  "data": {
    "id": "gen_xyz789",
    "status": "queued",
    "position": 3,
    "estimatedSeconds": 45,
    "webSocketToken": "wss_..."
  }
}
```

---

## 6. Database Schema (PostgreSQL)

### 6.1 Entity Relationship Diagram (Text)

```
┌─────────────┐     ┌──────────────────┐     ┌──────────────────┐
│    users    │1──N─│  teams_members   │N──1│     teams        │
├─────────────┤     ├──────────────────┤     ├──────────────────┤
│ id (PK)     │     │ id (PK)          │     │ id (PK)          │
│ email       │     │ user_id (FK)     │     │ name             │
│ name        │     │ team_id (FK)     │     │ slug             │
│ avatar_url  │     │ role             │     │ plan_type        │
│ password_hash│    │ joined_at        │     │ billing_email    │
│ auth_provider│    └──────────────────┘     │ created_at       │
│ auth_id     │                               │ subscription_id  │
│ plan        │     ┌──────────────────┐     └──────────────────┘
│ credits     │     │    avatars       │
│ created_at  │     ├──────────────────┤     ┌──────────────────┐
│ updated_at  │     │ id (PK)          │     │   api_keys       │
└──────┬──────┘     │ user_id (FK)     │     ├──────────────────┤
       │            │ team_id (FK)     │     │ id (PK)          │
       │            │ name             │     │ user_id (FK)     │
       │            │ model_version    │     │ name             │
       │            │ thumbnail_url    │     │ key_hash         │
       │            │ training_status  │     │ last_used        │
       │            │ model_weights_url│     │ scopes           │
       │            │ voice_clone_id   │     │ created_at       │
       │            │ preview_url      │     │ expires_at       │
       │            │ emotion_presets  │     └──────────────────┘
       │            │ style_params     │
       │            │ created_at       │     ┌──────────────────┐
       │            └────────┬─────────┘     │  script_templates│
       │                     │               ├──────────────────┤
       │    ┌────────────────┤               │ id (PK)          │
       │    │                │               │ name             │
       │    ▼                ▼               │ category         │
       │  ┌────────┐  ┌────────────┐         │ content_template │
       │  │ videos │  │generations │         │ variables        │
       │  ├────────┤  ├────────────┤         │ language         │
       │  │ id(PK) │  │ id (PK)    │         │ created_at       │
       │  │user_id │  │user_id(FK) │         └──────────────────┘
       │  │title   │  │avatar_id(FK)│
       │  │status  │  │script_text │     ┌──────────────────┐
       │  │url     │  │emotion     │     │   billing        │
       │  │duration│  │background  │     ├──────────────────┤
       │  │size    │  │language    │     │ id (PK)          │
       │  │format  │  │status      │     │ user_id (FK)     │
       │  │meta    │  │progress    │     │ stripe_customer  │
       │  │created │  │output_url  │     │ subscription_id  │
       │  └────────┘  │thumbnail   │     │ plan_id          │
       │              │webhook_url │     │ status           │
       │              │cost_credits│     │ current_period   │
       │              │error_log   │     │ cancel_at        │
       │              │created_at  │     │ created_at       │
       │              │completed_at│     └──────────────────┘
       │              └────────────┘
       │
       ▼
┌──────────────────┐    ┌──────────────────┐    ┌─────────────────────┐
│  usage_records   │    │  analytics_events│    │  notifications      │
├──────────────────┤    ├──────────────────┤    ├─────────────────────┤
│ id (PK)          │    │ id (PK)          │    │ id (PK)             │
│ user_id (FK)     │    │ user_id (FK)     │    │ user_id (FK)        │
│ team_id (FK)     │    │ event_type       │    │ type                │
│ action           │    │ event_data (JSONB)│   │ title               │
│ resource_type    │    │ session_id       │    │ body                │
│ resource_id      │    │ ip_address       │    │ read_at             │
│ quantity         │    │ user_agent       │    │ created_at          │
│ cost_credits     │    │ created_at       │    └─────────────────────┘
│ created_at       │    └──────────────────┘
└──────────────────┘
```

### 6.2 Prisma Schema (Key Models)

```prisma
// ─── User ──────────────────────────────────────────────────────
model User {
  id           String   @id @default(cuid())
  email        String   @unique
  emailVerified DateTime?
  name         String?
  avatarUrl    String?
  passwordHash String?
  authProvider String?  // "email" | "google" | "github"
  authId       String?
  plan         String   @default("free")  // free | creator | pro | enterprise
  credits      Int      @default(120)     // seconds per month
  createdAt    DateTime @default(now())
  updatedAt    DateTime @updatedAt

  avatars      Avatar[]
  generations  Generation[]
  videos       Video[]
  apiKeys      ApiKey[]
  teams        TeamMember[]
  billing      Billing?
  usage        UsageRecord[]
  notifications Notification[]
}

// ─── Team ──────────────────────────────────────────────────────
model Team {
  id             String   @id @default(cuid())
  name           String
  slug           String   @unique
  planType       String   @default("team")
  billingEmail   String?
  subscriptionId String?
  createdAt      DateTime @default(now())
  updatedAt      DateTime @updatedAt

  members        TeamMember[]
  avatars        Avatar[]
}

model TeamMember {
  id       String  @id @default(cuid())
  role     String  @default("member")  // admin | member
  joinedAt DateTime @default(now())

  user   User @relation(fields: [userId], references: [id], onDelete: Cascade)
  userId String
  team   Team @relation(fields: [teamId], references: [id], onDelete: Cascade)
  teamId String

  @@unique([userId, teamId])
}

// ─── Avatar ────────────────────────────────────────────────────
model Avatar {
  id              String   @id @default(cuid())
  name            String
  modelVersion    String?  // sd3.5-lora | instantid-v2
  thumbnailUrl    String?
  trainingStatus  String   @default("pending") // pending | training | ready | failed
  modelWeightsUrl String?
  voiceCloneId    String?
  previewUrl      String?
  emotionPresets  Json?    // [{ name: "happy", params: {...} }]
  styleParams     Json?
  createdAt       DateTime @default(now())
  updatedAt       DateTime @updatedAt

  user           User?   @relation(fields: [userId], references: [id])
  userId         String?
  team           Team?   @relation(fields: [teamId], references: [id])
  teamId         String?
  generations    Generation[]
}

// ─── Generation (Video Task) ────────────────────────────────────
model Generation {
  id           String   @id @default(cuid())
  scriptText   String
  emotion      String?  @default("neutral")
  background   String?  @default("solid")
  language     String   @default("en")
  status       String   @default("queued") // queued | processing | completed | failed | cancelled
  progress     Int      @default(0)
  outputUrl    String?
  thumbnail    String?
  webhookUrl   String?
  costCredits  Int      @default(0)
  errorLog     String?
  createdAt    DateTime @default(now())
  completedAt  DateTime?

  avatar Avatar @relation(fields: [avatarId], references: [id])
  avatarId String
  user    User   @relation(fields: [userId], references: [id])
  userId  String

  @@index([userId])
  @@index([status])
}

// ─── Video (Saved Output) ──────────────────────────────────────
model Video {
  id       String   @id @default(cuid())
  title    String
  status   String   @default("active") // active | archived | deleted
  url      String
  duration Int      // seconds
  size     Int      // bytes
  format   String   @default("mp4")
  meta     Json?    // { resolution, codec, fps }
  createdAt DateTime @default(now())

  user User @relation(fields: [userId], references: [id])
  userId String
}

// ─── API Key ────────────────────────────────────────────────────
model ApiKey {
  id        String   @id @default(cuid())
  name      String
  keyHash   String   @unique
  lastUsed  DateTime?
  scopes    String[] @default(["generation:write", "avatar:read"])
  createdAt DateTime @default(now())
  expiresAt DateTime?

  user   User @relation(fields: [userId], references: [id], onDelete: Cascade)
  userId String

  @@index([keyHash])
}

// ─── Billing ────────────────────────────────────────────────────
model Billing {
  id               String   @id @default(cuid())
  stripeCustomerId String?
  subscriptionId   String?
  planId           String   @default("free")
  status           String   @default("active") // active | past_due | cancelled | trialing
  currentPeriodStart DateTime?
  currentPeriodEnd   DateTime?
  cancelAt         DateTime?
  createdAt        DateTime @default(now())
  updatedAt        DateTime @updatedAt

  user   User @relation(fields: [userId], references: [id], onDelete: Cascade)
  userId String @unique
}

// ─── Usage Records ─────────────────────────────────────────────
model UsageRecord {
  id           String   @id @default(cuid())
  action       String   // generate_video | train_avatar | tts | export
  resourceType String   // generation | avatar | tts
  resourceId   String?
  quantity     Int      // seconds generated
  costCredits  Int      @default(0)
  createdAt    DateTime @default(now())

  user User  @relation(fields: [userId], references: [id])
  userId String
  team Team? @relation(fields: [teamId], references: [id])
  teamId String?

  @@index([userId, createdAt])
  @@index([teamId, createdAt])
}

// ─── Notifications ──────────────────────────────────────────────
model Notification {
  id        String    @id @default(cuid())
  type      String    // generation_complete | training_ready | billing | system
  title     String
  body      String?
  readAt    DateTime?
  createdAt DateTime  @default(now())

  user   User @relation(fields: [userId], references: [id], onDelete: Cascade)
  userId String

  @@index([userId, readAt])
}
```

### 6.3 Redis Key Structure

```redis
# Session
session:{sid} → { userId, role, expiresAt } (TTL: 7d)

# Rate limiting
ratelimit:{userId}:{endpoint} → { count, resetAt } (sliding window)

# Generation Queues (BullMQ)
bull:generation:wait     → List of pending generations
bull:generation:active   → Currently processing
bull:generation:failed   → Failed jobs

# Cache
cache:avatar:{id}        → Avatar object (TTL: 1h)
cache:plan:{planType}    → Plan features (TTL: 24h)
cache:templates:list     → Template list (TTL: 1h)
cache:template:{id}      → Template detail (TTL: 1h)

# WebSocket state
ws:connections:{userId}  → Set of socket IDs
ws:rooms:{generationId}  → Set of subscribed socket IDs

# Job locks
lock:generation:{id}     → Worker processing lock (TTL: 5min)
lock:avatar:{id}:train   → Training lock (TTL: 30min)

# Usage windows (for real-time metering)
usage:{userId}:{period}  → Current usage counter (TTL: reset at period end)
```

---

## 7. Security Architecture

### 7.1 Authentication Flow

| Layer | Mechanism |
|---|---|
| Client → Gateway | JWT Bearer token (Access: 15min, Refresh: 7d) |
| API Key usage | Hash-based key in `Authorization: Bearer` header |
| WebSocket | Token validated on upgrade; re-validated periodically |
| Stripe webhooks | Signature verification (webhook signing secret) |
| Internal services | mTLS between K8s services |

### 7.2 Authorization (RBAC)

| Role | Permissions |
|---|---|
| `free` | 1 avatar, 2 min/month, 1080p, watermark |
| `creator` | 5 avatars, 15 min/month, 1080p, no watermark |
| `pro` | 25 avatars, 60 min/month, 4K, API access |
| `enterprise` | Unlimited, dedicated queue, SSO, SLA |
| `admin` | System-wide access, user management |

### 7.3 Data Security

| Concern | Implementation |
|---|---|
| At-rest encryption | AES-256 (S3 SSE, RDS encryption) |
| In-transit encryption | TLS 1.3 everywhere |
| Secrets management | HashiCorp Vault |
| Password storage | bcrypt (cost 12) |
| API key storage | SHA-256 hash |
| Video delivery | Signed S3 URLs + CDN token auth |
| GDPR compliance | Data export API, account deletion cascade |
| SOC 2 readiness | Audit logging, access controls, DR plan |

---

## 8. Scaling & Performance

### 8.1 Bottleneck Analysis

| Bottleneck | Strategy |
|---|---|
| GPU compute | Horizontal scaling with K8s GPU node pools; spot instances for non-critical workloads |
| Model inference latency | Model quantization (FP16, INT8); caching for repeated prompts |
| Database | Read replicas for analytics; connection pooling (pgBouncer); query optimization |
| Video storage | S3 lifecycle policies (warm → cold → glacier); CDN caching at edge |
| Job queue | Multiple BullMQ workers; priority queues for paid tiers |

### 8.2 Target SLAs

| Metric | Target | Measurement |
|---|---|---|
| API response (non-generation) | P95 < 200ms | Prometheus + Grafana |
| Video generation time (30s clip) | Mean < 60s | Job duration tracking |
| Avatar training time | Mean < 30 min | Training job tracking |
| Uptime | 99.9% | Uptime checker |
| First meaningful paint | < 2s | Lighthouse |
| Time to interactive | < 3.5s | Lighthouse |

### 8.3 Cost Optimization

- **Model routing**: Route to cheapest capable model based on request complexity (e.g., short clips don't need full AnimateDiff)
- **Cache similar prompts**: Deduplicate identical generation requests within time window
- **GPU spot instances**: Reduce compute costs by 60-70%
- **Smart resolution**: Lower resolution for previews, full resolution only for final export
- **Tiered storage**: Hot/warm/cold for videos based on access patterns

---

## 9. Monitoring & Observability

### 9.1 Metrics (Prometheus)

```
ai_studio_generations_total{status, tier}
ai_studio_generation_duration_seconds{p95, p50}
ai_studio_generation_cost_total{model, tier}
ai_studio_avatars_trained_total
ai_studio_api_requests_total{endpoint, status}
ai_studio_api_latency_seconds{p95}
ai_studio_queue_depth{queue_name}
ai_studio_gpu_utilization{node}
ai_studio_active_users
ai_studio_error_rate{error_type}
```

### 9.2 Logging (Structured JSON)

```json
{
  "timestamp": "2026-06-21T04:01:00Z",
  "level": "info",
  "service": "generation-worker",
  "requestId": "req_abc123",
  "generationId": "gen_xyz789",
  "userId": "usr_123",
  "action": "wav2lip.start",
  "duration": 12345,
  "modelVersion": "wav2lip-v2.1",
  "metadata": { "batchSize": 1, "resolution": "1080x1920" }
}
```

### 9.3 Alerting Rules

| Alert | Condition | Severity | Action |
|---|---|---|---|
| Generation failure rate | > 5% over 5 min | Critical | Page on-call (PagerDuty) |
| API latency | P95 > 1s over 5 min | Warning | Scale API pods |
| Queue depth | > 1000 jobs pending | Warning | Scale worker pool |
| GPU utilization | > 90% for 15 min | Warning | Add GPU node |
| Error budget | > 1% in 30 days | Critical | Freeze deploys |
| SSL cert expiry | < 14 days | Warning | Renew certificate |

---

## 10. Deployment Architecture

## 10. Vercel-First Deployment (Startup Phase)

During the seed stage, AI Studio runs entirely on **Vercel** — no Kubernetes, no dedicated servers. This keeps monthly costs at **$0 for the platform** until we have paying users.

### 10.1 Vercel Architecture

```
┌─────────────────────────────────────────────────────┐
│                   Vercel                             │
│                                                      │
│  ┌──────────────────────────────────────────────┐   │
│  │  Frontend (Vite/React → Static Hosting)      │   │
│  │  └── SPA routes handled via rewrites         │   │
│  └──────────────────────┬───────────────────────┘   │
│                          │                            │
│                          ▼                            │
│  ┌──────────────────────────────────────────────┐   │
│  │  Backend (Vercel Serverless Functions)        │   │
│  │  ├── Express app wrapped in api/index.ts      │   │
│  │  ├── Auto-detects Vercel, skips app.listen() │   │
│  │  └── All routes work as serverless handlers   │   │
│  └──────────────────────┬───────────────────────┘   │
│                          │                            │
│           ┌──────────────┼──────────────┐             │
│           ▼              ▼              ▼             │
│  ┌──────────────┐ ┌──────────┐ ┌──────────────┐     │
│  │ Vercel       │ │ Vercel   │ │ Vercel KV    │     │
│  │ Postgres     │ │ Blob     │ │ (Upstash     │     │
│  │ (Neon)       │ │ (Storage)│ │  Redis)      │     │
│  └──────────────┘ └──────────┘ └──────────────┘     │
│                                                      │
│  External APIs (pay-per-use, no fixed cost):         │
│  ┌──────────────┐ ┌──────────────┐ ┌────────────┐  │
│  │ Replicate    │ │ TTS (add     │ │ Stripe     │  │
│  │ (AI models)  │ │  later)      │ │ (Billing)  │  │
│  └──────────────┘ └──────────────┘ └────────────┘  │
└─────────────────────────────────────────────────────┘
```

### 10.2 Vercel Services Used

| Service | Product | Free Tier | Pro ($20/mo) |
|---|---|---|---|
| Hosting | Vercel Static + Functions | 100 GB bandwidth | 1 TB bandwidth |
| Database | Vercel Postgres (Neon) | 256 MB, 1 DB | 1 GB, 10 DBs |
| Storage | Vercel Blob | 5 GB | 50 GB |
| Cache | Vercel KV (Upstash) | 30 req/s | 300 req/s |
| Cron | Vercel Cron Jobs | 2 jobs | 50 jobs |

### 10.3 Cost Trajectory

| Stage | Users | Vercel Cost | AI API Cost | **Total** |
|---|---|---|---|---|
| Development | Team only | **$0** | ~$20–50 | **~$20–50/mo** |
| Alpha | 100 invite | **$0–20** | ~$100–200 | **~$120–220/mo** |
| Beta | 500 | **$20** | ~$500 | **~$520/mo** |
| Launch | 1K paid | **$20** | ~$2,000–3,000 | **~$2,020–3,020/mo** |
| Growth | 10K | **$150** | ~$20,000 | **~$20,150/mo** |

> When AI costs exceed $5K/mo (at ~2K–3K paying users), evaluate moving GPU workloads to dedicated hardware (Modal, RunPod, or bare-metal GPUs) to reduce per-video cost.

### 10.4 Deployment Commands

```bash
# Deploy everything from root
cd ai-studio

# Backend
vercel --prod --cwd backend

# Frontend
vercel --prod --cwd frontend
```

### 10.5 Migration Path (Post-Series A)

When revenue justifies dedicated infrastructure:

| Current (Vercel) | Future (AWS/GCP) | Migration |
|---|---|---|
| Vercel Functions | Docker on ECS/EKS | Package Express app as container image |
| Vercel Postgres | RDS PostgreSQL | pg_dump + pg_restore |
| Vercel Blob | S3 | Copy objects via S3 API |
| Vercel KV | ElastiCache Redis | Export/import RDB file |

Vercel's standard APIs mean **zero vendor lock-in**.

---

## 11. Production-Grade Infrastructure (Post-Series A)

*This section applies after raising Series A and migrating off Vercel.*

### 11.1 Environments

| Environment | Purpose | K8s Cluster | GPU Nodes |
|---|---|---|---|
| `dev` | Feature development, unit tests | Single node (t3.medium) | — |
| `staging` | Integration tests, QA | Small cluster (3 nodes) | 1 GPU node |
| `prod` | Production | Multi-AZ, HA cluster | Auto-scaled GPU pool |
| `preview` | Per-branch Vercel preview | — | — |

### 11.2 CI/CD Pipeline

```
PR → GitHub Actions →
  ├── Lint (ESLint + Prettier)
  ├── Type check (tsc)
  ├── Unit test (Vitest)
  ├── Build (Next.js + Docker)
  ├── Integration test (Playwright)
  ├── Security scan (Snyk/Trivy)
  ├── Deploy to Preview (Vercel)
  ├── E2E test on Preview (Playwright)
  └── Merge to main →
        ├── Build + Push Docker images
        ├── Deploy to Staging (ArgoCD)
        ├── Smoke tests in Staging
        ├── Manual approval gate
        └── Deploy to Production (ArgoCD)
              └── Health check → Rollback if failed
```

### 10.2 CI/CD Pipeline

```
PR → GitHub Actions →
  ├── Lint (ESLint + Prettier)
  ├── Type check (tsc)
  ├── Unit test (Vitest)
  ├── Build (Next.js + Docker)
  ├── Integration test (Playwright)
  ├── Security scan (Snyk/Trivy)
  ├── Deploy to Preview (Vercel)
  ├── E2E test on Preview (Playwright)
  └── Merge to main →
        ├── Build + Push Docker images
        ├── Deploy to Staging (ArgoCD)
        ├── Smoke tests in Staging
        ├── Manual approval gate
        └── Deploy to Production (ArgoCD)
              └── Health check → Rollback if failed
```

---

> **Next Review:** September 21, 2026  
> **Document Maintainer:** Research & Documentation Lead  
> **Revision:** 1.0
