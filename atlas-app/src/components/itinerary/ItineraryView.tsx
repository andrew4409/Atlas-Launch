'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { Button, Card, Badge } from '@/components/ui'
import { track } from '@/lib/analytics'
import { cn } from '@/lib/cn'
import type { Itinerary, ItineraryDay, ItineraryActivity } from '@/generated/prisma/client'

type FullItinerary = Itinerary & {
  city: { id: string; name: string; country: string } | null
  days: (ItineraryDay & { activities: ItineraryActivity[] })[]
}

const TIME_SLOT_LABELS: Record<string, string> = {
  morning:   'Morning',
  afternoon: 'Afternoon',
  evening:   'Evening',
  flexible:  'Flexible',
}

const QUICK_FEEDBACK = [
  'Too packed — remove some activities',
  'Not adventurous enough',
  'Too expensive — find cheaper options',
  'Add more food experiences',
  'More cultural activities please',
  'I want more free time',
]

export function ItineraryView({ itinerary }: { itinerary: FullItinerary }) {
  const router = useRouter()
  const [activeDay, setActiveDay] = useState(0)
  const [showRefine, setShowRefine] = useState(false)
  const [feedback, setFeedback] = useState('')
  const [refining, setRefining] = useState(false)
  const [saving, setSaving] = useState(false)
  const [sharing, setSharing] = useState(false)
  // Initialise empty; populate in useEffect so the server render doesn't touch window.
  const [shareUrl, setShareUrl] = useState('')
  const [copied, setCopied] = useState(false)

  useEffect(() => {
    if (itinerary.shareToken) {
      setShareUrl(`${window.location.origin}/trips/shared/${itinerary.shareToken}`)
    }
  }, [itinerary.shareToken])
  const [changeSummary, setChangeSummary] = useState('')

  // Publish report state
  const [isPublicReport, setIsPublicReport] = useState((itinerary as any).isPublicReport ?? false)
  const [showPublish, setShowPublish] = useState(false)
  const [reportTitle, setReportTitle] = useState((itinerary as any).reportTitle ?? '')
  const [reportSummary, setReportSummary] = useState((itinerary as any).reportSummary ?? '')
  const [publishing, setPublishing] = useState(false)

  // Post-trip feedback state
  const [showFeedback, setShowFeedback] = useState(false)
  const [rating, setRating] = useState(0)
  const [wouldFollowAgain, setWouldFollowAgain] = useState<boolean | null>(null)
  const [whatWentWell, setWhatWentWell] = useState('')
  const [whatCouldImprove, setWhatCouldImprove] = useState('')
  const [submittingFeedback, setSubmittingFeedback] = useState(false)
  const [isCompleted, setIsCompleted] = useState(itinerary.isCompleted)

  const days = itinerary.days
  const currentDay = days[activeDay]
  const totalDays = days.length
  const estimatedBudget = itinerary.budgetEstimatedTotal

  async function handleRefine() {
    if (!feedback.trim()) return
    setRefining(true)
    setChangeSummary('')

    const res = await fetch(`/api/itineraries/${itinerary.id}/refine`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ feedbackText: feedback, feedbackType: 'custom' }),
    })

    if (res.ok) {
      const data = await res.json()
      track('itinerary_refined', { destination: itinerary.destinationName, version: data.version })
      setChangeSummary(data.changeSummary ?? '')
      setFeedback('')
      setShowRefine(false)
      router.push(`/trips/${data.itineraryId}`)
      router.refresh()
    }
    setRefining(false)
  }

  async function handleSave() {
    setSaving(true)
    await fetch(`/api/itineraries/${itinerary.id}/save`, { method: 'POST' })
    track('trip_saved', { destination: itinerary.destinationName })
    setSaving(false)
    router.push('/dashboard')
  }

  async function handleShare() {
    setSharing(true)
    const res = await fetch(`/api/itineraries/${itinerary.id}/share`, { method: 'POST' })
    if (res.ok) {
      const data = await res.json()
      track('trip_shared', { destination: itinerary.destinationName })
      setShareUrl(`${window.location.origin}/trips/shared/${data.shareToken}`)
    }
    setSharing(false)
  }

  function copyShareUrl() {
    navigator.clipboard.writeText(shareUrl)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  async function handlePublish(unpublish = false) {
    setPublishing(true)
    const res = await fetch(`/api/itineraries/${itinerary.id}/publish`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ reportTitle, reportSummary, unpublish }),
    })
    if (res.ok) {
      if (!unpublish) track('trip_published', { destination: itinerary.destinationName })
      setIsPublicReport(!unpublish)
      setShowPublish(false)
    }
    setPublishing(false)
  }

  async function submitFeedback() {
    if (!rating) return
    setSubmittingFeedback(true)
    const res = await fetch(`/api/itineraries/${itinerary.id}/feedback`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        overallSatisfaction: rating,
        wouldFollowAgain,
        whatWentWell,
        whatCouldImprove,
      }),
    })
    if (res.ok) {
      track('trip_completed', {
        destination: itinerary.destinationName,
        rating: rating,
        would_follow_again: wouldFollowAgain,
      })
      setIsCompleted(true)
      setShowFeedback(false)
    }
    setSubmittingFeedback(false)
  }

  return (
    <div className="max-w-3xl space-y-6">

      {/* Header */}
      <div className="flex items-start justify-between gap-4 flex-wrap">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">
            {itinerary.destinationName}
            {itinerary.city && (
              <span className="text-slate-400 font-normal text-lg ml-2">{itinerary.city.country}</span>
            )}
          </h1>
          <p className="text-slate-500 mt-1">
            {new Date(itinerary.startDate).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
            {' – '}
            {new Date(itinerary.endDate).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
            {' · '}{totalDays} day{totalDays !== 1 ? 's' : ''}
            {estimatedBudget && ` · Est. $${estimatedBudget.toLocaleString()}`}
          </p>
          {itinerary.personaTypeSnapshot && (
            <p className="text-xs text-indigo-500 font-medium mt-1">
              Personalized for: {itinerary.personaTypeSnapshot}
            </p>
          )}
        </div>
        <div className="flex gap-2 shrink-0">
          <Button variant="secondary" onClick={() => setShowRefine(!showRefine)}>
            Refine
          </Button>
          <Button loading={saving} onClick={handleSave}>
            Save trip
          </Button>
        </div>
      </div>

      {/* Change summary banner */}
      {changeSummary && (
        <div className="bg-green-50 border border-green-200 rounded-lg px-4 py-3 text-sm text-green-800">
          <strong>What changed:</strong> {changeSummary}
        </div>
      )}

      {/* Refinement panel */}
      {showRefine && (
        <Card className="bg-slate-50 space-y-4">
          <h3 className="font-semibold text-slate-800">What would you like to change?</h3>
          <div className="flex flex-wrap gap-2">
            {QUICK_FEEDBACK.map((f) => (
              <button
                key={f}
                onClick={() => setFeedback(f)}
                className={cn(
                  'px-3 py-1.5 rounded-full text-xs border transition-colors',
                  feedback === f
                    ? 'bg-indigo-600 text-white border-indigo-600'
                    : 'border-slate-300 text-slate-600 hover:border-indigo-300'
                )}
              >
                {f}
              </button>
            ))}
          </div>
          <textarea
            value={feedback}
            onChange={(e) => setFeedback(e.target.value)}
            placeholder="Or describe exactly what you want changed…"
            rows={3}
            className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm focus:border-indigo-400 focus:ring-2 focus:ring-indigo-100 outline-none resize-none"
          />
          <div className="flex gap-2">
            <Button loading={refining} onClick={handleRefine} disabled={!feedback.trim()}>
              Regenerate with changes
            </Button>
            <Button variant="ghost" onClick={() => { setShowRefine(false); setFeedback('') }}>
              Cancel
            </Button>
          </div>
        </Card>
      )}

      {/* Day tabs */}
      <div className="flex gap-1 overflow-x-auto pb-1">
        {days.map((day, i) => (
          <button
            key={day.id}
            onClick={() => setActiveDay(i)}
            className={cn(
              'shrink-0 px-4 py-2 rounded-lg text-sm font-medium transition-colors',
              activeDay === i
                ? 'bg-indigo-600 text-white'
                : 'bg-white border border-slate-200 text-slate-600 hover:border-indigo-300'
            )}
          >
            Day {day.dayNumber}
            {day.theme && (
              <span className="ml-1 text-xs opacity-70 hidden sm:inline">· {day.theme}</span>
            )}
          </button>
        ))}
      </div>

      {/* Day detail */}
      {currentDay && (
        <div className="space-y-4">
          {currentDay.theme && (
            <h2 className="text-lg font-semibold text-slate-800">
              {new Date(currentDay.date).toLocaleDateString('en-US', {
                weekday: 'long', month: 'long', day: 'numeric',
              })}
              <span className="text-slate-400 font-normal ml-2">· {currentDay.theme}</span>
            </h2>
          )}

          {currentDay.activities.map((activity) => (
            <ActivityCard key={activity.id} activity={activity} />
          ))}

          {currentDay.dailyNotes && (
            <p className="text-sm text-slate-500 italic px-1">{currentDay.dailyNotes}</p>
          )}
        </div>
      )}

      {/* Post-trip feedback */}
      <div className="border-t border-slate-200 pt-6">
        {isCompleted ? (
          <div className="flex items-center gap-2 text-sm text-green-700 bg-green-50 border border-green-200 rounded-lg px-4 py-3">
            <svg className="w-4 h-4 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
            </svg>
            Trip completed — thanks for your feedback!
          </div>
        ) : showFeedback ? (
          <Card className="space-y-5">
            <h3 className="font-semibold text-slate-800">How was your trip?</h3>

            {/* Star rating */}
            <div className="space-y-1.5">
              <p className="text-sm font-medium text-slate-700">Overall rating</p>
              <div className="flex gap-1">
                {[1, 2, 3, 4, 5].map((star) => (
                  <button
                    key={star}
                    onClick={() => setRating(star)}
                    className={cn(
                      'text-2xl transition-colors',
                      rating >= star ? 'text-amber-400' : 'text-slate-200 hover:text-amber-300'
                    )}
                  >
                    ★
                  </button>
                ))}
              </div>
            </div>

            {/* Would follow again */}
            <div className="space-y-1.5">
              <p className="text-sm font-medium text-slate-700">Would you follow this itinerary again?</p>
              <div className="flex gap-2">
                {([true, false] as const).map((val) => (
                  <button
                    key={String(val)}
                    onClick={() => setWouldFollowAgain(val)}
                    className={cn(
                      'px-4 py-2 rounded-lg text-sm border-2 transition-colors',
                      wouldFollowAgain === val
                        ? 'border-indigo-500 bg-indigo-50 text-indigo-800 font-medium'
                        : 'border-slate-200 text-slate-600 hover:border-slate-300'
                    )}
                  >
                    {val ? 'Yes' : 'No'}
                  </button>
                ))}
              </div>
            </div>

            {/* Open text */}
            <div className="grid gap-3 sm:grid-cols-2">
              <div className="space-y-1">
                <label className="text-sm font-medium text-slate-700">What went well?</label>
                <textarea
                  value={whatWentWell}
                  onChange={(e) => setWhatWentWell(e.target.value)}
                  placeholder="Best parts of the trip…"
                  rows={3}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm focus:border-indigo-400 focus:ring-2 focus:ring-indigo-100 outline-none resize-none"
                />
              </div>
              <div className="space-y-1">
                <label className="text-sm font-medium text-slate-700">What could improve?</label>
                <textarea
                  value={whatCouldImprove}
                  onChange={(e) => setWhatCouldImprove(e.target.value)}
                  placeholder="What Atlas should do better…"
                  rows={3}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm focus:border-indigo-400 focus:ring-2 focus:ring-indigo-100 outline-none resize-none"
                />
              </div>
            </div>

            <div className="flex gap-2">
              <Button onClick={submitFeedback} loading={submittingFeedback} disabled={!rating}>
                Submit feedback
              </Button>
              <Button variant="ghost" onClick={() => setShowFeedback(false)}>Cancel</Button>
            </div>
          </Card>
        ) : (
          <Button variant="secondary" onClick={() => setShowFeedback(true)}>
            Mark trip as done
          </Button>
        )}
      </div>

      {/* Publish experience report — only shown once trip is completed */}
      {isCompleted && (
        <div className="border-t border-slate-200 pt-6 space-y-3">
          <div className="flex items-center justify-between flex-wrap gap-2">
            <div>
              <p className="text-sm font-medium text-slate-800">Share your experience</p>
              <p className="text-xs text-slate-500 mt-0.5">
                {isPublicReport
                  ? 'Your trip report is public. Future travelers planning this destination can read it.'
                  : 'Publish your trip so future travelers can learn from your experience.'}
              </p>
            </div>
            <div className="flex gap-2">
              {isPublicReport ? (
                <>
                  <Button variant="secondary" onClick={() => setShowPublish(v => !v)}>
                    Edit report
                  </Button>
                  <Button variant="ghost" loading={publishing} onClick={() => handlePublish(true)}>
                    Unpublish
                  </Button>
                </>
              ) : (
                <Button variant="secondary" onClick={() => setShowPublish(v => !v)}>
                  Publish trip report
                </Button>
              )}
            </div>
          </div>

          {showPublish && (
            <Card className="space-y-4 bg-slate-50">
              <p className="text-sm font-medium text-slate-700">
                Your itinerary, ratings, and notes will be visible to anyone planning a trip to {itinerary.destinationName}.
              </p>
              <div className="space-y-1">
                <label className="text-sm font-medium text-slate-700">Report title (optional)</label>
                <input
                  value={reportTitle}
                  onChange={e => setReportTitle(e.target.value)}
                  placeholder={`e.g. "Solo week in ${itinerary.destinationName} — what I'd do differently"`}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm focus:border-indigo-400 focus:ring-2 focus:ring-indigo-100 outline-none"
                />
              </div>
              <div className="space-y-1">
                <label className="text-sm font-medium text-slate-700">Trip summary (optional)</label>
                <textarea
                  value={reportSummary}
                  onChange={e => setReportSummary(e.target.value)}
                  placeholder="A few sentences about what made this trip great, what surprised you, what you'd change…"
                  rows={3}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm focus:border-indigo-400 focus:ring-2 focus:ring-indigo-100 outline-none resize-none"
                />
              </div>
              <div className="flex gap-2">
                <Button loading={publishing} onClick={() => handlePublish(false)}>
                  {isPublicReport ? 'Save changes' : 'Publish'}
                </Button>
                <Button variant="ghost" onClick={() => setShowPublish(false)}>Cancel</Button>
              </div>
            </Card>
          )}
        </div>
      )}

      {/* Share section */}
      <div className="border-t border-slate-200 pt-6 space-y-3">
        {shareUrl ? (
          <div className="flex gap-2">
            <input
              readOnly
              value={shareUrl}
              className="flex-1 px-3 py-2 border border-slate-200 rounded-lg text-sm text-slate-500 bg-slate-50"
            />
            <Button variant="secondary" onClick={copyShareUrl}>
              {copied ? '✓ Copied' : 'Copy link'}
            </Button>
          </div>
        ) : (
          <Button variant="secondary" loading={sharing} onClick={handleShare}>
            Share trip
          </Button>
        )}
      </div>
    </div>
  )
}

function ActivityCard({ activity }: { activity: ItineraryActivity }) {
  const [expanded, setExpanded] = useState(false)

  return (
    <Card padded={false} className="overflow-hidden hover:border-slate-300 transition-colors">
      <button
        className="w-full text-left p-4 flex items-start gap-3"
        onClick={() => setExpanded(!expanded)}
      >
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 flex-wrap">
            <span className="font-semibold text-slate-900">{activity.name}</span>
            {activity.isLocalGem && <Badge variant="warning">Local gem</Badge>}
            {!activity.isFlexible && <Badge>Fixed</Badge>}
          </div>
          <div className="flex items-center gap-3 mt-1 text-sm text-slate-500 flex-wrap">
            {activity.timeSlot && <span>{TIME_SLOT_LABELS[activity.timeSlot] ?? activity.timeSlot}</span>}
            {activity.durationMinutes && <span>{activity.durationMinutes} min</span>}
            {activity.costEstimate !== null && activity.costEstimate !== undefined && (
              <span>{activity.costEstimate === 0 ? 'Free' : `$${activity.costEstimate}`}</span>
            )}
            {activity.neighborhood && <span>{activity.neighborhood}</span>}
          </div>
        </div>
        <svg
          className={cn('w-4 h-4 text-slate-400 shrink-0 mt-0.5 transition-transform', expanded && 'rotate-180')}
          fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}
        >
          <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
        </svg>
      </button>

      {expanded && (
        <div className="px-4 pb-4 border-t border-slate-100 pt-3 space-y-2">
          {activity.rationale && (
            <p className="text-sm text-indigo-700 bg-indigo-50 px-3 py-2 rounded-lg">
              {activity.rationale}
            </p>
          )}
          {!!activity.travelTimeFromPreviousMinutes && activity.travelTimeFromPreviousMinutes > 0 && (
            <p className="text-xs text-slate-400">{activity.travelTimeFromPreviousMinutes} min from previous stop</p>
          )}
          {activity.postedWarnings && activity.postedWarnings.length > 0 && (
            <div className="space-y-1">
              {activity.postedWarnings.map((w, i) => (
                <p key={i} className="text-xs text-orange-700 bg-orange-50 px-3 py-1.5 rounded">{w}</p>
              ))}
            </div>
          )}
          {activity.isWeatherDependent && (
            <p className="text-xs text-blue-600">Weather-dependent — have a backup plan</p>
          )}
        </div>
      )}
    </Card>
  )
}
