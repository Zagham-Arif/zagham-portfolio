import { Links } from 'constants/links';
import { isValidLocale, locales } from 'i18n/config';
import { notFound } from 'next/navigation';
import { personalInfo } from 'lib/data';
import 'lib/dev-suppressions';
import type { Metadata, Viewport } from 'next';
import { NextIntlClientProvider } from 'next-intl';
import {
  getMessages,
  getTranslations,
  setRequestLocale,
} from 'next-intl/server';
import { ThemeProvider } from 'next-themes';
import { Bricolage_Grotesque, Inter, JetBrains_Mono } from 'next/font/google';
import Script from 'next/script';
import { CommandMenu } from 'components/shell/CommandMenu';
import { RouteProgress } from 'components/shell/RouteProgress';
import { IconSprite } from 'components/shell/TechIcon';
import { viewModeScript } from 'lib/view-mode';
import '../globals.css';

const display = Bricolage_Grotesque({
  subsets: ['latin'],
  weight: ['700', '800'],
  variable: '--font-bricolage',
});
const body = Inter({ subsets: ['latin'], variable: '--font-inter' });
const code = JetBrains_Mono({
  subsets: ['latin'],
  weight: ['400', '500'],
  variable: '--font-jetbrains',
});

const umamiScript = process.env.NEXT_PUBLIC_UMAMI_SCRIPT_URL;
const umamiWebsite = process.env.NEXT_PUBLIC_UMAMI_WEBSITE_ID;
const umami =
  process.env.VERCEL_ENV === 'production' && umamiScript && umamiWebsite
    ? { src: umamiScript, website: umamiWebsite }
    : undefined;

// Only the configured locales exist; any other first segment is a 404.
export const dynamicParams = false;

export function generateStaticParams() {
  return locales.map(locale => ({ locale }));
}

export const viewport: Viewport = {
  themeColor: [
    { media: '(prefers-color-scheme: light)', color: '#f5f7fb' },
    { media: '(prefers-color-scheme: dark)', color: '#080c16' },
  ],
};

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: 'seo' });
  const title = t('title');
  const description = t('description');

  return {
    metadataBase: new URL(Links.siteUrl),
    title,
    description,
    keywords: t('keywords'),
    authors: [{ name: personalInfo.name }],
    creator: personalInfo.name,
    verification: {
      google: process.env.GOOGLE_SITE_VERIFICATION,
      ...(process.env.BING_SITE_VERIFICATION && {
        other: { 'msvalidate.01': process.env.BING_SITE_VERIFICATION },
      }),
    },
    robots: { googleBot: { 'max-image-preview': 'large' } },
    icons: {
      icon: [
        { url: '/favicon.svg', type: 'image/svg+xml' },
        { url: '/favicon-96.png', sizes: '96x96', type: 'image/png' },
        { url: '/favicon-192.png', sizes: '192x192', type: 'image/png' },
        { url: '/favicon-512.png', sizes: '512x512', type: 'image/png' },
      ],
      apple: [
        { url: '/apple-touch-icon.png', sizes: '180x180', type: 'image/png' },
      ],
    },
  };
}

export default async function LocaleLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (!isValidLocale(locale)) notFound();
  setRequestLocale(locale);
  const all = await getMessages({ locale });
  const tNav = await getTranslations({ locale, namespace: 'home.nav' });
  const skipLabel = tNav('skip');
  // Client islands only read these namespaces; the rest stays on the server.
  const home = all.home as Record<string, unknown>;
  const messages = {
    home: {
      nav: home.nav,
      console: home.console,
      cmdk: home.cmdk,
      contact: { form: (home.contact as Record<string, unknown>).form },
    },
    caseStudies: all.caseStudies,
  };

  return (
    <html lang={locale} data-scroll-behavior="smooth" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: viewModeScript }} />
      </head>
      <body
        className={`site ${display.variable} ${body.variable} ${code.variable} antialiased`}
        suppressHydrationWarning
      >
        <ThemeProvider
          attribute="class"
          defaultTheme="system"
          enableSystem
          disableTransitionOnChange
        >
          <NextIntlClientProvider messages={messages}>
            <IconSprite />
            <a href="#main" className="skip-link">
              {skipLabel}
            </a>
            {children}
            <CommandMenu />
            <RouteProgress />
          </NextIntlClientProvider>
        </ThemeProvider>
        {umami && (
          <Script
            src={umami.src}
            data-website-id={umami.website}
            strategy="afterInteractive"
          />
        )}
      </body>
    </html>
  );
}
