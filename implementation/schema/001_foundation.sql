-- ============================================================
-- ATLAS AI — Migration 001: Foundation
-- Enums + Users table
-- Phase 1 MVP
-- ============================================================

-- Enable UUID generation
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- ============================================================
-- ENUMS
-- ============================================================

CREATE TYPE travel_style_enum AS ENUM (
  'luxury', 'budget', 'adventure', 'relaxed', 'balanced'
);

CREATE TYPE pacing_preference_enum AS ENUM (
  'packed', 'mixed', 'very_relaxed', 'flexible'
);

CREATE TYPE budget_range_enum AS ENUM (
  'low', 'mid', 'mid_high', 'luxury', 'very_flexible'
);

CREATE TYPE group_type_enum AS ENUM (
  'solo', 'couple', 'small_group', 'family_small', 'family_large'
);

CREATE TYPE risk_tolerance_enum AS ENUM (
  'very_safe', 'moderately_safe', 'adventurous', 'thrill_seeker'
);

CREATE TYPE accommodation_pref_enum AS ENUM (
  'hostels', 'budget_hotel', 'mid_hotel', 'boutique', 'luxury', 'airbnb', 'vary_by_trip'
);

CREATE TYPE transportation_tolerance_enum AS ENUM (
  'prefers_direct', 'flexible', 'adventurous_local'
);

CREATE TYPE social_level_enum AS ENUM (
  'introvert', 'ambivert', 'extrovert', 'very_social'
);

CREATE TYPE privacy_level_enum AS ENUM (
  'public', 'friends_only', 'private'
);

CREATE TYPE subscription_tier_enum AS ENUM (
  'free', 'premium', 'pro'
);

CREATE TYPE party_composition_enum AS ENUM (
  'solo',
  'couple',
  'small_group_2_3',
  'friend_group_4plus',
  'family_young_kids',
  'family_older_kids',
  'family_mixed',
  'multi_generation'
);

CREATE TYPE trip_type_enum AS ENUM (
  'same_day', 'weekend', 'week', 'multi_week', 'open_ended'
);

CREATE TYPE trip_goal_enum AS ENUM (
  'discover', 'rest', 'adventure', 'culture', 'food',
  'business', 'wellness', 'family', 'romance', 'mixed'
);

CREATE TYPE version_reason_enum AS ENUM (
  'initial_generation', 'user_feedback', 'user_edit',
  'auto_adaptation', 'post_trip_update'
);

CREATE TYPE poi_category_enum AS ENUM (
  'attraction', 'dining', 'accommodation', 'transport',
  'adventure', 'cultural', 'wellness', 'shopping',
  'nightlife', 'family', 'outdoor', 'services'
);

CREATE TYPE post_type_enum AS ENUM (
  'tip', 'warning', 'review', 'photo', 'general', 'hidden_gem', 'scam_alert'
);

-- ============================================================
-- UTILITY: auto-updated updated_at trigger
-- ============================================================

CREATE OR REPLACE FUNCTION set_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- ============================================================
-- TABLE: users
-- Source: system/data-models/USER.md
-- ============================================================

CREATE TABLE users (
  id                          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  email                       VARCHAR(255) UNIQUE NOT NULL,
  username                    VARCHAR(30) UNIQUE NOT NULL,
  password_hash               VARCHAR(255) NOT NULL,
  created_at                  TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at                  TIMESTAMPTZ NOT NULL DEFAULT NOW(),

  -- Profile
  first_name                  VARCHAR(100),
  last_name                   VARCHAR(100),
  bio                         VARCHAR(500),
  profile_photo_url           TEXT,
  date_of_birth               DATE,

  -- Travel Identity (core persona — frequently queried, full columns)
  travel_style                travel_style_enum,
  pacing_preference           pacing_preference_enum,
  budget_range                budget_range_enum,
  group_type                  group_type_enum,
  interests                   TEXT[] NOT NULL DEFAULT '{}',
  risk_tolerance              risk_tolerance_enum,
  accommodation_preference    accommodation_pref_enum,
  transportation_tolerance    transportation_tolerance_enum,
  social_level                social_level_enum,
  detected_persona_type       VARCHAR(100),
  persona_confidence          FLOAT CHECK (persona_confidence IS NULL OR (persona_confidence >= 0 AND persona_confidence <= 1)),

  -- Embedding vector (Phase 2+ — stored as NULL in Phase 1)
  -- Added via ALTER TABLE in migration 005 after pgvector is enabled:
  -- identity_vector vector(1536)

  -- Preferences
  accessibility_needs         TEXT[] NOT NULL DEFAULT '{}',
  dietary_restrictions        TEXT[] NOT NULL DEFAULT '{}',
  religious_cultural_considerations TEXT[] NOT NULL DEFAULT '{}',
  languages_spoken            TEXT[] NOT NULL DEFAULT '{}',
  preferred_climate           VARCHAR(50),
  max_travel_time_per_day     INTEGER CHECK (max_travel_time_per_day IS NULL OR max_travel_time_per_day > 0),
  currency_preference         VARCHAR(10) NOT NULL DEFAULT 'USD',
  timezone_home               VARCHAR(100),

  -- Behavioral tracking (auto-updated after trip completion)
  total_trips_planned         INTEGER NOT NULL DEFAULT 0,
  total_trips_completed       INTEGER NOT NULL DEFAULT 0,
  average_trip_duration_days  FLOAT,
  average_trip_budget         FLOAT,
  preferred_destinations      TEXT[] NOT NULL DEFAULT '{}',
  preferred_activity_types    TEXT[] NOT NULL DEFAULT '{}',
  average_satisfaction_rating FLOAT CHECK (average_satisfaction_rating IS NULL OR (average_satisfaction_rating >= 1 AND average_satisfaction_rating <= 5)),

  -- Community engagement
  community_karma_score       INTEGER NOT NULL DEFAULT 0,
  total_posts_created         INTEGER NOT NULL DEFAULT 0,
  total_reviews_written       INTEGER NOT NULL DEFAULT 0,
  total_tips_shared           INTEGER NOT NULL DEFAULT 0,
  is_verified_traveler        BOOLEAN NOT NULL DEFAULT FALSE,
  verification_method         VARCHAR(50),

  -- Account settings
  privacy_level               privacy_level_enum NOT NULL DEFAULT 'public',
  allow_profile_in_traveler_feed  BOOLEAN NOT NULL DEFAULT TRUE,
  allow_posts_in_community        BOOLEAN NOT NULL DEFAULT TRUE,
  allow_similarity_matching       BOOLEAN NOT NULL DEFAULT TRUE,
  push_notifications_enabled      BOOLEAN NOT NULL DEFAULT TRUE,
  email_on_recommendations        BOOLEAN NOT NULL DEFAULT TRUE,
  email_on_community_responses    BOOLEAN NOT NULL DEFAULT TRUE,
  two_factor_enabled          BOOLEAN NOT NULL DEFAULT FALSE,

  -- Subscription
  subscription_tier           subscription_tier_enum NOT NULL DEFAULT 'free',
  subscription_start_date     DATE,
  subscription_end_date       DATE,

  CONSTRAINT username_format CHECK (username ~ '^[a-zA-Z0-9_]{3,30}$'),
  CONSTRAINT interests_count CHECK (array_length(interests, 1) IS NULL OR (array_length(interests, 1) >= 0 AND array_length(interests, 1) <= 10))
);

CREATE UNIQUE INDEX idx_users_email ON users(lower(email));
CREATE UNIQUE INDEX idx_users_username ON users(lower(username));
CREATE INDEX idx_users_persona ON users(detected_persona_type);
CREATE INDEX idx_users_travel_style ON users(travel_style);
CREATE INDEX idx_users_karma ON users(community_karma_score DESC);
CREATE INDEX idx_users_verified ON users(is_verified_traveler) WHERE is_verified_traveler = TRUE;

CREATE TRIGGER users_updated_at
  BEFORE UPDATE ON users
  FOR EACH ROW EXECUTE FUNCTION set_updated_at();

-- ============================================================
-- TABLE: user_saved_items
-- Bookmarks for POIs, posts, itineraries
-- ============================================================

CREATE TYPE saved_item_type_enum AS ENUM ('poi', 'community_post', 'itinerary', 'guide');

CREATE TABLE user_saved_items (
  id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id     UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  item_type   saved_item_type_enum NOT NULL,
  item_id     UUID NOT NULL,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW(),

  UNIQUE (user_id, item_type, item_id)
);

CREATE INDEX idx_saved_items_user ON user_saved_items(user_id);
CREATE INDEX idx_saved_items_item ON user_saved_items(item_type, item_id);
