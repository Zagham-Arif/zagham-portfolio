'use client';

import { useEffect, useRef, useState } from 'react';

// Cloudflare Turnstile: an invisible CAPTCHA alternative
type TurnstileApi = {
  render(container: HTMLElement, options: Record<string, unknown>): string;
  reset(widgetId: string): void;
  remove(widgetId: string): void;
};

declare global {
  interface Window {
    turnstile?: TurnstileApi;
  }
}

let scriptPromise: Promise<TurnstileApi> | null = null;

function loadTurnstile(scriptUrl: string): Promise<TurnstileApi> {
  if (window.turnstile) return Promise.resolve(window.turnstile);
  scriptPromise ??= new Promise((resolve, reject) => {
    const script = document.createElement('script');
    script.src = scriptUrl;
    script.async = true;
    script.onload = () =>
      window.turnstile
        ? resolve(window.turnstile)
        : reject(new Error('Turnstile script loaded without its API'));
    script.onerror = () => {
      scriptPromise = null;
      reject(new Error('Turnstile script failed to load'));
    };
    document.head.appendChild(script);
  });
  return scriptPromise;
}

export function Turnstile({
  scriptUrl,
  siteKey,
  language,
  resetSignal,
}: {
  scriptUrl: string;
  siteKey: string;
  language: string;
  resetSignal: unknown;
}) {
  const box = useRef<HTMLDivElement>(null);
  const widgetId = useRef<string | null>(null);
  const [shown, setShown] = useState(false);

  useEffect(() => {
    const container = box.current;
    if (!container) return;
    let cancelled = false;

    const observer = new IntersectionObserver(
      entries => {
        if (!entries.some(entry => entry.isIntersecting)) return;
        observer.disconnect();
        loadTurnstile(scriptUrl)
          .then(api => {
            if (cancelled) return;
            widgetId.current = api.render(container, {
              sitekey: siteKey,
              theme: 'dark',
              language,
              size: 'flexible',
              appearance: 'interaction-only',
              'before-interactive-callback': () => setShown(true),
            });
          })
          .catch(error => console.error('[contact]', error));
      },
      { rootMargin: '300px' }
    );
    observer.observe(container.closest('form') ?? container);

    return () => {
      cancelled = true;
      observer.disconnect();
      if (widgetId.current) window.turnstile?.remove(widgetId.current);
      widgetId.current = null;
    };
  }, [scriptUrl, siteKey, language]);

  useEffect(() => {
    if (widgetId.current) window.turnstile?.reset(widgetId.current);
  }, [resetSignal]);

  return (
    <div
      ref={box}
      className="contact-form__captcha"
      data-shown={shown || undefined}
    />
  );
}
