import Link from 'next/link';
import topicsData from '../../../topics.json';

export default function HomePage() {
  const { baseline } = topicsData.versions;

  return (
    <div className="stack" data-next-version={baseline.next}>
      <header className="page-header">
        <h1>{baseline.label}</h1>
        <p className="muted">
          Next.js {baseline.next} with React {baseline.react} on port{' '}
          {baseline.port}. Select any topic below to inspect the pre-15/16
          baseline implementation.
        </p>
      </header>

      <section className="grid" aria-label="Comparison topics">
        {topicsData.topics.map((topic) => (
          <article key={topic.id} className="card topic-card">
            <div>
              <div className="topic-meta">
                <span className="badge">{topic.category}</span>
                <span className="badge badge-muted">
                  Next.js {topic.introducedIn}
                </span>
              </div>
              <h2>
                <Link href={topic.route}>{topic.title}</Link>
              </h2>
              <p className="muted">{topic.next14Summary}</p>
            </div>

            <div className="row">
              <Link href={topic.route} className="button-link">
                Open demo
              </Link>
              {'apiRoute' in topic && topic.apiRoute ? (
                <a
                  href={topic.apiRoute}
                  className="button-link button-secondary"
                >
                  API route
                </a>
              ) : null}
              {'redirectRoute' in topic && topic.redirectRoute ? (
                <a
                  href={topic.redirectRoute}
                  className="button-link button-secondary"
                >
                  Test redirect
                </a>
              ) : null}
              {'staticSubroute' in topic && topic.staticSubroute ? (
                <Link
                  href={topic.staticSubroute}
                  className="button-link button-secondary"
                >
                  Static subroute
                </Link>
              ) : null}
            </div>
          </article>
        ))}
      </section>
    </div>
  );
}
