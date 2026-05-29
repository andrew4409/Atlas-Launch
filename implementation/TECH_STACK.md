# Technology Stack

## Purpose
Documents technology choices, evaluation criteria, and rationale for the Atlas platform. This file supports future engineering decisions without prescribing a final implementation.

---

## Decisions

All Phase 1 technology choices are locked below. Alternatives considered and reasons for rejection are documented to prevent revisiting resolved decisions.

---

## Frontend — Next.js 14 + TypeScript + Tailwind CSS

**Decision**: Next.js 14 (App Router) with TypeScript and Tailwind CSS.

| Factor | Assessment |
|--------|-----------|
| SSR/SSG | City and destination pages need SEO — server rendering is a requirement, not an option |
| Itinerary editor | App Router streaming + React Suspense handles progressive itinerary loading naturally |
| Chat & real-time | Next.js + Server-Sent Events or WebSockets works without a separate frontend server |
| State management | Zustand for client state (itinerary drafts, UI state); React Query for server state |
| Styling | Tailwind CSS — utility-first, responsive defaults, no runtime CSS overhead |
| Mobile | Responsive web first; PWA wrapper later; native app is Phase 4+ |

**Rejected alternatives**:
- _Vue 3 / Nuxt_: Smaller ecosystem for AI-heavy dashboard UIs; fewer hiring options
- _SvelteKit_: Excellent DX but low team adoption and fewer UI component libraries
- _CRA/Vite SPA_: No built-in SSR — city pages would be invisible to search engines at launch

---

## Backend — Node.js + Fastify + TypeScript

**Decision**: Node.js with Fastify and TypeScript. Monolith architecture for MVP, structured for future modular extraction.

| Factor | Assessment |
|--------|-----------|
| Language consistency | TypeScript across frontend and backend — one language, shared types, no context switching |
| Fastify vs Express | Fastify is 2–3× faster than Express; built-in schema validation; better plugin architecture |
| API style | REST with JSON (as defined in API_SPEC.md); no GraphQL until client query flexibility is needed |
| Async tasks | BullMQ (Redis-backed) for embedding updates, karma recalc, post-trip feedback processing |
| Monolith scope | One deployable unit: auth, itineraries, matching, community, cities. Extract services as team grows |

**Rejected alternatives**:
- _Python + FastAPI_: Preferred if AI team owns the backend; adds language split for a JS-first team
- _NestJS_: Good structure but heavy opinionated DI framework adds overhead for small team
- _GraphQL_: Premature flexibility — REST + well-defined response shapes is sufficient for Phase 1-2

---

## AI & LLM — Anthropic Claude API + pgvector

**Decision**: Anthropic Claude (claude-sonnet-4-6 default; claude-opus-4-8 for complex generation) for LLM. Text embeddings via Voyage AI or OpenAI. Vector search via pgvector (Postgres extension).

| Factor | Assessment |
|--------|-----------|
| Itinerary quality | Claude produces structured, context-aware multi-day plans with rationale; outperforms GPT-4o for this task |
| Structured output | Claude's JSON mode and tool use support clean itinerary object generation |
| Embeddings | Voyage AI `voyage-3` or OpenAI `text-embedding-3-small` — both 1536-dim, cost-effective |
| Vector search | pgvector on Postgres eliminates a separate vector database for Phase 1-2; Pinecone if >10M vectors |
| RAG for cities | City knowledge chunks stored in Postgres; retrieved via pgvector similarity before LLM call |
| Prompt strategy | System prompt + persona context + city knowledge context + user history; no fine-tuning in Phase 1 |
| Cost control | Cache repeat system prompts; use claude-haiku-4-5 for low-stakes tasks (suggestions, tags) |

**Rejected alternatives**:
- _OpenAI GPT-4o_: Viable fallback; slightly weaker on long structured itinerary generation at same cost
- _Pinecone/Weaviate standalone_: Overkill for Phase 1 scale; pgvector handles up to ~10M vectors well
- _Self-hosted models_: Operational cost and latency risk outweigh savings at MVP stage

---

## Database — PostgreSQL (Supabase) + Redis

**Decision**: PostgreSQL via Supabase for primary data + pgvector extension. Redis via Upstash for caching and job queue.

| Factor | Assessment |
|--------|-----------|
| PostgreSQL | Handles users, itineraries, cities, connections, posts, reviews — all relational data |
| pgvector | Adds `identity_vector` similarity search without a separate vector DB service |
| Supabase | Managed Postgres with Auth, Storage, Realtime, and Row Level Security built in; fast MVP setup |
| Redis (Upstash) | Session cache, rate limiting, BullMQ job queue, recommendation hot-cache |
| Full-text search | Postgres `tsvector` for city/POI text search — no Elasticsearch needed at Phase 1 scale |
| Backups | Supabase Point-in-Time Recovery enabled from day one |

**Rejected alternatives**:
- _MongoDB_: Schema flexibility not needed; relational data integrity matters more for itineraries
- _PlanetScale/Vitess_: No foreign key constraints — unsuitable for the connection and trip data models
- _Upstash-only Postgres_: Lacks pgvector support

---

## Infrastructure — Vercel + Railway + Cloudflare R2

**Decision**: Vercel for frontend, Railway for backend API, Cloudflare R2 for file storage.

| Factor | Assessment |
|--------|-----------|
| Vercel | Zero-config Next.js deployments; preview URLs per PR; global CDN for city pages |
| Railway | Simple Node.js + Postgres + Redis deploys; environment management; low ops burden for small team |
| Cloudflare R2 | S3-compatible object storage; no egress fees; cheap for photo uploads in community posts |
| CI/CD | GitHub Actions: lint → typecheck → test → deploy (Vercel for frontend, Railway for backend) |
| Monitoring | Sentry for errors; Vercel Analytics for frontend; Railway metrics for backend |
| Secrets | Railway environment variables; no secrets in code or committed config |

**Rejected alternatives**:
- _AWS full stack_: Too much ops overhead for early-stage startup
- _Heroku_: Cost increased significantly post-2022; Railway is cheaper and simpler
- _GCP Cloud Run_: Viable but cold-start latency is worse for a low-traffic MVP

---

## Phase Infrastructure Requirements

Use this table when deciding what to set up. Do not provision Phase 2+ infrastructure during Phase 1 builds.

### Phase 1 — Required infrastructure
| Component | Purpose | Notes |
|-----------|---------|-------|
| PostgreSQL | Primary data store (users, itineraries, POIs, posts) | Core relational data |
| Redis | Session cache, rate limiting, hot-recommendation cache | Can start without; add when needed |
| LLM API | Itinerary generation (ITINERARY_PLANNER Modes 1-2) | Claude API recommended; OpenAI fallback |
| Object storage | User-uploaded photos (community posts) | S3-compatible (AWS S3, Cloudflare R2) |
| Auth service | JWT sessions, email verification | Can use NextAuth, Auth0, or custom |
| Email provider | Onboarding, trip reminders, post-trip feedback prompts | SendGrid, Resend, or Postmark |

### Phase 2 — Added infrastructure
| Component | Purpose | Notes |
|-----------|---------|-------|
| Vector database | ANN search on `identity_vector` for TRAVELER_MATCHER | pgvector (Postgres extension) for simplicity; Pinecone for scale |
| Embedding pipeline | Generate + update `identity_vector` after each completed trip | Batch job; can run nightly |
| Background job queue | Async embedding updates, karma recalculation, feed ranking | BullMQ (Redis-backed) or similar |
| Content moderation | Review community posts before surfacing | Start with manual queue + keyword filter |

### Phase 3 — Added infrastructure
| Component | Purpose | Notes |
|-----------|---------|-------|
| Weather API | Real-time weather for trip adaptation | OpenWeatherMap, Tomorrow.io |
| Transit API | Flight/train disruption detection | Skyscanner API, Amadeus, or similar |
| Push notifications | Safety alerts, trip reminders, match suggestions | Firebase FCM or APNs |
| Offline support | Itinerary snapshot + map tiles for mobile | Service workers (PWA) or native app |
| Real-time feed | Geo-proximate community posts | WebSockets or Server-Sent Events |

### Phase 4 — Added infrastructure
| Component | Purpose | Notes |
|-----------|---------|-------|
| Payment processing | Premium subscriptions, marketplace transactions | Stripe |
| Booking API integrations | Hotel, flight, activity reservations | Amadeus, Booking.com affiliate |
| Creator tooling | Micro-guide creation, content pipeline | Custom CMS or headless CMS |

---

## Phase 1 MVP Stack (Locked)

All decisions finalized. See the Decisions section above for full rationale and rejected alternatives.

| Layer | Choice | Notes |
|-------|--------|-------|
| Frontend framework | Next.js 14 (App Router) + TypeScript | SSR for city SEO; streaming for itinerary load |
| Styling | Tailwind CSS + shadcn/ui components | Utility-first; accessible component primitives |
| Client state | Zustand | Itinerary drafts, UI state |
| Server state | React Query (TanStack Query) | API cache, background refetch |
| Backend | Node.js + Fastify + TypeScript | Shared types with frontend; fast, schema-validated |
| Background jobs | BullMQ + Redis | Embedding updates, karma calc, feedback processing |
| Primary database | PostgreSQL via Supabase | Managed; pgvector extension included |
| Vector search | pgvector (Postgres extension) | ANN search on `identity_vector` |
| Cache + queue | Redis via Upstash | Serverless-compatible; BullMQ-compatible |
| LLM | Anthropic Claude API (Sonnet 4.6 default) | Itinerary generation; structured output |
| Embeddings | Voyage AI `voyage-3` | 1024-dim; cost-effective for traveler matching |
| Auth | Supabase Auth | Email + OAuth; Row Level Security on Postgres |
| File storage | Cloudflare R2 | S3-compatible; no egress fees |
| Frontend hosting | Vercel | Preview URLs; global CDN; zero-config Next.js |
| Backend hosting | Railway | Managed Node.js + env management |
| CI/CD | GitHub Actions | Lint → typecheck → test → deploy |
| Error tracking | Sentry | Frontend + backend error capture |
| Analytics | Vercel Analytics + PostHog | Page-level + product event tracking |
