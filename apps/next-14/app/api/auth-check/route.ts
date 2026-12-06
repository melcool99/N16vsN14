import { NextRequest, NextResponse } from 'next/server';

export const dynamic = 'force-dynamic';

export async function GET(request: NextRequest) {
  const role = request.nextUrl.searchParams.get('role');

  if (role === 'admin') {
    return NextResponse.json(
      {
        version: '14.2.35',
        role: 'admin',
        status: 200,
        message: 'Admin access granted.',
      },
      { status: 200 },
    );
  }

  if (role === 'member') {
    return NextResponse.json(
      {
        version: '14.2.35',
        role: 'member',
        status: 403,
        error: 'Forbidden: admin role required.',
      },
      { status: 403 },
    );
  }

  return NextResponse.json(
    {
      version: '14.2.35',
      role: role ?? 'guest',
      status: 401,
      error: 'Unauthorized: sign in required.',
    },
    { status: 401 },
  );
}
