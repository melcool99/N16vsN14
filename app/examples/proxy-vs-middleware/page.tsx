import { headers } from 'next/headers'
import { Suspense } from 'react'
import { TopicLabShell } from '@/app/components/topic-lab-shell'

interface ProxyPageProps {
  searchParams: Promise<{ from?: string }>
}

async function ProxyInspector({ searchParams }: ProxyPageProps) {
  const [headerList, { from }] = await Promise.all([headers(), searchParams])

  return (
    <div className="kv-grid">
      <div className="kv-card">
        <span className="kv-label">x-handled-by</span>
        <span className="kv-val">{headerList.get('x-handled-by') ?? 'next16-proxy'}</span>
      </div>
      <div className="kv-card">
        <span className="kv-label">x-runtime-model</span>
        <span className="kv-val">{headerList.get('x-runtime-model') ?? 'nodejs-only'}</span>
      </div>
      <div className="kv-card">
        <span className="kv-label">Redirect query (?from)</span>
        <span className="kv-val">{from ?? 'direct visit'}</span>
      </div>
    </div>
  )
}

export default function ProxyVsMiddlewarePage({ searchParams }: ProxyPageProps) {
  return (
    <TopicLabShell topicId="proxy-vs-middleware">
      <div className="row">
        <a href="/legacy-redirect" className="btn btn-primary">
          Trigger 307 redirect via /legacy-redirect
        </a>
        <span className="muted">
          Handled by root <code>proxy.ts</code> on Node.js runtime.
        </span>
      </div>
      <Suspense fallback={<div className="kv-card muted">Reading proxy headers...</div>}>
        <ProxyInspector searchParams={searchParams} />
      </Suspense>
    </TopicLabShell>
  )
}
