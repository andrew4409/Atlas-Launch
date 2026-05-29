-- ============================================================
-- ATLAS AI — Migration 002: Cities and POIs
-- City Knowledge System data layer
-- Phase 1 MVP
-- ============================================================

-- ============================================================
-- TABLE: cities
-- Source: system/data-models/CITY.md
-- ============================================================

CREATE TABLE cities (
  id                      UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name                    VARCHAR(100) NOT NULL,
  country                 VARCHAR(100) NOT NULL,
  region                  VARCHAR(100),
  coordinates_lat         FLOAT,
  coordinates_lng         FLOAT,
  timezone                VARCHAR(100),
  currency_code           VARCHAR(10),
  language_primary        VARCHAR(50),

  -- Description and tags
  description             TEXT,
  best_for_tags           TEXT[] NOT NULL DEFAULT '{}',

  -- Budget benchmarks (USD/day estimates)
  budget_daily_low        FLOAT,
  budget_daily_mid        FLOAT,
  budget_daily_high       FLOAT,

  -- Safety and general context
  general_safety_notes    TEXT,
  transportation_notes    TEXT,

  -- Seasonal data
  peak_season_months      INTEGER[],       -- e.g. {6,7,8} for June-August
  shoulder_season_months  INTEGER[],
  rainy_season_months     INTEGER[],

  -- Status
  is_active               BOOLEAN NOT NULL DEFAULT TRUE,
  created_at              TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at              TIMESTAMPTZ NOT NULL DEFAULT NOW(),

  UNIQUE (name, country)
);

CREATE INDEX idx_cities_name ON cities(lower(name));
CREATE INDEX idx_cities_country ON cities(lower(country));
CREATE INDEX idx_cities_best_for ON cities USING GIN(best_for_tags);
CREATE INDEX idx_cities_active ON cities(is_active) WHERE is_active = TRUE;

CREATE TRIGGER cities_updated_at
  BEFORE UPDATE ON cities
  FOR EACH ROW EXECUTE FUNCTION set_updated_at();

-- ============================================================
-- TABLE: neighborhoods
-- Sub-areas within a city with traveler-type guidance
-- ============================================================

CREATE TABLE neighborhoods (
  id                      UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  city_id                 UUID NOT NULL REFERENCES cities(id) ON DELETE CASCADE,
  name                    VARCHAR(100) NOT NULL,
  description             TEXT,

  -- Persona guidance
  best_for_tags           TEXT[] NOT NULL DEFAULT '{}',
  avoid_if_tags           TEXT[] NOT NULL DEFAULT '{}',

  -- Practical info
  safety_level            VARCHAR(20) CHECK (safety_level IN ('very_safe', 'safe', 'moderate', 'caution')),
  transport_access        TEXT,
  vibe_notes              TEXT,

  -- Coordinates (center point)
  coordinates_lat         FLOAT,
  coordinates_lng         FLOAT,

  is_active               BOOLEAN NOT NULL DEFAULT TRUE,
  created_at              TIMESTAMPTZ NOT NULL DEFAULT NOW(),

  UNIQUE (city_id, name)
);

CREATE INDEX idx_neighborhoods_city ON neighborhoods(city_id);

-- ============================================================
-- TABLE: pois (Points of Interest)
-- Source: system/data-models/CITY.md, system/agents/CITY_EXPERT.md
-- ============================================================

CREATE TABLE pois (
  id                          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  city_id                     UUID NOT NULL REFERENCES cities(id) ON DELETE CASCADE,
  neighborhood_id             UUID REFERENCES neighborhoods(id) ON DELETE SET NULL,

  -- Identity
  name                        VARCHAR(255) NOT NULL,
  category                    poi_category_enum NOT NULL,
  type                        VARCHAR(100),   -- specific type: 'museum', 'restaurant', 'hiking_trail'
  description                 TEXT,

  -- Location
  address                     TEXT,
  coordinates_lat             FLOAT,
  coordinates_lng             FLOAT,

  -- Practical details
  typical_duration_minutes    INTEGER,
  opening_hours               JSONB,          -- { mon: "09:00-18:00", sun: "closed", notes: "..." }
  booking_required            BOOLEAN NOT NULL DEFAULT FALSE,
  booking_url                 TEXT,

  -- Cost (store both local and USD for budget calculations)
  cost_estimate_usd           FLOAT,
  cost_notes                  VARCHAR(255),   -- 'free on Sundays', 'varies by season'

  -- Community ratings
  community_rating            FLOAT CHECK (community_rating IS NULL OR (community_rating >= 1 AND community_rating <= 5)),
  community_reviews_count     INTEGER NOT NULL DEFAULT 0,

  -- Persona and traveler type tags
  best_for_tags               TEXT[] NOT NULL DEFAULT '{}',   -- ['families', 'solo_travelers', 'foodies']
  avoid_if_tags               TEXT[] NOT NULL DEFAULT '{}',   -- ['claustrophobic', 'mobility_impaired']

  -- Signals (curated manually in Phase 1; crowdsourced in Phase 3+)
  is_tourist_trap             BOOLEAN NOT NULL DEFAULT FALSE,
  is_local_gem                BOOLEAN NOT NULL DEFAULT FALSE,
  is_weather_dependent        BOOLEAN NOT NULL DEFAULT FALSE,
  indoor_backup_poi_id        UUID REFERENCES pois(id) ON DELETE SET NULL,

  -- Accessibility
  accessibility_notes         TEXT,
  wheelchair_accessible       BOOLEAN,
  family_restrooms            BOOLEAN,
  elevator_available          BOOLEAN,

  -- Seasonal context
  best_months                 INTEGER[],      -- {3,4,5,9,10} = spring + fall
  crowd_levels                JSONB,          -- { morning: "low", afternoon: "high", evening: "medium" }

  -- Curator notes (Phase 1 manual intelligence)
  safety_notes                TEXT,
  insider_tips                TEXT,
  recent_changes              TEXT,           -- 'Renovated 2026, new wing opened'

  -- Phase 1 alert (manually curated)
  active_alert                TEXT,           -- 'Closed for renovation until June 15'
  alert_expires_at            DATE,

  -- Status
  is_active                   BOOLEAN NOT NULL DEFAULT TRUE,
  last_verified_at            TIMESTAMPTZ,
  created_at                  TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at                  TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_pois_city ON pois(city_id);
CREATE INDEX idx_pois_category ON pois(category);
CREATE INDEX idx_pois_rating ON pois(community_rating DESC NULLS LAST);
CREATE INDEX idx_pois_best_for ON pois USING GIN(best_for_tags);
CREATE INDEX idx_pois_active ON pois(city_id, is_active) WHERE is_active = TRUE;
CREATE INDEX idx_pois_local_gem ON pois(city_id) WHERE is_local_gem = TRUE;

CREATE TRIGGER pois_updated_at
  BEFORE UPDATE ON pois
  FOR EACH ROW EXECUTE FUNCTION set_updated_at();
