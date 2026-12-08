# PLAN — Project context and Claude handoff

> Product name: **PLAN (پلان)**. The GitHub repository is still named `Ehsanamn1/mipedia` to preserve the published Pages URL. Do not rename the repository or alter the Pages path unless the owner explicitly requests it.

## 1. Product definition

PLAN is a Persian-first media workspace for a university media/editorial team. It should combine:
- A Google Drive-like media library and workspaces.
- Temporary cloud upload and share links (default retention: 72 hours).
- Editorial review, handoff and team collaboration.
- A CapCut-like browser-based video editor (PLAN Studio).

The main user journey is: Capture → Upload → Review → Edit → Publish/Share → Temporary Archive.

The product is not a public-facing marketing site. Users should enter the working interface directly, without mandatory sign-up for contributor upload or public share viewing.

## 2. Current repository map

- `site/index.html`: Main Persian RTL media library. Plain HTML/CSS/JavaScript with IndexedDB local storage.
- `site/upload.html`: Upload landing page for a time-limited bearer upload token.
- `site/view.html`: Public share-view page for a file token.
- `site/cloud.html`: Single-operator Cloud administration UI (uses an ADMIN_TOKEN).
- `site/config.js`: Public API-origin config. Do not place secrets here.
- `site/assets/plan-mark.svg`: Compact symbol-only mark (film-strip M with a Milad Tower motif).
- `site/assets/plan-logo.webp`: Older/alternate logo lockup asset; current UI should prefer the compact symbol-only SVG.
- `cloudflare/src/index.js`: Cloudflare Worker API.
- `cloudflare/migrations/0001_init.sql`, `0002_temporary_retention.sql`: D1 schema and temporary-retention migration.
- `cloudflare/wrangler.toml`: Worker, R2, D1 and Cron configuration.
- `.github/workflows/pages.yml`: GitHub Pages deployment and static validation.
- `.github/workflows/cloudflare.yml`: Manual Cloudflare Worker deployment workflow.
- `scripts/validate-static.mjs`: Static HTML/JS/Worker/schema checks.
- `docs/`, `PROJECT_STATUS.md`, `SECURITY.md`, `UPSTREAM-NOTICES.md`: product, architecture, status, security and license notes.

## 3. Current technical state — distinguish implemented from live

### Frontend
- Persian, RTL, Vazirmatn.
- Main media library uses IndexedDB and local object URLs.
- Spaces, upload, file preview, search, filters, editorial status/tags/notes/favorites/archive are local-browser features.
- GitHub Pages serves the static application at `https://ehsanamn1.github.io/mipedia/`.
- UI uses compact mark-only logo SVG; keep it small and do not bake wordmark/tagline into the symbol.
- The current web app does **not** contain a CapCut-like editor yet. A PLAN Studio editor must be built as a new, real feature, not represented by decorative controls.

### Cloud backend source
- Worker source uses Cloudflare Workers, R2 binding `MEDIA`, D1 binding `DB`.
- Upload uses R2 multipart with 8 MiB parts; frontend upload page retries a failed part in the current page session.
- Upload link tokens and share tokens are stored as SHA-256 hashes in D1.
- The Worker has a 2 GiB maximum file-size check, a file-type allowlist and an operator ADMIN_TOKEN.
- Public file viewing/streaming is token-based.
- 72-hour expiry is calculated from upload completion. `assets.expires_at` is added in migration 0002. Share/read endpoints reject expired files. An authenticated admin can extend an active item by 72 additional hours. The Worker has a scheduled handler to delete expired objects from R2 and then delete corresponding D1 metadata. Cron is configured hourly in `cloudflare/wrangler.toml`.
- The Worker has not been proven live unless Cloudflare account provisioning and a real end-to-end test have been completed. Do not claim cloud uploads work merely because source exists or GitHub Pages deploys.

### Account-specific deployment still depends on the owner
- R2 bucket, D1 database and their actual identifiers must exist in the owner's Cloudflare account.
- GitHub Actions secrets must be set by the owner.
- Worker deployment must succeed.
- `site/config.js` must contain the actual public Worker origin (never the admin secret).
- Run a real upload → R2 object → share page → expiry → Cron deletion test.

## 4. Brand and product design rules

- Product name: **PLAN / پلان**.
- Brand mark: blue 3D film-strip letter M with a Milad Tower motif from the owner's supplied reference.
- Use only the symbol mark in compact placements. The logo artwork must not contain extra text, tagline, decorative captions or mockup framing.
- Visual language: deep cinematic navy, electric blue/cyan details, restrained glass effects, polished media-product look.
- UI text is Persian RTL, Vazirmatn. Technical labels, filenames and URLs may use LTR isolation.
- Mobile-first uploader; desktop-first editor and editorial workspace.
- No fake sample uploads, fake processing or decorative buttons: every control must have working behavior or be explicitly marked disabled/planned.
- No unnecessary login wall for an upload-link recipient or share-link viewer.
- Preserve the existing public Pages URL and local IndexedDB data. Avoid changing the database name/store keys without a migration/export plan.

## 5. Required PLAN Studio (CapCut-like) direction

Build a real browser-based, non-linear editor at `site/studio.html` (or an isolated app under `site/studio/`) and link to it from the main app.

### Minimum editing capabilities
1. Import media (video, audio, image) from local disk and existing PLAN library where supported.
2. Media bin with thumbnails, durations, file info and search.
3. Preview monitor with play/pause, seek, timecode, aspect ratio presets and fit/fill.
4. Multi-track timeline: video, overlays/images, text/title and audio tracks.
5. Drag/drop clips, reorder, move between tracks, trim start/end, split at playhead, ripple delete, duplicate, delete, undo/redo.
6. Timeline zoom/scroll, snapping, playhead, selection, track mute/lock/visibility.
7. Clip inspector: position, scale, crop/fit, opacity, rotation, volume, mute, speed, fade in/out.
8. Text/title editor: content, font, size, color, alignment, position, duration, basic entrance/exit.
9. Audio controls: volume, fades, mute, waveform if feasible.
10. Transitions and a deliberate starter set of effects/filters (not fake effect buttons).
11. Autosave project metadata in IndexedDB and manual project export/import as JSON.
12. Export rendering that is honest about browser codec limitations. Prefer a rendering architecture based on WebCodecs where supported and a robust fallback (e.g. MediaRecorder/canvas + Web Audio) where feasible. Show compatibility, progress, cancellation and output codec/format clearly.
13. Use worker/offscreen rendering when available so long exports do not freeze the UI.
14. Preserve source files; destructive source modification is forbidden.

### Suggested implementation architecture
- Separate editor model from DOM/UI. Create a versioned project schema: project, tracks, clips, source assets, transforms, audio settings, text settings, transitions and export profile.
- Timeline timebase should use integer frames or integer microseconds; avoid floating-point drift.
- Deterministic preview/rendering from the same project graph.
- Use object URLs only as transient previews; store local source blobs in IndexedDB when needed.
- Keep the first vertical slice small but end-to-end: import one video + one audio + title → trim/split → preview → export → reopen project.
- Do not claim exact CapCut feature parity. Build a high-quality practical MVP first, then expand with keyframes, masks, chroma key, multi-cam, captions and advanced effects.

## 6. Important reliability/security requirements

- Never commit API keys, ADMIN_TOKEN, Cloudflare account identifiers that are treated as secrets, or real user media.
- Validate MIME and file size on the server; do not rely on browser `accept` filters.
- Protect file viewing with unguessable tokens; respect expiry at every metadata and streaming endpoint.
- Expiry access cutoff is immediate; physical R2 cleanup is hourly, not exactly at the expiry millisecond.
- Cron cleanup should be idempotent and safe to retry. Keep DB metadata when R2 deletion fails.
- Clean abandoned multipart uploads, add rate limits, per-link quotas and audit events before public usage.
- Add a backup/restore test before storing important association data.
- Do not expose R2 bucket publicly.
- Add CSRF/origin controls for admin operations; review current CORS and admin secret flow before production use.
- Review upload quotas carefully: count completed and in-progress uploads against link limits.
- Keep license/attribution for Qaab and third-party assets. Do not strip upstream notices.

## 7. First actions for Claude

1. Inspect the complete repository and run the existing validator; do not assume README and code are perfectly synchronized.
2. Report any mismatches or bugs found in current Worker routes, D1 queries, CORS, token lifecycle and Cron cleanup.
3. Build PLAN Studio as a working end-to-end editing vertical slice, then incrementally expand tools.
4. Keep the existing library, upload, share and temporary-retention features intact.
5. Add automated tests and update `PROJECT_STATUS.md`, `docs/ROADMAP.md`, `docs/ARCHITECTURE.md` and this file as implementation changes.
6. Never mark a feature complete until code and acceptance tests demonstrate it.
7. Make small, reviewable commits and preserve backwards compatibility.

## 8. Acceptance criteria for a Studio alpha

A user must be able to:
- Open Studio without mandatory account registration.
- Import at least one local video, one audio file and one image/title.
- Place clips on separate tracks.
- Trim and split clips with deterministic time values.
- Preview combined video and audio in sync.
- Save, close and reopen the project.
- Export a playable file in a supported browser.
- See a clear failure message if the browser lacks a required codec/API.
- Continue using the main PLAN library without regression.

## 9. Product-owner notes

This product is intended as a practical, polished media workspace for a student media team. Prioritize user workflows, reliability, file safety, clear sharing links, simple onboarding and low operating cost over flashy but non-functional UI. The desired editor is inspired by CapCut's interaction model, not a pixel-perfect copy of its branding or proprietary design.
