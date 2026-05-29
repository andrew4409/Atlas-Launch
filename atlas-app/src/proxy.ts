import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'

// Auth protection is handled server-side in (app)/layout.tsx via getServerSession.
// This file satisfies Next.js 16's proxy file convention (renamed from middleware).
// The function must be named `proxy` per Next.js 16 convention.
export default function proxy(req: NextRequest) {
  return NextResponse.next()
}

export const config = {
  matcher: ['/dashboard/:path*', '/plan/:path*', '/trips/:path*', '/onboarding/:path*'],
}
