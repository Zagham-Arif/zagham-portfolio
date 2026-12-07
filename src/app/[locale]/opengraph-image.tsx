import { avatarDataUrl, ogSize } from 'lib/og';
import { getTranslations } from 'next-intl/server';
import { ImageResponse } from 'next/og';

export const size = ogSize;
export const contentType = 'image/png';
export const alt = 'Zagham Arif, senior full-stack engineer';

// Social preview per locale: headshot, name, role and the translated headline.
export default async function OpengraphImage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: 'home' });
  const [first, ...rest] = t('hero.headline').split('. ');
  const avatar = await avatarDataUrl();

  return new ImageResponse(
    <div
      style={{
        width: '100%',
        height: '100%',
        display: 'flex',
        gap: 48,
        padding: '64px 72px',
        background:
          'radial-gradient(520px 420px at 82% 45%, rgba(111,139,255,0.28), transparent 70%), #0b1220',
        color: '#eef1f7',
        fontFamily: 'sans-serif',
      }}
    >
      <div
        style={{
          flex: 1,
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
        }}
      >
        <div style={{ display: 'flex', flexDirection: 'column' }}>
          <div style={{ fontSize: 34, fontWeight: 700 }}>Zagham Arif</div>
          <div style={{ fontSize: 22, color: '#a3adc0' }}>{t('nav.role')}</div>
        </div>
        <div
          style={{
            display: 'flex',
            flexDirection: 'column',
            fontSize: 68,
            fontWeight: 800,
            lineHeight: 1.02,
            letterSpacing: -2,
          }}
        >
          <span>{first}.</span>
          <span style={{ color: '#6f8bff' }}>{rest.join('. ')}</span>
        </div>
        <div style={{ fontSize: 22, color: '#a3adc0' }}>
          Node.js · TypeScript · AWS · Redis · PostgreSQL
        </div>
      </div>
      <div
        style={{
          width: 300,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        <div
          style={{
            display: 'flex',
            width: 280,
            height: 280,
            borderRadius: 280,
            border: '6px solid #26335a',
            overflow: 'hidden',
          }}
        >
          <img src={avatar} width={268} height={268} alt="" />
        </div>
      </div>
    </div>,
    size
  );
}
