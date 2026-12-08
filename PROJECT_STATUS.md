# MIPedia project status

**Status:** repository bootstrap / alpha integration in progress  
**Target version:** 0.2.0-alpha

## Work completed in the local alpha bundle

The prepared local bundle integrates useful Qaab ideas into the MIPedia product direction:

- TUS resumable upload workflow
- original-file preservation
- upload and review links as separate access paths
- QR access to project links
- streaming ZIP download
- photographer handoff report
- mobile PWA direction
- local fonts and locally bundled UI assets
- viewfinder-style media framing and restrained shutter feedback

Additional hardening decisions made for the MIPedia bundle:

- upload sessions are tied to the currently valid upload-link token hash
- revoking or rotating an upload link must invalidate in-flight sessions
- soft-deleted files continue to count against quota until physical purge
- quotas apply to spaces and storage usage
- public share tokens are hashed, revocable and expiry-aware
- cross-origin access is restricted to an explicit allowlist

## Known alpha limitations

- single-node deployment; local disk and SQLite are not a horizontally scalable storage/database layer
- complete member accounts and granular RBAC are not yet finished
- dedicated media processing (thumbnails/proxies/transcodes) remains future work
- MIPedia Studio is a future roadmap item, not a finished nonlinear editor
- end-to-end testing could not be completed in the preparation environment because npm registry access was unavailable

## Publication status

The repository currently contains product documentation and bootstrap metadata only. The full source archive must be committed as a GitHub source release before this repository can be described as containing the complete alpha implementation.
