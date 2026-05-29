# User Data Model

## Purpose

Defines the complete traveler profile structure that powers personalization, identity tracking, and community trust scoring across Atlas.

---

## User Profile Object

```json
{
  "id": "string (UUID)",
  "email": "string (unique)",
  "username": "string (unique, 3-30 chars)",
  "created_at": "timestamp",
  "updated_at": "timestamp",
  
  // Basic Profile
  "profile": {
    "first_name": "string",
    "last_name": "string",
    "bio": "string (optional, 0-500 chars)",
    "profile_photo_url": "string (optional)",
    "date_of_birth": "date (optional, for age-based personalization)"
  },
  
  // Travel Identity (Persistent Personality Profile)
  "travel_identity": {
    "travel_style": "enum (luxury, budget, adventure, relaxed, balanced)",
    "pacing_preference": "enum (packed, mixed, very_relaxed, flexible)",
    "budget_range": "enum (low, mid, mid_high, luxury, very_flexible)",
    "group_type": "enum (solo, couple, small_group, family_small, family_large)",
    "interests": ["string array, 3-10 items: culture, food, nature, nightlife, relaxation, adventure, shopping, art, history, etc."],
    "risk_tolerance": "enum (very_safe, moderately_safe, adventurous, thrill_seeker)",
    "accommodation_preference": "enum (hostels, budget_hotel, mid_hotel, boutique, luxury, airbnb, vary_by_trip)",
    "transportation_tolerance": "enum (prefers_direct, flexible, adventurous_local)",
    "social_level": "enum (introvert, ambivert, extrovert, very_social)",
    "detected_persona_type": "string (Family Planner, Adventure Backpacker, Luxury Explorer, Food Traveler, Digital Nomad, Business Traveler, Couples, Weekend Escapist, Cultural Explorer)",
    "persona_confidence": "float (0-1, confidence score for detected persona)"
  },
  
  // Preferences & Constraints
  "preferences": {
    "accessibility_needs": ["string array: mobility, hearing, visual, dietary, etc."],
    "dietary_restrictions": ["string array: vegetarian, vegan, kosher, halal, gluten_free, etc."],
    "religious_or_cultural_considerations": ["string array: optional"],
    "languages_spoken": ["string array"],
    "preferred_climate": "enum (tropical, temperate, cold, varies)",
    "max_travel_time_per_day": "integer (hours, optional)",
    "currency_preference": "string (ISO 4217 code, e.g., USD, EUR)",
    "timezone_home": "string (IANA timezone)"
  },
  
  // Travel Identity Embedding
  "embeddings": {
    "identity_vector": "[float array, 768-1024 dimensions, updated after each trip]",
    "last_embedding_update": "timestamp"
  },
  
  // Behavioral Tracking
  "behavior": {
    "total_trips_planned": "integer",
    "total_trips_completed": "integer",
    "completed_trip_ids": ["string array of trip IDs"],
    "average_trip_duration_days": "float",
    "average_trip_budget": "float",
    "preferred_destinations": ["string array, top 5 by frequency or interest"],
    "preferred_activity_types": ["string array"],
    "average_satisfaction_rating": "float (1-5, across all trips)"
  },
  
  // Community Engagement
  "community": {
    "total_posts_created": "integer",
    "total_reviews_written": "integer",
    "total_tips_shared": "integer",
    "community_karma_score": "integer (engagement + helpfulness metric)",
    "follower_count": "integer (optional, for future social features)",
    "is_verified_traveler": "boolean",
    "verification_method": "enum (phone, email, trips_completed, etc.)"
  },
  
  // Account & Privacy Settings
  "account_settings": {
    "two_factor_enabled": "boolean",
    "notification_preferences": {
      "email_on_recommendations": "boolean",
      "email_on_community_responses": "boolean",
      "push_notifications_enabled": "boolean"
    },
    "privacy_level": "enum (public, friends_only, private)",
    "allow_profile_in_traveler_feed": "boolean",
    "allow_posts_in_community": "boolean",
    "allow_similarity_matching": "boolean"
  },
  
  // Saved & Bookmarked Items
  "saved_items": {
    "bookmarked_activities": ["string array of activity IDs"],
    "bookmarked_accommodations": ["string array of accommodation IDs"],
    "saved_community_posts": ["string array of post IDs"],
    "saved_guides": ["string array of guide IDs"]
  },
  
  // Preference Adaptation (Feedback-Driven Updates)
  "preference_adaptation": {
    "last_feedback_trip_id": "string (UUID of most recent trip that triggered adaptation)",
    "last_adapted_at": "timestamp",
    "adaptation_count": "integer (number of times profile was updated from feedback)",
    "preference_update_log": [
      {
        "trip_id": "string (UUID)",
        "adapted_at": "timestamp",
        "field_changed": "string (e.g. 'interests', 'pacing_preference')",
        "previous_value": "any",
        "new_value": "any",
        "confidence_delta": "float (change in persona_confidence)"
      }
    ],
    "pending_signals": ["string array of unprocessed feedback signals awaiting next adaptation cycle"]
  },

  // Subscription & Monetization
  "subscription": {
    "tier": "enum (free, premium, pro, optional)",
    "subscription_start_date": "date (optional)",
    "subscription_end_date": "date (optional)",
    "is_active": "boolean"
  }
}
```

---

## Key Fields Explained

### Travel Identity
The core personalization engine. Captures both explicit (user-provided) and implicit (inferred from behavior) travel attributes. Used to:
- Filter activities in itinerary generation
- Weight recommendations (budget, pacing, social)
- Score traveler similarity for community trust

### Embeddings
A vector representation of the user's travel personality. Enables:
- Fast similarity matching (cosine distance to other travelers)
- Collaborative filtering for recommendations
- Anonymous matching (compare embeddings without exposing raw preferences)

**Updated**: After each completed trip based on actual choices and ratings.

### Behavioral Tracking
Historical data used to improve recommendations over time:
- If user always chooses cultural activities, boost culture recommendations
- If user typically overspends budget, tighten cost estimates
- If user rates social activities highly, increase group/community suggestions

### Preference Adaptation
Tracks how the traveler profile evolves based on post-trip feedback. This is the primary mechanism for closing the learning loop:
- `last_feedback_trip_id`: the trip whose feedback most recently triggered a profile update
- `preference_update_log`: an auditable history of which fields changed, why, and by how much
- `adaptation_count`: used to weight confidence — profiles with more adaptation cycles are more reliable
- `pending_signals`: feedback signals queued for next batch update (e.g., after a trip ends but before full processing)

The Recommendation Engine and Itinerary Planner consume this object to prioritize fields that have changed recently.

### Privacy & Consent
Atlas respects user privacy through explicit consent fields:
- `privacy_level`: Controls visibility in feeds and search
- `allow_similarity_matching`: User can opt out of being matched with similar travelers
- `allow_posts_in_community`: User can share experiences privately

---

## Relationships

```
User
├── Trips (one-to-many)
├── Community Posts (one-to-many)
├── Reviews & Ratings (one-to-many)
├── Connections (many-to-many with other Users)
└── Saved Items (references to Activities, Accommodations, Posts)
```

---

## Community Karma Score Formula

`community_karma_score` is auto-calculated server-side on each qualifying event. It is read-only; never accept client writes.

```
karma_score = (
  total_reviews_written × 10 +           // Each review = 10 points
  total_tips_shared × 5 +                // Each tip = 5 points
  total_posts_created × 3 +              // Each post = 3 points
  completed_trips_with_feedback × 15 +   // Trip feedback = 15 points
  upvotes_received × 2 +                 // Each upvote on content = 2 points
  helpful_marks_received × 8             // Each "helpful" mark = 8 points
)
```

**Trust thresholds** used by TRAVELER_MATCHER and RECOMMENDATION_ENGINE:
- Karma < 50 → blocked from matching (new/inactive user)
- Karma 50-199 → low trust (email verified, minimal history)
- Karma 200-499 → medium trust (active community member)
- Karma 500+ → high trust (eligible for Verified Traveler badge)

**Verified Traveler badge** requires: karma ≥ 500 AND total_trips_completed ≥ 3 AND average_satisfaction_rating ≥ 4.0.

---

## Validation Rules

- `email`: Must be valid email format, unique in system
- `username`: 3-30 alphanumeric + underscores, unique
- `travel_identity.interests`: 3-10 items required, no duplicates
- `embeddings.identity_vector`: Dimension must match model (768 or 1024); set to null in Phase 1
- `community.community_karma_score`: Auto-calculated server-side, read-only
- `behavior.average_trip_duration_days`: Auto-calculated from completed trips

---

## Privacy Considerations

- Embeddings are never exposed to users directly (opaque vectors)
- Posts and profile visibility controlled by `privacy_level` and `allow_*` flags
- Personal data (email, phone, birthdate) stored separately from identity embeddings
- Community matching uses anonymized embeddings, not personal info

---

## Evolution Over Time

**First Trip**: 
- Profile created with explicit preferences from onboarding questionnaire
- Initial embedding generated from responses

**After Each Trip**: 
- Update `behavior` fields (completed trips, preferences confirmed/updated)
- Update embedding based on actual activity choices and ratings
- Refine `travel_identity` if pattern diverges from initial profile

**Long-Term**:
- Embedding becomes increasingly accurate as data accumulates
- Recommendations improve as system learns real preferences vs stated preferences
- Community trust scoring leverages updated embeddings
