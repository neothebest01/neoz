# neoz.lol — Beyond the Void

Neo’s bilingual personal portfolio and Discord bio. The site runs on Next.js App Router with TypeScript, Tailwind CSS, and a Three.js black hole scene. It fits on Vercel Hobby for personal use and requires no database.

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
| `src/config/site.ts` | Canonical domain, metadata, hero artwork and feature flags |
| `src/config/profile.ts` | Name, official logo and avatar, bio, username, interests and technology stack |
| `src/config/socials.ts` | Social URLs and Discord or email handles. For Email use a `mailto:` URL and set the address in `handle` for the Copy button. |
| `src/config/projects.ts` | Project cards, categories, images, stack, statuses and real URLs |
| `src/config/music.ts` | Authorized tracks and artwork |
| `src/config/copy.ts` | English and Vietnamese interface copy |

Put replacement logo and avatar files under `public/`, and update their paths in profile config. The bundled logo reads ネオズ. The bundled avatar and project graphics are placeholders. Copy and use social links with HTTPS. Email also accepts `mailto:`. Keep personal details and links blank until you want to publish them.

Place tracks you have permission to use in `public/audio/` and set each source to `/audio/<filename>`. Local sources support the Web Audio visualizer. Keep the track list empty to hide the player. Playback begins with a user action. The Dynamic Island is disabled by default.

## Discord presence

1. Join the [Lanyard Discord server](https://discord.gg/lanyard) with the account you want to show.
2. Enable Developer Mode in Discord and copy your user ID. Set it as `NEXT_PUBLIC_DISCORD_USER_ID` in `.env.local` and in the Vercel Preview environment.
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

The interactive black hole is drawn in GLSL in `src/shaders/black-hole.ts`. Its rings, disk, stars, and particles are computed from screen coordinates. The static fallback is drawn in `public/images/black-hole.svg` and also provides the artwork for the social preview.

Regenerate the WebP social preview after updating the fallback SVG.

```sh
node -e "require('sharp')('public/images/black-hole.svg').resize(1200,630).webp({quality:88}).toFile('public/images/social.webp')"
```
