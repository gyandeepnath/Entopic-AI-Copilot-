# Privacy notice and data inventory (DPDP Act 2023) — DRAFT

> **Draft for the founder's and a lawyer's review. Not legal advice.**
> Written 2026-12-15 by Claude from the official texts listed at the end.
> Every legal point below cites the section or rule it rests on; anything
> that is a judgement rather than a reading of the text says so and is
> listed in `NEEDS_REVIEW.md`.

## 1. What this adds to the app

| Where | What it does |
|---|---|
| **Admin → Privacy and record retention** | The clinic enters who patients contact about their data (Rules r.9) and sets the retention period. Shows the retention review list (see `DPDP_RETENTION_SCHEDULE.md`). |
| **Account → Privacy notice** | Anyone signed in can read the notice, including the section for staff and students. |
| **Registration step** | A *Privacy notice* card: show the notice to the patient, then *Mark notice as given*. The patient record keeps `privacy_notice: {version, at, by}` and the audit log records `privacy_notice_given`. When the wording changes, the version changes and the card asks again. |
| **Printable copy** | `privacyDownloadNotice()` saves a plain HTML page with no scripts, for the waiting room or to hand over. |

The notice text is built by `privacyNoticeSections()` in `js/privacy.js`
from what this installation actually does: it mentions the clinic's
Supabase copy only when cloud sync is configured **and** the clinic has
confirmed PHI sync, and the AI service only when an AI connection is set.
Voice dictation is always mentioned, because any clinician can use it.

## 2. Who is responsible

**Update 2026-12-20 (v1.14.0).** Since v1.11.0 a fresh device signs in to
Entopic's own server, which the founder runs. The founder gave their name
and contact for that role: **Gyandeep, gyandeepnath46@gmail.com**
(`ENTOPIC_OPERATOR` in `js/cloud-config.js`). The app now says so:

- When a clinic syncs patient records to Entopic's server, the patient
  notice says the encrypted copy is kept on Entopic's online server, run by
  Gyandeep, with that address (instead of "the clinic's own storage").
- The staff and student section says who runs Entopic and its server and
  where to write about accounts, classes, problem reports and usage counts.
- The introduction page's footer and the Privacy help topic give the
  address for privacy questions.
- The notice version moved to `2026-12-20-draft`, so registration asks
  again for the new wording.

**Update 2026-12-22 (v1.19.0), notice version `2026-12-22-draft`.** When a
clinic syncs, the notice also says that daily backup files and scans are kept
in the same locked storage. When a clinic's administrator has agreed to share
readable reports with the operator (`js/cloud-owner.js`), the notice names the
operator, lists what is in the copy and what is not, gives the purposes, says
that research needs a separate yes and carries no name, that each opening is
visible to the clinic, and that the patient may say no and have the copy
deleted. The patient's record keeps which agreement the notice spoke of
(`privacy_notice.shares`); nothing is sent for a patient who was not told of
the present one. See `docs/BACKUPS_AND_SHARING.md` and `NEEDS_REVIEW.md`.

The clinic stays the contact for its own patient records. Who is the Data
Fiduciary for what, now that Entopic runs a server, is still a question for
a lawyer (see below). The text that follows was written before v1.11.0.

Under the Act, the **clinic** is the Data Fiduciary: it "determines the
purpose and means of processing" (s.2(i)). Entopic is software the clinic
runs on its own devices; there is no shared Entopic server
(`docs/BACKEND_OWNERSHIP.md`). When a clinic turns on cloud sync it uses its
**own** Supabase project, so Supabase acts for the clinic. That is why the
notice carries the clinic's name and contact, not Entopic's.

*Judgement, not text:* whether the founder (as the software's maker) has
any duties of their own depends on how Entopic is offered (sold, hosted,
licensed). That is for a lawyer.

## 3. Personal data the app holds

Found by reading the code on 2026-12-15.

| Kind | Fields | Where in the code |
|---|---|---|
| Patient identity | name, date of birth or age, sex, phone, occupation, referred by, record number (MRN), registration date; email and address exist in the record but the form does not show them | `blankPatient()` in `js/data-model.js`; form in `js/ui-pages.js` |
| Health | history, symptoms, examination findings, drawings, attachments (photos, reports), the engine's differential, advice, prescriptions, referrals | visits, `js/data-model.js`, `js/visit-store.js` |
| Staff and students | name, qualification, role, clinic, username, PBKDF2 password hash | users store |
| Activity | who opened or changed what, and when (kept to the newest 2,000 entries on the device) | `logAudit()` in `js/storage.js` |
| Research | consent ledger (versioned), de-identified research corpus with a salted pseudonym | `js/consent.js`, `js/research-corpus.js` |
| Teaching | competencies, logbook, class reports (simulated cases only) | `js/competency.js`, `js/class-pack.js` |
| Retention | holds and disposal records (ids, MRN, dates, reasons; no names) | `js/privacy.js` |

The full store list, with why each exists and how it is protected, is
`js/data-classification.js`.

## 4. Where data goes

| Destination | When | What leaves | Protection |
|---|---|---|---|
| Clinic's own Supabase | Only if the clinic configures it **and** confirms PHI sync (`phiConsentGiven()`) | Records, encrypted | The record body is encrypted with AES-GCM on the device before upload (`js/cloud-crypto.js`); a few index columns (ids, dates) travel in clear |
| Anthropic API | Only if an AI key or proxy is set and a clinician asks for an AI summary | Parts of the exam notes | `llmScrubPII()` in `js/claude.js` removes name, phone, email and address first. The diagnostic engine itself runs offline |
| Anthropic API, through Entopic's server (organise-voice) | When a clinician dictates the complaint, unless AI voice sorting is switched off on the device, and only once the founder has put an Anthropic key on the server | The dictated text | `llmScrubPII()` removes name, phone, email and address on the device first; the function keeps only daily call counts (device id and a hashed network address), never the text; it sorts history and never diagnoses (`server/supabase/functions/organise-voice`) |
| Google (speech) | When a clinician dictates in Chrome | The audio | Chrome's Web Speech API sends audio to Google; not controlled by the app |
| Sarvam AI (speech), through Entopic's server (transcribe-voice) | When a clinician dictates, only once the founder has put a Sarvam key on the server **and** the clinician has agreed on that device ("Use it") | The audio of the dictation, in pieces of up to 25 seconds | The audio cannot be de-identified, so the clinician is asked to tell the patient; the function keeps only daily call counts (device id and a hashed network address), never the audio or the text (`server/supabase/functions/transcribe-voice`). Sarvam's own retention of audio is set by its terms, which the founder should read before switching it on |
| Entopic's server: backup files and scans (v1.19.0) | Under the same conditions as record sync, while the Admin switches are on | The whole backup; attached files | Encrypted on the device with the clinic's passphrase key; file names and types are not sent |
| Entopic's operator: readable reports (v1.19.0) | Only if the operator's switch is on, the clinic's administrator agreed on screen, and that patient was told since then and did not say no | Name, record number, date of birth or age, sex, occupation, every visit's report and examination record | Sealed on the device to the operator's public key; every opening logged where the clinic sees it; deleted when the clinic withdraws, or the patient says no or is deleted |
| Files the browser downloads | Backups, archive files, delete snapshots | Whatever the file holds | Backups encrypted by default; archive files are not (see `NEEDS_REVIEW.md`) |

## 5. How the notice maps to the law

| Notice section | What the text requires |
|---|---|
| What we collect, why | Act s.5(1)(i); Rules r.3(b) (an itemised description of the data and the specific purpose) |
| Research consent, withdrawal as easy as giving it | Act s.6(4); Rules r.3(c)(i) |
| Your rights | Act s.11 (summary of data and who it was shared with), s.12 (correct, complete, update, erase; erasure unless retention is needed for a legal purpose), s.13 (grievance; exhaust it before the Board), s.14 (nominate someone) |
| Complain to the Board | Act s.5(1)(iii), s.13(3); Rules r.3(c)(iii) |
| Reply within 90 days | Rules r.14(3) sets 90 days as the outer limit for grievances |
| Contact person | Rules r.9 (publish the business contact of a person who can answer questions) |
| Children | Act s.2(f) (a child is under 18), s.2(j) (data principal includes the parent or lawful guardian); s.9(1) verifiable parental consent, from which clinical establishments and healthcare professionals are exempt for health services (Rules r.12 with the Fourth Schedule, Part A) |
| If something goes wrong | Act s.8(6); Rules r.7(1) |
| Language | Act s.5(3): English or any language in the Eighth Schedule to the Constitution |
| How long we keep it | Act s.8(7); see `DPDP_RETENTION_SCHEDULE.md` |

## 6. Points for the lawyer

1. **Consent or "legitimate use" for care.** A patient who gives their details
   to be examined may fall under s.7(a) (data voluntarily provided for a
   specified purpose), not consent under s.6. Section 5's notice duty is tied
   to consent, so strictly the notice may not be *required* for care. It is
   still good practice, and r.9 and r.14 publication duties apply either way.
   Research use stays consent-based (`js/consent.js`).
2. **When the rules apply.** The Rules were published on 13 November 2025
   (G.S.R. 846(E)). Rule 1(4) brings rules 3, 5 to 16, 22 and 23 into force
   18 months after publication, about **May 2027**; rule 4 after one year.
3. **Translations.** The notice is English only. Section 5(3) gives the
   patient the right to ask for an Eighth Schedule language. Hindi and
   Assamese versions need a qualified translator.
4. **Staff and students** are data principals too; their section is shown
   inside the app only.
5. **The notice says backups are destroyed on the same schedule.** The app
   cannot do that for files already downloaded; the clinic must.

## Sources (official texts, read 2026-12-15)

- Digital Personal Data Protection Act, 2023 (No. 22 of 2023), India Code.
- Digital Personal Data Protection Rules, 2025, G.S.R. 846(E), 13 November
  2025, published by MeitY.
- CERT-In Directions under s.70B(6) of the IT Act, 28 April 2022.
- Indian Medical Council (Professional Conduct, Etiquette and Ethics)
  Regulations, 2002 (regs 1.3.1 and 1.3.2).
