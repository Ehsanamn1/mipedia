# Frameban Cloud API (Cloudflare)

This Worker adds private R2 object storage, D1 metadata, expiring upload links, resumable multipart uploads, and public read-only share links.

## Provision

1. Install Wrangler locally: `npm install --save-dev wrangler`.
2. Create the bucket: `npx wrangler r2 bucket create frameban-media`.
3. Create D1: `npx wrangler d1 create frameban-db`; copy its database_id into wrangler.toml.
4. Apply schema: `npx wrangler d1 migrations apply frameban-db --remote`.
5. Set a long random admin secret: `npx wrangler secret put ADMIN_TOKEN`.
6. Deploy: `npx wrangler deploy`.
7. Set the Worker URL in `site/config.js` and deploy GitHub Pages again.

## Endpoints

- `GET /health`
- `POST /api/admin/spaces` (Bearer ADMIN_TOKEN)
- `GET /api/admin/spaces` (Bearer ADMIN_TOKEN)
- `POST /api/admin/spaces/:id/upload-link` (Bearer ADMIN_TOKEN)
- `POST /api/admin/upload-links/:id/revoke` (Bearer ADMIN_TOKEN)
- `POST /api/upload/init` (X-Upload-Token)
- `PUT /api/upload/:id/part/:number` (X-Upload-Token)
- `POST /api/upload/:id/complete` (X-Upload-Token)
- `GET /api/share/:token`
- `GET /s/:token`

Upload links expire after 7 days by default (maximum 30), are stored only as SHA-256 hashes, and can be revoked. Uploads use R2 multipart with 8 MiB parts and retryable client-side PUT requests. The current API supports images (JPEG/PNG/WebP/GIF/AVIF) and videos (MP4/WebM/QuickTime/Matroska), with a 2 GiB maximum per file. Share links are unguessable bearer links; anyone holding one can view that file.

## Security / release gates

- Keep ADMIN_TOKEN private. It is not a user password and must never be embedded in the public frontend or committed.
- Restrict ALLOWED_ORIGINS to the exact Pages origin and any configured custom domain.
- Use Cloudflare dashboard/Wrangler account authentication only from the owner's trusted machine.
- Configure a custom API domain only after DNS and account ownership are confirmed.
- This is a single-operator MVP, not full multi-user RBAC. Add identity/authentication, per-user permissions, malware scanning, rate limiting, deletion/revocation for individual asset links, audit logs, backups, and monitoring before public production release.
- Do not use a public upload link for sensitive or confidential media.


## Temporary media retention (72 hours)

The `0002_temporary_retention.sql` migration adds `assets.expires_at`. New assets expire 72 hours after multipart completion; existing assets are backfilled from their upload completion timestamp. The Worker rejects expired share metadata and stream requests immediately. An authenticated admin can extend an active asset by 72 more hours using `POST /api/admin/assets/:id/extend`. The hourly Cron Trigger configured in `wrangler.toml` deletes expired objects from R2, then deletes their D1 asset/upload metadata. Run the normal D1 migrations before deploying the Worker; the GitHub Actions deployment workflow applies pending migrations automatically.
