# Chat Experience

## Purpose
Defines real-time messaging between connected travelers, group coordination, and collaborative trip planning.

---

## Chat Types

- `directMessage`: private 1-to-1 communication between travelers
- `groupChat`: shared conversation for a group or activity cluster
- `activityThread`: chat attached to a specific itinerary item or event
- `systemChannel`: notifications and recommendations from Atlas agents

---

## Message Features

- `text`: conversational messages and planning details
- `media`: photos, videos, location pins, links, or attachments
- `activitySharing`: share itinerary items, proposed plans, or recommendations
- `reactions`: quick acknowledgements such as thumbs up, checkmarks, or emoji reactions
- `pinning`: highlight important messages such as meeting times or booking details
- `search`: find prior messages, activity references, or plan decisions
- `archiving`: preserve completed trip conversations for reference

---

## Group Management

- `groupCreation`: create a chat group from a match, activity invitation, or common destination
- `membership`: manage participants, invite requests, and join permissions
- `roles`: organizer, participant, observer, moderator
- `permissions`: who can post, edit shared activities, or invite others
- `moderation`: handle inappropriate behavior, reports, and temporary muting
- `lifecycle`: open group during planning and travel, archive once the trip ends or the group dissolves

---

## Temporal Context

- `activeTripWindow`: emphasize conversations during the trip period when coordination is most relevant
- `postTripHistory`: retain chat history for future reference, travel memory, or follow-up invitations
- `archival`: move old conversations to a summarized archive after the trip completes
- `contextPersistence`: preserve key decisions like meeting time, location, and shared activities across the trip lifecycle

---

## Example Conversations

- `1-to-1 chat`: a matched traveler asks "Would you like to join the food tour on Friday?" and the other replies with availability and preferences
- `group coordination`: travelers confirm a shared beach day and adjust plans based on weather and timing
- `activity planning`: a group uses chat to vote on a recommended dinner spot and lock in a reservation time
- `system assistance`: Atlas notes "The market is closed today; here are two indoor alternatives." and the group selects one
