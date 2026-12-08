# Contributing to MIPedia

1. Read the product and architecture documents before changing the upload lifecycle.
2. Keep the original MIPedia M filmstrip + Milad Tower identity; do not replace it with a generic icon.
3. Keep Persian interfaces RTL and test mobile layouts.
4. Do not send large file bodies through the application API if direct resumable storage is available.
5. Never add real media, credentials, database files or environment files to Git.
6. Add tests for authorization, link expiry, quota handling, link rotation and upload interruption.
7. Report exact commands and test outcomes. Do not call skipped tests successful.
8. Keep future Studio capabilities out of the shipped UI until they work end to end.
