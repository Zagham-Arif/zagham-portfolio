import { postCards } from 'components/writing/cards';
import { PostCard } from 'components/writing/PostCard';
import { postsOfKind, writingPath } from 'lib/writing';
import { getLocale, getTranslations } from 'next-intl/server';
import Link from 'next/link';
import { SectionHead } from './SectionHead';

// The two newest case studies and the newest note.
export async function WritingTeaser() {
  const t = await getTranslations('home.writing');
  const locale = await getLocale();
  const latest = [...postsOfKind('case').slice(0, 2), postsOfKind('note')[0]];
  const cards = await postCards(locale, latest.filter(Boolean));

  return (
    <section id="writing" className="home-section">
      <SectionHead kicker={t('kicker')} title={t('title')} intro={t('intro')} />
      <ul className="post-grid post-grid--scroll">
        {cards.map(post => (
          <li key={post.slug}>
            <PostCard post={post} />
          </li>
        ))}
      </ul>
      <p className="mt-6">
        <Link
          className="link text-brand font-semibold"
          href={writingPath(locale)}
        >
          {t('all')} <span aria-hidden="true">→</span>
        </Link>
      </p>
    </section>
  );
}
