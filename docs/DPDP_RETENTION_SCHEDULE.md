# Record retention schedule — DRAFT

> **Draft for the founder's and a lawyer's review. Not legal advice.**
> The period, and whether optometry records have a statutory minimum, are
> the clinic's legal decisions. Listed in `NEEDS_REVIEW.md`.

## 1. The rule the app applies

> Keep each patient record for at least **N years after the last visit**
> (default **3**, allowed range 3 to 30, set in Admin). For a child, keep it
> at least N years after their **18th birthday**, if that is later. After
> that, an administrator reviews it and either erases it or puts it on hold
> with a reason.

The app **never erases anything by itself.** It lists what is due; a person
decides.

## 2. Why this shape

| Point | Source |
|---|---|
| Erase once the purpose is served, unless retention is needed to comply with a law | DPDP Act s.8(7) |
| A child is anyone under 18 | Act s.2(f) |
| Physicians keep indoor patients' records for 3 years from the start of treatment | IMC Regulations 2002, reg 1.3.1. Applies to registered medical practitioners, **not** optometrists; used here only as a floor by analogy |
| The existing archive feature already refuses to treat records as disposable inside 3 years | `js/storage-archive.js` |
| The automatic 48-hour pre-erasure notice in Rules r.8(1)-(2) | Applies only to the classes of Data Fiduciary listed in the Third Schedule (certain large e-commerce, online gaming and social media platforms), **not** clinics. Not built |
| Logs and related personal data kept for at least one year | Rules r.6(1)(e); r.8(3) for Seventh Schedule purposes. The app's audit log and disposal records are kept indefinitely, which meets this |

Three years is the lowest defensible number, not a recommendation. Many
clinics keep eye records longer (for example for glaucoma or paediatric
follow-up, or because of limitation periods for negligence claims). The
clinic should set the period on a lawyer's advice.

## 3. How it works in the app (`js/privacy.js`)

- **Review list** (`retentionReview`): for every real patient, the clock
  starts at the newest visit (or registration when there is none). A record
  is **due** once the period has passed. Never due: records still in
  progress, practice (student) exams, records with no usable date, and
  records on hold.
- **Hold** (`retentionHold`): a reason is required (complaint, claim,
  patient's request, still under care). Audited. Released with
  `retentionRelease`.
- **Erase** (`retentionErase`): administrators only, only for a record on
  the due list, confirmed by typing the patient's name. It removes the
  patient and all their visits from the device and sends deletes to the
  clinic's other devices through cloud sync (the same path as
  `deletePatient()`), but **does not** download a snapshot: keeping a copy
  would defeat the erasure.
- **Disposal record**: patient id, MRN, last activity, due date, number of
  visits, period used, when and by whom. No name and no clinical content.
  This is the clinic's evidence that erasure followed its own rule.

## 4. What the app cannot erase

- **Backup files, archive files and delete snapshots** already downloaded.
  The clinic must destroy old copies on the same schedule. The erase prompt
  says so.
- **Automatic snapshots** on the device (`js/storage-autobackup.js`) roll
  over on their own.
- **Restoring an old backup** brings erased records back. The review list
  flags such records ("erased earlier and back on this device") so they can
  be erased again.

## 5. A patient asks for erasure

Act s.12 gives the right to ask; the clinic must erase **unless**
retention is necessary for a legal purpose. For a record still inside the
period, the clinic explains why it is keeping it (the notice says so) and
puts a hold on it once the period ends if a reason still stands. For a
record already due, use **Erase…** in the review list. There is still no
general delete button for records inside the period (see `NEEDS_REVIEW.md`).
