import { headers } from 'next/headers'
import { after, connection } from 'next/server'
import { Suspense } from 'react'
import { getAuditEvents, recordAuditEvent } from './audit-log'

async function DynamicAfterSection() {
  await connection()
  const headerStore = await headers()
  const userAgent = headerStore.get('user-agent') ?? 'unknown'
  const renderedAt = new Date().toISOString()

  after(() => {
    recordAuditEvent({
      source: 'page',
      path: '/examples/after-and-connection',
      userAgent,
    })
  })

  const events = getAuditEvents()

  return (
    <section className="card" data-rendered-at={renderedAt}>
      <h2>Request Render &amp; Post-Response Audit Log</h2>
      <p className="muted">
        Rendered dynamically at <code>{renderedAt}</code> after calling{' '}
        <code>await connection()</code>. A post-response audit entry was scheduled via{' '}
        <code>after()</code> using the <code>user-agent</code> read before <code>after()</code>.
      </p>
      <p className="muted">
        Recorded post-response events before this response finished: <strong>{events.length}</strong>
      </p>
      {events.length > 0 ? (
        <ul>
          {events.map((event) => (
            <li key={event.id}>
              <code>#{event.id}</code> [{event.source}] <code>{event.path}</code> at{' '}
              <code>{event.recordedAt}</code>
            </li>
          ))}
        </ul>
      ) : (
        <p className="muted">Reload or call /api/after-demo to see recorded post-response events.</p>
      )}
    </section>
  )
}

export default function AfterAndConnectionPage() {
  return (
    <div className="stack" data-next-version="16.5.0">
      <section className="card">
        <div className="row">
          <span className="badge">Topic 05 · Server APIs</span>
          <span className="badge badge-ok">after() + connection()</span>
        </div>
        <h1>after() and connection()</h1>
        <p className="muted">
          <code>connection()</code> replaces <code>unstable_noStore()</code> for opting a subtree
          into dynamic request-time rendering inside <code>&lt;Suspense&gt;</code>.{' '}
          <code>after()</code> schedules non-blocking logging or analytics to run after the response
          finishes.
        </p>
        <div className="row">
          <a href="/api/after-demo" className="btn btn-primary">
            Trigger GET /api/after-demo
          </a>
          <a href="/api/after-demo?read=1" className="btn">
            Read audit ring buffer (/api/after-demo?read=1)
          </a>
        </div>
      </section>

      <Suspense fallback={<section className="card muted">Waiting for dynamic connection...</section>}>
        <DynamicAfterSection />
      </Suspense>
    </div>
  )
}
