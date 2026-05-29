# Data Flow

## Purpose
Describes how data moves through Atlas systems, how it transforms at each stage, and what flows are real-time versus batch.

---

## System-to-System Data Flows

- `User Onboarding`: user input flows into Traveler Identity, building a profile used by the Itinerary Engine, Traveler Matcher, and recommendation components
- `Trip Planning`: trip parameters flow into the Itinerary Engine, which uses City Knowledge and user preferences to produce a structured itinerary
- `Traveler Matching`: traveler profiles and trip context feed into the Social Graph to generate connection suggestions
- `City Knowledge Updates`: new insights from Experience Layer feedback and external data refresh city intelligence
- `Feedback Loop`: post-trip experience and engagement signals flow back into personalization models and city recommendation weights

---

## API Contracts

- Each module exposes a clear interface for input, output, and error handling
- Standardize JSON payloads across modules for consistency
- Use predictable error codes and metadata for clients to handle failures gracefully
- Support authentication and authorization at the API edge
- Document versioning strategy so clients can evolve without breaking integrations

---

## Data Transformations

- `rawInput -> normalizedProfile`: map user answers into persona labels, budget tiers, and preference vectors
- `itineraryGeneration`: combine user profile, trip parameters, and city context into structured plans with timing and cost
- `matchScoring`: transform profile similarity, temporal overlap, and interest alignment into ranked recommendations
- `feedbackAggregation`: convert ratings, reviews, engagement, and behavior into weighted signals for personalization
- `insightSynthesis`: aggregate experience content to update city and POI recommendations

---

## Real-Time vs Batch

- `real-time`: itinerary generation requests, match prediction, chat coordination, and immediate feedback capture
- `near-real-time`: city insight refreshes from recent experiences, recommendation adjustments, and dynamic availability updates
- `batch`: periodic model retraining, large dataset enrichment, bulk city data refresh, and analytics aggregation
- `updateFrequency`: define sensible cadences for each flow, e.g. live planning updates versus daily or weekly learning cycles

---

## Example Data Flows

### Trip Creation to Itinerary Delivery
1. User submits trip details
2. System normalizes the request and enriches it with user profile and city context
3. Itinerary Engine returns a plan and rationale
4. User iterates, and each change flows back into a revised itinerary
5. Final plan persists in user history and triggers feedback reminders

### Traveler Matching Pipeline
1. Traveler profiles and trip contexts are indexed
2. Social Graph scores compatibility for candidate matches
3. Matches are surfaced through the front-end with rationale
4. User decisions and connection outcomes update future scoring

### Feedback Integration Flow
1. User submits ratings, reviews, or behavior events
2. Feedback signals are normalized and scored
3. Personalization weights are updated for the user profile
4. City knowledge and recommendation logic adapt to reflect new insights

