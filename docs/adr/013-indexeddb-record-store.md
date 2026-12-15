# ADR-013 — Patient records live in IndexedDB, read synchronously from memory

**Status:** Accepted, 2026-12-15. Supersedes the record part of ADR-003.

## Context
ADR-003 put every record in `localStorage`. Measured, that is ~9 MB per site:
about 3,000 patients or 9,000 visits, after which the clinic stops saving.
IndexedDB holds hundreds of MB, but it is asynchronous, and the whole app reads
records synchronously (`loadPatients()` returns an array, in hundreds of
places). Making every caller async would touch most of the codebase and every
clinical screen.

## Decision
`js/record-store.js` keeps the patient records (`patients`, `visits`,
`visit_index`, `visit_<id>`, `premigration_*` and quarantined copies of
damaged ones) in an IndexedDB database, `entopic_records`, and serves them
synchronously from memory:

- **Start-up reads every record once**, as its raw JSON text. The app does not
  start (and sign-in waits) until this has finished. While it is running,
  record reads return "nothing available" and writes are refused, exactly as a
  locked vault does, so an empty list can never be saved over the records.
- **Reads are unchanged.** Memory holds strings, never parsed objects, so
  `loadStore()` still parses a fresh copy on every call (§4's rule).
- **Writes** update memory at once and reach IndexedDB a moment later, all
  writes made together in one transaction. If IndexedDB refuses, memory is put
  back to what the disk holds and the usual write-failure banner is raised.
- **The one-time copy** copies every record byte for byte (ciphertext stays
  ciphertext, damaged data stays damaged), reads it all back and compares it
  exactly. Only a perfect copy switches the device over; anything else is
  discarded and the device carries on in `localStorage` as before. The old
  copies are removed at the **next** start, and only when unchanged; a copy an
  older tab changed after the move is taken in if IndexedDB did not change
  that record, otherwise kept and reported, never deleted.
- Accounts, settings, secrets, the audit trail and the knowledge-base overlay
  stay in `localStorage`. They are small, and some are read before IndexedDB
  can answer.
- The encryption vault (ADR-007), the safety mirror and cloud sync are
  unchanged in what they do; they reach records through the same functions
  (`storeRawGet/Set/Remove/Keys`).
- Without IndexedDB (some private windows), nothing moves and nothing changes.

## Consequences
**Good.** The ceiling becomes the browser's IndexedDB quota, typically a share
of free disk. Tested at 10,000 patients and 30,000 visits (over 9 million
characters). No clinical screen changed.

**Costs.**
- Every record is held in memory, about the size of the records themselves
  (tens of MB at the sizes above). Fine on a clinic computer; it is what makes
  synchronous reads possible.
- `patients` is still one array, parsed whole on each read. At 10,000 patients
  that is a few milliseconds per read; splitting it per patient (as visits were
  in 2026-08) is the next step if a clinic grows far beyond that.
- A second open tab learns of another tab's saves through a message
  (`BroadcastChannel`), a few milliseconds late, instead of instantly.
- The browser may still clear site data under storage pressure unless the site
  asks for persistent storage (`navigator.storage.persist()`), which Firefox
  shows to the user as a permission prompt. Not done here: a decision for the
  founder (see NEEDS_REVIEW.md). The safety mirror and backups still apply.

## Revisit when
A clinic passes ~20,000 patients on one device, or records need querying
(search, reports) without loading them all into memory.
