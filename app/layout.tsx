import type { Metadata } from 'next'
import type { ReactNode } from 'react'
import { topics } from '@/lib/topics'
import { SidebarNav } from './components/sidebar-nav'
import './globals.css'

export const metadata: Metadata = {
  title: 'Next.js 14.2.35 -> 16.5.0 Visual Lab',
  description:
    'Interactive Next.js 16.5.0 learning workbench comparing old 14.2.35 patterns with live playgrounds, diagrams, and code diffs.',
}

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body>
        <div className="app-shell">
          <SidebarNav items={topics} />
          <main className="app-main">{children}</main>
        </div>
      </body>
    </html>
  )
}
