import Link from 'next/link'
import { forbidden, unauthorized } from 'next/navigation'
import { Suspense } from 'react'

interface AuthInterruptsPageProps {
  searchParams: Promise<{ role?: string }>
}

async function RoleProtectedPanel({ searchParams }: AuthInterruptsPageProps) {
  const { role } = await searchParams

  if (!role || role === 'guest') {
    unauthorized()
  }

  if (role === 'member') {
    forbidden()
  }

  if (role !== 'admin') {
    unauthorized()
  }

  return (
    <section className="card" data-auth-boundary="authorized" data-role={role}>
      <div className="row">
        <span className="badge badge-ok">200 OK · Admin Session</span>
      </div>
      <h2>Admin Console Access Granted</h2>
      <p className="muted">
        Request matched <code>role=admin</code>. Switch to <code>role=guest</code> to trigger{' '}
        <code>unauthorized()</code> or <code>role=member</code> to trigger <code>forbidden()</code>.
      </p>
      <div className="row">
        <Link href="/examples/auth-interrupts?role=guest" className="btn">
          Test unauthorized() (?role=guest)
        </Link>
        <Link href="/examples/auth-interrupts?role=member" className="btn">
          Test forbidden() (?role=member)
        </Link>
        <a href="/api/auth-check?role=guest" className="btn">
          API 401 (/api/auth-check?role=guest)
        </a>
        <a href="/api/auth-check?role=member" className="btn">
          API 403 (/api/auth-check?role=member)
        </a>
        <a href="/api/auth-check?role=admin" className="btn">
          API 200 (/api/auth-check?role=admin)
        </a>
      </div>
    </section>
  )
}

export default function AuthInterruptsPage({ searchParams }: AuthInterruptsPageProps) {
  return (
    <div className="stack" data-next-version="16.5.0">
      <section className="card">
        <div className="row">
          <span className="badge">Topic 06 · Server APIs</span>
          <span className="badge badge-warn">experimental.authInterrupts</span>
        </div>
        <h1>unauthorized() and forbidden() Auth Interrupts</h1>
        <p className="muted">
          With <code>experimental.authInterrupts: true</code>, Server Components and Route Handlers
          can call <code>unauthorized()</code> and <code>forbidden()</code> to render{' '}
          <code>unauthorized.tsx</code> and <code>forbidden.tsx</code> boundaries with{' '}
          <code>noindex</code> metadata (and HTTP 401/403 status codes before streaming begins or
          in Route Handlers).
        </p>
      </section>

      <Suspense fallback={<section className="card muted">Verifying role...</section>}>
        <RoleProtectedPanel searchParams={searchParams} />
      </Suspense>
    </div>
  )
}
