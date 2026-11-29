# Squeeze 💪

Guided Kegel squeeze exercises with a daily schedule, built mobile-first.

**Live at <https://squeeze.porfirio.dev>**

Built with [Nuxt 4](https://nuxt.com), [DaisyUI 5](https://daisyui.com) + [Tailwind CSS 4](https://tailwindcss.com), and deployed to [Cloudflare Workers](https://developers.cloudflare.com/workers/) with a [D1](https://developers.cloudflare.com/d1/) database.

The toolchain is [Vite+](https://viteplus.dev): `vite` is overridden to `@voidzero-dev/vite-plus-core` (Rolldown-powered Vite 8) in `pnpm-workspace.yaml`, so Nuxt dev/build run on the Vite+ core, and linting/formatting/testing go through the single `vp` CLI (Oxlint, Oxfmt, Vitest) configured in `vite.config.ts`. No ESLint or Prettier. Packages are managed with [pnpm](https://pnpm.io) (pinned via the `packageManager` field + Corepack): `vp install` wraps `pnpm install`, and scripts run via `vpr <script>` (`vp run`) with caching. The Node.js version is pinned in `.nvmrc` to `24.22.1` — the LTS version Cloudflare's Workers Builds image ships by default (it preinstalls 22.23.4 and 24.22.1). Locally the global Vite+ CLI manages it (`vp env` shims read `.nvmrc` and auto-install the version; change it with `vp env pin --target nvmrc <version>`), and Workers Builds reads `.nvmrc` automatically, so local and CI builds use the exact same Node version.

## Features

- **Email/password auth** — PBKDF2-hashed passwords (Web Crypto), D1-backed sessions, httpOnly cookies. No third-party auth dependency.
- **Daily schedule** — multiple sessions per day with configurable times, squeeze/relax durations, reps and sets.
- **Guided exercise** — a big-timer player that walks you through squeezes, relaxes, sets and rests, and logs what you completed.
- **History & streaks** — every session is stored in D1 and shown with stats.

## Local development

```bash
corepack enable            # once per machine: activates the pinned pnpm
vp install                 # wraps `pnpm install`
vpr db:migrate:local       # apply D1 migrations to the local dev database (vpr = vp run)
vpr dev                    # http://localhost:3000
vpr check                  # vp check: Oxfmt + Oxlint in one command
vpr lint                   # vp lint (Oxlint); vpr lint:fix autofixes
vpr fmt                    # vp fmt (Oxfmt); vpr fmt:check verifies
vpr test                   # vp test (Vitest)
vpr typecheck              # vue-tsc via nuxt typecheck
```

Local Cloudflare bindings (D1) are emulated by [`nitro-cloudflare-dev`](https://www.npmjs.com/package/nitro-cloudflare-dev) via the Wrangler platform proxy, using the bindings in `wrangler.jsonc`.

## Deployment

Deploys are handled by [Workers Builds](https://developers.cloudflare.com/workers/ci-cd/builds/) (the Cloudflare GitHub integration):

- Pushes to `main` build and deploy to production at [squeeze.porfirio.dev](https://squeeze.porfirio.dev). D1 migrations run as part of the deploy command.
- Pull requests get a [Preview](https://developers.cloudflare.com/workers/previews/) with an isolated D1 database (`squeeze-db-preview`), and the preview URL is posted as a comment on the PR automatically.

Manual deploys from a machine with `CLOUDFLARE_API_TOKEN` (or `wrangler login`) are still possible:

```bash
vpr db:migrate   # apply migrations to the remote D1 database
vpr deploy       # nuxt build + wrangler deploy
```

## Project structure

- `app/` — Nuxt 4 app directory (pages, layouts, composables, middleware)
- `server/api/` — API routes (`auth`, `schedule`, `exercise-logs`)
- `server/database/migrations/` — D1 migrations
- `server/utils/` — D1 access + auth helpers
- `vite.config.ts` — Vite+ config (`lint`/`fmt`/`staged` blocks for `vp`)
- `.nvmrc` — Node.js 24.22.1 pin (read by `vp env` and by Cloudflare Workers Builds)
- `pnpm-workspace.yaml` — pnpm config: `vite` override to the Vite+ core, `allowBuilds`, `runtimeOnFail`/`pmOnFail`
- `wrangler.jsonc` — Cloudflare Workers config (D1 binding, custom domain)
