# Changelog — Entopic

All notable changes are recorded here, newest first. Each entry says **what**
changed, **why**, and any **divergence** from `ARCHITECTURE.md` (which is a
strong hypothesis, not a contract — the code is the source of truth).

---

## 2026-12-22 — Internal documents are no longer public (v1.19.15)

**Why:** the founder's decision. Anyone could open Entopic's reviews and manuals
on the website and in this repository.

**What:** they moved to the private repository `entopic-internal-docs`. The
website now serves the app and its user guides only (`_config.yml`), and
`tests/public-files.test.js` keeps it that way. The readme is short, and a
practice that wants its own server has a guide of its own (`docs/OWN_SERVER.md`).

## 2026-12-22 — The diabetic reminder stays until the retina is seen (v1.19.14)

**Why:** "Diabetic patient — dilated fundus examination indicated" went away
after any entry on the Fundus step, even with Dilated set to No. The founder
decided that it stays.

**What (js/engine-inputs.js `engineRetinaSeen`, js/engine.js):**
- It clears when a fundus look is recorded with Dilated set to Yes, or when a
  retinal photograph or macular OCT of both eyes is recorded at the visit, typed
  or marked done on this visit's order.
- Drops alone, one eye, a test ordered but not done, another visit's test, and an
  RNFL or ganglion-cell OCT do not clear it.
- The panel updates as Dilated or the macular thickness is entered, not only on
  leaving the step.

## 2026-12-22 — No false "another window" warning on a new exam (v1.19.13)

**Why:** seen on the live app with one window open: a new or follow-up exam
said "Another window saved this visit while you had it open" the first time it
was saved, and kept a spare copy of the visit as a conflict. The save compares
the visit with the stamp this window last saw, and a visit made here never set
that stamp, so it still held the one from the exam before. Approved by the
founder, 2026-12-22.

**What:** `newPatient()`, `openPatient()` (`js/app.js`) and
`startFollowUpVisit()` (`js/ui-chart.js`) record the stamp when they make the
visit. A real save from a second window is still caught and still kept. Two
tests in `tests/concurrent-writers.test.js` fail without the change.

## 2026-12-22 — Backups are on for the live server (v1.19.12)

- **Migration 012 is on the live server**, confirmed by the founder. Its tables,
  policies and functions were compared with the tested copy and are the same,
  and a run-through as a clinic, an outsider and the owner behaved as in the
  tests; that run was undone, nothing of it is stored.
- A switch now reaches a device where nobody is signed in within the hour, not
  twelve, and Account and Admin ask the server each time they are opened
  (js/cloud-backup.js, js/ui-backups.js).

## 2026-12-22 — An archived visit never gains a diagnosis (v1.19.11)

- When an old visit moved to an archive file, the short entry left behind stored
  Entopic's first suggestion as the "leading impression" if the clinician had
  chosen none. It now stores the clinician's diagnosis only, and the suggestion
  under its own name. The chart never showed this field.

## 2026-12-22 — A full-width diagnosis box on a phone (v1.19.10)

- On a phone, the box for writing your own diagnosis was cut short beside its
  first button. It now takes the full width, with both buttons under it.

Everything up to v1.19.13, in full, is in the private repository
`entopic-internal-docs` (see `CLAUDE.md`).
