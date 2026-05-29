// Shared helper for persisting AI-generated days and activities inside a Prisma transaction.
//
// Both POST /api/itineraries and POST /api/itineraries/[id]/refine create identical
// day + activity rows. Centralising here means a schema or logic change only needs
// to happen in one place.
//
// Usage:
//   const itinerary = await db.$transaction(async (tx) => {
//     const created = await tx.itinerary.create({ data: ... })
//     await saveItineraryDays(tx, created.id, generated.days)
//     return created
//   })

import type { GeneratedDay } from '@/lib/claude'
import type { PrismaClient, PoiCategory } from '@/generated/prisma/client'

// The transaction client type: PrismaClient minus the top-level transaction methods.
type Tx = Omit<PrismaClient, '$connect' | '$disconnect' | '$on' | '$transaction' | '$use' | '$extends'>

export async function saveItineraryDays(
  tx: Tx,
  itineraryId: string,
  days: GeneratedDay[]
): Promise<void> {
  for (const day of days) {
    const savedDay = await tx.itineraryDay.create({
      data: {
        itineraryId,
        dayNumber: day.dayNumber,
        date: new Date(day.date),
        theme: day.theme ?? null,
        dailyNotes: day.dailyNotes ?? null,
      },
    })

    for (const activity of day.activities) {
      await tx.itineraryActivity.create({
        data: {
          itineraryId,
          dayId: savedDay.id,
          sequenceOrder: activity.sequenceOrder,
          timeSlot: activity.timeSlot,
          startTime: activity.startTime ?? null,
          durationMinutes: activity.durationMinutes ?? null,
          name: activity.name,
          // The AI returns a string category; guard against unknown values with a fallback.
          category: isPoiCategory(activity.category)
            ? activity.category
            : 'attraction',
          type: activity.type ?? null,
          locationName: activity.locationName ?? null,
          neighborhood: activity.neighborhood ?? null,
          rationale: activity.rationale ?? null,
          relevanceScore: activity.relevanceScore ?? null,
          costEstimate: activity.costEstimate ?? null,
          travelTimeFromPreviousMinutes: activity.travelTimeFromPreviousMinutes ?? null,
          isFlexible: activity.isFlexible,
          isWeatherDependent: activity.isWeatherDependent ?? false,
          bestForTags: activity.bestForTags ?? [],
          postedWarnings: activity.postedWarnings ?? [],
          isLocalGem: activity.isLocalGem ?? false,
          isTouristTrap: activity.isTouristTrap ?? false,
        },
      })
    }
  }
}

const POI_CATEGORIES = new Set<string>([
  'attraction', 'dining', 'accommodation', 'transport',
  'adventure', 'cultural', 'wellness', 'shopping',
  'nightlife', 'family', 'outdoor', 'services',
])

function isPoiCategory(value: string): value is PoiCategory {
  return POI_CATEGORIES.has(value)
}
