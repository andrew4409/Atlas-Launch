# Atlas AI — API Specification (Phase 1)

All endpoints use JSON. Authentication via Bearer JWT unless marked public.
Base URL: `/api/v1`

---

## Common Response Envelope

```json
{
  "status": "success" | "error",
  "data": { ... },
  "error": { "code": "string", "message": "string", "field": "string (optional)" },
  "meta": { "timestamp": "ISO8601", "version": "1" }
}
```

**Error codes**: `bad_request` · `unauthorized` · `forbidden` · `not_found` · `conflict` · `validation_error` · `internal_error`

---

## Auth

### `POST /auth/register`
Create a new user account and run onboarding questionnaire.

**Request**:
```json
{
  "email": "string",
  "username": "string",
  "password": "string (min 8 chars)",
  "first_name": "string",
  "last_name": "string"
}
```

**Response** `201`:
```json
{
  "user_id": "uuid",
  "username": "string",
  "token": "jwt",
  "onboarding_complete": false
}
```

---

### `POST /auth/login`
**Request**: `{ "email": "string", "password": "string" }`
**Response** `200`: `{ "token": "jwt", "user_id": "uuid", "onboarding_complete": boolean }`

---

### `POST /auth/logout`
Invalidates current session token.
**Response** `200`: `{ "message": "Logged out" }`

---

## Users

### `GET /users/me`
Returns full profile of authenticated user.

**Response** `200`:
```json
{
  "id": "uuid",
  "email": "string",
  "username": "string",
  "first_name": "string",
  "last_name": "string",
  "bio": "string | null",
  "profile_photo_url": "string | null",
  "travel_identity": {
    "travel_style": "budget | luxury | adventure | relaxed | balanced",
    "pacing_preference": "packed | mixed | very_relaxed | flexible",
    "budget_range": "low | mid | mid_high | luxury | very_flexible",
    "group_type": "solo | couple | small_group | family_small | family_large",
    "interests": ["string"],
    "risk_tolerance": "string",
    "detected_persona_type": "string | null",
    "persona_confidence": "float | null"
  },
  "community_karma_score": "integer",
  "is_verified_traveler": "boolean",
  "total_trips_completed": "integer",
  "subscription_tier": "free | premium | pro"
}
```

---

### `PATCH /users/me`
Update profile fields. Travel identity fields can be updated here post-onboarding.

**Request** (all fields optional):
```json
{
  "first_name": "string",
  "last_name": "string",
  "bio": "string",
  "travel_style": "string",
  "pacing_preference": "string",
  "budget_range": "string",
  "interests": ["string"],
  "dietary_restrictions": ["string"],
  "accessibility_needs": ["string"],
  "privacy_level": "public | friends_only | private"
}
```

**Response** `200`: Updated user object (same shape as `GET /users/me`)

---

## Onboarding

### `POST /onboarding/complete`
Submit onboarding questionnaire responses. Sets initial `travel_identity` and detects persona.

**Request**:
```json
{
  "travel_style": "budget | luxury | adventure | relaxed | balanced",
  "pacing_preference": "packed | mixed | very_relaxed | flexible",
  "budget_range": "low | mid | mid_high | luxury | very_flexible",
  "group_type": "solo | couple | small_group | family_small | family_large",
  "interests": ["string"],
  "risk_tolerance": "very_safe | moderately_safe | adventurous | thrill_seeker",
  "accommodation_preference": "string",
  "social_level": "introvert | ambivert | extrovert | very_social"
}
```

**Response** `200`:
```json
{
  "persona_type": "Adventure Backpacker | Family Planner | Cultural Explorer | ...",
  "persona_confidence": 0.87,
  "message": "Your travel identity has been created."
}
```

---

## Cities

### `GET /cities` *(public)*
List available cities.

**Query params**: `?search=barcelona` · `?best_for=families` · `?limit=20` · `?offset=0`

**Response** `200`:
```json
{
  "cities": [
    {
      "id": "uuid",
      "name": "Barcelona",
      "country": "Spain",
      "description": "string",
      "best_for_tags": ["string"],
      "budget_daily_mid": 120,
      "community_rating": 4.7,
      "peak_season_months": [6, 7, 8]
    }
  ],
  "total": 5
}
```

---

### `GET /cities/:cityId` *(public)*
Full city profile with neighborhood guide and top POIs.

**Response** `200`:
```json
{
  "id": "uuid",
  "name": "string",
  "country": "string",
  "description": "string",
  "best_for_tags": ["string"],
  "budget_daily_low": 60,
  "budget_daily_mid": 120,
  "budget_daily_high": 250,
  "general_safety_notes": "string",
  "transportation_notes": "string",
  "peak_season_months": [6, 7, 8],
  "neighborhoods": [
    {
      "id": "uuid",
      "name": "Gothic Quarter",
      "description": "string",
      "best_for_tags": ["string"],
      "safety_level": "moderate",
      "vibe_notes": "string"
    }
  ],
  "top_pois": [ /* top 10 POIs by community_rating */ ]
}
```

---

### `GET /cities/:cityId/pois` *(public)*
List POIs for a city with persona-aware sorting when authenticated.

**Query params**: `?category=dining` · `?best_for=families` · `?sort=rating|relevance` · `?limit=50` · `?offset=0`

**Response** `200`:
```json
{
  "pois": [
    {
      "id": "uuid",
      "name": "Sagrada Família",
      "category": "cultural",
      "type": "cathedral",
      "description": "string",
      "typical_duration_minutes": 120,
      "cost_estimate_usd": 30,
      "community_rating": 4.8,
      "community_reviews_count": 0,
      "best_for_tags": ["string"],
      "is_local_gem": false,
      "is_tourist_trap": false,
      "active_alert": "string | null",
      "accessibility_notes": "string | null",
      "insider_tips": "string | null",
      "relevance_score": "float | null"
    }
  ],
  "total": 25
}
```

---

## Itineraries

### `POST /itineraries/generate`
**The core Phase 1 endpoint.** Generates a personalized itinerary using ITINERARY_PLANNER Mode 1.

**Request**:
```json
{
  "destination_city_id": "uuid",
  "start_date": "2026-09-05",
  "end_date": "2026-09-12",
  "party_size": 1,
  "party_composition": "solo",
  "primary_goal": "culture",
  "secondary_goals": ["food", "discover"],
  "budget_total": 1200,
  "constraints": ["vegetarian"],
  "special_context": "first time in Europe"
}
```

**Response** `201`:
```json
{
  "itinerary_id": "uuid",
  "version": 1,
  "destination_name": "Barcelona",
  "start_date": "2026-09-05",
  "end_date": "2026-09-12",
  "duration_days": 8,
  "persona_type_snapshot": "Cultural Explorer",
  "budget_estimated_total": 1150,
  "budget_estimated_daily_avg": 144,
  "days": [
    {
      "day_number": 1,
      "date": "2026-09-05",
      "theme": "Arrival & First Impressions",
      "activities": [
        {
          "activity_id": "uuid",
          "sequence_order": 1,
          "time_slot": "afternoon",
          "start_time": "14:00",
          "duration_minutes": 90,
          "name": "Gothic Quarter Walking Tour",
          "category": "cultural",
          "location_name": "Gothic Quarter",
          "is_flexible": true,
          "is_booked": false,
          "rationale": "Perfect orientation to Barcelona's history. Free walking tours available.",
          "relevance_score": 0.88,
          "community_rating": 4.6,
          "cost_estimate": 5,
          "travel_time_from_previous_minutes": 0
        }
      ],
      "daily_notes": "string | null"
    }
  ],
  "accommodations": [ /* accommodation suggestions */ ],
  "generation_time_ms": 4200
}
```

**Errors**:
- `422 validation_error` — invalid dates, destination not in city database
- `400 bad_request` — impossible constraints (budget too low for destination + duration)

---

### `POST /itineraries/:itineraryId/refine`
**ITINERARY_PLANNER Mode 2.** User provides feedback; AI creates a new version.

**Request**:
```json
{
  "feedback_type": "too_packed | not_enough_culture | budget_too_high | custom",
  "feedback_text": "I want more food experiences and less museums",
  "specific_changes": [
    { "action": "remove", "activity_id": "uuid" },
    { "action": "add", "poi_id": "uuid", "preferred_day": 3 },
    { "action": "move", "activity_id": "uuid", "target_day": 4 }
  ]
}
```

**Response** `201`:
```json
{
  "itinerary_id": "uuid",
  "version": 2,
  "parent_version_id": "previous uuid",
  "version_reason": "user_feedback",
  "change_summary": "Removed 2 museum visits, added Thai cooking class and street food tour. Moved beach day to Day 4.",
  "days": [ /* updated day objects */ ],
  "budget_estimated_total": 1100
}
```

---

### `GET /itineraries/:itineraryId`
Retrieve a saved itinerary (own trips or via share token).

**Response** `200`: Full itinerary object matching `POST /itineraries/generate` response shape.

---

### `GET /itineraries`
List authenticated user's saved itineraries.

**Query params**: `?status=upcoming|completed|all` · `?limit=20` · `?offset=0`

**Response** `200`:
```json
{
  "itineraries": [
    {
      "id": "uuid",
      "root_itinerary_id": "uuid",
      "version": 3,
      "destination_name": "Barcelona",
      "start_date": "2026-09-05",
      "end_date": "2026-09-12",
      "party_composition": "solo",
      "budget_estimated_total": 1150,
      "persona_type_snapshot": "Cultural Explorer",
      "is_completed": false,
      "created_at": "ISO8601"
    }
  ],
  "total": 4
}
```

---

### `POST /itineraries/:itineraryId/save`
Mark an itinerary as the user's saved/active version of a trip.

**Response** `200`: `{ "message": "Trip saved." }`

---

### `POST /itineraries/:itineraryId/share`
Enable sharing and return a share link.

**Response** `200`:
```json
{
  "share_url": "https://atlas.app/trip/abc123xyz",
  "share_token": "abc123xyz"
}
```

---

### `GET /trips/shared/:shareToken` *(public)*
View a shared itinerary without authentication.

**Response** `200`: Itinerary object with user identity fields redacted.

---

### `POST /itineraries/:itineraryId/feedback`
Submit post-trip feedback. Updates traveler behavior profile.

**Request**:
```json
{
  "overall_satisfaction": 4.5,
  "would_follow_again": true,
  "what_went_well": "The food tour was incredible",
  "what_could_improve": "Day 3 was too packed",
  "activities_completed_count": 18,
  "activity_ratings": [
    { "activity_id": "uuid", "user_rating": 5, "did_user_do_this": true, "user_notes": "string" }
  ]
}
```

**Response** `200`: `{ "message": "Feedback recorded. Your travel profile has been updated." }`

---

## Community

### `GET /community/posts` *(public)*
Browse community posts. Filtered by city or POI.

**Query params**: `?city_id=uuid` · `?poi_id=uuid` · `?type=tip|warning|hidden_gem` · `?limit=20` · `?offset=0`

**Response** `200`:
```json
{
  "posts": [
    {
      "id": "uuid",
      "post_type": "tip",
      "content": "string",
      "tags": ["string"],
      "upvotes": 12,
      "helpful_marks": 5,
      "created_at": "ISO8601",
      "author": {
        "username": "string",
        "profile_photo_url": "string | null",
        "is_verified_traveler": true,
        "detected_persona_type": "string | null"
      }
    }
  ],
  "total": 47
}
```

---

### `POST /community/posts`
Submit a new community post (requires auth; enters moderation queue).

**Request**:
```json
{
  "city_id": "uuid",
  "poi_id": "uuid | null",
  "itinerary_id": "uuid | null",
  "post_type": "tip | warning | review | hidden_gem | scam_alert | general",
  "content": "string (max 2000 chars)",
  "media_urls": ["string"],
  "tags": ["string"],
  "is_anonymous": false
}
```

**Response** `202`:
```json
{
  "post_id": "uuid",
  "status": "pending_moderation",
  "message": "Your post has been submitted and will appear once reviewed."
}
```

---

### `POST /community/posts/:postId/upvote`
Toggle upvote on a post.
**Response** `200`: `{ "upvotes": 13, "user_upvoted": true }`

---

### `POST /pois/:poiId/reviews`
Submit a POI review (requires completed trip to that city).

**Request**:
```json
{
  "itinerary_id": "uuid | null",
  "rating": 4.5,
  "content": "string (max 1000 chars)",
  "best_for_tags": ["string"],
  "visited_at": "2026-09-06",
  "party_context": "solo"
}
```

**Response** `202`: `{ "review_id": "uuid", "status": "pending_moderation" }`

---

## Health

### `GET /health` *(public)*
**Response** `200`: `{ "status": "ok", "version": "1.0.0", "db": "connected" }`

---

## Rate Limits (Phase 1)

| Endpoint group | Limit |
|----------------|-------|
| `/itineraries/generate` | 10 requests/user/day |
| `/itineraries/:id/refine` | 20 requests/user/day |
| All other authenticated | 200 requests/user/hour |
| Public endpoints | 60 requests/IP/hour |

---

## Phase 2 Endpoints (not in Phase 1)

These endpoints will be added in Phase 2 when the vector database and TRAVELER_MATCHER are live.

---

### `GET /travelers/matches`
Find compatible travelers using embedding similarity. Requires `allow_similarity_matching: true`.

**Query params**: `?itinerary_id=uuid` · `?city_id=uuid` · `?limit=10`

**Response** `200`:
```json
{
  "matches": [
    {
      "traveler_id": "uuid",
      "username": "string",
      "profile_photo_url": "string | null",
      "detected_persona_type": "string",
      "similarity_score": 0.87,
      "compatibility_reasons": ["shared interest: food", "similar pacing: relaxed"],
      "destination_overlap_days": 3,
      "is_verified_traveler": true,
      "suggested_shared_activities": ["string"]
    }
  ],
  "total": 4
}
```

---

### `GET /travelers/destination/:cityId`
List travelers heading to the same city with date overlap.

**Query params**: `?start_date=2026-10-10` · `?end_date=2026-10-15` · `?limit=20`

**Response** `200`: Same shape as `/travelers/matches` without `similarity_score`.

---

### `POST /connections`
Send a connection request to another traveler.

**Request**:
```json
{
  "target_user_id": "uuid",
  "message": "string (optional, max 300 chars)",
  "shared_itinerary_id": "uuid | null",
  "connection_type": "direct | activity_invite | group_invite"
}
```

**Response** `201`:
```json
{
  "connection_id": "uuid",
  "status": "pending",
  "message": "Connection request sent."
}
```

---

### `POST /connections/:connectionId/accept`
Accept an incoming connection request.

**Response** `200`:
```json
{
  "connection_id": "uuid",
  "status": "active",
  "chat_thread_id": "uuid",
  "suggested_shared_activities": ["string"]
}
```

---

### `POST /connections/:connectionId/decline`
Decline an incoming connection request.

**Request** (optional): `{ "block_future": false }`

**Response** `200`: `{ "connection_id": "uuid", "status": "declined" }`

---

### `GET /connections`
List all connections and pending requests for the authenticated user.

**Query params**: `?status=active|pending|declined` · `?limit=20` · `?offset=0`

**Response** `200`:
```json
{
  "connections": [
    {
      "connection_id": "uuid",
      "status": "active | pending | declined",
      "connected_user": {
        "user_id": "uuid",
        "username": "string",
        "profile_photo_url": "string | null",
        "is_verified_traveler": true
      },
      "chat_thread_id": "uuid | null",
      "created_at": "ISO8601"
    }
  ],
  "total": 6
}
```

---

### `POST /messages`
Send a message to an active connection.

**Request**:
```json
{
  "connection_id": "uuid",
  "content": "string (max 2000 chars)",
  "message_type": "text | itinerary_share | activity_invite",
  "attachment_itinerary_id": "uuid | null"
}
```

**Response** `201`:
```json
{
  "message_id": "uuid",
  "sent_at": "ISO8601",
  "status": "delivered"
}
```

---

### `GET /messages/:connectionId`
Retrieve message history for a connection thread.

**Query params**: `?limit=50` · `?before=message_uuid (for pagination)`

**Response** `200`:
```json
{
  "messages": [
    {
      "message_id": "uuid",
      "sender_id": "uuid",
      "content": "string",
      "message_type": "text | itinerary_share | activity_invite",
      "attachment_itinerary_id": "uuid | null",
      "sent_at": "ISO8601",
      "read_at": "ISO8601 | null"
    }
  ],
  "total": 12
}
```

---

## Notes for Implementation

- All LLM calls for itinerary generation happen server-side. Never expose raw prompts to clients.
- `POST /itineraries/generate` should stream the response if latency exceeds 5 seconds (use SSE or chunked JSON).
- `community_karma_score` is recalculated by `recalculate_user_karma()` DB function — call it after any post/review action.
- Post moderation queue: simple admin endpoint `PATCH /admin/posts/:id` to approve/reject. Build this before enabling community features.
