# Traveler Social Graph

## Purpose
Identifies and connects travelers who share destinations, travel timing, or interests, enabling social discovery and collaborative planning.

---

## Key Responsibilities
- Match travelers based on compatibility signals
- Maintain a dynamic connection graph
- Support group and activity-based formation
- Score connection quality with explainable rationale
- Enable social interaction and coordination

---

## Matching Criteria

- `destinationOverlap`: same city or nearby destinations during overlapping dates
- `timeWindow`: sufficient overlap in trip dates and availability
- `travelStyle`: compatibility of persona, pace, and risk tolerance
- `budgetAlignment`: comparable budget bands and spending expectations
- `interestSimilarity`: shared interests such as food, culture, adventure, family, nightlife
- `behavioralPatterns`: past activity engagement, response behavior, and social openness

---

## Connection Types

- `peerMatch`: one-to-one traveler match
- `groupActivity`: group formed around an event, tour, or shared activity
- `locationCluster`: temporary group based on the same neighborhood or landmark
- `interestCluster`: broader community segment for discovery and invitations

---

## Scoring System

- `compatibilityScore`: weighted combination of destination, date, style, budget, and interest match
- `weightProfile`: adjustable weights depending on match type (e.g., family vs social meetup)
- `confidenceLevel`: high/medium/low recommendation indicator
- `explainability`: text rationale for the match
- `thresholds`: minimum score requirements for surfacing matches and reducing noise

---

## Graph Operations

- `addTraveler`: insert traveler into the social graph with profile and trip data
- `createConnection`: generate and store a new connection recommendation
- `updateConnection`: refresh match scores based on new data or feedback
- `dissolveConnection`: retire or archive connections after trip completion or rejection
- `manageGroup`: handle group creation, membership changes, and lifecycle events
- `privacyControls`: respect traveler preferences for visibility and contact

