# UX Patterns

## Purpose
Defines the user interface flows, screen structure, and interaction patterns for Atlas to make the platform easy to use, exploratory, and trust-building.

---

## Key Screens

- `Home / Discovery`: landing page with destination inspiration, travel prompts, and personalized recommendations
- `Trip Creation`: step-by-step flow for destination, dates, party composition, goals, and constraints
- `Itinerary View`: interactive day-by-day plan with editable activities, transport details, and rationale cards
- `Traveler Profile`: profile summary, travel style, past trips, preferences, and connection history
- `Connections / Messaging`: match cards, chat interface, and group coordination views
- `City Guide`: destination overview, neighborhoods, POIs, hidden gems, and seasonal advice
- `Content Sharing`: experience feed, reviews, and local tips display

---

## Interaction Patterns

- `guided exploration`: prompt users with helpful questions rather than blank forms
- `card-based decisions`: use cards for itinerary options, match suggestions, and city insights
- `progressive disclosure`: surface core details first and reveal deeper context on demand
- `feedback loops`: ask for quick ratings and smart suggestions after key decisions
- `undo / revisit`: let users revert itinerary changes and revisit prior versions
- `confirmation prompts`: validate key actions like booking or sharing connections
- `error handling`: present clear recovery options for invalid inputs, missing data, or unavailable activities

---

## Visual Hierarchy

- `top-level`: current trip status, next action, and overall progress
- `secondary`: daily itinerary blocks, match suggestions, and featured city insights
- `supporting`: rationale notes, cost summary, safety markers, and alternative recommendations
- `navigation`: persistent access to home, trip planner, messages, profile, and city exploration
- `state indicators`: show saved/draft status, iteration count, and connection pending state

---

## Wireframes

### Home / Discovery
- Hero section with “Plan your next trip” prompt
- Quick access to saved trips, recent matches, and destination inspiration
- Highlighted city cards and persona-driven suggestions

### Trip Creation Flow
- Step 1: destination and dates
- Step 2: party composition and goals
- Step 3: preferences and constraints
- Step 4: preview and generate itinerary
- Step 5: refine and save

### Itinerary View
- Day tabs or timeline with morning/afternoon/evening segments
- Editable cards for each activity
- Rationale and cost summary panel
- Sidebar with alternative suggestions and travel notes

### Connections & Messaging
- Match feed with compatibility scores
- Chat threads linked to itineraries and activities
- Group coordination cards with suggested shared plans

### City Guide
- Overview of the destination, neighborhoods, and top recommendations
- Filter by interest, season, and traveler type
- Local insight cards for hidden gems and safety notes

### Content Sharing
- Experience feed with photo highlights and travel tips
- Create post modal for reviews, recommendations, and warnings
- Filter by location, persona, or trending topics

---

## Accessibility Considerations

- Use semantic headings and landmarks for screen readers
- Provide keyboard navigation for all interactive elements
- Ensure sufficient color contrast and text sizing
- Make card actions and form controls easy to tap on mobile
- Offer clear labels, instructions, and error messages
- Design for fluid layouts that adapt to both mobile and desktop screens
