import { db } from '@/lib/db'
import Link from 'next/link'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { Card, Badge } from '@/components/ui'
import { SaveButton } from '@/components/SaveButton'

const BUDGET_LABELS: Record<string, string> = {
  low: 'Budget',
  mid: 'Mid-range',
  high: 'Premium',
}

function budgetLabel(low?: number | null, mid?: number | null) {
  if (!mid) return null
  if (mid < 80)  return 'Budget'
  if (mid < 180) return 'Mid-range'
  return 'Premium'
}

export default async function DiscoverPage() {
  const session = await getServerSession(authOptions)

  const [cities, savedCities] = await Promise.all([
    db.city.findMany({
      where: { isActive: true },
      orderBy: { name: 'asc' },
      include: {
        _count: { select: { pois: { where: { isActive: true } } } },
      },
    }),
    session
      ? db.savedItem.findMany({
          where: { userId: session.user.id, itemType: 'city' },
          select: { id: true, itemId: true },
        })
      : Promise.resolve([]),
  ])

  const savedCityMap = new Map(savedCities.map(s => [s.itemId, s.id]))

  return (
    <div className="max-w-4xl space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Discover</h1>
        <p className="text-slate-500 mt-1">
          {cities.length} destination{cities.length !== 1 ? 's' : ''} available — more coming soon.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {cities.map((city) => {
          const budget = budgetLabel(city.budgetDailyLow, city.budgetDailyMid)
          const isSaved = savedCityMap.has(city.id)
          const savedItemId = savedCityMap.get(city.id)

          return (
            <Link key={city.id} href={`/cities/${city.id}`} className="block group">
              <Card hoverable className="h-full flex flex-col gap-3">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <h2 className="font-semibold text-slate-900 group-hover:text-indigo-700 transition-colors">
                      {city.name}
                    </h2>
                    <p className="text-sm text-slate-500">{city.country}</p>
                  </div>
                  <div className="flex items-center gap-1.5 shrink-0">
                    {budget && (
                      <Badge variant={budget === 'Budget' ? 'success' : budget === 'Premium' ? 'brand' : 'default'}>
                        {budget}
                      </Badge>
                    )}
                    {session && (
                      <SaveButton
                        itemType="city"
                        itemId={city.id}
                        initialSaved={isSaved}
                        savedItemId={savedItemId}
                        size="sm"
                      />
                    )}
                  </div>
                </div>

                {city.description && (
                  <p className="text-sm text-slate-600 line-clamp-2">{city.description}</p>
                )}

                <div className="mt-auto flex flex-wrap gap-1">
                  {city.bestForTags.slice(0, 4).map((tag) => (
                    <span key={tag} className="text-xs bg-slate-100 text-slate-500 px-2 py-0.5 rounded-full capitalize">
                      {tag.replace(/_/g, ' ')}
                    </span>
                  ))}
                </div>

                <p className="text-xs text-slate-400">
                  {city._count.pois} point{city._count.pois !== 1 ? 's' : ''} of interest
                  {city.budgetDailyMid && ` · ~$${city.budgetDailyMid}/day`}
                </p>
              </Card>
            </Link>
          )
        })}
      </div>
    </div>
  )
}
