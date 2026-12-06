import { headers } from 'next/headers'
import { Suspense } from 'react'

interface ProxyPageProps {
  searchParams: Promise<{ from?: string }>
}

async function ProxyRequestInspector({ searchParams }: ProxyPageProps) {
  const { from } = await searchParams
  const headerStore = await headers()

  return (
    <section className="card" data-proxy-from={from ?? 'direct'}>
      <h2>Request &amp; Redirect Details</h2>
      <table className="kv-table">
        <tbody>
          <tr>
            <th>searchParams.from</th>
            <td>
              <code>{from ?? 'direct'}</code>
            </td>
          </tr>
          <tr>
            <th>Incoming host</th>
            <td>
              <code>{headerStore.get('host') ?? 'unknown'}</code>
            </td>
          </tr>
          <tr>
            <th>Incoming user-agent</th>
            <td>
              <code>{headerStore.get('user-agent') ?? 'unknown'}</code>
            </td>
          </tr>
          <tr>
            <th>Response headers added by proxy.ts</th>
            <td>
              <code>x-handled-by: next16-proxy</code>,{' '}
              <code>x-runtime-model: nodejs-only</code>,{' '}
              <code>x-matched-path: /examples/proxy-vs-middleware</code>
            </td>
          </tr>
        </tbody>
      </table>
    </section>
  )
}

export default function ProxyVsMiddlewarePage({ searchParams }: ProxyPageProps) {
  return (
    <div className="stack" data-next-version="16.5.0">
      <section className="card">
        <div className="row">
          <span className="badge">Topic 03 · Routing &amp; Network</span>
          <span className="badge badge-ok">proxy.ts (Node.js only)</span>
        </div>
        <h1>proxy.ts Replacing middleware.ts</h1>
        <p className="muted">
          Next.js 16 replaces <code>middleware.ts</code> with <code>proxy.ts</code> exporting{' '}
          <code>proxy(request)</code>. Proxy runs strictly on the Node.js runtime (the Edge runtime
          is not supported) and sets response headers or redirects before route rendering.
        </p>
        <div className="row">
          <a href="/legacy-redirect" className="btn btn-primary">
            Trigger /legacy-redirect through proxy.ts
          </a>
        </div>
      </section>

      <Suspense fallback={<section className="card muted">Reading request headers...</section>}>
        <ProxyRequestInspector searchParams={searchParams} />
      </Suspense>
    </div>
  )
}
