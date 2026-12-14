import { Links } from 'constants/links';
import { languageAlternates } from 'i18n/alternates';
import { localePath, locales } from 'i18n/config';
import { isoDate, posts } from 'lib/writing';
import type { MetadataRoute } from 'next';

const absolute = (paths: Record<string, string>) =>
  Object.fromEntries(
    Object.entries(paths).map(([lang, path]) => [
      lang,
      `${Links.siteUrl}${path}`,
    ])
  );

export default function sitemap(): MetadataRoute.Sitemap {
  const postDate = (post: (typeof posts)[number]) =>
    new Date(isoDate(post.updated ?? post.published));
  const latestPost = posts.length
    ? new Date(Math.max(...posts.map(p => +postDate(p))))
    : undefined;
  const paths: { path: string; lastModified?: Date }[] = [
    { path: '' },
    { path: '/projects' },
    { path: '/contact' },
    { path: '/writing', lastModified: latestPost },
    ...posts.map(post => ({
      path: `/writing/${post.slug}`,
      lastModified: postDate(post),
    })),
  ];

  return locales.flatMap(locale =>
    paths.map(({ path, lastModified }) => ({
      url: `${Links.siteUrl}${localePath(locale, path)}`,
      lastModified,
      alternates: { languages: absolute(languageAlternates(path)) },
    }))
  );
}
