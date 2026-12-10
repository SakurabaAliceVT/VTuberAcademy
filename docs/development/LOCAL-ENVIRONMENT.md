# Local development services

Prerequisites: Docker Desktop (or Docker Engine) with Docker Compose v2.

1. Copy `.env.example` to `.env` and replace the sample local passwords.
2. Run `docker compose up -d --wait` from the repository root.
3. Check readiness with `docker compose ps`.
4. Stop services with `docker compose down`.

The two PostgreSQL services have separate databases, credentials, host ports, and named data volumes. The object store is a single-node SeaweedFS S3 endpoint at `http://127.0.0.1:8333`; the academy and name-generator services can reach it as `http://object-store:8333` from this Compose network. Database ports bind only to loopback. Data remains in named volumes after `docker compose down`; `docker compose down --volumes` deletes that local development data.

`.env.example` contains fake local-only sample values, not usable credentials. Never use them outside this isolated development setup. No application currently consumes these services, and this setup does not select an ORM, migration tool, production storage provider, or production topology. S3 API behavior still needs adapter-level tests when the storage integration is implemented.
