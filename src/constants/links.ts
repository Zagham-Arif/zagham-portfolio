export const Links = {
  siteUrl:
    process.env.NEXT_PUBLIC_SITE_URL?.replace(/\/+$/, '') ||
    'https://zagham-portfolio.vercel.app',
  upwork: 'https://www.upwork.com/freelancers/~01b58b210c60ff7195',
  github: 'https://github.com/Zagham-Arif',
  source: 'https://github.com/Zagham-Arif/zagham-portfolio',
  linkedIn: 'https://www.linkedin.com/in/zagham-arif',
  discord: 'https://discord.com/users/zagham_arif',
};

export const newTab = { target: '_blank', rel: 'noopener noreferrer' } as const;
