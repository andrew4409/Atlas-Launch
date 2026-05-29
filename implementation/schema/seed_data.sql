-- ============================================================
-- ATLAS AI — Seed Data
-- Initial city and POI data for Phase 1 launch
-- Source: simulation/SAMPLE_DATA.md
-- ============================================================
-- Run AFTER all migration files (001–004).
-- This is the minimum viable city dataset for Phase 1 testing.
-- Expand POIs before production launch (target: 20-30 per city).
-- ============================================================

BEGIN;

-- ============================================================
-- CITIES
-- ============================================================

INSERT INTO cities (id, name, country, region, coordinates_lat, coordinates_lng, timezone, currency_code, language_primary, description, best_for_tags, budget_daily_low, budget_daily_mid, budget_daily_high, general_safety_notes, transportation_notes, peak_season_months, shoulder_season_months)
VALUES
  (
    'a1000000-0000-0000-0000-000000000001',
    'Barcelona', 'Spain', 'Catalonia', 41.3851, 2.1734,
    'Europe/Madrid', 'EUR', 'Spanish/Catalan',
    'A vibrant coastal city famous for Gaudí architecture, beach life, and world-class food.',
    ARRAY['culture', 'solo_travelers', 'couples', 'foodies', 'architecture'],
    60, 120, 250,
    'Generally safe. Watch for pickpockets in tourist areas (Las Ramblas, metro). Avoid isolated areas late at night.',
    'Metro is excellent. Avoid unlicensed taxis near airport.',
    ARRAY[6,7,8], ARRAY[4,5,9,10]
  ),
  (
    'a1000000-0000-0000-0000-000000000002',
    'Tokyo', 'Japan', 'Kanto', 35.6762, 139.6503,
    'Asia/Tokyo', 'JPY', 'Japanese',
    'A hyper-organized megacity blending ancient temples with neon-lit modernity.',
    ARRAY['culture', 'foodies', 'solo_travelers', 'adventure', 'technology'],
    80, 150, 400,
    'Extremely safe by global standards. Low crime rate. Follow local etiquette.',
    'Subway and rail network is world-class. Buy a Suica card. Taxis expensive.',
    ARRAY[3,4,10,11], ARRAY[5,6,9]
  ),
  (
    'a1000000-0000-0000-0000-000000000003',
    'Clearwater', 'United States', 'Florida', 27.9659, -82.8001,
    'America/New_York', 'USD', 'English',
    'A beach resort city with calm Gulf waters, white sand, and family-friendly amenities.',
    ARRAY['families', 'beach_lovers', 'relaxation', 'couples'],
    80, 160, 350,
    'Safe tourist area. Sun protection essential. Riptide awareness near open water.',
    'Car rental recommended. Limited public transit. Uber available.',
    ARRAY[3,4,5,6,7,8], ARRAY[9,10,11]
  ),
  (
    'a1000000-0000-0000-0000-000000000004',
    'Chiang Mai', 'Thailand', 'Northern Thailand', 18.7883, 98.9853,
    'Asia/Bangkok', 'THB', 'Thai',
    'A cultural hub in northern Thailand with temples, night markets, and jungle adventure.',
    ARRAY['solo_travelers', 'backpackers', 'culture', 'adventure', 'foodies', 'digital_nomads'],
    25, 60, 150,
    'Generally safe. Scooter accidents common for unprepared riders. Respect temple dress codes.',
    'Songthaews (red trucks) are cheap and local. Grab app for private rides. Bike rentals popular.',
    ARRAY[11,12,1,2], ARRAY[3,10]
  ),
  (
    'a1000000-0000-0000-0000-000000000005',
    'Santorini', 'Greece', 'Cyclades', 36.3932, 25.4615,
    'Europe/Athens', 'EUR', 'Greek',
    'An iconic volcanic island famous for caldera views, white-washed villages, and sunset dining.',
    ARRAY['couples', 'luxury', 'romance', 'photography', 'foodies'],
    100, 200, 600,
    'Very safe. Steep paths in Oia and Fira — challenging for mobility-impaired visitors.',
    'ATV/moped rentals popular but require care on narrow roads. Ferry connections to other islands.',
    ARRAY[6,7,8], ARRAY[5,9]
  );

-- ============================================================
-- NEIGHBORHOODS
-- ============================================================

INSERT INTO neighborhoods (city_id, name, description, best_for_tags, avoid_if_tags, safety_level, transport_access, vibe_notes, coordinates_lat, coordinates_lng)
VALUES
  -- Barcelona
  ('a1000000-0000-0000-0000-000000000001', 'Gothic Quarter', 'Oldest district with narrow medieval streets, bars, and boutiques.', ARRAY['solo_travelers','culture','nightlife'], ARRAY['claustrophobic'], 'moderate', 'Central metro access (Jaume I). Very walkable.', 'Historic, touristy, energetic day and night.', 41.3833, 2.1769),
  ('a1000000-0000-0000-0000-000000000001', 'Eixample', 'Modernist grid district with Gaudí buildings, upscale dining, and LGBTQ+ scene.', ARRAY['couples','foodies','architecture'], ARRAY[], 'very_safe', 'Multiple metro lines. Excellent for cycling.', 'Upscale, walkable, cosmopolitan.', 41.3944, 2.1610),
  ('a1000000-0000-0000-0000-000000000001', 'Barceloneta', 'Beachfront neighborhood with seafood restaurants and beach bars.', ARRAY['beach_lovers','solo_travelers','families'], ARRAY[], 'moderate', 'Metro (Barceloneta). Beach access by foot.', 'Touristy, fun, good for beach days.', 41.3797, 2.1895),
  -- Tokyo
  ('a1000000-0000-0000-0000-000000000002', 'Shinjuku', 'Major hub with skyscrapers, entertainment, and the famous Kabukicho nightlife area.', ARRAY['nightlife','solo_travelers','foodies'], ARRAY[], 'safe', 'Major JR and metro hub.', 'Always busy. Incredible variety. Golden Gai for bars.', 35.6938, 139.7034),
  ('a1000000-0000-0000-0000-000000000002', 'Asakusa', 'Traditional district with Senso-ji Temple, rickshaws, and craft shops.', ARRAY['culture','families','photography'], ARRAY[], 'very_safe', 'Asakusa station (multiple lines).', 'Old Tokyo atmosphere. Quieter than central districts.', 35.7148, 139.7967),
  ('a1000000-0000-0000-0000-000000000002', 'Shibuya', 'Youth culture hub with the famous crossing, trendy shops, and nightlife.', ARRAY['solo_travelers','shopping','nightlife'], ARRAY[], 'very_safe', 'Shibuya station (major hub).', 'Energetic, young crowd, iconic.', 35.6612, 139.7010),
  -- Chiang Mai
  ('a1000000-0000-0000-0000-000000000004', 'Old City', 'Walled historic center with temples, guesthouses, and Sunday Walking Street.', ARRAY['backpackers','culture','solo_travelers'], ARRAY[], 'safe', 'Songthaews circle the moat. Walkable within.', 'Calm during day, lively at night. Best base for first-timers.', 18.7882, 98.9853),
  ('a1000000-0000-0000-0000-000000000004', 'Nimman', 'Trendy area with cafes, co-working spaces, and boutique restaurants.', ARRAY['digital_nomads','foodies','couples'], ARRAY[], 'very_safe', 'Grab or bike. 10 min from Old City.', 'Modern, hipster, quiet evenings.', 18.7997, 98.9669);

-- ============================================================
-- POIs — Barcelona (sample set)
-- ============================================================

INSERT INTO pois (city_id, name, category, type, description, typical_duration_minutes, cost_estimate_usd, community_rating, community_reviews_count, best_for_tags, is_local_gem, is_weather_dependent, accessibility_notes, insider_tips, safety_notes)
VALUES
  ('a1000000-0000-0000-0000-000000000001', 'Sagrada Família', 'cultural', 'cathedral', 'Gaudí''s unfinished masterpiece. The most visited monument in Spain.', 120, 30, 4.8, 0, ARRAY['culture','architecture','photography','everyone'], false, false, 'Elevator available to towers. Uneven floors.', 'Book tickets 2+ weeks ahead. Morning light on Nativity façade is best.', 'Tourist area — watch bags.'),
  ('a1000000-0000-0000-0000-000000000001', 'Park Güell', 'outdoor', 'park', 'Mosaic terraces and gardens designed by Gaudí with panoramic city views.', 90, 12, 4.5, 0, ARRAY['couples','photography','culture'], false, false, 'Steep paths. Not stroller-friendly in all areas.', 'Monumental zone requires timed ticket. Free areas outside are great too.', null),
  ('a1000000-0000-0000-0000-000000000001', 'Barceloneta Beach', 'outdoor', 'beach', 'The main city beach — sandy, busy, and lined with chiringuitos (beach bars).', 180, 0, 4.1, 0, ARRAY['beach_lovers','solo_travelers','families'], false, true, 'Accessible boardwalk. Family-friendly zones.', 'Weekday mornings are quieter. Avoid valuables on the sand.', 'Pickpockets active near the beach. Keep bags closed.'),
  ('a1000000-0000-0000-0000-000000000001', 'La Boqueria Market', 'dining', 'market', 'Iconic covered market off Las Ramblas with fruit, seafood, and local produce.', 60, 15, 3.9, 0, ARRAY['foodies','photography'], true, false, 'Wheelchair accessible main aisles.', 'Go before 10am for authentic experience. Lunch counters inside are great.', 'Very crowded at peak. Watch for tourist-trap pricing on smoothies near entrance.'),
  ('a1000000-0000-0000-0000-000000000001', 'Gothic Quarter Walking Tour', 'cultural', 'walking_tour', 'Self-guided or guided walk through Barcelona''s 2000-year-old historic core.', 120, 5, 4.6, 0, ARRAY['culture','solo_travelers','couples','history'], false, false, null, 'Free walking tours depart daily from Plaça Reial at 11am.', null);

-- ============================================================
-- POIs — Chiang Mai (sample set)
-- ============================================================

INSERT INTO pois (city_id, name, category, type, description, typical_duration_minutes, cost_estimate_usd, community_rating, community_reviews_count, best_for_tags, is_local_gem, is_weather_dependent, accessibility_notes, insider_tips, safety_notes)
VALUES
  ('a1000000-0000-0000-0000-000000000004', 'Wat Phra Singh', 'cultural', 'temple', 'The most revered temple in Chiang Mai, housing an important Buddha image.', 60, 2, 4.7, 0, ARRAY['culture','photography','solo_travelers','backpackers'], false, false, 'Steps to main hall. Ramp available.', 'Cover shoulders and knees — rental sarongs available at gate for $1.', null),
  ('a1000000-0000-0000-0000-000000000004', 'Sunday Walking Street', 'shopping', 'night_market', 'Weekly street market on Wualai Road with handicrafts, food, and street performances.', 120, 10, 4.6, 0, ARRAY['backpackers','foodies','solo_travelers','shopping'], false, false, 'Flat street. Accessible.', 'Arrives 5pm. Come hungry — the mango sticky rice stalls are at the south end.', null),
  ('a1000000-0000-0000-0000-000000000004', 'Thai Cooking Class', 'cultural', 'class', 'Learn to cook 4-5 classic Thai dishes with a local chef. Usually includes market tour.', 240, 30, 4.9, 0, ARRAY['foodies','solo_travelers','couples','backpackers'], true, false, null, 'Book ahead. Morning classes include fresh market visit. Evening classes more social.', null),
  ('a1000000-0000-0000-0000-000000000004', 'Doi Suthep Temple', 'cultural', 'temple', 'Sacred temple on a mountain above the city with stunning valley views.', 90, 5, 4.8, 0, ARRAY['culture','photography','families','adventure'], false, true, '306 steps (or elevator for $1). Not suitable for limited mobility.', 'Go early morning to avoid tour groups. Songthaew from Old City gate is cheapest transport.', null),
  ('a1000000-0000-0000-0000-000000000004', 'Nimman Neighborhood Café Crawl', 'dining', 'neighborhood', 'Explore Nimman''s dense café scene — some of the best specialty coffee in Southeast Asia.', 180, 12, 4.5, 0, ARRAY['digital_nomads','foodies','solo_travelers'], true, false, 'Flat, accessible streets.', 'Ristr8to and Ponganes are local favorites. Also check Nimman Soi 7 for cozy spots.', null);

-- ============================================================
-- POIs — Clearwater (sample set)
-- ============================================================

INSERT INTO pois (city_id, name, category, type, description, typical_duration_minutes, cost_estimate_usd, community_rating, community_reviews_count, best_for_tags, is_local_gem, is_weather_dependent, accessibility_notes, insider_tips, safety_notes)
VALUES
  ('a1000000-0000-0000-0000-000000000003', 'Clearwater Beach', 'outdoor', 'beach', 'Consistently ranked among America''s best beaches. White sand, calm Gulf water.', 240, 0, 4.9, 0, ARRAY['families','couples','beach_lovers','relaxation'], false, true, 'Wide, flat boardwalk. Wheelchair accessible beach mats available.', 'Pier 60 at sunset is magical. Jellyfish season July-August — check flags.', 'Lifeguards on duty 9am-4:30pm. Obey flag warnings.'),
  ('a1000000-0000-0000-0000-000000000003', 'Clearwater Marine Aquarium', 'family', 'aquarium', 'Home of Winter the dolphin (Dolphin Tale movie). Interactive exhibits and dolphin shows.', 150, 28, 4.6, 0, ARRAY['families','children'], false, false, 'Fully ADA accessible. Stroller-friendly throughout.', 'Book online to skip lines. Arrive at opening — shows fill up fast.', null),
  ('a1000000-0000-0000-0000-000000000003', 'Dolphin Watching Boat Tour', 'outdoor', 'boat_tour', 'Guided tours to spot wild dolphins in the Gulf with captain narration.', 120, 35, 4.7, 0, ARRAY['families','couples','wildlife'], false, true, 'Some boats have accessible boarding. Ask in advance.', 'Morning tours have best dolphin activity. Sunset tours are romantic for couples.', 'Life jackets provided. Check weather before booking.'),
  ('a1000000-0000-0000-0000-000000000003', 'Caladesi Island State Park', 'outdoor', 'island_park', 'Pristine undeveloped barrier island accessible only by ferry or kayak. No crowds.', 300, 18, 4.9, 0, ARRAY['nature_lovers','families','adventure'], true, true, 'Ferry has limited accessibility. Sandy trail walking required.', 'Ferry departs Honeymoon Island. Bring snorkeling gear — water is clear.', null);

-- ============================================================
-- POIs — Tokyo (sample set)
-- ============================================================

INSERT INTO pois (city_id, name, category, type, description, typical_duration_minutes, cost_estimate_usd, community_rating, community_reviews_count, best_for_tags, is_local_gem, is_weather_dependent, accessibility_notes, insider_tips, safety_notes)
VALUES
  ('a1000000-0000-0000-0000-000000000002', 'Senso-ji Temple', 'cultural', 'temple', 'Tokyo''s oldest and most visited temple. Nakamise shopping street leads to the main hall.', 90, 0, 4.6, 0, ARRAY['culture','photography','families','everyone'], false, false, 'Accessible paths. Busy on weekends.', 'Visit before 8am for empty shots. Fortune slips (omikuji) are a fun tradition.', null),
  ('a1000000-0000-0000-0000-000000000002', 'Shibuya Crossing', 'attraction', 'landmark', 'The world''s busiest pedestrian crossing. Best viewed from Starbucks above or Shibuya Sky.', 30, 0, 4.4, 0, ARRAY['photography','solo_travelers','everyone'], false, false, null, 'Walk it during rush hour for the full experience. Shibuya Sky observation deck is nearby.', null),
  ('a1000000-0000-0000-0000-000000000002', 'Tsukiji Outer Market', 'dining', 'market', 'The world''s most famous seafood market area. Outer market still open daily for breakfast/lunch.', 90, 20, 4.7, 0, ARRAY['foodies','solo_travelers','couples'], false, false, 'Flat, accessible. Can get crowded.', 'Go 7-11am for freshest sushi breakfast. Tamagoyaki (egg) stalls are a must-try.', null),
  ('a1000000-0000-0000-0000-000000000002', 'Golden Gai Bars', 'nightlife', 'bar_district', 'Labyrinth of tiny 6-person bars in Shinjuku. Each bar has its own theme and crowd.', 180, 20, 4.8, 0, ARRAY['solo_travelers','nightlife','culture'], true, false, 'Very narrow lanes. Not wheelchair accessible.', 'Go after 9pm. Don''t photograph interiors without asking. No cover at most bars.', null);

COMMIT;
