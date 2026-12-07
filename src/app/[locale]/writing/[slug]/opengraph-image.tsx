import { avatarDataUrl, OgAvatar, ogSize } from 'lib/og';
import { locales } from 'i18n/config';
import { postBySlug, posts } from 'lib/writing';
import { getTranslations } from 'next-intl/server';
import { ImageResponse } from 'next/og';
import { notFound } from 'next/navigation';

export const size = ogSize;
export const contentType = 'image/png';
export const alt = 'A case study or field note by Zagham Arif';

export const dynamicParams = false;

// Image routes don't inherit the layout's locale params, so list both.
export function generateStaticParams() {
  return locales.flatMap(locale =>
    posts.map(post => ({ locale, slug: post.slug }))
  );
}

export default async function PostImage({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>;
}) {
  const { locale, slug } = await params;
  const post = postBySlug(slug);
  if (!post) notFound();
  const t = await getTranslations({ locale, namespace: 'writing' });
  const tNav = await getTranslations({ locale, namespace: 'home.nav' });
  const avatar = await avatarDataUrl();
  const kind = t(post.kind === 'note' ? 'noteLabel' : 'caseLabel');

  return new ImageResponse(
    <div
      style={{
        width: '100%',
        height: '100%',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-between',
        padding: '64px 72px',
        background:
          'radial-gradient(600px 420px at 90% -10%, rgba(111,139,255,0.24), transparent 70%), #0b1220',
        color: '#eef1f7',
        fontFamily: 'sans-serif',
      }}
    >
      <div style={{ display: 'flex', fontSize: 22, color: '#6f8bff' }}>
        {`${kind} · ${t(`posts.${slug}.category`)}`.toUpperCase()}
      </div>
      <div
        style={{
          display: 'flex',
          fontSize: 62,
          fontWeight: 800,
          lineHeight: 1.05,
          letterSpacing: -2,
        }}
      >
        {t(`posts.${slug}.title`)}
      </div>
      <div style={{ display: 'flex', fontSize: 26, color: '#2dd4bf' }}>
        {t(`posts.${slug}.result`)}
      </div>
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: 18,
          paddingTop: 22,
          borderTop: '1px solid #1c2436',
        }}
      >
        <OgAvatar src={avatar} size={64} />
        <div style={{ display: 'flex', flexDirection: 'column' }}>
          <span style={{ fontSize: 24, fontWeight: 700 }}>Zagham Arif</span>
          <span style={{ fontSize: 18, color: '#a3adc0' }}>{tNav('role')}</span>
        </div>
      </div>
    </div>,
    size
  );
}
