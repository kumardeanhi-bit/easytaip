# AI Studio — CEO Briefing (Vercel-First Strategy)

> **From:** Research & Documentation Lead  
> **Date:** June 21, 2026  
> **Purpose:** Quick summary for leadership decisions

---

## 1. Market Opportunity

AI video generation market = **$2.5B+ by 2027**

**Top competitors & their gaps:**

| Competitor | Weakness → Our Opportunity |
|---|---|
| **Higgsfield AI** | No multi-avatar scenes, expensive ($99/mo) |
| **Synthesia** | Avatars lack emotion, limited creative control |
| **HeyGen** | Lip-sync breaks on non-English, capped at 1080p |
| **D-ID** | Low resolution, weak photorealism |
| **InVideo / Pictory** | No avatars at all |

**AI Studio's position:** Higgsfield-level quality + Synthesia-level platform depth at lower price.

---

## 2. Our Key Differentiators

1. ✅ **Multi-Avatar Scenes** — nobody else does this
2. ✅ **Real-Time Streaming API** — only D-ID has it (low quality)
3. ✅ **Emotion/Expression Control** — 12 base expressions + custom
4. ✅ **Affordable Pricing** — free tier + competitive pro plans

---

## 3. 🏗️ Hosting Strategy: Vercel-Only

**No AWS. No Kubernetes. No Docker in production.**

| What | How on Vercel | Cost |
|---|---|---|
| Frontend | Vercel static hosting (Vite/React) | **Free** (Hobby plan) |
| Backend API | Vercel Serverless Functions | **Free** (100k invocations/mo) |
| Database | Vercel Postgres (Neon) | **Free** (256MB, 1 DB) |
| File Storage | Vercel Blob | **Free** (5GB) |
| KV Cache | Vercel KV (Upstash Redis) | **Free** (30 req/sec) |
| Cron Jobs | Vercel Cron Jobs | **Free** |
| AI Inference | Replicate API (pay-per-use) | Pay only when users generate |
| Voice/TTS | ElevenLabs API (pay-per-use) | Pay only when users generate |
| Billing | Stripe (pay-per-transaction) | **Free** to integrate |

**Total upfront cost: $0/mo** for the platform itself. You only pay for AI API usage when users actually generate videos.

---

## 4. 💰 Real Cost Breakdown (Pay-As-You-Grow)

| Stage | Platform Cost | AI Usage Cost | **Total** |
|---|---|---|---|
| **Dev/Testing** (you + 3 devs) | $0 (Vercel Free) | ~$20–50/mo (testing AI) | **~$20–50/mo** |
| **Alpha** (100 invite users) | $0–20 (Vercel Pro) | ~$100–200/mo | **~$120–220/mo** |
| **Beta** (500 users) | $20 (Vercel Pro) | ~$500/mo | **~$520/mo** |
| **Launch** (1K paid users) | $20 (Vercel Pro) | ~$2,000–3,000/mo | **~$2,020–3,020/mo** |
| **Growth** (10K users) | $150 (Vercel Team) | ~$20,000–25,000/mo | **~$20,150/mo** |

**Key principle: AI inference is the only real cost, and it only grows when you have paying users.**

---

## 5. 🎯 ACTION NEEDED — API Keys & Accounts

Minimal setup to start building:

| Service | What For | Cost | Status |
|---|---|---|---|
| **Replicate** | AI model inference | Pay-per-use (~$0.01/video) | 🔴 Need API key |
| **GitHub** | Code hosting | Free | ✅ Done |
| **Vercel** | Everything (host, DB, storage, API) | **Free tier** | 🔴 Need account |
| **Stripe** | Billing (for launch) | Free to start | ⏸️ Add later |
| **Voice/TTS (Google/Azure)** | Voice for avatars (add later) | ~$0.003/char | ⏸️ Add at beta |

### CEO's 5-Minute Checklist:
```
[ ] 1. Sign up at vercel.com → connect GitHub (takes 2 min)
[ ] 2. Sign up at replicate.com → get API key (takes 2 min)
[ ] 3. Share keys with CTO/engineering team
[ ] 4. Done — team can start building today
```

**No AWS account needed. No credit card required for Vercel/Replicate.**

---

## 6. Roadmap

| Phase | Timeline | What We Ship | Monthly Cost |
|---|---|---|---|
| **Alpha** | Q3 2026 | Avatar creation, text-to-video, invite-only | **~$50/mo** |
| **Beta** | Q4 2026 | Public, 500 users, API access | **~$520/mo** |
| **v1.0 Launch** | Q1 2027 | Multi-avatar, 4K, billing, paid tiers | **~$2,500/mo** |
| **v1.5** | Q2 2027 | Real-time streaming, analytics | Scales with users |
| **v2.0** | Q3 2027 | Team workspaces, gesture control | Scales with users |

---

## 7. Team Structure (Vercel-First = Leaner DevOps)

```
CEO ─── You (Vision, fundraising, partnerships)
├── CTO ─── Tech architecture, engineering
├── Marketing Lead ─── Growth, brand, GTM
└── Product Manager ─── Roadmap, specs
    ├── Lead Developer (Full Stack)
    │   ├── Frontend Developer
    │   └── Backend Developer
    ├── AI/ML Engineer
    ├── UI/UX Designer
    └── Research & Documentation Lead
```

**No dedicated DevOps needed initially** — Vercel handles infrastructure. DevOps can be hired post-launch.

---

## 8. Tech Stack (Vercel-Native)

| Layer | Choice | Vercel Product |
|---|---|---|
| Frontend | React 19 + Vite → **Next.js 15** (better for Vercel) | Vercel Static / Edge |
| Backend | Node.js 22 → **Vercel Serverless Functions** | Vercel Functions |
| Database | SQLite (dev) → **Vercel Postgres (Neon)** at launch | Vercel Storage |
| File Uploads | Local (dev) → **Vercel Blob** at launch | Vercel Storage |
| Cache | In-memory (dev) → **Vercel KV (Upstash)** at launch | Vercel Storage |
| AI Models | **Replicate API** (always) | External API |
| TTS/Voice | **Google/Azure TTS** (add at beta) | External API |
| Billing | **Stripe** (at launch) | External API |

---

## 9. Why Vercel-First Wins

| Factor | Traditional (AWS/K8s) | Vercel-First ✅ |
|---|---|---|
| Monthly infra cost (dev) | ~$200–500/mo | **$0** |
| DevOps needed? | Yes | **No** |
| Time to deploy | Weeks | **Minutes** |
| Scaling | Manual (auto-scaling groups) | **Automatic** |
| Cold start (after 10K users) | Manageable | Manageable |
| Migration to AWS later | — | Easy (standard APIs) |

---

## Next Steps

1. ✅ **Project scaffold is ready** — all code, docs, infra
2. 🔴 **CEO: create 2 accounts** (Vercel, Replicate)
3. 🔴 **Share API keys** with CTO
4. ✅ **Team can start building today** — zero cost

**We don't burn money until users arrive. When they do, their payments cover the AI costs.**

---

*Full details: RESEARCH.md, TEAM.md, ARCHITECTURE.md, /backend, /frontend*
