import { getServerSession } from 'next-auth'
import { redirect } from 'next/navigation'
import Link from 'next/link'
import { authOptions } from '@/lib/auth'
import { db } from '@/lib/db'
import { Card, Badge } from '@/components/ui'

export default async function SavedPage() {
  const session = await getServerSession(authOptions)
  if (!session) redirect('/login')

  const saved = await db.savedItem.findMany({
    where: { userId: session.user.id },
    orderBy: { createdAt: 'desc' },
  })

  const cityIds       = saved.filter(s => s.itemType === 'city').map(s => s.itemId)
  const poiIds        = saved.filter(s => s.itemType === 'poi').map(s => s.itemId)
  const itineraryIds  = saved.filter(s => s.itemType === 'itinerary').map(s => s.itemId)

  const [cities, pois, itineraries] = await Promise.all([
    cityIds.length
      ? db.city.findMany({ where: { id: { in: cityIds } }, select: { id: true, name: true, country: true, bestForTags: true } })
      : [],
    poiIds.length
      ? db.poi.findMany({ where: { id: { in: poiIds } }, select: { id: true, name: true, category: true, cityId: true, communityRating: true } })
      : [],
    itineraryIds.length
      ? db.itinerary.findMany({
          where: { id: { in: itineraryIds } },
          select: { id: true, destinationName: true, destinationCountry: true, startDate: true, endDate: true },
        })
      : [],
  ])

  const isEmpty = saved.length === 0

  return (
    <div className="max-w-4xl space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Saved</h1>
        <p className="text-slate-500 mt-1">
          {isEmpty ? 'Nothing saved yet.' : `${saved.length} saved item${saved.length !== 1 ? 's' : ''}`}
        </p>
      </div>

      {isEmpty ? (
        <div className="border-2 border-dashed border-slate-200 rounded-2xl p-16 text-center">
          <p className="text-slate-400 text-sm max-w-xs mx-auto">
            Bookmark cities, POIs, and itineraries as you explore — they&apos;ll appear here.
          </p>
        </div>
      ) : (
        <div className="space-y-8">

          {cities.length > 0 && (
            <section className="space-y-3">
              <h2 className="text-base font-semibold text-slate-700">Cities</h2>
              <div className="grid gap-3 sm:grid-cols-2">
                {cities.map(city => (
                  <Link key={city.id} href={`/cities/${city.id}`} className="block group">
                    <Card hoverable>
                      <p className="font-medium text-slate-900 group-hover:text-indigo-700 transition-colors">{city.name}</p>
                      <p className="text-sm text-slate-500">{city.country}</p>
                      <div className="flex flex-wrap gap-1 mt-2">
                        {city.bestForTags.slice(0, 3).map(tag => (
                          <span key={tag} className="text-xs bg-slate-100 text-slate-500 px-2 py-0.5 rounded-full capitalize">
                            {tag.replace(/_/g, ' ')}
                          </span>
                        ))}
                      </div>
                    </Card>
                  </Link>
                ))}
              </div>
            </section>
          )}

          {pois.length > 0 && (
            <section className="space-y-3">
              <h2 className="text-base font-semibold text-slate-700">Places</h2>
              <div className="grid gap-3 sm:grid-cols-2">
                {pois.map(poi => (
                  <Card key={poi.id}>
                    <div className="flex items-start justify-between gap-2">
                      <p className="font-medium text-slate-900">{poi.name}</p>
                      <Badge>{poi.category}</Badge>
                    </div>
                    {poi.communityRating && (
                      <p className="text-xs text-slate-400 mt-1">★ {poi.communityRating.toFixed(1)}</p>
                    )}
                  </Card>
                ))}
              </div>
            </section>
          )}

          {itineraries.length > 0 && (
            <section className="space-y-3">
              <h2 className="text-base font-semibold text-slate-700">Itineraries</h2>
              <div className="grid gap-3 sm:grid-cols-2">
                {itineraries.map(trip => (
                  <Link key={trip.id} href={`/trips/${trip.id}`} className="block group">
                    <Card hoverable>
                      <p className="font-medium text-slate-900 group-hover:text-indigo-700 transition-colors">
                        {trip.destinationName}
                      </p>
                      <p className="text-sm text-slate-500">{trip.destinationCountry}</p>
                      <p className="text-xs text-slate-400 mt-1">
                        {new Date(trip.startDate).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                        {' – '}
                        {new Date(trip.endDate).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                      </p>
                    </Card>
                  </Link>
                ))}
              </div>
            </section>
          )}

        </div>
      )}
    </div>
  )
}
