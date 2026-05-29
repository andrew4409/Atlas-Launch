// Sentry client-side configuration.
// Captures unhandled errors and performance data from the browser.
// Activated only when NEXT_PUBLIC_SENTRY_DSN is set — safe to deploy without it.

import * as Sentry from '@sentry/nextjs'

const dsn = process.env.NEXT_PUBLIC_SENTRY_DSN

if (dsn) {
  Sentry.init({
    dsn,
    environment: process.env.NODE_ENV,

    // Sample 10% of transactions for performance monitoring (adjust upward once stable)
    tracesSampleRate: process.env.NODE_ENV === 'production' ? 0.1 : 1.0,

    // Replay 10% of sessions, 100% of sessions with errors
    replaysSessionSampleRate: 0.1,
    replaysOnErrorSampleRate: 1.0,

    // Only send errors in production to avoid noise during development
    enabled: process.env.NODE_ENV === 'production',

    integrations: [
      Sentry.replayIntegration(),
    ],
  })
}
