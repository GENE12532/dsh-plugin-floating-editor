# Changelog

## 0.1.2

- Replace the misleading "the selected passage is not in the saved file; save
  the file first" error with an accurate one. The cause is version skew: a page
  refresh updates the browser half, but the Host half keeps running the code
  loaded when DeepSeek Harness started. On a CRLF file that old Host slices the
  raw text with LF offsets and rejects a multi-line selection.
- Add a `/version` contract probe. When adding an annotation to a CRLF file
  against a stale Host, the panel now says to restart DeepSeek Harness (a page
  refresh cannot reload the Host) instead of sending the person to save a file
  that is already saved. LF files keep working without a restart.
- Add an end-to-end regression test for this stale-Host message (5 tests).

## 0.1.1

- Fix annotation anchoring on CRLF files: the editor buffer is normalized to LF
  (what a textarea exposes) and the Host anchors on the same text, so a note
  quotes the selected passage instead of the paragraph above it.
- Keep the selection highlighted while the note composer is open: the passage
  being annotated is drawn as a pending mark, even after the editor textarea
  loses focus.
- Save keeps the file's own line endings (a CRLF file stays CRLF).
- Migrate annotations written by 0.1.0 (quotes containing `\r\n`) to LF
  coordinates on read instead of reporting them as `lost`.
- Wrap the floating editor in an error boundary so a render failure cannot take
  down the conversation; add `npm test` (real Host routes + real React component
  in jsdom) and `scripts/rollback.mjs` with the
  `checkpoint/pre-annotation-fix` tag.

## 0.1.0

- First public release.
- Floating editor overlay over the conversation (workspace browser + in-place editing).
- Highlights and annotations with quote-based re-anchoring; editable highlight layer.
- Annotations rail with resize, collapse, locate, edit, resolve and delete.
- Annotation strip above the composer: list, insert, copy, drag into the composer.
- Agent tool `file_annotations` (`list` / `add` / `update` / `resolve`).
- Loopback-fenced Host routes; edits restricted to registered workspace folders.
