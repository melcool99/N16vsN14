import Link from 'next/link'
import { TopicLabShell } from '@/app/components/topic-lab-shell'
import { LinkIndicator } from './link-indicator'

const stages = [
  { level: "'shell'", scope: 'Default <Link> static layout shell only' },
  { level: "'prefetch'", scope: 'Shell + <Link prefetch={true}> URL content' },
  { level: "'navigation'", scope: 'Entire route output guaranteed static at build' },
]

export default function NavigationPage() {
  return (
    <TopicLabShell topicId="static-shell-and-navigation">
      <div className="row">
        <Link
          href="/examples/navigation/static-guide"
          prefetch="navigation"
          className="btn btn-primary"
        >
          Open static-guide (prefetch=&quot;navigation&quot;)
          <LinkIndicator />
        </Link>
        <Link
          href="/examples/async-request-apis/demo-item?view=detailed"
          prefetch={false}
          className="btn"
        >
          Dynamic route (prefetch=false + useLinkStatus)
          <LinkIndicator />
        </Link>
      </div>

      <div className="kv-grid">
        {stages.map((stage) => (
          <div key={stage.level} className="kv-card">
            <span className="kv-label">ensureStatic = {stage.level}</span>
            <span className="muted">{stage.scope}</span>
          </div>
        ))}
      </div>
    </TopicLabShell>
  )
}
