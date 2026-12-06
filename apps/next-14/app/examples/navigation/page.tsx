import Link from 'next/link';

export default function NavigationPage() {
  return (
    <div className="stack" data-next-version="14.2.35">
      <header className="page-header">
        <h1>Navigation prefetching and force-static</h1>
        <p className="muted">
          Next.js 14 supports boolean <code>prefetch</code> on{' '}
          <code>next/link</code> and route-wide{' '}
          <code>export const dynamic = &apos;force-static&apos;</code>. It has
          no <code>prefetch=&quot;navigation&quot;</code>, no{' '}
          <code>ensureStatic</code>, and no <code>useLinkStatus()</code> hook.
        </p>
      </header>

      <section className="card">
        <h2>Standard Link prefetch=&#123;true&#125;</h2>
        <p>
          The link below prefetches the full route payload with the Next.js 14
          boolean prop and has no per-link pending indicator hook.
        </p>
        <p>
          <Link
            href="/examples/navigation/static-guide"
            prefetch={true}
            className="button-link"
          >
            Open static guide
          </Link>
        </p>
      </section>
    </div>
  );
}
