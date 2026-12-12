'use client'

import { useState } from 'react'

interface TimeSample {
  generatedAt: string
  nonce: string
}

export function ApiTimeProbe() {
  const [samples, setSamples] = useState<[TimeSample, TimeSample] | null>(null)
  const [loading, setLoading] = useState(false)

  async function runProbe() {
    setLoading(true)
    try {
      const first = (await fetch('/api/time', { cache: 'no-store' }).then((r) =>
        r.json()
      )) as TimeSample
      await new Promise((resolve) => setTimeout(resolve, 40))
      const second = (await fetch('/api/time', { cache: 'no-store' }).then((r) =>
        r.json()
      )) as TimeSample
      setSamples([first, second])
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="stack">
      <div className="row">
        <button type="button" className="btn btn-primary" onClick={runProbe} disabled={loading}>
          {loading ? 'Fetching twice...' : 'Hit GET /api/time twice'}
        </button>
        <span className="muted">
          No <code>dynamic</code> config in <code>app/api/time/route.ts</code>.
        </span>
      </div>

      {samples ? (
        <div className="kv-grid">
          <div className="kv-card">
            <span className="kv-label">16.5 Call #1 (live)</span>
            <span className="kv-val">{samples[0].nonce}</span>
          </div>
          <div className="kv-card">
            <span className="kv-label">16.5 Call #2 (fresh!)</span>
            <span className="kv-val">{samples[1].nonce}</span>
          </div>
          <div className="kv-card">
            <span className="kv-label">14.2.35 behavior (same file)</span>
            <span className="kv-val">Both calls return identical build nonce</span>
          </div>
        </div>
      ) : null}
    </div>
  )
}
