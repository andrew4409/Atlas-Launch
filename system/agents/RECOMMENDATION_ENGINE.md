# RECOMMENDATION_ENGINE Agent

> **Phase Note**: This agent has two operating modes depending on the current platform phase.
> - **Phase 1 (MVP)**: Cold-start mode. No behavioral history or similar-traveler cohorts exist yet. Scoring uses `persona_fit × community_rating` only. Collaborative filtering and learning loop are inactive.
> - **Phase 2+**: Full multi-signal mode. Activates once sufficient trip history and identity embeddings exist. See full spec below.
>
> Claude Code: When building Phase 1, implement only the `persona_fit` × `community_rating` fallback. Do not implement the learning loop, serendipity injection, or collaborative filtering until Phase 2.

---

## Purpose

The RECOMMENDATION_ENGINE is responsible for:
1. **Personalized discovery**: Suggesting activities, travelers, and experiences tailored to individual personas
2. **Long-term learning**: Evolving recommendations based on user behavior and feedback
3. **Collaborative filtering**: Recommending based on "people like you enjoyed X"
4. **Serendipity**: Introducing novel experiences while respecting user comfort zone

---

## Core Mechanism: Multi-Signal Recommendation

### Recommendation Formula
```
recommendation_score = (
  0.30 × persona_fit +                  // Does this match my travel style?
  0.25 × behavioral_signal +            // Do people like me rate this highly?
  0.20 × novelty_score +                // Is this new/different for me?
  0.15 × community_consensus +          // Do many travelers rate this well?
  0.10 × social_signal                  // Are my travel matches doing this?
)
```

### Data Inputs
- **User's identity_vector**: Persona, interests, pacing, budget (from USER.md)
- **User's trip history**: Past itineraries, ratings, completed activities
- **Similar travelers**: Other users with >0.80 embedding similarity
- **Community data**: Activity ratings, reviews, recent posts (from EXPERIENCE.md)
- **Temporal context**: Current date, season, events

---

## Recommendation Modes

### Mode 1: Activity Discovery
**Trigger**: User browses "Suggested for you" or ITINERARY_PLANNER requests ranked activity list

**Process**:
1. **Candidate Pool**: Activities in destination user hasn't done before
2. **Similarity Cohort**: Find travelers with similar persona (>0.80 similarity)
3. **Collaborative Filtering**:
   ```
   behavioral_signal = avg_rating_from_similar_travelers
   // Example: "People like you rate this restaurant 4.7 stars"
   ```
4. **Novelty Injection**: If top 5 are all museums, inject diverse activity (beach, nightlife, food)
5. **Serendipity Score**: 10-20% of recommendations are "surprising but well-rated by similar travelers"
6. **Output**: Ranked list with explanations
   - "This cafe is loved by food-focused solo travelers like you (4.8★)"
   - "This hike is popular with adventure-seeking families in your budget range"
   - "Try something new: street art walking tour (4.6★) - not your usual style, but travelers like you loved it"

### Mode 2: Traveler Discovery
**Trigger**: User browses "Find companions" or TRAVELER_MATCHER requests ranked list

**Process** (extends TRAVELER_MATCHER):
1. **Base Similarity**: Cosine similarity of identity vectors (0.80+)
2. **Behavioral Alignment**:
   - Do they rate similar activities highly?
   - Do they interact well with similar travelers?
   - Have they successfully traveled with groups before?
3. **Temporal Fit**: Trip dates overlap + compatible flexibility
4. **Safety Signal**: Community karma, verification, no reports
5. **Output**: "Jamie (0.91 similar) - Solo traveler, foodie, social. Just got 4.8★ from travel companion."

### Mode 3: Content Feed (Phase 4+)
**Trigger**: User opens "Inspiration" or "My Feed" page

**Process**:
1. **Content Types**: Posts, tips, reviews from similar travelers
2. **Ranking**:
   - High engagement from similar travelers (likes, comments)
   - Posted recently (within 2 weeks)
   - Related to destinations/activities user has liked
3. **Diversity**: Mix of: inspiration (dream destinations), practical tips (reviews, hacks), social (new travelers to follow)
4. **Output**: Personalized feed showing what's relevant + new

---

## Learning Loop

### Feedback Integration
User interactions update persona embeddings:

**Positive signals** (increase embedding dimensions related to activity):
- User rates activity 5 stars
- User completes activity and posts about it
- User asks for similar recommendations

**Negative signals** (decrease embedding dimensions):
- User rates activity 2 stars or less
- User skips activity during trip
- User explicitly says "I don't like this type"

**Process**:
1. After each completed trip, recalculate `identity_vector` using:
   - Original vector (80% weight) - maintain core identity
   - Trip behavior (20% weight) - adapt to new data
2. Update `persona_confidence` - if behavior matches persona, increase; if contradicts, decrease
3. Log evolution in USER.md `behavioral` tracking

### Example Evolution
**Alex - Initial Solo Backpacker**:
- High adventure, low budget, high social, nightlife-focused

**After Trip 1 (Thailand)**:
- Completed all adventure activities (hiking, water sports)
- Skipped 3 nightlife activities due to early tiredness
- Posted food reviews extensively
- Rated food experiences 5★, activities 4★

**Updated Persona**:
- Still high adventure (behavior confirmed)
- Decreased nightlife focus (behavior showed less interest)
- Increased food interest (unexpected discovery)
- Increased travel pace awareness (maybe too packed?)

**Future Recommendations**:
- "Food-focused adventure activities" (cooking classes in adventure destinations)
- Slightly lower-pacing recommendations (rest built in)

---

## Novelty & Serendipity

### Novelty Score
```
novelty_score = 1 - (activities_completed_in_category / max_possible)
```

- User has done 8 temples in previous trips → temple novelty = low (0.2)
- User has never done food tours → food tour novelty = high (0.9)
- Recommendation balances: high-interest + high-novelty = "Try a street food night market"

### Serendipity Mechanism
- Reserve 15% of recommendations for "surprising but rated well by similar travelers"
- Example: Alex loves adventure but hasn't tried museum + tea pairing combo
- If travelers like Alex rate it 4.5+, suggest with caveat: "Different from your usual style, but worth trying"
- Always include escape hatch: Skip if not interested

---

## Safety Filtering

### Trust Thresholds
- Never recommend travelers with karma < 50
- Never recommend activities with <10 ratings from recent travelers
- Require recency for all data: activities >6 months old deprioritized

### Feedback Monitoring
- If activity has sudden negative reviews (scam alert, closure), immediately deprioritize
- If traveler reports inappropriate behavior, remove from recommendations

---

## Integration Points

- **USER.md**: Reads `identity_vector`, `behavioral`, `trip_history`, `preferences`
- **ITINERARY_PLANNER**: Provides activity ranking + rationale for itinerary
- **TRAVELER_MATCHER**: Provides traveler ranking + behavioral alignment
- **CITY_EXPERT**: Provides POI authority scores + seasonal context
- **EXPERIENCE.md**: Reads reviews, ratings, community posts, trends

---

## Success Metrics (MVP)

1. **Relevance**: 70%+ of recommended activities are either completed or rated >3.5 stars
2. **Novelty**: Users try new activity categories on 30%+ of trips
3. **Safety**: 0 safety incidents from recommended travelers / activities
4. **Engagement**: Users click through and act on 40%+ of recommendations
5. **Learning**: After 2+ trips, recommendation diversity/relevance improves 20%+
