// The Writing section: long case studies and short field notes. Bodies live in
// src/content/writing/<slug>/<locale>.mdx; titles and card copy in
// messages/*.json under `writing.posts.<slug>`. This file holds the wiring.

import type { CaseStudyId } from './case-studies.ts';

export type PostKind = 'case' | 'note';

export interface Post {
  slug: string;
  kind: PostKind;
  /** The home page case study this post tells in full (case studies only). */
  caseStudy?: CaseStudyId;
  /** Slug of the companion post: a note for a case study, or the reverse. */
  related?: string;
  /** Reading time in minutes, rounded. */
  minutes: number;
  /** ISO date, used for ordering and the article's datePublished. */
  published: string;
  /** Technology labels, matched against lib/skills for icons. */
  tags: string[];
}

export const posts: Post[] = [
  {
    slug: 'live-donations-migration',
    kind: 'case',
    caseStudy: 'donations',
    related: 'one-key-per-billing-period',
    minutes: 8,
    published: '2026-12-07',
    tags: ['PostgreSQL', 'Deno', 'Next.js', 'TypeScript'],
  },
  {
    slug: 'safety-hierarchy-precompute',
    kind: 'case',
    caseStudy: 'safety',
    minutes: 7,
    published: '2026-12-06',
    tags: ['AWS Lambda', 'AWS SQS', 'AWS S3', 'Terraform', 'Node.js'],
  },
  {
    slug: 'playertotals-live-stats',
    kind: 'case',
    caseStudy: 'playertotals',
    related: 'queues-and-worker-threads',
    minutes: 7,
    published: '2026-12-05',
    tags: ['Node.js', 'TypeScript', 'Redis', 'MongoDB'],
  },
  {
    slug: 'one-key-per-billing-period',
    kind: 'note',
    related: 'live-donations-migration',
    minutes: 4,
    published: '2026-12-07',
    tags: ['PostgreSQL', 'TypeScript'],
  },
  {
    slug: 'queues-and-worker-threads',
    kind: 'note',
    related: 'playertotals-live-stats',
    minutes: 4,
    published: '2026-12-05',
    tags: ['Node.js', 'Redis'],
  },
];

const newestFirst = (a: Post, b: Post) =>
  b.published.localeCompare(a.published);

export function postBySlug(slug: string): Post | undefined {
  return posts.find(p => p.slug === slug);
}

export function postsOfKind(kind: PostKind): Post[] {
  return posts.filter(p => p.kind === kind).sort(newestFirst);
}

export function relatedPost(post: Post): Post | undefined {
  return post.related ? postBySlug(post.related) : undefined;
}

export function caseStudyPost(id: CaseStudyId): Post | undefined {
  return posts.find(p => p.caseStudy === id);
}

/** The next post of the same kind, wrapping around; undefined if it is the only one. */
export function nextPost(post: Post): Post | undefined {
  const list = postsOfKind(post.kind);
  if (list.length < 2) return undefined;
  return list[(list.indexOf(post) + 1) % list.length];
}

export function writingPath(locale: string, slug?: string) {
  return `/${locale}/writing${slug ? `/${slug}` : ''}`;
}
