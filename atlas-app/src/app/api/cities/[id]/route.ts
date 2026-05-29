// GET /api/cities/:id
// Returns a city with its top POIs — used to populate the city preview card
// and to feed POI data into the itinerary generator.

import { NextResponse } from 'next/server'
import { db } from '@/lib/db'

export async function GET(_req: Request, ctx: { params: Promise<{ id: string }> }) {
  const { id } = await ctx.params

  const city = await db.city.findUnique({
    where: { id },
    include: {
      neighborhoods: {
        where: { isActive: true },
        select: { id: true, name: true, bestForTags: true, vibeNotes: true, safetyLevel: true },
      },
      pois: {
        where: { isActive: true },
        orderBy: { communityRating: 'desc' },
        take: 40,
        select: {
          id: true,
          name: true,
          category: true,
          type: true,
          description: true,
          typicalDurationMinutes: true,
          costEstimateUsd: true,
          communityRating: true,
          communityReviewsCount: true,
          bestForTags: true,
          isLocalGem: true,
          isTouristTrap: true,
          isWeatherDependent: true,
          accessibilityNotes: true,
          insiderTips: true,
          safetyNotes: true,
          activeAlert: true,
        },
      },
    },
  })

  if (!city) return NextResponse.json({ error: 'City not found' }, { status: 404 })

  return NextResponse.json({ city })
}
