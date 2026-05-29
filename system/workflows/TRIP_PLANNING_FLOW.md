# Trip Planning Flow

## Purpose

Defines the complete user journey from trip inspiration to finalized, shareable itinerary. This is the core MVP workflow that validates Atlas value.

---

## High-Level Flow

```
User Idea
    ↓
Onboarding Questionnaire (if new user)
    ↓
Trip Parameters Input
    ↓
AI Generates Itinerary (Iteration 1)
    ↓
User Reviews & Provides Feedback
    ↓
Iterate? → Yes → AI Refines Itinerary
    ↓ No
Finalize & Save Trip
    ↓
Share / Prepare for Trip
```

---

## Detailed Flow Steps

### Step 1: User Initiates Trip

**Trigger**: User clicks "Plan a Trip" or "New Itinerary"

**User Actions**:
- Indicates trip purpose (vacation, work, exploration, etc.)
- Sees prompt: "Tell us about your ideal trip"

**System Context**:
- If returning user: Load stored travel identity profile
- If new user: Offer onboarding or quick setup

---

### Step 2: Onboarding (First-Time Users Only)

**Purpose**: Build initial traveler identity profile

**Questions Asked**:
- "What's your travel style?" (luxury, budget, adventure, relaxed, etc.)
- "How do you prefer to pace trips?" (packed schedule, mixed, very relaxed)
- "What's typical for your budget?" (low, mid, mid-high, luxury)
- "Group type?" (solo, couple, family, friend group, etc.)
- "Top 3 interests?" (culture, food, nature, nightlife, relaxation, etc.)
- "Risk tolerance?" (very safe, moderately safe, adventurous, etc.)
- "Preferred accommodation?" (hostels, hotels, Airbnb, luxury, etc.)

**System Output**:
- Traveler Identity embedding created
- Persona type detected (e.g., "Family Planner", "Adventure Backpacker", "Food Traveler")
- Stored in user profile for future trips

**Duration**: ~2 minutes

---

### Step 3: Trip Parameters Input

**Purpose**: Collect specific trip details

**Required Inputs**:
- Destination (or region)
- Dates (start → end)
- Party size and composition (solo, 2 adults, 2 adults + 2 kids, etc.)
- Trip type (same-day, weekend, week, multi-week, open-ended)
- Primary goal (discover, rest, adventure, culture, food, etc.)

**Optional Inputs**:
- Budget (total or per-day)
- Specific constraints (mobility, dietary, religious, safety concerns)
- Must-see attractions or experiences
- Things to avoid

**System Validation**:
- Check destination exists in City Knowledge System
- Validate date range (no trips in past)
- Warn if party size unusual (family of 1, large solo group, etc.)

**Duration**: ~1-2 minutes

---

### Step 4: AI Generates Initial Itinerary

**What Happens**:

1. **ITINERARY_PLANNER Agent Receives**:
   - Trip parameters (destination, dates, party)
   - Traveler Identity profile
   - City knowledge (POIs, neighborhoods, seasonal data)
   - Community signals (popular activities, crowd levels, safety flags)

2. **Agent Reasons**:
   - Persona-aware activity selection (e.g., "Family with 2 kids → kid-friendly, nap times built in")
   - Pacing alignment (e.g., "Solo backpacker → flexible, social-focused")
   - Budget optimization (e.g., "Mid-range family → good value, not cheapest")
   - Route optimization (minimize travel time, cluster activities)
   - Time allocation (activities match persona and trip goals)

3. **System Outputs**:
   - **Day-by-day itinerary** with:
     - Morning, afternoon, evening activity suggestions
     - Time estimates and travel times
     - Activity costs and booking status
     - Flexible vs fixed activity tags
   - **Rationale cards** for each activity ("Why we chose this: matches your interest in culture + highly rated by family travelers")
   - **Accommodation suggestions** (ranked by persona fit)
   - **Summary cards** (total cost estimate, pacing overview, highlights)

**Display Example** (Family of 5 to Florida Beach):
```
Day 1: Arrival & Settle
- Morning: Arrive, settle in
- Afternoon: Beach time (3 hours) — gentle intro, kid-friendly
- Evening: Welcome dinner at nearby restaurant (family-friendly)

Day 2: Beach & Local Culture
- Morning: Aquarium visit (2.5 hours) — highly rated by families, indoors backup for weather
- Lunch: Local spot
- Afternoon: Beach/pool time or rest
- Evening: Beach walk at sunset

... (rest of itinerary)

Cost Summary: ~$3,200 (includes activities, food, transport)
```

**Duration**: ~3-5 seconds

---

### Step 5: User Reviews & Iterates

**User Options**:

1. **Accept & Finalize** → Go to Step 6

2. **Ask for Alternatives**:
   - "Less crowded options"
   - "More adventurous"
   - "More relaxing"
   - "More budget-friendly"
   - "Focus on [specific interest]"

3. **Edit Specific Activities**:
   - Swap an activity
   - Extend or shorten duration
   - Swap accommodation
   - Add must-see attraction

4. **Provide Feedback**:
   - "Too packed" → System loosens schedule next version
   - "Not adventurous enough" → System adds bolder activities
   - "Budget too high" → System re-plans with cost constraints

**System Behavior**:
- Each change triggers AI re-planning (not just swaps)
- Re-plan respects user edits while optimizing overall flow
- Show delta (what changed and why)

**Iteration Loop**:
- User can iterate as many times as needed
- System learns preferences from each iteration (updates Traveler Identity)
- Show "you've iterated 3 times, happy with this version?" prompt to prevent analysis paralysis

**Duration**: Variable, typically 5-15 minutes

---

### Step 6: Finalize & Save Trip

**Actions**:
- Save trip to user profile
- Generate unique trip ID
- Create shareable link (optional)
- Add to calendar (if connected)

**System Tasks**:
- Store itinerary version (versioned object)
- Record trip metadata (destination, dates, persona, cost estimate)
- Set up feedback reminder for post-trip

**User Gets**:
- Saved trip in profile
- Option to bookmark activities
- Option to download itinerary (PDF or mobile view)
- Option to share with friends/family

---

### Step 7: Prepare for Trip (Optional)

**Features Available**:
- Review activity details and booking links
- Check weather forecast (if < 2 weeks away)
- Verify accommodation and transportation details
- Get packing checklist (auto-generated)
- Set trip reminders (1 week before, 1 day before)

---

## Example Journeys

### Example 1: Family of 5 to Florida Beach

**Input**:
- Destination: Clearwater, Florida
- Dates: July 10-17, 2026 (7 days)
- Party: 2 adults, 3 kids (ages 2, 6, 9)
- Budget: Mid-range ($3,500)
- Goals: Beach relaxation, family activities

**System Flow**:
1. Traveler Identity: "Family Planner" (moderate pace, safety-conscious, kid-focused)
2. City Knowledge: Clearwater attractions, family-friendly restaurants, medical facilities
3. Community Signals: "Best beaches for families", "Aquarium is crowded afternoons"
4. Generated Itinerary:
   - Built-in nap times and rest days
   - Stroller-accessible venues
   - Kid-friendly dining options
   - One full-day excursion (aquarium or boat tour)
   - Multiple beach sessions with backup indoor activities
   - Cost: $3,200 (within budget)

**User Feedback**: "Can we add a water park? My kids love slides."
**System Response**: Re-plans to include water park, adjusts pacing, maintains budget

---

### Example 2: Solo Backpacker to South America

**Input**:
- Destination: Peru (Lima → Cusco → Sacred Valley)
- Dates: Oct 1-21, 2026 (21 days, flexible)
- Party: Solo traveler, 22 years old
- Budget: Low ($1,200 total)
- Goals: Culture, social, adventure

**System Flow**:
1. Traveler Identity: "Adventure Backpacker" (flexible, social, budget-conscious, active)
2. City Knowledge: Bus routes, hostel clusters, local events, seasonal info
3. Community Signals: "Best hostels for solo travelers", "Hiking tips", "Safe areas"
4. Generated Itinerary:
   - Multi-city route optimized by transport cost
   - Hostel recommendations with social ratings
   - Local meetup events and language exchanges
   - Mix of activities and downtime
   - Cost: $1,150 (includes transport, cheap hostels, activities)

**User Feedback**: "Can I add rock climbing? I'm experienced."
**System Response**: Adds climbing excursions, finds local guides via community, adjusts budget upward with user confirmation

---

## Data Flowing Through the System

| Step | Data Source | Data Used | Data Stored |
|------|-------------|-----------|------------|
| 1 | User | Trip idea | Trip context |
| 2 | User questionnaire | Preferences | Traveler Identity |
| 3 | User input | Destination, dates, party | Trip parameters |
| 4 | AI agent | Identity + city knowledge + signals | Generated itinerary |
| 5 | User feedback | Preferences + edits | Iteration history |
| 6 | System | All above | Finalized trip object |

---

## Success Criteria for MVP

- **Generation Speed**: Itinerary generated in < 5 seconds
- **User Satisfaction**: >= 4.0/5 stars for itinerary quality
- **Iteration Rate**: User iterates 1-3 times before finalizing (not infinite loops)
- **Persona Adherence**: Generated itineraries reflect traveler persona in 85%+ of cases
- **Completion Rate**: 80%+ of users who start trip planning complete a saved trip

---

## Future Enhancements (Phase 2+)

- **Group Planning**: Multiple users collaborating on same trip
- **Real-Time Adaptation**: Weather-based suggestions, event notifications
- **Booking Integration**: "Book this activity" button links to reservations
- **Collaborative Editing**: Share trip with friends, get feedback, merge suggestions
- **Smart Re-Planning**: "Reorganize my trip" button for live disruptions
