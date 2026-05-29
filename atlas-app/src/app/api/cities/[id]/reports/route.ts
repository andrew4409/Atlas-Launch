// GET /api/cities/:id/reports?limit=10&offset=0
// Returns public trip experience reports for a destination.
// Public — no auth required. Results sorted by most recently published.

import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params
  const { searchParams } = new URL(req.url)
  const limit = Math.min(Math.max(Number(searchParams.get('limit') ?? '10') || 10, 1), 50)
  const offset = Math.max(Number(searchParams.get('offset') ?? '0') || 0, 0)
  const VALID_PARTY = ['solo','couple','small_group_2_3','friend_group_4plus','family_young_kids','family_older_kids','family_mixed','multi_generation']
  const rawParty = searchParams.get('party')
  const partyFilter = rawParty && VALID_PARTY.includes(rawParty) ? rawParty : undefined

  const reports = await db.itinerary.findMany({
    where: {
      cityId: id,
      isPublicReport: true,
      isCompleted: true,
      ...(partyFilter && { partyComposition: partyFilter as any }),
    },
    orderBy: { reportPublishedAt: 'desc' },
    skip: offset,
    take: limit,
    select: {
      id: true,
      reportTitle: true,
      reportSummary: true,
      reportPublishedAt: true,
      destinationName: true,
      startDate: true,
      endDate: true,
      partySize: true,
      partyComposition: true,
      personaTypeSnapshot: true,
      overallSatisfaction: true,
      wouldFollowAgain: true,
      whatWentWell: true,
      budgetEstimatedTotal: true,
      budgetActualTotal: true,
      version: true,
      user: {
        select: {
          username: true,
          firstName: true,
          detectedPersonaType: true,
          totalTripsCompleted: true,
          isVerifiedTraveler: true,
          communityKarmaScore: true,
        },
      },
      days: {
        orderBy: { dayNumber: 'asc' },
        select: {
          dayNumber: true,
          theme: true,
          activities: {
            orderBy: { sequenceOrder: 'asc' },
            take: 4,
            select: {
              name: true,
              timeSlot: true,
              costEstimate: true,
              userRating: true,
              isLocalGem: true,
              rationale: true,
            },
          },
        },
      },
    },
  })

  const total = await db.itinerary.count({
    where: {
      cityId: id,
      isPublicReport: true,
      isCompleted: true,
      ...(partyFilter && { partyComposition: partyFilter as any }),
    },
  })

  return NextResponse.json({ reports, total })
}
