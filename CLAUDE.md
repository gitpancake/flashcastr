# Flashcastr

Flashcastr is the frontend web app for the Flash Invaders broadcasting system. Users can browse global flash feeds, view personal feeds, track progress, and manage their Farcaster-connected accounts.

## Tech Stack

- **Framework**: Next.js 16 (App Router) + React 19 + TypeScript
- **Styling**: Tailwind CSS 4 (CSS-first config in `globals.css`) with retro terminal/pixel aesthetic (Space Invaders font)
- **Data Fetching**: @tanstack/react-query 5 (infinite queries for pagination)
- **API**: GraphQL via axios POST to `NEXT_PUBLIC_FLASHCASTR_API_URL`
- **Auth**: next-auth with Neynar/Farcaster integration
- **Web3**: viem + wagmi for wallet/Farcaster frame support
- **Farcaster Frames**: @farcaster/frame-node, frame-sdk, frame-wagmi-connector
- **Dates**: date-fns
- **Deployment**: Vercel (`vercel.json` runs `next build`). Only `main` deploys (`git.deploymentEnabled`: `main` true, `**` false). PRs get no Vercel preview or check, so a missing Vercel check is not a build failure. Build verdict = the production deploy after merge, plus a local `next build` in the cockpit when wanted. Lanes do not run `next build`. Don't use an Ignored Build Step: cancelled builds still count toward the Hobby 100/day limit.
- **Canonical host**: the apex, `flashcastr.app`; `www` 308s to it. The Farcaster manifest signature, `NEXT_PUBLIC_URL` and `NEXTAUTH_URL` all name the apex, so don't make `www` primary in Vercel.

## Project Structure

```
src/
  app/                    # Next.js App Router pages
    api/                  # API routes (auth, neynar callbacks)
    flash/[id]/           # Individual flash detail page
    profile/[fid]/        # User profile page
  components/
    atom/                 # Header, Footer, ErrorBoundary
    molecule/             # GlobalFlashes, Feed, Leaderboard, Progress, etc.
    organism/             # (tabs) layout + TabsShell, Setup, UserProfile
    providers/            # Context providers (Frame)
  hooks/
    api.flashcastr.app/  # React Query hooks for API data fetching
  lib/
    api.flashcastr.app/   # API client classes (BaseApi, GlobalFlashesApi, FlashesApi, UsersApi)
    help/                 # Utilities: formatTimeAgo
    neynar/               # Farcaster/Neynar SDK integration
    constants.ts          # FETCH limits, feature flags
    badges.ts
```

## Key Files

| File | Purpose |
|------|---------|
| `src/lib/api.flashcastr.app/base.ts` | Base axios client (reads `NEXT_PUBLIC_FLASHCASTR_API_URL`) |
| `src/lib/api.flashcastr.app/globalFlashes.ts` | GlobalFlashesApi + UnifiedFlashesApi classes |
| `src/components/molecule/GlobalFlashes.tsx` | Global flash feed with infinite scroll + city filtering |
| `src/components/molecule/Feed.tsx` | Personal flash feed (authed user) |
| `src/components/molecule/Leaderboard.tsx` | Player leaderboard (sortable by flashes/cities) |
| `src/components/molecule/Progress.tsx` | User progress: 365-day heatmap (`HeatmapCalendar`, grid math in `src/lib/heatmap.ts`), day list by range (7/14/30), stepped count-up stats (`useCountUp`) |
| `src/app/(tabs)/layout.tsx` + `src/components/organism/TabsShell.tsx` | Shared nav, banners, search, shortcuts; each tab is a route under `(tabs)` |
| `src/lib/tabs.ts` | Single nav table (id, href, key, requiresUser); feeds tab bar, key bindings and palette hints |
| `src/components/organism/CommandPalette.tsx` | Cmd/Ctrl+K palette: tabs, cities, players (`searchFlashesPlayers`), actions; scoring in `src/lib/fuzzy.ts` |
| `src/hooks/useUrlParam.ts` | URL-backed state for `?city=`, `?sort=`, `?range=` |
| `src/lib/relaySignIn.ts` | Browser Farcaster sign-in over the relay; `frameHost.ts` loads it with `import()` so auth crypto stays off page load |
| `src/lib/frameHost.ts` | Mini app and browser host actions. Get the mini app SDK through `loadMiniAppSdk()`; client code imports it only as a type, so plain browsers never download it |
| `src/lib/help/formatTimeAgo.ts` | Time display: "JUST NOW", "5M AGO", "3 HR AGO", "YESTERDAY", "7 DAYS AGO" |
| `src/lib/constants.ts` | FETCH.LIMIT=20 |

## Commands

```bash
npm run dev           # Start dev server
npm run build         # Production build
npm run typecheck     # tsc --noEmit
npm run lint          # ESLint
```

## Environment Variables

| Variable | Required | Description |
|----------|----------|-------------|
| `NEXT_PUBLIC_FLASHCASTR_API_URL` | Yes | Backend GraphQL API URL (e.g., `https://api.flashcastr.app`) |
| `NEYNAR_API_KEY` | Yes | Neynar API key for Farcaster |
| `NEYNAR_CLIENT_ID` | Yes | Neynar client ID |
| `NEXTAUTH_URL` | Yes | NextAuth base URL |
| `NEXTAUTH_SECRET` | Yes | NextAuth secret |
| `FLASHCASTR_API_KEY` | Yes | API key sent as `X-API-KEY` header |
| `OPTIMISM_RPC_URL` | No | Private Optimism RPC for sign-in verification; unset uses the rate-limited public RPC |
| `NEXT_PUBLIC_SENTRY_DSN` | No | Sentry DSN (`henry-7d/flashcastr`); unset disables Sentry |
| `SENTRY_AUTH_TOKEN` | No | Source map upload at build; unset still builds, but prod stack traces stay minified |

## Data Flow

1. **Global Flashes**: `GlobalFlashesApi.getGlobalFlashes()` → GraphQL `globalFlashes` query → backend returns from `flashes` table ordered by `timestamp DESC`
2. **Personal Feed**: `FlashesApi.getFlashes()` → GraphQL `flashes` query → joins `flashcastr_flashes` + `flashes` tables
3. **Timestamps**: API returns Unix seconds as strings → frontend parses with `parseInt()` → `fromUnixTime()` → `formatTimeAgo()`

## Path Alias

`~/` maps to `./src/` (configured in tsconfig.json)

## Telemetry

- Sentry options live in `src/lib/sentryOptions.ts`, shared by `src/instrumentation-client.ts`, `src/sentry.server.config.ts` and `src/sentry.edge.config.ts`. Traces sample 1.0 outside production, 0.1 in production; the pageload spans carry LCP/INP per route.
- No user info (IP) and no HTTP bodies are collected (`dataCollection`). Error boundaries report through `useReportBoundaryError`, which skips errors carrying a `digest`: those came from the server and `onRequestError` already sent them.
- `withApiGuard` reports caught errors with `tags.route` = request path. Unguarded routes and server components reach Sentry through `onRequestError` in `src/instrumentation.ts`.
- Vercel Speed Insights (`<SpeedInsights />` in the root layout) shows only the Real Experience Score on Hobby; per-metric vitals need Speed Insights Plus (Pro plan).
- `src/proxy.ts` answers HEAD on `/flash/:id` and `/profile/:id` with an empty 200. Both routes stream, so a HEAD response completes before `loadFlash` returns; Vercel then suspends the function, the 8000ms axios timer expires, and the next request reports a false timeout (FLASHCASTR-2).
- Check arrival: `sentry issue list henry-7d/flashcastr --query "<message>" --period 1h`.

## CI and releases

- CI is `.github/workflows/ci.yml`: `npm ci`, lint, typecheck, test on every push and pull request.
- Its `release` job runs on `main` after `verify` passes. It reads `version` from `package.json` and, if no `v<version>` release exists, creates the tag and a GitHub release with generated notes. A release is cut by merging a PR that bumps the version (`npm version <patch|minor|major> --no-git-tag-version`). Never push a tag by hand.
- Releases do not gate deploys: Vercel still deploys every push to `main`.
- The README opens with `docs/banner.svg`. Its version badge reads the newest GitHub release.

## Pre-commit

Husky runs `npm run lint && npm run typecheck` on pre-commit. It does not run `next build`: Next 16 dropped `--no-lint`, and a full build per commit is too heavy.

## UI Kit

- Tokens live in `globals.css` (HSL vars + the Tailwind 4 `@theme` block): `foreground`, `muted`, `accent`, `danger`, `warning`, `surface`, `surface-raised`, `border`, `border-strong`. No raw palette colours, no `text-[Npx]` (use `text-2xs` 11px floor … `text-lg`), no `duration-NNN` (use `duration-fast` / `duration-base`).
- Body is monospace. `font-pixel` is for the logo, headings, numerals and tab labels only.
- Overlays use `components/ui/dialog.tsx` (Radix Dialog); menus use `components/ui/dropdown-menu.tsx`. Active tab and segmented controls use `SlidingMarker` with the `SPRING` from `lib/motion.ts`; motion features load lazily via `LazyMotion`.
- Icons come from `lucide-react`.
