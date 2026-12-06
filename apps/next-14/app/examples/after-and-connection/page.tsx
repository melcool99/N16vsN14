import { unstable_noStore as noStore } from 'next/cache';
import { getAuditEventsCount } from './audit-log';

export default function AfterAndConnectionPage() {
  noStore();

  const renderedAt = new Date().toISOString();
  const eventsCount = getAuditEventsCount();

  return (
    <div className="stack" data-next-version="14.2.35">
      <header className="page-header">
        <h1>unstable_noStore() and blocking post-work</h1>
        <p className="muted">
          Next.js 14 opts a Server Component into dynamic rendering with{' '}
          <code>unstable_noStore()</code> from <code>next/cache</code>. It has
          no built-in <code>after()</code> API to schedule work after sending a
          response.
        </p>
      </header>

      <section className="card">
        <h2>Dynamic render snapshot</h2>
        <dl className="kv-list">
          <dt>Dynamic opt-in API</dt>
          <dd>
            <code>unstable_noStore()</code>
          </dd>
          <dt>Rendered at</dt>
          <dd>
            <code>{renderedAt}</code>
          </dd>
          <dt>Recorded inline audit events</dt>
          <dd>
            <code>{eventsCount}</code>
          </dd>
        </dl>
      </section>

      <section className="card">
        <h2>Blocking audit write in /api/after-demo</h2>
        <p>
          Without <code>after()</code>, the Route Handler must <code>await</code>{' '}
          its 40ms simulated audit log write before returning the JSON response,
          adding that latency directly to the client response time.
        </p>
        <p>
          <a href="/api/after-demo" className="button-link">
            Call /api/after-demo
          </a>
        </p>
      </section>
    </div>
  );
}
