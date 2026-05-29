# Itinerary Data Model

## Purpose

Defines the complete itinerary (trip plan) structure supporting persona-aware personalization, dynamic versioning, real-time adaptation, and feedback loops.

---

## Itinerary Object

```json
{
  // Metadata & Identity
  "id": "string (UUID, unique trip ID)",
  "user_id": "string (foreign key to User)",
  "created_at": "timestamp",
  "updated_at": "timestamp",
  "is_completed": "boolean (true if trip is in the past)",
  "is_active": "boolean (true if trip is currently happening)",
  
  // Versioning & Evolution
  "version": "integer (incremental, starts at 1)",
  "parent_version_id": "string (optional, UUID of previous version)",
  "version_reason": "enum (initial_generation, user_feedback, user_edit, auto_adaptation, post_trip_update)",
  "all_versions": ["string array of all version IDs for history"],
  
  // Trip Parameters
  "trip": {
    "destination": "object {
      name: string,
      region: string (optional),
      country: string,
      coordinates: { lat: float, lng: float },
      city_id: string (foreign key to City)
    }",
    "start_date": "date (YYYY-MM-DD)",
    "end_date": "date (YYYY-MM-DD)",
    "duration_days": "integer (auto-calculated, end_date - start_date)",
    "trip_type": "enum (same_day, weekend, week, multi_week, open_ended)",
    "primary_goal": "enum (discover, rest, adventure, culture, food, business, wellness, family, etc.)",
    "secondary_goals": ["string array, optional"]
  },
  
  // Party & Context
  "party": {
    "solo": "boolean",
    "party_size": "integer (1-20+)",
    "composition": "enum (solo, couple, small_group_2_3, friend_group_4plus, family_young_kids, family_older_kids, family_mixed, multi_generation)",
    "group_member_ids": ["string array of User IDs, optional if group trip"],
    "special_context": "string (optional: honeymoon, anniversary, business trip, family reunion, etc.)"
  },
  
  // Personalization Context
  "personalization": {
    "traveler_identity_snapshot": "object {
      travel_style: enum,
      pacing_preference: enum,
      budget_range: enum,
      interests: [string array],
      persona_type: string,
      detected_at: timestamp
    }",
    "budget_total": "float (optional, in home currency)",
    "budget_daily": "float (optional, auto-calculated)",
    "budget_by_category": "object {
      accommodation: float,
      food: float,
      activities: float,
      transport: float,
      other: float,
      contingency: float
    }",
    "constraints": ["string array: accessibility, dietary, religious, safety, time_zones, climate, etc."]
  },
  
  // Itinerary Structure
  "days": [
    {
      "day_number": "integer (1, 2, 3, ...)",
      "date": "date",
      "day_of_week": "string (Monday, Tuesday, etc.)",
      "theme": "string (optional: Beach Day, Cultural Exploration, Rest & Relax, etc.)",
      "local_context": "object {
        weather_forecast: string,
        sunrise_time: time,
        sunset_time: time,
        local_events: [string array],
        crowd_level_prediction: enum (low, moderate, high, very_high),
        safety_notes: string (optional)
      }",
      
      "activities": [
        {
          "activity_id": "string (UUID, unique per activity)",
          "time_slot": "enum (morning, afternoon, evening, flexible)",
          "start_time": "time (HH:MM, 24-hour format, optional if flexible)",
          "duration_minutes": "integer",
          "end_time": "time (auto-calculated)",
          
          // Activity Details
          "name": "string",
          "category": "enum (attraction, dining, transport, rest, adventure, cultural, wellness, shopping, nightlife, family, etc.)",
          "type": "string (more specific: museum, restaurant, hiking, beach, etc.)",
          "location": "object {
            name: string,
            coordinates: { lat: float, lng: float },
            address: string,
            neighborhood: string,
            poi_id: string (foreign key to POI in City)
          }",
          
          // Flexibility & Status
          "is_flexible": "boolean (can user move this activity to another day?)",
          "is_booked": "boolean (is reservation confirmed?)",
          "booking_id": "string (optional, external booking system reference)",
          "booking_url": "string (optional, link to booking site)",
          
          // Personalization
          "rationale": "string (why we chose this for you: 'Popular with families', 'Matches your interest in culture', 'Highly rated by solo travelers')",
          "relevance_score": "float (0-1, how well this matches user persona)",
          "community_rating": "float (1-5 stars from community reviews)",
          "community_reviews_count": "integer",
          "best_for_tags": ["string array: families, solo_travelers, foodies, introverts, etc."],
          
          // Logistics
          "cost_estimate": "float (in local currency)",
          "travel_time_from_previous_minutes": "integer",
          "accessibility_notes": "string (optional: wheelchair accessible, elevators, family restrooms, etc.)",
          "weather_dependent": "boolean",
          "indoor_backup": "string (optional, activity to move indoors if weather bad)",
          "group_size_recommended": "integer (optimal group size for experience)",
          
          // Community Signals
          "posted_warnings": ["string array: scams, crowds, safety, closures"],
          "is_tourist_trap": "boolean",
          "is_local_gem": "boolean",
          "recent_community_posts": "integer (count of recent posts about this activity)",
          
          // User Feedback & Adaptation
          "user_rating": "float (1-5, user's rating after trip)",
          "user_notes": "string (optional, user's personal notes)",
          "did_user_do_this": "boolean (did user actually do this activity?)"
        }
        // ... more activities in day
      ],
      
      "daily_notes": "string (optional: special context for this day)"
    }
    // ... more days
  ],
  
  // Accommodation
  "accommodation": [
    {
      "accommodation_id": "string (UUID)",
      "nights": "integer (how many nights)",
      "dates": "object { check_in: date, check_out: date }",
      "name": "string",
      "type": "enum (hotel, hostel, airbnb, resort, boutique, guest_house, etc.)",
      "location": "object { coordinates, address, neighborhood }",
      "cost_per_night": "float",
      "total_cost": "float (nights * cost_per_night)",
      "rating": "float (1-5)",
      "best_for_tags": ["string array: families, luxury, budget, social, quiet, etc."],
      "booking_url": "string",
      "is_booked": "boolean",
      "accessibility_features": ["string array"],
      "user_rating": "float (post-trip)"
    }
  ],
  
  // Transportation
  "transportation": [
    {
      "type": "enum (flight, train, bus, car_rental, taxi, public_transit, bike)",
      "from": "string (location)",
      "to": "string (location)",
      "departure_date": "date",
      "departure_time": "time",
      "arrival_time": "time",
      "duration_minutes": "integer",
      "cost": "float",
      "booking_url": "string",
      "is_booked": "boolean",
      "confirmation_number": "string (optional)"
    }
  ],
  
  // Cost Summary
  "budget_summary": {
    "estimated_total": "float",
    "estimated_daily_average": "float",
    "actual_total": "float (post-trip, if completed)",
    "actual_daily_average": "float (post-trip)",
    "budget_variance": "float (actual - estimated)",
    "breakdown": "object { activities, accommodation, food, transport, other }"
  },
  
  // Adaptation Log (for Phase 4+)
  "adaptation_history": [
    {
      "timestamp": "timestamp",
      "trigger": "enum (weather, delay, user_request, crowd_alert, event_discovery)",
      "change": "string (what changed)",
      "previous_version_id": "string (which version this adapted from)",
      "new_version_id": "string (resulting version)"
    }
  ],
  
  // Feedback & Improvement (Post-Trip)
  "feedback": {
    "overall_satisfaction": "float (1-5 stars)",
    "would_follow_again": "boolean",
    "what_went_well": "string (optional)",
    "what_could_improve": "string (optional)",
    "feedback_timestamp": "timestamp",
    "activities_completed_count": "integer (out of total)",
    "activities_skipped": ["string array of activity IDs not done"],
    "user_posted_experience": "boolean (did user post about trip?)"
  },
  
  // Sharing & Collaboration
  "sharing": {
    "is_shareable": "boolean",
    "share_token": "string (optional, unique token for share link)",
    "shared_with_users": ["string array of User IDs"],
    "is_group_trip": "boolean"
  }
}
```

---

## Key Concepts

### Versioning
Itineraries are versioned objects, not static PDFs:
- Each modification creates a new version
- Previous versions retained for history
- `parent_version_id` enables rollback or comparison
- `version_reason` explains why version was created

### Flexibility
Activities tagged as `is_flexible` can be moved to other days by the AI during re-planning. Fixed activities stay.

### Dynamic Adaptation
The `adaptation_history` log tracks when and why the itinerary changed during the trip (weather, delays, community signals, user mood).

### Persona Embedding
The `personalization.traveler_identity_snapshot` captures which persona drove this itinerary generation. Enables post-hoc analysis of "why was this activity chosen for this user type?"

### Community Integration
Activities include community signals:
- `community_rating`: Aggregated reviews
- `best_for_tags`: Which traveler types prefer this
- `posted_warnings`: Real-time scam/closure alerts
- `is_local_gem` / `is_tourist_trap`: Community wisdom

### Post-Trip Feedback
`feedback` object closes the loop:
- User rates trip and activities
- `activities_completed_count` vs total shows what was actually done
- `user_posted_experience` indicates engagement
- This data feeds back into USER embedding updates

---

## Relationships

```
Itinerary
├── User (many-to-one)
├── City (many-to-one)
├── Days (one-to-many)
│   └── Activities (one-to-many)
│       ├── POI (many-to-one reference)
│       └── Community Posts (many-to-many reference)
├── Accommodations (one-to-many)
├── Transportation (one-to-many)
└── Versions (one-to-many, self-referential)
```

---

## Validation Rules

- `start_date` must be <= `end_date`
- `party_size` must be >= 1
- Activities must not overlap in time
- `budget_total` or `budget_daily` required (at least one)
- `community_rating` must be 1-5 if populated
- No duplicate activities on same day at same time

---

## MVP Simplifications

For Phase 1, simplified fields can be:
- `adaptation_history`: Not used (Phase 4+)
- `group_member_ids`: Not used (solo/pair only for MVP)
- `booking_id`: Not integrated yet (Phase 5+)
- `posted_warnings`: Manually curated (not real-time crowdsourced yet)

---

## Future Extensions (Phase 2+)

- **Real-Time Adaptation**: Auto-generate new versions when weather/delays occur
- **Group Collaboration**: Multiple users edit same itinerary
- **AI Re-Planning**: "Reorganize my trip" button uses adaptation API
- **Booking Integration**: One-click booking of activities + accommodation
- **Offline Snapshot**: Generate static PDF or mobile-optimized view for offline access
