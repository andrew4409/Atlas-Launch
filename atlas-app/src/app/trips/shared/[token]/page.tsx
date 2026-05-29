// Public shared trip view — no login required.
// Anyone with the share link can view a read-only version of the itinerary.

import { notFound } from 'next/navigation'
import { db } from '@/lib/db'
import { ItineraryView } from '@/components/itinerary/ItineraryView'

export default async function SharedTripPage({ params }: { params: Promise<{ token: string }> }) {
  const { token } = await params

  const itinerary = await db.itinerary.findUnique({
    where: { shareToken: token, isShareable: true },
    include: {
      city: { select: { id: true, name: true, country: true } },
      days: {
        orderBy: { dayNumber: 'asc' },
        include: { activities: { orderBy: { sequenceOrder: 'asc' } } },
      },
      accommodations: true,
    },
  })

  if (!itinerary) notFound()

  return (
    <div className="min-h-screen bg-slate-50">
      <div className="max-w-3xl mx-auto px-4 py-8">
        <div className="mb-6 p-3 bg-indigo-50 border border-indigo-100 rounded-lg text-sm text-indigo-700 text-center">
          This itinerary was created with Atlas AI.{' '}
          <a href="/register" className="font-medium underline">Create your own →</a>
        </div>
        <ItineraryView itinerary={itinerary} />
      </div>
    </div>
  )
}
