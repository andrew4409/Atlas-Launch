// GET /api/cities?search=bar&best_for=families
// Returns active cities for destination autocomplete on the plan page.

import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url)
  const search = searchParams.get('search') ?? ''
  const bestFor = searchParams.get('best_for')

  const cities = await db.city.findMany({
    where: {
      isActive: true,
      ...(search && {
        OR: [
          { name: { contains: search, mode: 'insensitive' } },
          { country: { contains: search, mode: 'insensitive' } },
        ],
      }),
      ...(bestFor && { bestForTags: { has: bestFor } }),
    },
    select: {
      id: true,
      name: true,
      country: true,
      region: true,
      description: true,
      bestForTags: true,
      budgetDailyLow: true,
      budgetDailyMid: true,
      budgetDailyHigh: true,
      peakSeasonMonths: true,
    },
    orderBy: { name: 'asc' },
    take: 20,
  })

  return NextResponse.json({ cities })
}
