import { Links } from 'constants/links';
import { localePath } from 'i18n/config';
import { education, personalInfo } from './data';
import { shareAvatarAbsoluteUrl } from './og';
import { skills } from './stack';

const homeUrl = `${Links.siteUrl}/`;
const personId = `${homeUrl}#person`;

export const personRef = {
  '@type': 'Person',
  '@id': personId,
  name: personalInfo.name,
  url: homeUrl,
};

export function profileJsonLd(locale: string, description: string) {
  return [
    {
      '@context': 'https://schema.org',
      '@type': 'ProfilePage',
      url: `${Links.siteUrl}${localePath(locale)}`,
      inLanguage: locale,
      mainEntity: {
        ...personRef,
        jobTitle: personalInfo.title,
        image: shareAvatarAbsoluteUrl(Links.siteUrl),
        email: personalInfo.email,
        description,
        address: { '@type': 'PostalAddress', addressCountry: 'PK' },
        alumniOf: {
          '@type': 'CollegeOrUniversity',
          name: education[0].institution,
        },
        knowsAbout: skills.map(skill => skill.label),
        sameAs: [Links.github, Links.linkedIn, Links.upwork],
      },
    },
    {
      '@context': 'https://schema.org',
      '@type': 'WebSite',
      '@id': `${homeUrl}#website`,
      url: homeUrl,
      name: personalInfo.name,
      inLanguage: locale,
      publisher: { '@id': personId },
    },
  ];
}
