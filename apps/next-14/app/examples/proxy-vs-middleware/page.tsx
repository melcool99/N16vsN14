import { headers } from 'next/headers';

type PageProps = {
  searchParams: { from?: string };
};

export default function ProxyVsMiddlewarePage({ searchParams }: PageProps) {
  const headerStore = headers();
  const handledBy = headerStore.get('x-handled-by') ?? 'missing';
  const runtimeModel = headerStore.get('x-runtime-model') ?? 'missing';
  const matchedPath = headerStore.get('x-matched-path') ?? 'missing';
  const from = searchParams.from ?? 'direct';

  return (
    <div className="stack" data-next-version="14.2.35">
      <header className="page-header">
        <h1>middleware.ts on the Edge runtime</h1>
        <p className="muted">
          Next.js 14 uses <code>middleware.ts</code> exporting{' '}
          <code>middleware(request)</code>. It executes on the Edge runtime and
          injects <code>x-handled-by: next14-middleware</code> on matched
          routes.
        </p>
      </header>

      <section className="card">
        <h2>Headers observed on this request</h2>
        <dl className="kv-list">
          <dt>x-handled-by</dt>
          <dd>
            <code>{handledBy}</code>
          </dd>
          <dt>x-runtime-model</dt>
          <dd>
            <code>{runtimeModel}</code>
          </dd>
          <dt>x-matched-path</dt>
          <dd>
            <code>{matchedPath}</code>
          </dd>
          <dt>searchParams.from</dt>
          <dd>
            <code>{from}</code>
          </dd>
        </dl>
      </section>

      <section className="card">
        <h2>Redirect handled in middleware.ts</h2>
        <p>
          Visiting <code>/legacy-redirect</code> triggers{' '}
          <code>NextResponse.redirect</code> in <code>middleware.ts</code> and
          lands back here with <code>?from=legacy</code>.
        </p>
        <p>
          <a href="/legacy-redirect" className="button-link">
            Visit /legacy-redirect
          </a>
        </p>
      </section>
    </div>
  );
}
