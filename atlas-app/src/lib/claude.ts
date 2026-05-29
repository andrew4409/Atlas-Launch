// AI wrapper for Atlas — OpenRouter (Llama 3.3 70B, free tier).
// Drop-in replacement for the previous Gemini client.
// Free model: meta-llama/llama-3.3-70b-instruct:free

import OpenAI from 'openai'
import type { Poi } from '@/generated/prisma/client'

const client = new OpenAI({
  baseURL: 'https://openrouter.ai/api/v1',
  apiKey: process.env.OPENROUTER_API_KEY!,
  defaultHeaders: {
    'HTTP-Referer': 'http://localhost:3000',
    'X-Title': 'Atlas AI Travel Planner',
  },
})

const MODEL = 'meta-llama/llama-3.3-70b-instruct:free'

// Retry up to 3 times on 429 rate-limit responses.
// Respects the Retry-After header when present; otherwise backs off at 15s, 30s, 60s.
async function generate(prompt: string): Promise<string> {
  const delays = [15_000, 30_000, 60_000]

  for (let attempt = 0; attempt <= delays.length; attempt++) {
    try {
      const response = await client.chat.completions.create({
        model: MODEL,
        messages: [{ role: 'user', content: prompt }],
        temperature: 0.7,
      })
      return response.choices[0]?.message?.content ?? ''
    } catch (err: any) {
      const isRateLimit = err?.status === 429
      if (!isRateLimit || attempt === delays.length) throw err

      const retryAfterHeader = err?.headers?.['retry-after']
      const wait = retryAfterHeader ? parseInt(retryAfterHeader) * 1000 : delays[attempt]
      await new Promise(r => setTimeout(r, wait))
    }
  }

  throw new Error('Max retries exceeded')
}

// ─────────────────────────────────────────────
// Types for itinerary generation
// ─────────────────────────────────────────────

export interface TripParams {
  destinationName: string
  destinationCountry: string
  startDate: string   // YYYY-MM-DD
  endDate: string     // YYYY-MM-DD
  partySize: number
  partyComposition: string
  primaryGoal: string
  secondaryGoals: string[]
  budgetTotal?: number
  budgetRange?: string
  constraints: string[]
  specialContext?: string
}

export interface GeneratedActivity {
  sequenceOrder: number
  timeSlot: 'morning' | 'afternoon' | 'evening' | 'flexible'
  startTime?: string
  durationMinutes?: number
  name: string
  category: string
  type?: string
  locationName?: string
  neighborhood?: string
  rationale: string
  relevanceScore?: number
  costEstimate?: number
  travelTimeFromPreviousMinutes?: number
  isFlexible: boolean
  isWeatherDependent?: boolean
  bestForTags: string[]
  postedWarnings?: string[]
  isLocalGem?: boolean
  isTouristTrap?: boolean
}

export interface GeneratedDay {
  dayNumber: number
  date: string
  theme: string
  activities: GeneratedActivity[]
  dailyNotes?: string
}

export interface GeneratedItinerary {
  days: GeneratedDay[]
  budgetEstimatedTotal?: number
  budgetEstimatedDailyAvg?: number
  changeSummary?: string
}

// ─────────────────────────────────────────────
// ITINERARY_PLANNER Mode 1: Initial Generation
// ─────────────────────────────────────────────

export async function generateItinerary(
  tripParams: TripParams,
  userPersona: {
    travelStyle?: string | null
    pacingPreference?: string | null
    interests: string[]
    detectedPersonaType?: string | null
    budgetRange?: string | null
    socialLevel?: string | null
    riskTolerance?: string | null
  },
  cityPois: Pick<Poi, 'name' | 'category' | 'type' | 'description' | 'typicalDurationMinutes' | 'costEstimateUsd' | 'communityRating' | 'bestForTags' | 'isLocalGem' | 'isTouristTrap' | 'safetyNotes' | 'insiderTips' | 'activeAlert'>[]
): Promise<GeneratedItinerary> {
  const durationDays = Math.round(
    (new Date(tripParams.endDate).getTime() - new Date(tripParams.startDate).getTime()) / (1000 * 60 * 60 * 24)
  ) + 1

  const poisSummary = cityPois
    .slice(0, 40)
    .map(p => `- ${p.name} (${p.category}${p.type ? ` / ${p.type}` : ''}): ${p.description ?? ''} | Rating: ${p.communityRating ?? 'unrated'} | Cost: $${p.costEstimateUsd ?? 0} | Best for: ${p.bestForTags.join(', ')} | Duration: ${p.typicalDurationMinutes ?? '?'} min${p.isLocalGem ? ' [LOCAL GEM]' : ''}${p.isTouristTrap ? ' [TOURIST TRAP - avoid unless user specifically wants]' : ''}${p.activeAlert ? ` [ALERT: ${p.activeAlert}]` : ''}`)
    .join('\n')

  const prompt = `You are Atlas AI's ITINERARY_PLANNER. Generate a personalized day-by-day travel itinerary.

## TRAVELER PROFILE
- Persona: ${userPersona.detectedPersonaType ?? 'Unknown'}
- Travel Style: ${userPersona.travelStyle ?? 'balanced'}
- Pacing Preference: ${userPersona.pacingPreference ?? 'mixed'}
- Budget Range: ${userPersona.budgetRange ?? tripParams.budgetRange ?? 'mid'}
- Interests: ${userPersona.interests.join(', ') || 'general'}
- Social Level: ${userPersona.socialLevel ?? 'ambivert'}
- Risk Tolerance: ${userPersona.riskTolerance ?? 'moderately_safe'}

## TRIP PARAMETERS
- Destination: ${tripParams.destinationName}, ${tripParams.destinationCountry}
- Dates: ${tripParams.startDate} to ${tripParams.endDate} (${durationDays} days)
- Party: ${tripParams.partySize} person(s), ${tripParams.partyComposition}
- Primary Goal: ${tripParams.primaryGoal}
- Secondary Goals: ${tripParams.secondaryGoals.join(', ') || 'none'}
- Total Budget: ${tripParams.budgetTotal ? `$${tripParams.budgetTotal}` : 'Not specified'}
- Constraints: ${tripParams.constraints.join(', ') || 'none'}
${tripParams.specialContext ? `- Context: ${tripParams.specialContext}` : ''}

## AVAILABLE POINTS OF INTEREST
${poisSummary}

## INSTRUCTIONS
Create a realistic, persona-driven day-by-day itinerary. Follow these rules:
1. Pacing: ${userPersona.pacingPreference === 'packed' ? '4-6 activities/day' : userPersona.pacingPreference === 'very_relaxed' ? '2-3 activities/day with free time' : '3-4 activities/day with balance'}
2. For each activity, write a 1-sentence rationale explaining why it suits THIS specific traveler
3. Cluster activities geographically to minimize travel time
4. Mix activity types each day (don't do 4 museums in one day)
5. Mark outdoor/weather-dependent activities with isWeatherDependent: true
6. Mark iconic/must-see activities with isFlexible: false
7. Budget-conscious travelers get free or low-cost alternatives
8. Include cost estimates where available
9. Day 1 should be lighter (arrival day), Day ${durationDays} should end early (departure day)

Return ONLY valid JSON matching this exact structure (no markdown, no explanation):
{
  "days": [
    {
      "dayNumber": 1,
      "date": "YYYY-MM-DD",
      "theme": "Brief theme name",
      "activities": [
        {
          "sequenceOrder": 1,
          "timeSlot": "morning|afternoon|evening|flexible",
          "startTime": "HH:MM",
          "durationMinutes": 90,
          "name": "Activity name",
          "category": "cultural|dining|outdoor|etc",
          "type": "museum|restaurant|etc",
          "locationName": "Place name",
          "neighborhood": "Neighborhood name",
          "rationale": "Why this suits this traveler",
          "relevanceScore": 0.85,
          "costEstimate": 15,
          "travelTimeFromPreviousMinutes": 10,
          "isFlexible": true,
          "isWeatherDependent": false,
          "bestForTags": ["solo_travelers", "culture"],
          "postedWarnings": [],
          "isLocalGem": false,
          "isTouristTrap": false
        }
      ],
      "dailyNotes": "Optional notes for the day"
    }
  ],
  "budgetEstimatedTotal": 850,
  "budgetEstimatedDailyAvg": 120
}`

  const text = await generate(prompt)
  const jsonMatch = text.match(/\{[\s\S]*\}/)
  if (!jsonMatch) throw new Error('No JSON in model response')

  return JSON.parse(jsonMatch[0]) as GeneratedItinerary
}

// ─────────────────────────────────────────────
// ITINERARY_PLANNER Mode 2: User Feedback Refinement
// ─────────────────────────────────────────────

export async function refineItinerary(
  existingDays: GeneratedDay[],
  feedbackText: string,
  feedbackType: string,
  tripParams: TripParams,
  userPersona: { detectedPersonaType?: string | null; interests: string[] }
): Promise<GeneratedItinerary> {
  const prompt = `You are Atlas AI's ITINERARY_PLANNER. A traveler has reviewed their generated itinerary and wants changes.

## CURRENT ITINERARY
${JSON.stringify(existingDays, null, 2)}

## TRAVELER FEEDBACK
Type: ${feedbackType}
Message: "${feedbackText}"

## TRAVELER PROFILE
- Persona: ${userPersona.detectedPersonaType ?? 'Unknown'}
- Interests: ${userPersona.interests.join(', ')}

## INSTRUCTIONS
Revise the itinerary based on the feedback. Rules:
1. Only change what the feedback requests — preserve the rest
2. Keep all activities marked isFlexible: false unless the user explicitly asked to change them
3. Maintain the same number of days
4. Return a changeSummary string explaining what you changed

Return ONLY valid JSON with the same structure as the input, plus a "changeSummary" field at the top level (no markdown, no explanation).`

  const text = await generate(prompt)
  const jsonMatch = text.match(/\{[\s\S]*\}/)
  if (!jsonMatch) throw new Error('No JSON in model response')

  return JSON.parse(jsonMatch[0]) as GeneratedItinerary
}
