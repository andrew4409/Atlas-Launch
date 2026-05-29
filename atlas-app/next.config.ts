import type { NextConfig } from 'next'
import { withSentryConfig } from '@sentry/nextjs'

const nextConfig: NextConfig = {
  // Security headers applied to every response.
  // CSP is intentionally permissive for Phase 1 to avoid blocking legitimate
  // scripts (NextAuth, PostHog, Sentry). Tighten per-directive before launch.
  async headers() {
    return [
      {
        source: '/:path*',
        headers: [
          // Prevent browsers from MIME-sniffing responses
          { key: 'X-Content-Type-Options', value: 'nosniff' },
          // Disallow embedding in iframes (clickjacking protection)
          { key: 'X-Frame-Options', value: 'DENY' },
          // Send minimal referrer info to third-party sites
          { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
          // Disable sensitive browser features we don't use
          { key: 'Permissions-Policy', value: 'geolocation=(), microphone=(), camera=()' },
          // Force HTTPS for 1 year (enable after confirming prod uses TLS)
          { key: 'Strict-Transport-Security', value: 'max-age=31536000; includeSubDomains' },
          // Basic CSP — restricts scripts/styles to same origin + trusted CDNs
          {
            key: 'Content-Security-Policy',
            value: [
              "default-src 'self'",
              "script-src 'self' 'unsafe-inline' 'unsafe-eval'", // NextAuth + React hydration need unsafe-inline/eval in dev; tighten post-launch
              "style-src 'self' 'unsafe-inline'",
              "img-src 'self' data: blob: https:",             // allow external images (POI photos, R2)
              "font-src 'self'",
              "connect-src 'self' https:",                     // API + R2 uploads
              "frame-ancestors 'none'",
            ].join('; '),
          },
        ],
      },
    ]
  },

  // Redirect www → non-www (uncomment when domain is configured)
  // async redirects() {
  //   return [
  //     { source: '/:path*', has: [{ type: 'host', value: 'www.atlas.app' }], destination: 'https://atlas.app/:path*', permanent: true },
  //   ]
  // },
}

// Wrap with Sentry — silently no-ops when SENTRY_DSN is not set
export default withSentryConfig(nextConfig, {
  // Suppress the Sentry build-time output in CI
  silent: !process.env.CI,
  // Upload source maps to Sentry for readable stack traces in production
  widenClientFileUpload: true,
  disableLogger: true,
  automaticVercelMonitors: false,
})
