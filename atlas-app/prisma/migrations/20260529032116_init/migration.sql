-- CreateEnum
CREATE TYPE "TravelStyle" AS ENUM ('luxury', 'budget', 'adventure', 'relaxed', 'balanced');

-- CreateEnum
CREATE TYPE "PacingPreference" AS ENUM ('packed', 'mixed', 'very_relaxed', 'flexible');

-- CreateEnum
CREATE TYPE "BudgetRange" AS ENUM ('low', 'mid', 'mid_high', 'luxury', 'very_flexible');

-- CreateEnum
CREATE TYPE "GroupType" AS ENUM ('solo', 'couple', 'small_group', 'family_small', 'family_large');

-- CreateEnum
CREATE TYPE "RiskTolerance" AS ENUM ('very_safe', 'moderately_safe', 'adventurous', 'thrill_seeker');

-- CreateEnum
CREATE TYPE "AccommodationPref" AS ENUM ('hostels', 'budget_hotel', 'mid_hotel', 'boutique', 'luxury', 'airbnb', 'vary_by_trip');

-- CreateEnum
CREATE TYPE "TransportationTolerance" AS ENUM ('prefers_direct', 'flexible', 'adventurous_local');

-- CreateEnum
CREATE TYPE "SocialLevel" AS ENUM ('introvert', 'ambivert', 'extrovert', 'very_social');

-- CreateEnum
CREATE TYPE "PrivacyLevel" AS ENUM ('public', 'friends_only', 'private');

-- CreateEnum
CREATE TYPE "SubscriptionTier" AS ENUM ('free', 'premium', 'pro');

-- CreateEnum
CREATE TYPE "PartyComposition" AS ENUM ('solo', 'couple', 'small_group_2_3', 'friend_group_4plus', 'family_young_kids', 'family_older_kids', 'family_mixed', 'multi_generation');

-- CreateEnum
CREATE TYPE "TripType" AS ENUM ('same_day', 'weekend', 'week', 'multi_week', 'open_ended');

-- CreateEnum
CREATE TYPE "TripGoal" AS ENUM ('discover', 'rest', 'adventure', 'culture', 'food', 'business', 'wellness', 'family', 'romance', 'mixed');

-- CreateEnum
CREATE TYPE "VersionReason" AS ENUM ('initial_generation', 'user_feedback', 'user_edit');

-- CreateEnum
CREATE TYPE "PoiCategory" AS ENUM ('attraction', 'dining', 'accommodation', 'transport', 'adventure', 'cultural', 'wellness', 'shopping', 'nightlife', 'family', 'outdoor', 'services');

-- CreateEnum
CREATE TYPE "PostType" AS ENUM ('tip', 'warning', 'review', 'photo', 'general', 'hidden_gem', 'scam_alert');

-- CreateEnum
CREATE TYPE "ConnectionStatus" AS ENUM ('pending', 'accepted', 'declined', 'blocked');

-- CreateTable
CREATE TABLE "users" (
    "id" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "username" TEXT NOT NULL,
    "password_hash" TEXT NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,
    "first_name" TEXT,
    "last_name" TEXT,
    "bio" TEXT,
    "profile_photo_url" TEXT,
    "date_of_birth" TIMESTAMP(3),
    "travel_style" "TravelStyle",
    "pacing_preference" "PacingPreference",
    "budget_range" "BudgetRange",
    "group_type" "GroupType",
    "interests" TEXT[] DEFAULT ARRAY[]::TEXT[],
    "risk_tolerance" "RiskTolerance",
    "accommodation_preference" "AccommodationPref",
    "transportation_tolerance" "TransportationTolerance",
    "social_level" "SocialLevel",
    "detected_persona_type" TEXT,
    "persona_confidence" DOUBLE PRECISION,
    "accessibility_needs" TEXT[] DEFAULT ARRAY[]::TEXT[],
    "dietary_restrictions" TEXT[] DEFAULT ARRAY[]::TEXT[],
    "languages_spoken" TEXT[] DEFAULT ARRAY[]::TEXT[],
    "preferred_climate" TEXT,
    "max_travel_time_per_day" INTEGER,
    "currency_preference" TEXT NOT NULL DEFAULT 'USD',
    "timezone_home" TEXT,
    "total_trips_planned" INTEGER NOT NULL DEFAULT 0,
    "total_trips_completed" INTEGER NOT NULL DEFAULT 0,
    "average_trip_duration_days" DOUBLE PRECISION,
    "average_trip_budget" DOUBLE PRECISION,
    "average_satisfaction_rating" DOUBLE PRECISION,
    "community_karma_score" INTEGER NOT NULL DEFAULT 0,
    "total_posts_created" INTEGER NOT NULL DEFAULT 0,
    "total_reviews_written" INTEGER NOT NULL DEFAULT 0,
    "total_tips_shared" INTEGER NOT NULL DEFAULT 0,
    "is_verified_traveler" BOOLEAN NOT NULL DEFAULT false,
    "privacy_level" "PrivacyLevel" NOT NULL DEFAULT 'public',
    "allow_profile_in_traveler_feed" BOOLEAN NOT NULL DEFAULT true,
    "allow_posts_in_community" BOOLEAN NOT NULL DEFAULT true,
    "allow_similarity_matching" BOOLEAN NOT NULL DEFAULT true,
    "push_notifications_enabled" BOOLEAN NOT NULL DEFAULT true,
    "email_on_recommendations" BOOLEAN NOT NULL DEFAULT true,
    "subscription_tier" "SubscriptionTier" NOT NULL DEFAULT 'free',
    "subscription_start_date" TIMESTAMP(3),
    "subscription_end_date" TIMESTAMP(3),
    "onboarding_complete" BOOLEAN NOT NULL DEFAULT false,

    CONSTRAINT "users_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "cities" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "country" TEXT NOT NULL,
    "region" TEXT,
    "coordinates_lat" DOUBLE PRECISION,
    "coordinates_lng" DOUBLE PRECISION,
    "timezone" TEXT,
    "currency_code" TEXT,
    "language_primary" TEXT,
    "description" TEXT,
    "best_for_tags" TEXT[] DEFAULT ARRAY[]::TEXT[],
    "budget_daily_low" DOUBLE PRECISION,
    "budget_daily_mid" DOUBLE PRECISION,
    "budget_daily_high" DOUBLE PRECISION,
    "general_safety_notes" TEXT,
    "transportation_notes" TEXT,
    "peak_season_months" INTEGER[] DEFAULT ARRAY[]::INTEGER[],
    "shoulder_season_months" INTEGER[] DEFAULT ARRAY[]::INTEGER[],
    "rainy_season_months" INTEGER[] DEFAULT ARRAY[]::INTEGER[],
    "is_active" BOOLEAN NOT NULL DEFAULT true,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "cities_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "neighborhoods" (
    "id" TEXT NOT NULL,
    "city_id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "description" TEXT,
    "best_for_tags" TEXT[] DEFAULT ARRAY[]::TEXT[],
    "avoid_if_tags" TEXT[] DEFAULT ARRAY[]::TEXT[],
    "safety_level" TEXT,
    "transport_access" TEXT,
    "vibe_notes" TEXT,
    "coordinates_lat" DOUBLE PRECISION,
    "coordinates_lng" DOUBLE PRECISION,
    "is_active" BOOLEAN NOT NULL DEFAULT true,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "neighborhoods_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "pois" (
    "id" TEXT NOT NULL,
    "city_id" TEXT NOT NULL,
    "neighborhood_id" TEXT,
    "name" TEXT NOT NULL,
    "category" "PoiCategory" NOT NULL,
    "type" TEXT,
    "description" TEXT,
    "address" TEXT,
    "coordinates_lat" DOUBLE PRECISION,
    "coordinates_lng" DOUBLE PRECISION,
    "typical_duration_minutes" INTEGER,
    "opening_hours" JSONB,
    "booking_required" BOOLEAN NOT NULL DEFAULT false,
    "booking_url" TEXT,
    "cost_estimate_usd" DOUBLE PRECISION,
    "cost_notes" TEXT,
    "community_rating" DOUBLE PRECISION,
    "community_reviews_count" INTEGER NOT NULL DEFAULT 0,
    "best_for_tags" TEXT[] DEFAULT ARRAY[]::TEXT[],
    "avoid_if_tags" TEXT[] DEFAULT ARRAY[]::TEXT[],
    "is_tourist_trap" BOOLEAN NOT NULL DEFAULT false,
    "is_local_gem" BOOLEAN NOT NULL DEFAULT false,
    "is_weather_dependent" BOOLEAN NOT NULL DEFAULT false,
    "indoor_backup_poi_id" TEXT,
    "accessibility_notes" TEXT,
    "wheelchair_accessible" BOOLEAN,
    "family_restrooms" BOOLEAN,
    "best_months" INTEGER[] DEFAULT ARRAY[]::INTEGER[],
    "crowd_levels" JSONB,
    "safety_notes" TEXT,
    "insider_tips" TEXT,
    "recent_changes" TEXT,
    "active_alert" TEXT,
    "alert_expires_at" TIMESTAMP(3),
    "is_active" BOOLEAN NOT NULL DEFAULT true,
    "last_verified_at" TIMESTAMP(3),
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "pois_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "itineraries" (
    "id" TEXT NOT NULL,
    "user_id" TEXT NOT NULL,
    "city_id" TEXT,
    "version" INTEGER NOT NULL DEFAULT 1,
    "parent_version_id" TEXT,
    "version_reason" "VersionReason" NOT NULL DEFAULT 'initial_generation',
    "is_completed" BOOLEAN NOT NULL DEFAULT false,
    "is_active" BOOLEAN NOT NULL DEFAULT false,
    "is_archived" BOOLEAN NOT NULL DEFAULT false,
    "destination_name" TEXT NOT NULL,
    "destination_region" TEXT,
    "destination_country" TEXT NOT NULL,
    "destination_lat" DOUBLE PRECISION,
    "destination_lng" DOUBLE PRECISION,
    "start_date" TIMESTAMP(3) NOT NULL,
    "end_date" TIMESTAMP(3) NOT NULL,
    "trip_type" "TripType",
    "primary_goal" "TripGoal",
    "secondary_goals" TEXT[] DEFAULT ARRAY[]::TEXT[],
    "party_size" INTEGER NOT NULL DEFAULT 1,
    "party_composition" "PartyComposition",
    "special_context" TEXT,
    "budget_total" DOUBLE PRECISION,
    "budget_daily" DOUBLE PRECISION,
    "budget_accommodation" DOUBLE PRECISION,
    "budget_food" DOUBLE PRECISION,
    "budget_activities" DOUBLE PRECISION,
    "budget_transport" DOUBLE PRECISION,
    "budget_other" DOUBLE PRECISION,
    "constraints" TEXT[] DEFAULT ARRAY[]::TEXT[],
    "persona_type_snapshot" TEXT,
    "persona_confidence_snapshot" DOUBLE PRECISION,
    "travel_style_snapshot" "TravelStyle",
    "pacing_preference_snapshot" "PacingPreference",
    "budget_range_snapshot" "BudgetRange",
    "interests_snapshot" TEXT[] DEFAULT ARRAY[]::TEXT[],
    "budget_estimated_total" DOUBLE PRECISION,
    "budget_estimated_daily_avg" DOUBLE PRECISION,
    "budget_actual_total" DOUBLE PRECISION,
    "budget_actual_daily_avg" DOUBLE PRECISION,
    "is_shareable" BOOLEAN NOT NULL DEFAULT false,
    "share_token" TEXT,
    "overall_satisfaction" DOUBLE PRECISION,
    "would_follow_again" BOOLEAN,
    "what_went_well" TEXT,
    "what_could_improve" TEXT,
    "feedback_timestamp" TIMESTAMP(3),
    "activities_completed_count" INTEGER,
    "user_posted_experience" BOOLEAN NOT NULL DEFAULT false,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "itineraries_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "itinerary_days" (
    "id" TEXT NOT NULL,
    "itinerary_id" TEXT NOT NULL,
    "day_number" INTEGER NOT NULL,
    "date" TIMESTAMP(3) NOT NULL,
    "theme" TEXT,
    "weather_forecast" TEXT,
    "sunrise_time" TEXT,
    "sunset_time" TEXT,
    "local_events" TEXT[] DEFAULT ARRAY[]::TEXT[],
    "crowd_level_prediction" TEXT,
    "safety_notes" TEXT,
    "daily_notes" TEXT,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "itinerary_days_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "itinerary_activities" (
    "id" TEXT NOT NULL,
    "itinerary_id" TEXT NOT NULL,
    "day_id" TEXT NOT NULL,
    "poi_id" TEXT,
    "sequence_order" INTEGER NOT NULL DEFAULT 0,
    "time_slot" TEXT,
    "start_time" TEXT,
    "duration_minutes" INTEGER,
    "name" TEXT NOT NULL,
    "category" "PoiCategory",
    "type" TEXT,
    "location_name" TEXT,
    "location_address" TEXT,
    "location_lat" DOUBLE PRECISION,
    "location_lng" DOUBLE PRECISION,
    "neighborhood" TEXT,
    "is_flexible" BOOLEAN NOT NULL DEFAULT true,
    "is_booked" BOOLEAN NOT NULL DEFAULT false,
    "booking_url" TEXT,
    "booking_id" TEXT,
    "rationale" TEXT,
    "relevance_score" DOUBLE PRECISION,
    "community_rating" DOUBLE PRECISION,
    "community_reviews_count" INTEGER NOT NULL DEFAULT 0,
    "best_for_tags" TEXT[] DEFAULT ARRAY[]::TEXT[],
    "cost_estimate" DOUBLE PRECISION,
    "travel_time_from_previous_minutes" INTEGER,
    "accessibility_notes" TEXT,
    "is_weather_dependent" BOOLEAN NOT NULL DEFAULT false,
    "posted_warnings" TEXT[] DEFAULT ARRAY[]::TEXT[],
    "is_tourist_trap" BOOLEAN NOT NULL DEFAULT false,
    "is_local_gem" BOOLEAN NOT NULL DEFAULT false,
    "user_rating" DOUBLE PRECISION,
    "user_notes" TEXT,
    "did_user_do_this" BOOLEAN,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "itinerary_activities_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "itinerary_accommodations" (
    "id" TEXT NOT NULL,
    "itinerary_id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "type" TEXT,
    "check_in_date" TIMESTAMP(3) NOT NULL,
    "check_out_date" TIMESTAMP(3) NOT NULL,
    "address" TEXT,
    "neighborhood" TEXT,
    "coordinates_lat" DOUBLE PRECISION,
    "coordinates_lng" DOUBLE PRECISION,
    "cost_per_night" DOUBLE PRECISION,
    "total_cost" DOUBLE PRECISION,
    "community_rating" DOUBLE PRECISION,
    "best_for_tags" TEXT[] DEFAULT ARRAY[]::TEXT[],
    "booking_url" TEXT,
    "is_booked" BOOLEAN NOT NULL DEFAULT false,
    "user_rating" DOUBLE PRECISION,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "itinerary_accommodations_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "community_posts" (
    "id" TEXT NOT NULL,
    "user_id" TEXT NOT NULL,
    "city_id" TEXT,
    "poi_id" TEXT,
    "itinerary_id" TEXT,
    "post_type" "PostType" NOT NULL DEFAULT 'general',
    "content" TEXT NOT NULL,
    "media_urls" TEXT[] DEFAULT ARRAY[]::TEXT[],
    "tags" TEXT[] DEFAULT ARRAY[]::TEXT[],
    "is_anonymous" BOOLEAN NOT NULL DEFAULT false,
    "trust_weight" DOUBLE PRECISION NOT NULL DEFAULT 1.0,
    "author_karma_at_post" INTEGER,
    "upvotes" INTEGER NOT NULL DEFAULT 0,
    "helpful_marks" INTEGER NOT NULL DEFAULT 0,
    "is_moderated" BOOLEAN NOT NULL DEFAULT false,
    "is_visible" BOOLEAN NOT NULL DEFAULT false,
    "moderated_at" TIMESTAMP(3),
    "expires_at" TIMESTAMP(3),
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "community_posts_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "poi_reviews" (
    "id" TEXT NOT NULL,
    "poi_id" TEXT NOT NULL,
    "user_id" TEXT NOT NULL,
    "itinerary_id" TEXT,
    "rating" DOUBLE PRECISION NOT NULL,
    "content" TEXT,
    "best_for_tags" TEXT[] DEFAULT ARRAY[]::TEXT[],
    "visited_at" TIMESTAMP(3),
    "party_context" "PartyComposition",
    "is_visible" BOOLEAN NOT NULL DEFAULT false,
    "moderated_at" TIMESTAMP(3),
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "poi_reviews_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "connections" (
    "id" TEXT NOT NULL,
    "requester_id" TEXT NOT NULL,
    "recipient_id" TEXT NOT NULL,
    "status" "ConnectionStatus" NOT NULL DEFAULT 'pending',
    "match_score" DOUBLE PRECISION,
    "match_reason" TEXT,
    "matched_destination" TEXT,
    "match_source" TEXT,
    "initiated_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "accepted_at" TIMESTAMP(3),
    "last_interaction_at" TIMESTAMP(3),
    "message_count" INTEGER NOT NULL DEFAULT 0,

    CONSTRAINT "connections_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "saved_items" (
    "id" TEXT NOT NULL,
    "user_id" TEXT NOT NULL,
    "item_type" TEXT NOT NULL,
    "item_id" TEXT NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "saved_items_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "users_email_key" ON "users"("email");

-- CreateIndex
CREATE UNIQUE INDEX "users_username_key" ON "users"("username");

-- CreateIndex
CREATE UNIQUE INDEX "cities_name_country_key" ON "cities"("name", "country");

-- CreateIndex
CREATE UNIQUE INDEX "neighborhoods_city_id_name_key" ON "neighborhoods"("city_id", "name");

-- CreateIndex
CREATE UNIQUE INDEX "itineraries_share_token_key" ON "itineraries"("share_token");

-- CreateIndex
CREATE UNIQUE INDEX "itinerary_days_itinerary_id_day_number_key" ON "itinerary_days"("itinerary_id", "day_number");

-- CreateIndex
CREATE UNIQUE INDEX "poi_reviews_poi_id_user_id_itinerary_id_key" ON "poi_reviews"("poi_id", "user_id", "itinerary_id");

-- CreateIndex
CREATE UNIQUE INDEX "connections_requester_id_recipient_id_key" ON "connections"("requester_id", "recipient_id");

-- CreateIndex
CREATE UNIQUE INDEX "saved_items_user_id_item_type_item_id_key" ON "saved_items"("user_id", "item_type", "item_id");

-- AddForeignKey
ALTER TABLE "neighborhoods" ADD CONSTRAINT "neighborhoods_city_id_fkey" FOREIGN KEY ("city_id") REFERENCES "cities"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "pois" ADD CONSTRAINT "pois_city_id_fkey" FOREIGN KEY ("city_id") REFERENCES "cities"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "pois" ADD CONSTRAINT "pois_neighborhood_id_fkey" FOREIGN KEY ("neighborhood_id") REFERENCES "neighborhoods"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "itineraries" ADD CONSTRAINT "itineraries_parent_version_id_fkey" FOREIGN KEY ("parent_version_id") REFERENCES "itineraries"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "itineraries" ADD CONSTRAINT "itineraries_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "itineraries" ADD CONSTRAINT "itineraries_city_id_fkey" FOREIGN KEY ("city_id") REFERENCES "cities"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "itinerary_days" ADD CONSTRAINT "itinerary_days_itinerary_id_fkey" FOREIGN KEY ("itinerary_id") REFERENCES "itineraries"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "itinerary_activities" ADD CONSTRAINT "itinerary_activities_itinerary_id_fkey" FOREIGN KEY ("itinerary_id") REFERENCES "itineraries"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "itinerary_activities" ADD CONSTRAINT "itinerary_activities_day_id_fkey" FOREIGN KEY ("day_id") REFERENCES "itinerary_days"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "itinerary_activities" ADD CONSTRAINT "itinerary_activities_poi_id_fkey" FOREIGN KEY ("poi_id") REFERENCES "pois"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "itinerary_accommodations" ADD CONSTRAINT "itinerary_accommodations_itinerary_id_fkey" FOREIGN KEY ("itinerary_id") REFERENCES "itineraries"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "community_posts" ADD CONSTRAINT "community_posts_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "poi_reviews" ADD CONSTRAINT "poi_reviews_poi_id_fkey" FOREIGN KEY ("poi_id") REFERENCES "pois"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "poi_reviews" ADD CONSTRAINT "poi_reviews_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "connections" ADD CONSTRAINT "connections_requester_id_fkey" FOREIGN KEY ("requester_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "connections" ADD CONSTRAINT "connections_recipient_id_fkey" FOREIGN KEY ("recipient_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "saved_items" ADD CONSTRAINT "saved_items_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;
