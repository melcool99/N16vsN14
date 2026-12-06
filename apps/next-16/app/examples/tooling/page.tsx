import { versions } from '../../../lib/topics'

interface ToolingRow {
  area: string
  next14: string
  next16: string
  activeInDemo: string
}

const toolingRows: ToolingRow[] = [
  {
    area: 'Config file',
    next14: 'next.config.mjs or next.config.js',
    next16: 'Native TypeScript next.config.ts with NextConfig typing',
    activeInDemo: 'apps/next-16/next.config.ts',
  },
  {
    area: 'Bundler & Bundle Analyzer',
    next14: 'Webpack default for dev and build; external analyzer plugin',
    next16: 'Turbopack default for next dev and next build; built-in next build --analyze',
    activeInDemo: 'pnpm --filter next-16-demo analyze',
  },
  {
    area: 'React Compiler',
    next14: 'Manual useMemo / useCallback / React.memo',
    next16: 'Stable top-level reactCompiler: true with babel-plugin-react-compiler',
    activeInDemo: 'reactCompiler: true',
  },
  {
    area: 'Typed Routes',
    next14: 'experimental.typedRoutes',
    next16: 'Stable top-level typedRoutes: true generating .next/types route unions',
    activeInDemo: 'typedRoutes: true',
  },
  {
    area: 'AI Agent Docs',
    next14: 'No bundled framework docs inside node_modules/next',
    next16: 'Version-matched docs in node_modules/next/dist/docs/ referenced from AGENTS.md',
    activeInDemo: 'apps/next-16/AGENTS.md',
  },
  {
    area: 'next/image Defaults',
    next14: 'Permissive defaults: 60s minimumCacheTTL, unlimited local IP/redirects, query strings allowed',
    next16:
      'Stricter defaults: minimumCacheTTL 4 hours (14400s), local IP blocked unless dangerouslyAllowLocalIP, maximumRedirects 3, explicit qualities and localPatterns for query strings',
    activeInDemo: 'Built-in Next.js 16 defaults',
  },
  {
    area: 'Linting CLI',
    next14: 'next lint command bundled in Next.js CLI',
    next16: 'next lint removed; invoke ESLint or Biome directly in package scripts',
    activeInDemo: 'No next lint script in package.json',
  },
]

export default function ToolingPage() {
  return (
    <div className="stack" data-next-version={versions.latest.next}>
      <section className="card">
        <div className="row">
          <span className="badge">Topic 08 · DX &amp; Tooling</span>
          <span className="badge badge-ok">Next.js {versions.latest.next}</span>
        </div>
        <h1>next.config.ts, Turbopack, React Compiler, and Tooling</h1>
        <p className="muted">
          Concrete configuration and developer-experience changes active in this{' '}
          <code>apps/next-16</code> workspace compared to Next.js {versions.baseline.next}.
        </p>
      </section>

      <section className="card">
        <h2>Feature Matrix</h2>
        <table className="kv-table">
          <thead>
            <tr>
              <th>Area</th>
              <th>Next.js {versions.baseline.next}</th>
              <th>Next.js {versions.latest.next}</th>
              <th>Active Here</th>
            </tr>
          </thead>
          <tbody>
            {toolingRows.map((row) => (
              <tr key={row.area}>
                <th>{row.area}</th>
                <td className="muted">{row.next14}</td>
                <td>{row.next16}</td>
                <td>
                  <code>{row.activeInDemo}</code>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>

      <section className="card">
        <h2>Active next.config.ts</h2>
        <pre>
          <code>{`import type { NextConfig } from 'next'

const nextConfig: NextConfig = {
  cacheComponents: true,
  partialPrefetching: true,
  reactCompiler: true,
  typedRoutes: true,
  experimental: {
    authInterrupts: true,
  },
}

export default nextConfig`}</code>
        </pre>
      </section>
    </div>
  )
}
