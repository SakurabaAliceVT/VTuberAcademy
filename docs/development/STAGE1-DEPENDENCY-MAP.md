# Stage 1 execution split while T31/T32 remain open

更新日: 2026-12-11 (JST)

## Rule

Formal TASKS.md Stage 1 remains dependent on Stage 0 as a whole, and T31/T32 remain release-blocking mandatory real-device checks. To continue useful work, this progress record divides Stage 1 into independently verifiable slices. Completing a slice does not mark Stage 1, T31, T32, or a dependent feature complete. No formal requirements or design behavior are changed by this split.

## T31/T32 dependency map

| Required real-device check | Directly affected components/features | Held until evidence | Safe work that can continue now |
|---|---|---|---|
| T31: OneComme SDK permissions/events, lifecycle, packaging/runtime, local storage/SQLite/key protection, service policies and provider OAuth | OneComme SDK adapter, plugin loader/packaging, comment and membership event normalization, name transformation adapter, local credentials and settings, SQLite driver, admission/cancel/withdrawal/birthday/photo/card triggers, platform identity/login adapters | Final SDK adapter and package format; real event permissions/normalization; production local store/key mechanism; provider OAuth declarations, scopes, IDs, approvals and live callbacks | TypeScript workspace, API services, OpenAPI/REST contract, pure domain logic, test fakes/ports; provider-neutral OAuth state/PKCE logic after its contract is specified, without claiming a provider flow works |
| T32: Local-system ↔ OBS browser source/custom dock boundary and transport | Plugin-hosted local HTTP server, browser-source/dock clients, local bind/port/auth/Origin and control/display separation, overlay/permit/card queues, ACK/reconnect, any WebSocket endpoint | Real plugin-host capability and OBS CEF/dock behavior; final local security/transport settings; any express-ws endpoint and its necessity | REST handlers and polling state contracts; queue/state-machine domain logic; fake transport tests; server-side APIs and generator polling |

T31/T32 are also release gates for every affected feature even if mocks pass. A mock establishes only the code behavior against that test double. It does not establish OneComme or OBS compatibility, permissions, legal approval, storage ACLs, provider approval, or production readiness.

## Stage 1 status

| Slice | State | Notes |
|---|---|---|
| 1A: pnpm workspace, strict TypeScript, Express process shells, CI/typecheck/lint/test/build | APPROVED at `827e4d2` | `pnpm verify` passes. Contains only process liveness endpoints; no business APIs or DB access. Liveness tests are in-process tests, not external integration evidence |
| 1B: shared REST/OpenAPI error contract and Express error boundary | APPROVED at `a1a8255` | No OneComme/OBS dependency. No business endpoint or external adapter is claimed complete |
| 1C: Nuxt admin/public app shells | APPROVED at `7eaf5a2` | Shell pages only; no business flows, authentication, authorization, or API integration. Nuxt typecheck/build are local framework checks |
| 1D: Compose for PostgreSQL ×2 and S3-compatible service | Implemented in local candidate; config validation passed; service start unverified; review pending | `docker compose config --quiet` passes. Docker Engine was unavailable for `up --wait`; no live service result is claimed. ORM/migration and production object storage remain undecided |
| 1E: plugin SDK adapter/loader/store/OBS local transport | Waiting on T31/T32 evidence | Interface design and fake implementations can be separate, but must not claim integration success |

## Verification evidence by slice

Stage 1B uses in-process Supertest with Express app factories. These local HTTP handler unit tests use no external-system mock and no live database, OneComme SDK, OBS, OAuth, or event source; they are not T31/T32 evidence. Stage 1C uses Nuxt typecheck, Vue lint, and production builds to verify the local application shells. These framework checks also establish no external integration capability and are not T31/T32 evidence.

## Current slice environment

- Node.js v24.21.0, pnpm 11.25.0. The workspace is pinned to the Node 24 LTS line; OneComme's embedded runtime compatibility is still a T31 question.
- `pnpm-workspace.yaml` permits the `esbuild` build script because Vitest requires its binary. Other dependency build scripts remain denied by pnpm policy.

## Next work

1. Stage 1A–1C are approved; proceed to the next independent Stage 1 slice (1D).
2. Proceed with 1D next, one task/review cycle at a time, maintaining explicit mock-only status.
3. Keep 1E and affected feature acceptance pending until T31/T32 evidence is available.
4. Do not mark Stage 1 complete or clear release gates based on scaffolding or mocks.

Stage 1D uses SeaweedFS only as a single-node S3-compatible local development service. The rationale and limits are in `docs/decisions/0002-local-s3-development-service.md`; this does not fix a production provider or change formal requirements.
