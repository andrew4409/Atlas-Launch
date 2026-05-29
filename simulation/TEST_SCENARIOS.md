# Test Scenarios

## Purpose
Defines user journeys and test cases that validate the system design.

---

## User Personas

- Family Planner: Parents traveling with children, seeking safety, convenience, kid-friendly activities, and buffer time.
- Solo Backpacker: Budget-conscious solo traveler who wants social connections, local culture, flexible pacing, and safety guidance.
- Business Traveler: Time-sensitive professional needing efficient logistics, premium comfort, and quick commute planning.
- Honeymoon Couple: Romantic travelers looking for curated luxury, private experiences, and memorable moments.
- Luxury Explorer: High-budget traveler seeking bespoke experiences, premium stays, and exclusive local access.

---

## Test Scenarios

### Scenario 1: First-Time Trip Planner
- Profile: New user, no prior trips in Atlas, wants simple guidance
- Input:
  - Destination: Barcelona
  - Dates: 2026-09-05 → 2026-09-12
  - Party: Solo traveler, moderate budget
  - Preferences: culture, food, easy pace
- Flow Steps:
  1. User begins onboarding questionnaire and selects travel style
  2. Atlas builds a traveler identity and suggests trip goals
  3. User enters trip parameters and receives a first itinerary draft
  4. User asks for a more relaxed schedule and swaps one activity
  5. Atlas updates the plan, highlights changes, and saves the trip
- Expected Outputs:
  - A Barcelona itinerary with cultural highlights, dining, and rest periods
  - Clear persona alignment cards showing why each suggestion fits
  - An editable itinerary with activity swap and relaxation changes
- Success Metrics:
  - First itinerary generated in <5 seconds
  - Persona fit explanation included for each major activity
  - User iteration results in a finalized plan with 1-2 edits
- Edge Cases:
  - User changes destination after initial plan
  - User has no clear budget and needs pricing guidance
  - User wants to avoid crowded attractions

### Scenario 2: Traveler Connection
- Profile: Two travelers with overlapping dates in Lisbon
- Input:
  - Traveler A: Solo digital nomad, 2026-10-10 → 2026-10-15
  - Traveler B: Solo photographer, 2026-10-12 → 2026-10-16
  - Both prefer local experiences and are open to meetups
- Flow Steps:
  1. Atlas detects destination/date overlap and identifies compatible traveler match
  2. Atlas sends match suggestions with shared interests and safety signals
  3. Both users receive a prompt to connect via chat or event planning
  4. They agree to attend the same local food tour and share itinerary details
  5. Atlas adjusts their itineraries with a shared meetup slot and local recommendation
- Expected Outputs:
  - A match notification with compatibility reasons
  - Suggested shared event or meetup plan
  - Updated itineraries that preserve each user’s preferences while enabling connection
- Success Metrics:
  - Match rated as relevant by both users
  - At least one shared activity or meetup scheduled
  - Privacy rules respected and no sensitive info shared
- Edge Cases:
  - One user declines the match
  - Overlap exists but schedules do not align
  - Users prefer not to share itinerary details publicly

### Scenario 3: City Discovery
- Profile: Returning user interested in local insights
- Input:
  - Destination: Tokyo
  - Dates: 2026-12-05 → 2026-12-12
  - Preferences: hidden gems, food, culture, moderate adventure
- Flow Steps:
  1. User opens the city guide and asks for offbeat recommendations
  2. City Expert agent returns lesser-known neighborhoods and local shops
  3. User selects a hidden gem activity and adds it to the itinerary
  4. Atlas provides booking guidance and nearby transit notes
  5. After the visit, user leaves a review that updates local recommendation quality
- Expected Outputs:
  - A discovery card highlighting a hidden gem with context
  - A new itinerary item added smoothly from the city guide
  - Post-visit feedback captured for future recommendation tuning
- Success Metrics:
  - Discovery suggestion acceptance rate >= 75%
  - Hidden gem activity added with clear rationale
  - Review improves future recommendation scoring for similar users
- Edge Cases:
  - Hidden gem is temporarily closed or booked out
  - User wants multiple discovery paths before choosing one
  - The activity does not match the user’s comfort level

### Scenario 4: Feedback Improvement
- Profile: User completes a trip and wants better future recommendations
- Input:
  - Completed trip: Chiang Mai, Nov 1-21, 2026
  - Feedback: ratings for activities, comfort, budgets, and social experience
  - Notes: “Loved the market tour, want more local food next time.”
- Flow Steps:
  1. Atlas prompts the user post-trip for structured feedback
  2. User rates itinerary segments and writes preference notes
  3. Feedback is stored in the traveler profile and content model
  4. Atlas adjusts the user’s identity and recommendation weights
  5. The next itinerary suggestion incorporates stronger local food and market experiences
- Expected Outputs:
  - Feedback summary linked to the completed trip
  - Updated traveler identity with refined interests and pacing
  - Future recommendations that reflect the new preference data
- Success Metrics:
  - Feedback capture rate > 80% for completed trips
  - Next itinerary shows at least one clear preference change
  - User reports the new suggestions as more aligned with their tastes
- Edge Cases:
  - User provides vague feedback
  - Feedback contradicts earlier profile data
  - The system must balance new preferences with existing budget constraints

### Scenario 5: Family Planner — Florida Beach Vacation (Family of 5)
- Profile: Family Planner persona (2 adults, 3 children ages 2, 6, 9)
- Input:
	- Destination: Florida (e.g., Clearwater / Destin)
	- Dates: 2026-07-10 → 2026-07-17
	- Constraints: Kid-friendly, stroller-accessible, mid-range budget, one infant seat needed
	- Preferences: Beach time, short excursions, family dining options, hotel with family rooms
- Flow Steps:
 1. User enters basic trip parameters (dates, party size, children ages, budget)
 2. Atlas suggests family-friendly itinerary templates and accommodation options
 3. User selects a suggested hotel and books a family dinner for arrival night
 4. Atlas schedules a half-day aquarium visit, a beach day with backup indoor option (museum) for bad weather, and a short boat trip suited for kids
 5. Atlas generates a packing checklist (including infant supplies) and transit estimates for activities
- Expected Outputs:
	- A day-by-day itinerary with time buffers for naps and transit
	- Accommodation options (family room) and booking links
	- Activity suggestions with child-appropriate labels, durations, and cost estimates
	- Safety/accessibility notes (stroller-friendly beaches, family restrooms)
- Success Metrics:
	- Completed itinerary with at least 3 booked reservations (hotel + 2 activities)
	- Family satisfaction score >= 4/5 after simulated feedback
	- Reduction in planning time compared to baseline (target: 60% faster)
- Edge Cases to Test:
	- Infant requires last-minute gear (suggest local rental services)
	- Weather forces indoor alternatives for planned beach day
	- Accommodation sold out — suggest nearby alternatives and replan schedule

### Scenario 6: Solo Backpacker — Chiang Mai, Thailand
- Profile: Solo Backpacker persona (mid-20s, budget-conscious)
- Input:
	- Destination: Chiang Mai, Thailand
	- Dates: 2026-11-01 → 2026-11-21
	- Constraints: Low budget, flexible dates within ±3 days, prefers hostels and local events
	- Preferences: Local experiences, meetups, safety tips, public transit, cultural immersion
- Flow Steps:
 1. User indicates flexible arrival/departure window, target destination, and budget
 2. Atlas recommends an affordable flight route or bus option, then proposes hostels in Chiang Mai with active community events
 3. Atlas identifies local activities: night markets, temple visits, language exchanges, cooking classes, and walking tours
 4. Atlas offers social matching suggestions for overlapping hostel guests and meetup events
 5. User selects hostels and event bookmarks; Atlas creates a day-by-day itinerary with rest days and transit buffers
- Expected Outputs:
	- A Chiang Mai itinerary with daily activities, transit estimates, and cultural recommendations
	- Hostel recommendations with review summaries, price tiers, and community event listings
	- Safety guidance for solo travelers and public transit tips
	- A checklist for travel, weather, and local etiquette
	- Social connection prompts for meetups and hostel community events
- Success Metrics:
	- At least 3 hostel or event recommendations with community ratings >= 4.0
	- 2+ bookmarked local meetups or activities added to the itinerary
	- Budget estimate within ±10% of the stated low budget
	- Solo traveler safety and comfort notes included for every day the itinerary includes evening activities
- Edge Cases to Test:
	- Weather changes require indoor alternatives for outdoor markets or temple visits
	- Language barrier / local etiquette needs additional guidance
	- The traveler wants to join a meetup the same day — system offers short-notice options and fallback plans

---

## Scenario 5 Walkthrough: Family Planner — Florida Beach Vacation

### Step A: Initial Input
- User selects destination: Clearwater / Destin
- Dates: July 10-17, 2026
- Party: 2 adults, 3 children (2, 6, 9)
- Budget: Mid-range
- Goals: Beach relaxation, family activities, easy logistics
- Constraints: stroller access, toddler gear, family dining

### Step B: System Preparation
- Load traveler identity as Family Planner
- Pull Clearwater/Destin city knowledge: beaches, aquarium, boat tours, indoor museum alternatives, family restaurants, weather patterns
- Set matching rules: prioritize family-friendly attractions, low transit time, weather-safe options

### Step C: AI Itinerary Generation
- Generate daily plan with:
  - Arrival day recovery and hotel check-in
  - Beach time with stroller-friendly boardwalk
  - Aquarium visit with indoor backup activity
  - Family-friendly boat tour or water park option
  - Rest buffer after travel and midday nap windows
  - Dinner reservations at family-friendly restaurants
- Provide rationale cards for each day
- Include accommodation and cost summary

### Step D: Expected Outputs
- 7-day itinerary with morning/afternoon/evening segments
- Activity details, duration, transit time, and booking recommendations
- Safety/accessibility notes for strollers and children
- Alternate indoor plan for bad weather days
- Budget estimate aligned with mid-range expectations

### Step E: Validation Check
- Does the plan include at least 3 family-oriented reservations or strong recommendations?
- Is there an indoor fallback for beach or outdoor activities?
- Are nap/rest windows visible in the schedule?
- Are stroller-accessible venues and family dining notes present?

## Scenario 6 Walkthrough: Solo Backpacker — Chiang Mai, Thailand

### Step A: Initial Input
- User selects destination: Chiang Mai
- Dates: Nov 1-21, 2026
- Party: Solo traveler, budget-conscious
- Goals: Local culture, social activities, immersive experiences
- Constraints: low budget, hostel stays, public transit

### Step B: System Preparation
- Load traveler identity as Solo Backpacker
- Pull Chiang Mai city knowledge: hostels, night markets, temples, cooking classes, language exchanges, safe transport options
- Set matching rules: prioritize social meetups, cultural immersion, low-cost activities

### Step C: AI Itinerary Generation
- Generate a flexible itinerary with:
  - Hostel arrival and orientation day
  - Night market visit and local street food experience
  - Temple day with walking tour and cultural tips
  - Language exchange or cooking class event
  - Rest days and optional exploration time
  - Safety notes for evening activities and public transit
- Provide social matching prompts for nearby hostel guests and meetups
- Include budget estimate and packing guidance

### Step D: Expected Outputs
- Detailed daily plan with activity suggestions, times, and transit guidance
- Hostel recommendations and community event listings
- Safety and etiquette guidance for solo travel in Chiang Mai
- Checklist for weather, local customs, and travel essentials
- Brief social connection summary for meetup opportunities

### Step E: Validation Check
- Are there at least 3 hostels/events with rating details?
- Are 2+ social meetups or shared activities included?
- Does the itinerary include safety guidance for evenings?
- Is the budget estimate realistic within ±10%?

---

## Validation Criteria

### Scenario 5: Family Planner — Florida Beach Vacation
- Success looks like a complete, balanced itinerary with family-specific planning details and contingency options.
- Metrics:
  - At least 3 confirmed reservations or strong activity recommendations
  - A plan that includes nap/transition buffers and accessibility notes
  - Simulated satisfaction score >= 4/5 after feedback
- Edge cases:
  - Last-minute child gear rental or stroller needs
  - Weather triggers indoor alternatives for outdoor days
  - Hotel sell-out triggers nearby fallback accommodations and itinerary replanning

### Scenario 6: Solo Backpacker — Chiang Mai, Thailand
- Success looks like a low-budget itinerary that feels safe, social, and culturally immersive.
- Metrics:
  - At least 3 recommended hostels/events with ratings >= 4.0
  - 2+ social meetup/bookmarked events added to the itinerary
  - Budget estimate within ±10% of user constraints
- Edge cases:
  - Weather changes requiring indoor market or class options
  - Language/etiquette support for late-night activities
  - Same-day meetup requests with fallback scheduling options

---

## Test Data Requirements

- Minimum 5 sample personas for coverage: family, solo backpacker, business traveler, honeymoon couple, luxury explorer
- At least 3 destination types: beach resort, cultural city, mountain/temple region
- Sample attractions and POI data for each destination to support itinerary generation
- Example feedback entries tied to each persona for learning loop validation
