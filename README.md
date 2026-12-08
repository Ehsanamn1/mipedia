# MIPedia

**Share · Store · Edit · Create**  
از ایده تا انتشار، همراه تیم رسانه  
**Your Creative Hub**

MIPedia is a self-hosted media workspace for student media teams. It helps photographers and videographers deliver original photos and videos to editors through dedicated upload spaces, TUS resumable transfers, scoped sharing links, QR codes, handoff reports, and streaming ZIP downloads.

> **Release:** 0.2.0-alpha · Early self-hosted MVP

## Product direction

Capture → Upload → Review → Edit → Publish → Archive

The current release focuses on reliable media intake and handoff. It is not yet a multi-tenant SaaS, a complete RBAC platform, or a full video editor.

## Download the complete source snapshot

The repository includes the complete source bundle (application, tests, Docker files, documentation, and brand assets):

- [MIPedia 0.2.0-alpha source archive](dist/mipedia-0.2.0-alpha.tar.gz)

Extract it, enter the `mipedia/` directory, then follow its README.

## Main capabilities in this alpha

- TUS resumable uploads to local persistent storage
- Original media preserved without compression or transcoding
- Upload links separated from read-only review links
- Space creation, editing, expiration extension, archive and restore
- Hashed and revocable share tokens; upload sessions bound to the active link
- Per-file, per-space, server-wide and file-count quotas
- Handoff reports, QR codes, gallery, individual download and streaming ZIP
- CSV export, soft-delete, restore and permanent purge
- Activity logging, abandoned-upload cleanup and PWA shell
- Persian RTL interface with dark/light themes

## Quick start

Requirements: Node.js 20.19+ (Node 22 LTS recommended), persistent writable storage, and HTTPS for shared deployments.

```bash
tar -xzf mipedia-0.2.0-alpha.tar.gz
cd mipedia
cp .env.example .env
# Set strong unique ADMIN_PASSWORD and SESSION_SECRET values.
npm ci
npm run check
npm test
npm start
```

Open `http://localhost:3000`. For production, terminate TLS at a trusted reverse proxy and disable request buffering for TUS traffic. See the bundled Docker Compose and deployment documentation.

## Current limitations

- Single-server local FileStore; not horizontally scalable
- Single administrator sign-in; full member accounts and RBAC are future work
- No PostgreSQL or remote S3/R2 adapter in this runtime
- No server-side thumbnail/proxy pipeline yet
- No full Review Studio or production-ready timeline editor

See the source archive's `docs/ROADMAP.md`, `docs/BUILD-REPORT.md` and `docs/QAAB-DIFF-REVIEW.md`.

## Brand

The MIPedia identity follows the user-provided reference: a blue filmstrip letter **M** with Milad Tower and the MIPedia wordmark. The repository includes vector logo assets. The identity is independent and does not imply University of Tehran endorsement; official university marks require permission.

## License and provenance

The supplied Qaab 0.1.0 starter declares `AGPL-3.0-only`. This repository includes the complete AGPL-3.0 license text and upstream notices. See [LICENSE](LICENSE) and [UPSTREAM-NOTICES.md](UPSTREAM-NOTICES.md).

Third-party dependencies remain subject to their own licenses. Review notices before redistribution.

## Status

This is an alpha release for controlled testing with the media team. Run the tests and verify uploads, resume behavior, reverse-proxy streaming, backups and recovery in the actual deployment environment before relying on it for irreplaceable event footage.
