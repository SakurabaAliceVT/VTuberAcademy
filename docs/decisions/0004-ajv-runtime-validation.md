# 0004: Runtime JSON request validation

- Date: 2026-12-11 (JST)
- Status: adopted for the Express API boundary

## Decision

Use the Ajv 8 runtime dependency already in `server/` to compile JSON body schemas and return the existing API error envelope with HTTP 400 for invalid JSON or schema mismatch. Validation responses include schema paths/messages but never echo submitted values. Business route schemas must be attached when each route is implemented; this helper alone does not claim route coverage.

Remove `@types/ajv` from the initial server setup and use Ajv 8's bundled declarations. The old DefinitelyTyped package shadows the current module types and prevents TypeScript from recognizing Ajv's constructor; the package supplies its own declarations.

## Limits

This adds no business endpoint, authentication, database behavior, or external integration. Malformed JSON is handled safely at the shared Express error boundary. Request-size limits remain a separate API/operation decision.
