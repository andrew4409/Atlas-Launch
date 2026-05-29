'use client'
// Providers wraps all client-side context providers.
// Must be 'use client' because SessionProvider uses browser APIs.
// Initialises PostHog analytics and identifies the user once the session loads.

import { useEffect } from 'react'
import { SessionProvider, useSession } from 'next-auth/react'
import { initAnalytics, identify } from '@/lib/analytics'

function AnalyticsInit() {
  const { data: session } = useSession()

  useEffect(() => {
    initAnalytics()
  }, [])

  useEffect(() => {
    if (session?.user?.id) {
      identify(session.user.id, {
        persona: session.user.personaType,
        onboarding_complete: session.user.onboardingComplete,
      })
    }
  }, [session?.user?.id])

  return null
}

export function Providers({ children }: { children: React.ReactNode }) {
  return (
    <SessionProvider>
      <AnalyticsInit />
      {children}
    </SessionProvider>
  )
}
