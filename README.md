<p align="center">
  <img src="docs/banner.svg" alt="flashcastr: Space Invader flashes, cast to Farcaster" width="100%">
</p>

<p align="center">
  <a href="https://github.com/gitpancake/flashcastr/actions/workflows/ci.yml"><img src="https://github.com/gitpancake/flashcastr/actions/workflows/ci.yml/badge.svg?branch=main" alt="ci"></a>
  <a href="https://github.com/gitpancake/flashcastr/releases"><img src="https://img.shields.io/github/v/release/gitpancake/flashcastr?sort=semver&label=version" alt="version"></a>
  <img src="https://img.shields.io/badge/node-22-blue" alt="Node 22">
  <a href="LICENSE"><img src="https://img.shields.io/github/license/gitpancake/flashcastr" alt="MIT licence"></a>
</p>

See every Space Invader flash. Cast your own to Farcaster.

In the FlashInvaders game, players photograph street mosaics by the artist Invader. Each photo is a "flash". Flashcastr shows those flashes in a live feed, and posts yours to your Farcaster account when you link your player name.

This repo is the web app at [flashcastr.app](https://flashcastr.app). It also runs as a Farcaster mini app. The backend lives in [flashcastr.services](https://github.com/gitpancake/flashcastr.services).

- **A feed of every flash.** Filter by city, search, scroll forever.
- **Auto-cast.** Link your player name once. New flashes are cast for you.
- **A leaderboard.** Sort players by flashes or by cities.
- **Your progress.** A 365-day heatmap, daily counts and badges.
- **Keyboard first.** One key per tab, and a command palette on Cmd/Ctrl+K.

**Contents:** [Quick start](#quick-start) · [Pages](#pages) · [How it works](#how-it-works) · [Environment variables](#environment-variables) · [Scripts](#scripts) · [Releases](#releases) · [Deployment](#deployment) · [Contributing](#contributing)

## Quick start

You need Node 22 and a Flashcastr API to point at. To run one locally, follow the quick start in [flashcastr.services](https://github.com/gitpancake/flashcastr.services). It serves the API on port 4000.

```sh
git clone https://github.com/gitpancake/flashcastr.git
cd flashcastr
npm install
cp .env.example .env
```

Fill in `.env`. See [Environment variables](#environment-variables) for what each one does. Then:

```sh
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

The production API only accepts browser calls from `flashcastr.app`, so a local app cannot use it.

## Pages

| Route | Key | What it shows |
| --- | --- | --- |
| `/` | `F` | The feed. `?search=` narrows it. |
| `/global` | `G` | Every flash from every player. `?city=` filters by city. |
| `/leaderboard` | `L` | Players ranked by flashes or cities. `?sort=` picks which. |
| `/progress` | `P` | Your heatmap and daily counts. `?range=` sets the day list. Needs sign-in. |
| `/achievements` | `A` | Your badges. Needs sign-in. |
| `/flash/[id]` | | One flash. |
| `/profile/[fid]` | | One player. |
| `/profile` | | Your own profile: link a player name, turn auto-cast on or off, delete your account. |

Press Cmd/Ctrl+K anywhere to jump to a tab, a city or a player.

## How it works

```mermaid
flowchart LR
    user["Browser or<br/>Farcaster mini app"] --> app["Next.js app<br/>on Vercel"]
    user -->|GraphQL reads| api["Flashcastr API<br/>flashcastr.services"]
    app -->|"writes, with the API key"| api
    app -->|"user lookups"| neynar[Neynar]
    api --> db[(Postgres)]
```

1. Pages read flashes straight from the Flashcastr GraphQL API. React Query caches them and pages through the feed.
2. Sign-in is Farcaster. Inside a mini app the host signs you in. In a plain browser you approve the sign-in in your Farcaster app. NextAuth keeps the session.
3. Changes to your account go through this app's own API routes. They check your session, then call the Flashcastr API with a secret key the browser never sees.
4. The app does not fetch flashes from the game or cast them. The backend does both.

Flash images come from the API as an `image_url`. The app never builds an image URL itself. A flash with no image shows a placeholder.

| Folder | Job |
| --- | --- |
| `src/app/` | Routes. The five tabs live under `(tabs)`. API routes live under `api/`. |
| `src/components/atom/` | Small pieces: header, loaders, skeletons. |
| `src/components/molecule/` | One feature each: feed, leaderboard, heatmap, badges. |
| `src/components/organism/` | Whole pages and the tab shell. |
| `src/components/ui/` | Dialog and dropdown menu, built on Radix. |
| `src/hooks/` | React Query hooks for the API. |
| `src/lib/api.flashcastr.app/` | The GraphQL client. |
| `src/lib/` | Everything else: tabs, badges, fuzzy search, sign-in, Sentry options. |

The stack is Next.js 16, React 19, TypeScript, Tailwind CSS 4, React Query 5 and NextAuth.

## Environment variables

`.env.example` lists every variable. Copy it to `.env`.

**Required**

| Variable | What it is |
| --- | --- |
| `NEXT_PUBLIC_FLASHCASTR_API_URL` | The Flashcastr API. `http://localhost:4000` for a local one. |
| `FLASHCASTR_API_KEY` | The API key for account changes. It must match `API_KEY` on the API. |
| `NEYNAR_API_KEY` | A Neynar key, from [neynar.com](https://neynar.com). |
| `NEYNAR_CLIENT_ID` | The Neynar client ID, from the same dashboard. |
| `NEXTAUTH_URL` | The app's public URL. `http://localhost:3000` locally. |
| `NEXTAUTH_SECRET` | The session signing secret. Make one with `openssl rand -base64 32`. |
| `NEXT_PUBLIC_URL` | The same public URL as `NEXTAUTH_URL`. |
| `NEXT_PUBLIC_FRAME_NAME` | The mini app's name. |
| `NEXT_PUBLIC_FRAME_DESCRIPTION` | The mini app's description. |
| `NEXT_PUBLIC_FRAME_BUTTON_TEXT` | The text on the mini app's launch button. |

**Optional**

| Variable | What it is |
| --- | --- |
| `OPTIMISM_RPC_URL` | A private Optimism RPC for checking sign-in signatures. Without it the app uses the public one, which is rate limited. |
| `NEXT_PUBLIC_SENTRY_DSN` | Where errors go. Without it nothing is sent. |
| `SENTRY_AUTH_TOKEN` | Uploads source maps at build time so production stack traces are readable. The build passes without it. |
| `FRAME_METADATA` | A pre-signed mini app manifest. Without it the app signs one from `SEED_PHRASE` and `FID`. |
| `SEED_PHRASE`, `FID` | Used to sign the mini app manifest. Never commit them. |

## Scripts

| Command | What it does |
| --- | --- |
| `npm run dev` | Starts the dev server. |
| `npm run build` | Builds for production. |
| `npm start` | Serves the production build. |
| `npm run lint` | Runs ESLint. |
| `npm run typecheck` | Runs `tsc --noEmit`. |
| `npm test` | Runs the tests once with Vitest. |

A pre-commit hook runs lint and typecheck. CI runs lint, typecheck and the tests on every push and pull request, in `.github/workflows/ci.yml`.

## Releases

Versions follow [semantic versioning](https://semver.org/). The version in `package.json` is the source of truth.

To cut a release:

1. On a branch, run `npm version minor --no-git-tag-version`. Use `patch` for fixes and `major` for breaking changes.
2. Open a pull request with that change and merge it.

When the new version lands on `main` and CI passes, the workflow creates the `v1.2.3` tag and a GitHub release. The release notes list every pull request merged since the last release. If the version did not change, nothing happens.

A release is a named point in history. It does not gate deploys: every push to `main` goes live, whether or not it is a release.

All releases are on the [releases page](https://github.com/gitpancake/flashcastr/releases).

## Deployment

The app runs on Vercel. Every push to `main` deploys to production. Other branches do not deploy, so pull requests get no preview.

`flashcastr.app` is the main host, and `www` redirects to it. The Farcaster manifest is signed for that host, so keep it the primary one.

## Contributing

Pull requests are welcome. Branch from `main`, keep each pull request to one change, and make sure `npm run lint`, `npm run typecheck` and `npm test` pass.

Found a bug? Open an [issue](https://github.com/gitpancake/flashcastr/issues).

## Licence

MIT. See [`LICENSE`](LICENSE).
