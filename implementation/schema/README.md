# Atlas AI — Database Schema

PostgreSQL schema for Phase 1 MVP. Run migrations in order, then seed.

## Setup

```bash
# Create database
createdb atlas_dev

# Run migrations in order
psql atlas_dev < 001_foundation.sql
psql atlas_dev < 002_cities_pois.sql
psql atlas_dev < 003_itineraries.sql
psql atlas_dev < 004_community.sql

# Load initial city and POI data
psql atlas_dev < seed_data.sql
```

## Migration Files

| File | Contents |
|------|---------|
| `001_foundation.sql` | All enums, `users` table, `user_saved_items`, `set_updated_at()` trigger function |
| `002_cities_pois.sql` | `cities`, `neighborhoods`, `pois` tables |
| `003_itineraries.sql` | `itineraries`, `itinerary_days`, `itinerary_activities`, `itinerary_accommodations`, `itinerary_transportation`, `itinerary_adaptation_log` |
| `004_community.sql` | `community_posts`, `poi_reviews`, `connections`, karma/rating recalculation functions |
| `seed_data.sql` | 5 launch cities + neighborhoods + sample POIs (Barcelona, Tokyo, Clearwater, Chiang Mai, Santorini) |

## Phase 2 Migration (do not run yet)

When Phase 2 begins, add pgvector support:

```sql
CREATE EXTENSION vector;
ALTER TABLE users ADD COLUMN identity_vector vector(1536);
CREATE INDEX idx_users_embedding ON users USING ivfflat (identity_vector vector_cosine_ops);
```

## Key Design Notes

- All primary keys are UUIDs (gen_random_uuid())
- `updated_at` is auto-maintained by the `set_updated_at()` trigger on all main tables
- Itinerary versioning: every change creates a new row; `root_itinerary_id` ties all versions of the same trip together
- Community posts are NOT visible by default (`is_visible = FALSE`) — must be moderated first
- `identity_vector` column intentionally omitted until Phase 2 (noted in migration 001)
- `community_karma_score` is computed by `recalculate_user_karma()` — never accept client writes to this field
