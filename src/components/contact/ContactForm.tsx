'use client';

import { track } from 'lib/analytics';
import { sendContactMessage } from 'lib/contact-action';
import {
  contactElapsedField,
  contactHoneypot,
  contactLimits,
  contactTopics,
  minFillMs,
  type ContactField,
  type ContactState,
} from 'lib/contact-form';
import { useLocale, useTranslations } from 'next-intl';
import {
  useActionState,
  useCallback,
  useEffect,
  useRef,
  useState,
} from 'react';
import { Turnstile } from './Turnstile';

const initialState: ContactState = { status: 'idle' };
const turnstileSiteKey = process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY;
const turnstileScriptUrl = process.env.NEXT_PUBLIC_TURNSTILE_SCRIPT_URL;
const resetAfter = 10;

type FormProps = { email: string; headingLevel?: 2 | 3 };

export function ContactForm(props: FormProps) {
  const [round, setRound] = useState(0);
  const reset = useCallback(() => setRound(r => r + 1), []);
  return (
    <ContactFormRound
      key={round}
      {...props}
      isRepeat={round > 0}
      onReset={reset}
    />
  );
}

function ContactFormRound({
  email,
  headingLevel = 3,
  isRepeat,
  onReset,
}: FormProps & { isRepeat: boolean; onReset: () => void }) {
  const t = useTranslations('home.contact.form');
  const locale = useLocale();
  const [state, dispatch, pending] = useActionState(
    sendContactMessage,
    initialState
  );
  const shownAt = useRef(0);
  const looksLikeBot = useRef(false);
  const form = useRef<HTMLFormElement>(null);
  const Heading = headingLevel === 2 ? 'h2' : 'h3';

  useEffect(() => {
    shownAt.current = Date.now();
    if (isRepeat)
      form.current?.querySelector<HTMLElement>('#contact-name')?.focus();
  }, [isRepeat]);

  useEffect(() => {
    if (state.status === 'sent' && !looksLikeBot.current)
      track('contact_submit');
    if (state.status === 'invalid')
      form.current
        ?.querySelector<HTMLElement>('[aria-invalid="true"]')
        ?.focus();
  }, [state]);

  const formAction = (formData: FormData) => {
    const elapsed = Date.now() - shownAt.current;
    looksLikeBot.current =
      !!formData.get(contactHoneypot) || elapsed < minFillMs;
    formData.set(contactElapsedField, String(elapsed));
    dispatch(formData);
  };

  if (state.status === 'sent')
    return <SentPanel Heading={Heading} onReset={onReset} />;

  const values = state.status === 'idle' ? undefined : state.values;
  const errors = state.status === 'invalid' ? state.errors : {};

  const fieldProps = (field: ContactField) => ({
    id: `contact-${field}`,
    name: field,
    required: true,
    defaultValue: values?.[field],
    'aria-invalid': errors[field] ? true : undefined,
    'aria-describedby': errors[field] ? `contact-${field}-error` : undefined,
  });

  const fieldError = (field: ContactField) =>
    errors[field] && (
      <p id={`contact-${field}-error`} className="contact-form__error">
        {t(`errors.${errors[field]}`)}
      </p>
    );

  return (
    <form
      ref={form}
      action={formAction}
      className="contact-form"
      aria-labelledby="contact-form-title"
    >
      <Heading id="contact-form-title" className="contact-form__title">
        {t('title')}
      </Heading>

      <fieldset className="contact-form__topics">
        <legend className="contact__k">{t('topic')}</legend>
        <div className="contact-form__chips">
          {contactTopics.map(topic => (
            <label key={topic} className="chip-option">
              <input
                type="radio"
                name="topic"
                value={topic}
                defaultChecked={values?.topic === topic}
              />
              <span>{t(`topics.${topic}`)}</span>
            </label>
          ))}
        </div>
      </fieldset>

      <div className="contact-form__field">
        <label className="contact__k" htmlFor="contact-name">
          {t('name')}
        </label>
        <input
          {...fieldProps('name')}
          type="text"
          autoComplete="name"
          maxLength={contactLimits.name}
        />
        {fieldError('name')}
      </div>

      <div className="contact-form__field">
        <label className="contact__k" htmlFor="contact-email">
          {t('email')}
        </label>
        <input
          {...fieldProps('email')}
          type="email"
          autoComplete="email"
          spellCheck={false}
          maxLength={contactLimits.email}
          placeholder={t('emailPlaceholder')}
        />
        {fieldError('email')}
      </div>

      <div className="contact-form__field contact-form__field--grow">
        <label className="contact__k" htmlFor="contact-message">
          {t('message')}
        </label>
        <textarea
          {...fieldProps('message')}
          rows={8}
          style={{ resize: 'none' }}
          autoComplete="off"
          minLength={contactLimits.messageMin}
          maxLength={contactLimits.message}
          placeholder={t('messagePlaceholder')}
        />
        {fieldError('message')}
      </div>

      <div className="contact-form__trap" aria-hidden="true">
        <label>
          Website
          <input
            type="text"
            name={contactHoneypot}
            tabIndex={-1}
            autoComplete="off"
          />
        </label>
      </div>

      {turnstileSiteKey && turnstileScriptUrl && (
        <Turnstile
          scriptUrl={turnstileScriptUrl}
          siteKey={turnstileSiteKey}
          language={locale}
          resetSignal={state}
        />
      )}

      <div className="flex flex-wrap items-center gap-4">
        <button type="submit" className="btn btn--primary" disabled={pending}>
          {pending ? (
            <>
              <span className="spinner" aria-hidden="true" />
              {t('sending')}
            </>
          ) : (
            `${t('send')} →`
          )}
        </button>
        <p className="contact-form__status m-0" role="status">
          {state.status === 'failed' && (
            <>
              {t(`failed.${state.reason}`)}{' '}
              <a className="link" href={`mailto:${email}`} translate="no">
                {email}
              </a>
            </>
          )}
        </p>
      </div>
    </form>
  );
}

function SentPanel({
  Heading,
  onReset,
}: {
  Heading: 'h2' | 'h3';
  onReset: () => void;
}) {
  const t = useTranslations('home.contact.form');
  const panel = useRef<HTMLDivElement>(null);
  const [left, setLeft] = useState(resetAfter);

  useEffect(() => {
    panel.current?.focus();
  }, []);

  useEffect(() => {
    if (left <= 0) {
      onReset();
      return;
    }
    const timer = window.setTimeout(() => setLeft(s => s - 1), 1000);
    return () => window.clearTimeout(timer);
  }, [left, onReset]);

  return (
    <div ref={panel} className="contact-form contact-form--sent" tabIndex={-1}>
      <div role="status">
        <Heading className="contact-form__title">{t('sentTitle')}</Heading>
        <p className="mt-2 mb-0">{t('sentBody')}</p>
      </div>
      <div className="contact-form__reset">
        <p className="contact-form__countdown" aria-hidden="true">
          {t('resetIn', { seconds: left })}
        </p>
        <div
          className="contact-form__countdown-bar"
          style={
            { '--reset-ms': `${resetAfter * 1000}ms` } as React.CSSProperties
          }
          aria-hidden="true"
        />
        <button type="button" className="btn contact__ghost" onClick={onReset}>
          {t('sendAnother')}
        </button>
      </div>
    </div>
  );
}
