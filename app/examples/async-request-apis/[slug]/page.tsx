import type { Route } from 'next'
import { cookies, headers } from 'next/headers'
import Link from 'next/link'
import { Suspense } from 'react'
import { TopicLabShell } from '@/app/components/topic-lab-shell'

interface AsyncRequestPageProps {
  params: Promise<{ slug: string }>
  searchParams: Promise<{ view?: string }>
}

const presets = [
  { label: 'demo-item / detailed', href: '/examples/async-request-apis/demo-item?view=detailed' },
  { label: 'pricing / compact', href: '/examples/async-request-apis/pricing?view=compact' },
  { label: 'release-16-5 / raw', href: '/examples/async-request-apis/release-16-5?view=raw' },
]

async function ResolvedRequestValues({ params, searchParams }: AsyncRequestPageProps) {
  const [{ slug }, { view }, headerList, cookieStore] = await Promise.all([
    params,
    searchParams,
    headers(),
    cookies(),
  ])

  const userAgent = headerList.get('user-agent') ?? 'none'
  const demoCookie = cookieStore.get('next16-demo')?.value ?? 'unset'

  return (
    <div className="kv-grid">
      <div className="kv-card">
        <span className="kv-label">await params.slug</span>
        <span className="kv-val">{slug}</span>
      </div>
      <div className="kv-card">
        <span className="kv-label">await searchParams.view</span>
        <span className="kv-val">{view ?? 'none'}</span>
      </div>
      <div className="kv-card">
        <span className="kv-label">await cookies().get()</span>
        <span className="kv-val">{demoCookie}</span>
      </div>
      <div className="kv-card">
        <span className="kv-label">await headers() user-agent</span>
        <span className="kv-val">{userAgent.slice(0, 48)}</span>
      </div>
    </div>
  )
}

export default function AsyncRequestApisPage({ params, searchParams }: AsyncRequestPageProps) {
  return (
    <TopicLabShell topicId="async-request-apis">
      <div className="row">
        {presets.map((preset) => (
          <Link key={preset.href} href={preset.href as Route} className="btn">
            {preset.label}
          </Link>
        ))}
      </div>
      <Suspense fallback={<div className="kv-card muted">Awaiting request promises...</div>}>
        <ResolvedRequestValues params={params} searchParams={searchParams} />
      </Suspense>
    </TopicLabShell>
  )
}
