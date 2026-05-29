// GET /api/health — uptime check for monitoring tools (UptimeRobot, Railway, etc.)
// Verifies the DB connection is alive in addition to the app being reachable.
// Returns 200 when healthy, 503 when the DB is unreachable.

import { NextResponse } from 'next/server'
import { db } from '@/lib/db'

export async function GET() {
  try {
    await db.$queryRaw`SELECT 1`
    return NextResponse.json({
      status: 'ok',
      timestamp: new Date().toISOString(),
      db: 'connected',
    })
  } catch {
    return NextResponse.json(
      { status: 'error', db: 'unreachable' },
      { status: 503 }
    )
  }
}
