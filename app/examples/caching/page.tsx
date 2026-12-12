import { connection } from 'next/server'
import { Suspense } from 'react'
import { TopicLabShell } from '@/app/components/topic-lab-shell'
import { addItemImmediate, refreshDynamicOnly, revalidateCatalogStale } from './actions'
import { ApiTimeProbe } from './api-time-probe'
import { getCachedCatalog } from './data'

async function DynamicClock() {
  await connection()
  return (
    <div className="kv-card">
      <span className="kv-label">Uncached request clock</span>
      <span className="kv-val">{new Date().toISOString()}</span>
    </div>
  )
}

export default async function CachingPage() {
  const catalog = await getCachedCatalog()

  return (
    <TopicLabShell topicId="caching-and-use-cache">
      <div className="kv-grid">
        <div className="kv-card">
          <span className="kv-label">use cache snapshot (rev {catalog.revision})</span>
          <span className="kv-val">{catalog.generatedAt}</span>
        </div>
        <div className="kv-card">
          <span className="kv-label">Cached items count</span>
          <span className="kv-val">{catalog.items.length} items</span>
        </div>
        <Suspense fallback={<div className="kv-card muted">Loading clock...</div>}>
          <DynamicClock />
        </Suspense>
      </div>

      <div className="row">
        <form action={addItemImmediate} className="row">
          <input
            type="text"
            name="label"
            placeholder="New catalog entry"
            className="input"
            required
          />
          <button type="submit" className="btn btn-primary">
            Add + updateTag()
          </button>
        </form>
        <form action={revalidateCatalogStale}>
          <button type="submit" className="btn">
            revalidateTag(&apos;max&apos;)
          </button>
        </form>
        <form action={refreshDynamicOnly}>
          <button type="submit" className="btn">
            refresh() clock only
          </button>
        </form>
      </div>

      <div className="log-list">
        {catalog.items.map((item) => (
          <div key={item.id} className="log-item">
            <span>{item.label}</span>
            <span>{item.addedAt}</span>
          </div>
        ))}
      </div>

      <ApiTimeProbe />
    </TopicLabShell>
  )
}
