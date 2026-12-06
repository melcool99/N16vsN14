import { cookies, headers } from 'next/headers'
import Link from 'next/link'
import { Suspense } from 'react'

interface AsyncRequestPageProps {
  params: Promise<{ slug: string }>
  searchParams: Promise<{ view?: string }>
}

async function AsyncRequestDetails({ params, searchParams }: AsyncRequestPageProps) {
  const { slug } = await params
  const { view } = await searchParams
  const cookieStore = await cookies()
  const headerStore = await headers()

  const allCookies = cookieStore.getAll()
  const resolvedView = view ?? 'default'

  return (
    <section className="card" data-next-version="16.5.0" data-resolved-slug={slug}>
      <h2>Resolved Request Data</h2>
      <table className="kv-table">
        <tbody>
          <tr>
            <th>awaited params.slug</th>
            <td>
              <code>{slug}</code>
            </td>
          </tr>
          <tr>
            <th>awaited searchParams.view</th>
            <td>
              <code>{resolvedView}</code>
            </td>
          </tr>
          <tr>
            <th>awaited cookies()</th>
            <td>
              {allCookies.length === 0
                ? '0 cookies present'
                : allCookies.map((cookie) => cookie.name).join(', ')}
            </td>
          </tr>
          <tr>
            <th>awaited headers().get(&apos;host&apos;)</th>
            <td>
              <code>{headerStore.get('host') ?? 'unknown'}</code>
            </td>
          </tr>
          <tr>
            <th>awaited headers().get(&apos;user-agent&apos;)</th>
            <td>
              <code>{headerStore.get('user-agent') ?? 'unknown'}</code>
            </td>
          </tr>
        </tbody>
      </table>
    </section>
  )
}

export default function AsyncRequestApisPage({ params, searchParams }: AsyncRequestPageProps) {
  return (
    <div className="stack" data-next-version="16.5.0">
      <section className="card">
        <div className="row">
          <span className="badge">Topic 01 · Breaking Change</span>
          <span className="badge badge-ok">Async Request APIs</span>
        </div>
        <h1>Async Request APIs in Next.js 16.5.0</h1>
        <p className="muted">
          <code>params</code>, <code>searchParams</code>, <code>cookies()</code>, and{' '}
          <code>headers()</code> all return Promises and must be awaited. Under{' '}
          <code>cacheComponents: true</code>, request-time reads live inside a{' '}
          <code>&lt;Suspense&gt;</code> boundary so the outer static shell prerenders immediately.
        </p>
        <div className="row">
          <Link href="/examples/async-request-apis/demo-item?view=detailed" className="btn">
            demo-item?view=detailed
          </Link>
          <Link href="/examples/async-request-apis/demo-item?view=compact" className="btn">
            demo-item?view=compact
          </Link>
          <Link href="/examples/async-request-apis/cache-components?view=summary" className="btn">
            cache-components?view=summary
          </Link>
        </div>
      </section>

      <Suspense fallback={<section className="card muted">Resolving async request APIs...</section>}>
        <AsyncRequestDetails params={params} searchParams={searchParams} />
      </Suspense>
    </div>
  )
}
