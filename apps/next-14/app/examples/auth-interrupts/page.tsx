import Link from 'next/link';

type PageProps = {
  searchParams: { role?: string };
};

export default function AuthInterruptsPage({ searchParams }: PageProps) {
  const role = searchParams.role ?? 'guest';

  return (
    <div className="stack" data-next-version="14.2.35">
      <header className="page-header">
        <h1>Auth status handling without render interrupts</h1>
        <p className="muted">
          Next.js 14 has no <code>unauthorized()</code> or{' '}
          <code>forbidden()</code> render interrupt functions. Server
          Components either redirect or render an inline notice while still
          returning HTTP <code>200</code>.
        </p>
      </header>

      <section className="card">
        <h2>Switch simulated role</h2>
        <div className="row">
          <Link
            href="/examples/auth-interrupts?role=guest"
            className="button-link button-secondary"
          >
            Guest (inline 401 notice)
          </Link>
          <Link
            href="/examples/auth-interrupts?role=member"
            className="button-link button-secondary"
          >
            Member (inline 403 notice)
          </Link>
          <Link
            href="/examples/auth-interrupts?role=admin"
            className="button-link button-secondary"
          >
            Admin (allowed)
          </Link>
        </div>
      </section>

      <section className="card">
        <h2>Rendered result for role: {role}</h2>
        {role === 'admin' ? (
          <div className="notice notice-ok">
            <strong>200 OK - Admin console unlocked.</strong> Role{' '}
            <code>admin</code> passed the page check.
          </div>
        ) : role === 'member' ? (
          <div className="notice notice-warn">
            <strong>403 Forbidden (inline notice, HTTP 200).</strong> Role{' '}
            <code>member</code> lacks admin privileges, and Next.js 14 cannot
            call <code>forbidden()</code> to switch the document status to 403.
          </div>
        ) : (
          <div className="notice notice-error">
            <strong>401 Unauthorized (inline notice, HTTP 200).</strong> Sign in
            is required. Next.js 14 has no <code>unauthorized()</code> interrupt
            to emit a 401 page status automatically.
          </div>
        )}
      </section>

      <section className="card">
        <h2>Manual HTTP status codes in /api/auth-check</h2>
        <p className="muted">
          Route Handlers can still return real 401, 403, and 200 status codes by
          constructing <code>NextResponse.json(..., &#123; status &#125;)</code>{' '}
          manually.
        </p>
        <div className="row">
          <a
            href="/api/auth-check?role=guest"
            className="button-link button-secondary"
          >
            /api/auth-check?role=guest (401)
          </a>
          <a
            href="/api/auth-check?role=member"
            className="button-link button-secondary"
          >
            /api/auth-check?role=member (403)
          </a>
          <a
            href="/api/auth-check?role=admin"
            className="button-link button-secondary"
          >
            /api/auth-check?role=admin (200)
          </a>
        </div>
      </section>
    </div>
  );
}
