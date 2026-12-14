import { SectionHead } from 'components/home/SectionHead';
import { SiteFooter } from 'components/home/SiteFooter';
import { Nav } from 'components/shell/Nav';
import { postCards } from 'components/writing/cards';
import { WritingIndex } from 'components/writing/WritingIndex';
import { pageMetadata } from 'lib/page-metadata';
import { postsOfKind } from 'lib/writing';
import type { Metadata } from 'next';
import { getTranslations, setRequestLocale } from 'next-intl/server';

// Re-render daily so the © year in the footer stays current.
export const revalidate = 86400;

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: 'writing' });

  return pageMetadata(locale, '/writing', t('metaTitle'), t('metaDescription'));
}

export default async function WritingPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations('writing');

  return (
    <>
      <Nav />
      <main id="main">
        <section className="home-section">
          <SectionHead
            kicker={t('kicker')}
            title={t('title')}
            intro={t('intro')}
            headingLevel={1}
          />
          <WritingIndex
            cases={await postCards(locale, postsOfKind('case'))}
            notes={await postCards(locale, postsOfKind('note'))}
            labels={{
              filterLabel: t('filterLabel'),
              all: t('all'),
              cases: t('cases'),
              notes: t('notes'),
            }}
          />
        </section>
      </main>
      <SiteFooter />
    </>
  );
}
