'use client'

import type { Route } from 'next'
import Link, { useLinkStatus } from 'next/link'
import { useState } from 'react'
import { categoryLabels, type Topic, type TopicCategory } from '@/lib/topics'

function CardSpinner() {
  const { pending } = useLinkStatus()
  return pending ? <span className="nav-spinner" aria-label="Loading" /> : null
}

const categories: ('all' | TopicCategory)[] = [
  'all',
  'breaking-change',
  'caching',
  'routing-and-network',
  'server-apis',
  'dx-and-tooling',
]

export function TopicGrid({ items }: { items: Topic[] }) {
  const [filter, setFilter] = useState<'all' | TopicCategory>('all')

  const visible = filter === 'all' ? items : items.filter((t) => t.category === filter)

  return (
    <section className="stack">
      <div className="filter-bar" role="tablist" aria-label="Filter topics">
        {categories.map((cat) => (
          <button
            key={cat}
            type="button"
            role="tab"
            aria-selected={filter === cat}
            className={`filter-chip ${filter === cat ? 'filter-chip-active' : ''}`}
            onClick={() => setFilter(cat)}
          >
            {cat === 'all' ? `All (${items.length})` : categoryLabels[cat]}
          </button>
        ))}
      </div>

      <div className="topic-grid">
        {visible.map((topic) => (
          <Link
            key={topic.id}
            href={topic.route as Route}
            className="topic-tile"
          >
            <div className="tile-top">
              <span className={`cat-pill cat-${topic.category}`}>
                {categoryLabels[topic.category]}
              </span>
              <span className="shift-pill">{topic.shift}</span>
              <CardSpinner />
            </div>

            <h2 className="tile-title">{topic.title}</h2>

            <div className="tile-compare">
              <div className="tile-line tile-line-v14">
                <span className="mini-ver mini-ver-v14">14</span>
                <span>{topic.next14Summary}</span>
              </div>
              <div className="tile-line tile-line-v16">
                <span className="mini-ver mini-ver-v16">16.5</span>
                <span>{topic.next16Summary}</span>
              </div>
            </div>

            <div className="tile-foot">
              <code className="tile-route">{topic.route.split('?')[0]}</code>
              <span className="tile-cta">Open lab →</span>
            </div>
          </Link>
        ))}
      </div>
    </section>
  )
}
