# AI Studio — Vercel Deployment Guide

> **Zero-cost hosting. Pay only when users pay you.**

---

## Architecture on Vercel

```
┌─────────────────────────────────────────────────────┐
│                   Vercel                             │
│                                                      │
│  ┌──────────────────────────────────────────────┐   │
│  │  Frontend (Vite/React → Static)               │   │
│  │  ├── Landing, Dashboard, Studio, Auth         │   │
│  │  └── Points API calls to backend URL          │   │
│  └──────────────────────────────────────────────┘   │
│                        │                              │
│                        ▼                              │
│  ┌──────────────────────────────────────────────┐   │
│  │  Backend (Vercel Serverless Functions)        │   │
│  │  ├── /api/auth/*    — Auth routes             │   │
│  │  ├── /api/projects/* — Project CRUD          │   │
│  │  ├── /api/influencer/* — Influencer ops      │   │
│  │  ├── /api/generate/* — AI generation         │   │
│  │  └── /api/health    — Health check           │   │
│  └──────────────────────────────────────────────┘   │
│                        │                              │
│         ┌──────────────┼──────────────┐               │
│         ▼              ▼              ▼               │
│  ┌──────────┐  ┌──────────┐  ┌──────────┐           │
│  │ Vercel   │  │ Vercel   │  │ Vercel   │           │
│  │ Postgres │  │ Blob     │  │ KV (Redis)│           │
│  │(Neon DB) │  │(Storage) │  │ (Cache)  │           │
│  └──────────┘  └──────────┘  └──────────┘           │
│                                                      │
│  External APIs (paid per-use):                       │
│  ┌──────────┐  ┌──────────────┐  ┌──────────┐      │
│  │Replicate │  │ ElevenLabs   │  │ Stripe   │      │
│  │(AI gen)  │  │ (Voice/TTS)  │  │(Billing) │      │
│  └──────────┘  └──────────────┘  └──────────┘      │
└─────────────────────────────────────────────────────┘
```

---

## Step 1: Push to GitHub

```bash
cd ai-studio

# Remove node_modules and local DB
echo "node_modules\ndist\n.env\ndata/\n*.db*" > .gitignore

git init
git add .
git commit -m "Initial scaffold — AI Studio"
```

---

## Step 2: Deploy Backend to Vercel

1. Go to [vercel.com](https://vercel.com) → **Add New Project**
2. Import your GitHub repo
3. Set **Root Directory:** `backend`
4. Set **Framework Preset:** `Other`
5. Set **Build Command:** `npm install && npm run build`
6. Set **Output Directory:** `dist`
7. Add environment variables:

| Variable | Value |
|---|---|
| `REPLICATE_API_TOKEN` | Your Replicate API key |
| ~~`ELEVENLABS_API_KEY`~~ | ~~Your ElevenLabs API key (add later)~~ |
| `JWT_SECRET` | Random secret string |
| `NODE_ENV` | `production` |
| `VERCEL` | `1` |

8. Click **Deploy** ✅

**⚠️ The `api/index.ts` handler automatically detects Vercel and skips `app.listen()`.**

---

## Step 3: Set Up Vercel Postgres

1. In your Vercel project dashboard → **Storage** tab
2. Click **Create Database** → **Postgres** (powered by Neon)
3. Copy the connection string
4. Add as environment variable `DATABASE_URL`
5. Run migrations: `npx tsx src/db/seed.ts`

---

## Step 4: Set Up Vercel Blob (File Uploads)

1. In your Vercel project → **Storage** → **Blob**
2. Enable Blob storage
3. Add `BLOB_READ_WRITE_TOKEN` to environment variables
4. Update `src/services/storage.ts` to use Vercel Blob SDK

---

## Step 5: Deploy Frontend to Vercel

1. Click **Add New Project** in Vercel
2. Import same repo
3. Set **Root Directory:** `frontend`
4. Set **Framework Preset:** `Vite`
5. Add environment variable:

| Variable | Value |
|---|---|
| `VITE_API_URL` | Your backend Vercel URL (e.g., `https://ai-studio-backend.vercel.app`) |

6. Click **Deploy** ✅

---

## Step 6: Connect Custom Domain

1. In each Vercel project → **Domains**
2. Add your domain (e.g., `api.aistudio.dev`, `app.aistudio.dev`)
3. Follow Vercel's DNS instructions

---

## Local Development

```bash
# Terminal 1 — Backend
cd ai-studio/backend
cp .env.example .env   # add your API keys
npm run dev            # http://localhost:3000

# Terminal 2 — Frontend
cd ai-studio/frontend
npm run dev            # http://localhost:5173
```

---

## Cost at Each Stage

| Stage | Vercel Cost | AI API Cost | **Total** |
|---|---|---|---|
| Development | **$0** (Free plan) | ~$20–50 | **~$20–50/mo** |
| Alpha (100 users) | **$0–20** (Pro plan) | ~$100–200 | **~$120–220/mo** |
| Launch (1K users) | **$20** (Pro plan) | ~$2,000–3,000 | **~$2,020–3,020/mo** |
| Growth (10K users) | **$150** (Team plan) | ~$20,000 | **~$20,150/mo** |

**Vercel is free until you need Pro ($20/mo) for production.**

---

## Migrating Away from Vercel (If Needed)

Vercel uses standard APIs:
- **Postgres** → export to any Postgres host
- **Blob** → copy to S3
- **KV** → export Redis dump
- **Functions** → deploy as Docker containers on AWS/GCP

No vendor lock-in. Start cheap, migrate later if you grow big enough to need it.
