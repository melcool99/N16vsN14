import Link from 'next/link'
import { LinkIndicator } from '../link-indicator'

export const ensureStatic = 'navigation'

export default function StaticGuidePage() {
  return (
    <div className="lab-stack" data-next-version="16.5.0" data-ensure-static="navigation">
      <section className="visual-panel live-panel">
        <div className="panel-head">
          <span className="panel-eyebrow panel-eyebrow-live">Build-verified static route</span>
          <span className="ver-pill ver-pill-v16">ensureStatic = &apos;navigation&apos;</span>
        </div>
        <h1 className="lab-title">Static navigation target</h1>
        <div className="kv-grid">
          <div className="kv-card">
            <span className="kv-label">Guard active</span>
            <span className="kv-val">export const ensureStatic = &apos;navigation&apos;</span>
          </div>
          <div className="kv-card">
            <span className="kv-label">Try breaking it</span>
            <span className="kv-val">Add await headers() and run pnpm build</span>
          </div>
        </div>
        <div className="row">
          <Link href="/examples/navigation" className="btn btn-primary">
            ← Back to Navigation lab
            <LinkIndicator />
          </Link>
        </div>
      </section>
    </div>
  )
}
