import { Links } from 'constants/links';
import { alternates } from 'i18n/alternates';
import { localePath } from 'i18n/config';
import type { Metadata } from 'next';
import { personalInfo } from './data';
import { ogSize } from './og';

const ogLocales = { en: 'en_US', es: 'es_ES' } as const;

// Crawlers like LinkedIn's don't always resolve relative share image URLs.
export const absoluteUrl = (path: string) => `${Links.siteUrl}${path}`;

export function pageMetadata(
  locale: string,
  path: string,
  title: string,
  description: string
): Metadata {
  const images = [
    {
      url: absoluteUrl(localePath(locale, '/opengraph-image')),
      ...ogSize,
      alt: title,
      type: 'image/png',
    },
  ];
  return {
    title,
    description,
    alternates: alternates(locale, path),
    openGraph: {
      type: 'website',
      url: absoluteUrl(localePath(locale, path)),
      title,
      description,
      siteName: `${personalInfo.name} Portfolio`,
      locale: ogLocales[locale as keyof typeof ogLocales] ?? 'en_US',
      images,
    },
    twitter: { card: 'summary_large_image', title, description, images },
  };
}
