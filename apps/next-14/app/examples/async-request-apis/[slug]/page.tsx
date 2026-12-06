import { cookies, headers } from 'next/headers';
import Link from 'next/link';

type PageProps = {
  params: { slug: string };
  searchParams: { view?: string };
};

export default function AsyncRequestApisPage({
  params,
  searchParams,
}: PageProps) {
  const headerStore = headers();
  const cookieStore = cookies();

  const slug = params.slug;
  const view = searchParams.view ?? 'summary';
  const userAgent = headerStore.get('user-agent') ?? 'unknown';
  const demoCookie = cookieStore.get('demo-session')?.value ?? 'not-set';

  return (
    <div className="stack" data-next-version="14.2.35">
      <header className="page-header">
        <h1>Async request APIs (Next.js 14 synchronous baseline)</h1>
        <p className="muted">
          In Next.js 14.2.35, <code>params</code>, <code>searchParams</code>,{' '}
          <code>headers()</code>, and <code>cookies()</code> are read
          synchronously without <code>await</code>.
        </p>
      </header>

      <section className="card">
        <h2>Request snapshot</h2>
        <dl className="kv-list">
          <dt>params.slug</dt>
          <dd>
            <code>{slug}</code>
          </dd>
          <dt>searchParams.view</dt>
          <dd>
            <code>{view}</code>
          </dd>
          <dt>headers().get(&apos;user-agent&apos;)</dt>
          <dd>
            <code>{userAgent}</code>
          </dd>
          <dt>cookies().get(&apos;demo-session&apos;)</dt>
          <dd>
            <code>{demoCookie}</code>
          </dd>
        </dl>
      </section>

      <section className="card">
        <h2>Try other params and query strings</h2>
        <div className="row">
          <Link
            href="/examples/async-request-apis/demo-item?view=detailed"
            className="button-link button-secondary"
          >
            demo-item?view=detailed
          </Link>
          <Link
            href="/examples/async-request-apis/demo-item?view=compact"
            className="button-link button-secondary"
          >
            demo-item?view=compact
          </Link>
          <Link
            href="/examples/async-request-apis/another-slug?view=raw"
            className="button-link button-secondary"
          >
            another-slug?view=raw
          </Link>
        </div>
      </section>
    </div>
  );
}
