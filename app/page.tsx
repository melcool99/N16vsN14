import { topics, versions } from '@/lib/topics'
import { TopicGrid } from './components/topic-grid'

const quickShifts = [
  { label: 'Request APIs', from: 'Sync', to: 'await Promise' },
  { label: 'Default Cache', from: 'Implicit ON', to: 'Opt-in use cache' },
  { label: 'Network Edge', from: 'middleware.ts (Edge)', to: 'proxy.ts (Node.js)' },
  { label: 'Bundler', from: 'Webpack', to: 'Turbopack + --analyze' },
  { label: 'React', from: '18.3 + useMemo', to: '19.3 + Compiler' },
]

export default function HomePage() {
  return (
    <div className="lab-stack" data-next-version={versions.latest.next}>
      <section className="hero-board">
        <div className="hero-top">
          <div className="hero-badges">
            <span className="ver-pill ver-pill-v14">From {versions.baseline.next}</span>
            <span className="hero-arrow">→</span>
            <span className="ver-pill ver-pill-v16">Live {versions.latest.next}</span>
            <span className="ver-chip">React {versions.latest.react}</span>
          </div>
          <h1 className="hero-title">Next.js 14 to 16.5 visual workbench</h1>
          <p className="hero-sub">
            Click any lab to see the request flow diagram, run the live 16.5.0 feature, and scan the 14.2.35 diff.
          </p>
        </div>

        <div className="shift-strip">
          {quickShifts.map((item) => (
            <div key={item.label} className="shift-card">
              <span className="shift-card-label">{item.label}</span>
              <div className="shift-card-pair">
                <span className="shift-from">{item.from}</span>
                <span className="shift-to">{item.to}</span>
              </div>
            </div>
          ))}
        </div>
      </section>

      <TopicGrid items={topics} />
    </div>
  )
}
