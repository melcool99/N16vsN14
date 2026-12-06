import Link from 'next/link';

export const dynamic = 'force-static';

export default function StaticGuidePage() {
  const generatedAt = new Date().toISOString();

  return (
    <div className="stack" data-next-version="14.2.35">
      <header className="page-header">
        <h1>Static guide (force-static)</h1>
        <p className="muted">
          This route sets <code>export const dynamic = &apos;force-static&apos;</code>{' '}
          so Next.js 14 prerenders the entire segment at build time.
        </p>
      </header>

      <section className="card">
        <h2>Build-time snapshot</h2>
        <dl className="kv-list">
          <dt>Route segment config</dt>
          <dd>
            <code>dynamic = &apos;force-static&apos;</code>
          </dd>
          <dt>Generated at</dt>
          <dd>
            <code>{generatedAt}</code>
          </dd>
        </dl>
      </section>

      <p>
        <Link href="/examples/navigation" className="button-link button-secondary">
          Back to navigation demo
        </Link>
      </p>
    </div>
  );
}
