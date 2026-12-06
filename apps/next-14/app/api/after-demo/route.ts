import { NextResponse } from 'next/server';
import { recordBlockingAuditEvent } from '../../examples/after-and-connection/audit-log';

export const dynamic = 'force-dynamic';

export async function GET() {
  const eventsCount = await recordBlockingAuditEvent();

  return NextResponse.json({
    version: '14.2.35',
    mode: 'blocking-inline',
    eventsCount,
  });
}
