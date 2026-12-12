'use client'

import type { Route } from 'next'
import Link, { useLinkStatus } from 'next/link'
import { usePathname } from 'next/navigation'
import type { Topic } from '@/lib/topics'

function NavPendingDot() {
  const { pending } = useLinkStatus()
  return pending ? <span className="nav-spinner" aria-label="Loading" /> : null
}

export function SidebarNav({ items }: { items: Topic[] }) {
  const pathname = usePathname()

  return (
    <aside className="sidebar">
      <div className="sidebar-brand">
        <Link href="/" className="brand-link">
          <span className="brand-mark">14 → 16.5</span>
          <span className="brand-sub">Next.js Visual Lab</span>
        </Link>
        <div className="brand-pills">
          <span className="ver-pill ver-pill-v14">14.2.35</span>
          <span className="ver-pill ver-pill-v16">16.5.0</span>
        </div>
      </div>

      <nav className="sidebar-nav" aria-label="Interactive labs">
        <Link
          href="/"
          className={`nav-item ${pathname === '/' ? 'nav-item-active' : ''}`}
        >
          <span className="nav-title">Visual overview</span>
          <span className="nav-shift">8 labs</span>
          <NavPendingDot />
        </Link>

        <div className="nav-divider">Interactive labs</div>

        {items.map((topic) => {
          const basePath = topic.route.split('?')[0]
          const segmentRoot = basePath.split('/').slice(0, 3).join('/')
          const active = pathname === basePath || pathname.startsWith(`${segmentRoot}/`)
          return (
            <Link
              key={topic.id}
              href={topic.route as Route}
              className={`nav-item ${active ? 'nav-item-active' : ''}`}
            >
              <span className="nav-title">{topic.shortTitle}</span>
              <span className="nav-shift">{topic.shift}</span>
              <NavPendingDot />
            </Link>
          )
        })}
      </nav>
    </aside>
  )
}
