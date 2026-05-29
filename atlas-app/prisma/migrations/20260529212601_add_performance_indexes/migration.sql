-- CreateIndex
CREATE INDEX "community_posts_user_id_idx" ON "community_posts"("user_id");

-- CreateIndex
CREATE INDEX "community_posts_city_id_idx" ON "community_posts"("city_id");

-- CreateIndex
CREATE INDEX "community_posts_poi_id_idx" ON "community_posts"("poi_id");

-- CreateIndex
CREATE INDEX "community_posts_is_visible_city_id_idx" ON "community_posts"("is_visible", "city_id");

-- CreateIndex
CREATE INDEX "community_posts_is_visible_created_at_idx" ON "community_posts"("is_visible", "created_at");

-- CreateIndex
CREATE INDEX "connections_requester_id_idx" ON "connections"("requester_id");

-- CreateIndex
CREATE INDEX "connections_recipient_id_idx" ON "connections"("recipient_id");

-- CreateIndex
CREATE INDEX "itineraries_user_id_idx" ON "itineraries"("user_id");

-- CreateIndex
CREATE INDEX "itineraries_city_id_idx" ON "itineraries"("city_id");

-- CreateIndex
CREATE INDEX "itineraries_root_itinerary_id_idx" ON "itineraries"("root_itinerary_id");

-- CreateIndex
CREATE INDEX "itineraries_parent_version_id_idx" ON "itineraries"("parent_version_id");

-- CreateIndex
CREATE INDEX "itineraries_user_id_is_archived_idx" ON "itineraries"("user_id", "is_archived");

-- CreateIndex
CREATE INDEX "itineraries_city_id_is_public_report_idx" ON "itineraries"("city_id", "is_public_report");

-- CreateIndex
CREATE INDEX "itineraries_version_reason_user_id_created_at_idx" ON "itineraries"("version_reason", "user_id", "created_at");

-- CreateIndex
CREATE INDEX "itinerary_accommodations_itinerary_id_idx" ON "itinerary_accommodations"("itinerary_id");

-- CreateIndex
CREATE INDEX "itinerary_activities_itinerary_id_idx" ON "itinerary_activities"("itinerary_id");

-- CreateIndex
CREATE INDEX "itinerary_activities_day_id_idx" ON "itinerary_activities"("day_id");

-- CreateIndex
CREATE INDEX "itinerary_activities_poi_id_idx" ON "itinerary_activities"("poi_id");

-- CreateIndex
CREATE INDEX "itinerary_days_itinerary_id_idx" ON "itinerary_days"("itinerary_id");

-- CreateIndex
CREATE INDEX "poi_reviews_poi_id_is_visible_idx" ON "poi_reviews"("poi_id", "is_visible");

-- CreateIndex
CREATE INDEX "poi_reviews_user_id_idx" ON "poi_reviews"("user_id");

-- CreateIndex
CREATE INDEX "pois_city_id_idx" ON "pois"("city_id");

-- CreateIndex
CREATE INDEX "pois_neighborhood_id_idx" ON "pois"("neighborhood_id");

-- CreateIndex
CREATE INDEX "pois_is_active_idx" ON "pois"("is_active");

-- CreateIndex
CREATE INDEX "saved_items_user_id_item_type_idx" ON "saved_items"("user_id", "item_type");
