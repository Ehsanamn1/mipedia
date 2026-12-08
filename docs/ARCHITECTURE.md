# MIPedia architecture

## Product flow

Capture → Upload → Review → Edit → Publish → Archive

## Alpha deployment

- Web application: Node.js + Express
- Resumable transfer: TUS
- Metadata store: SQLite
- Binary storage: private persistent filesystem
- Contributor experience: responsive PWA
- Editorial experience: desktop-first browser workspace

## Upload lifecycle

1. A manager creates a Space and an upload link.
2. The server stores only a hash of the public token.
3. The contributor opens the upload page and selects original files.
4. The server validates the link, expiry, Space state and quota.
5. The TUS endpoint accepts resumable transfer requests.
6. Completion is checked against the upload session before an asset is registered.
7. The asset becomes visible to authorized editors.
8. Revocation or rotation of the link blocks further uploads and invalidates related unfinished sessions.

## Security boundaries

- Never expose the storage directory as a public static directory.
- Resolve file access through server-side authorization.
- Treat public upload URLs as bearer credentials.
- Validate path, MIME type, size and Space ownership on the server.
- Keep secrets out of Git and logs.
- Use explicit CORS origins; prefer same-origin deployment.
- Keep audit events for consequential operations.

## Scaling boundary

The alpha uses local disk and SQLite and is therefore a single-node design. Do not run multiple application replicas with independent disks. A future scalable deployment needs shared object storage, a production database, coordinated session state, background jobs and a backup/restore strategy.

## Future storage adapter

Define an adapter boundary for:
- create upload
- accept / resume upload
- finalize upload
- retrieve metadata
- stream download
- soft delete / restore / purge

A future PostgreSQL and S3-compatible backend must preserve the same authorization and upload lifecycle semantics.
