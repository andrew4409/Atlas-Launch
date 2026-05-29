-- ============================================================
-- ATLAS AI — Migration 003: Itineraries
-- Versioned trip plan system — the core of Phase 1
-- Source: system/data-models/ITINERARY.md
-- Source: system/agents/ITINERARY_PLANNER.md
-- ============================================================

-- ============================================================
-- TABLE: itineraries
-- Each row is one VERSION of a trip plan.
-- v1 is the AI-generated draft.
-- v2, v3... are user feedback revisions.
-- All versions of the same trip share a root_itinerary_id.
-- ============================================================

CREATE TABLE itineraries (
  id                          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id                     UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  city_id                     UUID REFERENCES cities(id) ON DELETE SET NULL,

  -- Versioning (see DECISIONS.md — Decision 2)
  version                     INTEGER NOT NULL DEFAULT 1,
  parent_version_id           UUID REFERENCES itineraries(id) ON DELETE SET NULL,
  root_itinerary_id           UUID REFERENCES itineraries(id) ON DELETE SET NULL,
  version_reason              version_reason_enum NOT NULL DEFAULT 'initial_generation',

  -- Trip status
  is_completed                BOOLEAN NOT NULL DEFAULT FALSE,
  is_active                   BOOLEAN NOT NULL DEFAULT FALSE,
  is_archived                 BOOLEAN NOT NULL DEFAULT FALSE,

  -- Destination
  destination_name            VARCHAR(255) NOT NULL,
  destination_region          VARCHAR(100),
  destination_country         VARCHAR(100) NOT NULL,
  destination_lat             FLOAT,
  destination_lng             FLOAT,

  -- Dates
  start_date                  DATE NOT NULL,
  end_date                    DATE NOT NULL,
  duration_days               INTEGER GENERATED ALWAYS AS (end_date - start_date + 1) STORED,
  trip_type                   trip_type_enum,
  primary_goal                trip_goal_enum,
  secondary_goals             TEXT[] NOT NULL DEFAULT '{}',

  -- Party
  party_size                  INTEGER NOT NULL DEFAULT 1 CHECK (party_size >= 1),
  party_composition           party_composition_enum,
  special_context             VARCHAR(255),   -- 'honeymoon', 'anniversary', 'work conference'

  -- Budget (user inputs — stored at generation time)
  budget_total                FLOAT,
  budget_daily                FLOAT,
  budget_accommodation        FLOAT,
  budget_food                 FLOAT,
  budget_activities           FLOAT,
  budget_transport            FLOAT,
  budget_other                FLOAT,
  budget_contingency          FLOAT,
  constraints                 TEXT[] NOT NULL DEFAULT '{}',  -- accessibility, dietary, safety

  -- Persona snapshot at generation time (immutable per version)
  persona_type_snapshot       VARCHAR(100),
  persona_confidence_snapshot FLOAT,
  travel_style_snapshot       travel_style_enum,
  pacing_preference_snapshot  pacing_preference_enum,
  budget_range_snapshot       budget_range_enum,
  interests_snapshot          TEXT[] NOT NULL DEFAULT '{}',

  -- Budget summary (computed at generation time)
  budget_estimated_total      FLOAT,
  budget_estimated_daily_avg  FLOAT,
  budget_actual_total         FLOAT,          -- filled in post-trip
  budget_actual_daily_avg     FLOAT,          -- filled in post-trip

  -- Sharing
  is_shareable                BOOLEAN NOT NULL DEFAULT FALSE,
  share_token                 VARCHAR(64) UNIQUE,

  -- Post-trip feedback
  overall_satisfaction        FLOAT CHECK (overall_satisfaction IS NULL OR (overall_satisfaction >= 1 AND overall_satisfaction <= 5)),
  would_follow_again          BOOLEAN,
  what_went_well              TEXT,
  what_could_improve          TEXT,
  feedback_timestamp          TIMESTAMPTZ,
  activities_completed_count  INTEGER,
  user_posted_experience      BOOLEAN NOT NULL DEFAULT FALSE,

  -- Metadata
  created_at                  TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at                  TIMESTAMPTZ NOT NULL DEFAULT NOW(),

  CONSTRAINT dates_valid CHECK (end_date >= start_date)
);

CREATE INDEX idx_itineraries_user ON itineraries(user_id);
CREATE INDEX idx_itineraries_root ON itineraries(root_itinerary_id);
CREATE INDEX idx_itineraries_city ON itineraries(city_id);
CREATE INDEX idx_itineraries_dates ON itineraries(user_id, start_date);
CREATE INDEX idx_itineraries_active ON itineraries(user_id, is_active) WHERE is_active = TRUE;
CREATE INDEX idx_itineraries_share_token ON itineraries(share_token) WHERE share_token IS NOT NULL;

CREATE TRIGGER itineraries_updated_at
  BEFORE UPDATE ON itineraries
  FOR EACH ROW EXECUTE FUNCTION set_updated_at();

-- ============================================================
-- TABLE: itinerary_days
-- One row per day in a trip version.
-- ============================================================

CREATE TABLE itinerary_days (
  id                      UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  itinerary_id            UUID NOT NULL REFERENCES itineraries(id) ON DELETE CASCADE,

  day_number              INTEGER NOT NULL CHECK (day_number >= 1),
  date                    DATE NOT NULL,
  theme                   VARCHAR(100),       -- 'Beach Day', 'Cultural Exploration', 'Rest & Relax'

  -- Local context (curated or fetched at generation time)
  weather_forecast        TEXT,
  sunrise_time            TIME,
  sunset_time             TIME,
  local_events            TEXT[] NOT NULL DEFAULT '{}',
  crowd_level_prediction  VARCHAR(20) CHECK (crowd_level_prediction IN ('low', 'moderate', 'high', 'very_high')),
  safety_notes            TEXT,

  daily_notes             TEXT,               -- editor/curator notes for this day
  created_at              TIMESTAMPTZ NOT NULL DEFAULT NOW(),

  UNIQUE (itinerary_id, day_number)
);

CREATE INDEX idx_days_itinerary ON itinerary_days(itinerary_id);

-- ============================================================
-- TABLE: itinerary_activities
-- Individual activity slots within a day.
-- Source: ITINERARY.md activity object + ITINERARY_PLANNER.md scoring
-- ============================================================

CREATE TABLE itinerary_activities (
  id                              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  itinerary_id                    UUID NOT NULL REFERENCES itineraries(id) ON DELETE CASCADE,
  day_id                          UUID NOT NULL REFERENCES itinerary_days(id) ON DELETE CASCADE,
  poi_id                          UUID REFERENCES pois(id) ON DELETE SET NULL,

  -- Ordering within the day
  sequence_order                  INTEGER NOT NULL DEFAULT 0,

  -- Timing
  time_slot                       VARCHAR(20) CHECK (time_slot IN ('morning', 'afternoon', 'evening', 'flexible')),
  start_time                      TIME,
  duration_minutes                INTEGER CHECK (duration_minutes IS NULL OR duration_minutes > 0),

  -- Identity
  name                            VARCHAR(255) NOT NULL,
  category                        poi_category_enum,
  type                            VARCHAR(100),           -- 'museum', 'restaurant', 'hiking'

  -- Location (denormalized from POI for offline access)
  location_name                   VARCHAR(255),
  location_address                TEXT,
  location_lat                    FLOAT,
  location_lng                    FLOAT,
  neighborhood                    VARCHAR(100),

  -- Flexibility and booking status
  is_flexible                     BOOLEAN NOT NULL DEFAULT TRUE,
  is_booked                       BOOLEAN NOT NULL DEFAULT FALSE,
  booking_url                     TEXT,
  booking_id                      VARCHAR(100),           -- external booking reference

  -- Personalization (from ITINERARY_PLANNER scoring)
  rationale                       TEXT,                   -- "Highly rated by solo travelers who enjoy local cuisine"
  relevance_score                 FLOAT CHECK (relevance_score IS NULL OR (relevance_score >= 0 AND relevance_score <= 1)),
  community_rating                FLOAT CHECK (community_rating IS NULL OR (community_rating >= 1 AND community_rating <= 5)),
  community_reviews_count         INTEGER NOT NULL DEFAULT 0,
  best_for_tags                   TEXT[] NOT NULL DEFAULT '{}',

  -- Logistics
  cost_estimate                   FLOAT,
  travel_time_from_previous_minutes INTEGER CHECK (travel_time_from_previous_minutes IS NULL OR travel_time_from_previous_minutes >= 0),
  accessibility_notes             TEXT,
  is_weather_dependent            BOOLEAN NOT NULL DEFAULT FALSE,

  -- Community signals
  posted_warnings                 TEXT[] NOT NULL DEFAULT '{}',
  is_tourist_trap                 BOOLEAN NOT NULL DEFAULT FALSE,
  is_local_gem                    BOOLEAN NOT NULL DEFAULT FALSE,

  -- Post-trip user feedback
  user_rating                     FLOAT CHECK (user_rating IS NULL OR (user_rating >= 1 AND user_rating <= 5)),
  user_notes                      TEXT,
  did_user_do_this                BOOLEAN,

  created_at                      TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_activities_itinerary ON itinerary_activities(itinerary_id);
CREATE INDEX idx_activities_day ON itinerary_activities(day_id, sequence_order);
CREATE INDEX idx_activities_poi ON itinerary_activities(poi_id) WHERE poi_id IS NOT NULL;

-- ============================================================
-- TABLE: itinerary_accommodations
-- ============================================================

CREATE TABLE itinerary_accommodations (
  id                      UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  itinerary_id            UUID NOT NULL REFERENCES itineraries(id) ON DELETE CASCADE,

  name                    VARCHAR(255) NOT NULL,
  type                    VARCHAR(50),        -- 'hotel', 'hostel', 'airbnb', 'resort', 'boutique'
  check_in_date           DATE NOT NULL,
  check_out_date          DATE NOT NULL,
  nights                  INTEGER GENERATED ALWAYS AS (check_out_date - check_in_date) STORED,

  -- Location
  address                 TEXT,
  neighborhood            VARCHAR(100),
  coordinates_lat         FLOAT,
  coordinates_lng         FLOAT,

  -- Cost
  cost_per_night          FLOAT,
  total_cost              FLOAT,

  -- Ratings
  community_rating        FLOAT CHECK (community_rating IS NULL OR (community_rating >= 1 AND community_rating <= 5)),
  best_for_tags           TEXT[] NOT NULL DEFAULT '{}',

  -- Booking
  booking_url             TEXT,
  is_booked               BOOLEAN NOT NULL DEFAULT FALSE,
  accessibility_features  TEXT[] NOT NULL DEFAULT '{}',

  -- Post-trip
  user_rating             FLOAT CHECK (user_rating IS NULL OR (user_rating >= 1 AND user_rating <= 5)),

  created_at              TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_accommodations_itinerary ON itinerary_accommodations(itinerary_id);

-- ============================================================
-- TABLE: itinerary_transportation
-- Inter-city or major transit segments
-- ============================================================

CREATE TABLE itinerary_transportation (
  id                      UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  itinerary_id            UUID NOT NULL REFERENCES itineraries(id) ON DELETE CASCADE,

  transport_type          VARCHAR(50) NOT NULL, -- 'flight', 'train', 'bus', 'car_rental', 'taxi', 'public_transit'
  from_location           VARCHAR(255) NOT NULL,
  to_location             VARCHAR(255) NOT NULL,
  departure_date          DATE,
  departure_time          TIME,
  arrival_time            TIME,
  duration_minutes        INTEGER,
  cost                    FLOAT,
  booking_url             TEXT,
  is_booked               BOOLEAN NOT NULL DEFAULT FALSE,
  confirmation_number     VARCHAR(100),

  created_at              TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_transportation_itinerary ON itinerary_transportation(itinerary_id);

-- ============================================================
-- TABLE: itinerary_adaptation_log
-- Records why each version was created (Phase 3+ active use;
-- populated from Phase 1 for user_feedback and user_edit reasons)
-- ============================================================

CREATE TABLE itinerary_adaptation_log (
  id                      UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  itinerary_id            UUID NOT NULL REFERENCES itineraries(id) ON DELETE CASCADE,

  triggered_at            TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  trigger_type            VARCHAR(50) NOT NULL, -- 'weather', 'delay', 'user_request', 'crowd_alert', 'user_feedback'
  trigger_description     TEXT,
  change_summary          TEXT,                 -- human-readable: "Moved hiking from Day 2 to Day 4"
  previous_version_id     UUID REFERENCES itineraries(id),
  new_version_id          UUID REFERENCES itineraries(id)
);

CREATE INDEX idx_adaptation_itinerary ON itinerary_adaptation_log(itinerary_id);
