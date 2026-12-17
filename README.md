# neoz.lol — Beyond the Void

Neo’s bilingual personal portfolio and Discord bio. The site runs on Next.js App Router with TypeScript, Tailwind CSS, and a Three.js technology network. It fits on Vercel Hobby for personal use and requires no database.

## Tech stack

| Area | Libraries, tools, and services |
| --- | --- |
| App | Next.js App Router and React (including React DOM) render the portfolio. Node.js 26 and npm run the development and build scripts. TypeScript checks the app and its configuration. |
| Styling and fonts | Tailwind CSS and its PostCSS plugin handle styling. Fontsource bundles JetBrains Mono and Noto Sans JP locally. |
| Graphics and motion | Three.js and React Three Fiber render the interactive technology network. GSAP with ScrollTrigger animates section reveals, and Lenis handles smooth section navigation. |
| Icons and audio | Lucide React supplies interface icons, and Simple Icons supplies brand icons. The browser's Web Audio API drives the music visualizer. |
| Presence | Lanyard connects the site to Discord and exposes Spotify listening activity when Discord makes it available. |
| Checks and artwork | ESLint with Next.js rules checks the source. Playwright runs browser tests on Chromium, Firefox, and WebKit. The included Sharp command regenerates the social preview. |
| Deployment | Vercel hosts the site and can build branch previews from GitHub. |

## Run locally

Use Node.js 26 and npm. Copy `.env.example` to `.env.local` if you want to configure Discord before starting.

```sh
npm ci
npm run dev
```

Open [localhost:3000](http://localhost:3000). Use `npm.cmd` on Windows if PowerShell blocks the npm script shim.

```sh
npm run lint
npm run typecheck
npm run build
npx playwright install chromium firefox webkit
npm test
```

Playwright starts the production build on port 3123. The optional integration suite additionally starts a local fixture build. The [fixture instructions](tests/README.md) describe that suite.

## Customize

| File | What to edit |
| --- | --- |
| `src/config/site.ts` | Canonical domain, metadata, branding and feature flags |
| `src/config/profile.ts` | Name, official logo and avatar, bio, focus areas, skills, tools, and personal goals |
| `src/config/socials.ts` | Social URLs, email address, and phone number |
| `src/config/projects.ts` | Project images, status, detail pages, technology stack, GitHub and demo links |
| `src/config/music.ts` | Authorized tracks and artwork |
| `src/config/copy.ts` | English and Vietnamese interface copy |

Put replacement logo and avatar files under `public/`, and update their paths in profile config. The bundled logo reads ネオズ. The tab icon and About avatar both come from `public/images/logo.png`. Copy and use social links with HTTPS. Email uses `mailto:`, and phone links use `tel:`. Keep personal details and links blank until you want to publish them.

Place tracks you have permission to use in `public/audio/` and set each source to `/audio/<filename>`. Local sources support the Web Audio visualizer. The player appears at the end of About. Keep the track list empty to hide it. Playback begins with a user action. The Dynamic Island is disabled by default.

## Discord presence

1. Join the [Lanyard Discord server](https://discord.gg/lanyard) with the account you want to show.
2. The site defaults to Neo’s public Discord ID. To show a different account, enable Discord Developer Mode, copy the user ID, and set `NEXT_PUBLIC_DISCORD_USER_ID` in `.env.local` or the Vercel environment. Set it to an empty value to hide the card.
3. Restart local development or redeploy. Check `https://api.lanyard.rest/v1/users/<your-id>` for a successful response before verifying WebSocket activity in the site.

The ID is public and required only for Discord presence. The site uses the public Lanyard REST and WebSocket endpoints and requires no token. Discord activity and Spotify listening appear when Discord makes them available. [Lanyard API documentation](https://github.com/Phineas/lanyard#api-docs)

## Vercel preview and later launch

Use a personal Vercel Hobby project with the Next.js preset and Node.js 26.x. Connect a GitHub repository for branch previews, or deploy directly from local source with the CLI. Vercel requires the first deployment of a new project to use its Production environment. For an approved first deployment on an isolated generated URL, use `--prod --skip-domain` and keep `SITE_INDEXABLE` unset or false.

```sh
npx vercel login
npx vercel deploy --project neoz-lol --environment preview --verify
```

Reuse the project on later deployments. Verify the reported HTTPS URL, navigation, preview indexing metadata, and any enabled integrations. Add environment variables in the Preview scope before redeploying. [Vercel deployment environments](https://vercel.com/docs/deployments/environments)

For a later production launch, add `neoz.lol` in Vercel’s domain settings, apply the DNS records shown by that project, set `SITE_INDEXABLE=true` in Production, and deploy through the production branch. Verify HTTPS, the canonical link, `/robots.txt`, `/sitemap.xml` and the social image after cutover. The site keeps preview builds marked `noindex`. [Vercel custom-domain setup](https://vercel.com/docs/domains/set-up-custom-domain)

## Artwork

Three.js renders the Radiant Core with a geodesic shell, shader-driven crystal and particles, and a soft bloom pass. It responds to hover, drag, touch, and a pulse triggered by clicking the center or activating it with the keyboard. A static illustration appears when WebGL or motion is disabled.

The project thumbnail and social preview are screenshots of the homepage. Update `public/images/neoz-ticker-preview.webp` and the 1200 × 630 `public/images/social.webp` when changing the hero artwork.
