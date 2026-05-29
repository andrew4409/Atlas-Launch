import { notFound } from 'next/navigation'
import Link from 'next/link'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { db } from '@/lib/db'
import { Card, Badge, Button } from '@/components/ui'
import { SaveButton } from '@/components/SaveButton'
import { TripReportsFeed } from '@/components/city/TripReportsFeed'
import { PoiReviewsDrawer } from '@/components/city/PoiReviewsDrawer'

const MONTH_NAMES = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec']

function monthList(nums: number[]) {
  return nums.map(n => MONTH_NAMES[n - 1]).join(', ')
}

export default async function CityPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const session = await getServerSession(authOptions)

  const [city, savedItems] = await Promise.all([
    db.city.findUnique({
      where: { id, isActive: true },
      include: {
        neighborhoods: { where: { isActive: true }, orderBy: { name: 'asc' } },
        pois: {
          where: { isActive: true },
          orderBy: [{ communityRating: 'desc' }, { name: 'asc' }],
        },
      },
    }),
    session
      ? db.savedItem.findMany({
          where: {
            userId: session.user.id,
            OR: [
              { itemType: 'city', itemId: id },
              { itemType: 'poi' },
            ],
          },
          select: { id: true, itemType: true, itemId: true },
        })
      : Promise.resolve([]),
  ])

  if (!city) notFound()

  // Build lookup maps so each card knows if it's saved without N+1 queries
  const savedCityEntry = savedItems.find(s => s.itemType === 'city' && s.itemId === id)
  const savedPoiMap = new Map(
    savedItems.filter(s => s.itemType === 'poi').map(s => [s.itemId, s.id])
  )

  const poisByCategory = city.pois.reduce<Record<string, typeof city.pois>>((acc, poi) => {
    const cat = poi.category
    if (!acc[cat]) acc[cat] = []
    acc[cat].push(poi)
    return acc
  }, {})

  return (
    <div className="max-w-4xl space-y-10">

      {/* Header */}
      <div className="flex items-start justify-between gap-4 flex-wrap">
        <div>
          <p className="text-sm text-slate-400 mb-1">
            <Link href="/discover" className="hover:text-indigo-600 transition-colors">Discover</Link>
            {' / '}
            {city.country}
          </p>
          <h1 className="text-3xl font-bold text-slate-900">{city.name}</h1>
          {city.description && (
            <p className="text-slate-600 mt-2 max-w-xl">{city.description}</p>
          )}
          <div className="flex flex-wrap gap-1.5 mt-3">
            {city.bestForTags.map(tag => (
              <span key={tag} className="text-xs bg-indigo-50 text-indigo-600 px-2.5 py-1 rounded-full capitalize font-medium">
                {tag.replace(/_/g, ' ')}
              </span>
            ))}
          </div>
        </div>
        <div className="flex items-center gap-2">
          {session && (
            <SaveButton
              itemType="city"
              itemId={city.id}
              initialSaved={!!savedCityEntry}
              savedItemId={savedCityEntry?.id}
            />
          )}
          <Link href={`/plan?city=${encodeURIComponent(city.name)}`}>
            <Button>Plan a trip here</Button>
          </Link>
        </div>
      </div>

      {/* Quick stats */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {city.budgetDailyLow && (
          <Card padded className="text-center">
            <p className="text-xs text-slate-400 mb-1">Budget</p>
            <p className="font-semibold text-slate-800">${city.budgetDailyLow}–{city.budgetDailyMid}/day</p>
          </Card>
        )}
        {city.currencyCode && (
          <Card padded className="text-center">
            <p className="text-xs text-slate-400 mb-1">Currency</p>
            <p className="font-semibold text-slate-800">{city.currencyCode}</p>
          </Card>
        )}
        {city.languagePrimary && (
          <Card padded className="text-center">
            <p className="text-xs text-slate-400 mb-1">Language</p>
            <p className="font-semibold text-slate-800 text-sm">{city.languagePrimary}</p>
          </Card>
        )}
        {city.timezone && (
          <Card padded className="text-center">
            <p className="text-xs text-slate-400 mb-1">Timezone</p>
            <p className="font-semibold text-slate-800 text-sm">{city.timezone.split('/')[1]?.replace('_', ' ')}</p>
          </Card>
        )}
      </div>

      {/* When to go */}
      {(city.peakSeasonMonths.length > 0 || city.shoulderSeasonMonths.length > 0) && (
        <section className="space-y-3">
          <h2 className="text-lg font-semibold text-slate-800">When to go</h2>
          <div className="space-y-2 text-sm">
            {city.peakSeasonMonths.length > 0 && (
              <div className="flex gap-2">
                <Badge variant="warning">Peak</Badge>
                <span className="text-slate-600">{monthList(city.peakSeasonMonths)}</span>
              </div>
            )}
            {city.shoulderSeasonMonths.length > 0 && (
              <div className="flex gap-2">
                <Badge variant="success">Best value</Badge>
                <span className="text-slate-600">{monthList(city.shoulderSeasonMonths)}</span>
              </div>
            )}
            {city.rainySeasonMonths.length > 0 && (
              <div className="flex gap-2">
                <Badge>Rainy</Badge>
                <span className="text-slate-600">{monthList(city.rainySeasonMonths)}</span>
              </div>
            )}
          </div>
        </section>
      )}

      {/* Practical info */}
      {(city.generalSafetyNotes || city.transportationNotes) && (
        <section className="space-y-3">
          <h2 className="text-lg font-semibold text-slate-800">Good to know</h2>
          <div className="grid gap-3 sm:grid-cols-2">
            {city.generalSafetyNotes && (
              <Card className="text-sm text-slate-700 space-y-1">
                <p className="font-medium text-slate-800">Safety</p>
                <p>{city.generalSafetyNotes}</p>
              </Card>
            )}
            {city.transportationNotes && (
              <Card className="text-sm text-slate-700 space-y-1">
                <p className="font-medium text-slate-800">Getting around</p>
                <p>{city.transportationNotes}</p>
              </Card>
            )}
          </div>
        </section>
      )}

      {/* Neighborhoods */}
      {city.neighborhoods.length > 0 && (
        <section className="space-y-3">
          <h2 className="text-lg font-semibold text-slate-800">Neighborhoods</h2>
          <div className="grid gap-3 sm:grid-cols-2">
            {city.neighborhoods.map(n => (
              <Card key={n.id} className="space-y-2">
                <div className="flex items-center justify-between">
                  <p className="font-medium text-slate-800">{n.name}</p>
                  {n.safetyLevel && (
                    <Badge variant={n.safetyLevel === 'safe' ? 'success' : n.safetyLevel === 'moderate' ? 'warning' : 'default'}>
                      {n.safetyLevel}
                    </Badge>
                  )}
                </div>
                {n.vibeNotes && <p className="text-sm text-slate-600">{n.vibeNotes}</p>}
                {n.transportAccess && (
                  <p className="text-xs text-slate-400">{n.transportAccess}</p>
                )}
                {n.bestForTags.length > 0 && (
                  <div className="flex flex-wrap gap-1">
                    {n.bestForTags.map(tag => (
                      <span key={tag} className="text-xs bg-slate-100 text-slate-500 px-2 py-0.5 rounded-full capitalize">
                        {tag.replace(/_/g, ' ')}
                      </span>
                    ))}
                  </div>
                )}
              </Card>
            ))}
          </div>
        </section>
      )}

      {/* Trip reports from real travelers */}
      <TripReportsFeed cityId={city.id} />

      {/* POIs by category */}
      {Object.entries(poisByCategory).map(([category, pois]) => (
        <section key={category} className="space-y-3">
          <h2 className="text-lg font-semibold text-slate-800 capitalize">{category.replace(/_/g, ' ')}</h2>
          <div className="grid gap-3 sm:grid-cols-2">
            {pois.map(poi => (
              <Card key={poi.id} className="space-y-2">
                <div className="flex items-start justify-between gap-2">
                  <p className="font-medium text-slate-800">{poi.name}</p>
                  <div className="flex items-center gap-1.5 shrink-0">
                    {poi.isLocalGem  && <Badge variant="warning">Local gem</Badge>}
                    {poi.isTouristTrap && <Badge>Tourist trap</Badge>}
                    {session && (
                      <SaveButton
                        itemType="poi"
                        itemId={poi.id}
                        initialSaved={savedPoiMap.has(poi.id)}
                        savedItemId={savedPoiMap.get(poi.id)}
                        size="sm"
                      />
                    )}
                  </div>
                </div>

                {poi.description && (
                  <p className="text-sm text-slate-600 line-clamp-2">{poi.description}</p>
                )}

                <div className="flex flex-wrap gap-3 text-xs text-slate-400">
                  {poi.communityRating && (
                    <span>★ {poi.communityRating.toFixed(1)} ({poi.communityReviewsCount})</span>
                  )}
                  {poi.typicalDurationMinutes && <span>{poi.typicalDurationMinutes} min</span>}
                  {poi.costEstimateUsd !== null && poi.costEstimateUsd !== undefined && (
                    <span>{poi.costEstimateUsd === 0 ? 'Free' : `~$${poi.costEstimateUsd}`}</span>
                  )}
                </div>

                {poi.insiderTips && (
                  <p className="text-xs text-indigo-600 bg-indigo-50 px-2.5 py-1.5 rounded-lg">
                    💡 {poi.insiderTips}
                  </p>
                )}

                <PoiReviewsDrawer
                  poiId={poi.id}
                  reviewCount={poi.communityReviewsCount}
                  avgRating={poi.communityRating}
                  isSignedIn={!!session}
                />
              </Card>
            ))}
          </div>
        </section>
      ))}

    </div>
  )
}
