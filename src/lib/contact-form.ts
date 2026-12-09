export const contactLimits = {
  name: 100,
  email: 254,
  messageMin: 10,
  message: 5000,
  messageLinks: 3,
} as const;

export const contactHoneypot = 'website';
export const contactElapsedField = 'elapsed';
export const turnstileField = 'cf-turnstile-response';

export const minFillMs = 3000;

export const contactTopics = [
  'frontend',
  'backend',
  'deployment',
  'architecture',
  'other',
] as const;
export type ContactTopic = (typeof contactTopics)[number];

export type ContactField = 'name' | 'email' | 'message';
export type ContactValues = Record<ContactField, string> & {
  topic: ContactTopic | '';
};
export type ContactError =
  'required' | 'email' | 'tooShort' | 'tooLong' | 'noLinks' | 'tooManyLinks';
export type ContactErrors = Partial<Record<ContactField, ContactError>>;
export type ContactFailure = 'send' | 'verify' | 'limit';

export type ContactState =
  | { status: 'idle' }
  | { status: 'sent' }
  | { status: 'invalid'; errors: ContactErrors; values: ContactValues }
  | { status: 'failed'; reason: ContactFailure; values: ContactValues };

const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const linkPattern = /https?:\/\/|www\.|\[url=|<a\s/gi;

export function countLinks(text: string): number {
  return text.match(linkPattern)?.length ?? 0;
}

export function readContactForm(formData: FormData): ContactValues {
  const field = (key: string) => String(formData.get(key) ?? '').trim();
  const topic = field('topic');

  return {
    topic: contactTopics.find(t => t === topic) ?? '',
    name: field('name').replace(/\s+/g, ' '),
    email: field('email'),
    message: field('message'),
  };
}

export function validateContact(values: ContactValues): ContactErrors | null {
  const errors: ContactErrors = {};

  if (!values.name) errors.name = 'required';
  else if (values.name.length > contactLimits.name) errors.name = 'tooLong';
  else if (countLinks(values.name)) errors.name = 'noLinks';

  if (!values.email) errors.email = 'required';
  else if (
    values.email.length > contactLimits.email ||
    !emailPattern.test(values.email)
  )
    errors.email = 'email';

  if (!values.message) errors.message = 'required';
  else if (values.message.length < contactLimits.messageMin)
    errors.message = 'tooShort';
  else if (values.message.length > contactLimits.message)
    errors.message = 'tooLong';
  else if (countLinks(values.message) > contactLimits.messageLinks)
    errors.message = 'tooManyLinks';

  return Object.keys(errors).length ? errors : null;
}
