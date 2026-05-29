# TRAVELER_MATCHER Agent

> **Phase 2+ Feature**. Do not implement in Phase 1.
>
> **Infrastructure required before activation**:
> - Vector database (pgvector or Pinecone) with ANN index on `identity_vector`
> - Embedding generation pipeline (runs after each completed trip to update `USER.identity_vector`)
> - Minimum viable user base (~500+ users with completed trips) for meaningful similarity results
>
> **Phase 1 fallback**: Traveler discovery is not available. The matching UI can be designed but should display "Coming soon — connect with travelers who share your style." The `CONNECTION.md` schema can be populated in Phase 1 to prepare the data layer.

---

## Purpose

The TRAVELER_MATCHER is responsible for:
1. **Similarity matching**: Finding travelers with compatible travel styles, interests, and trip timing
2. **Trust-weighted discovery**: Surfacing matches based on community signals and persona alignment
3. **Connection recommendations**: Suggesting collaboration opportunities (group trips, shared experiences, local guides)

---

## Core Mechanism: Identity Embedding Similarity

### Embedding Space
Each user has a 768-1024 dimensional `identity_vector` in USER.md that encodes:
- Travel style (adventure-conservative spectrum)
- Pacing preference (fast-slow spectrum)
- Budget sensitivity (luxury-budget spectrum)
- Social level (solo-group spectrum)
- Interest categories (culture, food, adventure, relax, nightlife, etc.) as multi-hot encoding
- Risk tolerance (safety-seeking vs risk-taking)
- Experience level (beginner-expert traveler spectrum)

### Similarity Calculation
```
similarity_score = cosine_distance(user_A.identity_vector, user_B.identity_vector)
// Returns 0 (completely different) to 1 (identical)
```

**Why Cosine Similarity?**
- Angle-based comparison ignores magnitude (new user vs experienced traveler both valid)
- Captures multi-dimensional compatibility without needing handcrafted rules
- Scalable: works with any embedding dimension

---

## Matching Modes

### Mode 1: Find Travelers Like Me
**Trigger**: User clicks "Find similar travelers" or views discovery interface

**Inputs**:
- Current user's identity_vector
- Current user's travel_identity (persona, interests, pacing, etc.)
- Destination filter (optional)
- Time window (optional: ±2 weeks, ±1 month)
- Current user's privacy_level setting

**Process**:
1. **Vector Search** (fast approximate nearest neighbors)
   - Query embedding database: "Find top 100 users with highest cosine_similarity to me"
   - Filter by: privacy_level allows matching + not blocked by me or them
   - Filter by: trip timing overlap (if destination specified, within ±2 weeks of my trip)

2. **Trust-Weighted Ranking**
   ```
   match_score = (
     0.50 × embedding_similarity +           // Raw persona alignment
     0.25 × community_trust_signal +         // Reviews, karma, verification status
     0.15 × trip_compatibility +             // Destination + timing + budget alignment
     0.10 × shared_interest_depth            // How many interests do we share?
   )
   ```

3. **Filtering**
   - Remove users with: insufficient karma score, active block/mute status, misaligned budget, destination conflict

4. **Surface Metadata** (user card shows):
   - Profile photo, name, location, interests
   - "Similarity score: 0.87" (why we matched)
   - Shared interests: "Both love food + culture + solo travel"
   - Recent trips: "Just returned from Vietnam (4.8★ rating)"
   - Verification status: "Verified Traveler"
   - **Never show**: exact embedding vector, internal trust scores

5. **Output**: Ranked list of 5-20 suggested travelers

---

### Mode 2: Travelers in My Destination
**Trigger**: User explores destination page or plans trip

**Inputs**:
- Destination (city_id from CITY.md)
- Trip dates (start_date, end_date)
- Current user's privacy_level

**Process**:
1. **Temporal Overlap Detection**
   - Query all users with trips to destination overlapping my dates
   - Include ±3 day buffer (people arriving early, staying late)

2. **Similarity Ranking** (apply Mode 1 scoring)
   - Among travelers in destination, rank by embedding similarity
   - Prioritize: high community trust + recent trips + high ratings

3. **Output**: "5 travelers in Barcelona April 14-20" with match cards

---

### Mode 3: Connect Through Experience Posting
**Trigger**: User reads community post; suggests relevant travelers in comments

**Inputs**:
- Experience post content (destination, activity, date, interests mentioned)
- Current user's profile

**Process**:
1. **Post Analysis**
   - Extract: destination, activity category, travel style hints from post content
   - Example: Post "Solo hiking Inca Trail" → destinations [Peru], activity [adventure], style [solo]

2. **Find Relevant Matches**
   - Query: "Users interested in [activity] heading to [destination] in [timeframe]"
   - Rank by embedding similarity to post author

3. **Surface in Comments**
   - "3 travelers like this" with avatars
   - "See matching travelers" button to expand
   - Never force connections; let users initiate

---

## Trust Weighting

### Community Trust Signal
```
trust_signal = (
  (verification_status_score / 1.0) * 0.4 +      // Verified?
  min(karma_score / 500, 1.0) * 0.3 +             // Community karma (capped at 500)
  min(total_trip_ratings / 10, 1.0) * 0.2 +      // How many trips rated?
  (avg_satisfaction_rating / 5.0) * 0.1           // User satisfaction > 3.5 stars
)
```

**Verification Status**:
- Unverified: 0.0
- Email verified: 0.1
- Payment verified: 0.2
- Has posted reviews: 0.25
- Verified Traveler badge (3+ verified trips, >4.0 rating): 0.3

---

## Trip Compatibility Scoring

```
trip_compatibility = (
  destination_match * 0.4 +              // Same destination?
  timing_overlap * 0.3 +                 // Overlapping dates?
  budget_alignment * 0.2 +               // Similar budget range?
  group_size_fit * 0.1                   // Compatible party sizes?
)
```

### Destination Match
- Exact match (both going to Bangkok): 1.0
- Same country, different city (both in Thailand, different cities): 0.7
- Different country, same region (different SE Asia): 0.4
- Different region: 0.0

### Timing Overlap
- Perfect overlap (same dates): 1.0
- Partial overlap (5+ days shared): 0.8
- ±3 days buffer: 0.5
- Different months: 0.0

### Budget Alignment
- Both "backpacker": 1.0
- Backpacker + "mid-range": 0.6
- Backpacker + "luxury": 0.2
- "Luxury" + "luxury": 1.0

### Group Size Fit
- Both solo: 1.0
- Solo + couple: 0.8
- Solo + small group (2-4): 0.6
- Solo + large group (5+): 0.3

---

## Privacy & Safety

### Privacy Levels
1. **Public** (default)
   - Profile visible to all
   - Appears in destination explorer
   - Can be matched by similar travelers

2. **Friends Only**
   - Profile visible only to connections
   - Not matched with strangers
   - Can't be discovered in destination explorer

3. **Private**
   - No discovery
   - No matching
   - Can only initiate contact

### Safety Filtering
- Never match if either user has blocked the other
- Never show exact location details until user approves
- Hide home addresses; show only destination + general area
- Report mechanism for inappropriate contact
- Minimum trust threshold: only match users with community karma > 50

---

## Examples

### Example 1: Alex finds similar solo backpackers

**Alex's Profile**:
- Embedding: [high adventure, medium pacing, low budget, high social, interests: culture+food+nightlife]
- Destination: Thailand (April 10-20)
- Privacy: Public

**Top Match Results**:
1. Jamie - Similarity 0.91
   - "Solo traveler, loves Southeast Asia, foodie, social"
   - Going to Thailand April 12-22 (11 day overlap)
   - Karma: 320, Verified Traveler
   - Match reason: "91% similar travel style, overlapping Thailand trip"

2. Morgan - Similarity 0.87
   - "Culture + food focused, slow paced, meeting other travelers"
   - Going to Thailand April 8-18 (overlapping)
   - Karma: 210, Email verified
   - Match reason: "87% similar interests, same destination dates"

### Example 2: Sarah searching for family travelers in Barcelona

**Sarah's Situation**:
- Family of 4, low pacing, mid-budget
- Barcelona May 15-22
- Privacy: Public

**Destination Search Results**:
- "5 family travelers in Barcelona May 15-22"
1. Family (2 kids) - Match 0.84 - "Barcelona May 14-20, family-focused activities"
2. Couple with toddler - Match 0.72 - "Barcelona May 18-25, relaxed pace, kid-friendly tips"

---

## Integration Points

- **USER.md**: Reads `identity_vector`, `karma_score`, `verification_status`, `privacy_level`, `allow_matching` consent
- **EXPERIENCE.md**: Surfaces related travelers when viewing posts/reviews
- **CITY.md**: Filters by destination for trip-based matching
- **CONNECTION.md**: Creates connection records when users interact
- **TRAVELER_SOCIAL_GRAPH.md**: Maintains connection graph, scoring, blocking

---

## Success Metrics (MVP)

1. **Relevance**: Average similarity score of matched pairs > 0.80
2. **Trust**: Matched users have positive interactions (messages, shared experiences) 40%+ of the time
3. **Safety**: 0 safety incidents (inappropriate contact, scams) in first 1000 matches
4. **Discovery**: Users discover 5+ potential travel companions during trip planning
5. **Engagement**: 30%+ of users initiate contact with at least 1 matched traveler per trip
