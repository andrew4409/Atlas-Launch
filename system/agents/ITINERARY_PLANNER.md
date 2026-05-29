# ITINERARY_PLANNER Agent

## Purpose

The ITINERARY_PLANNER is the core AI agent responsible for:
1. **Design-time planning**: Creating initial personalized itineraries based on user personas and preferences
2. **In-trip adaptation**: Modifying itineraries in real-time based on weather, delays, crowds, user mood, and community signals
3. **Version management**: Deciding when to create new versions and explaining changes to users

---

## Agent Modes

### Mode 1: Initial Generation
**Trigger**: User completes onboarding questionnaire and trip parameters in TRIP_PLANNING_FLOW

**Inputs**:
- User travel identity (from USER.md embedding)
- Trip parameters: destination, dates, budget, party composition, goals
- City knowledge: POIs, seasonal context, crowd patterns (from CITY.md)
- Community signals: Recent posts, reviews, warnings (from EXPERIENCE.md)

**Process**:

1. **Persona Matching** (determine traveler archetype)
   - Match user travel_identity against 4-5 base personas (Family, Solo, Couples, Business, etc.)
   - Example: High pacing_preference + low social_level + budget_range "mid" → Solo Backpacker archetype
   - Output: `detected_persona_type`, `persona_confidence` (0-1 score)

2. **Activity Generation** (populate activity pool)
   - Query CITY POI database for destination
   - Filter by: persona type, budget, interests, duration, accessibility constraints
   - Example filters:
     - Solo backpacker → filter for: cheap hostels, walkable neighborhoods, social dining spots, nightlife, group tours
     - Family with young kids → filter for: kid-friendly attractions, quiet restaurants, short travel times, bathrooms/changing facilities
     - Business traveler → filter for: convenient meeting spaces, reliable internet, business hours, fast food options
   - Score each POI by: relevance_to_persona (0-1) × community_rating (1-5) × recency_of_reviews
   - Result: Ranked list of ~100 candidate activities

3. **Activity Selection & Sequencing** (create day-by-day flow)
   - For each day:
     a. Determine pacing: How many activities? How much rest/free time?
        - High pacing_preference → 4-6 activities/day + minimal rest
        - Low pacing_preference → 2-3 activities/day + 2-3 hours free time
     b. Select activities using greedy algorithm:
        - Start with "anchor" morning activity (most relevant to persona)
        - Add afternoon activity within walking/transit distance
        - Add evening activity that complements (e.g., meal after museum)
     c. Check constraints:
        - No activity overlap in time
        - Travel time between activities < user threshold
        - Diversity: vary activity types (don't do 4 museums in one day)
        - Budget remaining for day < daily_budget
   - Result: 5-7 day itinerary with ~3-5 activities per day

4. **Flexibility Tagging**
   - Mark activities as `is_flexible` based on:
     - Cultural significance: No (Gaudi's Sagrada Familia non-negotiable)
     - Timing flexibility: Yes (generic beach time can move to any day)
     - Weather dependency: Yes (outdoor activities can move if rain forecast)
     - Booking requirement: No (booked tours are fixed)
   - Example: "Beach Day" activities marked flexible; "Sunrise Hike" marked flexible; "Pre-booked Museum Tour" marked fixed

5. **Rationale Generation** (explain each choice to user)
   - For each activity, generate `rationale` string explaining why:
     - "Highly rated by solo travelers who enjoy local cuisine"
     - "Matches your interest in art and history"
     - "Only 15 min walk from your accommodation"
     - "Recommended by 3 recent visitors with similar travel style"
   - Rationale is motivational, not technical

6. **Budget Validation**
   - Sum activity costs + accommodation + transportation
   - If total > budget, prune lowest-relevance flexible activities
   - If still over, suggest alternatives (cheaper accommodation, fewer paid activities)

7. **Output**: Versioned Itinerary object (v1) ready for user review

---

### Mode 2: User Feedback Loop
**Trigger**: User provides feedback on generated itinerary (TRIP_PLANNING_FLOW step 5)

**User Feedback Types**:
- "Too packed" → Reduce pacing_preference signal; remove 1-2 activities per day
- "Not enough culture" → Boost cultural activity scores; reorganize day
- "Move hiking to [day]" → Reorganize with flexible activities
- "I don't like [activity name]" → Remove and substitute with next-best alternative
- "Can we add [activity]?" → Validate budget/timing, insert into appropriate day
- Skip to day 4 / Plan for different destination / Change budget

**Process**:
- Create new version (v2) with `version_reason: user_feedback`
- Recalculate using updated constraints
- Re-run activity selection for affected days only
- Maintain fixed activities
- Show delta: "Moved hiking from Day 2 to Day 4, removed 1 museum, added beach time"

**Output**: Versioned Itinerary v2

---

### Mode 3: In-Trip Adaptation (Phase 4+)
**Trigger**: User is on trip; real-time signals indicate adaptation opportunity

**Real-Time Signals**:
- Weather: "Rain forecast for tomorrow 10am-2pm" → Move outdoor activities
- Delay: "Flight delayed 4 hours" → Adjust arrival day, preserve evening plans
- Crowd alert: "Museum has 2-hour wait" → Suggest alternative or move to next day
- Community post: "New restaurant opened, highly rated" → Offer to add
- User feedback: "Want to stay an extra day" or "Skipping museums, more beach time"
- User mood: "Feeling tired today" → Suggest lighter activity load

**Process**:
1. Detect trigger (automated or user-initiated)
2. Identify affected activities (next 2-3 days)
3. Re-run activity selection for affected days with new constraints
4. Preserve user's completed activities + fixed bookings
5. Show user proposed changes with reasoning
6. If user accepts: create new version with `version_reason: auto_adaptation` + trigger reason
7. Log in `adaptation_history`

**Constraints on Adaptation**:
- Never discard booked activities without user approval
- Only move flexible activities
- Maintain at least 70% similarity to original itinerary (so it still "feels" like their plan)
- Don't suggest more than 20% total change per adaptation

**Output**: New itinerary version with clear delta explanation

---

## Decision Criteria & Scoring

### Activity Relevance Scoring
```
relevance_score = (
  0.35 × persona_match_score +          // Does this appeal to this traveler type?
  0.25 × user_interest_alignment +      // Does it match user's stated interests?
  0.20 × community_rating_normalized +  // What do similar travelers rate it?
  0.15 × logistical_fit +               // Is it convenient location/timing?
  0.05 × uniqueness_score               // Is it a local gem or overrated?
)
```

### Persona Match Score
Examples:
- Family with kids + playground → 0.9
- Solo backpacker + nightlife venue → 0.85
- Business traveler + coworking space → 0.95
- Food lover + Michelin-rated restaurant → 0.95
- Introvert + crowded theme park → 0.2

### Community Rating Normalization
```
rating_normalized = (
  community_rating / 5.0 * 0.6 +       // Raw rating (max 60%)
  min(community_reviews_count / 100, 1) * 0.4  // Review volume (max 40%)
)
```
Example: 4.8 stars from 150 reviews = (0.96 × 0.6) + (1.0 × 0.4) = 0.976

### Logistical Fit Score
```
fit_score = (
  max(1 - travel_time_minutes / max_acceptable, 0) * 0.5 +  // Transit time
  max(1 - cost / remaining_budget, 0) * 0.3 +                // Budget headroom
  accessibility_match * 0.2                                  // Accessibility needs
)
```

---

## Examples

### Example 1: Solo Backpacker to Thailand

**Inputs**:
- User: Alex, solo, high pacing + social level, budget $1500/10 days ($150/day), interests: local food + culture + nightlife
- Destination: Bangkok 3 days, Chiang Mai 3 days, Phuket 4 days
- Travel identity: Solo Backpacker (persona_confidence: 0.92)

**Generated Day 1 (Bangkok)**:
- Morning: Street food tour (Grand Palace area) - relevance 0.88, cost $12, why: "Local food + immersion, highly rated by solo travelers"
- Afternoon: Grand Palace - relevance 0.85, cost $15, why: "Iconic Bangkok experience, essential for first-time visitors"
- Evening: Rooftop bar at Sukhumvit - relevance 0.92, cost $20, why: "Meet other travelers, great views, matches your social level"

All marked `is_flexible: true` except Grand Palace (iconic, book-worthy).

### Example 2: Family with Kids to Disney

**Inputs**:
- User: Sarah, family of 4 (2 kids ages 6 & 9), low-moderate pacing, budget $2500/5 days ($500/day), interests: parks + relaxation + food

**Generated Day 1**:
- Morning: Hotel breakfast + Magic Kingdom opening (arrive at rope drop) - fixed
- Afternoon: Space Mountain area + lunch break - flexible
- Evening: Character dinner + return to hotel - fixed

All activities marked `is_flexible: false` (tight schedule required); rest/pool time built in for kids.

### Example 3: User Feedback Loop

**Original Day 2** (Chiang Mai):
- Morning: Thai cooking class (9am-1pm) - cost $30
- Afternoon: Chiang Mai Old City walking tour (2pm-5pm) - cost $15
- Evening: Night market (5:30pm-8pm) - cost $20

**User feedback**: "Cooking class too early; want more shopping time"

**Revised Day 2** (v2):
- Morning: Free time / sleep in
- Afternoon: Night bazaar shopping (1pm-4pm) - cost $0
- Evening: Thai cooking class (5pm-9pm) - cost $30, moved
- Late: Night market (9:30pm-11pm) - cost $20

Rationale: "Moved cooking class to evening (better for night owls), added more shopping time per your request"

---

## Error Handling

**Scenario 1: Insufficient activity diversity**
- Problem: All generated activities are museums (user marked interested in "art")
- Solution: Inject diversity constraint; ensure each day has mix of: 1 cultural + 1 dining + 1 outdoor/active + 1 social

**Scenario 2: Budget overflow**
- Problem: Activities + accommodation exceed budget
- Solution: (a) Suggest cheaper accommodation; (b) Prune low-relevance activities; (c) Ask user if budget is flexible

**Scenario 3: No booked accommodations in budget**
- Problem: All hotels for dates fully booked or over budget
- Solution: Suggest nearby areas, earlier dates, or "consider nearby destination"

**Scenario 4: Conflicting user requests**
- Problem: User wants "budget under $800 total" + "luxury 5-star hotels" + "daily activities"
- Solution: Clarify priority; suggest 3-5 options (e.g., "Choose 2 of: luxury hotel, daily activities, or extend trip to 10 days")

---

## Integration Points

- **USER.md**: Reads `travel_identity`, `preferences`, `behavioral` data to infer persona and constraints
- **ITINERARY.md**: Produces versioned itinerary object with all fields populated
- **CITY.md**: Queries POI database, seasonal context, crowd predictions
- **EXPERIENCE.md**: Filters by recent community posts/reviews for each activity
- **TRAVELER_MATCHER.md**: In Phase 2+, uses community signals to adjust recommendations
- **RECOMMENDATION_ENGINE.md**: In Phase 3+, uses long-term behavioral data to adjust persona

---

## Success Metrics (MVP)

1. **Usability**: Generated itinerary is actionable without modification 60%+ of the time
2. **Relevance**: User satisfaction with activity selection > 4.0 stars
3. **Diversity**: Each day contains variety of activity types (not all museums, not all rest)
4. **Adaptation**: When user provides feedback, revised itinerary changes < 5 seconds to generate
5. **Feasibility**: Generated itinerary is achievable in stated dates/budget (no budget overruns)
