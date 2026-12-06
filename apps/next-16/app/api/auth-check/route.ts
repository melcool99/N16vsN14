import { forbidden, unauthorized } from 'next/navigation'
import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'

export async function GET(request: NextRequest) {
  const role = request.nextUrl.searchParams.get('role')

  if (!role || role === 'guest') {
    unauthorized()
  }

  if (role === 'member') {
    forbidden()
  }

  if (role !== 'admin') {
    unauthorized()
  }

  return NextResponse.json({
    version: '16.5.0',
    authorized: true,
    role: 'admin',
  })
}
