'use client';

import { useTranslations } from 'next-intl';
import { usePathname } from 'next/navigation';
import { useEffect, useState } from 'react';

// A top bar from an internal link click until the new path renders.
// Pages are static, so this mostly shows on slow connections.
export function RouteProgress() {
  const t = useTranslations('home.nav');
  const pathname = usePathname();
  const [target, setTarget] = useState<string | null>(null);
  const pending = target !== null && target !== pathname;

  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      if (e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey)
        return;
      const a = (e.target as Element).closest('a[href]');
      if (!(a instanceof HTMLAnchorElement) || a.target || a.download) return;
      const url = new URL(a.href);
      if (url.origin !== location.origin || url.pathname === location.pathname)
        return;
      setTarget(url.pathname);
      window.setTimeout(() => setTarget(null), 10_000); // never stick on a failed navigation
    };
    document.addEventListener('click', onClick);
    return () => document.removeEventListener('click', onClick);
  }, []);

  if (!pending) return null;
  return (
    <div role="status" className="route-progress">
      <span className="route-progress__bar" aria-hidden="true" />
      <span className="sr-only">{t('loading')}</span>
    </div>
  );
}
