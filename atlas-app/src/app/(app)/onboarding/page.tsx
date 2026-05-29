'use client'
// Onboarding questionnaire — 7 questions → travel persona detection.
// One question per screen with a progress bar.
// On completion, saves answers and shows detected persona before redirecting.

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { Button } from '@/components/ui'
import { cn } from '@/lib/cn'

const QUESTIONS = [
  {
    key: 'travelStyle',
    question: 'How would you describe your travel style?',
    options: [
      { value: 'budget', label: 'Budget', sub: 'Hostels, street food, local buses' },
      { value: 'balanced', label: 'Balanced', sub: 'Mix of comfort and value' },
      { value: 'relaxed', label: 'Relaxed', sub: 'Comfort is important to me' },
      { value: 'adventure', label: 'Adventure', sub: 'I love pushing limits' },
      { value: 'luxury', label: 'Luxury', sub: 'Only the best will do' },
    ],
  },
  {
    key: 'pacingPreference',
    question: 'How do you prefer to pace your trips?',
    options: [
      { value: 'packed', label: 'Packed', sub: 'See everything, no downtime' },
      { value: 'mixed', label: 'Mixed', sub: 'Busy days with rest built in' },
      { value: 'very_relaxed', label: 'Very relaxed', sub: 'A few highlights, lots of wandering' },
      { value: 'flexible', label: 'Flexible', sub: 'I decide as I go' },
    ],
  },
  {
    key: 'budgetRange',
    question: "What's your typical daily travel budget?",
    options: [
      { value: 'low', label: 'Under $50/day', sub: 'Backpacker budget' },
      { value: 'mid', label: '$50–150/day', sub: 'Comfortable mid-range' },
      { value: 'mid_high', label: '$150–300/day', sub: 'Premium experiences' },
      { value: 'luxury', label: '$300+/day', sub: 'Money is not a constraint' },
      { value: 'very_flexible', label: 'It varies', sub: 'Depends on the trip' },
    ],
  },
  {
    key: 'groupType',
    question: 'Who do you usually travel with?',
    options: [
      { value: 'solo', label: 'Solo', sub: 'Just me' },
      { value: 'couple', label: 'Couple', sub: 'Me and a partner' },
      { value: 'small_group', label: 'Small group', sub: '3–5 friends' },
      { value: 'family_small', label: 'Family', sub: 'Kids in the mix' },
      { value: 'family_large', label: 'Large family', sub: 'Multi-generation trip' },
    ],
  },
  {
    key: 'interests',
    question: 'Pick your top 3 travel interests',
    multi: true,
    max: 3,
    options: [
      { value: 'culture', label: 'Culture & history' },
      { value: 'food', label: 'Food & dining' },
      { value: 'nature', label: 'Nature & outdoors' },
      { value: 'adventure', label: 'Adventure & sports' },
      { value: 'nightlife', label: 'Nightlife' },
      { value: 'relaxation', label: 'Relaxation & wellness' },
      { value: 'shopping', label: 'Shopping' },
      { value: 'art', label: 'Art & design' },
      { value: 'romance', label: 'Romance' },
    ],
  },
  {
    key: 'riskTolerance',
    question: 'How adventurous are you with safety?',
    options: [
      { value: 'very_safe', label: 'Very safe', sub: 'Stick to well-known destinations' },
      { value: 'moderately_safe', label: 'Moderate', sub: 'Avoid obvious risks' },
      { value: 'adventurous', label: 'Adventurous', sub: 'Comfortable off the beaten path' },
      { value: 'thrill_seeker', label: 'Thrill seeker', sub: 'The riskier, the better' },
    ],
  },
  {
    key: 'socialLevel',
    question: 'How social are you when you travel?',
    options: [
      { value: 'introvert', label: 'Introvert', sub: 'Prefer solo or quiet experiences' },
      { value: 'ambivert', label: 'Ambivert', sub: 'Mix of social and quiet time' },
      { value: 'extrovert', label: 'Extrovert', sub: 'Love meeting new people' },
      { value: 'very_social', label: 'Very social', sub: 'Group activities, hostel vibes' },
    ],
  },
]

type Answers = Record<string, string | string[]>

export default function OnboardingPage() {
  const router = useRouter()
  const [step, setStep] = useState(0)
  const [answers, setAnswers] = useState<Answers>({})
  const [loading, setLoading] = useState(false)
  const [persona, setPersona] = useState<{ type: string; confidence: number } | null>(null)

  const q = QUESTIONS[step]
  const current = answers[q.key]
  const progress = ((step) / QUESTIONS.length) * 100

  function select(value: string) {
    if (q.multi) {
      const prev = (answers[q.key] as string[]) ?? []
      const next = prev.includes(value)
        ? prev.filter((v) => v !== value)
        : prev.length < (q.max ?? 10)
        ? [...prev, value]
        : prev
      setAnswers({ ...answers, [q.key]: next })
    } else {
      setAnswers({ ...answers, [q.key]: value })
    }
  }

  function isSelected(value: string) {
    if (q.multi) return ((answers[q.key] as string[]) ?? []).includes(value)
    return answers[q.key] === value
  }

  function canAdvance() {
    if (q.multi) return ((answers[q.key] as string[]) ?? []).length > 0
    return !!answers[q.key]
  }

  async function next() {
    if (step < QUESTIONS.length - 1) {
      setStep(step + 1)
      return
    }
    // Last question — submit
    setLoading(true)
    const res = await fetch('/api/onboarding', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(answers),
    })
    const data = await res.json()
    setPersona({ type: data.personaType, confidence: Math.round(data.confidence * 100) })
    // Force the NextAuth JWT to re-read from the DB so onboardingComplete becomes
    // true in the session before the dashboard redirect fires. Without this the
    // dashboard immediately bounces back to /onboarding (stale JWT).
    await fetch('/api/auth/session', { method: 'GET' })
    setLoading(false)
  }

  // Show persona result screen before redirecting to dashboard
  if (persona) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-900 to-slate-800 flex items-center justify-center px-4">
        <div className="max-w-md w-full text-center space-y-6">
          <h1 className="text-3xl font-bold text-white">You&apos;re a</h1>
          <h2 className="text-4xl font-extrabold text-indigo-400">{persona.type}</h2>
          <p className="text-slate-400">
            {persona.confidence}% match based on your answers
          </p>
          <p className="text-slate-300 text-sm">
            Atlas will personalize every itinerary and recommendation to your style.
            You can update your preferences anytime from your profile.
          </p>
          <Button
            onClick={() => { router.refresh(); router.push('/dashboard') }}
            className="w-full text-center justify-center"
          >
            Start planning trips →
          </Button>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 to-slate-800 flex items-center justify-center px-4">
      <div className="max-w-lg w-full space-y-8">

        {/* Progress */}
        <div>
          <div className="flex justify-between text-sm text-slate-400 mb-2">
            <span>Building your travel profile</span>
            <span>{step + 1} / {QUESTIONS.length}</span>
          </div>
          <div className="h-1.5 bg-slate-700 rounded-full">
            <div
              className="h-1.5 bg-indigo-500 rounded-full transition-all duration-300"
              style={{ width: `${progress}%` }}
            />
          </div>
        </div>

        {/* Question */}
        <div className="bg-white rounded-2xl p-8 space-y-6">
          <h2 className="text-xl font-bold text-slate-900">{q.question}</h2>

          {q.multi && (
            <p className="text-sm text-slate-500">
              Select up to {q.max} — {((answers[q.key] as string[]) ?? []).length} chosen
            </p>
          )}

          <div className="grid gap-2">
            {q.options.map((opt) => (
              <button
                key={opt.value}
                onClick={() => select(opt.value)}
                className={cn(
                  'flex items-center px-4 py-3 rounded-lg border-2 text-left transition-all',
                  isSelected(opt.value)
                    ? 'border-indigo-500 bg-indigo-50 text-indigo-900'
                    : 'border-slate-200 hover:border-slate-300 text-slate-700'
                )}
              >
                <div>
                  <p className="font-medium text-sm">{opt.label}</p>
                  {'sub' in opt && opt.sub && (
                    <p className="text-xs text-slate-400 mt-0.5">{opt.sub}</p>
                  )}
                </div>
              </button>
            ))}
          </div>

          <Button
            onClick={next}
            disabled={!canAdvance()}
            loading={loading}
            className="w-full justify-center"
          >
            {step < QUESTIONS.length - 1 ? 'Next →' : 'See my travel persona'}
          </Button>
        </div>
      </div>
    </div>
  )
}
