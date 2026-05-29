// DB-based rate limiting for AI endpoints.
// Counts how many times a user has used an endpoint within the current UTC day.
// No Redis required — the itineraries table already holds the data we need.
//
// Limits (per API_SPEC.md):
//   POST /api/itineraries         → 10 per user per day
//   POST /api/itineraries/:id/refine → 20 per user per day

import { db } from '@/lib/db'

export type RateLimitResult =
  | { allowed: true }
  | { allowed: false; limit: number; used: number; resetAt: Date }

export async function checkItineraryGenerationLimit(userId: string): Promise<RateLimitResult> {
  return checkDailyLimit(userId, 'initial_generation', 10)
}

export async function checkItineraryRefinementLimit(userId: string): Promise<RateLimitResult> {
  return checkDailyLimit(userId, 'user_feedback', 20)
}

async function checkDailyLimit(
  userId: string,
  versionReason: 'initial_generation' | 'user_feedback',
  limit: number
): Promise<RateLimitResult> {
  const todayStart = new Date()
  todayStart.setUTCHours(0, 0, 0, 0)

  const used = await db.itinerary.count({
    where: {
      userId,
      versionReason,
      createdAt: { gte: todayStart },
    },
  })

  if (used < limit) return { allowed: true }

  const resetAt = new Date(todayStart)
  resetAt.setUTCDate(resetAt.getUTCDate() + 1)

  return { allowed: false, limit, used, resetAt }
}
