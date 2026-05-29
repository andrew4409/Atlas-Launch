# Atlas AI — System Architecture

## Purpose

This document defines the high-level architecture of Atlas: how the four core systems connect, how data flows between them, and what each system owns. For detailed specs see the linked files.

---

## Four-System Architecture

Atlas is built on four interconnected systems. Each has a distinct purpose and builds on the one before it across phases.

```
┌─────────────────────────────────────────────────────────────────┐
│                    ATLAS — 4-SYSTEM ARCHITECTURE                │
├─────────────────────┬───────────────────────────────────────────┤
│  System             │  Purpose                                  │
├─────────────────────┼───────────────────────────────────────────┤
│  AI Travel Brain    │  Generate and adapt personalized          │
│                     │  itineraries using LLM + persona data     │
├─────────────────────┼───────────────────────────────────────────┤
│  Traveler Identity  │  Build persistent travel personality      │
│  Engine             │  profiles and embedding vectors           │
├─────────────────────┼───────────────────────────────────────────┤
│  Community & Trust  │  Aggregate trustworthy, contextual        │
│  Platform           │  traveler experiences and signals         │
├─────────────────────┼───────────────────────────────────────────┤
│  Trip Execution     │  Support active trips with live context,  │
│  Layer              │  offline access, and AI copilot           │
└─────────────────────┴───────────────────────────────────────────┘
```

---

## Component Ownership

| System | Agents | Data Models | Modules |
|--------|--------|-------------|---------|
| AI Travel Brain | `ITINERARY_PLANNER` | `ITINERARY.md`, `CITY.md` | `AI_ITINERARY_ENGINE.md` |
| Traveler Identity Engine | `RECOMMENDATION_ENGINE`, `TRAVELER_MATCHER` | `USER.md`, `CONNECTION.md` | `TRAVELER_IDENTITY_ENGINE.md`, `TRAVELER_SOCIAL_GRAPH.md` |
| Community & Trust Platform | `CITY_EXPERT` | `EXPERIENCE.md` | `COMMUNITY_TRUST_PLATFORM.md`, `EXPERIENCE_LAYER.md`, `CITY_KNOWLEDGE_SYSTEM.md` |
| Trip Execution Layer | *(extends ITINERARY_PLANNER Mode 3)* | `ITINERARY.md` (adaptation_history) | `TRIP_EXECUTION_LAYER.md` |

---

## System Interactions

```
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
  FLOW 1 — TRIP PLANNING (Phase 1, pre-trip)
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

  User Input
      │
      ▼
  Traveler Identity Engine ──► identity_vector + persona_type
      │
      ▼
  AI Travel Brain ◄─── City Knowledge (POIs, seasonal context)
      │               ◄─── Community signals (ratings, warnings)
      ▼
  Versioned Itinerary (v1)
      │
      ▼
  User Review + Feedback ──► AI re-plans (v2, v3...)
      │
      ▼
  Saved Trip

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
  FLOW 2 — COMMUNITY SIGNALS (Phase 1+, ongoing)
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

  Traveler Posts / Reviews
      │
      ▼
  Community & Trust Platform
      │─── Trust weighting (author verification, similarity score)
      │─── POI signal update (ratings, warnings, crowd levels)
      │
      ▼
  AI Travel Brain (enriches future itinerary generation)

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
  FLOW 3 — TRAVELER MATCHING (Phase 2+)
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

  Traveler Identity Engine
      │─── identity_vector (768-1024d embedding)
      ▼
  TRAVELER_MATCHER ──► cosine similarity search (vector DB)
      │
      ▼
  Match candidates ──► Trust filter (karma, verification)
      │
      ▼
  Match cards surfaced to user

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
  FLOW 4 — FEEDBACK LOOP (Phase 1+, post-trip)
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

  Completed Trip + User Ratings
      │
      ▼
  RECOMMENDATION_ENGINE ──► update identity_vector (80/20 rule)
      │
      ▼
  Traveler Identity Engine ──► improved future recommendations

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
  FLOW 5 — LIVE TRIP (Phase 3+)
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

  Active Trip + Real-Time Signals (weather, delays, crowd)
      │
      ▼
  Trip Execution Layer ──► detect trigger
      │
      ▼
  ITINERARY_PLANNER Mode 3 ──► re-plan affected days
      │
      ▼
  New itinerary version + user notification
```

---

## Data Ownership

Each data model is owned by one system. Other systems read but do not write outside their boundary.

| Model | Owner | Readers |
|-------|-------|---------|
| `USER.md` | Traveler Identity Engine | AI Travel Brain, Community Platform, Matching |
| `ITINERARY.md` | AI Travel Brain | Trip Execution Layer, Community Platform |
| `CITY.md` | Community & Trust Platform | AI Travel Brain, City Expert agent |
| `EXPERIENCE.md` | Community & Trust Platform | AI Travel Brain, Recommendation Engine |
| `CONNECTION.md` | Traveler Identity Engine | Community Platform, Social Graph |

---

## Phase-by-Phase Architecture Growth

### Phase 1 — Active systems
- AI Travel Brain (itinerary generation + feedback loop)
- Community & Trust Platform (basic: static POI data + manual reviews)
- Traveler Identity Engine (schema only: identity_vector stored as null until Phase 2)

### Phase 2 — Added systems
- Traveler Identity Engine (fully active: embeddings generated, ANN search live)
- Community & Trust Platform (fully active: trust weighting, similarity feed)
- TRAVELER_MATCHER and RECOMMENDATION_ENGINE (collaborative filtering)

### Phase 3 — Added systems
- Trip Execution Layer (live copilot, offline maps, real-time signals)
- CITY_EXPERT Mode 3 (automated real-time alert scanning)

### Phase 4 — Added systems
- Booking integration layer
- Creator and marketplace platform
- Group coordination engine

---

## Key Architectural Decisions

See `docs/DECISIONS.md` for full rationale. Summary:

1. **LLM-powered generation** — Itineraries are generated by an LLM guided by structured persona + city data, not a rule engine. Enables natural language feedback and rich rationale.
2. **Versioned itinerary objects** — Every change creates a new version. Enables rollback, in-trip adaptation history, and A/B analysis.
3. **Embedding-based identity** — Traveler identity is stored as a vector, enabling fast similarity matching at scale. Schema designed in Phase 1; infrastructure activates in Phase 2.
4. **Persona-first filtering** — Every activity recommendation starts with persona match before community rating. Trust the persona signal first.
5. **Community trust weighting** — Reviews from similar travelers outrank aggregate scores. Similarity = trust.

---

## Integration Points

| Service | Purpose | Phase |
|---------|---------|-------|
| LLM API (Claude / OpenAI) | Itinerary generation, rationale, feedback loop | Phase 1 |
| PostgreSQL | Users, itineraries, POIs, community posts | Phase 1 |
| Redis | Session cache, hot recommendations | Phase 1 |
| Vector DB (pgvector / Pinecone) | Identity embeddings, ANN similarity search | Phase 2 |
| Weather API | Real-time weather for trip adaptation | Phase 3 |
| Transit API | Flight/train data for disruption detection | Phase 3 |
| Mapping provider | Offline maps, route optimization | Phase 3 |
| Booking APIs | Reservation integration | Phase 4 |

---

## Latency Targets

| Operation | Target | System |
|-----------|--------|--------|
| Itinerary generation (initial) | < 10 seconds | AI Travel Brain |
| Itinerary re-plan (feedback) | < 5 seconds | AI Travel Brain |
| Recommendation ranking | < 2 seconds | Traveler Identity Engine |
| Community feed refresh | < 5 seconds | Community Platform |
| Traveler match search | < 3 seconds | Traveler Identity Engine |

---

## References

- Full system specs: `system/OVERVIEW.md`
- Agent behavior: `system/agents/`
- Data models: `system/data-models/`
- User workflows: `system/workflows/`
- Tech stack details: `implementation/TECH_STACK.md`
