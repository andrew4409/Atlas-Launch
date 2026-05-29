# Atlas AI — Quick Reference

**Use this file to find the right file without loading the full STRUCTURE_GUIDE.**

---

## File Directory (One-Liner)

| File | Purpose | Size |
|------|---------|------|
| **CLAUDE.md** | AI assistant operating instructions | Small |
| **CONTEXT.md** | What we're building and why | Medium |
| **REFERENCES.md** | Inspiration and external knowledge | Small |
| **README.md** | Entry point and navigation | Tiny |
| **STRUCTURE_GUIDE.md** | Complete guide to all files | Large |

---

## System Files Quick Lookup

**High-Level Strategy**
- [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) — System components and connections
- [docs/PRODUCT_VISION.md](docs/PRODUCT_VISION.md) — Roadmap and phases
- [docs/DECISIONS.md](docs/DECISIONS.md) — Why we chose what we chose

**System Core**
- [system/OVERVIEW.md](system/OVERVIEW.md) — Components and responsibilities

**The 4 Modules** (AI logic)
- [system/modules/AI_ITINERARY_ENGINE.md](system/modules/AI_ITINERARY_ENGINE.md) — Trip planning
- [system/modules/TRAVELER_SOCIAL_GRAPH.md](system/modules/TRAVELER_SOCIAL_GRAPH.md) — Matching travelers
- [system/modules/CITY_KNOWLEDGE_SYSTEM.md](system/modules/CITY_KNOWLEDGE_SYSTEM.md) — City intelligence
- [system/modules/EXPERIENCE_LAYER.md](system/modules/EXPERIENCE_LAYER.md) — User content & feedback

**Data Objects** (What gets stored/moved)
- [system/data-models/USER.md](system/data-models/USER.md) — Traveler profiles
- [system/data-models/ITINERARY.md](system/data-models/ITINERARY.md) — Trip plans
- [system/data-models/CITY.md](system/data-models/CITY.md) — Destination data
- [system/data-models/CONNECTION.md](system/data-models/CONNECTION.md) — Relationships
- [system/data-models/EXPERIENCE.md](system/data-models/EXPERIENCE.md) — User content

**AI Agents** (How thinking works)
- [system/agents/ITINERARY_PLANNER.md](system/agents/ITINERARY_PLANNER.md) — Plan generator
- [system/agents/TRAVELER_MATCHER.md](system/agents/TRAVELER_MATCHER.md) — Connection finder
- [system/agents/CITY_EXPERT.md](system/agents/CITY_EXPERT.md) — Local intelligence
- [system/agents/RECOMMENDATION_ENGINE.md](system/agents/RECOMMENDATION_ENGINE.md) — Personalization

**User Flows** (What users do)
- [system/workflows/TRIP_PLANNING_FLOW.md](system/workflows/TRIP_PLANNING_FLOW.md) — Create itinerary
- [system/workflows/TRAVELER_DISCOVERY_FLOW.md](system/workflows/TRAVELER_DISCOVERY_FLOW.md) — Find travelers
- [system/workflows/CHAT_EXPERIENCE.md](system/workflows/CHAT_EXPERIENCE.md) — Messaging
- [system/workflows/FEEDBACK_LOOP.md](system/workflows/FEEDBACK_LOOP.md) — System learns

**Design & Experience**
- [design/UX_PATTERNS.md](design/UX_PATTERNS.md) — Screens and flows
- [design/DATA_FLOW.md](design/DATA_FLOW.md) — How data moves
- [design/ERROR_HANDLING.md](design/ERROR_HANDLING.md) — Edge cases

**Testing & Simulation**
- [simulation/TEST_SCENARIOS.md](simulation/TEST_SCENARIOS.md) — User journeys to test
- [simulation/SAMPLE_DATA.md](simulation/SAMPLE_DATA.md) — Fake data for testing
- [simulation/AGENT_CONVERSATIONS.md](simulation/AGENT_CONVERSATIONS.md) — Example agent outputs

**Building & Deployment**
- [implementation/TECH_STACK.md](implementation/TECH_STACK.md) — Technology choices
- [implementation/API_SPEC.md](implementation/API_SPEC.md) — Module interfaces
- [implementation/DEPLOYMENT.md](implementation/DEPLOYMENT.md) — Infrastructure & scaling

---

## Decision Tree: "I Want to..."

**...add a new feature**
1. Add logic to which module? → `system/modules/[MODULE].md`
2. Does it need a new data object? → `system/data-models/[OBJECT].md`
3. Does it affect user flow? → `system/workflows/[FLOW].md`
4. UI changes? → `design/UX_PATTERNS.md`

**...understand the system**
→ Start: `system/OVERVIEW.md` → Then explore modules

**...design the AI**
→ `system/agents/[AGENT].md` + `system/modules/[RELATED_MODULE].md`

**...design user experience**
→ `design/UX_PATTERNS.md` → Reference `system/workflows/[FLOW].md`

**...test something**
→ `simulation/TEST_SCENARIOS.md` + `simulation/SAMPLE_DATA.md`

**...make a tech decision**
→ `implementation/TECH_STACK.md` + `docs/DECISIONS.md`

---

## How to Use This File with Claude

### Option 1: Explicit Instruction (Recommended)
Tell me: **"Use only QUICK_REF.md for context on this prompt"**

I will then:
- Read QUICK_REF.md
- Use the decision tree to find 1-2 target files
- Load only those files for your task

### Option 2: Add to Your Claude Instructions
If you set up `.instructions.md` or system prompt with:
> "For Atlas tasks, always start with QUICK_REF.md before loading full STRUCTURE_GUIDE"

Then I'll understand this automatically on every prompt.

### Option 3: No Explicit Instruction
I will load context based on what seems relevant to your question. This works fine but may use more tokens than necessary.

---

## File Reading Efficiency

**Smallest to Largest** (by typical content volume):
1. QUICK_REF.md (this file) — ~2KB
2. Individual module files — ~2-4KB each
3. STRUCTURE_GUIDE.md — ~15KB
4. Full system folder — ~50KB total
5. Everything — ~100KB total

---

## Most-Read Files (Start Here)

For new team members or quick onboarding:
1. README.md
2. CONTEXT.md
3. system/OVERVIEW.md
4. system/workflows/ (all 4 files)

For building:
1. Relevant workflow file
2. Relevant module file
3. Relevant data model file
4. design/UX_PATTERNS.md

For decision-making:
1. docs/ARCHITECTURE.md
2. docs/PRODUCT_VISION.md
3. docs/DECISIONS.md

---

## Adding New Information

Use this checklist to find where your info belongs:

- **Why question?** → CONTEXT.md or docs/DECISIONS.md
- **How question?** → system/modules/ or system/workflows/
- **What data question?** → system/data-models/
- **AI behavior?** → system/agents/
- **User sees what?** → design/UX_PATTERNS.md
- **How to build?** → implementation/
- **Is this valid?** → simulation/

---

**TL;DR:** Use this file to navigate. Tell me "Use QUICK_REF context only" to optimize token usage on simple tasks.
