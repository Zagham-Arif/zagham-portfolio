import { posts, writingPath, type Post } from 'lib/writing';
import { getTranslations } from 'next-intl/server';
import type { PostCardData } from './PostCard';

// Card copy for each post, in the request locale.
export async function postCards(
  locale: string,
  list: Post[] = posts
): Promise<PostCardData[]> {
  const t = await getTranslations({ locale, namespace: 'writing' });
  return list.map(post => ({
    slug: post.slug,
    kind: post.kind,
    href: writingPath(locale, post.slug),
    meta: `${t(post.kind === 'case' ? 'caseLabel' : 'noteLabel')} · ${t('minutes', { minutes: post.minutes })}`,
    category: t(`posts.${post.slug}.category`),
    title: t(`posts.${post.slug}.title`),
    summary: t(`posts.${post.slug}.summary`),
    result: t(`posts.${post.slug}.result`),
  }));
}
