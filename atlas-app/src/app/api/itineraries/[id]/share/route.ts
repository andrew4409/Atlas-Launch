// POST /api/itineraries/:id/share
// Generates a unique share token and returns the shareable URL.

import { NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { db } from '@/lib/db'
import { randomBytes } from 'crypto'

export async function POST(_req: Request, ctx: { params: Promise<{ id: string }> }) {
  const session = await getServerSession(authOptions)
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const { id } = await ctx.params

  const itinerary = await db.itinerary.findUnique({
    where: { id },
    select: { userId: true, shareToken: true },
  })

  if (!itinerary || itinerary.userId !== session.user.id) {
    return NextResponse.json({ error: 'Not found.' }, { status: 404 })
  }

  // Reuse existing token if already shared
  const shareToken = itinerary.shareToken ?? randomBytes(12).toString('hex')

  await db.itinerary.update({
    where: { id },
    data: { isShareable: true, shareToken },
  })

  return NextResponse.json({ shareToken })
}
