# Deploy Frameban Cloud API from GitHub Actions

Create the following GitHub repository **Actions secrets** before running the workflow:

- `CLOUDFLARE_API_TOKEN`: scoped API token with Workers Scripts edit, D1 edit, and R2 edit permissions for the intended account.
- `CLOUDFLARE_ACCOUNT_ID`: Cloudflare account ID.
- `CLOUDFLARE_D1_DATABASE_ID`: ID returned when creating `frameban-db`.
- `FRAMEBAN_ADMIN_TOKEN`: a long random secret (at least 32 random bytes).

One-time Cloudflare setup:
1. Create the R2 bucket named `frameban-media`.
2. Create the D1 database named `frameban-db`.
3. Add the four GitHub Actions secrets above.
4. Open Actions → Deploy Frameban Cloud API → Run workflow.

After deployment:
1. Copy the Worker URL shown by Cloudflare (normally `https://frameban-api.<workers-subdomain>.workers.dev`).
2. Put that origin in `site/config.js` as `apiBase`.
3. Commit the config change to main; GitHub Pages will deploy the static pages.
4. Open `/cloud.html`, enter the Worker URL and ADMIN_TOKEN, create a Space and create an upload link.
5. Test upload and share view from a second device before sharing links widely.

Never put the admin token in source code, a public issue, or the public Pages config.


## Temporary retention

Every completed upload receives a 72-hour expiry measured from completion. The hourly Cron Trigger (`0 * * * *`) deletes expired objects from R2 first and only then removes their asset/upload metadata from D1. Share metadata and streaming endpoints reject expired files immediately, even before the next cleanup run. An authenticated operator may extend an active asset by 72 additional hours; extensions are cumulative and cannot revive expired assets.
