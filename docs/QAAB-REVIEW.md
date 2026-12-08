# Qaab 0.1.0 review and MIPedia integration decisions

## What is worth preserving

| Qaab idea | MIPedia decision |
|---|---|
| TUS resumable upload | Preserve as the primary upload protocol |
| Original file preservation | Preserve; no forced recompression of camera originals |
| QR access | Preserve for event and Space links |
| Streaming ZIP download | Preserve; avoid buffering large archives in memory |
| Photographer handoff report | Preserve and attach it to the Space |
| Mobile PWA | Preserve as the contributor-facing entry point |
| Local fonts and assets | Preserve to reduce external dependencies |
| Viewfinder framing | Adapt as MIPedia's media-selection visual motif |
| Shutter feedback | Use sparingly after successful handoff |
| Contribution badges | Adapt into a factual team contribution profile |

## Gaps to close before real team use

1. Explicit owner/manager relationship for every Space.
2. Strict upload-link scope and revocation behaviour.
3. Expiry and quota enforcement on the server, not only in the UI.
4. Safe cleanup of abandoned TUS sessions.
5. Accurate quota accounting across active, soft-deleted and purged media.
6. MIME and content validation; do not trust filename extensions.
7. Rate limits for public upload links.
8. Audit events for create, upload, download, revoke, restore and delete.
9. Backup and restore documentation for metadata and media.
10. A real network-interruption test matrix across mobile carriers.

## Architecture decision

Qaab's TUS-first approach is retained. The initial MIPedia deployment should be self-hosted and close to its contributors when this improves real-world network performance. The application must keep its storage interface replaceable so a shared S3-compatible backend can be added later.

TUS and persistent local disk are suitable for a single-node alpha. They do not automatically provide multi-node scaling, distributed quota consistency or replicated storage.

## Branding decision

The product is MIPedia. Qaab is an upstream implementation reference, not a product name or visual identity. MIPedia's original M filmstrip logo with Milad Tower remains the only approved brand direction in this project.
