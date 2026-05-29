import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { db } from '@/lib/db'

// POST /api/itineraries/:id/feedback
// Marks the trip as completed and saves post-trip feedback.
export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await getServerSession(authOptions)
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const { id } = await params
  const body = await req.json()
  const {
    overallSatisfaction,
    wouldFollowAgain,
    whatWentWell,
    whatCouldImprove,
    activitiesCompletedCount,
  } = body

  if (
    overallSatisfaction === undefined ||
    typeof overallSatisfaction !== 'number' ||
    overallSatisfaction < 1 ||
    overallSatisfaction > 5
  ) {
    return NextResponse.json({ error: 'overallSatisfaction must be a number 1–5.' }, { status: 422 })
  }
  if (whatWentWell && typeof whatWentWell === 'string' && whatWentWell.length > 2000) {
    return NextResponse.json({ error: 'whatWentWell must be 2000 characters or fewer.' }, { status: 422 })
  }
  if (whatCouldImprove && typeof whatCouldImprove === 'string' && whatCouldImprove.length > 2000) {
    return NextResponse.json({ error: 'whatCouldImprove must be 2000 characters or fewer.' }, { status: 422 })
  }

  const itinerary = await db.itinerary.findUnique({
    where: { id },
    select: { userId: true, isCompleted: true },
  })

  if (!itinerary) return NextResponse.json({ error: 'Not found.' }, { status: 404 })
  if (itinerary.userId !== session.user.id)
    return NextResponse.json({ error: 'Forbidden.' }, { status: 403 })

  // Load user's current satisfaction stats to recompute the rolling average.
  const user = await db.user.findUnique({
    where: { id: session.user.id },
    select: { totalTripsCompleted: true, averageSatisfactionRating: true },
  })

  if (!user) return NextResponse.json({ error: 'User not found.' }, { status: 404 })

  // Rolling average: newAvg = (oldAvg * oldCount + newRating) / (oldCount + 1)
  const oldCount = user.totalTripsCompleted
  const oldAvg = user.averageSatisfactionRating ?? 0
  const newAvg = (oldAvg * oldCount + overallSatisfaction) / (oldCount + 1)

  await db.$transaction([
    db.itinerary.update({
      where: { id },
      data: {
        isCompleted: true,
        overallSatisfaction,
        wouldFollowAgain: wouldFollowAgain ?? null,
        whatWentWell: whatWentWell?.trim() || null,
        whatCouldImprove: whatCouldImprove?.trim() || null,
        activitiesCompletedCount: activitiesCompletedCount ?? null,
        feedbackTimestamp: new Date(),
      },
    }),
    // Update trip count, satisfaction average, and trip duration average.
    // These fields are read by the ITINERARY_PLANNER and RECOMMENDATION_ENGINE
    // to improve future suggestions — closing the learning loop from the design.
    db.user.update({
      where: { id: session.user.id },
      data: {
        totalTripsCompleted: { increment: 1 },
        averageSatisfactionRating: Math.round(newAvg * 100) / 100,
      },
    }),
  ])

  return NextResponse.json({ ok: true })
}
