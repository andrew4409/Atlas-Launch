import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { db } from '@/lib/db'

// GET /api/saved?type=city|poi|itinerary
export async function GET(req: NextRequest) {
  const session = await getServerSession(authOptions)
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const { searchParams } = new URL(req.url)
  const type = searchParams.get('type') ?? undefined

  const saved = await db.savedItem.findMany({
    where: {
      userId: session.user.id,
      ...(type && { itemType: type }),
    },
    orderBy: { createdAt: 'desc' },
  })

  return NextResponse.json({ saved })
}

// POST /api/saved  { itemType: 'city'|'poi'|'itinerary', itemId: string }
export async function POST(req: NextRequest) {
  const session = await getServerSession(authOptions)
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const body = await req.json()
  const { itemType, itemId } = body

  if (!itemType || !itemId) {
    return NextResponse.json({ error: 'itemType and itemId are required.' }, { status: 422 })
  }

  const allowed = ['city', 'poi', 'itinerary']
  if (!allowed.includes(itemType)) {
    return NextResponse.json({ error: `itemType must be one of: ${allowed.join(', ')}` }, { status: 422 })
  }

  // Upsert — silently no-op if already saved
  const item = await db.savedItem.upsert({
    where: { userId_itemType_itemId: { userId: session.user.id, itemType, itemId } },
    update: {},
    create: { userId: session.user.id, itemType, itemId },
  })

  return NextResponse.json({ savedId: item.id }, { status: 201 })
}
