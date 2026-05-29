# Atlas AI — Task Guide

This file is your guided project plan. It is designed to help you move forward step by step, even if you are not experienced in building AI or product systems.

---

## Work Scope

- This file is focused on planning, brainstorming, and structuring the platform context in markdown.
- Implementation, code work, and build tasks are not part of this guide.
- If a task is properly an engineering/code task, mark it for Claude Code.

---

## How to Use This File

- Read the **Current Step** first.
- Complete the task in that section.
- When you are ready, update the task status to `Done` or ask me for the next task.
- I will keep this file updated with the next logical action and any follow-up steps.

---

## Current Step

### 8. Define the main AI agent behavior
- **Goal**: Clarify how the itinerary planner and traveler matcher should think.
- **Why**: Agent behavior defines the logic that powers personalization and discovery.
- **Action**: Complete `system/agents/ITINERARY_PLANNER.md`, `system/agents/TRAVELER_MATCHER.md`, and finalize other agent specs.
- **Your response**: Review agent reasoning patterns and let me know if you want to adjust how personalization works.
- **Status**: In Progress (Task 7 data models now complete)

---

## Next Steps After Current Step

### 2. Define the product vision in one sentence
- **Goal**: State the core purpose of Atlas in a single sentence.
- **Why**: This keeps every decision aligned to the same mission.
- **Action**: Write a sentence like: "Atlas is an AI travel platform that builds personalized itineraries and connects travelers in shared destinations."  
- **Status**: Completed ✅

### 3. Add user personas
- **Goal**: Describe who this app is for.
- **Why**: Personas make it easier to design features and user flows.
- **Action**: Detailed personas have been created in `simulation/PERSONAS.md` (Family Planner, Business Traveler, Solo Backpacker).
- **Status**: Completed ✅

---

## Phase 1: Clarify Strategy and Build the Foundation

### 4. Populate `docs/PRODUCT_VISION.md`
- **Goal**: Capture the mission, phases, and feature priorities.
- **Action**: Completed with comprehensive product vision including problems, pillars, phases, and success metrics.
- **Status**: Completed ✅

### 5. Populate `system/OVERVIEW.md`
- **Goal**: Create a high-level system map showing how modules connect.
- **Action**: Completed with strategic context, four systems architecture, system interactions, MVP scope, data models, agents, workflows, design principles, and success metrics.
- **Status**: Completed ✅

### 6. Add the first workflow: trip planning
- **Goal**: Define the trip creation journey.
- **Action**: Completed with 7-step detailed flow, onboarding questionnaire, AI reasoning, iteration loop, two example journeys (family and backpacker), data flows, success criteria, and Phase 2+ enhancements.
- **Status**: Completed ✅

---

## Phase 2: Design the Core System

### 7. Define key data models for users and itineraries
- **Goal**: Make the data structure concrete.
- **Action**: ✅ Completed `system/data-models/USER.md` (traveler profile with identity embeddings, behavioral tracking, privacy consent). ✅ Completed `system/data-models/ITINERARY.md` (versioned trip object with dynamic activities, flexibility, adaptation tracking).
- **Remaining**: CITY.md, CONNECTION.md, EXPERIENCE.md (lower priority for MVP).
- **Status**: Core models complete ✅

### 8. Define the main AI agent behavior
- **Goal**: Clarify how the itinerary planner and traveler matcher should think.
- **Action**: Will populate agent reasoning rules in `system/agents/ITINERARY_PLANNER.md` and `system/agents/TRAVELER_MATCHER.md`.
- **Status**: In Progress

---

## Phase 3: Simulation and Validation

### 9. Create sample data and personas for testing
- **Goal**: Give us concrete examples to validate the design.
- **Action**: I will populate `simulation/SAMPLE_DATA.md` with sample users, cities, and trips.
 - **Status**: Completed ✅

### 10. Write test scenarios
- **Goal**: Define the journeys we will simulate.
- **Action**: I will complete `simulation/TEST_SCENARIOS.md`.
- **Status**: Pending

---

## Phase 4: Implementation Planning

### 11. Choose the technology stack
- **Goal**: Decide on frontend, backend, AI, and database technologies.
- **Action**: I will help you compare options in `implementation/TECH_STACK.md`.
- **Status**: Pending

### 12. Define API contracts and deployment strategy
- **Goal**: Prepare for future development.
- **Action**: I will outline `implementation/API_SPEC.md` and `implementation/DEPLOYMENT.md`.
- **Status**: Pending

---

## Notes

- I will update this file after every major step.
- If you are unsure what to do, ask me for guidance and I will tell you exactly what to do next.
- We will keep the process simple and avoid overwhelming details.
