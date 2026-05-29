// /reports/[id] — public trip experience report page.
// Accessible without authentication. Shows the full published itinerary
// with traveler context, ratings, and notes — the Yelp-style knowledge layer.

import { notFound } from 'next/navigation'
import Link from 'next/link'
import { db } from '@/lib/db'
import { Card, Badge } from '@/components/ui'

const TIME_SLOT_LABELS: Record<string, string> = {
  morning: 'Morning',
  afternoon: 'Afternoon',
  evening: 'Evening',
  flexible: 'Flexible',
}

function StarRating({ rating, max = 5 }: { rating: number; max?: number }) {
  return (
    <span className="text-amber-400">
      {'★'.repeat(Math.round(rating))}{'☆'.repeat(max - Math.round(rating))}
      <span className="text-slate-400 text-sm ml-1">{rating.toFixed(1)}</span>
    </span>
  )
}

function durationDays(start: Date, end: Date) {
  return Math.round((end.getTime() - start.getTime()) / (1000 * 60 * 60 * 24)) + 1
}

export default async function ReportPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params

  const report = await db.itinerary.findUnique({
    where: { id, isPublicReport: true, isCompleted: true },
    include: {
      city: { select: { id: true, name: true, country: true } },
      days: {
        orderBy: { dayNumber: 'asc' },
        include: {
          activities: { orderBy: { sequenceOrder: 'asc' } },
        },
      },
      user: {
        select: {
          username: true,
          firstName: true,
          detectedPersonaType: true,
          totalTripsCompleted: true,
          isVerifiedTraveler: true,
          communityKarmaScore: true,
        },
      },
    },
  })

  if (!report) notFound()

  const days = durationDays(report.startDate, report.endDate)
  const title = report.reportTitle ?? `${days}-day trip to ${report.destinationName}`
  const author = report.user.firstName ?? report.user.username

  return (
    <div className="max-w-3xl mx-auto px-4 py-8 space-y-8">

      {/* Breadcrumb */}
      <p className="text-sm text-slate-400">
        <Link href="/discover" className="hover:text-indigo-600">Discover</Link>
        {report.city && (
          <>
            {' / '}
            <Link href={`/cities/${report.city.id}`} className="hover:text-indigo-600">
              {report.city.name}
            </Link>
          </>
        )}
        {' / '}
        Trip Report
      </p>

      {/* Header */}
      <div className="space-y-4">
        <h1 className="text-2xl font-bold text-slate-900">{title}</h1>

        <div className="flex flex-wrap gap-4 text-sm text-slate-500">
          <span>
            {new Date(report.startDate).toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })}
            {' – '}
            {new Date(report.endDate).toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })}
          </span>
          <span>{days} day{days !== 1 ? 's' : ''}</span>
          {report.partyComposition && (
            <span className="capitalize">{report.partyComposition.replace(/_/g, ' ')}</span>
          )}
          {report.budgetEstimatedTotal && (
            <span>Est. ${Math.round(report.budgetEstimatedTotal).toLocaleString()}</span>
          )}
        </div>

        {/* Author card */}
        <div className="flex items-center gap-3 p-4 bg-slate-50 rounded-xl">
          <div className="w-10 h-10 rounded-full bg-indigo-100 flex items-center justify-center text-indigo-600 font-semibold">
            {author[0].toUpperCase()}
          </div>
          <div className="flex-1">
            <div className="flex items-center gap-2 flex-wrap">
              <span className="font-medium text-slate-800">{author}</span>
              {report.user.isVerifiedTraveler && <Badge variant="success">Verified</Badge>}
              {report.personaTypeSnapshot && (
                <span className="text-xs text-indigo-500">{report.personaTypeSnapshot}</span>
              )}
            </div>
            <p className="text-xs text-slate-400 mt-0.5">
              {report.user.totalTripsCompleted} trip{report.user.totalTripsCompleted !== 1 ? 's' : ''} completed
            </p>
          </div>
          {report.overallSatisfaction && (
            <div className="text-right">
              <StarRating rating={report.overallSatisfaction} />
              {report.wouldFollowAgain !== null && (
                <p className={`text-xs mt-0.5 ${report.wouldFollowAgain ? 'text-green-600' : 'text-slate-400'}`}>
                  {report.wouldFollowAgain ? '✓ Would repeat' : '✗ Wouldn\'t repeat'}
                </p>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Summary */}
      {report.reportSummary && (
        <Card className="text-slate-700 leading-relaxed">
          <p className="font-medium text-slate-800 mb-2">Traveler notes</p>
          <p className="text-sm">{report.reportSummary}</p>
        </Card>
      )}

      {/* Feedback highlights */}
      {(report.whatWentWell || report.whatCouldImprove) && (
        <div className="grid gap-3 sm:grid-cols-2">
          {report.whatWentWell && (
            <Card className="space-y-1">
              <p className="text-xs font-semibold text-green-700 uppercase tracking-wide">Loved</p>
              <p className="text-sm text-slate-700">{report.whatWentWell}</p>
            </Card>
          )}
          {report.whatCouldImprove && (
            <Card className="space-y-1">
              <p className="text-xs font-semibold text-slate-500 uppercase tracking-wide">Would change</p>
              <p className="text-sm text-slate-700">{report.whatCouldImprove}</p>
            </Card>
          )}
        </div>
      )}

      {/* Day-by-day itinerary */}
      <div className="space-y-6">
        <h2 className="text-lg font-semibold text-slate-800">Day-by-day</h2>
        {report.days.map(day => (
          <div key={day.id} className="space-y-3">
            <div className="flex items-center gap-3">
              <span className="text-xs font-bold text-indigo-600 bg-indigo-50 px-2.5 py-1 rounded-full">
                Day {day.dayNumber}
              </span>
              {day.theme && <span className="text-sm text-slate-600">{day.theme}</span>}
              <span className="text-xs text-slate-400 ml-auto">
                {new Date(day.date).toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' })}
              </span>
            </div>

            <div className="space-y-2">
              {day.activities.map(activity => (
                <div key={activity.id} className="flex items-start gap-3 p-3 bg-white border border-slate-100 rounded-lg">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="font-medium text-slate-800 text-sm">{activity.name}</span>
                      {activity.isLocalGem && <Badge variant="warning">Local gem</Badge>}
                    </div>
                    <div className="flex items-center gap-3 mt-1 text-xs text-slate-400 flex-wrap">
                      {activity.timeSlot && <span>{TIME_SLOT_LABELS[activity.timeSlot] ?? activity.timeSlot}</span>}
                      {activity.durationMinutes && <span>{activity.durationMinutes} min</span>}
                      {activity.costEstimate !== null && activity.costEstimate !== undefined && (
                        <span>{activity.costEstimate === 0 ? 'Free' : `$${activity.costEstimate}`}</span>
                      )}
                    </div>
                    {activity.rationale && (
                      <p className="text-xs text-slate-500 mt-1 italic">{activity.rationale}</p>
                    )}
                  </div>
                  {activity.userRating !== null && activity.userRating !== undefined && (
                    <div className="shrink-0 text-right">
                      <span className="text-amber-400 text-sm">
                        {'★'.repeat(Math.round(activity.userRating))}
                      </span>
                    </div>
                  )}
                </div>
              ))}
            </div>

            {day.dailyNotes && (
              <p className="text-xs text-slate-400 italic px-1">{day.dailyNotes}</p>
            )}
          </div>
        ))}
      </div>

      {/* CTA */}
      <div className="border-t border-slate-200 pt-6 text-center space-y-3">
        <p className="text-slate-600 text-sm">
          Planning a trip to {report.destinationName}?
        </p>
        <div className="flex justify-center gap-3">
          {report.city && (
            <Link
              href={`/cities/${report.city.id}`}
              className="px-4 py-2 rounded-lg border border-slate-300 text-sm text-slate-700 hover:border-indigo-400 hover:text-indigo-600 transition-colors"
            >
              Browse {report.destinationName}
            </Link>
          )}
          <Link
            href={`/plan`}
            className="px-4 py-2 rounded-lg bg-indigo-600 text-white text-sm font-medium hover:bg-indigo-700 transition-colors"
          >
            Plan my trip →
          </Link>
        </div>
      </div>

    </div>
  )
}
