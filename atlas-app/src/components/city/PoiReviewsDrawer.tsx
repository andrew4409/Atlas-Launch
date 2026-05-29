'use client'
// Inline POI review drawer — shows traveler reviews for a POI and lets signed-in
// users submit their own. Expandable, lazy-loaded, filterable by party type.

import { useState } from 'react'
import { track } from '@/lib/analytics'
import { cn } from '@/lib/cn'

const PARTY_OPTIONS = [
  { value: '', label: 'All travelers' },
  { value: 'solo', label: 'Solo' },
  { value: 'couple', label: 'Couples' },
  { value: 'family_young_kids', label: 'Families' },
  { value: 'small_group_2_3', label: 'Groups' },
]

// Prisma PartyComposition values valid for review context
const PARTY_SUBMIT_OPTIONS = [
  { value: 'solo', label: 'Solo' },
  { value: 'couple', label: 'Couple' },
  { value: 'small_group_2_3', label: 'Small group' },
  { value: 'family_young_kids', label: 'Family (young kids)' },
  { value: 'family_older_kids', label: 'Family (older kids)' },
  { value: 'friend_group_4plus', label: 'Friend group 4+' },
]

interface Review {
  id: string
  rating: number
  content: string | null
  partyContext: string | null
  visitedAt: string | null
  bestForTags: string[]
  createdAt: string
  user: {
    firstName: string | null
    username: string
    detectedPersonaType: string | null
    communityKarmaScore: number
  }
}

function StarPicker({ value, onChange }: { value: number; onChange: (n: number) => void }) {
  const [hover, setHover] = useState(0)
  return (
    <div className="flex gap-0.5">
      {[1, 2, 3, 4, 5].map(n => (
        <button
          key={n}
          type="button"
          onMouseEnter={() => setHover(n)}
          onMouseLeave={() => setHover(0)}
          onClick={() => onChange(n)}
          className={cn(
            'text-xl transition-colors',
            (hover || value) >= n ? 'text-amber-400' : 'text-slate-200 hover:text-amber-300'
          )}
        >
          ★
        </button>
      ))}
    </div>
  )
}

function Stars({ n }: { n: number }) {
  return (
    <span className="text-amber-400 text-sm">
      {'★'.repeat(Math.round(n))}{'☆'.repeat(5 - Math.round(n))}
    </span>
  )
}

export function PoiReviewsDrawer({
  poiId,
  reviewCount: initialCount,
  avgRating,
  isSignedIn = false,
}: {
  poiId: string
  reviewCount: number
  avgRating: number | null
  isSignedIn?: boolean
}) {
  const [open, setOpen] = useState(false)
  const [party, setParty] = useState('')
  const [reviews, setReviews] = useState<Review[]>([])
  const [count, setCount] = useState(initialCount)
  const [loading, setLoading] = useState(false)
  const [fetched, setFetched] = useState(false)

  // Review form state
  const [showForm, setShowForm] = useState(false)
  const [rating, setRating] = useState(0)
  const [content, setContent] = useState('')
  const [partyContext, setPartyContext] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [submitError, setSubmitError] = useState('')
  const [submitted, setSubmitted] = useState(false)

  async function load(partyValue: string) {
    setLoading(true)
    const params = new URLSearchParams({ limit: '8' })
    if (partyValue) params.set('party', partyValue)
    const res = await fetch(`/api/pois/${poiId}/reviews?${params}`)
    const data = await res.json()
    setReviews(data.reviews ?? [])
    setLoading(false)
    setFetched(true)
  }

  function toggle() {
    if (!open && !fetched) load(party)
    setOpen(v => !v)
  }

  function changeParty(p: string) {
    setParty(p)
    load(p)
  }

  async function submitReview() {
    if (!rating) { setSubmitError('Please select a star rating.'); return }
    setSubmitError('')
    setSubmitting(true)

    const res = await fetch(`/api/pois/${poiId}/reviews`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        rating,
        content: content.trim() || null,
        partyContext: partyContext || null,
      }),
    })

    if (res.ok) {
      track('review_submitted', { rating, has_content: !!content.trim(), party_context: partyContext })
      setSubmitted(true)
      setShowForm(false)
      setRating(0)
      setContent('')
      setPartyContext('')
      setCount(c => c + 1)
      // Reload reviews to show the new one
      load(party)
    } else {
      const d = await res.json().catch(() => ({}))
      setSubmitError(d.error ?? 'Failed to submit. Please try again.')
    }
    setSubmitting(false)
  }

  return (
    <div className="mt-2">
      <div className="flex items-center gap-3 flex-wrap">
        <button
          onClick={toggle}
          className="flex items-center gap-1.5 text-xs text-slate-500 hover:text-indigo-600 transition-colors"
        >
          {avgRating && <Stars n={avgRating} />}
          <span className="underline underline-offset-2">
            {count > 0 ? `${count} review${count !== 1 ? 's' : ''}` : 'No reviews yet'}
          </span>
          {count > 0 && <span className={cn('transition-transform text-slate-400', open && 'rotate-180')}>▾</span>}
        </button>

        {isSignedIn && !submitted && (
          <button
            onClick={() => { setOpen(true); setShowForm(v => !v) }}
            className="text-xs text-indigo-500 hover:text-indigo-700 font-medium transition-colors"
          >
            + Write a review
          </button>
        )}
        {submitted && (
          <span className="text-xs text-green-600 font-medium">✓ Review submitted</span>
        )}
      </div>

      {open && (
        <div className="mt-3 space-y-4">

          {/* Review submission form */}
          {showForm && isSignedIn && (
            <div className="p-3 bg-slate-50 rounded-lg border border-slate-200 space-y-3">
              <p className="text-xs font-semibold text-slate-700">Your review</p>

              <div className="space-y-1">
                <p className="text-xs text-slate-500">Rating</p>
                <StarPicker value={rating} onChange={setRating} />
              </div>

              <div className="space-y-1">
                <p className="text-xs text-slate-500">Traveling as</p>
                <select
                  value={partyContext}
                  onChange={e => setPartyContext(e.target.value)}
                  className="w-full px-2 py-1.5 border border-slate-300 rounded-lg text-xs focus:border-indigo-400 outline-none bg-white"
                >
                  <option value="">Select (optional)</option>
                  {PARTY_SUBMIT_OPTIONS.map(o => (
                    <option key={o.value} value={o.value}>{o.label}</option>
                  ))}
                </select>
              </div>

              <div className="space-y-1">
                <p className="text-xs text-slate-500">Notes (optional)</p>
                <textarea
                  value={content}
                  onChange={e => setContent(e.target.value.slice(0, 600))}
                  placeholder="What should other travelers know?"
                  rows={3}
                  className="w-full px-2 py-1.5 border border-slate-300 rounded-lg text-xs focus:border-indigo-400 outline-none resize-none"
                />
                <p className="text-xs text-slate-300 text-right">{content.length}/600</p>
              </div>

              {submitError && (
                <p className="text-xs text-red-600 bg-red-50 px-2 py-1 rounded">{submitError}</p>
              )}

              <div className="flex gap-2">
                <button
                  onClick={submitReview}
                  disabled={submitting || !rating}
                  className="px-3 py-1.5 bg-indigo-600 text-white text-xs rounded-lg font-medium hover:bg-indigo-700 disabled:opacity-50 transition-colors"
                >
                  {submitting ? 'Submitting…' : 'Submit review'}
                </button>
                <button
                  onClick={() => { setShowForm(false); setSubmitError('') }}
                  className="px-3 py-1.5 text-xs text-slate-500 hover:text-slate-700"
                >
                  Cancel
                </button>
              </div>
            </div>
          )}

          {/* Party filter */}
          {count > 0 && (
            <div className="flex gap-1 flex-wrap">
              {PARTY_OPTIONS.map(f => (
                <button
                  key={f.value}
                  onClick={() => changeParty(f.value)}
                  className={cn(
                    'px-2.5 py-1 rounded-full text-xs border transition-colors',
                    party === f.value
                      ? 'border-indigo-500 bg-indigo-50 text-indigo-700'
                      : 'border-slate-200 text-slate-400 hover:border-slate-300'
                  )}
                >
                  {f.label}
                </button>
              ))}
            </div>
          )}

          {/* Reviews list */}
          {loading ? (
            <div className="space-y-2">
              {[1, 2].map(i => <div key={i} className="h-10 bg-slate-100 rounded-lg animate-pulse" />)}
            </div>
          ) : reviews.length === 0 ? (
            <p className="text-xs text-slate-400 py-1">
              {party ? 'No reviews for this filter yet.' : 'Be the first to review this place.'}
            </p>
          ) : (
            <div className="space-y-3">
              {reviews.map(r => (
                <div key={r.id} className="border-l-2 border-indigo-100 pl-3 space-y-0.5">
                  <div className="flex items-center gap-2 flex-wrap">
                    <Stars n={r.rating} />
                    <span className="text-xs text-slate-500">{r.user.firstName ?? r.user.username}</span>
                    {r.user.detectedPersonaType && (
                      <span className="text-xs text-indigo-400">{r.user.detectedPersonaType}</span>
                    )}
                    {r.partyContext && (
                      <span className="text-xs text-slate-400 capitalize">{r.partyContext.replace(/_/g, ' ')}</span>
                    )}
                    {r.visitedAt && (
                      <span className="text-xs text-slate-300 ml-auto">
                        {new Date(r.visitedAt).toLocaleDateString('en-US', { month: 'short', year: 'numeric' })}
                      </span>
                    )}
                  </div>
                  {r.content && <p className="text-xs text-slate-600">{r.content}</p>}
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  )
}
