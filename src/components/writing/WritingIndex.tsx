'use client';

import { useEffect, useState } from 'react';
import { PostCard, type PostCardData } from './PostCard';

type Filter = 'all' | 'case' | 'note';

const isFilter = (value: string | null): value is Filter =>
  value === 'all' || value === 'case' || value === 'note';

export interface WritingIndexLabels {
  filterLabel: string;
  all: string;
  cases: string;
  notes: string;
}

// The filter is kept in ?type= so a filtered list can be shared.
export function WritingIndex({
  cases,
  notes,
  labels,
}: {
  cases: PostCardData[];
  notes: PostCardData[];
  labels: WritingIndexLabels;
}) {
  const [filter, setFilter] = useState<Filter>('all');
  const options: [Filter, string, number][] = [
    ['all', labels.all, cases.length + notes.length],
    ['case', labels.cases, cases.length],
    ['note', labels.notes, notes.length],
  ];

  useEffect(() => {
    const type = new URLSearchParams(window.location.search).get('type');
    // eslint-disable-next-line react-hooks/set-state-in-effect
    if (isFilter(type)) setFilter(type);
  }, []);

  const pick = (next: Filter) => {
    setFilter(next);
    const url = new URL(window.location.href);
    if (next === 'all') url.searchParams.delete('type');
    else url.searchParams.set('type', next);
    window.history.replaceState(null, '', url);
  };

  return (
    <>
      <div role="group" aria-label={labels.filterLabel} className="filter-row">
        {options.map(([id, label, count]) => (
          <button
            key={id}
            type="button"
            aria-pressed={filter === id}
            className="filter-btn"
            onClick={() => pick(id)}
          >
            {label} <span className="opacity-70">{count}</span>
          </button>
        ))}
      </div>

      {filter !== 'note' && (
        <section aria-labelledby="cases-h" className="mt-10">
          <h2 id="cases-h" className="font-display mb-4 text-2xl font-bold">
            {labels.cases}
          </h2>
          <ul className="post-grid">
            {cases.map(post => (
              <li key={post.slug}>
                <PostCard post={post} />
              </li>
            ))}
          </ul>
        </section>
      )}

      {filter !== 'case' && (
        <section aria-labelledby="notes-h" className="mt-12">
          <h2 id="notes-h" className="font-display mb-4 text-2xl font-bold">
            {labels.notes}
          </h2>
          <ul className="post-grid">
            {notes.map(post => (
              <li key={post.slug}>
                <PostCard post={post} />
              </li>
            ))}
          </ul>
        </section>
      )}
    </>
  );
}
