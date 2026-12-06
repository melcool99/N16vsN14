import { NextResponse } from 'next/server';

export async function GET() {
  return NextResponse.json({
    version: '14.2.35',
    cachingDefault: 'cached-by-default',
    generatedAt: new Date().toISOString(),
    nonce: Math.random().toString(36).slice(2),
  });
}
