# Rolling Entopic out to a class or a department

*Written 2026-12-15 for Entopic 1.8.0. Plain-language guide for tutors,
course leads and IT staff.*

Entopic runs in the browser and keeps its data on the device. That does not
stop a department using it with a whole cohort: work goes out to students as a
**class file** and comes back as **report files**. There is no server to run,
nothing to buy and no student accounts to create.

## Who uses which part

| Who | Tab | What they get |
|---|---|---|
| Students | **Study** | *My course*: their class's set work and a syllabus with one clear next step. *Practise*: simulated patients, the OSCE circuit, quizzes, full practice exams. *My progress*: competency logbook, analytics. *Learn & reference*: casebook and the condition library. |
| Tutors, demonstrators, course leads | **Teaching** | *Classes & set work*: make a class, set work, send the class file, import reports, gradebook and CSV. *Syllabus*: what students work through and how much of it is clinician-reviewed. *Supervision & assessment*: competency framework and sign-off, case review, analytics. *Teaching material*: casebook and knowledge base. |
| Researchers | **Research** | Unchanged: consented, de-identified data and analytics. |

## A term, step by step

**Tutor, once:**
1. Teaching → *My classes* → **New class**. Give it a name, course code, term
   and institution.
2. **Set work** on the class. Each assignment is a rule (which conditions, how
   hard, how many cases, a due date), not a fixed list, so every student gets
   fresh cases.
3. **Download class file** and send it the way you send any file: your LMS,
   email or a shared drive.

**Each student, once:**
4. Open Entopic, go to Study → *My class* → **Join a class**, type their name
   (and student ID if the course uses one) and choose the class file.

**During the term:**
5. Students work through their set work and their syllabus.
6. When work is due they press **Download my progress report** and hand the
   file in through the LMS like any other submission.
7. The tutor selects all the report files at once in **Import student
   reports**. The gradebook shows each student against each assignment. Use
   **Download CSV** for the LMS, or **CSV without names** to share with a
   colleague.

**Changing the work:** set or remove assignments, download the class file
again and resend it. Students choose **Load an updated class file**. Each
download is numbered, so an older copy can never roll a student's work back.
Work you remove is hidden from students, not deleted, so their attempts stay
on record.

## What the files contain

- **Class file:** class name, code, term, institution, tutor's name, the
  assignment rules and the syllabus setting. No student data.
- **Report file:** the student's name and ID, their progress on each
  assignment, and a summary of their syllabus mastery. Only simulated-case
  results. Nothing from any patient record can get into it.

Both carry a fingerprint. If a report is changed after the student exported
it, the gradebook marks it **edited**. That catches accidents and casual
edits; it is not proof against someone determined, so treat it as a reason to
ask, not as evidence of misconduct.

## Before you rely on it

- **Clinical content is provisional.** All 818 conditions are still awaiting a
  clinician's review, and students are told so at the top of the Study tab.
  A class can be limited to reviewed conditions (Edit class), but with none
  reviewed yet the syllabus would be empty.
- **The syllabus is a teaching default.** The nine-module order (refraction
  and binocular vision first, neuro-ophthalmology last) and the 80% "stage
  done" mark were chosen in software, not taken from a published curriculum.
  If your programme follows a different order, tell the Entopic team.
- **The gradebook reports activity, not marks.** It shows attempts, cases
  done and accuracy. Marking stays your judgement.
- **Names in a small class.** "CSV without names" replaces names and IDs with
  Student 1, 2, 3. In a small class the pattern of results can still point to
  a person, so share it with the same care as the named file.
- **Backups.** Classes and imported reports are part of the device backup
  (Settings → backup). A restore merges them, so restoring an old backup
  never drops a class created since.

## Online classes (optional)

Everything above works with files alone. A department that runs its own
Supabase project (the same one a clinic uses for Cloud Sync, or a separate
one for teaching) can also put a class **online**:

1. **Server.** From v1.11.0 Entopic's own server is built in, so there is
   nothing to enter. A department that runs its own project enters the
   project's address and public key under Account › Cloud Sync instead, after
   applying `db/migrations/007_education.sql` to it (see For IT).
2. **Put the class online.** On the tutor's class card: *Put this class
   online*, then sign in or create an account. The card shows a 12-character
   code, like `ABCD-EFGH-JKMN`. Share it the way you would share the class
   file. *Code…* changes it if it leaks; students already in the class stay.
3. **Students join with the code** from the Study tab (*Join with a code*). A
   student who already has the class file sees *Go live*: the file carries the
   server's address, so their device connects after they confirm. A device
   already connected to a different project is never changed.
4. **Work and progress move by themselves.** New or changed set work reaches
   students the next time they open the app (about once a minute while it is
   open). Each student's progress fills the gradebook, which refreshes every
   20 seconds while it is open. Rows from the server show a dot and are keyed
   to the student's account, so two students with the same name stay apart.
5. **Logbook sign-off.** Students send waiting claims to the class with
   *Send claims* (they are reminded to keep patient identifiers out of
   reflections). The tutor sees *Sign-off (n)* on the class card, sets the
   level, adds a comment, and accepts or declines. The server checks the
   signer is a tutor of that class and not the student, and records the
   signer's account and the time; the decision comes back to the student's
   logbook as signed by that account.
6. **Supervisors at other sites.** A supervisor joins with the same code; the
   tutor opens *Students* and makes them a co-tutor. They can then see the
   progress and sign off claims for that class from their own device.

What goes to the server: the class file (set work, class name, tutor name),
each member's name and optional student ID as they typed it, each student's
progress report (simulated-case work only), and logbook claims **without**
the visit or patient they came from. Students are never made members of a
clinic, so an online class gives no access to patient records.

Taking a class offline (or deleting it) removes it from the server with its
members, reports and claims. Reports already in the tutor's gradebook stay on
the tutor's device.

## For IT

- Hosting is the same static site. Files alone need no service, port or
  database. Online classes need the department's Supabase project with
  `db/migrations/007_education.sql` applied (additive: four `edu_*` tables,
  row-level security on all of them, and three functions for joining,
  sign-off and changing the code). `tools/db/verify-migrations.js` runs the
  access rules against a real Postgres.
- New on-device stores: `classes` and `class_reports` (classified in
  `js/data-classification.js` as assessment records, like the competency
  logbook; mirrored and backed up).
- Files are plain JSON (`format: "entopic-class"` and
  `"entopic-class-report"`, `format_version: 1`), at most 512 KB each, and are
  validated field by field on import. Spreadsheet formulas are neutralised in
  the CSV export.
