# 0005: PostgreSQL data-access and migration tooling

- Date: 2026-12-11 (JST)
- Status: proposed for independent review; do not treat the implementation as started
- Scope: main academy server and name-generator PostgreSQL databases only

## Decision

Adopt **Drizzle ORM 0.45.4 + Drizzle Kit 0.31.11 + node-postgres (`pg`) 8.23.1** for the two PostgreSQL services. Pin exact versions and use only the stable release lines. Drizzle ORM 1.0 and Drizzle Kit 1.0 are Release Candidates and are excluded from production adoption.

Keep TypeScript schemas and reviewed SQL migration files together. Use Drizzle's typed schema/query API for ordinary reads and writes. Use parameterized PostgreSQL SQL inside Drizzle transactions for explicit lock ordering, `FOR UPDATE [SKIP LOCKED]`, deferred constraints, and other database-specific behavior. The migration SQL committed to Git is the deployable DDL; generated migrations must be reviewed and may be amended with SQL for features not represented by the TypeScript schema.

This does **not** select an ORM or SQLite driver for the OneComme plugin's local database. That choice remains separate until T31 verifies the plugin runtime, packaging, SQLite library availability, storage permissions, and key protection. T31/T32 remain release gates.

## Why Drizzle

- It is the user's first candidate and supports TypeScript schema inference while retaining visible PostgreSQL SQL and an escape hatch for the locking algorithms this project needs.
- A local TypeScript/migration-generation spike verified composite foreign keys, a partial unique index, transaction-scoped ordered row locks, and `SKIP LOCKED` queue claiming at compile/schema-generation level. The emitted SQL includes tenant-scoped composite FKs and a `WHERE status = 'PENDING'` unique index.
- The stable lines are available (`drizzle-orm` 0.45.4, `drizzle-kit` 0.31.11); their 1.0 Release Candidate lines were excluded. Drizzle ORM uses Apache-2.0, Drizzle Kit uses MIT, and the `pg` driver uses MIT.
- The measured independent production dependency closure is materially smaller than Prisma 7 and still provides typed table/query definitions. Kysely and direct SQL are smaller, but need more manually maintained row types or typed query interfaces.
- Drizzle Kit generates reviewable SQL and records applied migrations. It does not provide an automatic generated down migration. Use additive/forward-fix migrations as the normal recovery path; a separately reviewed compensating migration or PostgreSQL PITR is required for rollback/recovery. Never treat a code-level reverse function as a substitute for a restore test.

## Comparison

Versions and package metadata were checked against the npm registry on 2026-12-11. Stable versions only are compared for adoption; RC/Beta/Early Access versions are not eligible.

| Option | Stable status / license | PostgreSQL / SQLite | Type safety and SQL control | Transactions, locks, constraints | Migrations and recovery | Runtime and deployment footprint (measured) |
|---|---|---|---|---|---|---|
| **Drizzle ORM + Drizzle Kit + `pg`** | ORM 0.45.4 and Kit 0.31.11 are stable; 1.0 is RC. Apache-2.0 / MIT | Native PostgreSQL and SQLite dialects. SQLite driver selection is deferred to T31. | Strong inferred schema/query types; SQL-like builder and parameterized `sql` escape hatch. | Transactions supported. Use sequential SQL row locks for academy→grade/class→slot order and sorted IDs for identity merges. Composite FK, composite unique, partial unique index are expressible; uncommon/deferred constraints can use reviewed SQL migrations. | SQL generation and migration ledger. No automatic down migration; forward fixes and tested PITR/restore runbooks are required. | Isolated npm install: production `node_modules` 13,748,834 B; compiled spike output 370 B; generated schema/migration artifact 9,116 B; combined sample deploy payload 13,758,320 B. Production native binaries: 0 B. Full install with migration CLI/dev compiler: 82,580,041 B; native binaries 31,862,784 B (esbuild dev dependencies). |
| Prisma ORM 7 | 7.10.1 stable; Apache-2.0. Prisma 8 is RC and excluded. | PostgreSQL and SQLite are supported in stable 7; local SQLite integration still waits on T31. | Excellent generated model/client types; tagged raw SQL is available for special queries. | Interactive transactions, composite references, and partial indexes exist; partial-index schema support is a Preview feature in the 7 line, so use reviewed SQL migrations for that requirement. Ordered `FOR UPDATE` work requires raw queries on the same transaction client. | Prisma Migrate generates/applies migrations and allows customization. No automatic down path; use forward fix/PITR. | Isolated npm install: production `node_modules` 78,019,831 B; generated client source 155,722 B and compiled spike output 84,817 B; sample app payload 78,104,648 B. Production native binaries: 0 B with the PG driver adapter. Full CLI/dev install: 330,680,097 B, including 73,572,127 B native engines. |
| Kysely + `pg` | Kysely 0.29.9 stable; MIT. `kysely-ctl`/other prerelease tags are not used. | PostgreSQL and SQLite dialects exist; local SQLite still waits on T31. | Type-safe query builder, not a full schema ORM. SQL control is high, but database row types and schema synchronization require code generation or manual maintenance. | Transactions and raw SQL can implement all listed locks/constraints. Composite FKs and partial indexes are migration SQL, not query-builder behavior. | Built-in migration API supports authored up/down migrations and migration tracking. SQL must be authored and checked manually; rollback semantics remain the author's responsibility. | Isolated npm install: production `node_modules` 2,226,794 B; compiled spike output 436 B; native binaries 0 B. Full install with TypeScript/types: 29,330,024 B. |
| Direct `pg` + node-pg-migrate | `pg` 8.23.1 and node-pg-migrate 9.0.1 stable; both MIT. | `pg` is PostgreSQL only. | Smallest runtime, but row/result types must be maintained separately; all statements are SQL. Strongest control and clearest SQL review. | All PostgreSQL behavior is available. Correctness depends on disciplined parameterization, transaction boundaries, and manual query typing. | Up/down migrations and ledger are provided by node-pg-migrate. Explicit and flexible, but schema/query drift and handwritten mistakes are more likely without an ORM/type layer. | Isolated npm install: production `node_modules` 475,353 B; compiled spike output 214 B; native binaries 0 B. Full install with migration CLI/TypeScript/types: 38,337,997 B. |

### Cross-cutting selection criteria

| Criterion | Assessment |
|---|---|
| Node.js LTS / TypeScript / Express | All four are Express-independent data-layer choices. The isolated TypeScript spikes compiled on Node 24.21.0. `@prisma/client` 7.10.1 declares Node `^20.19 || ^22.12 || >=24`; Kysely 0.29.9 declares `>=22`; `pg` 8.23.1 declares `>=16`; node-pg-migrate 9.0.1 declares `>=20.11`. Drizzle ORM/Kit do not set an `engines` field for the tested stable versions, so Node 24 compatibility was confirmed by installing, compiling, and invoking Drizzle Kit in the local spike, not inferred from a package engine floor. |
| Maintenance / stable vs prerelease | Registry stable-release dates at selection time: Drizzle ORM 0.45.4 (2026-10-08), Drizzle Kit 0.31.11 (2026-09-21), Prisma 7.10.1 (2026-10-15), Kysely 0.29.9 (2026-11-12), node-pg-migrate 9.0.1 (2026-12-03). Newer Drizzle 1.0 RC, Kysely 0.30 beta, node-pg-migrate 10 alpha, and Prisma 8 RC releases exist but are excluded from adoption. Prisma requires explicit `prisma@7` pinning because the current unqualified CLI installs v8, which cannot operate on the v7 schema/commands. |
| Express fit | Each candidate is created in the application/composition layer and injected into repositories/services; none requires Express middleware or changes routing. Main and generator processes can own separate pools/configuration. |
| AI-assisted implementation and review | Drizzle gives agents a TypeScript schema plus generated SQL to compare and review, while raw SQL remains conspicuous for critical locks. Prisma's generated types are strong but its stable v7 partial-index Preview and versioned CLI/schema split add review caveats. Kysely's fluent SQL is reviewable but generated/manual database type maps need synchronization. Direct SQL is transparent but makes every query type and constraint easier to drift. |
| Long-term maintenance | Pin stable exact versions; review generated SQL; keep lock/constraint algorithms in repository methods and SQL integration tests. Track Drizzle 1.0 stable separately and do not auto-upgrade to an RC. The selected stack is a maintainable compromise, not a claim that the ORM owns transaction correctness. |

### Evaluation against VTuberAcademy operations

| Operation | Drizzle plan | Limit / verification status |
|---|---|---|
| Lock academy → grade/class → slot in order | One `db.transaction`, then separate parameterized `SELECT … FOR UPDATE` statements in the specified order. Never lock a broad join and assume the database will acquire locks in business order. | TypeScript spike compiled. Actual PostgreSQL blocking/deadlock behavior is **not verified** because Docker Engine is unavailable. |
| Prevent duplicate admission requests | PostgreSQL partial unique index scoped by academy/platform/external ID for pending requests, plus transactional recheck. | Drizzle Kit emitted the partial unique index in a generated SQL spike. Actual concurrent insert race is **not verified**. |
| Prevent two admissions to one seat | Database unique constraint/index on the active seat key and all admission writes in one transaction. | Schema/migration representation is supported; race integration test is pending live PostgreSQL. |
| Tenant separation and cross-academy reference rejection | Every repository operation receives a trusted tenant context and includes its academy predicate. Add composite `(academy_id, id)` foreign keys for tenant-owned references. | Composite FK DDL generated in the spike. This does not replace authorization checks; no RLS policy is introduced by this selection. |
| Attendance-number rearrangement | Lock the class and affected slots; use deferred uniqueness or a collision-free temporary numbering phase in the same transaction. | Deferred constraint support must be expressed in custom SQL and tested against PostgreSQL. |
| Atomic multi-enrollment updates and listener-account merge | One transaction; lock affected listeners in sorted ID order, update every affected row and audit record, then commit. | Feasible using Drizzle transaction plus SQL. Multi-row integration/rollback test is pending PostgreSQL. |
| Idempotency keys | Unique `(actor_id, operation, key)` plus request hash/result in the same transaction as the operation. | Ordinary schema constraint and transaction behavior; race test is pending PostgreSQL. |
| Name-generation job leases | Claim bounded work with `SELECT … FOR UPDATE SKIP LOCKED` or a conditional `UPDATE … RETURNING`; set lease and attempt state in the same transaction. | `.for("update", { skipLocked: true })` compiled in the spike. Worker contention/restart behavior is **not verified**. |
| PostgreSQL PITR | Keep WAL/base-backup policy at PostgreSQL/operations layer. Migration files remain in version control; the applied-migration ledger is captured in the database backup. Restore DB state and objects to a coordinated point. | ORM choice has no PITR feature. Full restore and post-restore consistency tests remain required. |

## Size measurement method and limits

Measurements were performed on Node.js 24.21.0 / Windows x64 in four independent temporary npm installations under `%TEMP%`, outside the repository and outside pnpm's content-addressed store. Each production size is the recursive byte total of an isolated production-only `node_modules`; dev CLI/compiler sizes are the full independent install. Native size counts `.node`, `.exe`, `.dll`, `.so`, and `.wasm` files. The app was a minimal TypeScript connection/query shell compiled with TypeScript 6.0.3, not the final service. The Drizzle output includes a representative generated schema/migration; Prisma output includes a small generated client. Therefore these are comparable dependency-baseline measurements, not final release artifact estimates. Compression, container base layers, application code, PostgreSQL, and production environment contents are excluded. The PostgreSQL migration candidate measurements are reproducible without counting pnpm's shared store.

No real database was available for the spike. Docker Engine is unavailable (`dockerDesktopLinuxEngine` pipe missing). `docker compose config --quiet` succeeds with fake environment values, which validates Compose interpolation only and does not count as a running database result.

## Implementation rules after approval

1. Add the selected packages in a dedicated workspace package or explicitly separate main-server and generator schema packages; do not put either PostgreSQL schema in the OneComme plugin package.
2. Keep main and generator connections/configurations distinct and least-privileged. Do not point both to one database/schema.
3. Use a per-request/per-job transaction context. Tenant context comes from authenticated identity, not request body/query fields; repositories must require that context for tenant-owned reads/writes.
4. Preserve database constraints as the final integrity boundary. Catch unique/serialization conflicts and map them to documented conflict behavior; never replace atomic constraints with check-then-insert alone.
5. Keep network/object-store calls outside database transactions. Use an outbox/job record committed with domain changes.
6. For every migration, review SQL, test apply on empty DB, upgrade from previous schema, failure/retry behavior, and restoration/PITR procedure. Since Drizzle Kit has no generated down migration, include a reviewed recovery note or forward-fix plan for destructive changes.
7. Keep PostgreSQL runtime dependencies separate from migration/build tooling where deployment supports it. Re-measure `pnpm deploy --prod` output after workspace packaging; do not count the shared pnpm store as the deployed artifact.

## References

- [Drizzle PostgreSQL](https://orm.drizzle.team/docs/get-started-postgresql), [SQLite](https://orm.drizzle.team/docs/sqlite/get-started-sqlite), [constraints/indexes](https://orm.drizzle.team/docs/indexes-constraints), [migration workflow](https://orm.drizzle.team/docs/kit-overview)
- [Prisma release status](https://www.prisma.io/docs/orm/release-status), [Prisma 7 transactions](https://www.prisma.io/docs/orm/v7/prisma-client/queries/transactions), [Prisma 7 indexes](https://www.prisma.io/docs/orm/v7/prisma-schema/data-model/indexes), [unsupported migration features](https://www.prisma.io/docs/orm/v7/prisma-migrate/workflows/unsupported-database-features)
- [Kysely](https://kysely.dev/), [Kysely migrations](https://kysely.dev/docs/migrations)
- [node-postgres](https://node-postgres.com/), [node-pg-migrate](https://salsita.github.io/node-pg-migrate/)
- Npm registry metadata checked for `drizzle-orm@0.45.4`, `drizzle-kit@0.31.11`, `pg@8.23.1`, `@prisma/client@7.10.1`, `@prisma/adapter-pg@7.10.1`, `prisma@7.10.1`, `kysely@0.29.9`, and `node-pg-migrate@9.0.1`.
