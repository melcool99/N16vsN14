import Link from 'next/link'

export default function UnauthorizedPage() {
  return (
    <section className="card" data-auth-boundary="unauthorized" data-next-version="16.5.0">
      <div className="row">
        <span className="badge badge-danger">401 Unauthorized</span>
      </div>
      <h1>Authentication Required</h1>
      <p className="muted">
        Rendered by <code>app/examples/auth-interrupts/unauthorized.tsx</code> after{' '}
        <code>unauthorized()</code> interrupted the route segment.
      </p>
      <div className="row">
        <Link href="/examples/auth-interrupts?role=admin" className="btn btn-primary">
          Sign in as admin (?role=admin)
        </Link>
        <Link href="/examples/auth-interrupts?role=member" className="btn">
          Try member (?role=member)
        </Link>
      </div>
    </section>
  )
}
