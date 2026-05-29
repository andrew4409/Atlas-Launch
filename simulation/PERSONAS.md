# Atlas — User Personas

This file contains detailed user personas to guide product, UX, AI, and testing decisions.

## Persona 1: Family Planner (Parents)
- Name: Family Planner ("The Parents")
- Summary: Parents organizing a multi-day family vacation (2 adults, 1-3 children). They plan activities appropriate for kids, book family-friendly accommodations (hotels, resorts, family-friendly Airbnbs), and schedule dinners and downtime.
- Goals:
  - Create a balanced daily plan with kid-friendly activities and rest
  - Find suitable accommodations and dining options
  - Keep within budget while maximizing family enjoyment
  - Coordinate logistics (transport, tickets) easily
- Pain Points:
  - Too many options and uncertain child-appropriate choices
  - Difficulty assessing time needed for family activities
  - Booking and coordinating multiple reservations
- Needs & Features:
  - Itinerary templates for families (playtime, naps, meals)
  - Filters for kid-friendly activities and accommodations
  - Packing/checklist suggestions for children
  - Options for stroller accessibility, family rooms, babysitter services
- Example Trip:
  - 7-day beach + city trip with half-day excursions and one longer day trip
- Success Metrics:
  - Completed itinerary with reservations
  - Family satisfaction (rating) after trip

## Persona 2: Business Traveler (Short Work Trip)
- Name: Business Traveler ("One-Nighter")
- Summary: A professional traveling for work for a short time (often 1-3 nights). Primary needs are efficient hotel selection near meetings, well-rated dining options for client dinners, and quick local transit guidance.
- Goals:
  - Minimize travel friction and transit time
  - Find reliable hotels near meeting locations
  - Identify dinner spots appropriate for business meetings
- Pain Points:
  - Limited time to research
  - Uncertainty about punctuality/transport reliability
  - Desire for convenience over discovery
- Needs & Features:
  - Quick itinerary focused on meetings and nearby amenities
  - Hotel suggestions with commute estimates to meeting address
  - Reservations and contact info for dining
  - Integration with calendar and travel time alerts
- Example Trip:
  - 1-night business trip with evening dinner and next-day morning meeting
- Success Metrics:
  - Arrival on-time metrics
  - Reduction in time spent planning
  - Business traveler satisfaction

## Persona 3: Solo Backpacker (Long-Term Traveler)
- Name: Solo Backpacker ("The Explorer")
- Summary: Budget-conscious solo traveler exploring a region for weeks/months. Values local experiences, affordable lodging, events, and meeting fellow travelers.
- Goals:
  - Discover authentic local experiences and meet people
  - Optimize low-cost accommodations and transport
  - Find events, hostels, and community activities
- Pain Points:
  - Overwhelming options with little local context
  - Safety and trust in recommendations
  - Budget constraints and unpredictable schedules
- Needs & Features:
  - Affordable lodging suggestions (hostels, guesthouses)
  - Event and local meetup discovery
  - Social matching with other travelers and short-term groups
  - Safety tips and local customs guidance
- Example Trip:
  - 6-week backpacking route through a region with city hops and hostels
- Success Metrics:
  - Number of meaningful connections made
  - Experiences discovered and rated highly
  - Cost efficiency of suggested plans

## How to Use These Personas
- Map features and user flows to persona needs.
- Use these personas to create sample data in `simulation/SAMPLE_DATA.md` and test scenarios in `simulation/TEST_SCENARIOS.md`.
- When designing AI prompts or agent behavior, specify persona constraints and preferences for tailored outputs.

## Persona 4: Couple Traveler (Romantic & Leisure Couples)
- Name: Couple Traveler ("Couples")
- Summary: Couples traveling together for romantic getaways, honeymoons, anniversaries, or leisure trips. Examples range from newlyweds seeking highly curated experiences to older married couples seeking comfort and relaxed exploration.
- Goals:
  - Curate shared and memorable experiences (romantic or leisurely)
  - Find comfortable, appropriate accommodations with suitable privacy or accessibility
  - Balance relaxation with discovery based on couple preferences
  - Coordinate seamless logistics (transfers, reservations, timing)
- Pain Points:
  - Overwhelmed by options and unsure which experiences feel "special"
  - Booking availability and timing sensitivity (sunsets, private tours)
  - Differing activity preferences between partners
- Needs & Features:
  - Couple-focused itinerary templates (romantic dinners, private tours, relaxing days)
  - Filters for boutique hotels, honeymoon/anniversary packages, and privacy options
  - Suggestions for special touches (private dining, photographers, sunset experiences)
  - Accessibility and comfort filters for older couples
- Example Trips:
  - Newlyweds: 10-day island honeymoon with a private sunset cruise and two curated romantic dinners
  - 50th-anniversary: 7-day relaxed European river cruise with private shore excursions and anniversary dinner
- Success Metrics:
  - Number of curated couple experiences booked
  - Couple satisfaction and repeat referrals
  - Percentage of itinerary items labeled "private" or "special" completed

How to Use These Personas
- Map features and user flows to persona needs.
- Use these personas to create sample data in `simulation/SAMPLE_DATA.md` and test scenarios in `simulation/TEST_SCENARIOS.md`.
- When designing AI prompts or agent behavior, specify persona constraints and preferences for tailored outputs.
