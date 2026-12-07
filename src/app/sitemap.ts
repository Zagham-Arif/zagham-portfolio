import { Links } from 'constants/links';
import { locales } from 'i18n/config';
import { posts } from 'lib/writing';
import type { MetadataRoute } from 'next';

export default function sitemap(): MetadataRoute.Sitemap {
  const built = new Date();
  const paths: { path: string; lastModified: Date }[] = [
    ...['', '/projects', '/contact', '/writing'].map(path => ({
      path,
      lastModified: built,
    })),
    ...posts.map(post => ({
      path: `/writing/${post.slug}`,
      lastModified: new Date(post.published),
    })),
  ];

  return locales.flatMap(locale =>
    paths.map(({ path, lastModified }) => ({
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
