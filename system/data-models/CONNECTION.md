# Connection Data Model

## Purpose
Defines how traveler connections and relationships are structured, scored, and maintained within the Atlas social graph.

---

## Connection Types

- `direct`: peer-to-peer traveler match
- `group`: shared activity or itinerary group
- `activity-based`: connection formed through a shared experience or event
- `location-based temporary`: ad hoc group formed by destination and overlapping schedule
- `community`: broader interest cluster for recommendations and event invitations

---

## Connection Fields

- `connectionId`: unique identifier
- `participantIds`: list of traveler IDs involved
- `type`: connection type
- `matchScore`: computed compatibility score
- `matchRationale`: reasons why the connection was suggested
- `status`: `pending`, `active`, `declined`, `archived`
- `createdAt`, `updatedAt`, `expiresAt`
- `sharedActivityIds`: linked activity or event IDs
- `trustScore`: trust/reputation measure based on prior interactions
- `privacyLevel`: shared vs private connection data
- `interactionHistory`: summary of chat, shared plans, and decisions

---

## Matching Score

- `components`: overlap in dates, destination similarity, interest alignment, travel style, budget compatibility, safety preferences
- `factorWeights`: importance of each component depending on connection type
- `confidence`: high/medium/low indicator for recommendation strength
- `thresholds`: numeric cutoffs for surfacing matches vs withholding low-quality suggestions
- `explainability`: human-readable rationale for why the match was made

---

## Interaction Tracking

- `messages`: reference to chat/message threads
- `sharedItineraries`: linked itinerary objects or shared plans
- `jointActivities`: activities or events added by both participants
- `feedback`: ratings or comments about the connection
- `meetingOutcome`: whether the connection resulted in an in-person meetup or shared activity
- `engagementMetrics`: number of messages, accepted invites, joint plan changes

---

## Group Dynamics

- `membershipRules`: who can join and how membership changes
- `roles`: organizer, participant, observer, moderator
- `permissions`: who can modify plans, invite others, or share data
- `lifecycle`: creation, active period, reconfiguration, dissolution, archiving
- `history`: past group decisions, route changes, and final outcome

