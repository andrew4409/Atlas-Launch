// POST /api/onboarding
// Saves the 7 onboarding answers to the user's travel identity
// and runs persona detection. Called after the questionnaire is submitted.

import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { db } from '@/lib/db'
import { detectPersona } from '@/lib/persona'

// Allowed enum values mirror the Prisma schema enums
const VALID: Record<string, readonly string[]> = {
  travelStyle:       ['luxury', 'budget', 'adventure', 'relaxed', 'balanced'],
  pacingPreference:  ['packed', 'mixed', 'very_relaxed', 'flexible'],
  budgetRange:       ['low', 'mid', 'mid_high', 'luxury', 'very_flexible'],
  groupType:         ['solo', 'couple', 'small_group', 'family_small', 'family_large'],
  riskTolerance:     ['very_safe', 'moderately_safe', 'adventurous', 'thrill_seeker'],
  socialLevel:       ['introvert', 'ambivert', 'extrovert', 'very_social'],
}
const VALID_INTERESTS = ['culture', 'food', 'nature', 'adventure', 'nightlife', 'relaxation', 'shopping', 'art', 'romance', 'cooking', 'history', 'museums', 'hiking', 'wellness']

export async function POST(req: NextRequest) {
  const session = await getServerSession(authOptions)
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const body = await req.json().catch(() => null)
  if (!body) return NextResponse.json({ error: 'Invalid JSON.' }, { status: 400 })

  // Validate every enum field
  for (const [field, allowed] of Object.entries(VALID)) {
    if (!allowed.includes(body[field])) {
      return NextResponse.json({ error: `Invalid value for ${field}.` }, { status: 422 })
    }
  }

  // Validate interests array
  if (!Array.isArray(body.interests) || body.interests.length === 0 || body.interests.length > 10) {
    return NextResponse.json({ error: 'interests must be an array of 1–10 items.' }, { status: 422 })
  }
  const badInterest = body.interests.find((i: unknown) => typeof i !== 'string' || !VALID_INTERESTS.includes(i as string))
  if (badInterest !== undefined) {
    return NextResponse.json({ error: `Invalid interest: "${badInterest}".` }, { status: 422 })
  }

  const answers = {
    travelStyle: body.travelStyle,
    pacingPreference: body.pacingPreference,
    budgetRange: body.budgetRange,
    groupType: body.groupType,
    interests: body.interests as string[],
    riskTolerance: body.riskTolerance,
    socialLevel: body.socialLevel,
  }

  const { personaType, confidence } = detectPersona(answers as any)

  await db.user.update({
    where: { id: session.user.id },
    data: {
      ...answers,
      detectedPersonaType: personaType,
      personaConfidence: confidence,
      onboardingComplete: true,
    },
  })

  return NextResponse.json({ personaType, confidence })
}
