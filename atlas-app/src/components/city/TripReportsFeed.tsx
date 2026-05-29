'use client'
// Destination experience feed — shows published trip reports for a city.
// Fetches client-side so the city page (server component) isn't blocked by this.

import { useState, useEffect } from 'react'
import Link from 'next/link'
import { Card, Badge } from '@/components/ui'
import { cn } from '@/lib/cn'

const PARTY_FILTERS = [
  { value: '', label: 'All' },
  { value: 'solo', label: 'Solo' },
  { value: 'couple', label: 'Couple' },
  { value: 'family_young_kids', label: 'Family' },
  { value: 'small_group_2_3', label: 'Group' },
]

interface ActivitySnippet {
  name: string
  timeSlot: string | null
  costEstimate: number | null
  userRating: number | null
  isLocalGem: boolean
}

interface DaySnippet {
  dayNumber: number
  theme: string | null
  activities: ActivitySnippet[]
}

interface Report {
  id: string
  reportTitle: string | null
  reportSummary: string | null
  reportPublishedAt: string
  startDate: string
  endDate: string
  partySize: number
  partyComposition: string | null
  personaTypeSnapshot: string | null
  overallSatisfaction: number | null
  wouldFollowAgain: boolean | null
  whatWentWell: string | null
  budgetEstimatedTotal: number | null
  days: DaySnippet[]
  user: {
    username: string
    firstName: string | null
    detectedPersonaType: string | null
    totalTripsCompleted: number
    isVerifiedTraveler: boolean
  }
}

function StarRating({ rating }: { rating: number }) {
  return (
    <span className="text-amber-400 text-sm">
      {'★'.repeat(Math.round(rating))}{'☆'.repeat(5 - Math.round(rating))}
      <span className="text-slate-400 text-xs ml-1">{rating.toFixed(1)}</span>
    </span>
  )
}

function durationDays(start: string, end: string) {
  return Math.round((new Date(end).getTime() - new Date(start).getTime()) / (1000 * 60 * 60 * 24)) + 1
}

export function TripReportsFeed({ cityId }: { cityId: string }) {
  const [reports, setReports] = useState<Report[]>([])
  const [total, setTotal] = useState(0)
  const [party, setParty] = useState('')
  const [loading, setLoading] = useState(true)
  const [expanded, setExpanded] = useState<Set<string>>(new Set())

  useEffect(() => {
    setLoading(true)
    const params = new URLSearchParams({ limit: '6' })
    if (party) params.set('party', party)
    fetch(`/api/cities/${cityId}/reports?${params}`)
      .then(r => r.json())
      .then(d => { setReports(d.reports ?? []); setTotal(d.total ?? 0) })
      .finally(() => setLoading(false))
  }, [cityId, party])

  if (!loading && reports.length === 0 && !party) return null

  return (
    <section className="space-y-4">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h2 className="text-lg font-semibold text-slate-800">Trip Reports</h2>
          <p className="text-sm text-slate-500">
            {total > 0 ? `${total} real trip${total !== 1 ? 's' : ''} from travelers who went` : 'Be the first to publish a trip report'}
          </p>
        </div>
        <div className="flex gap-1 flex-wrap">
          {PARTY_FILTERS.map(f => (
            <button
              key={f.value}
              onClick={() => setParty(f.value)}
              className={cn(
                'px-3 py-1.5 rounded-full text-xs font-medium border transition-colors',
                party === f.value
                  ? 'border-indigo-500 bg-indigo-50 text-indigo-700'
                  : 'border-slate-200 text-slate-500 hover:border-slate-300'
              )}
            >
              {f.label}
            </button>
          ))}
        </div>
      </div>

      {loading ? (
        <div className="grid gap-4 sm:grid-cols-2">
          {[1, 2].map(i => (
            <div key={i} className="bg-white rounded-xl border border-slate-200 p-5 space-y-3 animate-pulse h-48">
              <div className="h-4 w-3/4 bg-slate-100 rounded" />
              <div className="h-3 w-full bg-slate-100 rounded" />
              <div className="h-3 w-2/3 bg-slate-100 rounded" />
            </div>
          ))}
        </div>
      ) : reports.length === 0 ? (
        <p className="text-sm text-slate-400 py-4">No reports for this filter yet.</p>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2">
          {reports.map(r => {
            const isExpanded = expanded.has(r.id)
            const days = durationDays(r.startDate, r.endDate)
            const author = r.user.firstName ?? r.user.username
            const title = r.reportTitle ?? `${days}-day trip · ${r.personaTypeSnapshot ?? r.user.detectedPersonaType ?? 'Traveler'}`

            return (
              <Card key={r.id} className="space-y-3 flex flex-col">
                {/* Header */}
                <div className="flex items-start justify-between gap-2">
                  <div className="flex-1 min-w-0">
                    <p className="font-semibold text-slate-900 leading-snug line-clamp-2">{title}</p>
                    <div className="flex items-center gap-2 mt-1 flex-wrap">
                      <span className="text-xs text-slate-500">{author}</span>
                      {r.user.isVerifiedTraveler && (
                        <Badge variant="success">Verified</Badge>
                      )}
                      {r.personaTypeSnapshot && (
                        <span className="text-xs text-indigo-500">{r.personaTypeSnapshot}</span>
                      )}
                    </div>
                  </div>
                  {r.overallSatisfaction && (
                    <StarRating rating={r.overallSatisfaction} />
                  )}
                </div>

                {/* Trip meta */}
                <div className="flex flex-wrap gap-3 text-xs text-slate-400">
                  <span>
                    {new Date(r.startDate).toLocaleDateString('en-US', { month: 'short', year: 'numeric' })}
                    {' · '}{days} day{days !== 1 ? 's' : ''}
                  </span>
                  {r.partyComposition && (
                    <span className="capitalize">{r.partyComposition.replace(/_/g, ' ')}</span>
                  )}
                  {r.budgetEstimatedTotal && (
                    <span>~${Math.round(r.budgetEstimatedTotal).toLocaleString()} est.</span>
                  )}
                  {r.wouldFollowAgain !== null && (
                    <span className={r.wouldFollowAgain ? 'text-green-600' : 'text-slate-400'}>
                      {r.wouldFollowAgain ? '✓ Would repeat' : '✗ Wouldn\'t repeat'}
                    </span>
                  )}
                </div>

                {/* Summary */}
                {r.reportSummary && (
                  <p className="text-sm text-slate-600 line-clamp-2">{r.reportSummary}</p>
                )}

                {/* What went well */}
                {r.whatWentWell && isExpanded && (
                  <p className="text-xs text-green-700 bg-green-50 px-3 py-2 rounded-lg">
                    <strong>Loved: </strong>{r.whatWentWell}
                  </p>
                )}

                {/* Activity highlights */}
                {isExpanded && r.days.slice(0, 3).map(day => (
                  <div key={day.dayNumber} className="space-y-1">
                    <p className="text-xs font-medium text-slate-500 uppercase tracking-wide">
                      Day {day.dayNumber}{day.theme ? ` · ${day.theme}` : ''}
                    </p>
                    <div className="space-y-0.5">
                      {day.activities.map((a, i) => (
                        <div key={i} className="flex items-center gap-2 text-xs text-slate-600">
                          <span className="text-slate-300">·</span>
                          <span className={a.isLocalGem ? 'text-amber-600 font-medium' : ''}>{a.name}</span>
                          {a.userRating && (
                            <span className="text-amber-400">{'★'.repeat(Math.round(a.userRating))}</span>
                          )}
                          {a.costEstimate !== null && a.costEstimate !== undefined && (
                            <span className="text-slate-400 ml-auto">{a.costEstimate === 0 ? 'Free' : `$${a.costEstimate}`}</span>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>
                ))}

                {/* Actions */}
                <div className="flex items-center gap-3 mt-auto pt-1">
                  <button
                    onClick={() => setExpanded(prev => {
                      const next = new Set(prev)
                      isExpanded ? next.delete(r.id) : next.add(r.id)
                      return next
                    })}
                    className="text-xs text-indigo-600 hover:text-indigo-800 font-medium"
                  >
                    {isExpanded ? 'Show less' : 'See full itinerary'}
                  </button>
                  <Link
                    href={`/reports/${r.id}`}
                    className="text-xs text-slate-400 hover:text-slate-600 ml-auto"
                  >
                    Full report →
                  </Link>
                </div>
              </Card>
            )
          })}
        </div>
      )}
    </section>
  )
}
