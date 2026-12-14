// Bodies live in src/content/writing/<slug>/<locale>.mdx; card copy in
// messages/*.json under `writing.posts.<slug>`.

import { localePath } from '../i18n/config.ts';
import type { CaseStudyId } from './case-studies.ts';

export type PostKind = 'case' | 'note';

export interface Post {
  slug: string;
  kind: PostKind;
  /** The home page case study this post tells in full. */
  caseStudy?: CaseStudyId;
  related?: string;
  minutes: number;
  published: string;
  /** Set only when the content really changed after publishing. */
  updated?: string;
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
    slug: 'price-auditing-2m-records',
    kind: 'case',
    related: 'backpressure-worker-threads',
    minutes: 6,
    published: '2026-12-04',
    tags: ['Node.js', 'TypeScript', 'Redis', 'AWS ECS', 'Terraform'],
  },
  {
    slug: 'civasource-ai-matching',
    kind: 'case',
    minutes: 5,
    published: '2026-12-03',
    tags: ['Python', 'FastAPI', 'Redis'],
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
    slug: 'backpressure-worker-threads',
    kind: 'note',
    related: 'price-auditing-2m-records',
    minutes: 4,
    published: '2026-12-04',
    tags: ['Node.js', 'Redis'],
  },
  {
    slug: 'stripe-webhooks-once',
    kind: 'note',
    related: 'one-key-per-billing-period',
    minutes: 4,
    published: '2026-12-03',
    tags: ['Stripe', 'TypeScript', 'GraphQL'],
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

export function nextPost(post: Post): Post | undefined {
  const list = postsOfKind(post.kind);
  if (list.length < 2) return undefined;
  return list[(list.indexOf(post) + 1) % list.length];
}

/** Publish dates are in UTC+5. */
export const isoDate = (date: string) => `${date}T00:00:00+05:00`;

export function writingPath(locale: string, slug?: string) {
  return localePath(locale, `/writing${slug ? `/${slug}` : ''}`);
}
