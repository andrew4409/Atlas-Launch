-- ============================================================
-- ATLAS AI — Migration 004: Community Layer
-- Posts, POI reviews, user connections
-- Source: system/data-models/EXPERIENCE.md
-- Source: system/modules/COMMUNITY_TRUST_PLATFORM.md
-- ============================================================

-- ============================================================
-- TABLE: community_posts
-- Traveler tips, warnings, photos, general experiences.
-- Phase 1: manually moderated before surfacing.
-- Phase 2+: similarity trust weighting activated.
-- ============================================================

CREATE TABLE community_posts (
  id                      UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id                 UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,

  -- Association (at least one of these should be set)
  city_id                 UUID REFERENCES cities(id) ON DELETE SET NULL,
  poi_id                  UUID REFERENCES pois(id) ON DELETE SET NULL,
  itinerary_id            UUID REFERENCES itineraries(id) ON DELETE SET NULL,

  post_type               post_type_enum NOT NULL DEFAULT 'general',
  content                 TEXT NOT NULL CHECK (char_length(content) > 0 AND char_length(content) <= 2000),
  media_urls              TEXT[] NOT NULL DEFAULT '{}',
  tags                    TEXT[] NOT NULL DEFAULT '{}',

  -- Privacy
  is_anonymous            BOOLEAN NOT NULL DEFAULT FALSE,

  -- Trust metadata (Phase 1: simple; Phase 2+: similarity-weighted)
  trust_weight            FLOAT NOT NULL DEFAULT 1.0 CHECK (trust_weight >= 0 AND trust_weight <= 2.0),
  author_karma_at_post    INTEGER,            -- snapshot of karma at posting time

  -- Engagement
  upvotes                 INTEGER NOT NULL DEFAULT 0,
  helpful_marks           INTEGER NOT NULL DEFAULT 0,

  -- Moderation (Phase 1: manual queue)
  is_moderated            BOOLEAN NOT NULL DEFAULT FALSE,
  is_visible              BOOLEAN NOT NULL DEFAULT FALSE,  -- false until moderated
  moderated_at            TIMESTAMPTZ,
  moderated_by_user_id    UUID REFERENCES users(id) ON DELETE SET NULL,
  moderation_notes        TEXT,

  -- For time-sensitive posts (scam alerts, closures)
  expires_at              DATE,

  created_at              TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at              TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_posts_user ON community_posts(user_id);
CREATE INDEX idx_posts_city ON community_posts(city_id) WHERE city_id IS NOT NULL;
CREATE INDEX idx_posts_poi ON community_posts(poi_id) WHERE poi_id IS NOT NULL;
CREATE INDEX idx_posts_visible ON community_posts(city_id, is_visible, created_at DESC) WHERE is_visible = TRUE;
CREATE INDEX idx_posts_type ON community_posts(post_type, city_id);
CREATE INDEX idx_posts_tags ON community_posts USING GIN(tags);

CREATE TRIGGER posts_updated_at
  BEFORE UPDATE ON community_posts
  FOR EACH ROW EXECUTE FUNCTION set_updated_at();

-- ============================================================
-- TABLE: poi_reviews
-- Structured reviews on specific POIs, linked to a trip visit.
-- These feed community_rating on the pois table.
-- ============================================================

CREATE TABLE poi_reviews (
  id                      UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  poi_id                  UUID NOT NULL REFERENCES pois(id) ON DELETE CASCADE,
  user_id                 UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  itinerary_id            UUID REFERENCES itineraries(id) ON DELETE SET NULL,

  rating                  FLOAT NOT NULL CHECK (rating >= 1 AND rating <= 5),
  content                 TEXT CHECK (content IS NULL OR char_length(content) <= 1000),

  -- Multi-dimensional tags: "best for" based on this person's experience
  best_for_tags           TEXT[] NOT NULL DEFAULT '{}',

  -- Visit context
  visited_at              DATE,
  party_context           party_composition_enum,

  -- Moderation
  is_visible              BOOLEAN NOT NULL DEFAULT FALSE,
  moderated_at            TIMESTAMPTZ,

  created_at              TIMESTAMPTZ NOT NULL DEFAULT NOW(),

  UNIQUE (poi_id, user_id, itinerary_id)
);

CREATE INDEX idx_reviews_poi ON poi_reviews(poi_id, is_visible);
CREATE INDEX idx_reviews_user ON poi_reviews(user_id);

-- ============================================================
-- FUNCTION: recalculate_poi_community_rating
-- Called after insert/update/delete on poi_reviews
-- ============================================================

CREATE OR REPLACE FUNCTION recalculate_poi_rating()
RETURNS TRIGGER AS $$
BEGIN
  UPDATE pois
  SET
    community_rating = (
      SELECT AVG(rating)
      FROM poi_reviews
      WHERE poi_id = COALESCE(NEW.poi_id, OLD.poi_id)
        AND is_visible = TRUE
    ),
    community_reviews_count = (
      SELECT COUNT(*)
      FROM poi_reviews
      WHERE poi_id = COALESCE(NEW.poi_id, OLD.poi_id)
        AND is_visible = TRUE
    )
  WHERE id = COALESCE(NEW.poi_id, OLD.poi_id);
  RETURN NULL;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER poi_rating_recalculate
  AFTER INSERT OR UPDATE OR DELETE ON poi_reviews
  FOR EACH ROW EXECUTE FUNCTION recalculate_poi_rating();

-- ============================================================
-- FUNCTION: recalculate_user_karma
-- Recalculates community_karma_score per the formula in USER.md
-- Call after any community action (post, review, tip, upvote)
-- ============================================================

CREATE OR REPLACE FUNCTION recalculate_user_karma(target_user_id UUID)
RETURNS VOID AS $$
DECLARE
  new_karma INTEGER;
  upvotes_received INTEGER;
  helpful_received INTEGER;
BEGIN
  SELECT COALESCE(SUM(upvotes), 0), COALESCE(SUM(helpful_marks), 0)
  INTO upvotes_received, helpful_received
  FROM community_posts
  WHERE user_id = target_user_id AND is_visible = TRUE;

  SELECT (
    (SELECT COUNT(*) FROM poi_reviews WHERE user_id = target_user_id AND is_visible = TRUE) * 10 +
    (SELECT COALESCE(SUM(CASE WHEN post_type = 'tip' THEN 1 ELSE 0 END), 0) FROM community_posts WHERE user_id = target_user_id AND is_visible = TRUE) * 5 +
    (SELECT COUNT(*) FROM community_posts WHERE user_id = target_user_id AND is_visible = TRUE) * 3 +
    (SELECT COUNT(*) FROM itineraries WHERE user_id = target_user_id AND overall_satisfaction IS NOT NULL) * 15 +
    upvotes_received * 2 +
    helpful_received * 8
  ) INTO new_karma;

  UPDATE users
  SET
    community_karma_score = new_karma,
    total_posts_created = (SELECT COUNT(*) FROM community_posts WHERE user_id = target_user_id),
    total_reviews_written = (SELECT COUNT(*) FROM poi_reviews WHERE user_id = target_user_id),
    is_verified_traveler = (
      new_karma >= 500 AND
      total_trips_completed >= 3 AND
      average_satisfaction_rating >= 4.0
    )
  WHERE id = target_user_id;
END;
$$ LANGUAGE plpgsql;

-- ============================================================
-- TABLE: connections
-- Traveler relationships (Phase 2+ matching activates;
-- schema present from Phase 1 so data layer is ready)
-- Source: system/data-models/CONNECTION.md
-- ============================================================

CREATE TYPE connection_status_enum AS ENUM (
  'pending', 'accepted', 'declined', 'blocked'
);

CREATE TABLE connections (
  id                      UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  requester_id            UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  recipient_id            UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  status                  connection_status_enum NOT NULL DEFAULT 'pending',

  -- Match metadata (populated by TRAVELER_MATCHER in Phase 2)
  match_score             FLOAT CHECK (match_score IS NULL OR (match_score >= 0 AND match_score <= 1)),
  match_reason            TEXT,           -- "87% similar travel style, overlapping Thailand trip"
  matched_destination     VARCHAR(255),   -- city where they were matched

  -- Interaction tracking
  initiated_at            TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  accepted_at             TIMESTAMPTZ,
  last_interaction_at     TIMESTAMPTZ,
  message_count           INTEGER NOT NULL DEFAULT 0,

  -- Phase 2+ only: set match_source once TRAVELER_MATCHER is active
  match_source            VARCHAR(50),    -- 'embedding_similarity', 'destination_overlap', 'post_connection'

  UNIQUE (requester_id, recipient_id),
  CHECK (requester_id != recipient_id)
);

CREATE INDEX idx_connections_requester ON connections(requester_id, status);
CREATE INDEX idx_connections_recipient ON connections(recipient_id, status);
CREATE INDEX idx_connections_destination ON connections(matched_destination) WHERE matched_destination IS NOT NULL;
