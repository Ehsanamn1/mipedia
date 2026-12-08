# Security policy

MIPedia handles original photos and videos, which may contain unpublished event material and personal information.

## Reporting

Do not publish exploitable vulnerabilities or private media in public issues. Report security concerns privately to the repository maintainer.

## Required controls

- Private media storage; no direct public directory exposure.
- Server-side authorization on every read and write operation.
- Hashed and revocable share tokens.
- Expiring links and configurable quotas.
- MIME/content validation and path traversal protection.
- Rate limiting for public upload endpoints.
- TUS session validation and abandoned-session cleanup.
- Audit logging for access and destructive actions.
- Secret management through environment variables.
- Tested backup and restore before production use.

## Production warning

The alpha has not completed a full penetration test, real mobile carrier interruption test or production backup/restore exercise. Keep the service restricted until those checks pass.
