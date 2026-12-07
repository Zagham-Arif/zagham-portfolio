import Link from 'next/link';

export interface PostCardData {
  slug: string;
  kind: 'case' | 'note';
  href: string;
  /** "Case study · 8 min read" */
  meta: string;
  category: string;
  title: string;
  summary: string;
  result: string;
}

// One writing card. Plain props, so the index's client filter can render it too.
export function PostCard({
  post,
  showSummary = true,
}: {
  post: PostCardData;
  showSummary?: boolean;
}) {
  return (
    <Link href={post.href} className="post-card card lift">
      <span className="mono text-faint">{post.meta}</span>
      <span className="post-card__title">{post.title}</span>
      {showSummary && (
        <span className="post-card__summary">{post.summary}</span>
      )}
      <span className="post-card__foot">
        <span className="explorer__result">{post.result}</span>
        <span className="mono text-brand">{post.category}</span>
      </span>
    </Link>
  );
}
