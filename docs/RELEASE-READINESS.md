# Release readiness

Cloud MVP source and user-facing pages have been added to the repository. The live cloud service is not yet active because account-specific Cloudflare provisioning and deployment have not been performed.

## Required account setup
1. Create R2 bucket `frameban-media`.
2. Create D1 database `frameban-db`; replace `database_id` in `cloudflare/wrangler.toml`.
3. Configure Worker secret `ADMIN_TOKEN`.
4. Deploy the Worker with Wrangler.
5. Set the Worker origin in `site/config.js`.
6. Redeploy GitHub Pages and test upload, share view, video seeking, expiry and revocation.

## Remaining production work
- Multi-user identity and RBAC
- Rate limiting and abuse protection
- Malware scanning and file policy
- Backup/restore and retention policies
- Cleanup of abandoned multipart uploads
- Persistent upload resume after full page reload
- Audit logs, monitoring and incident procedures
- Cross-device browser E2E tests
- Full security review before public launch

The current admin console uses a single operator secret. Upload and share links are bearer links. Do not treat this alpha as a hardened public SaaS.
