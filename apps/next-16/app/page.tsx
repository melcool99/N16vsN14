import type { Route } from 'next'
import Link from 'next/link'
import { topics, versions } from '../lib/topics'
import { LinkIndicator } from './examples/navigation/link-indicator'

export default function HomePage() {
  return (
    <div className="stack" data-next-version={versions.latest.next}>
      <section className="card">
        <div className="row">
          <span className="badge">Next.js {versions.latest.next}</span>
          <span className="badge badge-ok">React {versions.latest.react}</span>
          <span className="badge">Node &gt;= {versions.latest.nodeMin}</span>
        </div>
        <h1>Next.js 16.5.0 Modern Reference App</h1>
        <p className="muted">
          Single-sourced from <code>topics.json</code>. Each card links to a runnable demonstration
          using Cache Components, Partial Prefetching, React Compiler, typed routes,{' '}
          <code>proxy.ts</code>, and React 19.3.1 APIs.
        </p>
      </section>

      <section className="grid" aria-label="Comparison topics">
        {topics.map((topic, index) => (
          <article key={topic.id} className="card" data-topic-id={topic.id}>
            <div className="row">
              <span className="badge">
                {String(index + 1).padStart(2, '0')} · {topic.category}
              </span>
              <span className="muted">Since {topic.introducedIn}</span>
            </div>
            <h2>
              <Link href={topic.route as Route}>
                {topic.title}
                <LinkIndicator />
              </Link>
            </h2>
            <p className="muted">{topic.next16Summary}</p>
            <div className="row">
              <Link href={topic.route as Route} className="btn btn-primary">
                Open demo
                <LinkIndicator />
              </Link>
              {topic.apiRoute ? (
                <a href={topic.apiRoute} className="btn">
                  API: {topic.apiRoute}
                </a>
              ) : null}
              {topic.redirectRoute ? (
                <a href={topic.redirectRoute} className="btn">
                  Test {topic.redirectRoute}
                </a>
              ) : null}
              {topic.staticSubroute ? (
                <Link href={topic.staticSubroute as Route} className="btn" prefetch="navigation">
                  Static subroute
                  <LinkIndicator />
                </Link>
              ) : null}
            </div>
          </article>
        ))}
      </section>
    </div>
  )
}
