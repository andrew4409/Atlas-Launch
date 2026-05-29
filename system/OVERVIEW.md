# System Overview

## Strategic Context

Atlas is a personalized travel intelligence platform designed to unify fragmented travel experiences into a single, adaptive ecosystem.

**Core insight**: People don't just want travel information—they want confidence that they're making the right decisions.

**Competitive moat**: AI + Community + Personalization + Live Context (difficult to replicate as a combination).

---

## Four Connected Systems Architecture

Atlas is built on four interconnected systems that work together to deliver personalized, trustworthy travel planning:

### 1. AI Travel Brain (AI Itinerary Engine)

**Purpose**: Generate and dynamically adapt personalized travel itineraries.

**Capabilities**:
- Persona-aware planning (respects budget, pace, group size, interests, risk tolerance)
- Dynamic adaptation (responds to weather, delays, crowds, user mood)
- Constraint satisfaction (flights, operating hours, travel times, accessibility)
- Explanation-driven (tells users *why* each activity is recommended)

**Key Agent**: `ITINERARY_PLANNER.md` (design-time planner + in-trip copilot)

**Inputs**:
- User preferences and trip parameters
- Traveler Identity profile
- City knowledge and local signals
- Real-time disruptions and community signals

**Outputs**:
- Versioned itinerary objects with flexible slots
- Activity rationales and alternatives
- Adaptive re-plans in response to live signals

---

### 2. Traveler Identity Engine

**Purpose**: Build persistent travel personality profiles and embeddings.

**Capabilities**:
- Capture pacing, budget, activity preferences, risk tolerance, social behavior
- Produce vector embeddings for similarity-based matching
- Support persona types (Luxury Explorer, Adventure Backpacker, Family Planner, Food Traveler, Digital Nomad, etc.)
- Update continuously from interactions and feedback

**Key Agents**: `RECOMMENDATION_ENGINE.md` (uses identity embeddings), `TRAVELER_MATCHER.md` (similarity scoring)

**Outputs**:
- Travel identity profile (explicit fields + privacy controls)
- Embedding vectors for recommendations and matching
- Trust score segments for peer-reviewed content

**Impact**: Makes recommendations feel personalized and creates the foundation for Traveler Similarity Trust.

---

### 3. Community & Trust Platform

**Purpose**: Aggregate trustworthy, contextual traveler experiences and signals.

**Capabilities**:
- Ingest posts, reviews, warnings, photos, tips from travelers
- Surface trust-relevant metadata (author similarity, recency, verification status)
- Multi-dimensional reviews (best for families / nightlife / introverts / digital nomads / etc.)
- Real-time local feeds (crowd levels, scam alerts, events, safety flags)

**Key Outputs**:
- Community-sourced POI data (crowd density, safety signals, verification)
- Experience posts with traveler similarity trust weights
- Local real-time feed for geoproximate travelers

**Impact**: Solves the "untrustworthy review" problem by prioritizing recommendations from similar travelers.

---

### 4. Trip Execution Layer

**Purpose**: Support travelers during active trips with live context and assistance.

**Capabilities**:
- Present offline itinerary snapshots and maps
- Track reservations and progress
- Process real-time signals (weather, delays, crowding) and trigger adaptations
- Provide in-trip AI copilot for contextual assistance
- Issue alerts and notifications (safety, delays, events)

**Key Features**:
- **Travel Copilot**: Answers "What should I do tonight?" "Is this area safe?" "My train was canceled—reorganize my trip."
- **Offline resilience**: Maps and itinerary available without network
- **Real-time adaptation**: Integrates weather, transit disruptions, community signals

**Impact**: Transforms Atlas from a planning tool into a live travel assistant.

---

## System Interactions

```
┌─────────────────────────────────────────────────────────────────┐
│                  ATLAS PLATFORM FLOWS                           │
└─────────────────────────────────────────────────────────────────┘

1. TRIP PLANNING (Pre-Trip)
   User Input → Traveler Identity Engine → AI Travel Brain → Itinerary
                       ↓
              City Knowledge System
              
2. COMMUNITY SIGNALS (Ongoing)
   Community Posts → Community & Trust Platform → Traveler Feed
                           ↓
                  Trust Weights (similarity-based)
                  
3. TRIP EXECUTION (Live)
   Active Trip → Trip Execution Layer → AI Copilot
                       ↓
           Real-Time Signals (weather, delays, events)
                       ↓
           AI Travel Brain (re-plan if needed)
                       ↓
           Notify & Suggest Changes
           
4. FEEDBACK LOOP (Post-Trip)
   User Experiences → Experience Layer → Traveler Identity Engine
                           ↓
                  Improve future recommendations
```

---

## MVP Scope (Phase 1)

For the first release, Atlas focuses on validating core value:

**Must-Have Features**:
1. AI itinerary builder (basic persona awareness)
2. User onboarding questionnaire (build travel identity)
3. City knowledge seeding (20-30 POIs per city, basic metadata)
4. Community reviews and posts (with simple trust tagging)
5. Trip saving and basic feedback collection

**Out of Scope for MVP**:
- Traveler matching (Phase 2 — requires vector DB + user base)
- Collaborative filtering / learning loop (Phase 2 — requires trip history corpus)
- Real-time travel copilot (Phase 3)
- Automated real-time city alerts (Phase 3)
- Group trip coordination (Phase 4)
- Booking integrations (Phase 4)
- Creator marketplace (Phase 4)

**MVP Hypothesis**: "Users will value personalized, community-backed itineraries enough to return for future trips."

---

## Phase 1 Build Checklist

This is the ordered build sequence for Phase 1. Claude Code should work through these in order. Each item links to the relevant spec.

### Foundation
- [ ] Database schema: `USER`, `ITINERARY`, `CITY`, `EXPERIENCE` tables (see `system/data-models/`)
- [ ] User authentication (email + password, JWT sessions)
- [ ] User registration + profile creation

### Onboarding
- [ ] Onboarding questionnaire (7 questions → `travel_identity` fields, see `TRIP_PLANNING_FLOW.md` Step 2)
- [ ] Persona detection from questionnaire responses → set `detected_persona_type` + `persona_confidence`
- [ ] Store traveler identity in `USER.travel_identity` (set `identity_vector` = null for Phase 1)

### City Data
- [ ] Seed 3-5 launch cities with POI data (20-30 POIs each, required fields: name, category, location, cost_estimate, hours, best_for_tags)
- [ ] Manually curate community ratings and basic safety/crowd notes per POI

### Trip Planning
- [ ] Trip parameters input form (destination, dates, party, budget, goals — see `TRIP_PLANNING_FLOW.md` Step 3)
- [ ] `ITINERARY_PLANNER` Mode 1: Initial itinerary generation via LLM (see `system/agents/ITINERARY_PLANNER.md`)
- [ ] Prompt engineering: persona data + POI candidates + constraints → structured itinerary object
- [ ] Itinerary display: day-by-day view with activity cards and rationale
- [ ] `ITINERARY_PLANNER` Mode 2: User feedback loop (re-plan on feedback, create new version)
- [ ] Version display: show what changed between versions

### Trip Saving
- [ ] Save finalized itinerary to user profile
- [ ] Shareable link generation (unique token)
- [ ] Trip history page (list of saved trips)

### Community (Phase 1 — simplified)
- [ ] Community post creation (text + optional photo, tagged to city/POI)
- [ ] Community post display on city pages and itinerary activity cards
- [ ] Basic community rating display (aggregate stars, review count)
- [ ] Post-trip feedback form (overall rating, activity ratings, notes)

### Feedback Loop
- [ ] Store post-trip feedback in `ITINERARY.feedback`
- [ ] Update `USER.behavior` fields after trip completion (trips_completed, avg_satisfaction_rating)
- [ ] Surface updated preferences in next itinerary generation (use updated `travel_identity` fields)

### Validation
- [ ] Run `simulation/TEST_SCENARIOS.md` Scenario 1 (Barcelona solo) and Scenario 5 (Florida family) end-to-end
- [ ] Confirm: itinerary generated in < 10 seconds
- [ ] Confirm: persona alignment visible in rationale cards
- [ ] Confirm: user feedback produces updated itinerary version

---

## Data Models

See `/system/data-models/` for schemas:

| Model | Purpose |
|-------|---------|
| `USER.md` | Traveler profile, preferences, travel identity, embeddings |
| `ITINERARY.md` | Versioned trip plans, flexible activities, adaptation log |
| `CITY.md` | POIs, neighborhoods, seasonal data, local context |
| `CONNECTION.md` | Traveler relationships, match scores, interaction history |
| `EXPERIENCE.md` | Posts, reviews, media, trust metadata, crowd signals |

---

## Agent System

See `/system/agents/` for behavior definitions:

| Agent | Role | System |
|-------|------|--------|
| `ITINERARY_PLANNER.md` | Generate and adapt itineraries | AI Travel Brain |
| `TRAVELER_MATCHER.md` | Match compatible travelers (Phase 2+) | Traveler Identity Engine |
| `CITY_EXPERT.md` | Provide local intelligence | City Knowledge System |
| `RECOMMENDATION_ENGINE.md` | Personalize recommendations | Community & Trust Platform |

---

## Workflows

See `/system/workflows/` for user journeys:

| Workflow | Stage | Impact |
|----------|-------|--------|
| `TRIP_PLANNING_FLOW.md` | Plan creation → finalized itinerary | Core MVP flow |
| `TRAVELER_DISCOVERY_FLOW.md` | Discovery matching (Phase 2+) | Social foundation |
| `CHAT_EXPERIENCE.md` | Messaging and group coordination (Phase 2+) | Engagement |
| `FEEDBACK_LOOP.md` | Post-trip feedback → improvement | Learning system |

---

## Key Design Principles

1. **Persona-First**: Every recommendation is filtered through the traveler's personality and preferences.
2. **Trust Over Discovery**: Prioritize recommendations from similar travelers over viral/influencer content.
3. **Dynamic, Not Static**: Itineraries adapt to real-world conditions; versioned objects, not immutable PDFs.
4. **Offline-Capable**: Core trip data available without internet (maps, itinerary snapshot).
5. **Explainable**: Every recommendation should explain its rationale in user-friendly terms.
6. **Contextual**: Recommendations change based on time of day, location, weather, local events.

---

## Integration Points

- **Authentication**: User profiles and identity management
- **Mapping**: Route optimization, offline maps, geolocation
- **Weather APIs**: Real-time weather for trip adaptation
- **Transit APIs**: Flight, train, bus data for routing and disruptions
- **Booking Services**: Future integration for reservations (Phase 5+)
- **Analytics**: Track user behavior for continuous improvement

---

## Scalability Considerations

**Data Scale**:
- Thousands of cities, millions of POIs
- Millions of user profiles and embeddings
- Real-time community feed ingestion

**Computational Requirements**:
- Vector similarity search (traveler matching)
- Large language model calls (itinerary generation)
- Real-time signal aggregation and ranking

**Latency Targets**:
- Itinerary generation: < 10 seconds
- Recommendation ranking: < 2 seconds
- Community feed refresh: < 5 seconds

---

## Success Metrics (Phase 1)

- **Engagement**: % of users who create and save a trip
- **Trust**: % of users who follow community recommendations in their itinerary
- **Retention**: % of users who plan a second trip within 3 months
- **Accuracy**: User satisfaction rating (4.5+/5) for generated itineraries
- **Adoption**: User acquisition and onboarding completion rate

---

## Next Steps

1. Work through the Phase 1 Build Checklist above in order
2. Use `simulation/TEST_SCENARIOS.md` scenarios as acceptance tests throughout
3. After Phase 1 is shipped and validated, return here to plan Phase 2 infrastructure (vector DB, embedding pipeline)
4. Architectural decisions and rationale are in `docs/DECISIONS.md` — read before major implementation choices
