import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { db } from '@/lib/db'
import type { PartyComposition } from '@/generated/prisma/client'

// GET /api/pois/:id/reviews
export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params
  const { searchParams } = new URL(req.url)
  const limit  = Math.min(Math.max(parseInt(searchParams.get('limit')  ?? '20') || 20, 1), 50)
  const offset = Math.max(parseInt(searchParams.get('offset') ?? '0') || 0, 0)

  const VALID_PARTY = ['solo','couple','small_group_2_3','friend_group_4plus','family_young_kids','family_older_kids','family_mixed','multi_generation']
  const rawParty = searchParams.get('party')
  const partyFilter = rawParty && VALID_PARTY.includes(rawParty) ? (rawParty as PartyComposition) : null

  const reviews = await db.poiReview.findMany({
    where: {
      poiId: id,
      isVisible: true,
      ...(partyFilter && { partyContext: partyFilter }),
    },
    orderBy: { createdAt: 'desc' },
    take: limit,
    skip: offset,
    select: {
      id: true,
      rating: true,
      content: true,
      bestForTags: true,
      visitedAt: true,
      partyContext: true,
      createdAt: true,
      user: {
        select: {
          id: true,
          username: true,
          firstName: true,
          communityKarmaScore: true,
          detectedPersonaType: true,
        },
      },
    },
  })

  return NextResponse.json({ reviews })
}

// POST /api/pois/:id/reviews
export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await getServerSession(authOptions)
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const { id: poiId } = await params
  const body = await req.json()
  const { rating, content, bestForTags, visitedAt, partyContext, itineraryId } = body

  if (!rating || rating < 1 || rating > 5) {
    return NextResponse.json({ error: 'rating must be 1–5.' }, { status: 422 })
  }

  const poi = await db.poi.findUnique({ where: { id: poiId }, select: { id: true } })
  if (!poi) return NextResponse.json({ error: 'POI not found.' }, { status: 404 })

  const review = await db.$transaction(async (tx) => {
    const created = await tx.poiReview.create({
      data: {
        poiId,
        userId: session.user.id,
        itineraryId: itineraryId ?? null,
        rating,
        content:      content?.trim() || null,
        bestForTags:  bestForTags ?? [],
        visitedAt:    visitedAt ? new Date(visitedAt) : null,
        partyContext: (partyContext as PartyComposition) ?? null,
        // Auto-approve in Phase 1
        isVisible: true,
        moderatedAt: new Date(),
      },
    })

    // Recalculate POI community rating
    const agg = await tx.poiReview.aggregate({
      where: { poiId, isVisible: true },
      _avg: { rating: true },
      _count: { id: true },
    })
    await tx.poi.update({
      where: { id: poiId },
      data: {
        communityRating: agg._avg.rating ?? null,
        communityReviewsCount: agg._count.id,
      },
    })
    await tx.user.update({
      where: { id: session.user.id },
      data: { totalReviewsWritten: { increment: 1 } },
    })
    return created
  })

  return NextResponse.json({ reviewId: review.id }, { status: 201 })
}
