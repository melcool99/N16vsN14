import { headers } from 'next/headers'
import { after, NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'
import { getAuditEvents, recordAuditEvent } from '../../examples/after-and-connection/audit-log'

export async function GET(request: NextRequest) {
  if (request.nextUrl.searchParams.get('read') === '1') {
    return NextResponse.json({
      version: '16.5.0',
      events: getAuditEvents(),
    })
  }

  after(async () => {
    const headerStore = await headers()
    const userAgent = headerStore.get('user-agent') ?? 'unknown'
    recordAuditEvent({
      source: 'api',
      path: request.nextUrl.pathname,
      userAgent,
    })
  })

  return NextResponse.json({
    version: '16.5.0',
    mode: 'non-blocking-after',
    scheduled: true,
  })
}
