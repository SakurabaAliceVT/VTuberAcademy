# Stage 2B academy domain schema independent review

- Reviewed commits: `215bde8`, `9fc9917`, `1182d7c`, `1f0fe28`
- Reviewer: GPT-6 Luna High, independent read-only review
- Result: **APPROVED after corrections**

The initial review identified three mismatches with the formal design: the unconditional active-enrollment uniqueness prevented explicit identity-conflict handling; enrollment lacked its listener FK; and new status columns lacked checks. The corrections add an identity-conflict record and enrollment/account mapping with composite tenant/listener FKs, permit duplicate active enrollment only while tied to that conflict, add the listener FK, and add status checks.

Further review found two migration-order issues: Drizzle's rename prompt did not convert the legacy boolean marker to UUID, and referenced UNIQUE constraints were emitted after their FKs. The committed SQL explicitly converts the marker before UUID FKs and orders both composite UNIQUE constraints before dependent FKs.

Typecheck, lint, workspace tests/build, and `drizzle-kit check` passed. Live PostgreSQL migration application and constraint/concurrency behavior remain unverified because Docker Engine is unavailable. The reviewer separately noted that the existing `academies.status` and `slots.status` columns still lack CHECK constraints; their exact allowed state values require a consistent mapping to the formal specification before adding checks.
