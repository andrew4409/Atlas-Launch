# Feedback Loop & System Improvement

## Purpose
Describes how user behavior and feedback improves Atlas recommendations, personalization, and overall system intelligence.

---

## Feedback Collection Mechanisms

- `explicit feedback`: ratings, reviews, surveys, thumbs up/down, direct comments
- `implicit feedback`: clicks, activity engagement, time spent on itinerary items, saved items
- `behavioral signals`: trip completion, itinerary edits, cancellations, social interactions
- `contextual signals`: weather-triggered changes, event attendance, location check-ins

---

## Feedback Types

- `activitySatisfaction`: rating and sentiment for a specific activity, site, or event
- `itineraryUsability`: feedback on pacing, schedule clarity, and overall plan quality
- `matchQuality`: ratings for traveler connections and shared activities
- `recommendationAccuracy`: whether suggested experiences were relevant and useful
- `systemIssues`: reports of inaccurate data, broken links, or poor content

---

## Learning Process

- `capture`: collect feedback at natural moments such as post-activity, post-trip, and after match interactions
- `normalize`: standardize feedback into comparable signals across users and content types
- `score`: translate feedback into positive, neutral, or negative signal weights
- `integrate`: update user profiles, recommendation models, and city knowledge with new signals
- `refresh`: apply updates continuously or in batch cycles depending on model type
- `audit`: monitor feedback quality and remove noise or spam from learning inputs

---

## System Adaptation

- `personalization`: adjust traveler preferences, pacing, budget sensitivity, and interest weights
- `city knowledge updates`: promote or demote POIs, revise local insights, and update seasonal advice
- `matcher refinement`: improve compatibility weights and connection quality using social feedback
- `content ranking`: surface higher-quality experiences and hide low-rated suggestions
- `confidence adjustment`: reduce reliance on low-confidence signals and increase weight for trusted sources

---

## Feedback Loop Examples

- `User rates activity`: a family rates a zoo tour poorly; future family itineraries shift to morning zoo visits or alternative animal experiences
- `Post-trip summary`: a solo traveler reports loving local food tours; the system increases the weight of culinary experiences for that profile
- `Crowd update`: multiple users report a market is too crowded; the city knowledge system flags alternative times and less popular vendors
- `Match interaction`: matched travelers report a good meet-up; the matcher increases score weight for similar interest and scheduling patterns

