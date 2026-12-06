'use client';

import { useMemo, useState } from 'react';

const ITEMS = [
  'next.config.mjs',
  'Webpack bundler',
  'React 18 useMemo',
  'next lint CLI',
  'next/image defaults',
];

export function MemoDemo() {
  const [filter, setFilter] = useState('');
  const [clicks, setClicks] = useState(0);

  const filteredItems = useMemo(() => {
    const normalized = filter.trim().toLowerCase();
    if (!normalized) {
      return ITEMS;
    }
    return ITEMS.filter((item) => item.toLowerCase().includes(normalized));
  }, [filter]);

  return (
    <section className="card">
      <h2>React 18 manual memoization with useMemo</h2>
      <p className="muted">
        Without React Compiler, derived arrays rely on explicit{' '}
        <code>useMemo</code> dependency arrays to avoid recomputing on unrelated
        state updates.
      </p>

      <div className="form-row">
        <input
          type="search"
          value={filter}
          onChange={(event) => setFilter(event.target.value)}
          placeholder="Filter tooling items..."
        />
        <button
          type="button"
          className="button-secondary"
          onClick={() => setClicks((count) => count + 1)}
        >
          Unrelated counter: {clicks}
        </button>
      </div>

      <ul className="clean-list">
        {filteredItems.map((item) => (
          <li key={item}>
            <code>{item}</code>
          </li>
        ))}
      </ul>
    </section>
  );
}
