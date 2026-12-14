'use server';

import {
  type ContactTopic,
  contactElapsedField,
  contactHoneypot,
  minFillMs,
  readContactForm,
  turnstileField,
  validateContact,
  type ContactState,
} from 'lib/contact-form';
import { personalInfo } from 'lib/data';
import { headers } from 'next/headers';

const defaultFrom = 'Portfolio <onboarding@resend.dev>';

const topicLabels: Record<ContactTopic, string> = {
  frontend: 'Frontend',
  backend: 'Backend',
  deployment: 'DevOps',
  architecture: 'Architecture',
  other: 'Something else',
};

const sendLimit = 3;
const sendWindowMs = 60 * 60 * 1000;
const sendsByIp = new Map<string, number[]>();

function recentSends(ip: string, now: number): number[] {
  const recent = (sendsByIp.get(ip) ?? []).filter(t => now - t < sendWindowMs);
  if (recent.length) sendsByIp.set(ip, recent);
  else sendsByIp.delete(ip);
  return recent;
}

function recordSend(ip: string, recent: number[], now: number) {
  if (sendsByIp.size >= 1000)
    for (const [key, times] of sendsByIp)
      if (times.every(t => now - t >= sendWindowMs)) sendsByIp.delete(key);
  sendsByIp.set(ip, [...recent, now]);
}

async function clientIp(): Promise<string> {
  const h = await headers();
  return (
    h.get('x-forwarded-for')?.split(',')[0]?.trim() ||
    h.get('x-real-ip') ||
    'unknown'
  );
}

async function isHuman(token: unknown, ip: string): Promise<boolean> {
  const secret = process.env.TURNSTILE_SECRET_KEY;
  if (!secret) {
    if (process.env.NODE_ENV === 'production') {
      console.error('[contact] TURNSTILE_SECRET_KEY is not set');
      return false;
    }
    return true;
  }
  if (typeof token !== 'string' || !token) return false;

  const verifyUrl = process.env.TURNSTILE_VERIFY_URL;
  if (!verifyUrl) {
    console.error('[contact] TURNSTILE_VERIFY_URL is not set');
    return false;
  }

  try {
    const response = await fetch(verifyUrl, {
      method: 'POST',
      body: new URLSearchParams({ secret, response: token, remoteip: ip }),
      signal: AbortSignal.timeout(5000),
    });
    const result = (await response.json()) as {
      success: boolean;
      'error-codes'?: string[];
    };
    if (!result.success)
      console.warn('[contact] Turnstile rejected', result['error-codes']);
    return result.success;
  } catch (error) {
    console.error('[contact] Turnstile request failed', error);
    return false;
  }
}

export async function sendContactMessage(
  _previous: ContactState,
  formData: FormData
): Promise<ContactState> {
  if (formData.get(contactHoneypot)) return { status: 'sent' };
  const elapsed = Number(formData.get(contactElapsedField));
  if (!Number.isFinite(elapsed) || elapsed < minFillMs)
    return { status: 'sent' };

  const values = readContactForm(formData);
  const errors = validateContact(values);
  if (errors) return { status: 'invalid', errors, values };

  const ip = await clientIp();
  const now = Date.now();
  const recent = recentSends(ip, now);
  if (recent.length >= sendLimit)
    return { status: 'failed', reason: 'limit', values };

  if (!(await isHuman(formData.get(turnstileField), ip)))
    return { status: 'failed', reason: 'verify', values };

  const apiKey = process.env.RESEND_API_KEY;
  const apiUrl = process.env.RESEND_API_URL;
  if (!apiKey || !apiUrl) {
    console.error('[contact] RESEND_API_KEY or RESEND_API_URL is not set');
    return { status: 'failed', reason: 'send', values };
  }

  try {
    const response = await fetch(apiUrl, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        from: process.env.CONTACT_FROM_EMAIL || defaultFrom,
        to: [process.env.CONTACT_TO_EMAIL || personalInfo.email],
        reply_to: values.email,
        subject: `${values.topic ? `[${topicLabels[values.topic]}] ` : ''}Portfolio message from ${values.name}`,
        text: `${values.message}\n\n${values.name} <${values.email}>`,
      }),
      signal: AbortSignal.timeout(10_000),
    });

    if (!response.ok) {
      console.error(
        `[contact] Resend returned ${response.status}: ${await response.text()}`
      );
      return { status: 'failed', reason: 'send', values };
    }
  } catch (error) {
    console.error('[contact] Resend request failed', error);
    return { status: 'failed', reason: 'send', values };
  }

  recordSend(ip, recent, now);
  return { status: 'sent' };
}
