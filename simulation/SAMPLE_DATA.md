# Sample Data for Testing

## Purpose
Provides concrete fake users, cities, and trips for simulation and validation. Each sample includes profile fields and a simple trip object to exercise itinerary generation and matching logic.

---

## Test Users & Sample Trips

### Family Planner: The Johnsons
- Profile:
	- Type: Family (2 adults, 2 children ages 4 and 7)
	- Budget: Mid-range
	- Preferences: Kid-friendly activities, short travel times, family dining
	- Notes: Need stroller-accessible options and family rooms
- Sample Trip:
	- Destination: Florida Gulf Coast (Clearwater / Destin)
	- Dates: 2026-07-10 → 2026-07-17
	- Highlights: Beach day, aquarium visit, family-friendly boat tour, indoor museum alternative, family dinner reservation

### Business Traveler: Alex Kim
- Profile:
	- Type: Business traveler (solo)
	- Budget: Business class / mid-high
	- Preferences: Proximity to meeting locations, punctual transport, high-rated restaurants
	- Notes: Integrate with calendar for commute estimates
- Sample Trip:
	- Destination: San Francisco, CA
	- Dates: 2026-06-15 → 2026-06-16
	- Highlights: Hotel near conference center, pre-booked dinner at quiet restaurant, taxi time estimate to morning meeting

### Solo Backpacker: Maya Torres
- Profile:
	- Type: Solo backpacker
	- Budget: Low-budget
	- Preferences: Hostels, local events, meetups, public transit
	- Notes: Safety tips and meetup suggestions are important
- Sample Trip:
	- Destination: Chiang Mai, Thailand
	- Dates: 2026-11-01 → 2026-11-21
	- Highlights: Hostel recommendations, local night market visits, language exchange meetup

### Honeymoon Couple: Liam & Priya
- Profile:
	- Type: Honeymoon couple
	- Budget: Mid-high to high
	- Preferences: Romantic experiences, boutique hotels, private tours
	- Notes: Look for sunset experiences and private dining
- Sample Trip:
	- Destination: Santorini, Greece
	- Dates: 2026-09-10 → 2026-09-20
	- Highlights: Private sunset cruise, two romantic dinners, boutique cave hotel

---

## Test Cities (sample seeds)

- Barcelona — neighborhoods: Gothic Quarter, Eixample, Barceloneta; attractions: Sagrada Familia, Park Güell, beach
- Tokyo — neighborhoods: Shinjuku, Shibuya, Asakusa; attractions: temples, markets, nightlife
- New York — neighborhoods: Manhattan (Midtown), Brooklyn; attractions: museums, shows, parks
- Bali — regions: Ubud, Seminyak; attractions: rice terraces, beaches, temples
- Santorini — neighborhoods: Oia, Fira; attractions: caldera views, beaches, wineries
- Clearwater/Destin — neighborhoods: Clearwater Beach, Sand Key, HarborWalk Village; attractions: Clearwater Marine Aquarium, Pier 60, family-friendly boat tours

---

## Matching Scenarios

- Family Planner (Clearwater/Destin) could match with local family-friendly events, indoor alternatives for bad weather, and nearby family groups during overlapping dates.
- Solo Backpacker (Chiang Mai) could be matched with hostel meetups and language exchange groups.
- Honeymoon Couple (Santorini) usually opts out of large matches but could be offered private couple experiences and curated local guides.

---

## Feedback Examples

- Example: Johnsons rate aquarium activity 4/5 with note "Too crowded in afternoon" → system learns to suggest morning slots for similar family users.
- Example: Maya leaves a high-rated review for a hostel event → that event gains credibility score in local recommendations.

---

## How to Use This File

- Copy these sample profiles into test harnesses or use as seeds for simulation data generation.
- Expand fields into JSON or CSV to feed into automated tests.
