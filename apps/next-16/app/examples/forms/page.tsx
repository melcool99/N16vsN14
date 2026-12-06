import Form from 'next/form'
import { Suspense } from 'react'
import { topics } from '../../../lib/topics'
import { ClientFormSection } from './client-form'

interface FormsPageProps {
  searchParams: Promise<{ q?: string }>
}

async function SearchResults({ searchParams }: FormsPageProps) {
  const { q } = await searchParams
  const query = q?.trim() ?? ''
  const normalized = query.toLowerCase()
  const matches =
    normalized.length === 0
      ? topics
      : topics.filter(
          (topic) =>
            topic.title.toLowerCase().includes(normalized) ||
            topic.next16Summary.toLowerCase().includes(normalized) ||
            topic.category.toLowerCase().includes(normalized),
        )

  return (
    <section className="card" data-search-query={query}>
      <h2>Search Results {query ? `for "${query}"` : '(all topics)'}</h2>
      <p className="muted">{matches.length} matching topic(s)</p>
      <ul>
        {matches.map((topic) => (
          <li key={topic.id}>
            <strong>{topic.title}</strong> — <span className="muted">{topic.category}</span>
          </li>
        ))}
      </ul>
    </section>
  )
}

export default function FormsPage({ searchParams }: FormsPageProps) {
  return (
    <div className="stack" data-next-version="16.5.0">
      <section className="card">
        <div className="row">
          <span className="badge">Topic 04 · Server APIs</span>
          <span className="badge badge-ok">next/form + useActionState</span>
        </div>
        <h1>next/form &amp; React 19 useActionState</h1>
        <p className="muted">
          <code>&lt;Form action=&quot;/examples/forms&quot;&gt;</code> from <code>next/form</code>{' '}
          prefetches the target route and turns GET submissions into client-side navigations.
          Mutations use React 19&apos;s <code>useActionState</code> from <code>react</code> with a
          built-in <code>isPending</code> boolean.
        </p>
        <Form action="/examples/forms" className="row">
          <input
            type="search"
            name="q"
            placeholder="Filter topics (e.g. cache, proxy)"
            className="input"
          />
          <button type="submit" className="btn btn-primary">
            Search via next/form
          </button>
        </Form>
      </section>

      <Suspense fallback={<section className="card muted">Loading search results...</section>}>
        <SearchResults searchParams={searchParams} />
      </Suspense>

      <ClientFormSection />
    </div>
  )
}
