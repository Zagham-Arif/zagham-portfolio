import { newTab } from 'constants/links';
import { Avatar } from 'components/shell/Avatar';
import { personalInfo } from 'lib/data';
import { getTranslations } from 'next-intl/server';

export async function AuthorCard() {
  const t = await getTranslations('writing');
  const tNav = await getTranslations('home.nav');

  return (
    <div className="author card">
      <div className="flex items-center gap-3.5">
        <Avatar />
        <span>
          <span className="block font-semibold">{t('byline')}</span>
          <span className="mono text-muted-ink uppercase">{tNav('role')}</span>
        </span>
      </div>
      <p className="font-display mt-4 mb-1 text-lg font-bold">
        {t('ctaTitle')}
      </p>
      <p className="text-muted-ink m-0 text-sm">{t('ctaBody')}</p>
      <a
        className="btn btn--primary mt-4 w-full"
        href={personalInfo.bookingUrl || `mailto:${personalInfo.email}`}
        {...(personalInfo.bookingUrl ? newTab : {})}
      >
        {t('cta')} <span aria-hidden="true">→</span>
      </a>
    </div>
  );
}
