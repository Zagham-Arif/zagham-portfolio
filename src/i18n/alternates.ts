import { defaultLocale, localePath, locales } from './config.ts';

/** Path of every locale plus x-default for a path ('' for the home page). */
export function languageAlternates(path = '') {
  return {
    ...Object.fromEntries(locales.map(l => [l, localePath(l, path)])),
    'x-default': localePath(defaultLocale, path),
  };
}

/** canonical + hreflang alternates for a path ('' for the home page). */
export function alternates(locale: string, path = '') {
  return {
    canonical: localePath(locale, path),
    languages: languageAlternates(path),
  };
}
