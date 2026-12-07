import { readFile } from 'node:fs/promises';
import { join } from 'node:path';
import { SiteFooter } from 'components/home/SiteFooter';
import { ModeText } from 'components/shell/ModeText';
import { Nav } from 'components/shell/Nav';
import { TechIcon } from 'components/shell/TechIcon';
import { DIAGRAMS, type DiagramLabels } from 'components/work/diagrams';
import { AuthorCard } from 'components/writing/AuthorCard';
import { postCards } from 'components/writing/cards';
import { PostCard } from 'components/writing/PostCard';
import { Links } from 'constants/links';
import { caseStudies } from 'lib/case-studies';
import { personalInfo } from 'lib/data';
import { pageMetadata } from 'lib/page-metadata';
import { normalizeTech } from 'lib/skills';
import { slugFor } from 'lib/stack';
import { headingsOf } from 'lib/text';
import {
  nextPost,
  postBySlug,
  posts,
  relatedPost,
  writingPath,
} from 'lib/writing';
import type { Metadata } from 'next';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { createElement } from 'react';

type Params = Promise<{ locale: string; slug: string }>;
type Dual = { plain: string; tech: string };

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
  const base = pageMetadata(
    locale,
    `/writing/${slug}`,
    `${t(`posts.${slug}.title`)} | ${personalInfo.name}`,
    t(`posts.${slug}.summary`)
  );

  // This post's own share image, not the locale-wide one pageMetadata sets.
  const images = [`${writingPath(locale, slug)}/opengraph-image`];
  return {
    ...base,
    twitter: { ...base.twitter, images },
    openGraph: {
      ...base.openGraph,
      images,
      type: 'article',
      publishedTime: post.published,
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
  const tc = await getTranslations('caseStudies');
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
  const study = caseStudies.find(cs => cs.id === post.caseStudy);
  const kpiLabels = study ? (tc.raw(`${study.id}.kpis`) as string[]) : [];
  const story = study
    ? ([
        [tw('problem'), tc.raw(`${study.id}.problem`) as Dual],
        [tw('did'), tc.raw(`${study.id}.did`) as Dual],
        [tw('changed'), tc.raw(`${study.id}.changed`) as Dual],
      ] as const)
    : [];

  const related = relatedPost(post);
  const next = nextPost(post);
  const more = await postCards(
    locale,
    [related, next].filter(
      (p, i, all): p is NonNullable<typeof p> =>
        !!p && all.findIndex(q => q?.slug === p.slug) === i
    )
  );
  const moreLabel = (kind: 'case' | 'note', isRelated: boolean) =>
    isRelated
      ? t(kind === 'case' ? 'relatedCase' : 'relatedNote')
      : t(kind === 'case' ? 'nextCase' : 'nextNote');

  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'BlogPosting',
    headline: title,
    description: t(`posts.${slug}.summary`),
    datePublished: post.published,
    inLanguage: locale,
    url: `${Links.siteUrl}${writingPath(locale, slug)}`,
    image: `${Links.siteUrl}${writingPath(locale, slug)}/opengraph-image`,
    author: {
      '@type': 'Person',
      name: personalInfo.name,
      url: `${Links.siteUrl}/${locale}`,
      image: `${Links.siteUrl}/images/avatar.jpg`,
    },
  };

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
            <p className="mono text-faint m-0 uppercase">
              <Link className="link" href={writingPath(locale)}>
                ← {t('back')}
              </Link>{' '}
              / {t(post.kind === 'case' ? 'caseLabel' : 'noteLabel')}
            </p>
            <span className="kicker mono mt-5">
              {t(`posts.${slug}.category`)}
            </span>
            <h1 className="display mt-3 mb-5 text-[clamp(34px,5vw,60px)] leading-[1.02]">
              {title}
            </h1>
            <div className="flex flex-wrap gap-2">
              <span className="pill">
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
              <div className="px-[clamp(16px,4vw,30px)] pt-7">
                <div className="story">
                  {story.map(([label, text]) => (
                    <div key={label}>
                      <span className="mono">{label}</span>
                      <ModeText plain={text.plain} tech={text.tech} />
                    </div>
                  ))}
                </div>
              </div>
              <div className="cs-art">
                {createElement(DIAGRAMS[study.id], {
                  l: tc.raw(`${study.id}.diagram`) as DiagramLabels,
                })}
              </div>
              <dl className="kpis pb-6">
                {study.kpis.map((kpi, i) => (
                  <div key={kpiLabels[i]} className="kpi">
                    <dt>{kpiLabels[i]}</dt>
                    <dd>
                      {kpi.value}
                      {kpi.pending && <sup aria-hidden="true">*</sup>}
                    </dd>
                  </div>
                ))}
              </dl>
              {study.kpis.some(k => k.pending) && (
                <p className="mono text-faint px-[clamp(16px,4vw,30px)] pb-5">
                  * {tw('pendingNote')}
                </p>
              )}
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
              <AuthorCard className="mt-12 lg:hidden" />
            </div>
            <aside className="article__aside">
              {toc.length > 2 && (
                <nav aria-label={t('onThisPage')}>
                  <p className="mono text-faint m-0 mb-3 uppercase">
                    {t('onThisPage')}
                  </p>
                  {tocList}
                </nav>
              )}
              <AuthorCard className="mt-8" />
            </aside>
          </div>

          {more.length > 0 && (
            <nav aria-label={t('back')} className="article__more">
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
