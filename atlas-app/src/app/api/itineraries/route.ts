// POST /api/itineraries
// The core Atlas endpoint. Takes trip parameters, fetches city POIs,
// calls Claude to generate a day-by-day itinerary, and saves it to the DB.
//
// Source: system/agents/ITINERARY_PLANNER.md — Mode 1 (Initial Generation)

import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { db } from '@/lib/db'
import { generateItinerary } from '@/lib/claude'
import { saveItineraryDays } from '@/lib/itinerary-db'
import { checkItineraryGenerationLimit } from '@/lib/rate-limit'
import type { PartyComposition, TripGoal } from '@/generated/prisma/client'

export async function POST(req: NextRequest) {
  const session = await getServerSession(authOptions)
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  try {
  const rateLimit = await checkItineraryGenerationLimit(session.user.id)
  if (!rateLimit.allowed) {
    return NextResponse.json(
      { error: `Daily generation limit reached (${rateLimit.limit}/day). Resets at midnight UTC.` },
      { status: 429 }
    )
  }

  const body = await req.json()
  const { cityId, startDate, endDate, partySize, partyComposition, primaryGoal, budgetTotal } = body

  if (!cityId || !startDate || !endDate) {
    return NextResponse.json({ error: 'cityId, startDate, and endDate are required.' }, { status: 422 })
  }

  // Load city + top POIs (already sorted by rating in the DB)
  const city = await db.city.findUnique({
    where: { id: cityId },
    include: {
      pois: {
        where: { isActive: true },
        orderBy: { communityRating: 'desc' },
        take: 40,
      },
    },
  })
  if (!city) return NextResponse.json({ error: 'City not found.' }, { status: 404 })

  // Load user's travel identity for persona-aware generation
  const user = await db.user.findUnique({
    where: { id: session.user.id },
    select: {
      travelStyle: true,
      pacingPreference: true,
      budgetRange: true,
      interests: true,
      detectedPersonaType: true,
      socialLevel: true,
      riskTolerance: true,
    },
  })

  // Call Claude — this is the AI magic
  const generated = await generateItinerary(
    {
      destinationName: city.name,
      destinationCountry: city.country,
      startDate,
      endDate,
      partySize: partySize ?? 1,
      partyComposition: partyComposition ?? 'solo',
      primaryGoal: primaryGoal ?? 'discover',
      secondaryGoals: [],
      budgetTotal: budgetTotal ?? null,
      budgetRange: user?.budgetRange ?? undefined,
      constraints: [],
    },
    {
      travelStyle: user?.travelStyle ?? null,
      pacingPreference: user?.pacingPreference ?? null,
      interests: user?.interests ?? [],
      detectedPersonaType: user?.detectedPersonaType ?? null,
      budgetRange: user?.budgetRange ?? undefined,
      socialLevel: user?.socialLevel ?? null,
      riskTolerance: user?.riskTolerance ?? null,
    },
    city.pois
  )

  // Persist the itinerary and its days/activities in a transaction.
  // rootItineraryId is null on the initial version — null marks it as the root.
  const itinerary = await db.$transaction(async (tx) => {
    const created = await tx.itinerary.create({
      data: {
        userId: session.user.id,
        cityId: city.id,
        rootItineraryId: null,
        version: 1,
        versionReason: 'initial_generation',
        destinationName: city.name,
        destinationCountry: city.country,
        startDate: new Date(startDate),
        endDate: new Date(endDate),
        partySize: partySize ?? 1,
        partyComposition: (partyComposition as PartyComposition) ?? 'solo',
        primaryGoal: (primaryGoal as TripGoal) ?? 'discover',
        budgetTotal: budgetTotal ?? null,
        budgetEstimatedTotal: generated.budgetEstimatedTotal ?? null,
        budgetEstimatedDailyAvg: generated.budgetEstimatedDailyAvg ?? null,
        personaTypeSnapshot: user?.detectedPersonaType ?? null,
        travelStyleSnapshot: user?.travelStyle ?? null,
        pacingPreferenceSnapshot: user?.pacingPreference ?? null,
        budgetRangeSnapshot: user?.budgetRange ?? null,
        interestsSnapshot: user?.interests ?? [],
      },
    })

    await saveItineraryDays(tx, created.id, generated.days)
    return created
  })

  return NextResponse.json({ itineraryId: itinerary.id }, { status: 201 })

  } catch (err: any) {
    console.error('[POST /api/itineraries]', err)
    const msg = err?.message?.includes('API key')
      ? 'AI service error: invalid or missing API key.'
      : err?.status === 429
      ? 'AI quota exceeded. Please wait a minute and try again.'
      : 'Failed to generate itinerary. Please try again.'
    return NextResponse.json({ error: msg }, { status: 500 })
  }
}

// GET /api/itineraries — list the latest version of each trip chain for the current user.
// Uses DISTINCT ON (PostgreSQL) to return the highest-version itinerary per root ID,
// so a refined trip always surfaces its latest version, not the stale original.
export async function GET(req: NextRequest) {
  const session = await getServerSession(authOptions)
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const trips = await db.$queryRaw<{
    id: string
    destination_name: string
    destination_country: string
    start_date: Date
    end_date: Date
    party_composition: string | null
    budget_estimated_total: number | null
    persona_type_snapshot: string | null
    is_completed: boolean
    version: number
    created_at: Date
  }[]>`
    SELECT DISTINCT ON (COALESCE(root_itinerary_id, id))
      id,
      destination_name,
      destination_country,
      start_date,
      end_date,
      party_composition,
      budget_estimated_total,
      persona_type_snapshot,
      is_completed,
      version,
      created_at
    FROM itineraries
    WHERE user_id = ${session.user.id}::uuid
      AND is_archived = false
    ORDER BY COALESCE(root_itinerary_id, id), version DESC, created_at DESC
  `

  return NextResponse.json({
    trips: trips.map((t) => ({
      id: t.id,
      destinationName: t.destination_name,
      destinationCountry: t.destination_country,
      startDate: t.start_date,
      endDate: t.end_date,
      partyComposition: t.party_composition,
      budgetEstimatedTotal: t.budget_estimated_total,
      personaTypeSnapshot: t.persona_type_snapshot,
      isCompleted: t.is_completed,
      version: t.version,
      createdAt: t.created_at,
    })),
  })
}
