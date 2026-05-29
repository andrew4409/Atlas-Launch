// POST /api/itineraries/:id/save
// Marks a trip as saved and increments the user's trips_planned count.

import { NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { db } from '@/lib/db'

export async function POST(_req: Request, ctx: { params: Promise<{ id: string }> }) {
  const session = await getServerSession(authOptions)
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const { id } = await ctx.params

  const itinerary = await db.itinerary.findUnique({ where: { id }, select: { userId: true } })
  if (!itinerary || itinerary.userId !== session.user.id) {
    return NextResponse.json({ error: 'Not found.' }, { status: 404 })
  }

  await db.$transaction([
    db.itinerary.update({ where: { id }, data: { isActive: false } }),
    db.user.update({
      where: { id: session.user.id },
      data: { totalTripsPlanned: { increment: 1 } },
    }),
  ])

  return NextResponse.json({ message: 'Trip saved.' })
}
