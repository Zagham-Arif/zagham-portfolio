import { Links } from 'constants/links';
import { locales } from 'i18n/config';
import { posts } from 'lib/writing';
import type { MetadataRoute } from 'next';

export default function sitemap(): MetadataRoute.Sitemap {
  const lastModified = new Date();
  const paths = [
    '',
    '/projects',
    '/contact',
    '/writing',
    ...posts.map(post => `/writing/${post.slug}`),
  ];

  return locales.flatMap(locale =>
    paths.map(path => ({
      url: `${Links.siteUrl}/${locale}${path}`,
      lastModified,
      changeFrequency: 'monthly' as const,
      priority: locale === 'en' ? 1 : 0.8,
      alternates: {
        languages: Object.fromEntries(
          locales.map(l => [l, `${Links.siteUrl}/${l}${path}`])
        ),
      },
    }))
  );
}
