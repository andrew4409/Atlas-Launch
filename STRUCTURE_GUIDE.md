# Atlas AI — File Structure Guide

This document explains where information lives and where to look when building or modifying Atlas.

---

## 📍 Root Level Files

### CLAUDE.md
**Purpose**: AI Assistant Operating Instructions  
**Contains**: How Claude should approach helping with this project  
**When to Edit**: When you want to change how Claude helps or add new constraints  
**When to Read**: Before asking Claude for help on Atlas projects

### CONTEXT.md
**Purpose**: System Context & Product Direction  
**Contains**: What we're building, success criteria, what to avoid  
**When to Edit**: When product vision shifts or new goals emerge  
**When to Read**: When you need to understand *why* a system exists, not just *how*

### REFERENCES.md
**Purpose**: Inspiration & External Knowledge  
**Contains**: Product patterns, UX inspiration, external links, design philosophy  
**When to Edit**: When adding new reference materials or ideas  
**When to Read**: When seeking inspiration or context from similar products

---

## 📁 /docs — High-Level Documentation

These files are for stakeholders, team alignment, and long-term planning.

### ARCHITECTURE.md
**Purpose**: High-level system design and component relationships  
**Contains**: System overview, how modules connect, data flow  
**When to Edit**: When core system structure changes  
**When to Read**: When onboarding new team members or during major refactors

### PRODUCT_VISION.md
**Purpose**: Long-term product direction and roadmap  
**Contains**: Phase planning, feature roadmap, milestone definitions  
**When to Edit**: When adding new features or changing timelines  
**When to Read**: When deciding what to build next

### DECISIONS.md
**Purpose**: Architectural decision log  
**Contains**: Why certain choices were made, alternatives considered  
**When to Edit**: After making a significant technical or design decision  
**When to Read**: When understanding why the system works a certain way

---

## 📁 /system — Core System Specifications

This is the **heart** of Atlas. Everything here defines how the system works.

### OVERVIEW.md
**Purpose**: High-level system components and their interactions  
**Contains**: Component list, responsibilities, dependencies, data flows  
**When to Edit**: When adding or removing a major system component  
**When to Read**: First, when understanding the system structure

---

### /system/modules — The 4 Primary System Components

Each module file defines what that component does, how it works, and what it produces.

#### AI_ITINERARY_ENGINE.md
**Purpose**: Planning & itinerary generation logic  
**Contains**: How AI generates plans, constraints, preferences handling, output format  
**Put Here**: Rules for itinerary creation, algorithm descriptions, constraint logic  
**When to Read**: When building or improving trip planning features

#### TRAVELER_SOCIAL_GRAPH.md
**Purpose**: Connection matching and social logic  
**Contains**: How travelers are matched, connection scoring, group formation  
**Put Here**: Matching algorithms, clustering logic, connection rules  
**When to Read**: When building features for traveler discovery and connections

#### CITY_KNOWLEDGE_SYSTEM.md
**Purpose**: City data structure and intelligence  
**Contains**: Data organization for cities, neighborhoods, attractions, insights  
**Put Here**: City data schema, neighborhood breakdown, seasonal information  
**When to Read**: When building city intelligence features or content systems

#### EXPERIENCE_LAYER.md
**Purpose**: User-generated content and feedback  
**Contains**: Photos, trip summaries, recommendations, sharing mechanics  
**Put Here**: Content types, sharing rules, feedback loop definitions  
**When to Read**: When building social content or recommendation features

---

### /system/data-models — Core Objects

Each file defines the structure and behavior of a core data object that flows through the system.

#### USER.md
**Purpose**: Traveler profile structure and behavior  
**Contains**: Profile fields, preferences, trip history, behavior tracking, embeddings  
**Put Here**: User schema, preference storage, privacy fields, behavioral data  
**When to Read**: When building user-related features or authentication

#### ITINERARY.md
**Purpose**: Trip plan structure and versioning  
**Contains**: Activity structure, timing, flexibility, adaptation logic  
**Put Here**: Itinerary schema, activity types, modification rules  
**When to Read**: When building trip planning or itinerary display features

#### CITY.md
**Purpose**: Destination data structure  
**Contains**: Attractions, neighborhoods, local insights, seasonal data  
**Put Here**: City schema, neighborhood definitions, POI structure  
**When to Read**: When building city exploration or recommendation features

#### CONNECTION.md
**Purpose**: Traveler relationship and matching data  
**Contains**: Relationship types, match scores, interaction history  
**Put Here**: Connection schema, relationship states, scoring logic  
**When to Read**: When building social matching or group features

#### EXPERIENCE.md
**Purpose**: User-generated content structure  
**Contains**: Post types, photos, recommendations, engagement metrics  
**Put Here**: Content schema, sharing mechanics, feedback structures  
**When to Read**: When building content sharing or feed features

---

### /system/agents — AI Agent Definitions

Each file defines how an AI agent "thinks" and what it's responsible for.

#### ITINERARY_PLANNER.md
**Purpose**: AI agent that generates travel plans  
**Contains**: Agent personality, reasoning rules, constraints, output format  
**Put Here**: Agent instructions, decision logic, example outputs  
**When to Read**: When refining itinerary generation or testing planner behavior

#### TRAVELER_MATCHER.md
**Purpose**: AI agent that matches compatible travelers  
**Contains**: Matching criteria, weighting system, clustering logic  
**Put Here**: Matching algorithm, scoring rules, edge cases  
**When to Read**: When improving traveler discovery or connection quality

#### CITY_EXPERT.md
**Purpose**: AI agent that provides city intelligence  
**Contains**: Information priorities, authority determination, insight generation  
**Put Here**: Knowledge prioritization, local insights logic  
**When to Read**: When building city guides or local recommendations

#### RECOMMENDATION_ENGINE.md
**Purpose**: AI agent that personalizes recommendations  
**Contains**: Personalization strategy, user embeddings, feedback loops  
**Put Here**: Recommendation logic, personalization rules, feedback mechanisms  
**When to Read**: When improving recommendation quality or engagement

---

### /system/workflows — User Journeys

Each file describes a complete user flow from start to finish.

#### TRIP_PLANNING_FLOW.md
**Purpose**: How a user creates a trip and itinerary  
**Contains**: Step-by-step process, decisions, system responses, edge cases  
**Put Here**: User journey, decision trees, system outputs at each step  
**When to Read**: When building UI for trip planning or validating flow logic

#### TRAVELER_DISCOVERY_FLOW.md
**Purpose**: How users find and connect with other travelers  
**Contains**: Discovery mechanism, matching display, connection process  
**Put Here**: Discovery flow, matching presentation, connection initiation  
**When to Read**: When building traveler discovery UI or improving matching

#### CHAT_EXPERIENCE.md
**Purpose**: Real-time messaging and group interaction  
**Contains**: Chat mechanics, group formation, message structure  
**Put Here**: Chat protocol, group management, message types  
**When to Read**: When building messaging features or group interactions

#### FEEDBACK_LOOP.md
**Purpose**: How the system improves based on user behavior  
**Contains**: Feedback mechanisms, learning process, system adaptation  
**Put Here**: Feedback collection, learning rules, adaptation logic  
**When to Read**: When implementing analytics or improving recommendation quality

---

## 📁 /design — User Experience & Interaction Design

### UX_PATTERNS.md
**Purpose**: UI flows, screens, and interaction patterns  
**Contains**: Wireframes (text), screen descriptions, interaction patterns  
**Put Here**: UI flows, user interaction descriptions, screen layouts  
**When to Read**: When building frontend or designing new features

### DATA_FLOW.md
**Purpose**: How data moves between systems  
**Contains**: Request/response patterns, data transformation, API contracts  
**Put Here**: Data flow diagrams, transformation logic, API specifications  
**When to Read**: When building backend integration or debugging data issues

### ERROR_HANDLING.md
**Purpose**: Edge cases, failures, and recovery strategies  
**Contains**: Error scenarios, recovery mechanisms, fallback logic  
**Put Here**: Edge case definitions, error messages, recovery procedures  
**When to Read**: When implementing robustness or debugging failures

---

## 📁 /simulation — Testing & Validation

### TEST_SCENARIOS.md
**Purpose**: User journeys to simulate and validate  
**Contains**: Test cases, user personas, expected outcomes  
**Put Here**: Test scenarios, validation criteria  
**When to Read**: Before implementation, to validate design assumptions

### SAMPLE_DATA.md
**Purpose**: Fake users, cities, trips for testing  
**Contains**: Test user profiles, sample cities, example itineraries  
**Put Here**: Test data, fake users, sample trips  
**When to Read**: When setting up test environments or running simulations

### AGENT_CONVERSATIONS.md
**Purpose**: Recorded agent interactions and outputs  
**Contains**: Example agent responses, conversation logs, reasoning traces  
**Put Here**: Agent test outputs, conversation examples  
**When to Read**: When validating agent behavior or debugging logic

---

## 📁 /implementation — Technical Execution

### TECH_STACK.md
**Purpose**: Technology choices and rationale  
**Contains**: Frontend, backend, AI, database, infrastructure decisions  
**When to Edit**: When evaluating or changing technologies  
**When to Read**: When setting up development environment

### API_SPEC.md
**Purpose**: Module interfaces and contracts  
**Contains**: API endpoints, request/response formats, error codes  
**Put Here**: API specifications, request/response examples  
**When to Read**: When building backend or frontend integrations

### DEPLOYMENT.md
**Purpose**: Architecture for scalability and deployment  
**Contains**: Infrastructure design, scaling strategy, deployment process  
**Put Here**: Infrastructure decisions, scaling logic, deployment steps  
**When to Read**: When preparing for production or scaling

---

## 🗺️ Information Placement Reference

### "I'm designing a feature for..."

- **Matching travelers** → `/system/modules/TRAVELER_SOCIAL_GRAPH.md` + `/system/workflows/TRAVELER_DISCOVERY_FLOW.md`
- **Trip planning** → `/system/modules/AI_ITINERARY_ENGINE.md` + `/system/workflows/TRIP_PLANNING_FLOW.md`
- **City recommendations** → `/system/modules/CITY_KNOWLEDGE_SYSTEM.md` + `/system/data-models/CITY.md`
- **User engagement** → `/system/modules/EXPERIENCE_LAYER.md` + `/system/workflows/FEEDBACK_LOOP.md`
- **Chat/messaging** → `/system/workflows/CHAT_EXPERIENCE.md` + `/design/UX_PATTERNS.md`

### "I need to understand..."

- **Why we're building this** → `CONTEXT.md`
- **How the system fits together** → `/docs/ARCHITECTURE.md` + `/system/OVERVIEW.md`
- **What a user sees** → `/design/UX_PATTERNS.md`
- **What a user does** → `/system/workflows/`
- **How to build it** → `/implementation/`
- **How to test it** → `/simulation/`

---

## 📋 Quick Checklist for Adding New Information

1. **Is it about why?** → `CONTEXT.md` or `/docs/DECISIONS.md`
2. **Is it about system structure?** → `/system/OVERVIEW.md` or a module file
3. **Is it about data?** → `/system/data-models/`
4. **Is it about a user journey?** → `/system/workflows/`
5. **Is it about AI behavior?** → `/system/agents/`
6. **Is it about UI/UX?** → `/design/`
7. **Is it about testing?** → `/simulation/`
8. **Is it about building?** → `/implementation/`

---

**Remember**: Every piece of information should have a clear home. If you're unsure, ask: "Is this about design, logic, data, workflow, or implementation?" The answer points to the right folder.
