import { skills } from 'lib/stack';
import { getTranslations } from 'next-intl/server';
import { MarqueeStrip } from './MarqueeStrip';

export async function Marquee() {
  const t = await getTranslations('home.marquee');
  return (
    <MarqueeStrip
      skills={skills.map(s => ({ id: s.id, label: s.label, slug: s.slug }))}
      labels={{ pause: t('pause'), play: t('play') }}
    />
  );
}
