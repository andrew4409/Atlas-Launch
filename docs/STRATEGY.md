# Atlas — Strategy & Phase Plan

Atlas becomes powerful when it stops being "just another itinerary app" and instead becomes a travel intelligence + social trust ecosystem.

## Key Insight
People don’t just want travel information — they want confidence that they’re making the right decisions.

Atlas unifies inspiration, planning, reviews, bookings, and live context into a single system that delivers personalized, adaptive recommendations backed by people you trust.

## Core Architecture (4 Connected Systems)
1. AI Travel Brain — Personalized itinerary generation and adaptive planning
2. Traveler Identity Engine — Persistent travel personality profiles and embeddings
3. Community & Trust Platform — Contextual, trustworthy reviews and live traveler feeds
4. Trip Execution Layer — Live trip operations, offline support, and an AI copilot

## Strategic Principles
- Start focused: ship the smallest useful nucleus (Phase 1) and iterate.
- Personalization + Community + Live Context is the moat.
- Design data models and APIs for dynamic adaptation (real-time signals, versioned itineraries).
- Prioritize safety, trust signals, and transparent reasoning in every recommendation.

## Recommended Phases
- Phase 1 (MVP): AI itinerary builder + community-sourced reviews and contextual tagging (personas, family-friendly, safety flags)
- Phase 2: Traveler Identity Engine (travel personality profiles & embeddings) + richer recommendation engine
- Phase 3: Trip Execution Layer (live updates, offline maps, AI copilot) + real-time feed
- Phase 4: Full ecosystem (marketplace, bookings integration, group coordination, monetization)

## MVP Scope (Immediate Work)
- Itinerary generator that respects persona attributes (budget, pace, group size)
- Content ingestion for local reviews and trust tags (crowd level, scam alerts, family-friendly)
- Basic feedback loop so recommendations improve after trips
- Simulation harness to validate persona-driven outputs

## Long-term Differentiators
- Travel identity graphs and similarity trust scoring
- Adaptive itineraries that change with real-world signals (weather, delays, crowding)
- Real-time traveler feed and local micro-updates
- Integration of community-authored micro-guides and creator tools

## Next Tactical Steps
1. Formalize data models for `User`, `Itinerary`, and `TravelIdentity`.
2. Implement an adaptive itinerary spec (versioned itinerary objects + live delta updates).
3. Build ingestion and moderation pipeline for community posts and trust signals.
4. Prototype an in-trip "Travel Copilot" agent that uses live context + community signals.

---

Place strategy notes here and link to `docs/ARCHITECTURE.md`, `/system`, and `/implementation` for technical execution.