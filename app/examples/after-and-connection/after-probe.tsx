'use client'

import { useState } from 'react'

interface AfterEvent {
  id: number
  source: string
  userAgent: string
  recordedAt: string
}

export function AfterProbe() {
  const [latencyMs, setLatencyMs] = useState<number | null>(null)
  const [events, setEvents] = useState<AfterEvent[]>([])
  const [running, setRunning] = useState(false)

  async function triggerAfter() {
    setRunning(true)
    try {
      const start = performance.now()
      await fetch('/api/after-demo', { cache: 'no-store' })
      setLatencyMs(Math.round(performance.now() - start))
      await new Promise((resolve) => setTimeout(resolve, 120))
      const logRes = (await fetch('/api/after-demo?read=1', { cache: 'no-store' }).then((r) =>
        r.json()
      )) as { events: AfterEvent[] }
      setEvents(logRes.events ?? [])
    } finally {
      setRunning(false)
    }
  }

  return (
    <div className="stack">
      <div className="row">
        <button type="button" className="btn btn-primary" onClick={triggerAfter} disabled={running}>
          {running ? 'Running...' : 'Trigger GET /api/after-demo'}
        </button>
        {latencyMs !== null ? (
          <span className="badge badge-ok">Response returned in {latencyMs}ms before after() finished</span>
        ) : null}
      </div>

      {events.length > 0 ? (
        <div className="log-list">
          {events.slice(-4).reverse().map((ev) => (
            <div key={ev.id} className="log-item">
              <span>
                #{ev.id} · {ev.source}
              </span>
              <span>{ev.recordedAt}</span>
            </div>
          ))}
        </div>
      ) : null}
    </div>
  )
}
