import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'

function attachProxyHeaders(response: NextResponse, pathname: string): NextResponse {
  response.headers.set('x-handled-by', 'next16-proxy')
  response.headers.set('x-runtime-model', 'nodejs-only')
  response.headers.set('x-matched-path', pathname)
  return response
}

export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl

  if (pathname === '/legacy-redirect') {
    const target = new URL('/examples/proxy-vs-middleware?from=legacy', request.url)
    return attachProxyHeaders(NextResponse.redirect(target), pathname)
  }

  return attachProxyHeaders(NextResponse.next(), pathname)
}

export const config = {
  matcher: ['/examples/:path*', '/legacy-redirect', '/api/:path*'],
}
