# Deployment & Infrastructure

## Purpose
Defines the concrete deployment architecture, environment strategy, CI/CD pipeline, and observability setup for Atlas. Aligned with the locked Phase 1 stack in `TECH_STACK.md`.

---

## Architecture Overview

```
User browser / mobile
       │
       ▼
  Vercel (Next.js 14)
  ├── Public pages: city guides, shared itineraries (SSG/SSR, cached at CDN edge)
  ├── App pages: itinerary builder, chat, profile (SSR + client hydration)
  └── API routes: lightweight proxy only; heavy logic goes to Railway
       │
       ▼
  Railway (Node.js + Fastify API)
  ├── /api/v1/* — REST endpoints (auth, itineraries, cities, community, connections)
  ├── Background workers (BullMQ) — embedding updates, karma recalc, feedback ingestion
  └── Anthropic Claude API calls — itinerary generation, refinement, city expert
       │
       ├─────────────────────────────────┐
       ▼                                 ▼
  Supabase (PostgreSQL + pgvector)   Upstash (Redis)
  ├── Users, itineraries, cities      ├── Session tokens
  ├── Connections, posts, reviews     ├── Rate limiting counters
  ├── identity_vector (pgvector)      ├── BullMQ job queues
  └── Supabase Auth (JWT)             └── Hot recommendation cache
       │
       ▼
  Cloudflare R2 (Object Storage)
  └── Community post photos, profile images
```

---

## Environments

| Environment | Purpose | Deployment trigger |
|-------------|---------|-------------------|
| `local` | Individual developer machines | Manual (`npm run dev`) |
| `preview` | Per-PR review app | Automatic on pull request open/update |
| `staging` | Integration test + QA before production | Merge to `main` branch |
| `production` | Live user traffic | Manual promote from staging (or tag push) |

**Environment variables**: Never committed to source. Managed in:
- Vercel dashboard for frontend vars
- Railway dashboard for backend vars
- Shared `.env.example` documents required keys without values

### Required Environment Variables

**Frontend (Vercel)**:
```
NEXT_PUBLIC_API_URL=          # Railway API base URL
NEXT_PUBLIC_SUPABASE_URL=     # Supabase project URL
NEXT_PUBLIC_SUPABASE_ANON_KEY=  # Supabase public anon key
NEXT_PUBLIC_POSTHOG_KEY=      # PostHog analytics key
```

**Backend (Railway)**:
```
DATABASE_URL=                 # Supabase Postgres connection string (pooled)
DIRECT_URL=                   # Supabase Postgres direct URL (for migrations)
REDIS_URL=                    # Upstash Redis URL
ANTHROPIC_API_KEY=            # Anthropic Claude API key
VOYAGE_API_KEY=               # Voyage AI embeddings key
SUPABASE_SERVICE_ROLE_KEY=    # Supabase admin key (server-side only)
R2_ACCOUNT_ID=                # Cloudflare R2 account
R2_ACCESS_KEY_ID=             # R2 credentials
R2_SECRET_ACCESS_KEY=         #
R2_BUCKET_NAME=               # e.g. atlas-uploads-prod
JWT_SECRET=                   # JWT signing secret
SENTRY_DSN=                   # Sentry error tracking
```

---

## CI/CD Pipeline

Using GitHub Actions. Two workflows:

### `ci.yml` — Runs on every pull request
```
Trigger: pull_request → main or dev

Steps:
1. Checkout code
2. Install dependencies (pnpm install --frozen-lockfile)
3. Lint (ESLint + Prettier check)
4. Typecheck (tsc --noEmit)
5. Unit tests (Vitest)
6. Build check (next build / fastify build)
7. Post status to PR
```

### `deploy.yml` — Runs on merge to main
```
Trigger: push → main

Steps:
1. Run full CI suite (same as ci.yml)
2. Run database migrations (prisma migrate deploy)
3. Deploy backend to Railway (railway up)
4. Vercel auto-deploys on push (no step needed — Vercel Git integration)
5. Run smoke tests against staging URL
6. Notify on failure via Slack webhook or GitHub issue
```

---

## Database Migration Strategy

- **ORM**: Prisma (schema-first, TypeScript-native, works with Supabase Postgres)
- **Migration flow**:
  1. Developer runs `prisma migrate dev` locally — generates migration file
  2. Migration file committed to `prisma/migrations/`
  3. CI runs `prisma migrate deploy` against staging on merge to `main`
  4. Production migration applied manually before production deploy (for safety)
- **Rollback**: Maintain a down-migration script for every migration that adds or modifies columns; dropping tables always requires a manual step

**pgvector setup** (one-time, Supabase SQL editor):
```sql
create extension if not exists vector;
alter table users add column identity_vector vector(1024);
create index on users using ivfflat (identity_vector vector_cosine_ops) with (lists = 100);
```

---

## Scaling Plan

| Signal | Response |
|--------|----------|
| Itinerary generation latency > 5s | Add response streaming (SSE); increase Railway instance size |
| Database CPU > 70% sustained | Enable Supabase connection pooling (PgBouncer); add read replica |
| Redis memory > 80% | Evict TTL-expired keys; upgrade Upstash plan |
| Vector search > 500ms | Tune ivfflat `probes` parameter; migrate to Pinecone if > 10M vectors |
| API p95 latency > 1s | Profile slow endpoints; add caching layer; consider horizontal scaling on Railway |

---

## Monitoring & Observability

### Error Tracking — Sentry
- Capture all unhandled exceptions on frontend and backend
- Set up performance tracing on itinerary generation and matching endpoints
- Alert on error spike (> 10 new errors in 5 minutes)

### Uptime Monitoring
- UptimeRobot or Better Uptime: monitor `GET /health`, frontend homepage, and `/api/v1/cities`
- Alert channel: email + Slack on any endpoint down > 2 minutes

### Application Metrics — Railway + Vercel
- Railway dashboard: CPU, memory, request count, error rate per endpoint
- Vercel Analytics: page views, Core Web Vitals, edge cache hit rate

### Product Analytics — PostHog
- Track key user events: `itinerary_generated`, `itinerary_refined`, `connection_request_sent`, `feedback_submitted`
- Use funnels to measure onboarding completion rate and trip creation success rate

### Structured Logging
All backend log entries use JSON format:
```json
{
  "level": "info | warn | error",
  "timestamp": "ISO8601",
  "request_id": "uuid",
  "user_id": "uuid | null",
  "endpoint": "POST /itineraries/generate",
  "duration_ms": 3200,
  "message": "Itinerary generated successfully"
}
```

---

## Disaster Recovery

| Scenario | Recovery approach |
|----------|-----------------|
| Bad deploy breaks API | Railway instant rollback to previous deploy |
| Database corruption | Supabase Point-in-Time Recovery (restore to any point in last 7 days) |
| R2 file loss | Objects are replicated across Cloudflare's network; no additional backup needed for Phase 1 |
| Redis failure | Application degrades gracefully — cache misses fall through to database; BullMQ jobs re-queue on reconnect |
| LLM API outage | Anthropic outage page monitored; fallback: surface cached itinerary templates with an error banner |

**RTO target (Phase 1)**: < 30 minutes for full service restoration  
**RPO target (Phase 1)**: < 1 hour data loss acceptable (Supabase PITR covers this)

---

## Security Checklist

- [ ] All API endpoints require JWT except public city/POI routes
- [ ] Supabase Row Level Security (RLS) policies enforce per-user data access
- [ ] Environment variables never in code; `.env.example` has no real values
- [ ] `ANTHROPIC_API_KEY` and `SUPABASE_SERVICE_ROLE_KEY` server-side only — never exposed to client
- [ ] Rate limiting on all AI endpoints (see API_SPEC.md limits)
- [ ] Content Security Policy headers on Next.js responses
- [ ] Dependency audit (`pnpm audit`) runs in CI
- [ ] HTTPS enforced everywhere (Vercel and Railway both handle TLS)
- [ ] Community posts enter moderation queue before surfacing — no direct-to-public writes
