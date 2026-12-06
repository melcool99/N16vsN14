import { NextRequest, NextResponse } from 'next/server';

export function middleware(request: NextRequest) {
  if (request.nextUrl.pathname === '/legacy-redirect') {
    return NextResponse.redirect(
      new URL('/examples/proxy-vs-middleware?from=legacy', request.url),
    );
  }

  const requestHeaders = new Headers(request.headers);
  requestHeaders.set('x-handled-by', 'next14-middleware');
  requestHeaders.set('x-runtime-model', 'edge-only');
  requestHeaders.set('x-matched-path', request.nextUrl.pathname);

  const response = NextResponse.next({
    request: {
      headers: requestHeaders,
    },
  });

  response.headers.set('x-handled-by', 'next14-middleware');
  response.headers.set('x-runtime-model', 'edge-only');
  response.headers.set('x-matched-path', request.nextUrl.pathname);

  return response;
}

export const config = {
  matcher: ['/examples/:path*', '/legacy-redirect', '/api/:path*'],
};
