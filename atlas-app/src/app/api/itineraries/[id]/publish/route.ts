// POST /api/itineraries/:id/publish
// Publishes a completed trip as a public experience report.
// Requires: isCompleted = true.
// Optional body: { reportTitle, reportSummary }
//
// Published reports appear on city destination pages so future travelers
// can see real itineraries and ratings from people who actually made the trip.

import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { db } from '@/lib/db'

export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await getServerSession(authOptions)
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const { id } = await params

  const itinerary = await db.itinerary.findUnique({
    where: { id },
    select: {
      userId: true,
      isCompleted: true,
      isPublicReport: true,
      destinationName: true,
    },
  })

  if (!itinerary) return NextResponse.json({ error: 'Not found.' }, { status: 404 })
  if (itinerary.userId !== session.user.id)
    return NextResponse.json({ error: 'Forbidden.' }, { status: 403 })
  if (!itinerary.isCompleted)
    return NextResponse.json({ error: 'Only completed trips can be published.' }, { status: 422 })

  const body = await req.json().catch(() => ({}))
  const unpublish = body.unpublish === true
  const rawTitle   = typeof body.reportTitle   === 'string' ? body.reportTitle.trim()   : ''
  const rawSummary = typeof body.reportSummary === 'string' ? body.reportSummary.trim() : ''
  if (rawTitle.length > 200) {
    return NextResponse.json({ error: 'Report title must be 200 characters or fewer.' }, { status: 422 })
  }
  if (rawSummary.length > 2000) {
    return NextResponse.json({ error: 'Report summary must be 2000 characters or fewer.' }, { status: 422 })
  }
  const reportTitle   = rawTitle   || null
  const reportSummary = rawSummary || null

  const updated = await db.itinerary.update({
    where: { id },
    data: {
      isPublicReport: !unpublish,
      reportTitle: unpublish ? null : reportTitle,
      reportSummary: unpublish ? null : reportSummary,
      reportPublishedAt: unpublish ? null : (itinerary.isPublicReport ? undefined : new Date()),
    },
    select: { isPublicReport: true, reportPublishedAt: true },
  })

  return NextResponse.json({
    isPublicReport: updated.isPublicReport,
    reportPublishedAt: updated.reportPublishedAt,
  })
}
