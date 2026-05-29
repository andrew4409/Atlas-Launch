# Traveler Discovery Flow

## Purpose
Describes how users discover and connect with compatible travelers while preserving choice, safety, and relevance.

---

## Flow Steps

1. `Candidate Identification`: the system analyzes trip overlap, destination similarity, and traveler compatibility
2. `Match Presentation`: users receive curated match cards with compatibility rationale
3. `Review`: users decide whether to express interest, skip, or save the match
4. `Request`: a traveler sends a connection request or invites another to an activity
5. `Response`: the other traveler accepts, declines, or requests more details
6. `Connection Activation`: a connection is created and shared activity suggestions are posted
7. `Coordination`: the matched travelers exchange plans, chat, or join a joint event
8. `Completion`: the connection is archived after the trip or maintained for future travel

---

## Discovery Mechanisms

- `Match cards`: display traveler compatibility, shared interests, and suggested meetup options
- `Event-based prompts`: notify users of nearby activities with multiple interested travelers
- `Filter controls`: allow travelers to narrow matches by budget, pace, group type, and privacy preferences
- `Timing`: surface matches early enough to plan but late enough to ensure overlap accuracy
- `Safety badges`: indicate verified users, shared preferences, and low-risk matches

---

## Connection Types

- `Direct request`: one-to-one traveler match for conversation or joint planning
- `Group invitation`: invite multiple travelers to a shared activity or itinerary slot
- `Activity-based cluster`: connect travelers attending the same event or tour
- `Location cluster`: group travelers in the same neighborhood or destination for informal meetups

---

## Rejection and Block Handling

- `soft decline`: user indicates not interested without blocking future suggestions
- `hard decline`: blocks the specific match and lowers similar recommendations
- `report`: escalate inappropriate or unsafe behavior for review
- `reputationImpact`: use declined matches and reports to refine matching quality and safety filters
- `retry logic`: allow rematching with different travelers if a previous connection was declined

---

## Example Scenarios

### Successful Match Story
- Two solo travelers heading to Lisbon with overlapping dates and shared food interests
- Atlas presents a match card that emphasizes shared goals and local meetup suggestions
- Both travelers accept and are guided to a shared food tour and evening cafe meetup

### Group Formation Example
- A small group of family planners in the same resort area receive an invitation to a kid-friendly beach day
- The system forms a temporary activity group and shares a coordinated itinerary slot

### Handling Mismatches
- A business traveler and a family planner are initially considered due to destination overlap
- Atlas suppresses the match after discovering incompatible pace and booking preferences
- The system learns from the rejection and adjusts future matching weights

---

## No Match Found: Fallback Behavior

When the system cannot identify a compatible traveler for a given trip, the following fallback sequence applies:

### Trigger Conditions
- No candidates share the destination and date window within ±3 days
- All candidates have incompatible preferences (budget, pace, group type) above mismatch threshold
- The user has blocked or declined all available candidates
- The user's privacy settings (`allow_similarity_matching: false`) prevent matching

### Fallback Steps

1. **Widen the search window**: Expand the date overlap tolerance from the default ±2 days to ±5 days and retry once.
2. **Relax preference criteria**: Lower the similarity score threshold from 0.75 to 0.55, accepting partial matches. Present these as "loose matches" with explicit compatibility caveats.
3. **Suggest community connection**: If no traveler match qualifies, surface relevant community posts, local meetup events, or group tours in the same destination as an alternative social path.
4. **Offer a solo-optimized itinerary note**: If social connection is unavailable, add a solo traveler context card to the itinerary with safety guidance, self-guided activities, and solo-friendly venue recommendations.
5. **Queue for future matching**: Store the user's trip context and re-check for new registrations daily. Notify the user if a compatible match is found before the trip starts.

### No-Match Response to User
```
"We couldn't find a compatible travel match for your dates in [destination].
We've added solo-friendly recommendations to your itinerary, and we'll keep 
looking — we'll let you know if a good match registers before your trip."
```

### System Learning
- Record no-match events with their trigger conditions in the matching telemetry log
- Use frequency of no-match triggers to identify under-served destinations or user segments for future traveler acquisition
