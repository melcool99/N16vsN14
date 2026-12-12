import { headers } from 'next/headers'
import { after, connection } from 'next/server'
import { Suspense } from 'react'
import { TopicLabShell } from '@/app/components/topic-lab-shell'
import { AfterProbe } from './after-probe'
import { recordAuditEvent } from './audit-log'

async function DynamicConnectionPanel() {
  await connection()
  const userAgent = (await headers()).get('user-agent') ?? 'unknown'
  const renderedAt = new Date().toISOString()

  after(() => {
    recordAuditEvent({
      source: 'page',
      path: '/examples/after-and-connection',
      userAgent,
    })
  })

  return (
    <div className="kv-grid">
      <div className="kv-card">
        <span className="kv-label">await connection() time</span>
        <span className="kv-val">{renderedAt}</span>
      </div>
      <div className="kv-card">
        <span className="kv-label">Page after() rule</span>
        <span className="kv-val">Read headers() before after()</span>
      </div>
    </div>
  )
}

export default function AfterAndConnectionPage() {
  return (
    <TopicLabShell topicId="after-and-connection">
      <Suspense fallback={<div className="kv-card muted">Waiting for connection()...</div>}>
        <DynamicConnectionPanel />
      </Suspense>
      <AfterProbe />
    </TopicLabShell>
  )
}
