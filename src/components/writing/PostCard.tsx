import Link from 'next/link';

export interface PostCardData {
  slug: string;
  kind: 'case' | 'note';
  href: string;
  meta: string;
  category: string;
  title: string;
  summary: string;
  result: string;
}

// The title link's ::after covers the card, so the whole card is clickable.
export function PostCard({
  post,
  showSummary = true,
}: {
  post: PostCardData;
  showSummary?: boolean;
}) {
  return (
    <article className="post-card card lift">
      <p className="mono text-faint m-0">{post.meta}</p>
      <h3 className="post-card__title">
        <Link href={post.href} className="post-card__link">
          {post.title}
        </Link>
      </h3>
      {showSummary && <p className="post-card__summary">{post.summary}</p>}
      <p className="post-card__foot">
        <span className="explorer__result">{post.result}</span>
        <span className="mono text-brand">{post.category}</span>
      </p>
    </article>
  );
}
