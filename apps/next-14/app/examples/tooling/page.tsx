import { MemoDemo } from './memo-demo';

type ToolingRow = {
  area: string;
  next14Behavior: string;
  details: string;
};

const TOOLING_ROWS: ToolingRow[] = [
  {
    area: 'Configuration file',
    next14Behavior: 'next.config.mjs / next.config.js',
    details:
      'Next.js 14 does not natively load next.config.ts; ESM configs use next.config.mjs.',
  },
  {
    area: 'Default bundler',
    next14Behavior: 'Webpack (dev and build)',
    details:
      'next dev and next build run on Webpack by default; Turbopack requires --turbo in dev only.',
  },
  {
    area: 'Memoization',
    next14Behavior: 'React 18 manual useMemo / useCallback / React.memo',
    details:
      'No built-in reactCompiler config option; developers manage memoization dependencies manually.',
  },
  {
    area: 'Linting command',
    next14Behavior: 'next lint built-in CLI',
    details:
      'Next.js 14 ships next lint and runs ESLint during next build unless ignoreDuringBuilds is set.',
  },
  {
    area: 'next/image defaults',
    next14Behavior: 'Permissive image optimization defaults',
    details:
      'Default minimumCacheTTL is 60 seconds, qualities are unrestricted, and local query strings do not require localPatterns.',
  },
];

export default function ToolingPage() {
  return (
    <div className="stack" data-next-version="14.2.35">
      <header className="page-header">
        <h1>Next.js 14.2.35 configuration, bundler, and tooling</h1>
        <p className="muted">
          Baseline developer experience and build defaults for Next.js 14.2.35
          and React 18.3.1.
        </p>
      </header>

      <section className="card">
        <h2>Tooling defaults table</h2>
        <table>
          <thead>
            <tr>
              <th>Area</th>
              <th>Next.js 14.2.35</th>
              <th>Details</th>
            </tr>
          </thead>
          <tbody>
            {TOOLING_ROWS.map((row) => (
              <tr key={row.area}>
                <td>
                  <strong>{row.area}</strong>
                </td>
                <td>
                  <code>{row.next14Behavior}</code>
                </td>
                <td>{row.details}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>

      <MemoDemo />
    </div>
  );
}
