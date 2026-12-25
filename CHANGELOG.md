# Changelog — Entopic

All notable changes are recorded here, newest first. Each entry says **what**
changed, **why**, and any **divergence** from `ARCHITECTURE.md` (which is a
strong hypothesis, not a contract — the code is the source of truth).

---
## v1.19.112 / KB 1.19.44 — one patient's dictation never reaches another record

A dictation, its status line, Undo filling, the live sorting, the AI sorting reply and the exam-notes preview now belong to the visit they began in; a different visit ignores them, and opening another patient or visit, Home, sign-out, lock or deleting the open patient clears them. A recording still running when the record changes is dropped, and a Sarvam piece written out late is ignored. Approved by the founder.

---
## v1.19.111 / KB 1.19.44 — look-alike batch 1: kept urgent rows, arteritic AION, Acanthamoeba ring infiltrate, sebaceous carcinoma

Up to 2 urgent conditions that the eight-row limit would push off now stay below the eight with their warnings. Arteritic AION is raised by jaw claudication, scalp tenderness and a swollen disc at 50 or over. A ring infiltrate supports Acanthamoeba keratitis; a swollen disc moves occult giant cell arteritis to arteritic AION; a chalazion or posterior blepharitis supports sebaceous carcinoma. Sign-offs reopened: arteritic AION, Acanthamoeba keratitis, sebaceous carcinoma. Approved by the founder.

---
## v1.19.110 / KB 1.19.44 — a relative's symptom covers its first phrase only

Typed complaints: a symptom a relative had now covers only its first phrase, so a symptom typed after it is read as today's ("maternal uncle had night blindness suddenly cannot see from left eye" keeps the sudden vision loss). When it is unclear whose a later symptom is, it is kept as today's. No alert, condition or sign-off changed.

---
## v1.19.109 / KB 1.19.44 — Typed complaints: denials, past and family history, recent eye surgery and contact lenses

Contracted denials and list denials read correctly; a past time or a relative's illness reaches only its own event, so today's symptom stays; lost or reduced sight within days counts as sudden; white pupil in a child; an eye that won't open; two new same-day alerts (red, painful or blurred eye within six weeks of eye surgery; painful red eye in a contact lens wearer), approved by the founder, register rows unsigned.

---
## v1.19.108 / KB 1.19.44 — Step 3: common conditions from the complaint

Typed and chip complaints now reach common conditions found from the story (subconjunctival haemorrhage, zoster, Bell's palsy, gradual blur, blur after cataract surgery); conditions found by looking bring up the test that finds them; typed everyday words raise the same urgent alerts as their chips (sudden loss of vision first); new urgent alert for new facial weakness; dry eye and keratoconus can be reached from the complaint alone, starting low with what would confirm them (dry eye sign-offs reopened).

---
## v1.19.107 / KB 1.19.44 — Normal slit-lamp and fundus boxes lower conditions by one general rule

Switched on by the founder. Each slit-lamp and fundus box written as plainly normal in both eyes (lids, conjunctiva, cornea, disc and margin, macula, vessels, periphery, vitreous), with no finding tapped for that structure, lowers the conditions whose own required or supporting findings that structure would show: 692 conditions reached, against 341 before. Urgent conditions are never moved. Only plain normal words count; 'no' counts only in a set phrase (no breaks, no abnormality detected), so 'No clear foveal reflex' or 'Normal, no foveal reflex' is not read as normal. Measured on all 818 conditions: no urgent condition or banner lost, no condition's own picture leaves the top 3.

---
## v1.19.106 / KB 1.19.44 — Step 2 built, switched off: one general rule for normal slit-lamp and fundus boxes

Each slit-lamp and fundus box written as plainly normal in both eyes (lids, conjunctiva, cornea, disc and margin, macula, vessels, periphery, vitreous), with no finding tapped for that structure, argues against every finding that structure's own list can produce. The findings are built from the finding lists, so no condition is listed by hand; it reaches 692 conditions, against 341 for the hand-written rules. It goes by each condition's required and supporting findings only, never moves an urgent condition, and reads nothing from a part marked not done or unreliable. Switched off (NORMAL_GENERAL_ON) until the founder approves.

---
## v1.19.105 / KB 1.19.44 — No urgent banner is lost when acuity is entered

An urgent condition that had its banner before an acuity reading keeps it, even when acuity brings stronger urgent conditions onto the list (it was dropped as redundant: Eyelid Basal Cell Carcinoma in a subconjunctival haemorrhage picture). Measured on 818 pictures with one eye 6/60, both 6/60, one eye CF and one eye 6/18, comparing banners by condition name: the only banners that go are Superior Orbital Fissure Syndrome and transient retinal artery occlusion, which reduced vision argues against.

---
## v1.19.104 / KB 1.19.44 — Acuity counts: reduced vision, unequal vision, severe loss

Signed off by the founder: best-corrected (or pinhole) acuity worse than 6/12 (worse than 6/15 at age 3) gives reduced vision; 2 lines or more between the eyes gives unequal vision; worse than 3/60 asks for the severe-loss checks first (when it started, RAPD, dilated fundus) and raises no alert. An acuity reading never takes an urgent condition off the list: urgent conditions listed without it stay, as extra rows, unless reduced vision argues against them (Superior Orbital Fissure Syndrome, transient retinal artery occlusion). Measured on all 818 conditions with one eye 6/60, both eyes 6/60, and one eye CF: urgent rows lost fell from 40 to 6, alerts lost from 2 to 0, and the first eight rows of every list stay as they would be.

---
## v1.19.103 / KB 1.19.44 — Measured readings start to count: squint, pupils in the dark, eye surgery

One table in js/engine-inputs.js now turns measured exam boxes into findings. Live now, needing no new cut-off: any tropia written in the cover test counts as a manifest squint (a vertical one also as a vertical drift); pupils measured in the dark count towards anisocoria; an eye operation in the ocular history counts as previous eye surgery. New next tests: unequal pupils ask for dark sizes, lids and eye movements; a blurred disc margin asks to look for swelling; poor unaided acuity with no best-corrected or pinhole acuity asks for one. Acuity rows (reduced vision, unequal vision, severe loss) are built with sourced cut-offs and wait for the founder's sign-off before they run.

---
## v1.19.102 / KB 1.19.44 — Every exam box updates the list as you type

About a hundred exam boxes (pupil size, CCT, OCT, pachymetry, colour vision scores, history and medicines, binocular vision and more) saved their value without asking the engine again, so the list, alerts and next tests changed only when the step was left. One page-wide refresh now runs a moment after typing stops, for every box.

---
## v1.19.101 / KB 1.19.44 — Notes box keeps readings beside an unreliable remark

A pressure, cup:disc or acuity in the same sentence as 'unreliable', 'poor cooperation' or similar is now written, and the part stays marked unreliable, so a high pressure raises its alert and a normal reading never counts as normal. Hypertropia keeps its prism size, 'declined' reads like 'refused', and 'Left abduction deficit' names the eye.

---
## v1.19.100 / KB 1.19.44 — What changed starts fresh for a new patient

- Found on the live site: the What changed box on a new patient listed the previous patient's conditions as 'Off the list'. It now starts empty for each patient and visit.

---
## v1.19.99 / KB 1.19.44 — normal tension glaucoma drops off above 21 mmHg

- Founder decision (2026-12-25, "Drop it above 21"): normal tension glaucoma comes off the list when the pressure is above 21 mmHg in either eye. 21 itself still lists it. A pressure marked unreliable or not done removes nothing. The glaucoma entry itself is unchanged, so no sign-off is reset; open-angle glaucoma, glaucoma suspect and every warning score exactly as before.

---
## v1.19.98 / KB 1.19.44 — reopened visit shows current suggestions

- A visit opened again shows suggestions worked out from the record as it stands, not the ones saved with it. Found on the live site: a declined gonioscopy was still offered until something changed.

---
## v1.19.97 / KB 1.19.44 — untrusted and declined results, one-eye notes, thickened macula

- A pressure marked unreliable or not done no longer counts as a normal pressure, so it can no longer lower glaucoma. Every other normal result already skipped such parts; they now share one check.
- A test the patient declined is shown as declined in Suggested next and Check next, with another way where one is sound (Van Herick or anterior segment OCT for gonioscopy, a rebound or non-contact tonometer for pressure, an undilated view or photography for the fundus). A test judged not indicated is not suggested again. A part marked unreliable is suggested again as a repeat.
- The blur work-up counts an unreliable part as not done and skips a declined one, and says what was not finished instead of 'all done and normal'.
- Exam notes: a one-eye eye movement deficit, a squint (with its size, distance or near, constant or intermittent, or alternating) and an abnormal Amsler grid are written to their boxes for the eye named. A finding with no eye named is written without an eye, never as both. A finding said to be resolved, recovered or old is read as a past one.
- An OCT central macular thickness of 320 µm or more is read as a thickened macula. Its cut-off waits for a clinician's sign-off.

---
## v1.19.96 / KB 1.19.44 — notes box: no one-eye normal in a box kept for both eyes; reads RAPD LE, PERRLA and field defects

- Exam notes: a normal given for one eye no longer fills a box that holds one value for both eyes (RAPD, eye movements, cover test, colour vision, Amsler grid). Such a box takes a normal only when the note gives it for both eyes or names no eye, and nothing in the note speaks against that part in either eye. "No RAPD RE, RAPD LE" now records RAPD in the left eye.
- Exam notes now read "RAPD LE", "PERRLA" (both pupils react, brisk) and visual field patterns such as "VF LE arcuate defect" into the field pattern box.
- The engine reads the field pattern box: a defect written there counts as a field defect. It did not before.
- The generated-notes test covers the shared boxes (20,000 notes, none failing).

---
## v1.19.95 / KB 1.19.44 — What changed says the cause once

- Side panel, What changed: when a new alert stands beside the changes, the cause ("Since your last entry (added high IOP, increased cup:disc)") is now said once above its lines, instead of being repeated on each one.

---
## v1.19.94 / KB 1.19.44 — a note for the next clinician from the notes box shows at the next visit; slit lamp in the visit summary

- Exam notes: a note for the next clinician written from the notes box is set to show at the next visit, as the quick buttons already did.
- Patient chart: the visit summary lists the slit lamp when only grades (lens, cells) were recorded.

---
## v1.19.93 / KB 1.19.44 — blur work-up when the cornea is not recorded; a part the patient would not allow is recorded as not assessed

- Blur not explained: the step-by-step work-up now also starts when the lens, macula and retina are normal but the cornea was not written down. Recording the cornea is then its first step. A cornea with a finding still stops the work-up, because that finding may explain the blur.
- Exam notes: "uncooperative for gonioscopy" or "refused gonioscopy" on a part with nothing recorded now marks that part not assessed, with the reason Unable to cooperate or Patient declined. A part that already holds results keeps them and is marked unreliable, as before. Undo takes either back.

---
## v1.19.92 / KB 1.19.44 — condition search puts common conditions first; frame hint; examined parts in the visit summary

- Diagnosis search: among equal matches, conditions common in practice come first, in the order of the common-conditions list. A misspelt "glaucma" now lists primary open-angle glaucoma first, not ghost cell glaucoma.
- Prescription: when the powers need no particular frame, the frame box says that any frame type suits this prescription.
- Patient chart: the visit summary lists pupils, motility, binocular vision, gonioscopy, neuro and investigations when they were examined. Gonioscopy was missing before.

---
## v1.19.91 / KB 1.19.44 — The spectacle and uncooperative-patient examples on the live site

A refraction alone lists no condition in the differential (the refractive conditions are defined by symptoms), so the side panel now also shows the diagnoses from the prescription (for example compound myopic astigmatism H52.13 and H52.223) with an Add button. The test that settles a condition one requirement away is offered only beside a leader strong enough to be listed, and never one the record answers the other way (a myopic prescription offered Hyperopia). In the plain-words notes, a sentence such as "patient uncooperative for dilated fundus", "poor fixation on fields" or "small pupils, poor view" goes to the note for the next clinician and marks that part unreliable (Undo takes both back); a line headed "Note for next clinician:" or "Handover:" goes to the same note. After writing, the notes box lists the conditions the panel shows and the diagnoses from the refraction.

---
## v1.19.90 / KB 1.19.44 — More gaps from the founder's examples on the live site

A typed complaint of blurred vision with the cornea, lens, macula and retina recorded normal now brings up the blur work-up (pinhole, cycloplegic refraction under 40, near, tears, pupils, colour and Amsler, field, OCT); the work-up looked only for other words. Diminution of vision, decrease in vision and cannot see clearly are read as reduced vision. After the plain-words notes are written, the box also says when the blur is not explained yet and what to do next. The visual field stays on Check next after the fundus step is finished: the field is a test of its own.

---
## v1.19.89 / KB 1.19.44 — Gaps found running the founder's examples on the live site

With one clear leader the Check next list was empty: high pressure and a 0.7 disc led to ocular hypertension and nothing to do. A common condition that has the same findings and lacks one requirement now puts the test that settles it on the list (visual field first for POAG, then pigment dispersion, PXF material and shallow AC); recording open angles takes the angle question off, and a field entered in both eyes is not asked for again. A field, OCT or pachymetry result counts wherever the test is filed, and a cup:disc in both eyes answers the cup:disc questions. The side panel shows one What changed box; the newer reasons (a normal result you recorded) are added under the older one. After the plain-words notes are written, Urgent lists the alerts the panel shows, not urgent conditions with a weak match. The check before writing names each box in clinical words (Unaided VA, IOP, Cup:disc vertical, AC cells, Lens nuclear grade), and the notes box is full width.

---
## v1.19.88 / KB 1.19.44 — Two faults found on the live site

The side panel showed "Now leading: undefined" whenever the list changed without a new leader, or before there was a list; it now names a new leader only when there is one. After a practice case, "+ New Patient" or opening another patient kept the simulation banner and its hidden findings; starting or opening another patient now ends the simulation.

---
## v1.19.87 / KB 1.19.44 — The whole exam in plain words reads more of the exam

The plain-words exam box now also reads pupils (no RAPD, or an RAPD with its eye), eye movements, the cover test (orthophoria at distance, near or both), colour vision (a full Ishihara score only), the Amsler grid, lids and conjunctiva, tear break-up time and Schirmer, visual field MD, OCT RNFL and central thickness, each eye on its own and inside sound ranges. Headed lines go where they say: Dx or Impression to the diagnosis list (matched to a known condition and its eye where it can be), Plan to management, F/U or Review to follow-up, and C/O or History to the complaint. A diagnosis line also stops a normal in that part of the same eye. After writing, the box shows what Entopic now lists, any urgent condition and the next thing to check. Undo leaves a diagnosis that was already on the list.

---
## v1.19.86 / KB 1.19.44 — Condition search finds short forms, other names and close spellings

- **Search as you type now finds short forms, other names and close spellings,** in a list under the box that you tap to pick. It works where you add a diagnosis or differential, where you name a new condition, and on the Knowledge screen. Examples: POAG, NTG, CSR, BRVO and AMD each come up first; lazy eye finds the amblyopias, squint the strabismus conditions, pink eye conjunctivitis and stye Hordeolum; "keratoconous" finds Keratoconus and "glacoma" the glaucomas. Each result shows its ICD code and why it matched. When nothing matches, the list says so and you can add it in your own words.
- **The condition builder now warns about a near duplicate** found by short form, other name or close spelling, not only an exact name.

---
## v1.19.85 / KB 1.19.44 — Frame type and size in the prescription, with suggestions to take or leave

- **Frame type, frame size and frame notes are now boxes in the prescription** and print in the dispensing specification when chosen. Frame types: full rim, semi-rimless, rimless, children's with spring hinges, sports or safety. Sizes: small and round, small, medium, large, and deep for a reading zone.
- **Every empty dispensing box now shows the suggestion beside it** (lens type, material, coating, frame type and size) with a Use button, so each can be taken, changed or left. The frame suggestion uses the same optics as the frame advice: a strong minus or plus power gets a small, round full-rim frame, a child gets a frame with spring hinges, and a reading add gets a deep frame. Use all still fills only boxes that are empty.

---
## v1.19.84 / KB 1.19.44 — Diagnoses from the refraction, with codes, and a next step when it corrects only partly

- **The refraction now offers its diagnoses, with ICD-10-CM codes,** on the refraction step and at the top of the Diagnosis step, each with an Add button. Both eyes alike are one diagnosis ("Compound myopic astigmatism, with-the-rule (both eyes)", H52.13 and H52.223); otherwise one per eye. ICD-10-CM has no code for compound or mixed, so a compound myopic astigmatism is coded as myopia plus regular astigmatism. It also offers anisometropia (H52.31) at a difference of 1.00 D or more in spherical equivalent, and presbyopia (H52.4) with a reading add of +0.75 or more from 35. Codes checked against the FY2027 set. Added diagnoses carry their eye and code.
- **When the refraction corrects only partly**, it says what to do next, with a Go button: check pinhole first; if pinhole is better, re-check the refraction and look for irregular astigmatism with keratometry or topography; if not, look for another cause with the slit lamp, a dilated fundus and a macular OCT. Under 10, with anisometropia or with a high error, it adds a cycloplegic refraction and cover test for amblyopia.

---
## v1.19.83 / KB 1.19.44 — Tests not done or unreliable are handed on; notes addressed to a department and closed when dealt with

- **Mark a step's results unreliable.** Each exam step now has ⚠ Mark unreliable, with a reason (poor cooperation, poor fixation, responses varied, poor view, fixation losses, language). The results stay in the record, but a normal result there is never counted as normal, the step is still suggested as a next test, and the report and chart list it. A step marked ⊘ Not assessed works the same way: it is never read as examined.
- **The next visit is told.** The banner at the start of the next visit now lists what the last visit could not do and what it did not trust, with the reasons, even when no note was written.
- **A note can be addressed** to a department or clinician (optometry, contact lens, orthoptics, low vision, glaucoma, retina, cornea, paediatrics, neuro-ophthalmology, oculoplastics, front desk). It stays at each later visit until someone presses Mark as dealt with and says what was done, which is saved in that visit's record. The referral letter names whom the note is for.

---
## v1.19.82 / KB 1.19.44 — Next tests that fit, a work-up path for unexplained blur, and what changed with each entry

- **Check next now goes to the right step.** A finding is offered at the step that records it, so "Giant papillae" is no longer offered under Pressure. A step you have finished is not suggested again, and age, sex and already-normal results are never offered. Each condition counts by how close it is to the leader, so a weak rival can no longer fill the list. With high pressure it now suggests cup:disc ratio, corneal thickness, family history and diabetes.
- **A condition that a normal result argues against is not worked up further.** After a clear lens, Entopic no longer asks about glare and ghosting for cataract.
- **What changed with your last entry.** The panel now shows what moved and why, for example "Now leading: Primary Open Angle Glaucoma" and "Down: Primary Angle Closure Glaucoma (80 to 24): you recorded open angles on gonioscopy in both eyes", then the next thing to check.
- **Blur with a normal exam now has a step-by-step work-up** in place of one paragraph: pinhole and refraction, cycloplegic refraction under 40, near tests when the blur is at near, tear break-up time when it comes and goes, pupils, colour and Amsler, visual field, then macular and nerve fibre OCT. Each step shows when it is done and what was entered, and the first one not done has a Go button. Every result updates the list, so a field defect in one eye brings glaucoma and optic nerve causes up. When every step is normal, it advises electrodiagnostic tests and neuro-ophthalmology before a functional cause is considered.
- **Three more normal results count:** accommodation at or above the Hofstetter minimum in both eyes (under 40), a near point of convergence under 6 cm, and a macular OCT central thickness under 290 µm in both eyes. Each lowers only what it argues against. Measured on all 818 conditions with unrelated parts entered normal: no condition lost its own place, and no urgent row or warning was lost.

---
## v1.19.81 / KB 1.19.44 — Exam-as-notes: a cup:disc value stops a normal disc

- **A large or uneven cup:disc ratio now stops a normal disc.** "Fundus normal. CDR RE 0.3 LE 0.9" writes both ratios and a normal fundus for the right eye only, and lists the left. The thresholds are the ones the ranking already uses (0.6, or a difference of more than 0.2, in which case the larger eye is stopped). A ratio entered by hand counts too.
- **A normal is written whole or not at all.** If any box it would fill already holds something else (a PSC already entered against "Lens clear"), none of it is written for that eye, and the preview says why.
- Checked: a disc written as normal beside a cup:disc of 0.9, by note or by hand, does not lower glaucoma in the ranking. The normal-disc rule reads the ratio, not the word.

---
## v1.19.80 / KB 1.19.44 — Exam-as-notes back with a stricter reader

- **The exam written as notes is back, with a stricter reader** (js/exam-note.js). It still shows a preview eye by eye and writes nothing until you press Write these in.
- **Each eye word takes one value.** Clock times, targets, dates and doses are set aside first ("IOP at 10 am RE 18 LE 20", "IOP target 14, RE 22 LE 24"). If any number is left over ("IOP RE 18 20 LE 22"), nothing from that sentence is written and it is listed.
- **A refraction is written whole or not at all**, so a cylinder is never kept without its axis or dropped silently ("Rx RE -2.00 -1.00 x 90 LE plano"). A pinhole acuity goes to the pinhole box ("VA RE 6/60 PH 6/9 LE 6/6").
- **Right and left count as eyes only as "right eye", "Right:" or before a value.** "Patient left without…" is not read. A phrase with a question mark is not written.
- **A normal is checked against the whole note.** "Fundus normal. Drusen LE" now writes a normal fundus for the right eye only and lists the left. Any abnormal, uncertain or unread phrase about the same part of the same eye, or with no eye named, stops the normal there ("Cornea clear, KCS" writes nothing). A grade above 0 does the same ("Lens clear. LE PSC 2").
- **Tested on generated notes**: 18,000 notes built from known parts in many orders, punctuations and eye words, with broken variants. None writes a value to the wrong eye, keeps a broken sentence, or writes a normal against a finding. About 94% of sound measurement sentences are still written; the rest are listed.
- The reader moved out of js/smart-intake.js into its own file (149 scripts).

---
## v1.19.79 / KB 1.19.44 — Exam-as-notes box taken off again

- **The exam-as-notes box is off again.** A wider set of notes showed it still reads some wrongly: a clock time or target before the eyes can move a pressure to the wrong eye, a cylinder, axis or pinhole value can be dropped without being listed, and a normal written in one sentence is not checked against an abnormal finding in the next ("Fundus normal. Drusen LE"). Nothing else changes. The ranking work in v1.19.78 stands.

---
## v1.19.78 / KB 1.19.44 — Exam-as-notes reworked and back; normal results from nine more tests; the loop checked over several rounds

- **Exam written as notes, reworked.** It now shows what it read, eye by eye, and writes nothing until you press Write these in. Each part of a sentence keeps its own eye ("Clear lens RE, PSC 2 LE" puts PSC 2 in the left eye). A normal is never written next to an abnormal, negated or unclear word ("Fundus normal except drusen LE", "No clear lens view"), and sentences about family, the past or a test not done ("Mother has open angle glaucoma", "IOP not done, last visit 28/30") are not read. Only your own word is written ("Normal", "Clear"), not details nobody stated. Every phrase it could not read is listed, and the unread words become the complaint only if you choose. A pair of acuities with no eye named ("VA 6/12 6/9") is listed, not guessed.
- **Nine more normal results now count**, each only when entered for both eyes where it has two: tear break-up time and Schirmer of 10 or more, an RNFL of 80 µm or more, a visual field MD of -3 dB or better, normal colour vision, a normal Amsler grid, full eye movements, orthophoria at distance and near, and no RAPD. The structure and function tests (field, RNFL, colour, Amsler, pupils) lower a condition that rests on them to 0.6 of its score rather than 0.3, because an early defect can be missed.
- **Open angles need all four quadrants graded 3 or 4**, or one summary word such as "Open". A single quadrant's grade is no longer read as open angles.
- **The loop over several rounds**: after the disc is examined in a glaucoma picture, Entopic now suggests a visual field and OCT RNFL, and a finished step is not suggested again. Tested over pressure, then angles, then disc, then a field defect in one eye only, which is not read as normal.
- Measured: with each unrelated part of the exam entered normal, 490 pictures lowered something, no condition's own rank changed, and no urgent row or warning was lost. Retained Lens Fragment after Cataract Surgery is not lowered by a clear lens. With nothing entered normal, all 818 lists and the 57 sparse visits are unchanged.
- New tests: tests/normal-results-loop.test.js and a rewritten tests/exam-note.test.js.

---
## v1.19.77 / KB 1.19.44 — The exam-as-notes box is taken off while it is fixed

- The box added in v1.19.76 wrote wrong findings on harder notes: a normal fundus despite "except drusen" or a detachment in the same sentence, the right eye's lens grade for the left eye, open angles from "Mother has open angle glaucoma", a normal fundus from "No fundus view possible", and last visit's pressures as today's. It is off the Chief Complaint page until it is reworked and tested. Visits it already filled keep their values, which the clinician can see and change in each step.

---
## v1.19.76 / KB 1.19.44 — The whole exam written as notes, sorted into the exam (founder ask, part 7)

- The Chief Complaint page has a new box, The whole exam in your own words. Write the exam as you would in notes, for example "VA RE 6/12 LE 6/9. BCVA RE 6/6 LE 6/6. Rx RE -1.50/-0.50x180 LE -1.25 DS. IOP 16/18. AC quiet, clear lens OU. Angles open. CDR 0.3/0.3. Fundus normal.", and press Sort it into the exam.
- It puts what it recognises into the exam's own boxes, eye by eye: unaided and best-corrected acuity, the subjective refraction, pressure, cup:disc ratio, lens grades or a clear lens, cells and flare, a clear cornea, open or narrow angles, and a normal fundus, macula or retina. Values need an eye (OD/OS, RE/LE, right/left, OU), written before or after the value; a pair written for pressure or cup:disc is read right then left. Sentences it does not recognise become the complaint when that box is empty. The diagnosis list then updates, normal results included.
- It copies only what was written, fills empty boxes only, says what went where, and Undo empties only the boxes it filled that nobody has changed since. It runs on the device; nothing is sent anywhere. The AI version that also reads history still waits for the Anthropic key.
- The script budget's size limit moves from 4.25 to 4.5 MB uncompressed (4.26 MB now, same 148 files), recorded in tests/boot-performance.test.js.
- New test: tests/exam-note.test.js.

---
## v1.19.75 / KB 1.19.44 — A note for the next clinician (founder ask, part 3)

- The Plan step has a new Note for the next clinician, for what the next clinician or department should know: the patient was uncooperative, answers were unreliable, an interpreter or a carer is needed, and so on. Quick buttons add the common ones, and you can write anything else.
- You choose where it goes: the next visit, the referral, or both. A note for the next visit shows at the top of the Chief Complaint page when the patient's next visit starts, with the date of the visit that left it. A note for the referral is printed in the referral letter as "Please note:". Only finished visits hand a note on.
- The note is kept with the visit's record and shown in the full record. It is not part of the diagnosis and is not sent in the de-identified research or registry data.
- New test: tests/handover-note.test.js.

---
## v1.19.74 / KB 1.19.44 — Lens advice goes into the prescription with one tap, and frame advice (founder ask, part 5)

- The spectacle advisor now has a button that puts its lens type, material and essential coating into the prescription's lens boxes. It fills only the boxes not chosen yet, so a choice already made is kept, and each one can still be changed. For a child under 16 it picks polycarbonate, for impact safety.
- A new Frame section gives plain advice from the powers: a smaller, rounder full-rim frame for strong minus lenses, a small round frame for strong plus, enough depth for a bifocal or progressive, the same material in both eyes when the powers differ by 2 D or more, and a sturdy frame with spring hinges for a child. It names no fitting measurement.
- No engine or condition content changed. Test added to tests/refraction-analysis.test.js.

---
## v1.19.73 / KB 1.19.44 — Refraction analysis: the type of refractive error, and whether it corrects to 6/6 (founder ask, part 4)

- Under the subjective refraction, each eye's powers are now named: myopia or hyperopia, or simple, compound or mixed astigmatism by its two principal meridians, with the axis read as with-the-rule (minus-cylinder axis 180 ± 30), against-the-rule (90 ± 30) or oblique, in either cylinder form, and the spherical equivalent (AAO Refractive Errors PPP, Ophthalmology 2023;130(3):P1-P60, doi 10.1016/j.ophtha.2022.10.031).
- It says whether the eye corrects to 6/6. When it corrects only partly, it says that refraction alone does not explain the vision, and to check pinhole, amblyopia, media and macula.
- One tap adds the named refractive error, with its eye and ICD-10 code, to the diagnosis for the report.
- Description only: the engine's refraction findings and every condition's list are unchanged. New test: tests/refraction-analysis.test.js.

---
## v1.19.72 / KB 1.19.44 — Search the conditions Entopic knows while adding a diagnosis (founder ask, part 6)

- The box where you add your own diagnosis now offers every condition in Entopic's knowledge base as you type a few letters. A name picked from the list carries its ICD-10 code into the report; anything else typed stays your own words.
- In the condition builder, the name box offers the same list, and says when the condition you are writing is already in Entopic, so it is not added twice.
- No engine or condition content changed. Test added to tests/clinician-dx.test.js.

---
## v1.19.71 / KB 1.19.44 — Normal results now lower what they argue against (founder ask, part 1)

- Until now a normal result changed nothing: with high pressure, cupping, a field defect and a shallow chamber, angle-closure glaucoma stayed first at 80% after open angles were entered on gonioscopy; with blur at 50, a clear lens left nuclear cataract at 68%. Only a normal pressure was ever read.
- Seven normal results are now read, each only when entered in both eyes: a clear lens (LOCS 0), open angles on gonioscopy, no cells or flare, a clear cornea, normal discs (cup:disc ratio under 0.6, no asymmetry, rim preserved), a normal macula, and a flat retina with no breaks. A condition that rests on the finding the result rules out (required, or one of its own tests) drops to 0.3 of its score; one it only supports drops to 0.85. Nothing is lowered when the abnormal finding is present anyway. Each lowered condition says which result lowered it.
- An empty box is never normal, and visits saved before boxes started empty (v1.19.19) are not read this way.
- Urgent conditions are never lowered, only labelled, so no warning is lost: lowering them by a fifth took 18 urgent rows and 12 warnings off the 818 conditions' pictures.
- Measured on every condition's own picture with each unrelated part of the exam entered normal: 328 pictures lowered something, no condition's own rank changed, no urgent row or warning was lost. With nothing entered normal, all 818 lists and the 57 sparse visits are unchanged.
- A vision complaint with the cornea, lens, macula and retina entered normal now shows what to check next: refraction with pinhole (cycloplegic under 40), near vision and accommodation, tear break-up time, pupils, colour, fields and Amsler, contrast, and macular OCT then electrodiagnostic tests (AAO Comprehensive Adult Medical Eye Evaluation PPP, Ophthalmology 2021;128(1):P1-P29, doi 10.1016/j.ophtha.2020.10.024).
- No condition's content changed, so no sign-off is reset. New test: tests/normal-results.test.js.

---
## v1.19.70 / KB 1.19.44 — OSDI and SPEED forms removed; About-text edits now count for new sign-offs (decisions 48 to 52)

- The OSDI and SPEED dry-eye questionnaires are no longer offered. Both are copyrighted (OSDI by AbbVie, which requires permission and its notice for any use; SPEED by TearScience), and Entopic had no permission. No question text ships in the app any more.
- OSDI answers saved at earlier visits stay readable: the chief-complaint page shows the saved score read only, and reports, the dry-eye clinic's carry-in, exports and restored backups keep it. The dry-eye clinic keeps a plain field for a score from a form the clinic itself is licensed to use. No diagnosis or warning used the score.
- A sign-off recorded from now on also covers the condition's hand-written About summary: editing that summary afterwards sends the condition back for review. The 671 existing sign-offs are not affected.
- Confirmed as they stand: transillumination defects no longer record past uveitis; OSDI N/A scoring (now read only); the blue-light filter wording in the spectacle advisor.

---
## v1.19.69 / KB 1.19.44 — A warning for outer (temporal) field loss (decision 46)

- Whenever outer (temporal) field loss is entered, a warning shows. In both eyes it points to the optic chiasm (pituitary tumour, craniopharyngioma, meningioma): plot both fields and arrange brain imaging within days. When the eye is not stated, it also says that in one eye only a retinal cause such as a nasal retinal detachment is possible, so dilate and look at the retina.
- With sudden onset, severe pain or double vision it is urgent: send to hospital today for possible pituitary apoplexy, which needs same-day brain imaging and a check for cortisol deficiency (Briet 2015, Endocr Rev 36(6):622-645, doi 10.1210/er.2015-1042).
- It changes no score: all 818 conditions' lists are unchanged. 15 warnings are added across 7 conditions' pictures. For Pituitary Apoplexy the general "urgent condition in the differential" line is replaced by this more specific urgent warning, since it names the condition; the condition is still marked urgent.
- New red-flag entries chiasm_field_loss and chiasm_field_loss_urgent (unverified). New test: tests/chiasm-field-alert.test.js.

---
## v1.19.68 / KB 1.19.43 — Older age no longer counts against five later-onset conditions (decision 45)

- Removed "60 and over" from the conditions counted against Leber Hereditary Optic Neuropathy, Retinal Dialysis, Multifocal Choroiditis & Panuveitis, Craniopharyngioma and Functional (Non-Organic) Visual Loss.
- The giant cell arteritis pictures (sudden loss of vision with an afferent pupil defect at 60, 70 and 80, with and without disc swelling, pain on eye movement, headache, jaw pain and scalp tenderness) are unchanged.
- No warning or urgent row is lost or gained; one other condition's list changes order; the 57 sparse visits are unchanged. Functional visual loss still needs its own signs before it shows.
- Craniopharyngioma still requires a child's age, so this changes nothing for it in adults.
- Optic neuritis and MOG optic neuritis keep older age against them: without it they can outrank giant cell arteritis after 60 when the eye hurts to move.
- 4 sign-offs reset, so 147 conditions now need re-signing in Admin.

---
## v1.19.67 / KB 1.19.42 — Older age no longer counts against 57 lifelong conditions (decision 44)

- 116 conditions counted "60 and over" against themselves. It is removed from 57 that are lifelong (inherited, congenital or long-standing) and are still seen in older adults: Marcus Gunn Jaw-Winking Ptosis, Blepharophimosis-Ptosis-Epicanthus Inversus Syndrome (BPES), Congenital Eyelid Coloboma, Plexiform Neurofibroma of the Eyelid (NF1), Peters Anomaly, Meesmann Corneal Dystrophy, Macular Corneal Dystrophy, Congenital Hereditary Endothelial Dystrophy (CHED), Gelatinous Drop-like Corneal Dystrophy, Kayser-Fleischer Ring (Wilson Disease), Cystinosis (Corneal Crystals), Mucopolysaccharidosis (Corneal Clouding), Brittle Cornea Syndrome, Stargardt Disease, Best Vitelliform Dystrophy, Choroideremia, Retinopathy of Prematurity (Cicatricial), Gyrate Atrophy, Familial Exudative Vitreoretinopathy (FEVR), Chorioretinal Coloboma, Ocular Albinism, Achromatopsia, Leber Congenital Amaurosis, North Carolina Macular Dystrophy, X-Linked Retinoschisis, Usher Syndrome, Bardet-Biedl Syndrome Retinopathy, Enhanced S-Cone Syndrome, Retinal Racemose Haemangioma (Wyburn-Mason), Persistent Fetal Vasculature, Incontinentia Pigmenti Retinopathy, Norrie Disease, Retinal Capillary Haemangioblastoma (von Hippel-Lindau), Combined Hamartoma of the Retina and RPE, Optic Nerve Hypoplasia, Tilted Disc Syndrome, Optic Disc Coloboma, Latent Nystagmus, Orbital Lymphatic Malformation (Lymphangioma), Orbital Plexiform Neurofibroma, Dominant Optic Atrophy (Kjer), Morning Glory Disc Anomaly, Wolfram Syndrome (Optic Atrophy), Duane Retraction Syndrome, Brown Syndrome, Strabismic Amblyopia, Anisometropic Amblyopia, Nystagmus Blockage Syndrome, Dissociated Horizontal Deviation, Deprivation Amblyopia, Meridional Amblyopia, Ectopia Lentis (Marfan), Microspherophakia, Lamellar (Zonular) Cataract, Wilson Disease Sunflower Cataract, Ectopia Lentis (Homocystinuria), Infantile (Congenital) Nystagmus.
- At 70, 52 of the 57 now come first on their own textbook picture (11 did before).
- No warning or urgent row is lost or gained across the 818 conditions; 8 other conditions' lists change order; the 57 common sparse visits are unchanged.
- Kept for now: the 52 others, which are 49 that start in infancy or childhood plus central serous chorioretinopathy, NMOSD and cone-rod dystrophy (removing it there pushes an urgent condition off another list). Seven conditions that also begin after 60 (optic neuritis, MOG optic neuritis, LHON, retinal dialysis, multifocal choroiditis, craniopharyngioma, functional visual loss) come back as their own decision: with them, optic neuritis can outrank giant cell arteritis after 60 when the eye hurts to move.
- 44 sign-offs reset, so 143 conditions now need re-signing in Admin. New test: tests/older-age-lifelong.test.js.

---
## v1.19.66 — Pachymetry counts toward a thin cornea (decision 43)

- Corneal thickness can be typed as CCT on the IOP step or as Pachymetry on the Investigations step. Per eye, the diagnosis list now uses the same value the report shows: Pachymetry first, then CCT. A thin cornea typed only as Pachymetry now counts toward POAG, ocular hypertension and blue sclera.
- An impossible entry (outside 200–900 µm, for example 55 or 5500) counts for nothing, and the other box is used. It was counted before, so a CCT typed as 55 made the cornea "thin". It is still flagged as an entry error.
- When the two values for one eye differ by more than 30 µm, the entry checks say so and name the value used. The note changes no score. 30 µm is just past the usual 95% limits of agreement between pachymetry methods in healthy eyes: Huang 2015, J Ophthalmol 2015:328798, doi 10.1155/2015/328798; Biswas 2021, Optom Vis Sci 98(10):1196-1202, doi 10.1097/OPX.0000000000001785; Macias-Rodriguez 2024, Klin Monbl Augenheilkd 241(11):1238-1244, doi 10.1055/a-1938-4491. In keratoconus the methods differ far more (Sorkin 2021, Br J Ophthalmol 105(10):1371-1375, doi 10.1136/bjophthalmol-2020-317111), so the note will show more often there.
- Nothing else uses corneal thickness for a calculation: there is no pressure adjustment. The refractive-surgery workup form keeps its own CCT, and the patient-level Pachymetry order does not feed the diagnosis list.
- 818 conditions, warnings, urgent rows and the 57 sparse visits are unchanged. New test: tests/corneal-thickness.test.js.

---
## v1.19.65 — Delete a duplicate, or a record made by mistake (decision 42)

- Admin → Privacy and record retention has "Delete a duplicate, or a record made by mistake": an administrator types the record number, picks one of those two reasons, and types the patient's name. It is the only way to delete a record still inside the retention period.
- Refused when the record holds a completed visit (the visits are named), is on hold, or shares its record number with another record. Moving visits to the right patient is not built.
- A copy of the record downloads first. The access history says who, when and why, with no clinical detail. The disposal records keep the record number, visit count and reason, without the name.
- The clinic's other devices are told, and the server keeps only an empty marker in place of the record. Backup files made earlier, on the server or on a computer, still hold the record.
- A record that comes back is named on the deleting device's Privacy screen. Tested on a real database: a restore of an older backup brings it back only until that device's next sync; a device that edited the record before it heard of the deletion keeps its edit, records a conflict, and sends the record back, and the deleting device then lists it.
- Tests added to tests/privacy-retention.test.js and tools/db/backup-restore.js (101 checks).

---
## v1.19.64 — Practice exams stay on the device (decision 41)

- Practice exams and their visits are no longer sent to the server, put in the server's daily backup file, or have their scans copied there. They are still in a downloaded backup file and in this device's own automatic copies.
- They no longer count as "not sent yet" in Backups and sharing.
- Restoring a backup file from the server keeps this device's practice exams, since the file no longer holds them.
- A student who moves to another device takes practice exams across only with a downloaded backup file.
- Practice exams already on a server from an earlier version are left there; nothing is deleted.
- Test added to tests/cloud-backup.test.js.

---
## v1.19.63 — Ask the browser to keep records (decision 40)

- After each sign-in Entopic asks the browser to keep its records when the disk runs low (`navigator.storage.persist`). Chrome, Edge and Safari answer silently, so a no there is asked again at the next sign-in. Firefox shows its own Allow prompt, so after a no it is asked again only from the button in Backups and sharing.
- Backups and sharing has a new first row, "This browser's storage": Kept, Not agreed, Not offered or Not asked yet.
- When the browser has not agreed and there is no server copy and no backup file from the last 7 days, the row says this browser holds the only copy, with a Download a backup file button beside it.
- Safari in a tab: the row says that Safari deletes a site's stored records after 7 days of use without a tap there, and that on an iPhone or iPad a Home Screen copy is exempt (WebKit, Tracking Prevention in WebKit). WebKit's pages do not say whether a granted request also stops that deletion. Not tested on a real iPhone, iPad or Mac.
- Added to js/storage-autobackup.js; new test tests/storage-persist.test.js.

---

## 2026-12-24 — Two devices changing one patient's orders no longer clash (v1.19.62, KB 1.19.41)

**Why:** founder decision 37, fix 4. A patient record syncs whole. When two devices changed the
same patient's investigation orders before either synced, the second was recorded as a conflict
and its orders or results did not arrive.

**What (`js/cloud-replication.js`, `js/investigations.js`):**
- Each order now carries its own `updated_at`, stamped when that order changes.
- On a sync clash, orders are merged one by one, by id: an order raised on either device is
  kept once; for one order edited on both, the later edit is the base, a recorded result is
  never replaced by a test not yet done, a review is kept, and a result outweighs a cancel.
- If the two copies differ only in their orders, the merge settles it and the result is pushed.
  If anything else differs too, the orders are still merged and the conflict is recorded, as
  before.
- Existing orders need no change: an order with no `updated_at` falls back to its creation time.

**Divergence:** the decision described each order as its own synced record. That needs a new
table on every clinic's server. Merging orders inside the patient record gives the same result
for two devices without a server change, so it was done that way. NEEDS_REVIEW keeps the separate
table as an option for a busy unit.

**Tests:** orders raised on two offline devices are both kept, none doubled; one order edited on
both keeps the result and the later note; other fields changed on both stay a conflict with the
orders merged; existing orders with no stamp carry over unchanged.

---

## 2026-12-24 — A typed hydroxychloroquine counts toward HCQ retinopathy (v1.19.61, KB 1.19.41)

**Why:** founder decision 37, fix 3. Typing hydroxychloroquine showed the medication note but
added nothing to the differential: HCQ retinopathy had no history token and no tick box.

**What:**
- New context-only token `hcq_use` ("Hydroxychloroquine or chloroquine") under Medicines &
  Exposures (`js/data-model.js`, `js/engine-evidence.js`).
- `knowledge/medications.js`: Hydroxychloroquine and Chloroquine raise `hcq_use`. Indian brands
  added from 1mg's hydroxychloroquine page (2026-12-24): HCQS, Zy-Q, OxcQ, Hqtor, Qdmrd, HYQ,
  Cartiquin, Winflam, HQ-Star. "Hydroquin" is left out, because it is too close to
  hydroquinone, a skin cream.
- Hydroxychloroquine (Plaquenil) Retinopathy lists `hcq_use` as supporting. Its sign-off is
  removed, so it needs re-signing.
- As for the other typed medicines: past use counts; a negation, an allergy or a relative's
  medicine does not.

**Measured:** a bull's eye maculopathy at 55 lists HCQ retinopathy 1st at 68% without the drug
and 73% with it. 818 own cases: only HCQ retinopathy's own two pictures change, still 1st; no
alert or urgent row lost; the 57 sparse visits unchanged. One sign-off reset (99 to re-sign).

---

## 2026-12-24 — Only an administrator sets the AI connection (v1.19.60, KB 1.19.40)

**Why:** founder decision 37, fix 2. Any signed-in user could set the AI key or proxy, which
decides whether de-identified clinical text leaves the device and bills the practice. Cloud sync
was already admin-only for the same reason.

**What (`js/app.js`):** the Account card shows "Configure AI connection" only to an
administrator; others see "Only an administrator can set up the AI connection." Saving from the
dialog checks the same rule. A key a non-admin saved earlier is not removed.

---

## 2026-12-24 — Stronger key for the cloud copy (v1.19.59, KB 1.19.40)

**Why:** founder decision 37 ("All five"), fix 1. The cloud copy's key was derived with 150,000
PBKDF2 rounds from a passphrase as short as 8 characters. OWASP recommends 600,000, which the
device vault and backup files already use.

**What (`js/cloud-crypto.js`, `js/cloud-backup.js`, `js/app.js`):**
- New key version 2: 600,000 rounds. Every record now carries `kv: 2`, and every file (backup
  files, scans) starts with the four bytes "EPK2".
- Version 1 is still derived beside it, only to open what was locked before: a record with no
  `kv` or a file without "EPK2" opens with the old key. Nothing is written with it again.
- A device set up before this release holds only a version 1 key. It still opens old rows, but
  waits, and asks for the clinic passphrase once more, before it writes; the Cloud panel says so.
- A NEW clinic's passphrase must be at least 12 characters. Joining a clinic whose passphrase
  was set earlier still accepts 8, so no clinic is locked out.
- The live server holds no clinics yet (checked 2026-12-24), so nothing there needs
  re-encrypting.

**Tests:** an old row and an old file, made with an 8-character passphrase and the old key, open
after the change; new rows and files carry the version marks; a device with only the old key
reads but does not write until the passphrase is entered again; a new clinic's 8-character
passphrase is refused and not kept.

---

## 2026-12-24 — Warnings for a child's headache (v1.19.58, KB 1.19.40)

**Why:** founder decision 36 ("Add both warnings"). A child's headache with vomiting, or with
limited abduction, raised no warning; sixth nerve palsy led at 61% without one.

**What (`js/engine.js` alerts; `knowledge/red-flags.js`, both UNVERIFIED):**
- Under 18, headache with vomiting or limited abduction, and no bilateral disc swelling:
  "URGENT: same-day referral to rule out raised intracranial pressure or a brain tumour, unless
  the finding is long-standing and explained (for example Duane syndrome), or this is the child's
  usual attack of an already diagnosed migraine with normal discs and normal eye movements;
  examine both discs". The exceptions are wording only; nothing hides the alert.
- Under 18, headache with reduced vision (no vomiting or limited abduction): "examine both discs,
  pupils, colour vision and eye movements; same-day referral if a disc is swollen".
- Bilateral disc swelling keeps its own urgent alert, unchanged.

**Sources:** Raucci 2023, Cephalalgia 43(6), doi 10.1177/03331024231164361 (under 6; 2.3% of
1,455 had a potentially urgent intracranial condition); Garone 2021, Eur J Paediatr Neurol
32:80-85, doi 10.1016/j.ejpn.2021.03.016 (acute squint; 24% neurological emergencies, 8.65%
brain tumours); Yayici Koken 2021, Brain Dev 43(3):372-379, doi 10.1016/j.braindev.2020.10.007.

**Measured:** at 5, 8, 12 and 16, both alerts fire; at 18 neither. No diagnosis list changed
across the 818 own cases; no alert or urgent row lost; 8 presentations gain an alert; the 57
sparse visits are unchanged; no sign-offs reset. Nothing was lowered: no source gives Terson,
PRES, methanol optic neuropathy, VKH or Susac an adult-only age limit.

---

## 2026-12-24 — Sources for the 11 unsourced drug notes, and four notes corrected (v1.19.57, KB 1.19.39)

**Why:** founder decision 35 ("Sources and fixes"). Eleven entries in `knowledge/medications.js`
showed "UNSOURCED — awaiting founder review" as their source.

**What:**
- Every entry now names its source (journal, volume, issue, DOI or the drug label). Claims no
  source covers yet are listed in the source text as "Not yet covered by a source".
- Vigabatrin: field testing within 4 weeks of starting, then every 3 months (never more than 6
  months apart), and 3–6 months after stopping, as the US label and UK SmPC section 4.4 say.
  The note said every 6 months.
- Isotretinoin: "may be permanent" and "advise against contact lens wear" are softened; the
  source does not state either.
- SSRIs: the "anticholinergic effect" explanation for dry eye is removed; no source states it.
- Anticholinergics: dry eye risk lowered from high to moderate, because a systematic review
  (Prado-Mel 2022) found the link with dry eye less conclusive.
- Blood thinners: Sun 2017 (JAMA Ophthalmol) covers intraocular bleeding and the comparison with
  warfarin. It does not cover subconjunctival haemorrhage or the INR check.

**Measured:** the 818 own cases, all alerts and urgent rows, and the 57 sparse visits are
unchanged. The only change in the medication panel is oxybutynin's dry eye row, now moderate;
all three of its rows still show, in the same order. No sign-offs reset.

---

## 2026-12-24 — Juvenile open-angle glaucoma reaches patients under 40 (v1.19.56, KB 1.19.38)

**Why:** founder decision 34 ("Under 40"). The entry needed an age under 18, so it rarely
appeared in young adults, although it is defined as glaucoma diagnosed before 40 (Selvan et al.,
Surv Ophthalmol 2022;67(4):1099–1117, doi:10.1016/j.survophthal.2021.09.001).

**What:**
- `knowledge/age-classification.js`: the suggested age bracket for Juvenile Open Angle Glaucoma is
  `under_40_age` (was `paediatric_age`). It stays a suggestion the founder can change on the
  Age Brackets screen.
- `knowledge/expansion.js`: Juvenile Open Angle Glaucoma now counts a recorded steroid, past
  uveitis, trauma or pigment dispersion against itself, so the matching secondary glaucoma ranks
  above it in a young adult.
- Uveitic Glaucoma gains a second route, high pressure with past uveitis (`alt_req`). Before,
  it needed cells in the anterior chamber, so a quiet eye with a uveitis history never listed it.

**Measured:** the typical juvenile case at 25 and 35 rises from 3rd (28%) to 1st (94%); at 45 it
is unchanged. High pressure with cupping at 25–35 lists it 2nd (68%, was 6th at 17%). With a
steroid, uveitis, trauma or pigment dispersion at 20, 25 and 35, the secondary glaucoma ranks
above it in all 18 cases. 818 own cases: 13 lists change, no condition's own case ranks lower;
no warning or urgent row lost; the 57 sparse visits are unchanged; no sign-offs reset.

---

## 2026-12-24 — The empty list says what to check for a child's reduced vision (v1.19.55, KB 1.19.37)

**Why:** founder decision 33 ("Add the note"). With only reduced vision recorded, a child's
list was empty. Listing myopia for every such child pushed 14 urgent rows and 3 warnings off
other children's lists, so no condition is listed.

**What:** `emptyDifferentialNote` (js/ui-advisory.js), used by the Advisory panel and the
Diagnosis page when findings exist but nothing is listed. For a child with reduced vision:
"No condition fits the findings well enough to list yet. In a child, reduced vision on its
own is most often uncorrected refractive error or amblyopia: check pinhole acuity, then do a
cycloplegic refraction and a cover test. If vision stays reduced with correction, examine
the fundus and look for another cause." Otherwise the existing text. The Diagnosis page no
longer asks for findings that were already entered. Clinical alerts are drawn above it and
are never replaced. Source: Rangavittal et al., Ophthalmic Epidemiol 2023;30(3):268-75,
doi:10.1080/09286586.2022.2090006.

**Unchanged:** no scoring change; KB version unchanged; no sign-offs.

**Divergence:** none.

---

## 2026-12-24 — A child's blur is no longer led by retinopathy of prematurity; myopia counts reduced vision (v1.19.54, KB 1.19.37)

**Why:** founder decision 32 ("Fix both"). Retinopathy of prematurity (cicatricial) needed
only reduced vision and an age under 18, so it led 157 children's cases in the 818-condition
sweep, with no premature birth recorded. Myopia counted "reduced vision" against itself, so
a child with distance blur got myopia at 32%.

**What:**
- Retinopathy of prematurity (cicatricial): requires reduced vision with a premature birth
  recorded, or, as a second route, its own retinal signs in a child (tractional detachment;
  avascular peripheral retina). Added after a check that a seen disease without a birth
  history would otherwise be missed. Active retinopathy of prematurity (urgent, from a
  ridge) is unchanged.
- Myopia: "reduced vision" is no longer a contradiction. Gradual blur with distance blur at
  5 to 16: myopia 1st at 58% (was retinopathy of prematurity 42%, myopia 32%). At 25: myopia
  51% ahead of nuclear cataract 42%.
- Sources: Agarwal et al., PLoS One 2020;15(10):e0240750, doi:10.1371/journal.pone.0240750
  (myopia in 7.5% of Indian school children aged 5-15; 15% urban 11-15); Chiang et al.,
  ICROP3, Ophthalmology 2021;128(10):e51-e68, doi:10.1016/j.ophtha.2021.05.031.

**Loss:** "reduced vision" alone at 8 lists nothing (it listed only retinopathy of
prematurity). FEVR stays listed beside it when the peripheral retina is avascular.

**Unchanged:** no warning or urgent row is lost; no condition's own case ranks lower
(anisometropic amblyopia rises to 1st).

**Sign-offs:** retinopathy of prematurity (cicatricial) is removed (98 unsigned). Myopia
was already unsigned.

**Divergence:** none.

---

## 2026-12-24 — Congenital cataract is reached from a child's opacity or red reflex, and is urgent (v1.19.53, KB 1.19.36)

**Why:** founder decision 31 ("Reach it, mark urgent"). Congenital cataract required a
white pupil and counted gradual blur against itself, so a 3-year-old with a lens opacity
seen on examination got age-related cataract first. A dull or absent red reflex in the
paediatric section raised no token and no warning.

**What:**
- New token `abnormal_red_reflex` from the paediatric module (red reflex Dull or Absent).
  The leukocoria alert now also fires for it, with its own wording: "Dull or absent red
  reflex — URGENT referral to paediatric ophthalmology within 2 weeks" (red-flags id
  abnormal_red_reflex, UNVERIFIED).
- Congenital cataract: alt_req routes for a child (`paediatric_age`) with an abnormal red
  reflex, a white cataract, a cortical opacity or a graded nuclear opacity; poor fixation
  and manifest squint support it; gradual blur no longer counts against it; trauma or
  steroid use recorded counts against it; marked urgent.
- Retinoblastoma: alt_req [abnormal_red_reflex, young_age], so a dull or absent reflex
  lists it with its urgent warning.
- Nuclear and cortical cataract: `paediatric_age` is a contradiction, and the decision 30
  set-aside does not cover the paediatric bracket.
- Traumatic cataract lists white cataract as support, so a white cataract after injury
  lists it (it was missing before).
- Ranks (6 months, 3 and 8 years): opacity seen, congenital cataract 1st (51%, urgent);
  dull reflex, retinoblastoma 1st (34%, urgent) with congenital cataract 2nd; absent reflex
  with squint, congenital cataract 1st (68%), retinoblastoma 2nd (58%). With trauma or a
  steroid, traumatic or steroid cataract stays 1st. At 25, nothing changes.
- Sources: Bowman & Foster, Community Eye Health 2019;32(107):54 (PMID 32123475); NICE NG12
  (absent red reflex: consider urgent referral within 2 weeks); Medsinge & Nischal, Clin
  Ophthalmol 2015;9:77-90, doi:10.2147/OPTH.S59009; Mohammadpour et al., J Curr Ophthalmol
  2019;31(2):118-26, doi:10.1016/j.joco.2018.11.005.

**Gains in warnings:** six own cases gain an urgent row where congenital cataract is listed
(anterior polar cataract, diabetic snowflake cataract, choroidal osteoma). None is lost.

**Unchanged:** no condition's own case ranks lower. One common sparse visit (gradual blur
at 8) now leads with retinopathy of prematurity (23%); a fix is coming separately.

**Sign-offs:** congenital cataract, retinoblastoma and traumatic cataract are removed (97
unsigned).

**Divergence:** none.

---

## 2026-12-24 — Age-related cataract is marked down under 40 unless the opacity is seen (v1.19.52, KB 1.19.35)

**Why:** founder decision 30 ("Lower unless seen"), the corrected cataract part of decision
29. Nuclear and cortical cataract came first at ages 3 and 25 on symptoms alone. The first
version also marked down an opacity seen on examination: a nuclear opacity at 25 with high
myopia fell below high myopia.

**What:**
- Nuclear sclerotic and cortical cataract: `under_40_age` is a contradiction.
- New KB field `age_unless`, read by `engineAgeConSetAside` (js/engine-evidence.js): when
  one of the listed examination signs is recorded (nuclear sclerosis grades 1 to 4; cortical
  opacity), the age contradiction is set aside and the reasoning says so.
- Blur and glare alone at 3 or 25: posterior polar cataract leads (60%); nuclear and
  cortical 38%. A seen opacity keeps its cataract 1st at any age (nuclear + high myopia at
  25: 62% vs 48%). Steroid, traumatic, diabetic and posterior subcapsular cataract are
  separate conditions and do not change.
- Cut-off 40 is reasonable, not proven: Sarkar et al., Indian J Ophthalmol 2023;71(5):1905-12,
  doi:10.4103/ijo.IJO_2020_22; Das et al., J Family Med Prim Care 2019;8(6):2120-3,
  doi:10.4103/jfmpc.jfmpc_267_19 (both hospital-based).

**Unchanged:** no condition's own case ranks lower; no warning or urgent row is lost. Two
common sparse visits (gradual blur at 8 and 25) drop nuclear cataract from 57% to 32%.

**Sign-offs:** nuclear sclerotic and cortical cataract are removed (94 unsigned).

**Divergence:** none.

---

## 2026-12-24 — Dry AMD, giant cell arteritis and congenital glaucoma are marked down at unlikely ages (v1.19.51, KB 1.19.34)

**Why:** founder decision 29 ("Lower all five"). These conditions came first at ages where
they are unlikely. Each is now lowered at that age, never removed.

**What:**
- New age token `under_50_age` (the other side of `age_gca_min`, 50).
- Dry AMD: contradicted under 50. Its own case at 25 and 45 now leads with macular
  telangiectasia, Stargardt disease (at 25) and macular hole. The Beckman classification
  applies to people over 55 (Ferris et al., Ophthalmology 2013;120(4):844-51,
  doi:10.1016/j.ophtha.2012.10.036).
- Giant cell arteritis without vision loss: contradicted under 50; still listed and urgent
  (jaw claudication + scalp tenderness + headache at 45: 38%, urgent). At 50 or over, or
  with no age, nothing changes. Age 50 or over is an absolute requirement in the 2022
  ACR/EULAR criteria (Ponte et al., Arthritis Rheumatol 2022;74(12):1881-9,
  doi:10.1002/art.42325).
- Primary congenital glaucoma: contradicted from 18 (young adult, and over 40). Its own
  case at 25 and 45 drops from 1st to 3rd. Median age at first symptoms was 75 days in a
  Danish national series (Pedersen et al., Acta Ophthalmol 2020;98(2):182-9,
  doi:10.1111/aos.14207).
- Wet AMD is left unchanged: an under-50 cut removed its urgent warning in 52 macular cases.

**Held back:** nuclear and cortical cataract. With the change, a nuclear opacity seen on
examination at 25 with high myopia fell below high myopia, and congenital cataract did not
lead the age-3 cases. A corrected version comes as its own decision.

**Unchanged:** no condition's own case ranks lower (desferrioxamine retinopathy rises to
1st); no warning or urgent row is lost; the 57 common sparse visits are unchanged.

**Sign-offs:** giant cell arteritis (occult / systemic) and primary congenital glaucoma
are removed (92 unsigned). Dry AMD was already unsigned.

**Divergence:** none.

---

## 2026-12-24 — Presbyopia is marked down under age 35 (v1.19.50, KB 1.19.33)

**Why:** founder decision 28 ("Under 35"). Presbyopia counted age against itself only under
18, so near blur alone at 25 put presbyopia first, as at 60. The cut-off is 35, not 40:
in 800 presbyopes in India, 35.75% were presbyopic at or before 38 (Jain 1982, Am J Optom
Physiol Opt 59(12):1002-4, doi:10.1097/00006324-198212000-00012).

**What:** a new age token, `under_35_age` (threshold `age_presbyopia_min`, 35), is a
contradiction for presbyopia only. Near blur at 25 to 34: hyperopia, posterior subcapsular
cataract and accommodative insufficiency lead, presbyopia 4th (17%). From 35, or with no
age recorded, nothing changes: a classic presbyopic picture at 35 to 38 keeps presbyopia
1st (75%).

**Unchanged:** every condition's own case keeps its rank; no warnings change. One common
sparse visit (near blur, age 25) changes as intended.

**Sign-offs:** presbyopia's sign-off is removed (90 unsigned).

**Divergence:** none.

---

## 2026-12-24 — An anticholinergic drug can explain near blur without a wide pupil (v1.19.49, KB 1.19.32)

**Why:** founder decision 27 ("Drug or wide pupil"). Drug-induced accommodative paresis
required bilateral mydriasis, so a 25-year-old on oxybutynin with near blur had presbyopia
first and no drug cause. Systemic antimuscarinics lower accommodation with only a small
pupil change: in 120 women on fesoterodine, accommodation fell from 2.28 to 1.68 D at 30
days while the pupil grew from 4.12 to 4.68 mm (Erginturk Acar et al., Cutan Ocul Toxicol
2016;35(3):181-4, doi:10.3109/15569527.2015.1072547).

**What:** drug-induced accommodative paresis takes near blur with either bilateral
mydriasis or a recorded anticholinergic. Oxybutynin + near blur: 1st at 34% at age 25;
2nd at 30% at age 50, after presbyopia (34%). With bilateral mydriasis nothing changes.

**Ranks lower:** nothing. Pharmacological Mydriasis's own full case lists the paresis
higher; Pharmacological Mydriasis stays 1st. Alerts and the 57 common sparse visits are
unchanged.

**Sign-offs:** drug-induced accommodative paresis's sign-off is removed (89 unsigned).

**Divergence:** none.

---

## 2026-12-24 — A typed drug's risk counts only where it belongs (v1.19.48, KB 1.19.31)

**Why:** founder decision 26 ("Only where it belongs"). A typed drug adds a risk token
(raised eye pressure, angle closure, toxic optic nerve damage, floppy iris, macular
screening). Each counted as a recorded finding for every condition, so it lifted the
halving that a one-finding visit gets: oxybutynin with near blur gave presbyopia 73%
instead of 36%; hydroxychloroquine with central blur doubled macular hole and AMD.

**What:** a risk token now counts as a finding only for a condition that lists it.
Steroid with glare keeps steroid cataract at 68%; ethambutol with colour vision loss
keeps ethambutol optic neuropathy at 68%. Unrelated conditions go back to the score
they get without the drug.

**Unchanged:** all 818 conditions' own cases, every warning, the 57 common sparse visits
and the everyday cases. No sign-offs reset.

**Divergence:** none.

---

## 2026-12-24 — Typed medicines count like their tick boxes (v1.19.47, KB 1.19.30)

**Why:** founder decision 25 ("Count typed medicines"). A drug typed in the medication list
raised only risk tokens, never the exposure token its tick box under "Medicines &
Exposures" raises, so "Ethambutol 800mg" or "Amiodarone" never reached ethambutol or
amiodarone optic neuropathy, which require that token.

**What:**
- Nine medication entries carry `use_token`: amiodarone, ethambutol, topiramate, rifabutin,
  vigabatrin, bisphosphonates, anticholinergics, warfarin and the DOAC / unnamed
  anticoagulant entry. Typed, they raise the same token as the tick box.
- Indian names confirmed on pharmacy pages count for ethambutol: AKT-3 and AKT-4 kits,
  Forecox, Combunex, and the regimen abbreviations HRZE and HRE; rifampicin + isoniazid
  alone (HR, R-Cinex) does not. Xarelto counts as a DOAC.
- A relative's medicine ("mother on ethambutol") no longer counts as the patient's, for
  the engine or the medication alerts. Negated and allergy mentions still don't count;
  past use still does.
- Typed amiodarone with disc oedema and reduced vision: amiodarone optic neuropathy 1st
  (73%). Typed ethambutol with colour vision loss: ethambutol optic neuropathy 1st (76%;
  the tick box gives 68% because the typed drug also adds the general toxic risk).
- Ranks lower: nutritional / toxic optic neuropathy's own full case, which uses ethambutol
  as its toxin, now has ethambutol optic neuropathy 1st (82% vs 80%). No other own case,
  alert or common visit changes. No sign-offs reset.

**Divergence:** none.

---

## 2026-12-24 — Medication alerts read negatives and allergies, list high risk first, and name their sources (v1.19.46, KB 1.19.29)

**Why:** founder decision 24 ("Fix reading and advice"). The Advisory panel's Medication
Alerts (`checkMedicationAlerts`, js/ui-advisory.js) matched a drug name anywhere, so
"No steroids" showed three steroid alerts and "Allergic to doxycycline" a doxycycline
alert, although the engine already ignores both. `riskOrder[a.risk] || 3` turned "high"
(0) into 3, so high-risk effects were listed last. Four pieces of drug advice were wrong
or incomplete, and no entry named a source.

**What:**
- Mentions are read as the engine reads them (`medMentionStatus`): negated and allergy
  mentions raise nothing; past use still counts. High risk is listed first.
- Hydroxychloroquine: dose ≤5 mg/kg/day real weight; AAO 2016 (Marmor, Ophthalmology
  123(6):1386-94, doi 10.1016/j.ophtha.2016.01.058) asks for a baseline fundus exam, then
  yearly SD-OCT and automated fields from 5 years, looking beyond the central macula in
  Asian patients; RCOphth 2020 (Yusuf 2021, Eye 35(6):1532-1537, doi
  10.1038/s41433-020-01380-2) has no baseline test and yearly monitoring from 5 years.
  Both start sooner with risk factors. The guideline is named beside each.
- Chloroquine: yearly monitoring from 1 year of use (RCOphth 2020); dose ≤2.3 mg/kg/day
  real weight (AAO 2016).
- Apixaban, rivaroxaban, dabigatran, edoxaban and an unnamed "anticoagulant" or "blood
  thinner" have their own entry, without the INR advice, which stays with warfarin.
- Topiramate: with sudden blur, eye pain, a myopic shift, a shallow chamber or raised IOP,
  urgent referral and same-day contact with the prescriber about stopping it (withdrawal
  can bring on seizures); iridotomy does not help ciliochoroidal effusion.
- Every entry carries a source, shown under its alert: six are sourced (steroids, HCQ, CQ,
  tamsulosin, topiramate, ethambutol); eleven are marked "UNSOURCED — awaiting founder
  review".
- The differential, red-flag alerts and 57 common visits are unchanged. No sign-offs reset.

**Divergence:** none.

---

## 2026-12-24 — Reminder to check eye pressure and lens for steroid users (v1.19.45, KB 1.19.28)

**Why:** founder decision 23 ("Any steroid route"). Nothing reminded the clinician to check
the pressure and lens for a patient on a corticosteroid: the medication review panel that
holds that advice is never shown, and since decision 22 a steroid with no eye symptom lists
nothing. Steroid-induced glaucoma is a preventable cause of blindness; risk depends on the
steroid, route, dose and duration (Roberti 2020, Surv Ophthalmol 65(4):458-472,
doi 10.1016/j.survophthal.2020.01.002).

**What:**
- A next-step prompt (not an alert): "Corticosteroid use recorded — measure eye pressure and
  check the lens for posterior subcapsular cataract". Once IOP is recorded it asks for the
  lens only; with IOP and the slit lamp both recorded it is gone.
- It reads steroids by any route (`STEROID_PROMPT_ALIASES`, js/medication-checker.js):
  budesonide, fluticasone, beclometasone, mometasone, hydrocortisone, betamethasone,
  clobetasol, triamcinolone, loteprednol, fluorometholone, difluprednate, and the Indian
  brands Budecort, Foracort, Flohale, Seroflo, Lotepred, Omnacortil and Wysolone, beside
  the names read before. Negation, allergy and past use are read as in the medication review.
- The wider list feeds only this prompt, not the differential: counted as a steroid
  history, an inhaler with a red eye had put steroid cataract 1st.
- It also fires for nasal sprays, which carry little eye risk (Valenzuela 2019, Laryngoscope
  129(1):6-12).
- No suggestion, alert or common visit changes across all 2,454 own-condition cases.
  No sign-offs reset.

**Divergence:** none.

---

## 2026-12-24 — Steroid cataract needs a lens sign or symptom (v1.19.44, KB 1.19.27)

**Why:** founder decision 22 ("Sign or symptom"). Drug-induced Cataract (Steroid) required
only a steroid in the medication list, so "Prednisolone 5mg" alone listed it at 34%, and
with a red eye it came 1st at 68%. Steroid-induced cataract is a clinical diagnosis that
rests on the lens examination as well as the drug history (Kačmař 2019, Cesk Slov
Oftalmol 74(6):226-232, doi 10.31348/2018/6/2).

**What:**
- Required: a steroid with a posterior subcapsular opacity; second routes: a steroid with
  glare, with near blur or with gradual blur (alt_req).
- Steroid + glare or near blur: 68%, tied 1st with cortical cataract or presbyopia. Steroid +
  PSC opacity: 80%, tied with posterior subcapsular cataract.
- Ranks lower: a steroid alone or with a red eye no longer lists it; with gradual blur and
  reduced vision it is 2nd (62%) behind nuclear sclerotic cataract (64%).
- 42 of 2,454 own-condition cases change; no other condition's own rank and no urgent
  warning change. The 57 common visits and everyday pictures are unchanged.
- One sign-off removed (Drug-induced Cataract (Steroid)).

**Divergence:** none.

---

## 2026-12-24 — The pain + photophobia check lists microbial keratitis; urgent rows keep their place (v1.19.43, KB 1.19.26)

**Why:** founder decision 21 ("Name it, keep urgent rows"). The check was meant to list a
keratitis but named "Keratitis", which matches none of the 14 keratitis entries.
Infectious keratitis is the fifth leading cause of blindness and delay can cost the eye
(Cabrera-Aguas 2022, Clin Exp Ophthalmol 50(5):543-562, doi 10.1111/ceo.14113). Measuring
it showed a second fault: a row a safety check adds took the place of the lowest row on
the 8-row list even when that row was urgent, so the live build dropped 7 urgent
warnings in the conditions' own test cases.

**What:**
- Pain + photophobia lists Microbial Keratitis, beside acute anterior uveitis and
  corneal abrasion. It steps aside when a specific infectious keratitis (fungal,
  acanthamoeba, herpes simplex, corneal ulcer, contact lens related, Pythium, Nocardia,
  herpes simplex stromal) is listed on its own score (`engineGateStepAside`), and then
  competes on its own score. After an eye injury fungal keratitis keeps its place and
  warning: trauma was a risk factor in 76.7% of cases and fungi made up 65.4% of
  positive smears at a rural Indian centre (Rajagopal 2024, Int Ophthalmol 44(1):205,
  doi 10.1007/s10792-024-03125-6).
- When a check-added row needs room, below the top 3 a non-urgent row gives way first;
  an urgent one only if nothing else can. The 7 lost warnings return (for example
  acute retinal necrosis on sarcoid uveitis and pars planitis, endophthalmitis on
  Behcet disease), and 21 other urgent rows return.
- Ranks lower: 106 lower non-urgent rows leave lists across the 2,454 own-condition
  cases (mostly herpetic, chronic and HLA-B27 uveitis and traumatic iritis). No
  condition's own rank or top choice changes and no urgent warning or row is lost.
  The 57 common visits and everyday pictures are unchanged. No sign-offs reset.

**Divergence:** none.

---

## 2026-12-24 — A microaneurysm no longer counts as diagnosed diabetes (v1.19.42, KB 1.19.25)

**Why:** founder decision 20 ("Record the sign only"). Ticking the fundus finding
"Microaneurysms" also recorded a history of diabetes, so diabetic retinopathy came 1st
at 76% for a patient with no diabetes recorded, and other causes could not rank.
Typing "microaneurysm" in the vessels box did not do this. Retinopathy signs are found
in 9.4% of adults aged 40 and over without diabetes (Bao 2020, Curr Eye Res
45(2):173-176, doi 10.1080/02713683.2019.1659977).

**What:**
- The finding now records the sign only.
- A new warning: "Microaneurysms with no diabetes recorded — check blood glucose
  (HbA1c) and blood pressure; also consider vein occlusion, radiation retinopathy and
  macular telangiectasia". It shows whenever microaneurysms are recorded without
  diabetes.
- Diabetic Retinopathy gains a second route without known diabetes: microaneurysms
  with dot-blot haemorrhages, or with hard exudates. Known diabetes is unchanged
  (microaneurysms with diabetes: 76%).
- Other causes rank: after past radiation, radiation retinopathy ties 1st at 68%
  (diabetic retinopathy had led at 78%); with sectoral blur and hypertension, vein
  occlusions lead at 58%.
- Ranks lower: microaneurysms alone, or with flame haemorrhages and hypertension, now
  list nothing but the warning (diabetic retinopathy had shown at 76%). Among the
  conditions' own test cases, 14 of 2,454 change: HIV microvasculopathy and radiation
  retinopathy each beat diabetic retinopathy in one; proliferative diabetic retinopathy
  (urgent) leaves 2, because it rested on the recorded diabetes; vitreous haemorrhage
  78% to 76%. No urgent warning is lost. The 57 common visits and everyday pictures are
  unchanged.
- One sign-off removed (Diabetic Retinopathy).

**Divergence:** none.

---

## 2026-12-24 — Suppression results count, after a sparse-score fix (v1.19.41, KB 1.19.24)

**Why:** founder decision 19 ("Fix the scoring first"). Worth 4-dot and Bagolini
suppression results were recorded but never reached the engine. Counting them alone
lifted retinopathy of prematurity from 30% to 60% for a child with only reduced
vision: reduced vision counted as a second fact for the sparse halving, while the
unexplained-findings weight leaves it out, so suppression lifted the halving with
nothing weighed against it.

**What:**
- Sparse score (`engineSparseByCommonSign`): when the only second fact is reduced
  vision, a condition that leaves the one specific finding unexplained is still
  halved. A timing word ("sudden") is not such a finding.
- Worth 4-dot distance or near "Suppression R", "Suppression L" or "Alternating", and
  Bagolini "Gap in one line (suppression)", add the suppression sign. The free-text
  suppression box does not.
- Child with reduced vision, unequal refraction and suppression: anisometropic
  amblyopia 1st (65%; it tied ROP at 58% before), ROP 55%. Reduced vision and
  suppression only: ROP stays 30%.
- Convergence insufficiency with suppression recorded: 68% to 61% (still 1st).
  Suppression was not added as its supporting sign: no paper found reports it as a
  feature.
- Nothing else moved: all 2,454 own-condition cases, their alerts, the everyday
  pictures and 57 common few-finding visits are unchanged. No sign-offs reset.
- Replaced before release: a first fix that stopped counting reduced vision as a
  fact. The test suite caught it halving gradual blur + reduced vision in an older
  patient (nuclear sclerotic cataract 76% to 38%); it also halved wet AMD on
  distortion, a retinal detachment on field loss and dropped giant cell arteritis
  from headache + reduced vision. The 57 visits are now a snapshot test
  (`tests/engine-sparse-pictures.test.js`).

**Divergence:** none.

---

## 2026-12-24 — Ligneous conjunctivitis requires its membrane (v1.19.40, KB 1.19.23)

**Why:** founder decision 18 ("Membrane + recurrence"). It required only a red eye and
a recurrence, so it showed 2nd beside a recurrent dendrite and on three other
conditions' top three (Canaliculitis, Chlamydial adult inclusion conjunctivitis,
Superior Limbic Keratoconjunctivitis). Its hallmark is thick, wood-like
pseudomembranes (Celkan 2017, J Thromb Thrombolysis 43(1):132-138,
doi 10.1007/s11239-016-1416-6).

**What:**
- Required: "Pseudomembrane / membrane on tarsal conjunctiva" and a recurrence (onset
  "Recurrent"). A red eye is now a supporting sign.
- Recurrent red eye with a membrane in a child: 1st (66% to 78%). It leaves all three
  other lists and joins none.
- Ranks lower: a first visit with a chronic red eye and a membrane, 3rd (about 20%);
  a recurrent red eye with discharge and no membrane recorded, 1st (74%) to 3rd (21%).
- An acute red eye with a membrane still shows Membranous / Pseudomembranous
  Conjunctivitis 1st (63-69%); ligneous conjunctivitis is 4th-5th (15%).
- No other condition's score changed (some lists gain an entry at their end where
  ligneous conjunctivitis left). One sign-off removed.

**Divergence:** none.

---

## 2026-12-24 — A dendritic ulcer is not a recurrence (v1.19.39, KB 1.19.22)

**Why:** founder decision 17 ("Stop it counting"). The "Dendritic ulcer" exam finding
added `recurrent_episode`, although a first herpes episode is not a recurrence. A red,
photophobic eye with a dendrite showed Ligneous Conjunctivitis 2nd (54%) and Behcet 4th.

**What:**
- The finding now adds pain, photophobia and `dendritic_ulcer` only.
- Red, photophobic eye with a dendrite: Herpes Simplex Keratitis stays 1st (72% to 68%);
  Ligneous Conjunctivitis and Behcet no longer show.
- With onset "Recurrent" the result is as before (Herpes Simplex Keratitis 80%,
  Ligneous Conjunctivitis 2nd at 55%).
- No condition changed, so no sign-offs reset; no test presentation changed.

**Divergence:** none.

---

## 2026-12-24 — Toxoplasma and Behcet keep a route through past uveitis (v1.19.38, KB 1.19.21)

**Why:** founder decision 16 ("Add both routes"). Since v1.19.36 the past uveitis tick
no longer counts as a recurrence, so without the "Recurrent" onset toxoplasma
retinochoroiditis fell from 1st to 5th (floaters, reduced vision, haze) and Behcet from
2nd to 6th (hypopyon).

**What:**
- Toxoplasma Retinochoroiditis: second route floaters + past uveitis. Behcet Disease
  (Ocular): second route hypopyon + past uveitis. Both still also meet their main
  route through a recorded recurrence.
- With a past uveitis tick: toxoplasma 1st (73%) on floaters, reduced vision and haze,
  4th (30%) on floaters alone (2nd at 60% before v1.19.36); Behcet 2nd (60-75%).
- Neither joins any other condition's top three. The only other change across all 818
  conditions' test presentations: Panuveitis drops off the end (8th place) of the
  Intermediate Uveitis list. No extra sign-offs: both were already unsigned.
- Sarcoid uveitis is unchanged.

**Divergence:** none.

---

## 2026-12-24 — Past amblyopia counts as history, not a suppression result (v1.19.37, KB 1.19.20)

**Why:** founder decision 15 ("Own sign, as support"). The past amblyopia tick added
`suppression`, the sign for a binocular vision test result, so the evidence read as
if suppression had been tested. As a full sign it also lifted unrelated conditions:
a child with reduced vision and the tick got Retinopathy of Prematurity at 60%
instead of 30%.

**What:**
- The tick now adds `amblyopia_history`, a background token that supports a
  diagnosis but cannot create one alone. It supports the same 15 amblyopia and
  squint conditions that list `suppression`.
- No longer lifted by the tick: Retinopathy of Prematurity (child with reduced
  vision, 60% to 30%) and Myopia (adult with distance blur, 60% to 30%).
- Unchanged: anisometropic amblyopia still comes first (62%) for a child with
  reduced vision and unequal refraction.
- Across all 818 conditions' test presentations, no condition changed. The 15
  changed conditions' sign-offs were removed and need signing again.
- Found, not changed: the Worth 4-dot, Bagolini and suppression fields in the
  binocular vision exam do not reach the engine at all, before or after this change.

**Divergence:** none.

---

## 2026-12-24 — Past uveitis and past herpes count as history, not a recurrence (v1.19.36, KB 1.19.19)

**Why:** founder decision 14 ("Own sign, as support"). Both ticks added
`recurrent_episode`, which 8 conditions require, so a painless lid lump with past
uveitis put Sebaceous Gland Carcinoma first, a red eye with past herpes put Ligneous
Conjunctivitis first, and a painful red eye with past herpes put Sarcoid Uveitis first.

**What:**
- The past uveitis tick adds `uveitis_history` and the past herpes tick adds
  `herpes_history`. Both are background tokens: they support a diagnosis but cannot
  create one alone.
- `uveitis_history` supports 15 uveitis conditions and `herpes_history` supports 8
  herpes conditions (22 conditions, Herpetic Anterior Uveitis in both lists).
- Posner-Schlossman Syndrome gets a second route (`alt_req`): raised pressure with
  past uveitis. With it, raised pressure and past uveitis still put it first.
- A true recurrence is still recorded as onset "Recurrent", which reaches all 8
  conditions as before.
- Across all 818 conditions' test presentations, no condition outside the 22
  changed. The 22 changed conditions' sign-offs were removed and need signing again.

**Divergence:** none.

---

## 2026-12-24 — Best disease and choroideremia: a fundus finding each, family history kept as a second route (v1.19.35, KB 1.19.18)

**Why:** founder decision 13 ("Add both, blur optional", then "Build it, reword it").
Both conditions required a family history tick, so Best disease did not show and
choroideremia came 3rd when nobody in the family was known to be affected. Requiring
blur or the lesion alone would lose patients: in Laich 2024 (Ophthalmology
131(7):845-854, doi 10.1016/j.ophtha.2024.01.027) 61.5% of 222 patients had worsening
central vision and 30.6% of eyes showed the yellow vitelliform lesion.

**What:**
- Two new fundus findings: "Egg-yolk vitelliform macular lesion (child or young
  adult)" and "Mid-peripheral choroidal atrophy showing choroidal vessels or sclera
  (central island spared)". "Scalloped" was not used: it is the classic descriptor
  of gyrate atrophy.
- Best disease now requires the lesion; central blur and family history support it.
  Choroideremia requires night blindness and the mid-peripheral atrophy.
- New optional `alt_req` field: a second route of required signs. Both keep their old
  family history route through it (central blur or night blindness with an affected
  relative), so a patient found that way today is still found. The engine scores each
  route and keeps the best. Conditions without `alt_req` score exactly as before
  (checked across all 818 conditions' presentations).
- The sign-off fingerprint covers `alt_req` when present, the remote bundle check
  validates it, and the knowledge editor has a field for it. The cloud
  `kb_conditions` table gains an `alt_req` column (migration 013, additive, default
  `[]`).
- With no family tick, both come first from their own finding and neither reaches the
  top three for refractive error, amblyopia, dry eye or retinitis pigmentosa.
- The two changed conditions' sign-offs were removed and need signing again.

**Divergence:** `ARCHITECTURE.md` now documents `alt_req`.

---

## 2026-12-24 — LHON and FEVR defined by their own signs (v1.19.34, KB 1.19.17)

**Why:** founder decision 12 ("LHON and FEVR only"). Both still required a family
history tick, so LHON did not show and FEVR came 4th when nobody in the family was
known to be affected.

**What:**
- LHON now requires a central scotoma and colour vision loss; FEVR requires a
  peripheral degeneration and avascular peripheral retina. Family history is a
  supporting sign for both. Each comes first from its own signs.
- With no family tick, LHON joins three other top-three lists (optic neuritis,
  nutritional or toxic optic neuropathy, Kjer DOA) and FEVR joins none. Neither
  reaches the top three for uncorrected refractive error, amblyopia, dry eye or
  retinitis pigmentosa.
- Best disease and choroideremia still require family history until each has a
  fundus finding of its own.
- The two changed conditions' sign-offs were removed and need signing again.

**Divergence:** none.

---

## 2026-12-24 — Family history no longer required for seven inherited conditions (v1.19.33, KB 1.19.16)

**Why:** founder decision 11 ("Drop it for 7"). Eleven inherited conditions
required a family history tick. Entered through the app with their own signs
and no tick, the corneal dystrophies and Kjer DOA came 3rd to 6th; Best disease
and LHON did not show.

**What:**
- For Lattice, Granular, Macular, Meesmann, Gelatinous Drop-like and Posterior
  Polymorphous Corneal Dystrophy and Kjer Dominant Optic Atrophy, family history
  is now a supporting sign. Each comes first from its own signs, and each joins
  at most three other conditions' top three.
- LHON, Best disease, choroideremia and FEVR still require it: dropping it for
  them put them on 9 to 14 other lists. Tighter definitions come first.
- 7 sign-offs reset (the seven conditions above).
- Browser check `tools/stress/xss.js` retries its reset when the app reloads
  itself during boot, instead of failing.

**Divergence:** none.

---

## 2026-12-24 — Each family history tick counts for its own disease (v1.19.32, KB 1.19.15)

**Why:** founder decision 10 ("Each tick for its disease"). All five family
history ticks emitted one shared token, so a parent with AMD met part of Lattice
Corneal Dystrophy's requirement and supported POAG. There was no tick at all for
a family history of a corneal dystrophy, Best disease or LHON.

**What:**
- Glaucoma, AMD, keratoconus and high myopia each emit their own token
  (`family_history_glaucoma`, `_amd`, `_keratoconus`, `_myopia`). A family
  history of retinal detachment emits `risk_detachment` only.
- New tick, "Other inherited eye disease", emits the shared `family_history`
  read by the inherited conditions (11 require it, about 80 use it as support).
- The 7 glaucoma and 4 myopia conditions now read their own tick; dry and wet AMD
  and keratoconus gain their own tick as support.
- Visits saved before this keep every tick under the same name; none gains the
  new tick.
- The content change resets 14 sign-offs, as agreed: POAG, PACG, NTG, glaucoma
  suspect / ocular hypertension, JOAG, PACS, PAC, myopia, high myopia,
  progressive childhood myopia, myopic macular degeneration, dry AMD, wet AMD
  and keratoconus.

**Divergence:** none.

---

## 2026-12-24 — Second ICD list confirmed after a fit check (v1.19.31, KB 1.19.14)

**Why:** the founder confirmed the corrected second list of 387 ICD-10-CM codes
("Confirm all"). With the 431 confirmed earlier today, every mapped code is now
confirmed. Before the list went to him, each code was checked for fit, not only
validity: every condition was compared with the official titles of all 2,677
billable eye codes (H00-H59, FY2027).

**What:**
- 28 codes corrected, among them choroidal rupture (H31.329), Vogt-Koyanagi-Harada
  (H20.829), morgagnian cataract (H25.20), thyroid eye disease (H05.839), sickle
  cell retinopathy (H36.819), traumatic hyphema (S05.10XA), commotio retinae
  (S05.8X9A), Hollenhorst plaque (H34.219), eyelid basal cell and sebaceous
  carcinoma (C44.111, C44.131, the unspecified eyelid), and orbital and
  conjunctival lymphoma (C85.99, no subtype assumed before biopsy).
- Three notes corrected: hemiretinal vein occlusion, Demodex blepharitis (B88.01)
  and post-operative choroidal effusion (hemorrhagic and serous were reversed).
- No condition's sign-off changed: 795 signed off before and after, none stale.

**Divergence:** none. The official Index and Tabular notes could not be read
from the build environment; the codes that rest on them are listed in the
private review notes for a coder's check.

---

## 2026-12-24 — Better sources for 15 older entries (v1.19.30, KB 1.19.13)

**Why:** founder decision 5, older sources ("Swap 5, add 10"). The 153 entries
whose source predates 2015 were checked on PubMed: all 152 papers are real, and
author, title, journal and year match each citation. 33 rested on one to six
cases or on a treatment paper; newer sources were sought for those.

**What:**
- Replaced (abstracts read): posterior lenticonus (Jain 2021, 48 eyes), periorbital
  syringoma (Williams 2016 systematic review), chorioretinitis sclopetaria
  (Ludwig 2019, 6 cases plus 59 published), megalopapilla (Lee 2015, 50 eyes),
  congenital ocular motor apraxia (Salman 2015 review).
- Added in `src_also`: orbital metastatic neuroblastoma (Harreld 2016), thioridazine
  retinopathy (Somisetty 2023), congenital dacryocele (Ali 2016), brow ptosis
  (Perumal 2018), Avellino and posterior crocodile shagreen (IC3D 2024, full text),
  tight lens syndrome (CLEAR 2021), leukaemic pseudohypopyon (Asghar 2026),
  voluntary nystagmus (Kaski 2016), latent hyperopia (Mimouni 2016).
- 18 entries keep their source: nothing better has been published since 2015.
- Edits are in knowledge/expansion-sources.js only; the app does not load it, and
  no sign-off reopens.

---

## 2026-12-24 — Expansion sources moved out of the app's startup code (v1.19.29, KB 1.19.12)

**Why:** the JavaScript the app loads at start was within about 190 bytes of
its 4.25 MB budget, with 156 older sources still to recheck. The PubMed sources
of the 424 clinic-expansion entries were part of it, though nothing in an exam
or on any screen reads them.

**What:**
- `src` and `src_also` moved from knowledge/expansion.js to the new
  knowledge/expansion-sources.js, keyed by condition name. The app does not
  load it; tests and review tools do. Startup code is 68.9 KB smaller, leaving
  about 67.5 KB under the budget.
- A script checked that every condition is otherwise unchanged and that all
  424 sources moved. Clinical content, scoring and sign-offs are unchanged.
- A test keeps the sources out of expansion.js and out of index.html.

---

## 2026-12-24 — 431 ICD codes confirmed (v1.19.28, KB 1.19.11)

**Why:** founder decision 6. The founder confirmed the whole list of 431 codes
sent on 2026-12-22 (424 new, 7 corrected) with one "Confirm all".

**What:**
- Before confirming, the list was checked against the current code map: all
  431 conditions are there with the same codes, none added or changed since.
- Those 431 entries in knowledge/icd-map.js now read `VERIFIED_BY_CLINICIAN`,
  so the app no longer shows their codes as provisional. The other 387 mapped
  codes stay `NEEDS_CLINICAL_REVIEW`.
- This is one confirmation of the whole list, not 431 separate reviews; the
  map's header says so.
- No sign-off changes: a mapped code is outside the sign-off fingerprint.

---

## 2026-12-24 — Better sources for 9 more case-report entries (v1.19.27, KB 1.19.10)

**Why:** founder decision 5, second batch ("Swap 5, add 4"). Nine entries rested
on a report of one to four cases. Each proposed source was checked on PubMed
against the entry's signs.

**What:**
- Replaced: pressure-induced stromal keratitis (Randleman 2012, J Refract Surg
  28(8):575-586), Brown-McLean (Suwan 2016, Clin Ophthalmol 10:671-677),
  anterior capsule contraction (Lan 2025, Med Sci Monit 31:e949046), LASIK flap
  striae (Sahay 2021, Indian J Ophthalmol 69(7):1658-1669), all read in full;
  cyclic esotropia (Marler 2026 scoping review, J AAPOS 30(2):104813), abstract.
- Added beside the old source in `src_also`: quinine retinal toxicity
  (Somisetty 2023; Bacon 1988), cortical blindness (Aldrich 1987), Parinaud
  oculoglandular syndrome (Dixon 2020, full text) and Oguchi disease (Zeitz
  2015). Bacon 1988 and Dixon 2020 are each one case plus a literature review,
  and say so in a `note` field.
- No sign-off reopens: sources are outside the sign-off fingerprint. Signs the
  sources don't support are unchanged and stay for clinical review.
- Three old batch comments in knowledge/expansion.js were shortened to keep the
  JavaScript inside its 4.25 MB budget, which now has about 80 bytes left.

---

## 2026-12-22 — Google sign-in follows the same approval rule (v1.19.26, KB 1.19.9)

**Why:** founder decision 7 covers every new account. Continue with Google made
a local account on its own, even on a device with patient records.

**What:** a first Google sign-in on such a device shows the usual short form
with the same approval fields; the account is made only after an existing
user's password (the admin's in clinic mode) is right. The role saved on the
server no longer skips that step there. A Google account that already exists on
the device signs straight in, and devices without patient records are
unchanged. Tested with Google simulated, since it isn't set up yet
(`tests/google-signin.test.js`). The ICD map's header comment was shortened to
keep the JavaScript inside its 4.25 MB budget.

---

## 2026-12-22 — A new account needs approval on a device with patient records (v1.19.25)

**Why:** founder decision 7 ("Existing user approves"). Anyone at a device could
create an account and open every patient record on it. In clinic mode the
sign-up screen sent new staff to an "Admin → Staff accounts" screen that does
not exist, so a second person could not get an account at all.

**What:**
- The first account on a device needs nothing, as before.
- After that, on a device holding patient records (practice records don't
  count), the Create account screen asks someone who already has an account to
  type their username and password to approve it. Nothing is created until that
  password is right. A wrong one counts toward the sign-in delay, and both
  outcomes go in the audit log.
- In clinic mode the approval is always needed once an account exists, and it
  is the administrator's password when one is set. With no admin password set,
  an existing user approves, so the terminal is never left without a way to add
  staff.
- Existing accounts sign in exactly as before.
- `signupAllowed` now refuses only a locked vault; the rule is
  `signupApprovalKind` / `signupApprovalNeeded` in `js/clinic-mode.js`.
  Tests: `tests/signup-approval.test.js` (real doSetup and credential code),
  `tests/production-hardening.test.js`.

---

## 2026-12-22 — Better sources for 12 weakly sourced entries (v1.19.24, KB 1.19.8)

**Why:** founder decision 5. Twelve clinic-expansion entries rested on a single
case report. Each proposed source was checked on PubMed against the entry's
signs, and the founder chose "swap 4, add 8".

**What:**
- Replaced (full text read): eyelid and conjunctival Kaposi sarcoma
  (Venkateswaran 2021, Expert Rev Ophthalmol 16(6):477-489), Thiel-Behnke
  (IC3D edition 3, Cornea 2024;43(4):466-527), anterior scleral staphyloma
  (Rajagopal 2022, Indian J Ophthalmol 70(8):2967-2971).
- Added beside the old source (abstract read): capsular block, epithelial
  downgrowth, retained contact lens, ophthalmomyiasis interna,
  scleromalacia, choroidal tubercles, gnathostomiasis, BDUMP.
- New optional field `src_also` (list of `{pmid, cite, doi, read}`); `src` on
  the swapped entries now also carries `doi` and `read`. Tests check both.

**Sign-offs:** sources are not part of the sign-off fingerprint, so no
sign-off reopens. Signs that the sources do not support are unchanged and
remain for clinical review.

---

## 2026-12-22 — Metastasis codes follow the Table of Neoplasms (v1.19.23, KB 1.19.7)

**Why:** three metastasis entries used C79.89 ("other specified sites"). The
ICD-10-CM Table of Neoplasms gives C79.49 as the secondary code for choroid,
eye, iris and orbit (soft parts), and C79.51 for orbital bone.

**What:** `knowledge/icd-map.js`: Choroidal Metastasis and Orbital Metastasis
C79.89 → C79.49; Orbital Metastatic Neuroblastoma C79.89 → C79.51, since it
usually involves the orbital bones. All stay `NEEDS_CLINICAL_REVIEW`.

**Divergence:** none.

---

## 2026-12-22 — ICD codes for the clinic expansion; codes confirmed separately (v1.19.22, KB 1.19.6)

**Why:** the 424 conditions added in the clinic expansion had no ICD-10-CM
code. 403 of them already carried the founder's sign-off, whose fingerprint
included the code, so adding codes would have reopened every one. The founder
chose "Separate code check".

**What:**
- `knowledge/icd-map.js`: one default code for each of the 424 conditions,
  each looked up and validated as a billable FY2027 code with the ICD-10 tool,
  every one `NEEDS_CLINICAL_REVIEW`. Six older codes corrected: PVD, CME, CRVO
  and BRVO no longer default to the right eye; solar retinopathy uses its own
  code (H31.02-); myopic macular degeneration no longer uses the CNV code.
- `js/kb-signoffs.js`: a code from the ICD map is no longer part of the
  content a sign-off covers. A sign-off covers a map code only when it names
  that code (`icd_signed`); otherwise the code shows as provisional until it
  is confirmed in the map. A code written on the condition itself is still
  fingerprinted. `js/kb-review.js` and `knowledge/loader.js` follow the same
  rule; the Admin export writes `icd_signed`.
- `knowledge/verified.js`: the 392 sign-offs that were made with a map code on
  screen were re-fingerprinted under the new rule, each only after it matched
  the content it signed, with `icd_signed` naming that code. All 795 hold.
- `tests/icd-code-check.test.js` pins the rule.

**Divergence:** none from `ARCHITECTURE.md`.

---

## 2026-12-22 — "✓ Normal" writes no measurements (v1.19.21)

**Why:** one tap wrote 6/6, 15 mmHg and a cup:disc ratio of 0.3 that nobody had
measured. The founder chose "Stop writing them".

**What:**
- `js/wnl-templates.js`: the three numbers are gone. Acuity and pressure have
  nothing else to write, so they no longer offer the button. On the fundus it
  writes the words, and the page says which eye still needs its C/D.
- Visits saved with those numbers keep them. Their page still says the number
  was not measured, and a 0.3 or 15 somebody typed is never called that.

## 2026-12-22 — An OCT no longer clears the diabetic reminder (v1.19.20)

**Why:** the founder's decision. The ADA Standards of Care 2026 name a dilated
examination and retinal photography for retinopathy screening, and not OCT.

**What:** the reminder to dilate a diabetic patient waits for a dilated look or a
photograph of both eyes.

## 2026-12-22 — The examination boxes start empty (v1.19.19)

**Why:** a new visit opened with "WNL", "Brisk", "Full", "Clear" already in the
slit-lamp, pupil, motility, fundus and Amsler boxes, which reads as a result
nobody obtained. Asked, the founder chose "Start them empty".

**What:**
- `js/data-model.js`: these boxes start empty; their normal words live in one
  table (`EXAM_NORMALS`). Settings (chart, tonometer, lens) still start filled.
- "✓ Normal" writes every one of those words in one tap, into empty boxes only
  (`js/wnl-templates.js`). "Mark normal" on one part writes that part's words,
  never a number. Undo empties what the press wrote and keeps what was typed.
- Visits saved before this keep every word and read as they did.
- The diabetic reminder, the RAPD grade and the step list treat an empty box as
  empty. A practice case shows a section's normal words once it is examined.
- Same suggestions and alerts with the boxes empty or filled
  (`tests/boxes-start-empty.test.js`).

## 2026-12-22 — Chorioretinal coloboma needs a recorded coloboma (v1.19.18, KB 1.19.5)

**Why:** ordinary glaucoma findings (field defect, raised pressure, a large cup)
listed Chorioretinal Coloboma second. Its required findings were a field defect
and `young_age`, and the age-token change turned the second into "any age", so
a field defect alone matched it completely. The founder chose the fix.

**What:**
- New Choroid finding "Chorioretinal coloboma (white bare-sclera gap, inferior,
  since birth)" (`js/data-model.js`), recorded as `chorioretinal_coloboma`
  (`knowledge/finding-token-map.js`).
- `knowledge/expansion.js`: the condition requires that finding; a field defect,
  iris or disc coloboma, reduced vision, leukocoria, family history and
  peripheral field loss support it.
- Its 2026-12-16 sign-off no longer matched and was removed
  (`knowledge/verified.js`): it is back in the review queue.
- `tests/coloboma-definition.test.js`: glaucoma pictures at 35, 45 and 62 no
  longer list it; a recorded coloboma leads its own picture.

## 2026-12-22 — Vitreous haemorrhage raises its own urgent alert; common signs listed again (v1.19.17, KB 1.19.4)

**Why:** decision 4 of the review list. The founder chose to change the rule
(and, having seen it built and tested, "Put it live" on 2026-12-22) that kept sudden vision loss and vitreous haemorrhage out of new conditions:
both were listed by exactly 5 conditions, the limit at which a finding still
counts as distinctive for a partial-match urgent banner.

**What:**
- `js/engine.js` / `knowledge/red-flags.js`: a hand-written alert fires on a
  recorded vitreous haemorrhage. Sudden vision loss already had one. Neither
  sign's early warning now depends on how many conditions list it.
- `knowledge/expansion.js`: sudden vision loss is a supporting sign again in
  7 entries and vitreous haemorrhage in 6. Their 2026-12-16 sign-offs were
  cleared (`knowledge/verified.js`), so all 13 are back in the review queue.
- The limit of 5 for condition-named partial-match banners is unchanged.
  Measured alternatives, each over every urgent condition and every benign
  condition's own picture: counting only required listings with a cap of 8 to
  15 added 3 to 13 partial banners and 1 to 6 banners on benign pictures
  (choroidal naevus named conjunctival melanoma, CRVO named leukaemic
  retinopathy, congenital and periodic alternating nystagmus named skew
  deviation); "every condition that requires it is urgent" did not recover
  Terson syndrome. The chosen change keeps all 134 own-picture banners, adds no
  condition-named banner anywhere, and removes one wrong one (sickle cell
  retinopathy named Terson syndrome).
- `tests/alert-rule-decision4.test.js` pins the decision.

## 2026-12-22 — "Last seen" counts calendar days (v1.19.16)

- A visit late one day read "today" the next morning, and the gap between visits
  was counted in 24-hour blocks. Both now count days on the clinic's calendar.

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

**What:** it now waits for a dilated look, a photograph or a macular OCT, and the
panel updates as they are entered.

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
