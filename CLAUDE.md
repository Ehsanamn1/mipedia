# PLAN — Project context and agent handoff

> Product: PLAN / پلان. Repository remains Ehsanamn1/mipedia to preserve the published GitHub Pages URL. Do not rename the repository or alter the Pages path unless the owner explicitly requests it.

## 1. Product definition

PLAN is a Persian-first media workspace for a university media/editorial team:
- Local-first media library and workspaces.
- Cloud upload/share workflow (source implemented; account provisioning and live E2E validation remain outstanding).
- Editorial review and handoff.
- Browser-based multi-track video editor (PLAN Studio).
- Local editing assistant (PLAN AI Studio); current command engine is deterministic, not an LLM.

Main journey: Capture → Upload → Review → Edit → Publish/Share → Archive.

## 2. Repository map

- site/index.html: Main RTL media library.
- site/studio.html: PLAN Studio editor.
- site/agent.html: PLAN AI Studio.
- site/upload.html, site/view.html, site/cloud.html: Cloud upload, share view and operator UI.
- site/config.js: Public API-origin config. Never place secrets here.
- site/assets/plan-quiet.css: Unified current visual layer.
- site/assets/plan-theme.css and plan-theme.js: Light/dark theme tokens and preference.
- cloudflare/src/index.js: Worker API.
- cloudflare/migrations/: D1 schema migrations.
- cloudflare/wrangler.toml: Worker/R2/D1/Cron configuration.
- .github/workflows/pages.yml: Static validation, browser tests and Pages deployment.
- .github/workflows/cloudflare.yml: Manual Worker deployment.
- scripts/: Static, unit and Chromium browser tests.
- docs/, PROJECT_STATUS.md, README.md: Product and technical documentation.

## 3. Current technical state — distinguish implemented from live

### Frontend
- Persian RTL, Vazirmatn.
- Unified quiet/classic visual system: warm light default for fresh installs, graphite dark mode, muted slate-blue primary actions, restrained brass accents.
- Avoid neon, cyberpunk grids, glassmorphism, gratuitous gradients, heavy shadows, 3D tactile controls and crowded decoration.
- The six published pages share the same visual foundation; mobile/tablet layouts are covered by Chromium tests.
- Library data, projects and source media are local to the browser profile unless explicitly exported.
- GitHub Pages: https://ehsanamn1.github.io/mipedia/.

### PLAN Studio
- Multi-track editor with trim/split/ripple, snapping, undo/redo, waveform, markers/beat grid, graph editor/keyframes, speed ramp, titles/captions, SRT/VTT, grading, geometric masks, chroma key, patch tracking, silence removal, audio processing, proxy preview, QC tools and snapshots.
- Rendering uses Canvas/MediaRecorder and an Offline MP4/H.264 path through Mediabunny/WebCodecs when supported; PNG sequence fallback exists.
- Do not claim universal H.264/AAC compatibility or background render. See docs/STUDIO-PRO.md for exact behavior and caveats.
- Preserve the existing IndexedDB schema and local data; add migrations when changing stores.

### PLAN AI Studio
- Current scene analysis is visual frame-difference sampling, not semantic understanding.
- Current natural-language command engine is a deterministic parser with a limited command surface, not an LLM.
- Subtitles come from user text or SRT; file-based Persian ASR is not active.
- Project schema is versioned; planproj, local persistence, undo/redo and preflight are implemented.
- Browser render output is WebM. Do not expose API keys in the static frontend.

### Cloud backend source
- Worker uses R2 binding MEDIA and D1 binding DB.
- Multipart upload uses 8 MiB parts; current-page retry exists, persistent resume after reload does not.
- Upload/share tokens are stored as hashes; streaming supports HTTP Range.
- File access expires 72 hours after upload completion; hourly Cron removes expired R2 objects.
- Operator uses a single ADMIN_TOKEN, not multi-user auth/RBAC.
- site/config.js currently has an empty apiBase. Cloudflare bucket/database, GitHub secrets, Worker deployment, real API origin and end-to-end validation are owner-account steps. Do not call Cloud live until these pass.

## 4. Product and design rules

- Keep product name PLAN / پلان and the existing public Pages URL.
- Current visual direction is calm, classic, minimal and professional. Prioritize hierarchy, whitespace, readable typography and useful media previews.
- Do not reintroduce the old neon/3D visual system.
- Persian RTL and Vazirmatn. Isolate technical identifiers, URLs and filenames as LTR where needed.
- No fake sample uploads, fake processing or decorative controls. Every visible control must work or be clearly marked unavailable/planned.
- No mandatory login wall for upload-link recipients or share-link viewers.
- Preserve source media and local user data. Never make destructive schema changes without a migration/export plan.

## 5. Engineering workflow

1. Inspect current main, recent commits, workflow status and relevant files before editing.
2. Read PROJECT_STATUS.md, docs/ROADMAP.md, docs/ARCHITECTURE.md and relevant feature guide.
3. Run static validation, unit tests and the relevant Chromium browser tests.
4. Keep changes small and reviewable; update documentation when implementation changes.
5. Do not claim a deploy, merge, live service or completed feature without direct evidence.
6. Never commit secrets, admin tokens, Cloudflare account credentials or real user media.
7. For GitHub Pages, preserve the current workflow and Pages path.
8. For Cloudflare, do not change resource IDs or deploy without the required owner credentials and resources.

## 6. Next priorities

1. Field-test Studio with real association footage, long files and target devices; record performance and failures.
2. Provision and test Cloud Alpha after the owner configures Cloudflare resources and GitHub Actions secrets.
3. Improve render memory management and background processing before expanding effects.
4. Design LLM/ASR as a server-side adapter producing a versioned, validated Edit Plan. Never expose provider credentials in GitHub Pages.
5. Add security controls, quotas, abandoned multipart cleanup, audit logs and backup/restore before public team usage.

## 7. Release acceptance

- Pages workflow passes static, unit and Chromium tests.
- Main library remains usable and local data is preserved.
- Studio can import, edit, save/reopen and export on supported browsers with honest codec messaging.
- AI Studio clearly identifies deterministic parsing and WebM limitations.
- Cloud upload/share is marked live only after a real two-device E2E test including expiry and cleanup.
- Security, backup and recovery limitations are documented before any public rollout.
