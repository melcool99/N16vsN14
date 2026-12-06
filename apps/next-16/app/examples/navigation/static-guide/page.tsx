import Link from 'next/link'
import { LinkIndicator } from '../link-indicator'

export const ensureStatic = 'navigation'

const staticGuarantees = [
  'No request-time headers(), cookies(), or server searchParams reads.',
  'No connection() or uncached dynamic fetches.',
  'Verified at build time by Next.js 16.5 when ensureStatic = "navigation" is exported.',
]

export default function StaticGuidePage() {
  return (
    <div className="stack" data-next-version="16.5.0" data-ensure-static="navigation">
      <section className="card">
        <div className="row">
          <span className="badge badge-ok">ensureStatic = &apos;navigation&apos;</span>
          <span className="badge">100% Static Prerender</span>
        </div>
        <h1>Static Navigation Guide</h1>
        <p className="muted">
          This route exports <code>export const ensureStatic = &apos;navigation&apos;</code>. Any
          accidental dynamic or request-time API call in this route or its layouts will fail the
          Next.js 16.5 build.
        </p>
        <ul>
          {staticGuarantees.map((rule) => (
            <li key={rule}>{rule}</li>
          ))}
        </ul>
        <div className="row">
          <Link href="/examples/navigation" className="btn btn-primary">
            Back to navigation demo
            <LinkIndicator />
          </Link>
        </div>
      </section>
    </div>
  )
}
