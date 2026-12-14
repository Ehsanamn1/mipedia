# PLAN AI Studio v0.2 — QA record

## Automated acceptance scenarios
The following scenarios are covered by `scripts/test-agent-core.mjs` and `scripts/test-agent-browser.mjs` and run in the Pages GitHub Actions workflow.

- [ ] Static JavaScript syntax and page structure validation
- [ ] Persian/Arabic digit normalization and prompt parsing
- [ ] Project schema v2 creation, round-trip and invalid-manifest rejection
- [ ] SRT import/export round-trip, Persian text and millisecond precision
- [ ] Malformed SRT rejection/ignore behavior
- [ ] Preflight warnings and hard errors
- [ ] Browser-generated HD WebM input and metadata loading
- [ ] Frame-difference scene detection
- [ ] Persian prompt application and timeline update
- [ ] Undo and redo state restoration
- [ ] SRT file import and download
- [ ] Portable .planproj manifest export/import
- [ ] IndexedDB source-media save and restore after reload
- [ ] Preflight UI and WebM render output
- [ ] No uncaught browser page errors

## Manual release checklist
These require real-world footage/devices and cannot be proven by CI fixture tests.

- [ ] Test 1080p H.264 MP4 from a phone, including variable frame rate
- [ ] Test 4K footage and a 10+ minute file on a low-memory laptop
- [ ] Confirm source audio presence and sync in output across Chrome and Edge
- [ ] Verify IndexedDB quota failure messaging with a near-quota browser profile
- [ ] Test restore after browser restart and after source file deletion from Downloads
- [ ] Test portrait/landscape/square crop quality with people near frame edges
- [ ] Review Persian caption typography, punctuation, نیم‌فاصله and safe margins
- [ ] Confirm project transfer by exporting manifest and separately copying source media

## Release boundary
A passing CI run proves the automated scenarios above on the runner browser only. It does not certify performance on all consumer hardware, large media, mobile browsers, or real user footage. Do not describe this alpha as cloud-synced or as an LLM-powered editor.
