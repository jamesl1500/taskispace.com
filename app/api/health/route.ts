import { NextResponse } from 'next/server'

export const dynamic = 'force-dynamic'

/** Lightweight liveness probe used by deploy health checks and uptime monitors. */
export function GET() {
  return NextResponse.json(
    { status: 'ok', timestamp: new Date().toISOString() },
    { headers: { 'Cache-Control': 'no-store' } }
  )
}
