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
| 1A: pnpm workspace, strict TypeScript, Express process shells, CI/typecheck/lint/test/build | APPROVED at `827e4d2` | Main Express shell is consolidated under the user-created `server/` path. It contains only liveness/error-boundary endpoints; no business API or DB access. Liveness tests are in-process tests, not external integration evidence |
| 1B: shared REST/OpenAPI error contract and Express error boundary | APPROVED at `a1a8255` | No OneComme/OBS dependency. No business endpoint or external adapter is claimed complete |
| 1B.1: reusable Ajv JSON-body validation and malformed-JSON mapping | Implemented locally; independent review pending | Verifies schemas at the Express boundary and returns safe 400 contracts for invalid JSON/schema. No production business route is wired yet. Independent of T31/T32; tests use an in-process route and contain synthetic values only |
| 1C: Nuxt admin/public app shells | APPROVED at `7eaf5a2` | Shell pages only; no business flows, authentication, authorization, or API integration. Nuxt typecheck/build are local framework checks |
| 1D: Compose for PostgreSQL ×2 and S3-compatible service | APPROVED at `eaaf234`; Compose config validated; service start unverified | `docker compose config --quiet` passes. Docker Engine was unavailable for `up --wait`; no live service result is claimed. ORM/migration and production object storage remain undecided |
| 1E-a.1: pure display-queue state and persistence port with in-memory fake | APPROVED at `d09c9e0`; T24 partial local tests only | Covers FIFO, independent permit/card queues, active redelivery, matched/idempotent ACK, pending-only clear, and serialized fake-store updates. Does not implement SQLite persistence, OneComme SDK, OBS transport, or a real adapter |
| 1E-a.2: requirement-level OneComme event and OBS local-transport ports | APPROVED at `4eada02` | TypeScript ports distinguish normalized OneComme events, local business handler, main-server REST/polling, plugin-local persistence, browser source, and custom dock. No concrete SDK or OBS transport is implemented. SDK payload/lifecycle and OBS/CEF/host behavior remain unknown. Ports are protocol-neutral; REST/polling remains the baseline; no WebSocket is added |
| 1E-b: OneComme SDK, local store, OAuth and OBS host/transport integration | Waiting on T31/T32 evidence | Real adapter implementation and acceptance are blocked by corresponding evidence; WebSocket remains optional and REST/polling is retained |

## Verification evidence by slice

Stage 1B uses in-process Supertest with Express app factories. These local HTTP handler unit tests use no external-system mock and no live database, OneComme SDK, OBS, OAuth, or event source; they are not T31/T32 evidence. Stage 1C uses Nuxt typecheck, Vue lint, and production builds to verify the local application shells. These framework checks also establish no external integration capability and are not T31/T32 evidence.

Stage 1E-a.1 tests the queue state machine with an in-memory `DisplayQueueStore` fake. This verifies domain behavior against the test double only; it does not verify SQLite persistence, plugin lifecycle, SDK events, OBS/browser transport, or T31/T32.

Stage 1E-a.2 queue tests continue to use the in-memory fake. Save-failure behavior is simulated before the fake commits its snapshot; reconnect restoration means constructing a new service over the same in-memory store, not process restart or SQLite durability. Queue isolation, invalid/cross-queue ACKs, active retention, and concurrent idempotence are domain checks only. SQLite transaction durability, crash recovery, and real disconnect/reconnect are still pending T31/T32/device evidence.

The normalized OneComme event, main-server REST/polling, local persistence (existing `DisplayQueueStore`), browser-source, and custom-dock responsibilities are represented by TypeScript ports only. No concrete SDK, network transport, SQLite adapter, OBS adapter, or `express-ws` endpoint is claimed implemented.

## Current slice environment

- Node.js v24.21.0, pnpm 11.25.0. The workspace is pinned to the Node 24 LTS line; OneComme's embedded runtime compatibility is still a T31 question.
- `pnpm-workspace.yaml` permits the `esbuild` build script because Vitest requires its binary. Other dependency build scripts remain denied by pnpm policy.

## Next work

1. Stage 1A–1D and 1E-a.1–1E-a.2 are approved in independent slices; 1B.1 is under review. 1E-b remains blocked only for its corresponding T31/T32-bound real adapters and acceptance.
2. Keep 1E-b and affected feature acceptance pending until corresponding T31/T32 evidence is available.
3. Wire body validation into each business route as it is added; do not claim existing business routes are covered.
4. Maintain explicit mock-only status; never treat fake or local Compose validation as external integration evidence.
5. Do not mark Stage 1 complete or clear release gates based on scaffolding or mocks.

Stage 1D uses SeaweedFS only as a single-node S3-compatible local development service. The rationale and limits are in `docs/decisions/0002-local-s3-development-service.md`; this does not fix a production provider or change formal requirements.
