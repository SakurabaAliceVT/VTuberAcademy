# VTuberAcademy

TypeScript monorepo for the multi-academy service. The main Express process is under `server/`; the name generator and Nuxt applications remain under `apps/`. These are still minimal scaffolds: no business API, database integration, OneComme adapter, or OBS transport is implemented yet.

## Prerequisites

- Node.js 24.x
- pnpm 11.25.0 (Corepack can activate the version pinned by `packageManager`)

## Local setup

```sh
corepack enable
corepack prepare pnpm@11.25.0 --activate
pnpm install --frozen-lockfile
pnpm verify
```

Run the API process skeletons in separate terminals:

```sh
pnpm --filter @sakurabaalicevt/vtuberacademy dev
pnpm --filter @vtuber-academy/name-generator dev
```

Both expose only a process liveness endpoint at `/healthz`. It does not report database or dependency readiness and must not be treated as a production readiness check.

## Scope and verification status

This scaffold can be built and tested without OBS, OneComme, OAuth providers, PostgreSQL, or SQLite. The tests exercise only the Express liveness handlers. T31 (SDK, policy, storage, OAuth) and T32 (OBS communication boundary and local transport) remain mandatory, uncompleted release gates. Plugin adapters and OBS local transport are intentionally not included in this initial slice.
