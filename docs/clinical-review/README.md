# Clinical review pack (KB 1.19.1, 2026-12-15)

`Entopic_clinical_review_pack_KB-1.19.1.xlsx` lets a panel of 2 or 3
optometrists or ophthalmologists review every one of the 818 conditions.
Nothing here is a clinical sign-off. The knowledge base was read, not changed.

- One sheet per subspecialty (the KB's 9 domains), plus a "How to review"
  sheet and a "Summary" sheet that counts progress.
- Each row: required, supporting and contrary findings in the app's own
  wording, age rule, urgent flag, onset/course, confirming tests, exclusions,
  ICD-10 code (with the caution note from `knowledge/icd-map.js`), source,
  the source's PubMed publication type, the About text, and the sign-off
  fingerprint (`signoffHash` in `js/kb-signoffs.js`).
- Columns for reviewers A, B and C: decision, whether the urgency is right,
  comments. "Panel outcome" fills itself in (Not started / Needs a second
  reviewer / Agreed / Discuss).
- 241 rows are marked "Check first" and sorted to the top of each sheet:
  sources that are case reports, lectures, non-English or published before
  2000; urgency calls and other notes from
  `docs/CLINIC_EXPANSION_2026-12-15.md`; proposed age groups; and conditions
  named in open items of `NEEDS_REVIEW.md`.
- The 394 conditions from before KB 1.19.0 have no source on file; the pack
  says so in their Source column.

Agreed rows are then verified in the app's Clinical Review Queue under the
reviewing clinician's name, so the fingerprint is stored with the sign-off.
If the knowledge base changes, the pack must be rebuilt so fingerprints match.
