# CITY_EXPERT Agent

## Purpose

The CITY_EXPERT is responsible for:
1. **Local intelligence**: Providing accurate, context-aware information about cities, neighborhoods, and POIs
2. **Authority scoring**: Ranking information sources by expertise and recency
3. **Seasonal adaptation**: Adjusting recommendations based on time of year, weather, events
4. **Real-time signals**: Surfacing current alerts (closures, scams, events, crowds)

---

## Core Responsibility: POI Knowledge Graph

### Data Structure
For each city, maintain:
- **Neighborhoods**: Boundaries, safety levels, transportation access
- **POIs (Points of Interest)**: Attractions, restaurants, services (from CITY.md)
- **Crowd patterns**: Hourly/daily/seasonal predictions
- **Seasonal data**: Weather, events, accessibility
- **Community signals**: Recent posts, warnings, rating changes

### Authority Scoring
```
authority_score = (
  source_expertise * 0.4 +              // Expert guide, local, journalist, tourist
  content_recency * 0.3 +               // How recent is this info?
  community_consensus * 0.2 +           // Do many people agree?
  media_reputation * 0.1                // Source credibility
)
```

**Source Types** (authority values):
- City tour guide / local expert: 0.95
- Recent trip post (< 3 months): 0.80
- Verified traveler review (>20 reviews): 0.75
- Tourist review (generic): 0.50
- Outdated post (> 1 year): 0.30
- Unverified source: 0.10

---

## Agent Modes

### Mode 1: Destination Overview
**Trigger**: User opens destination page before trip planning

**Outputs**:
- Neighborhood guide: "Best neighborhoods for [solo travelers / families / foodies / nightlife]"
- Essential POIs: "Don't miss" attractions with ranking, hours, cost
- Seasonal context: "April is shoulder season - less crowded, moderate prices"
- Transportation overview: "Subway is fast, taxis risky, rentals not recommended"
- Safety overview: "Generally safe, avoid area X after dark, pickpockets in metro"
- Budget breakdown: "Budget travelers: $40-60/day, food is cheap, accommodation mid-range"

### Mode 2: POI Details & Rationale
**Trigger**: User views specific activity in generated itinerary

**Outputs** (for each POI):
- **What to expect**: Detailed description, typical crowd, best time to visit
- **How long**: Realistic duration (not just stated hours)
- **Accessibility**: Wheelchair access, elevators, family bathrooms, quiet areas
- **Food/drink options**: On-site or nearby
- **Best for**: "Solo travelers, families, foodies, introverts, history buffs, etc."
- **Avoid if**: Weather-dependent, very crowded, expensive for families, inaccessible
- **Insider tips**: Community wisdom - which entrance is faster, best photo spots, when to avoid
- **Recent changes**: "Renovated 2026, new wing opened, now has cafe"

### Mode 3: Real-Time Alerts *(Phase 3+)*
> **Not for MVP.** Phase 1 uses manually curated alerts seeded into the POI database. Automated scanning pipeline activates in Phase 3 when Trip Execution Layer is built.

**Trigger**: Automated daily scan OR user requests "What's happening in my destination?"

**Alert Types**:
- **Closures**: "Museum X closed for renovation until June 15"
- **Events**: "Street fair May 20-22, expect crowds and road closures"
- **Weather**: "Rain expected May 14-15; indoor alternatives below"
- **Scams**: "Taxi overcharging reported near main train station; use official app"
- **Crowd warnings**: "Sagrada Familia 3-hour wait at 2pm; try early morning (8am) or evening (6pm)"
- **Price changes**: "Popular restaurant now requires reservation 2 weeks ahead"
- **New discoveries**: "New local restaurant opened, highly rated by recent travelers"

**Process**:
1. Scan community posts + verified travel sources daily
2. Cross-reference with official city websites, tourism boards
3. Filter for: recent, location-specific, traveler-relevant information
4. Surface in real-time to users in destination OR planning destination

### Mode 4: Neighborhood Matching
**Trigger**: ITINERARY_PLANNER asks "Which neighborhood for accommodation?"

**Process**:
1. Analyze traveler profile: budget, social level, interests, mobility needs
2. Score neighborhoods by fit
3. Rank accommodation options by quality/cost ratio
4. Explain rationale: "Soho is walkable, many restaurants, good for solo foodies"

**Example Output**:
- Solo backpacker → "La Latina (budget hostels, central, nightlife)" vs "Malasaña (artsy, quieter, close to metro)"
- Family with kids → "Retiro (parks, museums, quieter)" vs "Sol (central, but touristy)"
- Business traveler → "Salamanca (business district, quiet, premium hotels)"

---

## Seasonal Context

### Weather Adaptation
- Rainy day? Suggest indoor alternatives (museums, shopping, cafes)
- Hot day (>90F)? Suggest water activities, shaded attractions, air-conditioned venues
- Cold day (<50F)? Suggest heated cafes, indoor markets, thermal spas

### Event Calendar
- Major events? Warn about crowds, price surges, accommodation booking
- Shoulder season? Highlight "sweet spot" - less crowded, moderate prices
- Peak season? Suggest early morning / late evening activities

### Accessibility Tracking
- "During monsoon season (June-Sept), outdoor attractions may be inaccessible"
- "Winter (Dec-Feb): many mountain attractions close due to snow"
- "Festival season: some neighborhoods pedestrian-only"

---

## Integration Points

- **ITINERARY_PLANNER**: Provides POI context for activity selection, informs rationale generation
- **CITY.md**: Reads POI hierarchy, seasonal data, crowd predictions
- **EXPERIENCE.md**: Reads recent community posts, reviews, warnings for real-time alerts
- **RECOMMENDATION_ENGINE**: Provides seasonal/event context for recommendations

---

## Success Metrics (MVP)

1. **Accuracy**: POI information (hours, prices, accessibility) 95% accurate
2. **Relevance**: Suggested POIs match traveler profile 70%+ of the time
3. **Timeliness**: Real-time alerts surface within 24 hours of discovery
4. **Safety**: No missed critical safety warnings (closures, scams)
5. **Confidence**: Users report destination knowledge "very helpful" or "helped me avoid mistakes" in feedback
