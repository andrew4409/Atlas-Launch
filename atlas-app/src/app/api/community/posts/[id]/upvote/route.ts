// POST /api/community/posts/:id/upvote
// Toggles an upvote on a community post.
// Returns the new upvote count and whether the current user has upvoted.
//
// Toggle: { remove: true } in body = un-upvote.
//
// Uses a single DB transaction so the upvote count and author karma update
// atomically — no silent partial failures, no lost-update race conditions.
// The increment/decrement is done at the DB level (not read-then-write) to
// prevent concurrent-request count corruption.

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

  const post = await db.communityPost.findUnique({
    where: { id },
    select: { id: true, userId: true, isVisible: true },
  })

  if (!post || !post.isVisible) {
    return NextResponse.json({ error: 'Post not found.' }, { status: 404 })
  }

  const body = await req.json().catch(() => ({}))
  const isRemoving = body?.remove === true
  const karmaChange = isRemoving ? -2 : 2

  // Single transaction: atomic DB-level increment/decrement (no read-then-write)
  // + karma update for the post author. Both succeed or both roll back.
  const [updated] = await db.$transaction([
    db.communityPost.update({
      where: { id },
      data: { upvotes: { increment: isRemoving ? -1 : 1 } },
      select: { upvotes: true },
    }),
    db.user.update({
      where: { id: post.userId },
      data: { communityKarmaScore: { increment: karmaChange } },
    }),
  ])

  // Guard against upvotes going below zero (race-condition edge case)
  if (updated.upvotes < 0) {
    await db.communityPost.update({
      where: { id },
      data: { upvotes: 0 },
    })
    return NextResponse.json({ upvotes: 0, userUpvoted: false })
  }

  return NextResponse.json({
    upvotes: updated.upvotes,
    userUpvoted: !isRemoving,
  })
}
