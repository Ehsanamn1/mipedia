# PLAN roadmap

## Phase 0 — Product foundation
- [x] Direct Persian RTL workspace and PLAN identity
- [x] Local-first media library
- [x] Cloudflare Worker / R2 / D1 MVP source
- [x] Upload-link and share-view pages
- [x] Operator panel and deployment documentation

## Phase 1 — Cloud alpha validation
- [ ] Provision Cloudflare resources and deploy Worker
- [ ] Configure production API origin
- [ ] Test real multipart uploads on unstable networks
- [ ] Test public share links and video Range playback
- [ ] Add persistent resume after page reload
- [ ] Add cleanup for abandoned multipart uploads
- [ ] Add per-IP and per-link rate limits and quota enforcement

## Phase 2 — Team operations
- [ ] Real user accounts and role-based permissions
- [ ] Invitations, member management and audit log
- [ ] Shared editorial metadata and review comments
- [ ] Link expiry/revocation controls in operator UI
- [ ] Backup and restore drills
- [ ] Malware scanning and content moderation

## Phase 3 — Media processing
- [ ] Thumbnail generation and video metadata
- [ ] Proxy generation and duplicate detection
- [ ] Searchable archive and bulk download

## Phase 4 — PLAN Studio
- [x] Browser-based PLAN Studio alpha
- [x] Multi-track timeline, trim, split, move clips, title and audio layers
- [x] Crop/fit, scale, speed, volume, fade and basic color controls
- [x] 45-second association reel starter template and freeze-frame + shutter outro helper
- [x] Canvas/MediaRecorder export fallback
- [ ] Keyframes, advanced transitions, waveform, captions/transcription, proxy rendering
- [ ] Reliable MP4/H.264 export across browsers and offline/background render

A roadmap item is not complete until implementation and acceptance tests exist.
