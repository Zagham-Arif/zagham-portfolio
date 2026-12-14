import { LanguageLink, ThemeToggle } from 'components/shell/Nav';
import { Links, newTab } from 'constants/links';
import { localePath } from 'i18n/config';
import { bookingLinkProps } from 'lib/analytics';
import { personalInfo } from 'lib/data';
import { getLocale, getTranslations } from 'next-intl/server';
import Link from 'next/link';

export async function SiteFooter() {
  const t = await getTranslations('home.footer');
  const tNav = await getTranslations('home.nav');
  const locale = await getLocale();

  const pages = [
    { href: localePath(locale, '#work'), label: tNav('work') },
    { href: localePath(locale, '#skills'), label: tNav('skills') },
    { href: localePath(locale, '#experience'), label: tNav('experience') },
    { href: localePath(locale, '/writing'), label: tNav('writing') },
    { href: localePath(locale, '/contact'), label: tNav('contact') },
    { href: localePath(locale, '/projects'), label: t('allProjects') },
  ];
  const contact = [
    { href: `mailto:${personalInfo.email}`, label: t('email') },
    ...(personalInfo.bookingUrl
      ? [
          {
            href: personalInfo.bookingUrl,
            label: t('bookCall'),
            props: bookingLinkProps,
          },
        ]
      : []),
    { href: Links.linkedIn, label: 'LinkedIn', props: newTab },
    { href: Links.github, label: 'GitHub', props: newTab },
    { href: Links.upwork, label: 'Upwork', props: newTab },
  ];

  return (
    <footer className="site-footer">
      <div className="site-footer__grid">
        <div>
          <p className="font-display m-0 text-lg font-bold">Zagham Arif</p>
          <p className="text-muted-ink m-0 mt-1 text-sm">{tNav('role')}</p>
          <p className="text-muted-ink m-0 mt-3 text-sm">{t('built')}</p>
        </div>
        <nav aria-label={t('pages')}>
          <h2 className="site-footer__h">{t('pages')}</h2>
          <ul>
            {pages.map(p => (
              <li key={p.href}>
                <Link className="link" href={p.href}>
                  {p.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
        <div>
          <h2 className="site-footer__h">{t('contact')}</h2>
          <ul>
            {contact.map(c => (
              <li key={c.href}>
                <a
                  className="link"
                  href={c.href}
                  {...('props' in c && c.props)}
                >
                  {c.label}
                </a>
              </li>
            ))}
          </ul>
        </div>
        <div>
          <h2 className="site-footer__h">{t('settings')}</h2>
          <div className="flex gap-2">
            <LanguageLink />
            <ThemeToggle />
          </div>
        </div>
      </div>
      <div className="site-footer__legal">
        <span>{t('rights', { year: new Date().getFullYear() })}</span>
        <a
          className="link"
          href={Links.source}
          target="_blank"
          rel="noopener noreferrer"
        >
          {t('source')} <span aria-hidden="true">↗</span>
        </a>
        <span className="mono hidden sm:inline">{t('hint')}</span>
      </div>
    </footer>
  );
}
