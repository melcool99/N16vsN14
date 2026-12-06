import { connection } from 'next/server'
import { Suspense } from 'react'
import { addItemImmediate, refreshDynamicOnly, revalidateCatalogStale } from './actions'
import { getCachedCatalog } from './data'

async function CachedCatalogCard() {
  const catalog = await getCachedCatalog()

  return (
    <section className="card" data-cache-layer="use-cache">
      <div className="row">
        <span className="badge badge-ok">&apos;use cache&apos; · tag: catalog</span>
        <span className="muted">Revision #{catalog.revision}</span>
      </div>
      <h2>Cached Catalog</h2>
      <p className="muted">
        Cached snapshot generated at <code>{catalog.generatedAt}</code> using{' '}
        <code>cacheLife(&apos;minutes&apos;)</code> and <code>cacheTag(&apos;catalog&apos;)</code>.
      </p>
      <ul>
        {catalog.items.map((item) => (
          <li key={item.id}>
            <strong>#{item.id}</strong> {item.label}{' '}
            <span className="muted">({item.addedAt})</span>
          </li>
        ))}
      </ul>
    </section>
  )
}

async function DynamicRequestClock() {
  await connection()
  const now = new Date().toISOString()
  const nonce = Math.random().toString(36).slice(2, 10)

  return (
    <section className="card" data-cache-layer="dynamic-connection">
      <div className="row">
        <span className="badge badge-warn">Uncached · await connection()</span>
      </div>
      <h2>Dynamic Request Timestamp</h2>
      <table className="kv-table">
        <tbody>
          <tr>
            <th>renderedAt</th>
            <td>
              <code>{now}</code>
            </td>
          </tr>
          <tr>
            <th>requestNonce</th>
            <td>
              <code>{nonce}</code>
            </td>
          </tr>
        </tbody>
      </table>
    </section>
  )
}

export default function CachingPage() {
  return (
    <div className="stack" data-next-version="16.5.0">
      <section className="card">
        <div className="row">
          <span className="badge">Topic 02 · Caching</span>
          <span className="badge badge-ok">cacheComponents: true</span>
        </div>
        <h1>Opt-In Caching, &apos;use cache&apos;, updateTag, and refresh</h1>
        <p className="muted">
          Next.js 16.5 makes GET Route Handlers and data fetching uncached by default. Opt into
          caching explicitly with <code>&apos;use cache&apos;</code>, <code>cacheLife</code>, and{' '}
          <code>cacheTag</code>, while keeping request-time content behind{' '}
          <code>&lt;Suspense&gt;</code>.
        </p>
        <div className="row">
          <a href="/api/time" className="btn">
            Inspect uncached GET /api/time
          </a>
        </div>
      </section>

      <CachedCatalogCard />

      <Suspense
        fallback={<section className="card muted">Streaming dynamic request timestamp...</section>}
      >
        <DynamicRequestClock />
      </Suspense>

      <section className="card">
        <h2>Server Action Cache Controls</h2>
        <div className="stack">
          <form action={addItemImmediate} className="row">
            <input
              type="text"
              name="label"
              placeholder="New catalog item label"
              className="input"
            />
            <button type="submit" className="btn btn-primary">
              Add + updateTag(&apos;catalog&apos;)
            </button>
          </form>

          <div className="row">
            <form action={revalidateCatalogStale}>
              <button type="submit" className="btn">
                Mutate + revalidateTag(&apos;catalog&apos;, &apos;max&apos;)
              </button>
            </form>
            <form action={refreshDynamicOnly}>
              <button type="submit" className="btn">
                refresh() dynamic timestamp only
              </button>
            </form>
          </div>
        </div>
      </section>
    </div>
  )
}
