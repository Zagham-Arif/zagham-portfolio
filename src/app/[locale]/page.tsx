import { Nav } from 'components/shell/Nav';
import { profileJsonLd } from 'lib/json-ld';
import { pageMetadata } from 'lib/page-metadata';
import type { Metadata } from 'next';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import { Capabilities } from 'components/home/Capabilities';
import { ContactBlock } from 'components/home/ContactBlock';
import { HowIWork } from 'components/home/HowIWork';
import { Marquee } from 'components/home/Marquee';
import { SiteFooter } from 'components/home/SiteFooter';
import { Timeline } from 'components/timeline/Timeline';
import { WritingTeaser } from 'components/home/WritingTeaser';
import { Hero } from 'components/hero/Hero';
import { WorkSection } from 'components/work/WorkSection';
import { StackMap } from 'components/stack/StackMap';

// Re-render daily so "years of experience" and the © year stay current.
export const revalidate = 86400;

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: 'seo' });

  return pageMetadata(locale, '', t('title'), t('description'));
}

export default async function Home({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations('seo');

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(profileJsonLd(locale, t('personDescription'))),
        }}
      />
      <Nav />
      <main id="main">
        <Hero />
        <Marquee />
        <Capabilities />
        <WorkSection locale={locale} />
        <StackMap />
        <Timeline />
        <WritingTeaser />
        <HowIWork />
        <ContactBlock />
      </main>
      <SiteFooter />
    </>
  );
}
