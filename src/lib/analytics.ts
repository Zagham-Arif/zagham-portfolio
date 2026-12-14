import { newTab } from 'constants/links';
import { personalInfo } from './data';

type AnalyticsEvent = 'calendly_click' | 'contact_submit';

export const bookingLinkProps = personalInfo.bookingUrl
  ? {
      ...newTab,
      'data-umami-event': 'calendly_click' satisfies AnalyticsEvent,
    }
  : {};

export function track(event: AnalyticsEvent) {
  const { umami } = window as Window & {
    umami?: { track: (name: string) => void };
  };
  umami?.track(event);
}
