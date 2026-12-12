import Link from 'next/link'
import { forbidden, unauthorized } from 'next/navigation'
import { Suspense } from 'react'
import { TopicLabShell } from '@/app/components/topic-lab-shell'
import { ApiAuthProbe } from './api-auth-probe'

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
    <div className="stack" data-auth-boundary="authorized" data-role={role}>
      <div className="row">
        <span className="badge badge-ok">200 OK · Admin Session Active</span>
        <Link href="/examples/auth-interrupts?role=guest" className="btn btn-danger">
          Trigger unauthorized() (401 UI)
        </Link>
        <Link href="/examples/auth-interrupts?role=member" className="btn btn-danger">
          Trigger forbidden() (403 UI)
        </Link>
      </div>
      <ApiAuthProbe />
    </div>
  )
}

export default function AuthInterruptsPage({ searchParams }: AuthInterruptsPageProps) {
  return (
    <TopicLabShell topicId="auth-interrupts">
      <Suspense fallback={<div className="kv-card muted">Checking session role...</div>}>
        <RoleProtectedPanel searchParams={searchParams} />
      </Suspense>
    </TopicLabShell>
  )
}
