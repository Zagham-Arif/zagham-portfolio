import { readFile } from 'node:fs/promises';
import { join } from 'node:path';
import { SiteFooter } from 'components/home/SiteFooter';
import { ModeText } from 'components/shell/ModeText';
import { Nav } from 'components/shell/Nav';
import { TechIcon } from 'components/shell/TechIcon';
import { CaseStudyPanel } from 'components/work/CaseStudyPanel';
import { explorerItems } from 'components/work/explorer-items';
import { AuthorCard } from 'components/writing/AuthorCard';
import { postCards } from 'components/writing/cards';
import { PostCard } from 'components/writing/PostCard';
import { Links } from 'constants/links';
import { localePath } from 'i18n/config';
import { personalInfo } from 'lib/data';
import { personRef } from 'lib/json-ld';
import { ogSize } from 'lib/og';
import { absoluteUrl, pageMetadata } from 'lib/page-metadata';
import { normalizeTech } from 'lib/skills';
import { slugFor } from 'lib/stack';
import { headingsOf } from 'lib/text';
import {
  isoDate,
  nextPost,
  postBySlug,
  posts,
  relatedPost,
  writingPath,
  type Post,
} from 'lib/writing';
import type { Metadata } from 'next';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import Link from 'next/link';
import { notFound } from 'next/navigation';

type Params = Promise<{ locale: string; slug: string }>;

const nameSuffix = ` | ${personalInfo.name}`;
const withName = (title: string) =>
  title.length + nameSuffix.length <= 60 ? `${title}${nameSuffix}` : title;

const ogImagePath = (locale: string, slug: string) =>
  `${writingPath(locale, slug)}/opengraph-image`;

const displayDate = (locale: string, date: string) =>
  new Intl.DateTimeFormat(locale, {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  }).format(new Date(`${date}T00:00:00`));

// Re-render daily so the © year in the footer stays current.
export const revalidate = 86400;

// Only the posts in lib/writing.ts exist; any other slug is a 404.
export const dynamicParams = false;

export function generateStaticParams() {
  return posts.map(post => ({ slug: post.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Params;
}): Promise<Metadata> {
  const { locale, slug } = await params;
  const post = postBySlug(slug);
  if (!post) return {};
  const t = await getTranslations({ locale, namespace: 'writing' });
  const title = t(`posts.${slug}.title`);
  const summary = t(`posts.${slug}.summary`);
  const withResult = `${summary} ${t(`posts.${slug}.result`)}.`;
  const base = pageMetadata(
    locale,
    `/writing/${slug}`,
    withName(title),
    withResult.length <= 160 ? withResult : summary
  );

  // Overrides the locale-wide image pageMetadata sets.
  const images = [
    {
      url: absoluteUrl(ogImagePath(locale, slug)),
      ...ogSize,
      alt: title,
      type: 'image/png',
    },
  ];
  return {
    ...base,
    twitter: { ...base.twitter, images },
    openGraph: {
      ...base.openGraph,
      images,
      type: 'article',
      publishedTime: isoDate(post.published),
      modifiedTime: isoDate(post.updated ?? post.published),
      authors: [personalInfo.name],
    },
  };
}

export default async function PostPage({ params }: { params: Params }) {
  const { locale, slug } = await params;
  setRequestLocale(locale);
  const post = postBySlug(slug);
  if (!post) notFound();

  const t = await getTranslations('writing');
  const tw = await getTranslations('home.work');
  const { default: Body } = await import(
    `@/content/writing/${slug}/${locale}.mdx`
  );
  const toc = headingsOf(
    await readFile(
      join(process.cwd(), 'src/content/writing', slug, `${locale}.mdx`),
      'utf8'
    )
  );

  const title = t(`posts.${slug}.title`);
  const study = post.caseStudy
    ? (await explorerItems(locale)).find(item => item.id === post.caseStudy)
    : undefined;

  const related = relatedPost(post);
  const next = nextPost(post);
  const more = await postCards(
    locale,
    [related, next].filter(
      (p, i, all): p is Post => !!p && all.indexOf(p) === i
    )
  );
  const moreLabel = (kind: 'case' | 'note', isRelated: boolean) =>
    isRelated
      ? t(kind === 'case' ? 'relatedCase' : 'relatedNote')
      : t(kind === 'case' ? 'nextCase' : 'nextNote');

  const url = `${Links.siteUrl}${writingPath(locale, slug)}`;
  const jsonLd = [
    {
      '@context': 'https://schema.org',
      '@type': 'BlogPosting',
      headline: title,
      description: t(`posts.${slug}.summary`),
      datePublished: isoDate(post.published),
      dateModified: isoDate(post.updated ?? post.published),
      inLanguage: locale,
      url,
      mainEntityOfPage: url,
      image: {
        '@type': 'ImageObject',
        url: `${Links.siteUrl}${ogImagePath(locale, slug)}`,
        ...ogSize,
      },
      keywords: post.tags.join(', '),
      author: personRef,
      publisher: personRef,
    },
    {
      '@context': 'https://schema.org',
      '@type': 'BreadcrumbList',
      itemListElement: [
        {
          name: personalInfo.name,
          item: `${Links.siteUrl}${localePath(locale)}`,
        },
        { name: t('back'), item: `${Links.siteUrl}${writingPath(locale)}` },
        { name: title, item: url },
      ].map((crumb, i) => ({ '@type': 'ListItem', position: i + 1, ...crumb })),
    },
  ];

  const tocList = (
    <ul className="toc">
      {toc.map(h => (
        <li key={h.id}>
          <a className="link" href={`#${h.id}`}>
            {h.title}
          </a>
        </li>
      ))}
    </ul>
  );

  return (
    <>
      <Nav />
      <main id="main">
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
        <article className="article">
          <header className="article__head">
            <nav aria-label={t('breadcrumb')}>
              <ol className="breadcrumb mono text-faint uppercase">
                <li>
                  <Link className="link" href={writingPath(locale)}>
                    <span aria-hidden="true">← </span>
                    {t('back')}
                  </Link>
                </li>
                <li aria-current="page">
                  {t(post.kind === 'case' ? 'caseLabel' : 'noteLabel')}
                </li>
              </ol>
            </nav>
            <span className="kicker mono mt-5">
              {t(`posts.${slug}.category`)}
            </span>
            <h1 className="display mt-3 mb-5 text-[clamp(34px,5vw,60px)] leading-[1.02]">
              {title}
            </h1>
            <div className="flex flex-wrap gap-2">
              <span className="pill">
                <time dateTime={post.published}>
                  {displayDate(locale, post.published)}
                </time>
                {post.updated && (
                  <>
                    <span aria-hidden="true">·</span>
                    <time dateTime={post.updated}>
                      {t('updated', {
                        date: displayDate(locale, post.updated),
                      })}
                    </time>
                  </>
                )}
                <span aria-hidden="true">·</span>
                {t('minutes', { minutes: post.minutes })}
              </span>
              {post.tags.map(label => {
                const icon = slugFor(normalizeTech(label));
                return (
                  <span key={label} className="tag" translate="no">
                    {icon !== undefined && <TechIcon slug={icon} size={12} />}
                    {label}
                  </span>
                );
              })}
            </div>
          </header>

          {study && (
            <div className="article__panel card">
              <CaseStudyPanel
                item={study}
                labels={{
                  problem: tw('problem'),
                  did: tw('did'),
                  changed: tw('changed'),
                  pendingNote: tw('pendingNote'),
                }}
              />
            </div>
          )}

          <div className="article__layout">
            <div className="article__body">
              <p className="mono text-faint m-0 mb-8">
                <ModeText
                  plain={t('modeHint.plain')}
                  tech={t('modeHint.tech')}
                />
              </p>
              {toc.length > 2 && (
                <details className="toc-mobile card">
                  <summary className="mono uppercase">
                    {t('onThisPage')}
                  </summary>
                  {tocList}
                </details>
              )}
              <div className="prose">
                <Body />
              </div>
            </div>
            <aside className="article__aside">
              {toc.length > 2 && (
                <nav aria-label={t('onThisPage')} className="article__toc">
                  <p className="mono text-faint m-0 mb-3 uppercase">
                    {t('onThisPage')}
                  </p>
                  {tocList}
                </nav>
              )}
              <AuthorCard />
            </aside>
          </div>

          {more.length > 0 && (
            <nav aria-label={t('more')} className="article__more">
              {more.map(card => (
                <div key={card.slug}>
                  <p className="mono text-faint m-0 mb-2 uppercase">
                    {moreLabel(card.kind, card.slug === related?.slug)}
                  </p>
                  <PostCard post={card} showSummary={false} />
                </div>
              ))}
            </nav>
          )}
        </article>
      </main>
      <SiteFooter />
    </>
  );
}
