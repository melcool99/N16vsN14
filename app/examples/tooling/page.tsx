import { TopicLabShell } from '@/app/components/topic-lab-shell'

const rows = [
  { area: 'Config file', v14: 'next.config.mjs / .js', v16: 'Native next.config.ts' },
  { area: 'Default bundler', v14: 'Webpack', v16: 'Turbopack (dev + build + disk cache GC)' },
  { area: 'Bundle analyzer', v14: 'External plugin', v16: 'Built-in next build --analyze' },
  { area: 'Memoization', v14: 'Manual useMemo / useCallback', v16: 'Top-level reactCompiler: true' },
  { area: 'Typed routes', v14: 'experimental.typedRoutes', v16: 'Top-level typedRoutes: true' },
  { area: 'Lint command', v14: 'next lint', v16: 'Removed (use ESLint CLI flat config)' },
  { area: 'AI docs', v14: 'None', v16: 'AGENTS.md -> node_modules/next/dist/docs/' },
  { area: 'Image cache TTL', v14: '60s', v16: '14400s (4 hours)' },
  { area: 'Image qualities', v14: 'Any quality allowed', v16: 'Default [75] only (others return 400)' },
  { area: 'Image security', v14: 'Local IPs & unlimited redirects', v16: 'Local IPs blocked, max 3 redirects, localPatterns.search' },
]

export default function ToolingPage() {
  return (
    <TopicLabShell topicId="config-compiler-and-tooling">
      <table className="table">
        <thead>
          <tr>
            <th>Area</th>
            <th>14.2.35</th>
            <th>16.5.0</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr key={row.area}>
              <td>
                <strong>{row.area}</strong>
              </td>
              <td>{row.v14}</td>
              <td>{row.v16}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </TopicLabShell>
  )
}
