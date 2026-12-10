# 0002: S3-compatible service for local development

- Date: 2026-12-11 (JST)
- Status: selected for the local Compose environment only

## Context

Stage 1 requires a local development environment with two independent PostgreSQL services and one S3-compatible object service. The architecture does not prescribe a production cloud provider. The service must be pullable and maintainable for reproducible development.

## Decision

Use a single-node SeaweedFS 4.53 container for the local S3 endpoint. Keep it isolated from production decisions and expose only its S3 port to the host. Local credentials come from an ignored `.env` file populated from fake-value `.env.example` entries.

The upstream SeaweedFS project currently documents an S3 gateway and Compose V2; its repository describes the open-source edition as Apache-2.0. The MinIO community repository was archived on 2026-04-25 and its community distribution is source-only, so this setup does not depend on a reproducible upstream MinIO image.

## Consequences and limits

- This choice does not select a production object-storage provider or topology.
- The single-node setup is for development only; it is not a backup, resilience, or security validation environment.
- Application storage adapters and S3 behavior remain unimplemented and require their own tests.
- ORM and migration tooling remain unselected.
- This decision does not change T31/T32 or any formal business requirement.

## References

- [SeaweedFS Docker Compose documentation](https://github.com/seaweedfs/seaweedfs/blob/master/docker/README.md)
- [SeaweedFS repository](https://github.com/seaweedfs/seaweedfs)
- [MinIO repository and archive notice](https://github.com/minio/minio)
