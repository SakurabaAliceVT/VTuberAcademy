# 0003: Integrate the user-created server project

- Date: 2026-12-11 (JST)
- Status: adopted for the Codex-managed development branch

## Context

`origin/master` advanced to `99d93244` with the user's initial Express project under `server/`. The Codex branch already had an equivalent minimal API process under `apps/academy-server/`. Keeping both would create duplicate main-server packages. The user asked that their project path/configuration be respected when merging overlap.

## Decision

- Keep `server/` and the user's package name, repository metadata, Prettier files, and server-local ESLint configuration as the canonical main API package.
- Move the Codex liveness/error-boundary source and its tests into `server/src/`, and remove the duplicate `apps/academy-server/` package.
- Make `server/` a pnpm workspace member and use the repository's pnpm lockfile instead of the imported npm lockfile. Keep Vitest, which is the repository test specification, instead of the initial Jest setup.
- Do not carry the initial Prisma client/CLI dependencies into the active package. No schema or migration files were present in the initial project, and the approved architecture leaves ORM/migration selection open. Record Prisma as an unadopted initial candidate only; select the tooling in a separate reviewed task.
- Retain Ajv as an initial validation dependency, without claiming request validation is implemented.

## Consequences and limits

The main process remains a liveness/error-boundary shell; no database or ORM access is added. REST and polling remain the baseline. The package path in the architecture document now reflects the user-created `server/` layout. These changes do not alter formal business requirements.
