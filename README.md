# Zagham Arif, portfolio

The source for [zagham-portfolio.vercel.app](https://zagham-portfolio.vercel.app), the portfolio of a senior full-stack engineer whose work is mostly backend. Most of that work has no screenshots, so the site shows the systems themselves. It has a live console where you try to break a system, architecture diagrams, and a stack map that links each skill to the projects that used it.

Built with Next.js 16, React 19, TypeScript and Tailwind CSS 4, in English and Spanish, with light and dark themes. See [TECH_STACK.md](TECH_STACK.md) for the reasoning behind each choice.

## What's on the page

The homepage, top to bottom:

1. **Nav**: section links (including Writing), a **Plain English / Engineering** switch, the ⌘K button, language, theme and "Hire me". Below 1024 px the links move into a full-screen menu (a native `popover`).
2. **Hero**: photo avatar, headline, a short intro in both reading modes, booking and work buttons, and four count-up numbers.
3. **"Try to break my system" console**: a simulated system (users → API → cache / queue → workers → DB, plus a third-party provider). Each of the three scenarios (traffic spike, provider outage, duplicate request) comes from a real project and shows the pattern that handles it. The console is labelled as a simulation.
4. **Tech marquee**: logos loop continuously, pause on hover, and have a pause button (stopped entirely under reduced motion).
5. **What I do**: four capability cards.
6. **Work explorer**: three featured case studies, each with tabs, a problem / what I did / what changed story, an animated diagram, result tiles, a button that runs the matching console scenario, and a link to the full case study. Below it, six of the other projects (the first six in `projects` order; `HOME_ROWS` in `WorkSection.tsx`), each with a mini architecture diagram (hidden on phones, where it was too small to read), and a link to `/projects` for the rest.
7. **Stack map**: skills grouped into Core, Strong and Familiar. Each skill opens a popover that lists where it was used and can filter the work section by it.
8. **Experience timeline**: the line fills as you scroll and the current role is marked live.
9. **Writing**: the newest case studies and field notes, linking to `/writing`.
10. **How I work**: three steps.
11. **Contact**: a message form that emails through Resend, email with a copy button, a Calendly booking link, Upwork, LinkedIn, GitHub and a live local clock (UTC+5).

More pages per locale: `/projects` (the explorer plus a table of every project), `/writing` (case studies and field notes), `/writing/<slug>` (one post, with its own share image and `BlogPosting` JSON-LD), `/contact` and a localized 404.

A thin bar along the top shows while a page loads after a link click (mostly on slow connections; no animation library).

**⌘K / Ctrl+K** opens a command menu from anywhere. You can copy the email, jump to a section, switch reading mode, theme or language, open a case study, go to Writing, or run a console demo.

## Getting started

You need **Node.js 22.18 or later** (the tests run TypeScript directly through Node's type stripping) and **Yarn 1**.

```bash
git clone https://github.com/Zagham-Arif/zagham-portfolio.git
cd zagham-portfolio
yarn install
yarn dev
```

Then open [localhost:3000](http://localhost:3000) for English or [localhost:3000/es](http://localhost:3000/es) for Spanish. English has no prefix (`/en/...` redirects permanently), and the site never redirects based on browser language.

## Scripts

| Command           | What it does                                                         |
| ----------------- | -------------------------------------------------------------------- |
| `yarn dev`        | Start the dev server                                                 |
| `yarn build`      | Production build (both locales are prerendered)                      |
| `yarn start`      | Serve the production build                                           |
| `yarn lint`       | ESLint (Next core-web-vitals + TypeScript + Prettier rules)          |
| `yarn lint:fix`   | ESLint with autofix                                                  |
| `yarn type-check` | `tsc --noEmit`                                                       |
| `yarn test`       | Unit tests with `node --test` (no test framework)                    |
| `yarn check-i18n` | Fails if a locale is missing a key or the locale key trees differ    |
| `yarn format`     | Prettier write (`format:check` to verify only)                       |
| `yarn check-all`  | type-check, check-i18n, lint, test and format check. Run before a PR |

## Project structure

```
src/
├── app/
│   ├── layout.tsx              # Root: imports globals.css only
│   ├── globals.css             # Design tokens, component classes, all keyframes
│   ├── manifest.ts, robots.ts, sitemap.ts
│   └── [locale]/
│       ├── layout.tsx          # Fonts, shared metadata, theme + intl providers, ⌘K
│       ├── page.tsx            # Homepage, composed of server sections
│       ├── projects/, contact/ # Sub-pages with their own metadata
│       ├── writing/            # Index and [slug]/ post pages (+ per-post share image)
│       ├── opengraph-image.tsx # Per-locale social image (also twitter-image.tsx)
│       ├── not-found.tsx, [...rest]/
├── components/
│   ├── shell/       # Nav, CommandMenu, ModeText, Avatar, TechIcon (SVG sprite)
│   ├── hero/        # Hero, CountUp
│   ├── console/     # Console, SystemDiagram, simulation.ts (pure, tested)
│   ├── home/        # Capabilities, Marquee, HowIWork, WritingTeaser, ContactBlock, SectionHead, SiteFooter
│   ├── writing/     # PostCard, WritingIndex (filter island), AuthorCard, cards.ts
│   ├── work/        # WorkSection, WorkExplorer, CaseStudyPanel (shared with posts), explorer-items.ts, MiniDiagram, ArchiveTable, diagrams/
│   ├── stack/       # StackMap, SkillButton
│   ├── timeline/    # Timeline, TimelineProgress
│   └── contact/     # ContactForm, Turnstile, CopyEmail, LocalClock
├── lib/
│   ├── data.ts          # Personal info, projects, experience, education
│   ├── case-studies.ts  # The three featured projects: scenario, KPIs, wiring
│   ├── writing.ts       # Writing posts: slug, kind, related post, reading time
│   ├── contact-form.ts   # Contact form limits, types and validation (shared by client and server)
│   ├── contact-action.ts # Server action: validates the form and sends it through the Resend API
│   ├── og.tsx           # Share-image size, cached avatar data URL, OgAvatar (photo or monogram)
│   ├── stack.ts         # Skills and their tier; where each was used
│   ├── skills.ts        # normalizeTech(): folds "React.js"/"ReactJS" → "react"
│   ├── lanes.ts         # Sorts a project's tech into client / service / data lanes
│   ├── events.ts        # Typed window events between client islands
│   ├── view-mode.ts     # Plain / Engineering preference + no-flash inline script
│   ├── page-metadata.ts # Page metadata (canonical, hreflang, OG)
│   ├── json-ld.ts       # ProfilePage, WebSite and the shared Person reference
│   ├── analytics.ts     # Umami event helpers (booking click, contact submit)
│   └── *.test.ts        # Unit tests next to the code they cover
├── content/writing/  # <slug>/en.mdx and es.mdx: post bodies
├── mdx-components.tsx  # <Plain>, <Tech>, <Lesson> and heading ids for MDX
├── i18n/            # Locales, request config, canonical/hreflang helper
├── constants/links.ts
└── proxy.ts         # next-intl locale routing (Next 16's replacement for middleware.ts)
messages/en.json, es.json   # All visible copy
scripts/check-i18n-keys.mjs
public/projects/            # Project images (.webp)
public/images/              # avatar.webp (site) and avatar.jpg (share images, JSON-LD)
```

## How it's built

**Server first, small client islands.** Every section renders on the server, so crawlers and visitors without JavaScript get the full content. Only interactive pieces are client components: the console, work explorer, skill popovers, ⌘K, nav controls, count-ups, clock, copy button, contact form and timeline progress. The islands don't share a React provider. They send typed `CustomEvent`s on `window` (`lib/events.ts`), so the stack map can filter the work section and the explorer can run a console scenario.

**Two reading modes without a re-render.** `ModeText` outputs both the Plain and the Engineering version of a passage, and CSS on `html[data-mode]` shows one of them. An inline script in `<head>` applies the saved mode before first paint. The page reads correctly before hydration and with storage blocked, and the switch never flashes.

**Design tokens in one place.** Colours are `--c-*` custom properties in `globals.css`, redefined under `.dark` and exposed to Tailwind through `@theme inline` (`bg-surface`, `text-ink`, `text-brand` and so on). Type is Bricolage Grotesque for display, Inter for body and JetBrains Mono for labels, all loaded with `next/font/google`. The accent runs from blue (`#3B5BFD`) to teal.

**Motion in CSS.** The site has no animation library. The hero entrance, console boot, diagram draw-in, marquee, ⌘K and the circular theme reveal (View Transitions API) are all CSS keyframes. The timeline fill is the one scroll-linked effect. Every animation has a static version under `prefers-reduced-motion`.

**Diagrams and icons are inline SVG.** They follow the theme and need no network requests. Tech logos come from named `simple-icons` imports, which are rendered once into an SVG sprite and referenced with `<use>`, so only the icons the site uses are bundled.

## SEO and accessibility

- One `h1` per page, server-rendered content, and both locales prerendered with `generateStaticParams`. Pages revalidate daily so "years of experience" and the © year stay current.
- Per-locale titles and descriptions, a canonical URL, and `en` / `es` / `x-default` hreflang on every route. Per-locale Open Graph and Twitter images, plus one per post. `ProfilePage` and `WebSite` JSON-LD on the home page, with one `Person` (`/#person`) that every post's `BlogPosting` points to.
- `sitemap.xml` (every route and post × two locales), `robots.txt` and `manifest.webmanifest` are App Router routes.
- Target WCAG 2.2 AA. Icon-only buttons are labelled and at least 24 × 24 px, the explorer follows the WAI-ARIA tabs pattern, ⌘K is a native `<dialog>` opened with `showModal()` (focus trap, Escape and focus return come from the browser), the console log is `aria-live="polite"`, and the page has a skip link.

## Deployment

Hosted on Vercel and deployed from `main`. Any host that runs Next.js 16 on Node 22 works.

Environment variables go in `.env.local` locally and in the Vercel project settings. Values never go in the repo.

| Variable                           | Required                                                                                                    | Default                             |
| ---------------------------------- | ----------------------------------------------------------------------------------------------------------- | ----------------------------------- |
| `RESEND_API_KEY`                   | Yes. Without it the form says it couldn't send and shows the email address instead.                         | none                                |
| `RESEND_API_URL`                   | Yes. Resend's send-email endpoint.                                                                          | none                                |
| `NEXT_PUBLIC_TURNSTILE_SITE_KEY`   | Yes in production. Without it no bot check is shown, and production refuses to send.                        | none                                |
| `NEXT_PUBLIC_TURNSTILE_SCRIPT_URL` | Yes in production. Cloudflare's Turnstile script with `?render=explicit`. Without it no bot check is shown. | none                                |
| `TURNSTILE_SECRET_KEY`             | Yes in production. Development skips the check when it's empty.                                             | none                                |
| `TURNSTILE_VERIFY_URL`             | Yes in production. Cloudflare's Turnstile siteverify endpoint.                                              | none                                |
| `CONTACT_TO_EMAIL`                 | No                                                                                                          | `personalInfo.email`                |
| `CONTACT_FROM_EMAIL`               | No. Set it once a domain is verified in Resend.                                                             | `Portfolio <onboarding@resend.dev>` |

`.env.example` lists every variable. Besides the contact form:

| Variable                                                       | Purpose                                                                                       |
| -------------------------------------------------------------- | --------------------------------------------------------------------------------------------- |
| `NEXT_PUBLIC_SITE_URL`                                         | Canonical origin for metadata, sitemap and JSON-LD. Defaults to the current Vercel URL.       |
| `NEXT_PUBLIC_BOOKING_URL`                                      | Booking link. Empty hides the booking buttons and falls back to email or the contact section. |
| `GOOGLE_SITE_VERIFICATION`, `BING_SITE_VERIFICATION`           | Optional ownership tags for Google Search Console and Bing Webmaster Tools.                   |
| `NEXT_PUBLIC_UMAMI_SCRIPT_URL`, `NEXT_PUBLIC_UMAMI_WEBSITE_ID` | Optional cookieless analytics, loaded on production deployments only.                         |

The contact form is checked on the server and protected by rate limiting and Cloudflare Turnstile.

## Contact

- Contact form: [zagham-portfolio.vercel.app/en/contact](https://zagham-portfolio.vercel.app/en/contact)
- LinkedIn: [linkedin.com/in/zagham-arif](https://www.linkedin.com/in/zagham-arif)
- GitHub: [github.com/Zagham-Arif](https://github.com/Zagham-Arif)
- Upwork: [upwork.com/freelancers/~01b58b210c60ff7195](https://www.upwork.com/freelancers/~01b58b210c60ff7195)
