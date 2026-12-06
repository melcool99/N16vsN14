import type { Metadata } from 'next'
import Link from 'next/link'
import type { ReactNode } from 'react'
import './globals.css'

export const metadata: Metadata = {
  title: 'Next.js 16.5.0 Modern Comparison Demo',
  description: 'Side-by-side demonstration of Next.js 16.5.0 and React 19.3.1 features.',
}

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body data-next-version="16.5.0">
        <header className="site-header">
          <div className="site-header-inner">
            <Link href="/" className="brand">
              <span>Next.js Comparison</span>
              <span className="badge">Next.js 16.5.0 Latest</span>
            </Link>
            <nav className="row" aria-label="Primary navigation">
              <Link href="/">All 8 Topics</Link>
              <Link href="/examples/caching">Caching</Link>
              <Link href="/examples/navigation">Navigation</Link>
              <Link href="/examples/tooling">Tooling</Link>
            </nav>
          </div>
        </header>
        <main className="container">{children}</main>
      </body>
    </html>
  )
}
