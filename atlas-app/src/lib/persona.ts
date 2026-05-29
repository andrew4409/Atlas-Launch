// Persona detection from onboarding questionnaire responses.
//
// How it works: The user answers 7 questions during onboarding.
// We map those answers to a persona type + confidence score.
// The persona drives how the AI generates itineraries.
//
// Source: system/agents/ITINERARY_PLANNER.md — Persona Matching
// Source: system/data-models/USER.md — detected_persona_type

import type {
  TravelStyle,
  PacingPreference,
  BudgetRange,
  GroupType,
  RiskTolerance,
  SocialLevel,
} from '@/generated/prisma/client'

export interface OnboardingAnswers {
  travelStyle: TravelStyle
  pacingPreference: PacingPreference
  budgetRange: BudgetRange
  groupType: GroupType
  interests: string[]
  riskTolerance: RiskTolerance
  socialLevel: SocialLevel
}

export interface PersonaResult {
  personaType: string
  confidence: number  // 0-1
  description: string
}

// Persona scoring rules.
// Each persona has a set of signals. More matching signals = higher confidence.
const PERSONA_RULES: Array<{
  name: string
  description: string
  signals: Partial<OnboardingAnswers>[]
  requiredSignals: number
}> = [
  {
    name: 'Adventure Backpacker',
    description: 'Budget-conscious solo explorer who loves local culture and social connections',
    signals: [
      { travelStyle: 'budget' },
      { travelStyle: 'adventure' },
      { groupType: 'solo' },
      { riskTolerance: 'adventurous' },
      { riskTolerance: 'thrill_seeker' },
      { pacingPreference: 'packed' },
      { socialLevel: 'extrovert' },
      { socialLevel: 'very_social' },
    ],
    requiredSignals: 3,
  },
  {
    name: 'Family Planner',
    description: 'Safety-conscious parent focused on kid-friendly activities and smooth logistics',
    signals: [
      { groupType: 'family_small' },
      { groupType: 'family_large' },
      { riskTolerance: 'very_safe' },
      { riskTolerance: 'moderately_safe' },
      { pacingPreference: 'very_relaxed' },
      { pacingPreference: 'flexible' },
    ],
    requiredSignals: 2,
  },
  {
    name: 'Luxury Explorer',
    description: 'High-budget traveler seeking premium experiences and exclusive access',
    signals: [
      { travelStyle: 'luxury' },
      { budgetRange: 'luxury' },
      { budgetRange: 'very_flexible' },
      { pacingPreference: 'very_relaxed' },
    ],
    requiredSignals: 2,
  },
  {
    name: 'Cultural Explorer',
    description: 'Curious traveler who prioritizes history, art, and authentic local experiences',
    signals: [
      { travelStyle: 'balanced' },
      { travelStyle: 'relaxed' },
      { riskTolerance: 'moderately_safe' },
    ],
    requiredSignals: 1,
  },
  {
    name: 'Food Traveler',
    description: 'Culinary-driven explorer who plans trips around restaurants and local markets',
    signals: [
      { travelStyle: 'balanced' },
      { pacingPreference: 'mixed' },
    ],
    requiredSignals: 1,
  },
  {
    name: 'Digital Nomad',
    description: 'Remote worker looking for reliable Wi-Fi, coworking spaces, and long-term stays',
    signals: [
      { groupType: 'solo' },
      { pacingPreference: 'very_relaxed' },
      { pacingPreference: 'flexible' },
      { budgetRange: 'mid' },
      { budgetRange: 'mid_high' },
    ],
    requiredSignals: 2,
  },
  {
    name: 'Couples Traveler',
    description: 'Romantic explorer seeking shared experiences, scenic spots, and private moments',
    signals: [
      { groupType: 'couple' },
      { travelStyle: 'relaxed' },
      { travelStyle: 'balanced' },
    ],
    requiredSignals: 1,
  },
  {
    name: 'Weekend Escapist',
    description: 'Busy professional fitting travel into short windows with maximum efficiency',
    signals: [
      { pacingPreference: 'packed' },
      { budgetRange: 'mid' },
      { budgetRange: 'mid_high' },
    ],
    requiredSignals: 2,
  },
]

// Interest-based persona boosters
const INTEREST_PERSONA_BOOST: Record<string, string> = {
  food: 'Food Traveler',
  cooking: 'Food Traveler',
  nightlife: 'Adventure Backpacker',
  adventure: 'Adventure Backpacker',
  hiking: 'Adventure Backpacker',
  culture: 'Cultural Explorer',
  history: 'Cultural Explorer',
  art: 'Cultural Explorer',
  museums: 'Cultural Explorer',
  relaxation: 'Luxury Explorer',
  wellness: 'Luxury Explorer',
  romance: 'Couples Traveler',
}

export function detectPersona(answers: OnboardingAnswers): PersonaResult {
  const scores: Record<string, number> = {}

  // Score each persona by matching signals
  for (const rule of PERSONA_RULES) {
    let matches = 0
    for (const signal of rule.signals) {
      const [key, value] = Object.entries(signal)[0] as [keyof OnboardingAnswers, string]
      if (key === 'interests') continue
      if (answers[key] === value) matches++
    }
    if (matches >= rule.requiredSignals) {
      // Primary: absolute match count (more matching signals = stronger fit).
      // Secondary: ratio as fractional tiebreaker so personas with a high hit-rate
      // win when two personas have the same absolute count.
      scores[rule.name] = matches + (matches / rule.signals.length) * 0.1
    }
  }

  // Apply interest boosts
  for (const interest of answers.interests) {
    const boostPersona = INTEREST_PERSONA_BOOST[interest.toLowerCase()]
    if (boostPersona) {
      scores[boostPersona] = (scores[boostPersona] ?? 0) + 0.1
    }
  }

  // Find the top scorer
  const sorted = Object.entries(scores).sort(([, a], [, b]) => b - a)

  if (sorted.length === 0) {
    // Fallback: assign based on group type
    const fallbacks: Record<string, string> = {
      solo: 'Adventure Backpacker',
      couple: 'Couples Traveler',
      family_small: 'Family Planner',
      family_large: 'Family Planner',
      small_group: 'Cultural Explorer',
    }
    return {
      personaType: fallbacks[answers.groupType] ?? 'Cultural Explorer',
      confidence: 0.5,
      description: PERSONA_RULES.find(r => r.name === (fallbacks[answers.groupType] ?? 'Cultural Explorer'))?.description ?? '',
    }
  }

  const [topPersona, topScore] = sorted[0]
  const rule = PERSONA_RULES.find(r => r.name === topPersona)!

  // Normalize confidence: cap at 0.95 (nothing is 100% certain)
  const confidence = Math.min(0.5 + topScore * 0.45, 0.95)

  return {
    personaType: topPersona,
    confidence: Math.round(confidence * 100) / 100,
    description: rule.description,
  }
}
