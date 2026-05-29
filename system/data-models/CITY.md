# City Data Model

## Purpose
Defines how cities and destinations are structured and organized in the knowledge system so Atlas can generate location-aware itineraries and recommendations.

---

## City-Level Data

- `cityId`: unique destination identifier
- `name`: official city name
- `country` / `region` / `subregion`
- `coordinates`: latitude/longitude
- `description`: short travel summary and core vibe
- `transportation`: airport codes, rail stations, local transit modes, ride-share availability
- `climate`: average temperatures, precipitation, humidity, and season windows
- `culture`: languages, customs, major holidays, safety notes
- `costIndex`: budget category, average meal, transport, and accommodation costs
- `safetyProfile`: general safety level and traveler advisories
- `seasonalSignals`: peak season, shoulder season, off season, major events
- `queryTags`: popular search terms and traveler intents for the city

---

## Neighborhood Structure

- `neighborhoodId`: unique id for area/district
- `name`: neighborhood name
- `vibe`: summary of atmosphere (historic, artsy, nightlife, family-friendly)
- `bestFor`: traveler segments and interests (couples, families, solo, culture, food, nightlife)
- `characteristics`: walkability, noise level, scenic value, accessibility
- `topAttractions`: linked POIs and recommended experiences
- `accommodationTypes`: hotels, hostels, boutique stays, family rooms, luxury
- `hostelData`: structured hostel signals for solo/budget traveler matching
  - `hostelCount`: number of hostels in the neighborhood
  - `topHostels`: array of `{ name, pricePerNightUSD, communityRating, hasPrivateRooms, hasSocialEvents }`
  - `communityEventFrequency`: low / weekly / daily (frequency of organized hostel social events)
  - `soloFriendlyRating`: float (0-1, based on community reviews from solo travelers)
- `diningStyles`: local food, fine dining, street food, kid-friendly restaurants
- `publicTransit`: structured transit signals for planning and routing
  - `nearestStations`: array of `{ type: "bus|metro|tram|train", name, walkingMinutes }`
  - `transitCoverageLevel`: excellent / good / limited / none
  - `soloTransitSafety`: safe / use_caution / avoid_at_night (evening safety assessment for solo travelers)
  - `transitApps`: recommended local transit apps or card systems (e.g., "Rabbit Card", "Oyster")
- `transportAccess`: transit lines, shuttle services, taxi access, parking
- `notes`: local tips, common crowd patterns, safety reminders

---

## Points of Interest (POIs)

- `poiId`: unique identifier
- `name`: POI name
- `category`: attraction, museum, restaurant, park, activity, cultural site, event
- `description`: what makes it notable
- `neighborhoodId`: linked area
- `hours`: opening and closing times, seasonality and closures
- `cost`: free / low / moderate / high, estimated price range
- `accessibility`: stroller-friendly, wheelchair access, kid-friendly, crowd tolerance
- `rating`: reputation score and review summary
- `tags`: searchable keywords including `family-friendly`, `local-favorite`, `hidden-gem`, `hostel-nearby`, `public-transit`, `solo-safe`, `seasonal`, `budget-friendly`
- `isHiddenGem`: boolean (explicit flag for City Expert agent hidden gem queries; distinct from tag for indexed lookup)
- `bestTime`: recommended time of day or season to visit
- `relatedActivities`: activity IDs or themes connected to this POI

---

## Local Insights

- `hiddenGems`: curated small-scale experiences and lesser-known spots
- `touristTraps`: popular but avoidable activities for some travelers
- `doDonts`: cultural etiquette, local norms, basic safety guidance
- `timing`: best hours and days to visit major attractions
- `crowdPatterns`: when neighborhoods are busiest or calmest
- `weatherAdaptations`: how local weather affects plans and what to expect
- `familyNotes`: child-friendly facilities, stroller routes, family dining tips
- `soloNotes`: safe solo exploration areas, recommended meetups, evening safety advice

---

## Seasonal Information

- `weatherPatterns`: monthly temperature and precipitation summaries
- `bestSeasonsByActivity`: ideal time for beaches, festivals, hikes, cultural visits
- `majorEvents`: annual festivals, sporting events, public holidays
- `costVariations`: how prices shift across high/shoulder/off seasons
- `seasonalWarnings`: extreme heat, monsoon, public holidays, closures
- `seasonalRecommendations`: special seasonal activities and appropriate packing notes

