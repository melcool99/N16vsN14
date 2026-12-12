import { NextResponse } from 'next/server'

export async function GET() {
  return NextResponse.json({
    version: '16.5.0',
    cachingDefault: 'uncached-by-default',
    generatedAt: new Date().toISOString(),
    nonce: Math.random().toString(36).slice(2),
  })
}
