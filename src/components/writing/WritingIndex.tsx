'use client';

import { useState } from 'react';
import { PostCard, type PostCardData } from './PostCard';

type Filter = 'all' | 'case' | 'note';

export interface WritingIndexLabels {
  filterLabel: string;
  all: string;
  cases: string;
  notes: string;
}

// The Writing list with All / Case studies / Field notes filters.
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

  return (
    <>
      <div role="group" aria-label={labels.filterLabel} className="filter-row">
        {options.map(([id, label, count]) => (
          <button
            key={id}
            type="button"
            aria-pressed={filter === id}
            className="filter-btn"
            onClick={() => setFilter(id)}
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
