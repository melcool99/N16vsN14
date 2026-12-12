'use client'

import { useState } from 'react'

export function ApiAuthProbe() {
  const [result, setResult] = useState<{ role: string; status: number } | null>(null)

  async function probe(role: 'guest' | 'member' | 'admin') {
    const res = await fetch(`/api/auth-check?role=${role}`, { cache: 'no-store' })
    setResult({ role, status: res.status })
  }

  return (
    <div className="stack">
      <div className="row">
        <button type="button" className="btn btn-danger" onClick={() => probe('guest')}>
          API ?role=guest (401)
        </button>
        <button type="button" className="btn btn-danger" onClick={() => probe('member')}>
          API ?role=member (403)
        </button>
        <button type="button" className="btn btn-primary" onClick={() => probe('admin')}>
          API ?role=admin (200)
        </button>
        {result ? (
          <span
            className={`badge ${result.status === 200 ? 'badge-ok' : 'badge-danger'}`}
          >
            GET /api/auth-check?role={result.role} → HTTP {result.status}
          </span>
        ) : null}
      </div>
    </div>
  )
}
