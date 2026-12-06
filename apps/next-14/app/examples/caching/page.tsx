import { unstable_cache } from 'next/cache';
import { addCatalogEntry } from './actions';
import { getCatalogItems } from './catalog-store';

export const revalidate = 60;

const getCachedCatalog = unstable_cache(
  async () => ({
    items: getCatalogItems(),
    cachedAt: new Date().toISOString(),
  }),
  ['next14-catalog'],
  { tags: ['catalog'], revalidate: 60 },
);

export default async function CachingPage() {
  const snapshot = await getCachedCatalog();

  return (
    <div className="stack" data-next-version="14.2.35">
      <header className="page-header">
        <h1>Caching defaults and unstable_cache</h1>
        <p className="muted">
          This route exports <code>revalidate = 60</code>, wraps reads in{' '}
          <code>unstable_cache</code> tagged with <code>catalog</code>, and
          invalidates via single-argument <code>revalidateTag(&apos;catalog&apos;)</code>{' '}
          plus <code>revalidatePath(&apos;/examples/caching&apos;)</code>.
        </p>
      </header>

      <section className="card">
        <h2>GET Route Handler caching default</h2>
        <p>
          In Next.js 14, a <code>GET()</code> Route Handler with no{' '}
          <code>request</code> argument and no <code>dynamic</code> export is
          statically evaluated at build time and cached by default.
        </p>
        <p>
          <a href="/api/time" className="button-link button-secondary">
            Inspect /api/time
          </a>
        </p>
      </section>

      <section className="card">
        <h2>Cached catalog ({snapshot.items.length} items)</h2>
        <p className="muted">
          Snapshot generated at <code>{snapshot.cachedAt}</code>
        </p>
        <ul className="clean-list">
          {snapshot.items.map((item) => (
            <li key={item.id}>
              <strong>{item.name}</strong>{' '}
              <span className="muted">({item.addedAt})</span>
            </li>
          ))}
        </ul>

        <form action={addCatalogEntry} className="form-row">
          <input
            type="text"
            name="name"
            placeholder="Add catalog item..."
            required
          />
          <button type="submit">Add and revalidateTag</button>
        </form>
      </section>
    </div>
  );
}
