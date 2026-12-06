import Link from 'next/link'
import { LinkIndicator } from './link-indicator'

export default function NavigationPage() {
  return (
    <div className="stack" data-next-version="16.5.0">
      <section className="card">
        <div className="row">
          <span className="badge">Topic 07 · Routing &amp; Network</span>
          <span className="badge badge-ok">partialPrefetching + ensureStatic</span>
        </div>
        <h1>ensureStatic, Partial Prefetching, and useLinkStatus</h1>
        <p className="muted">
          With <code>partialPrefetching: true</code> in <code>next.config.ts</code>, Next.js
          prefetches reusable static App Shells by default. Individual links can opt into{' '}
          <code>prefetch=&quot;navigation&quot;</code>, target routes can enforce complete static
          prerendering with <code>export const ensureStatic = &apos;navigation&apos;</code>, and
          client descendants can read pending transition state via <code>useLinkStatus()</code>.
        </p>
        <div className="row">
          <Link
            href="/examples/navigation/static-guide"
            prefetch="navigation"
            className="btn btn-primary"
          >
            Open static guide (prefetch=&quot;navigation&quot;)
            <LinkIndicator />
          </Link>
          <Link href="/" className="btn">
            Back to index
            <LinkIndicator />
          </Link>
        </div>
      </section>

      <section className="card">
        <h2>How the Pieces Fit Together</h2>
        <table className="kv-table">
          <tbody>
            <tr>
              <th>partialPrefetching: true</th>
              <td>Prefetches the static App Shell per route by default instead of full payloads.</td>
            </tr>
            <tr>
              <th>prefetch=&quot;navigation&quot;</th>
              <td>
                Prefetches the navigation stage of the target route so static-guarded pages resolve
                instantly.
              </td>
            </tr>
            <tr>
              <th>ensureStatic = &apos;navigation&apos;</th>
              <td>
                Fails <code>next dev</code> and <code>next build</code> if any request-time API or
                uncached data slips into the route.
              </td>
            </tr>
            <tr>
              <th>useLinkStatus()</th>
              <td>
                Imported from <code>next/link</code> in a Client Component child of{' '}
                <code>&lt;Link&gt;</code> to expose <code>pending</code> state.
              </td>
            </tr>
          </tbody>
        </table>
      </section>
    </div>
  )
}
