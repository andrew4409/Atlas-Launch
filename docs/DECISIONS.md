# Atlas AI — Architectural Decision Log

## Format

Each entry follows this structure:
- **Decision**: What was decided
- **Rationale**: Why this choice
- **Alternatives Considered**: What else was evaluated
- **Implications**: What this enables or constrains
- **Phase**: When this decision becomes active

---

## Decision 1 — LLM-Powered Itinerary Generation

**Decision**: Use a large language model (LLM) to generate itineraries, guided by structured persona + city data inputs. Not a rule engine or template system.

**Rationale**: Travel itineraries require nuanced judgment — balancing pacing, persona, logistics, weather, and cultural context simultaneously. LLMs handle this reasoning naturally and can produce rationale explanations ("why we chose this") in human language, which is a core product differentiator. Rule engines would require thousands of explicit rules and would produce rigid, obvious-feeling results.

**Alternatives Considered**:
- Rule-based activity selection engine — deterministic but brittle; can't handle nuanced trade-offs or explain reasoning in natural language
- Template-based itineraries (fixed patterns per persona) — fast but not personalized; no real intelligence
- Hybrid (rules for structure + LLM for rationale only) — fragile integration; LLM reasoning and rule selection would conflict

**Implications**:
- Prompts must include structured persona data, POI candidates, budget, and constraints — not free-form input
- Latency target is < 10 seconds (achievable with current LLM APIs)
- LLM provider choice affects cost, quality, and data privacy — evaluate Claude (Anthropic) and OpenAI
- Prompt engineering and testing is required before production — see `simulation/TEST_SCENARIOS.md`

**Phase**: Phase 1

---

## Decision 2 — Versioned Itinerary Objects

**Decision**: Every itinerary change (user feedback, AI re-plan, in-trip adaptation) creates a new version rather than mutating the existing object. Each version stores a `parent_version_id` and `version_reason`.

**Rationale**: Static itineraries (like PDFs) break the moment users want to iterate. Versioned objects enable rollback ("go back to version 2"), in-trip adaptation logging, and post-hoc analysis of how users modify AI-generated plans. This is the foundation for Phase 3 real-time adaptation.

**Alternatives Considered**:
- Mutable itinerary with change log fields — simpler schema, but loses ability to roll back or compare versions cleanly
- Immutable itinerary + separate edit overlay — complex, confusing mental model for users
- No versioning for MVP, add later — very difficult to retrofit; versioning must be in the schema from day one

**Implications**:
- Every write to an itinerary is a create (new version), not an update in place
- `all_versions` array in `ITINERARY.md` enables full history
- Storage cost is higher — but itinerary objects are small; this is acceptable
- Version display UI should show delta between versions ("what changed and why")

**Phase**: Phase 1 (schema), Phase 3 (auto-adaptation versions)

---

## Decision 3 — Embedding-Based Traveler Identity

**Decision**: Represent each traveler's identity as a vector embedding (768-1024 dimensions) in addition to explicit preference fields. Use cosine similarity to power matching and recommendation.

**Rationale**: Explicit fields (budget, interests, pacing) capture stated preferences but miss the full picture. Embeddings encode latent patterns from behavior — what users actually do, not just what they say. Cosine similarity at scale enables fast ANN (approximate nearest neighbor) search across millions of users, which is required for the traveler matching system.

**Alternatives Considered**:
- Tag-based matching only (exact interest overlap) — simple but misses nuance; "culture" means different things to a museum-goer vs a street-food explorer
- Collaborative filtering without embeddings — requires dense interaction matrix that doesn't exist at MVP stage; doesn't scale to new users (cold start problem)
- Graph-based identity (connections define identity) — powerful eventually but requires an established social graph first; useless at launch

**Implications**:
- `identity_vector` field is included in `USER.md` schema from Phase 1 — stored as null initially
- Embedding generation pipeline (post-trip update job) is a Phase 2 infrastructure requirement
- Vector database (pgvector extension or Pinecone) required for ANN search — Phase 2
- Cold-start handling for new users: use explicit preference fields to generate an initial embedding from the onboarding questionnaire (before any trip data exists)
- Embedding dimension must match the chosen model (768 for BERT-family, 1536 for OpenAI text-embedding-3-small, 1024 for Cohere) — fix this at Phase 2 start, do not change later

**Phase**: Phase 1 (schema only), Phase 2 (fully active)

---

## Decision 4 — Persona-First Activity Filtering

**Decision**: When generating itineraries, filter and score activities by persona match before applying community ratings. Persona fit is the primary signal; community rating is secondary.

**Rationale**: A 4.9★ nightclub is irrelevant to a family traveling with toddlers. Ranking by community rating alone produces generic "top 10" lists, which is what Atlas is trying to replace. Persona-first filtering ensures the candidate pool is relevant before quality scoring begins.

**Scoring formula** (see `ITINERARY_PLANNER.md`):
```
relevance_score = (
  0.35 × persona_match +
  0.25 × user_interest_alignment +
  0.20 × community_rating_normalized +
  0.15 × logistical_fit +
  0.05 × uniqueness_score
)
```

**Alternatives Considered**:
- Community rating first, persona filter second — produces well-rated but irrelevant results for niche personas
- Equal weighting across all signals — persona nuance gets diluted; less differentiated from generic apps
- Pure rule-based persona filtering — deterministic but requires manually maintaining rules per persona type

**Implications**:
- Persona detection accuracy is critical — poor persona classification leads to poor itineraries
- `persona_confidence` score in `USER.md` must be tracked and displayed to users so they can correct mismatches
- New cities with few community ratings still produce good itineraries (persona fit carries 60% of the score)

**Phase**: Phase 1

---

## Decision 5 — Traveler Similarity Trust Weighting

**Decision**: Reviews and community signals from travelers with similar identity embeddings are weighted higher than aggregate scores. A 4.5★ review from a traveler with 0.90 cosine similarity is worth more than a 4.8★ from an unknown traveler.

**Rationale**: The core untrustworthy-review problem is that generic reviews don't account for traveler type. A hotel rated 3★ overall might be 4.8★ for solo backpackers because families complained about the social atmosphere. Similarity trust solves this without requiring explicit demographic data — it uses revealed behavioral patterns.

**Alternatives Considered**:
- Demographic filtering (show reviews from same age group, country) — requires sensitive personal data; limited signal
- Verified reviewer badges only — improves trust but doesn't filter for relevance to *my* travel style
- Social graph trust (show reviews from my connections) — requires existing connections to be useful; useless at MVP

**Implications**:
- Requires identity embeddings to be active — this feature is Phase 2+
- For Phase 1 MVP, trust scoring falls back to: review recency + verification status + karma threshold
- Community karma formula (see `USER.md`) must be defined and calculated server-side

**Phase**: Phase 1 (fallback trust scoring), Phase 2 (full similarity weighting)

---

## Decision 6 — Four-Phase Product Roadmap

**Decision**: Atlas development is divided into four sequential phases. Each phase must be validated before the next begins. The canonical phase map is:

- **Phase 1**: AI Itinerary Core (build now)
- **Phase 2**: Community + Intelligence (after Phase 1 validated)
- **Phase 3**: Real-Time Travel Copilot (after Phase 2 validated)
- **Phase 4**: Full Ecosystem (long-term)

**Rationale**: Shipping the full vision (AI + social + real-time + marketplace) simultaneously is not feasible and would prevent learning what users actually value. Phase 1 validates the core hypothesis: that users will use AI-generated personalized itineraries and return for future trips. Each subsequent phase adds a proven layer on top.

**Alternatives Considered**:
- Ship AI + social simultaneously (Phase 1 + 2 combined) — doubles scope, delays validation, harder to attribute success/failure
- Build backend-first before any product — no user feedback loop; builds features users may not want
- Build social before AI — social travel apps exist (Facebook, Meetup); differentiation only comes from the AI layer

**Implications**:
- All data models are designed for the full vision from Phase 1 — no schema rewrites required in later phases
- Features marked "Phase 2+" in agent specs should NOT be implemented until Phase 1 is validated
- All agent specs contain both MVP and future behavior — Claude Code should read the MVP sections first

**Phase**: All phases

---

## Decision 7 — Monolith-First Backend Architecture

**Decision**: Build a single deployable backend service for Phase 1 MVP. Design module boundaries cleanly (auth, itinerary, community, identity) but do not split into microservices until Phase 2-3 traffic demands it.

**Rationale**: Microservices add operational complexity (service discovery, inter-service auth, distributed tracing) that is premature for a pre-launch product with no users. A well-structured monolith can be extracted into services when specific bottlenecks emerge (e.g., LLM call latency, embedding pipeline throughput). The four-system architecture already defines clean module boundaries for that future split.

**Alternatives Considered**:
- Microservices from day one — too much operational overhead; slows development at MVP stage
- Serverless functions per endpoint — fine for simple APIs but difficult to manage complex stateful operations (itinerary versioning, session context)
- Full monolith with no planned separation — easy now, very difficult to split later

**Implications**:
- Code should be organized into modules matching the four-system architecture even within the monolith
- Database tables should follow the same boundaries — no cross-module foreign keys in code (use service calls even within the monolith)
- Extraction to services happens at Phase 2-3 when traffic and team size justify it

**Phase**: Phase 1 (monolith), Phase 3+ (service extraction if needed)

---

*Add new decisions here as they are made during implementation.*
