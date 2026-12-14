import createMiddleware from 'next-intl/middleware';
import { defaultLocale, locales } from './i18n/config';

export default createMiddleware({
  locales: [...locales],
  defaultLocale,
  localePrefix: 'as-needed',
  // Never redirect by browser language: every visitor and crawler can reach both versions.
  localeDetection: false,
  localeCookie: false,
  alternateLinks: false,
});

export const config = {
  matcher: ['/', '/((?!api|_next|_vercel|.*\\..*).*)'],
};
