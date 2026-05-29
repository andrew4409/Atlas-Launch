// POST /api/itineraries/:id/refine
// Takes user feedback, calls Claude to revise the itinerary,
// and creates a new version (new DB row linked via parentVersionId).
// Source: system/agents/ITINERARY_PLANNER.md — Mode 2 (User Feedback Loop)

import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { db } from '@/lib/db'
import { refineItinerary } from '@/lib/claude'
import { saveItineraryDays } from '@/lib/itinerary-db'
import { checkItineraryRefinementLimit } from '@/lib/rate-limit'
import type { PartyComposition, TripGoal } from '@/generated/prisma/client'

export async function POST(req: NextRequest, ctx: { params: Promise<{ id: string }> }) {
  const session = await getServerSession(authOptions)
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const { id } = await ctx.params

  const rateLimit = await checkItineraryRefinementLimit(session.user.id)
  if (!rateLimit.allowed) {
    return NextResponse.json(
      { error: `Daily refinement limit reached (${rateLimit.limit}/day). Resets at midnight UTC.` },
      { status: 429 }
    )
  }

  try {

  const { feedbackText, feedbackType } = await req.json()

  if (!feedbackText?.trim()) {
    return NextResponse.json({ error: 'Feedback text is required.' }, { status: 422 })
  }

  // Load the existing itinerary with its days and activities
  const existing = await db.itinerary.findUnique({
    where: { id },
    include: {
      days: {
        orderBy: { dayNumber: 'asc' },
        include: { activities: { orderBy: { sequenceOrder: 'asc' } } },
      },
    },
  })

  if (!existing || existing.userId !== session.user.id) {
    return NextResponse.json({ error: 'Not found.' }, { status: 404 })
  }

  // Shape existing days for the Claude prompt
  const existingDays = existing.days.map((d) => ({
    dayNumber: d.dayNumber,
    date: d.date.toISOString().split('T')[0],
    theme: d.theme ?? '',
    activities: d.activities.map((a) => ({
      sequenceOrder: a.sequenceOrder,
      timeSlot: (a.timeSlot ?? 'flexible') as 'morning' | 'afternoon' | 'evening' | 'flexible',
      startTime: a.startTime ?? undefined,
      durationMinutes: a.durationMinutes ?? undefined,
      name: a.name,
      category: a.category ?? 'attraction',
      type: a.type ?? undefined,
      locationName: a.locationName ?? undefined,
      neighborhood: a.neighborhood ?? undefined,
      rationale: a.rationale ?? '',
      relevanceScore: a.relevanceScore ?? undefined,
      costEstimate: a.costEstimate ?? undefined,
      travelTimeFromPreviousMinutes: a.travelTimeFromPreviousMinutes ?? undefined,
      isFlexible: a.isFlexible,
      isWeatherDependent: a.isWeatherDependent,
      bestForTags: a.bestForTags,
      postedWarnings: a.postedWarnings,
      isLocalGem: a.isLocalGem,
      isTouristTrap: a.isTouristTrap,
    })),
    dailyNotes: d.dailyNotes ?? undefined,
  }))

  const generated = await refineItinerary(
    existingDays,
    feedbackText,
    feedbackType ?? 'custom',
    {
      destinationName: existing.destinationName,
      destinationCountry: existing.destinationCountry,
      startDate: existing.startDate.toISOString().split('T')[0],
      endDate: existing.endDate.toISOString().split('T')[0],
      partySize: existing.partySize,
      partyComposition: existing.partyComposition ?? 'solo',
      primaryGoal: existing.primaryGoal ?? 'discover',
      secondaryGoals: existing.secondaryGoals,
      budgetTotal: existing.budgetTotal ?? undefined,
      constraints: existing.constraints,
    },
    {
      detectedPersonaType: existing.personaTypeSnapshot,
      interests: existing.interestsSnapshot,
    }
  )

  // Create a new itinerary version in a transaction.
  // rootItineraryId propagates the chain head: use the parent's root if it has one,
  // otherwise the parent itself is the root.
  const newItinerary = await db.$transaction(async (tx) => {
    const created = await tx.itinerary.create({
      data: {
        userId: session.user.id,
        cityId: existing.cityId,
        rootItineraryId: existing.rootItineraryId ?? existing.id,
        version: existing.version + 1,
        parentVersionId: existing.id,
        versionReason: 'user_feedback',
        destinationName: existing.destinationName,
        destinationCountry: existing.destinationCountry,
        startDate: existing.startDate,
        endDate: existing.endDate,
        partySize: existing.partySize,
        partyComposition: existing.partyComposition as PartyComposition,
        primaryGoal: existing.primaryGoal as TripGoal,
        budgetTotal: existing.budgetTotal,
        budgetEstimatedTotal: generated.budgetEstimatedTotal ?? existing.budgetEstimatedTotal,
        budgetEstimatedDailyAvg: generated.budgetEstimatedDailyAvg ?? existing.budgetEstimatedDailyAvg,
        personaTypeSnapshot: existing.personaTypeSnapshot,
        travelStyleSnapshot: existing.travelStyleSnapshot,
        pacingPreferenceSnapshot: existing.pacingPreferenceSnapshot,
        budgetRangeSnapshot: existing.budgetRangeSnapshot,
        interestsSnapshot: existing.interestsSnapshot,
        constraints: existing.constraints,
        secondaryGoals: existing.secondaryGoals,
      },
    })

    await saveItineraryDays(tx, created.id, generated.days)
    return created
  })

  return NextResponse.json({
    itineraryId: newItinerary.id,
    version: newItinerary.version,
    changeSummary: generated.changeSummary ?? '',
  }, { status: 201 })

  } catch (err: any) {
    console.error('[POST /api/itineraries/:id/refine]', err)
    const msg = err?.status === 429
      ? 'AI quota exceeded. Please wait a minute and try again.'
      : err?.message?.includes('API key')
      ? 'AI service error: invalid or missing API key.'
      : 'Failed to refine itinerary. Please try again.'
    return NextResponse.json({ error: msg }, { status: 500 })
  }
}
