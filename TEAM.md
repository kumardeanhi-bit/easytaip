# AI Studio — Team Structure & Roles

> **Document Owner:** Research & Documentation Lead  
> **Last Updated:** June 21, 2026  
> **Status:** Active

---

## 1. Organizational Overview

AI Studio operates as a lean, cross-functional team organized around **product delivery** and **technical excellence**. Each role has clear ownership boundaries with built-in redundancy for key functions. The team is structured for a **seed-stage startup** (10 core members) with growth capacity to 25+ as the platform scales.

### Team Org Chart

```
┌─────────────────────────────────────────────────────────────┐
│                      CEO (Chief Executive Officer)           │
│                  Vision · Strategy · Fundraising             │
├─────────────────────────────────────────────────────────────┤
│                                                              │
│  ┌──────────────────────┐   ┌────────────────────────────┐   │
│  │      CTO             │   │    Marketing Lead           │   │
│  │  Technical Vision    │   │   Growth · Brand · GTM      │   │
│  │  Architecture · Eng  │   │   Community · Partnerships  │   │
│  └──────┬───────────────┘   └────────────────────────────┘   │
│         │                                                     │
│         ▼                                                     │
│  ┌────────────────────────────────────────────────┐          │
│  │             Product Manager                     │          │
│  │   Roadmap · Specifications · Stakeholder Mgmt   │         │
│  └────────────────────────────────────────────────┘          │
│         │                                                     │
│         ▼                                                     │
│  ┌──────────────────────────────────────────────────────┐     │
│  │              Engineering Division                      │     │
│  │                                                         │     │
│  │  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐ │     │
│  │  │ Lead Dev     │  │ AI/ML        │  │ DevOps       │ │     │
│  │  │ (Full Stack) │  │ Engineer     │  │ Engineer     │ │     │
│  │  │              │  │              │  │              │ │     │
│  │  │  • Frontend  │  │  • Models    │  │  • Infra     │ │     │
│  │  │  • Backend   │  │  • Pipeline  │  │  • CI/CD     │ │     │
│  │  │  • Database  │  │  • Training  │  │  • Monitoring│ │     │
│  │  └──────────────┘  └──────────────┘  └──────────────┘ │     │
│  │                                                         │     │
│  │  ┌──────────────┐  ┌──────────────┐                     │     │
│  │  │ Frontend     │  │ Backend      │                     │     │
│  │  │ Developer    │  │ Developer    │                     │     │
│  │  │ • UI/UX      │  │ • API        │                     │     │
│  │  │ • Components │  │ • Services   │                     │     │
│  │  │ • Animations │  │ • Data       │                     │     │
│  │  └──────────────┘  └──────────────┘                     │     │
│  └──────────────────────────────────────────────────────┘     │
└─────────────────────────────────────────────────────────────┘
```

---

## 2. Role Definitions

### 2.1 CEO — Chief Executive Officer

| Field | Detail |
|---|---|
| **Reports To** | Board of Directors |
| **Direct Reports** | CTO, Marketing Lead |
| **Primary Focus** | Vision, strategy, fundraising, partnerships |

**Responsibilities:**

- Define and communicate the product vision and company mission
- Secure seed and Series A funding ($2M seed, $15M Series A target)
- Build strategic partnerships (ElevenLabs, Replicate, cloud providers)
- Set company culture, values, and growth trajectory
- Own P&L, unit economics, and revenue targets
- Represent AI Studio at industry events, conferences, media
- Recruit and retain top talent

**Key Metrics:**

- ARR growth ($0 → $1M in year one)
- Fundraising milestones ($2M seed closed Q2 2027)
- Partnership agreements signed
- Team satisfaction and retention

**Ideal Background:** Founder/CEO experience in AI/ML startup; deep understanding of synthetic media landscape; fundraising track record.

---

### 2.2 CTO — Chief Technology Officer

| Field | Detail |
|---|---|
| **Reports To** | CEO |
| **Direct Reports** | Product Manager, Lead Developer, AI/ML Engineer, DevOps Engineer |
| **Primary Focus** | Technical architecture, engineering standards, innovation |

**Responsibilities:**

- Own overall system architecture and technology decisions
- Ensure technical scalability, security, and reliability (99.9% SLA)
- Lead technical hiring and mentorship of engineering team
- Evaluate and select AI models, cloud providers, and third-party services
- Drive R&D initiatives and intellectual property strategy
- Manage technical debt and architectural evolution
- Represent technical vision in investor meetings and technical sales

**Key Metrics:**

- System uptime and latency SLAs
- Engineering velocity (sprint completion rate)
- Infrastructure cost per user ($0.05/user/month target)
- Patent filings and technical publications

**Ideal Background:** 10+ years engineering leadership; deep experience with ML systems, video processing, and cloud infrastructure at scale.

---

### 2.3 R&D Director — Research & Development

| Field | Detail |
|---|---|
| **Reports To** | CTO |
| **Direct Reports** | AI/ML Engineer (dotted line) |
| **Primary Focus** | AI/ML innovation, model research, novel techniques |

*Note: In the initial seed stage, the R&D Director function is shared between the CTO and AI/ML Engineer. A dedicated R&D Director is hired post-Series A.*

**Responsibilities (Seed Stage — Joint CTO + AI/ML):**

- Monitor latest AI/ML research (diffusion models, face synthesis, audio-to-video)
- Prototype and benchmark new techniques for quality improvement
- Develop proprietary face encoder and emotion models
- Optimize generation pipeline for speed and cost
- Publish research and build technical thought leadership
- Manage model versioning, experiments, and evaluation frameworks

**Post-Series A Responsibilities (Dedicated Role):**

- Lead a 3–5 person R&D team
- Drive innovation roadmap (gesture control, real-time streaming, multi-avatar)
- Establish research partnerships with universities
- Protect IP through patents and trade secrets

**Ideal Background:** PhD or MSc in ML/CV; publications in NeRF, 3D face reconstruction, or diffusion models; experience with video synthesis.

---

### 2.4 Product Manager

| Field | Detail |
|---|---|
| **Reports To** | CTO |
| **Direct Reports** | None (influences all engineering) |
| **Primary Focus** | Roadmap, specifications, user research, delivery |

**Responsibilities:**

- Define and prioritize product roadmap aligned with company strategy
- Write detailed product specifications (PRDs) with acceptance criteria
- Conduct user research, competitive analysis, and stakeholder interviews
- Manage sprint planning, backlog grooming, and release cycles
- Track and report on OKRs and KPIs
- Bridge communication between engineering, design, and business
- Own product analytics and A/B testing strategy

**Key Metrics:**

- Feature adoption rate (target: 70% adoption within 2 weeks of launch)
- NPS score (target: 50+)
- Sprint velocity predictability (target: <15% variance)
- Time from specification to production deploy

**Ideal Background:** 5+ years PM experience in B2B SaaS; technical background preferred; experience with AI/ML products is a plus.

---

### 2.5 Lead Developer (Full Stack)

| Field | Detail |
|---|---|
| **Reports To** | CTO |
| **Direct Reports** | Frontend Developer, Backend Developer |
| **Primary Focus** | Code architecture, engineering standards, delivery |

**Responsibilities:**

- Design and implement full-stack architecture (Next.js + Express + PostgreSQL)
- Establish coding standards, code review practices, and CI/CD pipelines
- Build core platform features: avatar creation, video generation, API
- Implement authentication, authorization, and data security patterns
- Mentor Frontend and Backend Developers
- Perform code reviews and ensure code quality
- Own frontend architecture (React, state management, component library)
- Own backend API design, middleware, and service architecture

**Key Metrics:**

- Code review turnaround (<24 hours)
- Test coverage (>80%)
- Bug escape rate (<5% of deploy PRs)
- Feature delivery vs. estimate accuracy

**Technical Stack Ownership:**

| Layer | Primary | Secondary |
|---|---|---|
| Frontend | React 19, Next.js 15 | Remix (future evaluation) |
| Backend | Express 5, Node 22 | Fastify (streaming) |
| Database | PostgreSQL + Prisma | TimescaleDB (analytics) |
| Cache/Queue | Redis + BullMQ | — |
| Auth | NextAuth.js (Auth.js) | Clerk (future) |
| Testing | Vitest, Playwright | React Testing Library |

**Ideal Background:** 8+ years full-stack development; strong TypeScript/Node.js/React; experience building video-heavy or real-time applications.

---

### 2.6 AI/ML Engineer

| Field | Detail |
|---|---|
| **Reports To** | CTO |
| **Direct Reports** | None |
| **Primary Focus** | Model integration, inference pipeline, training, optimization |

**Responsibilities:**

- Integrate third-party AI APIs (Replicate, ElevenLabs, Hugging Face)
- Build and maintain inference pipelines for video generation
- Fine-tune Stable Diffusion for avatar consistency
- Implement evaluation frameworks for output quality
- Optimize model latency (quantization, pruning, distillation)
- Manage model deployment, versioning, and A/B testing
- Develop custom face encoder for identity preservation
- Build data pipelines for training data collection and curation

**Key Model Stack:**

| Task | Model(s) | Provider |
|---|---|---|
| Avatar generation | SD3.5 + InstantID | Replicate / Modal |
| Lip-sync | Wav2Lip + SyncNet | Self-hosted GPU |
| Emotion control | CLIP-guided SD | Replicate |
| TTS | ElevenLabs Turbo v2 | ElevenLabs API |
| Video consistency | AnimateDiff | Replicate |
| Pose control | ControlNet (OpenPose) | Modal |
| Background | SD Inpainting | Replicate |

**Key Metrics:**

- Generation latency (target: <60s for 30s clip)
- Output quality score (objective metrics + human eval)
- Inference cost per video (target: <$0.10/30s clip)
- Successful generation rate (target: >95%)

**Ideal Background:** MS/PhD in ML/CV or equivalent experience; strong Python and PyTorch skills; experience with diffusion models, video generation, and deployment at scale.

---

### 2.7 Frontend Developer

| Field | Detail |
|---|---|
| **Reports To** | Lead Developer |
| **Direct Reports** | None |
| **Primary Focus** | UI/UX implementation, interactive components, performance |

**Responsibilities:**

- Implement pixel-perfect UI from Figma designs
- Build reusable component library with Shadcn/ui + Tailwind
- Develop interactive video editing interfaces (timeline, preview, trimming)
- Implement real-time generation progress visualization
- Optimize bundle size, render performance, and load times
- Implement responsive design for desktop/tablet/mobile
- Build onboarding flows, dashboards, and settings pages
- Collaborate with Product Manager on UX requirements

**Key Technical Areas:**

| Area | Technology |
|---|---|
| Framework | React 19, Next.js 15 (App Router) |
| Styling | Tailwind CSS v4, CSS Modules |
| Components | Shadcn/ui, Radix Primitives |
| State | Zustand + React Query |
| Video | Video.js, HLS.js |
| Animations | Framer Motion / Motion |
| Forms | React Hook Form + Zod |
| Testing | Vitest, Playwright |

**Key Metrics:**

- Lighthouse performance score (>90)
- Component reusability ratio (>60%)
- Bug rate in UI (target: <3 bugs/sprint)
- Page load time (target: <2s P75)

**Ideal Background:** 4+ years frontend development; strong React and TypeScript; experience with video players and creative tools.

---

### 2.8 Backend Developer

| Field | Detail |
|---|---|
| **Reports To** | Lead Developer |
| **Direct Reports** | None |
| **Primary Focus** | API design, services, data layer, integration |

**Responsibilities:**

- Design and implement RESTful and WebSocket API endpoints
- Build service layer for video generation orchestration
- Implement job queues, progress tracking, and webhook delivery
- Design database schema and write optimized queries
- Implement authentication, rate limiting, and security patterns
- Integrate third-party services (Replicate, ElevenLabs, Stripe, S3)
- Build usage metering and billing logic
- Implement data export, analytics, and reporting features

**Key Technical Areas:**

| Area | Technology |
|---|---|
| API | Express 5 + Fastify (streaming) |
| Database | PostgreSQL 16 + Prisma ORM |
| Queue | BullMQ + Redis |
| Auth | NextAuth + JWT + Session mgmt |
| Storage | AWS S3 / MinIO |
| Payments | Stripe |
| Async | Socket.io, webhooks |
| Testing | Vitest, Supertest |

**Key Metrics:**

- API response time (P95 < 200ms)
- Error rate (target: <0.1%)
- API uptime (target: 99.95%)
- Job processing throughput

**Ideal Background:** 4+ years backend development; strong Node.js/TypeScript; experience with PostgreSQL, Redis, job queues, and cloud services.

---

### 2.9 DevOps Engineer

| Field | Detail |
|---|---|
| **Reports To** | CTO |
| **Direct Reports** | None |
| **Primary Focus** | Infrastructure, deployment, monitoring, security |

**Responsibilities:**

- Design and maintain Kubernetes infrastructure on AWS/GCP
- Implement CI/CD pipelines with GitHub Actions + ArgoCD
- Manage GPU compute resources (node pools, spot instances, auto-scaling)
- Set up monitoring and alerting (Prometheus, Grafana, Loki)
- Manage CDN configuration (Cloudflare/AWS CloudFront)
- Implement security best practices (IAM, secrets management, network policies)
- Manage database backups, replication, and disaster recovery
- Track and optimize infrastructure costs
- Implement log aggregation and centralized error tracking

**Key Technical Areas:**

| Area | Technology |
|---|---|
| Containers | Docker, Kubernetes (EKS/GKE) |
| CI/CD | GitHub Actions, ArgoCD |
| IaC | Terraform, Helm |
| Monitoring | Prometheus + Grafana, Sentry |
| Logging | Grafana Loki / ELK Stack |
| CDN | Cloudflare / AWS CloudFront |
| Secrets | HashiCorp Vault / AWS Secrets Manager |
| Cost | AWS Cost Explorer, Kubecost |

**Key Metrics:**

- Infrastructure uptime (target: 99.95%)
- Deployment frequency (target: multiple deploys/day)
- Time to detect/recover from incidents
- Infrastructure cost per MAU (<$0.03)
- GPU utilization rate (target: >70%)

**Ideal Background:** 5+ years DevOps/SRE experience; strong Kubernetes and cloud (AWS/GCP); experience with GPU workloads in production.

---

### 2.10 Marketing Lead

| Field | Detail |
|---|---|
| **Reports To** | CEO |
| **Direct Reports** | None (seed stage; contractors as needed) |
| **Primary Focus** | Growth, brand, GTM strategy, community |

**Responsibilities:**

- Develop and execute go-to-market strategy
- Own brand identity, messaging, and positioning
- Build and manage website, social channels, and content marketing
- Create demo videos and case studies showcasing platform capabilities
- Manage paid acquisition campaigns (Google Ads, LinkedIn, Twitter/X)
- Build community on Discord, Reddit, and AI-focused platforms
- Drive SEO strategy and content marketing (blog, tutorials, documentation)
- Manage PR, industry events, and conference presence
- Track and report on growth KPIs (CAC, LTV, MAU, conversion)
- Identify and manage influencer and affiliate partnerships

**Key Metrics:**

- Monthly active users (MAU)
- Customer acquisition cost (target CAC: <$50)
- Conversion rate (free → paid, target: >5%)
- Viral coefficient (target: >1.2)
- Time to first generation (activation metric)
- NPS (target: >50)

**Ideal Background:** 6+ years marketing/growth in B2B SaaS; experience with AI/developer tools is a strong plus; content creation skills (video editing, demo creation).

---

## 3. Communication & Collaboration

### 3.1 Cadence

| Meeting | Frequency | Duration | Attendees |
|---|---|---|---|
| All-Hands Sync | Weekly (Mon) | 30 min | Entire team |
| Sprint Planning | Bi-weekly | 60 min | Product + Engineering |
| Standup | Daily | 15 min | Engineering |
| Product Review | Weekly (Fri) | 45 min | Product + CTO + CEO |
| 1:1 Coaching | Bi-weekly | 30 min | Per manager/report |
| Strategy Offsite | Quarterly | 1–2 days | All (remote-friendly) |

### 3.2 Tools

| Function | Tool |
|---|---|
| Communication | Slack + Discord (community) |
| Project Mgmt | Linear / Jira |
| Docs | Notion + GitHub Wiki |
| Design | Figma |
| Code | GitHub |
| Video Demos | Loom |
| Analytics | PostHog + Plausible |
| Incident Mgmt | PagerDuty / OpsGenie |

### 3.3 Team Values

1. **Move Fast, Stay Quality** — Ship often but never at the expense of user trust
2. **Own It** — Every team member is a decision-maker in their domain
3. **Transparency** — Metrics, decisions, and failures are shared openly
4. **User Obsession** — Every feature starts with "what does this solve for the user?"
5. **Scientific Rigor** — Decisions backed by data, experiments, and evidence

---

## 4. Hiring Plan (Seed → Series A)

| Role | Seed (Now) | Post-Seed (6 mo) | Series A (18 mo) |
|---|---|---|---|
| CEO | ✅ | ✅ | ✅ |
| CTO | ✅ | ✅ | ✅ |
| Product Manager | ✅ | ✅ | ✅ |
| Lead Developer | ✅ | ✅ | ✅ |
| AI/ML Engineer | ✅ | ✅ ✅ | ✅ ✅ ✅ |
| Frontend Developer | ✅ | ✅ ✅ | ✅ ✅ ✅ |
| Backend Developer | ✅ | ✅ ✅ | ✅ ✅ ✅ |
| DevOps Engineer | ⏳ (CTO covers) | ✅ | ✅ ✅ |
| Marketing Lead | ✅ | ✅ | ✅ ✅ |
| R&D Director | ⏳ (CTO + AI/ML) | ⏳ | ✅ |
| Designer | ⏳ (contract) | ✅ | ✅ |
| Customer Success | — | ✅ | ✅ ✅ |
| Sales Lead | — | ⏳ | ✅ |
| **Total Headcount** | **10** | **15** | **25** |

---

> **Next Review:** September 21, 2026  
> **Document Maintainer:** Research & Documentation Lead  
> **Last Updated:** June 21, 2026
