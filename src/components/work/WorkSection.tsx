import { SectionHead } from 'components/home/SectionHead';
import { localePath } from 'i18n/config';
import { caseStudies } from 'lib/case-studies';
import { projects } from 'lib/data';
import { firstSentence } from 'lib/text';
import { getTranslations } from 'next-intl/server';
import Link from 'next/link';
import { explorerItems } from './explorer-items';
import { WorkExplorer } from './WorkExplorer';

// Projects listed on the home page; the rest are on /projects.
const HOME_ROWS = 6;

export async function WorkSection({
  locale,
  headingLevel = 2,
  intro,
  showRows = true,
}: {
  locale: string;
  headingLevel?: 1 | 2;
  intro?: string;
  /** The one-line list of every other project (the projects page uses a table instead). */
  showRows?: boolean;
}) {
  const t = await getTranslations('home.work');
  const tp = await getTranslations();

  const items = await explorerItems(locale);

  const featured = new Set(caseStudies.map(c => c.projectId));
  const rows = showRows
    ? projects
        .filter(p => !featured.has(p.id))
        .map(p => ({
          id: p.id,
          title: p.title,
          summary: firstSentence(tp(p.description)),
          kind: tp(`projectsData.${p.id}.kind`),
          technologies: p.technologies,
          liveUrl: p.liveUrl || undefined,
        }))
    : [];

  return (
    <section id="work" className="home-section">
      <SectionHead
        kicker={t('kicker')}
        title={t('title')}
        intro={intro ?? t('intro')}
        headingLevel={headingLevel}
      />
      <WorkExplorer
        panelHeading={headingLevel === 1 ? 'h2' : 'h3'}
        items={items}
        rows={rows}
        rowLimit={HOME_ROWS}
        labels={{
          problem: t('problem'),
          did: t('did'),
          changed: t('changed'),
          tryIt: t('tryIt'),
          readCase: t('readCase'),
          pendingNote: t('pendingNote'),
          filterLabel: t.raw('filterLabel') as string,
          clearFilter: t('clearFilter'),
          rowsTitle: t('moreTitle'),
          visit: t('visit'),
          lanes: t.raw('lanes'),
        }}
      />
      {showRows && (
        <p className="mt-6">
          <Link
            className="link text-brand font-semibold"
            href={localePath(locale, '/projects')}
          >
            {t('allProjects', { count: projects.length })}{' '}
            <span aria-hidden="true">→</span>
          </Link>
        </p>
      )}
    </section>
  );
}
