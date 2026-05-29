// Product analytics via PostHog.
// All tracking is a no-op when NEXT_PUBLIC_POSTHOG_KEY is not set — safe in dev.
//
// Usage: import { track } from '@/lib/analytics'
//        track('itinerary_generated', { destination: 'Barcelona', days: 7 })
//
// Events to track:
//   itinerary_generated   — user submits the plan form and itinerary is created
//   itinerary_refined     — user submits feedback and a new version is generated
//   trip_saved            — user clicks "Save trip"
//   trip_shared           — user generates a share link
//   trip_completed        — user submits post-trip feedback
//   trip_published        — user publishes a trip experience report
//   review_submitted      — user submits a POI review
//   community_post_created — user creates a community post
//   upvote_cast           — user upvotes a community post
//   city_saved            — user saves a city
//   poi_saved             — user saves a POI

import posthog from 'posthog-js'

let initialised = false

export function initAnalytics() {
  if (initialised || typeof window === 'undefined') return
  const key  = process.env.NEXT_PUBLIC_POSTHOG_KEY
  const host = process.env.NEXT_PUBLIC_POSTHOG_HOST ?? 'https://app.posthog.com'
  if (!key) return

  posthog.init(key, {
    api_host: host,
    capture_pageview: true,
    capture_pageleave: true,
    autocapture: false,           // manual tracking only — keeps data clean
    persistence: 'localStorage',
    loaded: (ph) => {
      if (process.env.NODE_ENV !== 'production') ph.opt_out_capturing()
    },
  })
  initialised = true
}

export function track(event: string, properties?: Record<string, unknown>) {
  if (typeof window === 'undefined') return
  if (!process.env.NEXT_PUBLIC_POSTHOG_KEY) return
  posthog.capture(event, properties)
}

export function identify(userId: string, traits?: Record<string, unknown>) {
  if (typeof window === 'undefined') return
  if (!process.env.NEXT_PUBLIC_POSTHOG_KEY) return
  posthog.identify(userId, traits)
}
