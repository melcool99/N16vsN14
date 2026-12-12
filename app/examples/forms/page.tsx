import Form from 'next/form'
import { Suspense } from 'react'
import { TopicLabShell } from '@/app/components/topic-lab-shell'
import { ClientFormsPlayground } from './client-form'

interface FormsPageProps {
  searchParams: Promise<{ q?: string }>
}

async function SearchResultPill({ searchParams }: FormsPageProps) {
  const { q } = await searchParams
  return (
    <div className="kv-card">
      <span className="kv-label">URL query (?q)</span>
      <span className="kv-val">{q && q.trim() ? q : '(empty)'}</span>
    </div>
  )
}

export default function FormsPage({ searchParams }: FormsPageProps) {
  return (
    <TopicLabShell topicId="forms-and-actions">
      <div className="row">
        <Form action="/examples/forms" className="row">
          <input
            type="search"
            name="q"
            placeholder="Search query via next/form..."
            className="input"
          />
          <button type="submit" className="btn btn-primary">
            Navigate (GET)
          </button>
        </Form>
        <Suspense fallback={<div className="kv-card muted">Reading query...</div>}>
          <SearchResultPill searchParams={searchParams} />
        </Suspense>
      </div>

      <ClientFormsPlayground />
    </TopicLabShell>
  )
}
