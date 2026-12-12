import Link from 'next/link'

export default function ForbiddenPage() {
  return (
    <section className="card" data-auth-boundary="forbidden" data-next-version="16.5.0">
      <div className="row">
        <span className="badge badge-danger">403 Forbidden</span>
      </div>
      <h1>Insufficient Permissions</h1>
      <p className="muted">
        Rendered by <code>app/examples/auth-interrupts/forbidden.tsx</code> after{' '}
        <code>forbidden()</code> interrupted the route segment for <code>role=member</code>.
      </p>
      <div className="row">
        <Link href="/examples/auth-interrupts?role=admin" className="btn btn-primary">
          Switch to admin (?role=admin)
        </Link>
        <Link href="/examples/auth-interrupts?role=guest" className="btn">
          Try guest (?role=guest)
        </Link>
      </div>
    </section>
  )
}
