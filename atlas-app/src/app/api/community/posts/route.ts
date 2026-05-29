import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { db } from '@/lib/db'
import type { PostType } from '@/generated/prisma/client'

// GET /api/community/posts?cityId=xxx&poiId=xxx&limit=20&offset=0
export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url)
  const cityId  = searchParams.get('cityId')  ?? undefined
  const poiId   = searchParams.get('poiId')   ?? undefined
  const limit   = Math.min(Math.max(parseInt(searchParams.get('limit')  ?? '20') || 20, 1), 50)
  const offset  = Math.max(parseInt(searchParams.get('offset') ?? '0') || 0, 0)

  const posts = await db.communityPost.findMany({
    where: {
      isVisible: true,
      ...(cityId && { cityId }),
      ...(poiId  && { poiId }),
    },
    orderBy: [{ upvotes: 'desc' }, { createdAt: 'desc' }],
    take: limit,
    skip: offset,
    select: {
      id: true,
      postType: true,
      content: true,
      tags: true,
      isAnonymous: true,
      upvotes: true,
      helpfulMarks: true,
      mediaUrls: true,
      createdAt: true,
      cityId: true,
      poiId: true,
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

  return NextResponse.json({ posts })
}

// POST /api/community/posts
export async function POST(req: NextRequest) {
  const session = await getServerSession(authOptions)
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const body = await req.json()
  const VALID_POST_TYPES = ['tip', 'warning', 'review', 'photo', 'general', 'hidden_gem', 'scam_alert']

  const { cityId, poiId, itineraryId, postType, content, tags, isAnonymous, mediaUrls } = body

  if (!content?.trim()) {
    return NextResponse.json({ error: 'content is required.' }, { status: 422 })
  }
  if (typeof content !== 'string' || content.trim().length > 5000) {
    return NextResponse.json({ error: 'content must be 1–5000 characters.' }, { status: 422 })
  }
  if (!cityId && !poiId) {
    return NextResponse.json({ error: 'cityId or poiId is required.' }, { status: 422 })
  }
  if (postType && !VALID_POST_TYPES.includes(postType)) {
    return NextResponse.json({ error: `postType must be one of: ${VALID_POST_TYPES.join(', ')}` }, { status: 422 })
  }
  if (Array.isArray(tags) && tags.length > 20) {
    return NextResponse.json({ error: 'Maximum 20 tags allowed.' }, { status: 422 })
  }
  if (Array.isArray(mediaUrls) && mediaUrls.length > 5) {
    return NextResponse.json({ error: 'Maximum 5 photos allowed.' }, { status: 422 })
  }

  const user = await db.user.findUnique({
    where: { id: session.user.id },
    select: { communityKarmaScore: true },
  })

  const post = await db.$transaction(async (tx) => {
    const created = await tx.communityPost.create({
      data: {
        userId: session.user.id,
        cityId:      cityId      ?? null,
        poiId:       poiId       ?? null,
        itineraryId: itineraryId ?? null,
        postType:    (postType as PostType) ?? 'general',
        content:     content.trim(),
        tags:        Array.isArray(tags) ? tags : [],
        mediaUrls:   Array.isArray(mediaUrls) ? mediaUrls.filter((u: unknown) => typeof u === 'string') : [],
        isAnonymous: isAnonymous ?? false,
        authorKarmaAtPost: user?.communityKarmaScore ?? 0,
        // Auto-approve in Phase 1 — add moderation queue in Phase 2
        isVisible: true,
        isModerated: true,
        moderatedAt: new Date(),
      },
    })
    await tx.user.update({
      where: { id: session.user.id },
      data: { totalPostsCreated: { increment: 1 } },
    })
    return created
  })

  return NextResponse.json({ postId: post.id }, { status: 201 })
}
