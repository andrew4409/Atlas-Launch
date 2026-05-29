// /trips/[id] — itinerary view page.
// Shows the full day-by-day itinerary with activity cards and rationale.
// Includes the refinement panel (feedback → new version) and save/share actions.

import { getServerSession } from 'next-auth'
import { redirect, notFound } from 'next/navigation'
import { authOptions } from '@/lib/auth'
import { db } from '@/lib/db'
import { ItineraryView } from '@/components/itinerary/ItineraryView'

export default async function TripPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const session = await getServerSession(authOptions)
  if (!session) redirect('/login')

  const itinerary = await db.itinerary.findUnique({
    where: { id },
    include: {
      city: { select: { id: true, name: true, country: true } },
      days: {
        orderBy: { dayNumber: 'asc' },
        include: {
          activities: {
            orderBy: { sequenceOrder: 'asc' },
          },
        },
      },
      accommodations: true,
    },
  })

  // Only the owner can view (unless it's shared — handled separately)
  if (!itinerary || itinerary.userId !== session.user.id) notFound()

  return <ItineraryView itinerary={itinerary} />
}
