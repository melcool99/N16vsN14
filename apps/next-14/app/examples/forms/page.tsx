import { ClientNoteForm } from './client-form';

const SEARCH_ITEMS = [
  'Synchronous params and headers',
  'GET Route Handler build-time caching',
  'Edge middleware.ts',
  'React 18 useFormState and useFormStatus',
  'unstable_noStore dynamic opt-in',
  'Webpack default bundler',
];

type PageProps = {
  searchParams: { q?: string };
};

export default function FormsPage({ searchParams }: PageProps) {
  const query = (searchParams.q ?? '').trim();
  const matches = query
    ? SEARCH_ITEMS.filter((item) =>
        item.toLowerCase().includes(query.toLowerCase()),
      )
    : SEARCH_ITEMS;

  return (
    <div className="stack" data-next-version="14.2.35">
      <header className="page-header">
        <h1>HTML GET form and React 18 form hooks</h1>
        <p className="muted">
          Next.js 14 has no <code>next/form</code> component. A GET search form
          triggers a full document reload, and Server Action forms pair{' '}
          <code>useFormState</code> with <code>useFormStatus</code> from{' '}
          <code>react-dom</code>.
        </p>
      </header>

      <section className="card">
        <h2>Plain HTML GET search form</h2>
        <p className="muted">
          Submitting this form navigates to <code>/examples/forms?q=...</code>{' '}
          via a full browser document request.
        </p>

        <form action="/examples/forms" method="get" className="form-row">
          <input
            type="search"
            name="q"
            defaultValue={query}
            placeholder="Filter Next.js 14 features..."
          />
          <button type="submit">Search (full reload)</button>
        </form>

        <p className="muted">
          Query: <code>{query || '(empty)'}</code> ({matches.length} match
          {matches.length === 1 ? '' : 'es'})
        </p>
        <ul className="clean-list">
          {matches.map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ul>
      </section>

      <ClientNoteForm />
    </div>
  );
}
