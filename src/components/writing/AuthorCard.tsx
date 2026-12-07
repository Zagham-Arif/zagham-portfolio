import { personalInfo } from 'lib/data';
import { getTranslations } from 'next-intl/server';
import Image from 'next/image';

// Byline and call to action shown with every post.
export async function AuthorCard({ className = '' }: { className?: string }) {
  const t = await getTranslations('writing');
  const tNav = await getTranslations('home.nav');

  return (
    <div className={`author card ${className}`}>
      <div className="flex items-center gap-3.5">
        <span className="avatar">
          <Image
            src={personalInfo.avatarUrl}
            alt={personalInfo.name}
            width={58}
            height={58}
          />
          <span className="avatar__dot" />
        </span>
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
      >
        {t('cta')} →
      </a>
    </div>
  );
}
