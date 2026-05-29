import { getServerSession } from 'next-auth'
import { redirect } from 'next/navigation'
import Link from 'next/link'
import { authOptions } from '@/lib/auth'
import { db } from '@/lib/db'
import { Button, Card, Badge } from '@/components/ui'

export default async function DashboardPage() {
  const session = await getServerSession(authOptions)
  if (!session) redirect('/login')

  if (!session.user.onboardingComplete) redirect('/onboarding')

  // Return the LATEST version of each trip chain so clicking a dashboard card
  // always opens the most recent itinerary, not the stale original.
  const trips = await db.$queryRaw<{
    id: string
    destination_name: string
    destination_country: string
    start_date: Date
    end_date: Date
    party_composition: string | null
    budget_estimated_total: number | null
    persona_type_snapshot: string | null
    is_completed: boolean
    version: number
  }[]>`
    SELECT DISTINCT ON (COALESCE(root_itinerary_id, id))
      id,
      destination_name,
      destination_country,
      start_date,
      end_date,
      party_composition,
      budget_estimated_total,
      persona_type_snapshot,
      is_completed,
      version
    FROM itineraries
    WHERE user_id = ${session.user.id}::uuid
      AND is_archived = false
    ORDER BY COALESCE(root_itinerary_id, id), version DESC, created_at DESC
  `

  return (
    <div className="max-w-4xl space-y-8">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">My Trips</h1>
          <p className="text-slate-500 mt-1">
            {trips.length === 0
              ? 'No trips yet — plan your first one below.'
              : `${trips.length} trip${trips.length === 1 ? '' : 's'} planned`}
          </p>
        </div>
        <Link href="/plan">
          <Button>Plan a trip</Button>
        </Link>
      </div>

      {trips.length === 0 ? (
        <div className="border-2 border-dashed border-slate-200 rounded-2xl p-16 text-center">
          <h2 className="text-lg font-semibold text-slate-700 mb-2">Where will you go next?</h2>
          <p className="text-slate-400 mb-6 max-w-sm mx-auto">
            Tell Atlas your destination and travel style — it builds a personalized itinerary in seconds.
          </p>
          <Link href="/plan">
            <Button>Plan your first trip</Button>
          </Link>
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2">
          {trips.map((trip) => (
            <Link key={trip.id} href={`/trips/${trip.id}`} className="block group">
              <Card hoverable>
                <div className="flex items-start justify-between mb-3">
                  <div>
                    <h3 className="font-semibold text-slate-900 group-hover:text-indigo-700 transition-colors">
                      {trip.destination_name}
                    </h3>
                    <p className="text-sm text-slate-500">{trip.destination_country}</p>
                  </div>
                  {trip.is_completed && (
                    <Badge variant="success">Completed</Badge>
                  )}
                </div>

                <div className="text-sm text-slate-600 space-y-1">
                  <p>
                    {new Date(trip.start_date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                    {' – '}
                    {new Date(trip.end_date).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                  </p>
                  {trip.party_composition && (
                    <p className="capitalize">{trip.party_composition.replace(/_/g, ' ')}</p>
                  )}
                  {trip.budget_estimated_total && (
                    <p>Est. ${Number(trip.budget_estimated_total).toLocaleString()}</p>
                  )}
                </div>

                {trip.persona_type_snapshot && (
                  <p className="mt-3 text-xs text-indigo-500 font-medium">
                    {trip.persona_type_snapshot}
                  </p>
                )}
                {trip.version > 1 && (
                  <p className="mt-1 text-xs text-slate-400">v{trip.version}</p>
                )}
              </Card>
            </Link>
          ))}
        </div>
      )}
    </div>
  )
}
