# NEEDS_REVIEW — items awaiting the founder's decision

This is the running list of things the engineering work **deliberately did
not decide**, because they depend on clinical judgment, product direction, or
spend. Nothing here was silently guessed. Clear an item by confirming or
correcting it; then it can be removed.

Legend: 🟥 clinical-safety-adjacent · 🟧 clinical accuracy · 🟦 product/architecture

---

## Clinical content to verify

### 🟧 Next-visit summary: is this what you want to see first? — 2026-12-21
The summary on the chart and at the start of a follow-up (v1.16.0) picks from
what was recorded. These choices are engineering defaults, not clinical advice:
1. **Order:** diagnosis and plan, then what is still open, then allergies,
   conditions, eye history and medicines, then complaint and findings, then
   numbers.
2. **Still open:** the review asked for, a referral, tests without a result or
   not yet reviewed, and sections marked not assessed.
3. **Numbers compared:** best corrected and unaided vision, prescription, IOP,
   vertical cup:disc, field MD and RNFL, for the last 3 completed visits.
4. **Left out, one step away in the full record:** gonioscopy, corneal
   thickness, binocular vision, normal findings and family history.
5. **Urgent alerts** from the last visit show on the screen but do not print,
   on the summary or the report.

### ✅ Diabetic reminder: what clears it — DECIDED by the founder 2026-12-22 (v1.19.14)
"Diabetic patient — dilated fundus examination indicated" used to go away after
any entry on the Fundus step, even with Dilated set to No. It now stays until a
fundus look with Dilated set to Yes, or a retinal photograph or macular OCT of
both eyes, is recorded at the visit (engineRetinaSeen, js/engine-inputs.js).

### 🟧 Should an OCT alone clear the diabetic reminder? — 2026-12-22
The ADA Standards of Care 2026 (Diabetes Care 49 Suppl 1:S261-S276,
doi:10.2337/dc26-S012) name a dilated comprehensive examination, and retinal
photography with trained reading or an approved AI system, for retinopathy
screening. Its screening section does not name OCT. A macular OCT shows macular
oedema, not peripheral retinopathy. An OCT clears the reminder today because the
founder's decision included it; the question is whether to take it out.

### 🟥 A shared device: who may look around without signing in? — 2026-12-22
"Look around without an account" works on a device that already holds patient
records. Until v1.18.3 a visitor could see those patients by name and download
them (Records CSV). Now a visitor gets practice records only, in the list, the
chart, the Investigations queue, the due-back list and the exports. Creating an
account on the same device still opens them, except in clinic deployment mode.
Encryption protects the records while the device is locked. Suggested rule: on
a device with patient records, a new account needs an existing user's approval.

### 🟦 Should research records include your chosen diagnosis? — 2026-12-21
The de-identified research record holds the engine's suggestions only. The
clinician's diagnosis would make it possible to measure how often Entopic is
right, but the patient's consent wording lists "the engine's differential" and
not the diagnosis. Adding it means a new consent version that patients agree to
again. The diagnosis is already stored with each visit either way.

### ✅ Two supporting signs replaced (KB 1.19.1) — CONFIRMED by the founder 2026-12-21
Conjunctival Lymphoma now takes "Salmon-pink conjunctival mass" in place of
a red patch, and Sclerochoroidal Calcification "Yellow-white plaques along
vascular arcades" in place of choroidal folds, because each old sign could
only be recorded through a finding that also recorded the condition's own
contraindication. Onset "Recurrent" now counts as a recurrent history.
Please confirm both descriptions.

### 🟧 Clinic expansion: 424 new conditions (KB 1.19.0) — 2026-12-15
The KB grew from 394 to **818** conditions at the founder's request. Every new
entry is AI-drafted, has a PubMed source read back from PubMed, and is
NEEDS_CLINICAL_REVIEW. The full list, by subspecialty, with each source and
what to check first, is in **`docs/CLINIC_EXPANSION_2026-12-15.md`**.
Decisions that are yours:
1. ✅ **Urgent flags — DECIDED 2026-12-21 (founder: "All 8").** Eyelid SCC,
   eyelid Merkel cell carcinoma, eyelid and conjunctival Kaposi sarcoma,
   lacrimal sac tumour, PCV, RAP (type 3 MNV) and myopic CNV are now flagged
   urgent, like eyelid BCC and wet AMD (74 urgent in the expansion). Each
   raises its own urgent banner on its own picture and leads the list. Their
   routes are unchanged, so the exam still prompts the fundus exam for the
   three CNV types. The change cleared their 2026-12-16 sign-offs, so all
   eight are back in the review queue: please re-sign them in the Admin panel.
2. **Alert threshold.** A partial-match urgent alert fires only when the
   matched required finding is used by 5 conditions or fewer. To keep every
   existing alert, common signs such as sudden loss of vision and vitreous
   haemorrhage were left out of new entries where they are clinically true.
   Either accept that, or change the threshold rule so those signs can go back.
3. **Weaker sources.** Some entries cite a case report, an image article or an
   older paper. The review list names them; swap in a review where you prefer.
4. **ICD-10 codes.** None were added for the new entries.

### 🟧 Expansion batches (88 provisional conditions) — review via the editor
`knowledge/expansion.js` holds **88 AI-drafted conditions** (batches 1 & 2)
that grew the KB from 137 → **225**. Every one is structurally valid, can
actually fire, and doesn't perturb the curated differentials (all enforced by
`tests/kb-expansion.test.js`) — but the **clinical content is provisional**:
the token choices are textbook approximations from the existing vocabulary, and
none have ICD codes yet. Please review them (ideally in the **Knowledge Base
Editor** → open each, correct tokens/urgency, add an ICD code, save). They are
segregated in one file, so anything you dislike is trivial to fix or drop.

**Reaching "at least 5x" (≈685):** this is deliberately an ongoing, gated
process, not a one-shot dump. Two reasons engineering paced it this way:
1. **Safety** — mass-generating hundreds of "verified-looking" conditions
   would violate the never-fabricate rule; the gated editor+seeder pipeline
   keeps every addition provisional and structurally sound.
2. **Distinguishability** — with the current ~262 producible tokens, past a
   few hundred conditions new entries start becoming mutual near-duplicates the
   engine can't tell apart (which would *hurt* accuracy). Getting cleanly to 5x
   therefore pairs more condition batches with **expanding the exam's input
   surface** (more symptoms/signs/measurements → more tokens), so the added
   conditions stay distinct. That input-surface growth is the recommended next
   engineering increment. **DECIDED (2026-07-13): quality-gated trajectory** —
   grow in validated batches paired with exam-input enrichment; no raw-volume
   dumping. Cloud/owner publish setup deferred (wanted for the future).

### 🟧 ICD-10 code mappings — ALL 130 conditions now coded
Every code in `knowledge/icd-map.js` was looked up and validated as a real,
billable ICD-10-CM 2026 code via the ICD-10 tool — but a *valid* code is not
necessarily the *right* code for the intended clinical entity, and defaults use
the **unspecified eye/stage** variant. Please confirm each mapping. The entries
marked `caution` in the file are the judgment calls that most need your eye:
- **Diabetic Retinopathy** → `E11.319` — **assumes type-2 DM and no macular
  edema.** Type-1 is `E10.319`; severity/ME change the code. This is the most
  important one to confirm.
- **CRVO / BRVO / CME / PVD** → these default to a specific eye ("right") or a
  stability/edema status because ICD requires it. Refine per patient.
- **Microbial Keratitis** → `H16.9` (unspecified keratitis) — organism-specific
  or corneal-ulcer code instead?
- **Compressive Optic Neuropathy** → `H47.099`; **Cortical Visual Impairment**
  → `H47.619` (cortical blindness); **Quadrantanopia** → `H53.459`;
  **Divergence Insufficiency/Excess**, **Accommodative Infacility**, **Fusional
  Vergence Dysfunction** — all mapped to non-specific buckets (no dedicated
  code exists).
- **Choroidal Melanoma** → `C69.30` (site code, not melanoma-specific).
- **Keratoglobus** and **Pellucid Marginal Degeneration** share `H18.719`
  (corneal ectasia).
- **HLA-B27 Uveitis / Traumatic Iritis** → generic iridocyclitis codes; the
  systemic association / external cause should be coded separately.

Laterality/stage capture in the UI is still a product decision (the coding
page currently shows a laterality dropdown but doesn't yet drive the code).

### 🟧 Seven new conditions (2026-07-12 expansion) — verify before trusting
Added to reduce dangerous KB gaps; each is an **AI-authored textbook feature
set**, provisional until you confirm. Flagged inline in the KB files too.
- **Orbital Cellulitis** (urgent) — req `lid_swelling_diffuse` +
  `pain_eye_movement`; excludes preseptal cellulitis (correct direction).
  Confirm the feature set and that suppressing preseptal when orbital scores
  high is what you want.
- **Endophthalmitis** (urgent) — req `pain_severe` + `reduced_vision`, sup
  includes `post_surgery`, `hypopyon_visible`. Confirm.
- **Scleritis** (urgent) vs **Episcleritis** (benign) — scleritis req
  `deep_boring_pain`; excludes episcleritis when it scores high. Confirm the
  discriminators (deep boring pain, pain worse at night, phenylephrine
  no-blanch) and that scleritis should be flagged urgent.
- **Thyroid Eye Disease** — req `proptosis`; sup `thyroid_history`,
  `lid_retraction`, restrictive diplopia. Confirm.
- **Horner Syndrome** (urgent) — req `ptosis` + `anisocoria`; **`con:
  diplopia`** is the discriminator vs CN III palsy — confirm that's clinically
  right. Confirm urgency (an acute painful Horner can be a carotid
  dissection).
- **Migraine with Visual Aura** — req `scintillating_scotoma`; `con: redness,
  field_loss`. Confirm.

ICD-10 codes for all seven were looked up as real/billable (FY2026) but
default to unspecified eye/laterality and some are site/neurologic buckets —
same review status as the rest of `icd-map.js`.

### ✅ Leukocoria alert wording — CONFIRMED 2026-12-21
The founder chose: "Leukocoria (white pupil reflex) — URGENT referral to paediatric ophthalmology within 2 weeks; phone the eye unit. Rule out retinoblastoma first; also congenital cataract, Coats disease, persistent fetal vasculature, retinopathy of prematurity". Source: CHECT's leaflet for opticians, citing NICE NG12 (urgent referral for an appointment within two weeks; phone the department).

### ✅ Unresolvable exclusion targets — none remaining (2026-12-14)
~~**Dry Eye (Evaporative/MGD)** excludes `acute_keratitis` — no such
condition.~~ **Removed 2026-12-14 (KB 1.10.0)**: it matched nothing, so it
never did anything. A test now fails if any exclusion matches no condition.

~~Preseptal Cellulitis excludes `orbital_cellulitis`~~ — **RESOLVED
2026-07-12**: Orbital Cellulitis added as an urgent condition with the
correct-direction exclusion; the inverted rule was removed.

---

### 🟧 AI review of the 17 changed entries — Claude, 2026-12-14 (not a clinical sign-off)

**What this is:** the founder asked Claude to review the 17 entries changed in
this round. This is Claude's review against the literature and the engine. It
is **not** a clinical sign-off and is not recorded as one: every entry stays
NEEDS_CLINICAL_REVIEW, and signing each one is still for a clinician. Fixes
below shipped in KB 1.13.0 (see CHANGELOG).

| Entry | Claude's verdict |
|---|---|
| Giant Cell Arteritis (Arteritic AION) | Sound. Fixed: unilateral disc edema now counts (it was never recorded). Gap: no ESR/CRP token. |
| Giant Cell Arteritis (Occult / Systemic) | Sound but strict: needs both jaw claudication and scalp tenderness. Kept, so scalp tenderness alone does not lose its safety banner. |
| Central Serous Chorioretinopathy (Chronic) | Fixed: stress no longer required; steroid use counts as much (Liu 2016). |
| Corneal Hydrops (Acute) | Sound. No change. |
| Traumatic Iritis | Sound. No change. |
| Diabetic Retinopathy | Fixed: hard exudates and cotton wool spots now count. |
| Herpes Zoster Ophthalmicus (Corneal) | Fixed: dead exam token replaced with punctate staining. Severe pain as required may be strict. |
| Lens-induced Uveitis | Fixed: dead token replaced with the Morgagnian cataract finding. |
| Microbial Keratitis | Fixed: dead token replaced with AC cells. |
| Corneal Ulcer | Fixed: dead token removed (epithelial defect already listed). |
| Herpetic Anterior Uveitis | Sound. KB 1.14.0: stellate KPs removed; SUN 2021 HSV/VZV criteria don't use KP shape (they moved to Fuchs). |
| Posterior Uveitis | Sound. KB 1.14.0: the new retinochoroiditis finding now records `fundal_lesion`. |
| Central Retinal Vein Occlusion (CRVO) | Sound. No change. |
| Corneal Edema | Fixed: dead token replaced with the bullae finding. |
| Punctal Stenosis | Fixed: duplicate supportive token removed. |
| Aniridia | Fixed: older age and redness no longer count against it (lifelong; keratopathy can redden the eye). |
| Anterior Polar Cataract | Sound. No change. |

Also changed: Ischemic Optic Neuropathy (AION) lists unilateral disc edema too,
so the AION/GCA pair stays balanced. Its sign-off goes stale with the others.

**Open questions — done by Claude in KB 1.14.0 on your "Do all three", please confirm:**
KP findings (fine, stellate, mutton-fat) and two chorioretinal findings added;
both disc edema findings now record `disc_edema`. Stellate KPs moved to Fuchs
Heterochromic Uveitis; Toxoplasma counts the lesion and the scar. Fuchs,
Toxoplasma, Herpetic AU, Posterior Uveitis and both AION entries changed, so
their sign-offs go stale. KB 1.15.0: Fuchs now requires AC cells, with
heterochromia, iris atrophy and stellate KPs counting for it (SUN 2021), and
"Iris atrophy" / "Posterior synechiae" no longer record a past episode.

**Still open, your call:**
- **Panuveitis** is no longer flagged urgent: the founder decided this on
  2026-12-14 (KB 1.16.0). It is still named on pain + blur alone (60%), so it
  still leads many anterior uveitis pictures. SUN defines it by inflammation in
  the AC, vitreous and retina/choroid; requiring AC and vitreous cells would fix
  the ranking. Not changed: that is a separate decision.
- The mutton-fat KP type is not tied to Sarcoid Uveitis: the SUN sarcoid
  criteria rest on biopsy or hilar adenopathy, not KP shape.

**Sources checked in PubMed by Claude (2026-12-14):**
- Jabs DA et al. (SUN Working Group). Am J Ophthalmol 2005;140(3):509-516. doi:10.1016/j.ajo.2005.03.057
- Liu B et al. Risk factors for central serous chorioretinopathy: a systematic review and meta-analysis. Retina 2016;36(1):9-19. doi:10.1097/IAE.0000000000000837
- van Rijssen TJ et al. Central serous chorioretinopathy: towards an evidence-based treatment guideline. Prog Retin Eye Res 2019;73:100770. doi:10.1016/j.preteyeres.2019.07.003
- SUN Working Group. Classification criteria for Fuchs uveitis syndrome. Am J Ophthalmol 2021;228:262-267. doi:10.1016/j.ajo.2021.03.052
- SUN Working Group. Classification criteria for herpes simplex virus anterior uveitis. Am J Ophthalmol 2021;228:231-236. doi:10.1016/j.ajo.2021.03.053
- SUN Working Group. Classification criteria for varicella zoster virus anterior uveitis. Am J Ophthalmol 2021;228:165-173. doi:10.1016/j.ajo.2021.03.037
- SUN Working Group. Classification criteria for cytomegalovirus anterior uveitis. Am J Ophthalmol 2021;228:89-95. doi:10.1016/j.ajo.2021.03.060
- SUN Working Group. Classification criteria for sarcoidosis-associated uveitis. Am J Ophthalmol 2021;228:220-230. doi:10.1016/j.ajo.2021.03.047
- SUN Working Group. Classification criteria for toxoplasmic retinitis. Am J Ophthalmol 2021;228:134-141. doi:10.1016/j.ajo.2021.03.042
- Vicente A et al. Aniridia-related keratopathy. IOVS 2018;59(13):5531-5541. doi:10.1167/iovs.18-25175

---

## Scoring / methodology (affects diagnostic ranking — your call)

### 🟧 Sparse-definition score inflation — RESOLVED 2026-07-12 (please sanity-check)
**Fixed** at your go-ahead. The engine no longer normalizes against each
condition's own maximum (the mechanism that let leaner definitions win).
Score is now: required-criteria fraction (60%) + saturating credit for
*matched* supportive tokens (25%) + saturating credit for *matched* objective
tests (15%), with per-contradiction penalties and a small temporal
multiplier. The textbook dry-eye picture now ranks correctly:

| Condition | Old score | New score |
|---|---|---|
| Dry Eye Disease – Evaporative (MGD) | 0.61 (3rd) | **0.89 (1st)** |
| Dry Eye Disease – Aqueous Deficient | 0.64 | 0.74 |
| Exposure Keratopathy (Surface Related) | **0.67 (1st)** | 0.68 |

All golden vignettes passed unchanged. **What still needs you:** the weights
(0.60/0.25/0.15, contradiction ×0.55, temporal ×1.08/0.85) are *structural
engineering constants*, not calibrated clinical statistics. Turning them into
likelihood-ratio-style values needs real outcome data — that's what the
registry flywheel is for. Please eyeball a handful of differentials against
your clinical judgment and tell me if any ranking feels off.

### 🟧 How history flags map to engine tokens — found in the 2026-09-24 audit
The audit fixed one mapping that was plainly wrong and **left these for you**,
because each is a clinical judgement about what a history item is evidence FOR.
Nothing below was changed.

1. **One generic `family_history` token for five different diseases.** A family
   history of glaucoma, AMD, retinal detachment, keratoconus or high myopia all
   emit the same token. Eleven hereditary conditions *require* it (Lattice,
   Granular, Macular and PPCD corneal dystrophies, Best disease, Choroideremia,
   FEVR, LHON, …) and ~42 use it as support — so a family history of **AMD**
   currently supports **POAG** and satisfies **Lattice Corneal Dystrophy**'s
   requirement. Suggested fix (needs you): one token per family flag
   (`family_history_glaucoma`, …) and you choose which conditions each supports.
2. **Family history of diabetes / of strabismus now contribute nothing.**
   Diabetes used to emit the PATIENT's own `diabetes_history` — the token
   Diabetic Macular Edema, PDR and Diabetic Papillopathy *require* — so a
   patient with distortion and a diabetic parent was shown Diabetic Macular
   Edema. That is fixed. Should either flag support anything?
3. **Past uveitis / herpes → `recurrent_episode`.** That token is *required* by
   Sebaceous Gland Carcinoma, Canaliculitis and Blepharochalasis, among others,
   so a past uveitis satisfies part of a carcinoma's definition.
4. **Past amblyopia → `suppression`.** Is a history of amblyopia evidence of
   current suppression?
5. **The fundus finding "Microaneurysms" emits `diabetes_history`** — a finding
   asserting a history. Possibly intended (undiagnosed diabetes); please confirm.
6. **The "pain + photophobia" safety gate named "Keratitis"**, which matched no
   condition (there are fourteen keratitis entries), so it never surfaced one.
   The dead name was removed — behaviour is unchanged. Which keratitis, if any,
   should that gate force onto the list?

### 🟧 How medications map to engine tokens — found in the 2026-10-27 audit
The medication list feeds the engine by matching words in each drug's listed
side effects (`getMedicationTokens`, js/medication-checker.js). Measured on the
real engine with nothing recorded except the drug:
1. **Changed (please confirm):** isotretinoin, SSRIs and anticholinergics used
   to add `dryness`, the token for dryness the patient reports or the slit lamp
   shows, which the dry-eye conditions *require*. "Sertraline 50mg" alone
   produced two dry-eye diagnoses and exposure keratopathy. The drug no longer
   adds it. Real dryness still adds it through the symptom or finding, and the
   risk is still listed in the medication review.
2. **Not changed:** "Prednisolone 5mg" alone produces **Drug-induced Cataract
   (Steroid)**, because that condition requires only `steroid_history`. Should
   it also require a lens finding (`psc_opacity`) or a visual symptom?
3. **Not changed:** amiodarone's listed "Optic neuropathy" raises no token. The
   matcher looks for "optic" + "neuritis", which only ethambutol's "Optic
   neuritis (toxic)" contains. Should amiodarone raise `toxic_optic_risk`?

### ✅ Urgent alerts for conditions missing a REQUIRED finding — DONE as option (c), CONFIRMED 2026-12-14
**Confirmed by the founder on 2026-12-14.**
**Done in the engine audit (2026-10-27), as recommended below.** The automatic
banner now needs every required finding present. The one exception is a
present finding that is distinctive (listed by ≤ 5 conditions), so that
"high-speed particle" still raises Intraocular Foreign Body before pain is
recorded. The condition is still listed either way. The hand-written red flags
are unchanged. To undo it, raise `derived_alert_partial_df_max` very high (the
exception then applies to everything). Original finding:

A 58-year-old with flashes, floaters and a left RAPD, and **no diabetes
recorded**, gets two extra urgent banners:
- "Proliferative Diabetic Retinopathy — urgent condition in the differential
  (match 17)", although PDR *requires* `diabetes_history`;
- the same for Acute Retinal Necrosis.

They come from the automatic "urgent condition in the differential" alert. It
fires for any urgent condition shown at a match of 15 or more
(`derived_alert_min`, Clinical Safety Register CS-06). It is set to equal the
display floor on purpose, so that nothing urgent is shown without a banner.
The cost is alert fatigue next to the two real red flags. Options:
- (a) keep;
- (b) raise `derived_alert_min` (in `knowledge/clinical-thresholds.js`);
- (c) no derived banner when a required finding is absent, while still
  listing the condition.

Recommendation: (c). It is your call, because it changes what triggers an
urgent banner.

### 🟧 Definitions that let one common symptom name a specific diagnosis — engine audit 2026-10-27
The engine can now only be as specific as the definitions. These conditions
need just **one common finding** as their whole required set. Each is
therefore listed (at a low score) whenever that symptom is recorded, and in
rich presentations they can sit high because they have nothing listed against
them:
- **"pain"** alone → **Traumatic Iritis** (trauma is only *supportive*; it
  sat 2nd on an allergy + uveitis picture with no trauma recorded),
  **Lens-induced Uveitis**, **Herpetic Anterior Uveitis**.
- **"pain_severe"** alone → **Microbial Keratitis**, **Corneal Ulcer**,
  **Herpes Zoster Ophthalmicus (Corneal)**, **Acute Angle Closure Crisis**.
  On a textbook angle-closure picture (IOP 52, halos, vomiting) the three
  keratitis entries come 2nd–4th at 52% while explaining 1 of 5 findings.
- **"blur"** alone → **Diabetic Retinopathy**, **Posterior Uveitis**,
  **CRVO**, **Corneal Edema**.
- **Optic Atrophy**: pale disc is only supportive/test, so its required set
  is "reduced vision" alone. That finding no longer creates a diagnosis on
  its own, so Optic Atrophy now needs other support.

Options, per condition: (a) add the defining finding as **required**, e.g.
`trauma_history` for Traumatic Iritis, a corneal finding for the keratitis
entries, a raised IOP or angle finding for angle closure; (b) leave as is.
Recommendation: (a) for Traumatic Iritis and the keratitis entries. **The
choice of defining finding is clinical, so nothing was changed.**

**DECIDED 2026-12-14 — "all five fixes".** Traumatic Iritis now requires
recent eye trauma; Diabetic Retinopathy requires a diabetes history (blur is
supportive); HZO (Corneal) requires the zoster rash, recordable through a new
Lids & Adnexa finding; Lens-induced Uveitis requires a white cataract; very
high IOP and a narrow angle count against Microbial Keratitis and Corneal
Ulcer. Details and before/after numbers in CHANGELOG.md. Still for you:
re-sign those six entries. Still open: Herpetic Anterior Uveitis on pain
alone, Posterior Uveitis / CRVO / Corneal Edema on blur alone, Acute Angle
Closure Crisis on severe pain alone, and keratitis banners that still fire
on an angle-closure picture.

**Remaining thin definitions DECIDED 2026-12-14 (founder: all four, keep
angle closure):** Herpetic Anterior Uveitis needs `pain` + `photophobia`
(herpetic signs supportive); Posterior Uveitis needs `vitreous_cells`; CRVO
needs `dilated_tortuous_veins` + `flame_hemorrhages`; Corneal Edema needs
`corneal_edema`. Acute Angle Closure Crisis stays on severe pain alone because
it is urgent and a normal IOP already counts against it. Please re-sign the
four changed entries.

**Keratitis banners DECIDED 2026-12-14 (founder chose to fix them):** a
condition with a recorded finding against it no longer adds a second
automatic urgent banner when a higher-scoring urgent condition already has
one (`derivedBannerRedundant`, js/engine-evidence.js). On angle closure only
the angle-closure banners remain; Microbial Keratitis and Corneal Ulcer are
still listed. Across every condition's own picture, 10 of 317 automatic
banners go, and every urgent condition still raises its own banner.

### 🟧 Pairs the engine cannot separate on their own definitions — engine audit 2026-10-27
On its own full presentation, each of these comes **second** to its partner.
The two definitions are nearly identical, so the engine has no basis to tell
them apart:
- **Punctal Stenosis** vs **Epiphora (Lacrimal Obstruction)**
- **Aniridia** vs **Ocular Albinism**
- **Anterior Polar Cataract** vs **Nuclear Sclerotic Cataract**

A distinguishing finding in either definition would fix each pair.

**DECIDED 2026-12-14 (founder): add all three findings.** New exam findings
"Punctal stenosis (narrowed / closed punctum)" (Lids & Adnexa), "Iris
hypoplasia (aniridia)" (Iris) and "Anterior polar opacity" (Lens) are now
required by Punctal Stenosis, Aniridia and Anterior Polar Cataract. Older age,
transillumination defects, and gradual blur with family history move to
supportive. Each condition now leads on its own finding and no longer
appears on its partner's picture alone. Please re-sign those three entries.

### 🟧 Age listed as a contradiction — engine audit 2026-10-27
63 conditions list `older_age` (60 and over, `age_older`) **against** them.
Among them are **Central Serous Chorioretinopathy (Chronic)** and **Corneal
Hydrops**. With an age of 60 typed in, each loses 45% of its score, enough
to leave the list on its own textbook picture. **Giant Cell Arteritis**
*requires* `older_age`, so a patient under 60 cannot have it complete.
Please check (1) the 60 cut-off for GCA and (2) whether older age should
count *against* chronic CSC.

**(1) DECIDED 2026-12-14 — age 50, for GCA only.** A new token
`age_over_50` (threshold `age_gca_min`, 50) replaces `older_age` in
**Giant Cell Arteritis (Arteritic AION)** (required) and **Giant Cell
Arteritis (Occult / Systemic)** (supportive). `older_age` stays at 60, so no
other condition moves. A 55-year-old with sudden vision loss, headache, jaw
claudication and scalp tenderness now leads with arteritic GCA (75%; it was
4th at 20%). Still for you: read the two sources below and fill in `src` for
`age_gca_min` (it stays UNVERIFIED until you do), and re-sign the two GCA
entries.
- Hunder GG et al. Arthritis Rheum. 1990;33(8):1122–1128. doi:10.1002/art.1780330810
- Ponte C et al. Ann Rheum Dis. 2022;81(12):1647–1653. doi:10.1136/ard-2022-223480
  (published jointly as Arthritis Rheumatol. 2022;74(12):1881–1889, doi:10.1002/art.42325)

**Proposed source, checked by Claude in PubMed on 2026-12-14, not signed off:**
the 2022 ACR/EULAR abstract states "Age ≥50 years at diagnosis was an absolute
requirement for classification"; the 1990 ACR abstract lists "age greater than
or equal to 50 years at disease onset" as a criterion. Both are classification
criteria for research, not diagnostic rules. Proposed `src`: "Ponte C et al.
Ann Rheum Dis 2022;81(12):1647-1653, doi:10.1136/ard-2022-223480; Hunder GG et
al. Arthritis Rheum 1990;33(8):1122-1128, doi:10.1002/art.1780330810". Left
empty in the code because the tests allow a source only with a VERIFIED status,
which is your sign-off.

**(2) DECIDED 2026-12-14 — older age no longer counts against either.**
`older_age` removed from the contradictions of **Central Serous
Chorioretinopathy (Chronic)** and **Corneal Hydrops (Acute)** (not added as
supportive). At 60, chronic CSC on its own picture now leads at 75% (was 8th
at 41%); acute hydrops at 65 now leads at 77% (was not listed). Still for
you: re-sign those two entries. The other 61 conditions that list `older_age`
against them were not reviewed and are unchanged.

### 🟧 Age groups proposed for 17 conditions — confirm or change — 2026-12-15
These 17 required `young_age` (under 18) as a REQUIRED finding. Correction to
the first report: an adult did not vanish entirely, but lost half the required
evidence and was pushed down the list, and four (Peters Anomaly,
Pseudostrabismus, Stargardt Disease, MEWDS) dropped off it.

On your go-ahead, Claude proposed a group for each in
`KB_AGE_BRACKET_PROPOSED` (knowledge/age-classification.js), from general
clinical knowledge with no citation checked. Every one is NEEDS_CLINICAL_REVIEW
and shows on the Age Brackets screen, where one press confirms or changes it:
- **Paediatric (under 18):** Eyelid Capillary Hemangioma, Peters Anomaly,
  Retinoblastoma, Spasmus Nutans, Orbital Rhabdomyosarcoma, Pseudostrabismus,
  Coats Disease.
- **Child or young adult (under 40, new):** Stargardt Disease, Pars Planitis,
  Ocular Toxocariasis.
- **Young adult (18 to 39):** MEWDS, Papillophlebitis. Papillophlebitis is
  also described into the forties; if you want that, choose "Any age" or ask
  for an under-50 group.
- **Any age (new: the age requirement is removed):** Corneal Dermoid,
  Chorioretinal Coloboma, Duane Retraction Syndrome, Ectopia Lentis (Marfan),
  Microspherophakia. Their own "over 60" contradiction is unchanged.

Found while doing this, and still yours to weigh: an age token in a
condition's required list counts as a met requirement, so the rule "all
required findings missing scores zero" never fires on age alone. Example: a
five-year-old with red, itchy eyes and no discharge still lists Ophthalmia
Neonatorum (score 0.17), because the child's age meets one of its two
requirements. This holds for every condition with an age token in `req`.

### 🟦 New engine settings from the audit (engineering, not clinical) — 2026-10-27
All are marked UNVERIFIED in `knowledge/clinical-thresholds.js`, each with the
measurement behind it:
- `exclusion_demote_factor` 0.5;
- `nondiscriminating_share` 0.5;
- `derived_alert_partial_df_max` 5;
- `urgent_sort_bonus` 0.02 (was 0.08);
- `second_problem_min_findings` 2;
- `unexplained_weight` 0.30 (in `SCORE_WEIGHTS`).

Nothing to decide unless a ranking looks wrong to you in clinic. If one does,
these are the knobs.

### 🟦 Should editing a condition's About summary require re-review? — 2026-10-27
A sign-off covers "findings, urgency, ICD code and About summary", but the
fingerprint that makes a sign-off go stale includes the findings, urgency,
route, exclusions and ICD code — **not the About summary** (it lives in a
separate file). So a later change to a summary keeps your signature. Including
it is easy, but it would send **every condition you have already signed back
for re-review** once. Options: (a) leave as is; (b) include it from now on and
re-review once; (c) include it only for sign-offs made after the change.
Recommendation: (c).

### 🟧 OSDI "N/A" and corneal thickness in two places — found in the 2026-10-27 audit
1. **Changed (please confirm):** the OSDI now offers N/A on items 6–12 (reading,
   night driving, computer, TV, wind, low humidity, air conditioning) and leaves
   N/A items out of the count, as the published form's scoring does. Items 1–5
   have no N/A. Please check this against the OSDI form you use.
2. **Not changed:** corneal thickness can be entered on the IOP page ("CCT") or
   on the Investigations page ("Pachymetry"). The engine's thin-cornea rule
   (CCT < 520 µm → `thin_cornea`) reads **only the IOP-page field**, so a
   thickness entered as Pachymetry has no effect on the differential. Is the
   Investigations "Pachymetry" a central reading the engine should also use?

### ✅ Exclusion rules delete by name fragment — DONE as option (c), CONFIRMED 2026-12-14
**Confirmed by the founder on 2026-12-14.**
**🟧 Option (b) done 2026-12-14 (KB 1.10.0), please confirm the list.**
Allergic Conjunctivitis now names `anterior_uveitis_acute`,
`anterior_uveitis_chronic_recurrent` and `hla_b27_associated_uveitis` instead
of the fragments "uveitis" and "keratitis". Swept over every exclusion pair,
the fragments' only demotions were Syphilitic, Fuchs and multifocal
choroiditis uveitis and Filamentary Keratitis; now there are none. Herpetic
anterior uveitis and every keratitis are deliberately not named. Add or drop
entries as you see fit.
**Done in the engine audit (2026-10-27).** An exclusion now **demotes** its
target (×0.5, `exclusion_demote_factor`) and labels it "less likely given …".
It never removes it. Only a condition scoring higher than its target can
demote it. A target with every required finding present, and any urgent
condition, is never demoted. Measured: of 40 exclusion pairs presented
together, 18 lost a condition before and 0 now. Option (b), naming the exact
conditions excluded instead of a fragment such as "uveitis", is still yours
to decide: the fragments still reach the same 24 entries, only gently now.
Original finding:

When a condition scores ≥ 0.5 its exclusion list removes matching conditions
from the differential entirely (urgent ones are always kept). Matching is by
name fragment, so **"Allergic Conjunctivitis" excluding "keratitis" and
"uveitis" deletes all 10 non-urgent keratitis entries** (Herpes Simplex,
Contact Lens Related, Marginal, Interstitial, …) **and all 14 uveitis entries**.
Allergic eye disease (VKC/AKC) can itself cause keratitis. Options:
(a) keep; (b) name the specific conditions excluded; (c) make exclusion
down-rank instead of delete. Recommendation: (b), and consider (c) generally.
Two other rules are inert by design (they target urgent conditions, which are
never excluded): Dry Eye (MGD) → "acute_keratitis", POAG → "acute_angle_closure".

### 🟧 "Transillumination defects" also records a past episode — option (b) taken by Claude 2026-12-14, please confirm
**Done (KB 1.12.0), decided by Claude, not signed off:** the extra token is
dropped. Herpetic AU now sits 2nd at 62% behind acute AU at 63% on a painful
red eye with TIDs; making TIDs count more for it is still open.
Original finding:
The exam finding emits `recurrent_episode` as well as
`transillumination_defects` (as posterior synechiae and iris atrophy do).
TIDs also come from pigment dispersion and albinism, where there was no
episode. Measured: pain + TIDs names **Sarcoid Uveitis 54%** (its required
findings are pain + a past episode); a painful red eye with TIDs puts Sarcoid
2nd at 68%. Dropping the extra token removes both, but also moves Herpetic
Anterior Uveitis from 1st (71%) to 2nd (62%) on the painful red eye, where TIDs
point to herpes. Options: (a) keep; (b) drop it and make TIDs supportive for
Herpetic AU; (c) leave the mapping and give Sarcoid Uveitis a more specific
required finding.

### 🟧 Spectacle advisor: blue-light wording — changed 2026-09-24, please confirm
The advisor said a blue-light filter "reduces digital eye strain" and ranked it
"recommended" for ≥3 h/day screen use. A Cochrane systematic review found
blue-light filtering lenses **may not** reduce eye strain with computer use
(low-certainty evidence) and have probably no effect on acuity: Singh S, Keller
PR, Busija L, et al. *Cochrane Database Syst Rev* 2023;8:CD013244,
doi:10.1002/14651858.CD013244.pub2 (retrieved via PubMed). The claim is removed
and the option is now "optional … not shown to reduce digital eye strain". The
"Anti-fatigue / blue light lens" suggestion (≥6 h/day) no longer promises
strain reduction. Confirm, reword, or remove.

### 🟥 Readable reports for Entopic's owner: for a lawyer, before the switch goes on — 2026-12-22
Built as you asked, with patients' names (v1.19.0), and off until you turn it
on. How it works: `docs/BACKUPS_AND_SHARING.md`. Nobody has checked the wording
or the legal basis. Ask before a real clinic agrees:
1. **Is telling the patient enough, or must each one say yes?** The app sends a
   patient's report once they have been given a notice that says so and have not
   said no. Under the DPDP Act consent has to be a clear affirmative act (s.6),
   and care does not need this copy, so a recorded yes from each patient may be
   required. The change would be small: say if you want it.
2. **What are you for these reports?** Probably a Data Fiduciary in your own
   right, with your own duties (security, breach reports, erasure, a contact).
   The clinic may also need a written agreement with you; the on-screen one is
   a record, not a contract.
3. **The purposes written in the notice:** keeping records safe, checking that
   Entopic works, analysis and management. Research only with the patient's
   separate consent, without names. Your university's ethics committee may need
   to see it before any research use.
4. **Children:** the notice goes to the parent or guardian. Whether that covers
   a copy that is not part of care needs an answer (Rules r.12).
5. **What you download from the reports** is on your computer and outside the
   app. Withdrawing cannot reach it, and the agreement says so.

### 🟧 Backups on the server — 2026-12-22
- **The free plan** has room for about 500 MB of records and 1 GB of files,
  pauses after a quiet week, and keeps no backups of its own. Real clinics need
  a paid plan: a spending decision for you.
- **The daily backup file includes staff accounts** (hashed passwords), like the
  Export button's. It is locked with the clinic's passphrase.
- **Practice records** are in the clinic's backup and sync, as before (see
  "Practice (student) records sync" below). They are never shared with you.

### 🟦 Privacy notice, retention period and breach plan — DRAFTS, 2026-12-15
Added at your request ("Start them"). All three are drafts for you and a
lawyer, not legal advice: `docs/DPDP_PRIVACY_NOTICE.md`,
`docs/DPDP_RETENTION_SCHEDULE.md`, `docs/DPDP_BREACH_RESPONSE_PLAN.md`.
Decisions that are yours:
1. **Retention period.** Default 3 years after the last visit (children: 3
   years after turning 18), allowed 3 to 30. Three years borrows the IMC 2002
   rule for physicians by analogy; there may be no statutory number for
   optometry, and negligence limitation periods may argue for longer.
2. **Who the contact person is**, and their details (Admin → Privacy).
3. **Consent or legitimate use for care** (Act s.6 vs s.7(a)), which decides
   whether the notice is legally required for care or only good practice.
4. **Whether CERT-In's 6-hour reporting applies** to the clinic (body
   corporate or not), and the Board's reporting route once it exists.
5. **Translations** of the notice (Hindi, Assamese) by a qualified translator.
6. **Disposal records keep the MRN** (no name), and hold reasons are free
   text; neither store is vault-encrypted, so it works while locked. Confirm.
7. **Restoring an old backup brings erased records back.** The review list
   flags them; there is no automatic re-erasure.
8. The notice tells patients old backups are destroyed on the same schedule;
   that is a clinic process the app cannot enforce.

### 🟦 No way to delete a patient record in the app — found 2026-09-24
`deletePatient()` exists (typed-name confirmation, snapshot first, tombstones to
other devices; hardened in this audit) but **no screen calls it**. A clinic that
receives an erasure request, or registers a duplicate, cannot remove the record.
Adding it is a product decision (who may delete; admin only?; retention rules
for clinical records differ by jurisdiction and may *forbid* deletion for a
number of years). Recommendation: admin-only, with the jurisdiction's retention
rule shown in the confirmation.
*Update 2026-12-15:* records past the retention period can now be erased by an
administrator from Admin → Privacy and record retention. Records inside the
period still cannot be deleted from any screen.

---

## For later (architecture — needs a decision + possibly spend)

### 🟦 Ask the browser to keep patient records permanently? — 2026-12-15
Patient records now live in IndexedDB (v1.9.0, ADR-013), which removes the
~3,000-patient ceiling. Browsers can still clear a site's stored data when the
disk runs low, unless the site asks for "persistent storage". Chrome and Edge
usually grant that silently to a site used often; **Firefox shows the user a
permission prompt.** Not turned on, because a prompt on a clinic computer is a
product choice. The safety mirror, automatic backups and cloud sync still
protect against loss either way. Options: ask once after sign-in, ask from the
storage settings only, or leave as is.

### ✅ Run db/migrations/006 on your Supabase project — DONE 2026-12-15
Applied to the live entopic project on 2026-12-15 with 003 to 005, after the
founder's go-ahead. 007 to 011 followed (classes, reports and usage, AI usage
caps, Google sign-in). The 2026-12-21 audit found all eleven on the live
database, matching db/migrations; tools/db/verify-migrations.js holds 85 / 0.

### 🟧 Archive files are not encrypted — found 2026-10-27
When old visits are archived, the downloaded archive file is plain JSON with
those visits' full clinical content, even with the vault on. Backups, by
contrast, are encrypted by default. The on-device copy is now sealed. The
file itself needs a decision. It must stay restorable years later on a
different machine, so it cannot use this device's vault key. That leaves a
passphrase you must not lose (like backups), or unencrypted as now.
Recommendation: the same passphrase as backups, entered once per archive.

### 🟦 Who may set the AI key — found 2026-10-27
Any signed-in user can set the AI key or proxy in Account. That decides
whether de-identified clinical text leaves the device, and it bills the
practice. Connecting cloud sync is admin-only for the same reason.
Recommendation: make the AI connection admin-only too.

### 🟧 Cloud encryption key strength — found 2026-10-27
What the cloud stores is encrypted with a key derived from the clinic
passphrase using 150,000 PBKDF2 iterations, and the passphrase can be as
short as 8 characters. Someone holding a copy of the cloud database could try
passphrases offline, and at that setting a short passphrase falls quickly.
OWASP recommends 600,000 iterations for this algorithm (now used for
passwords, the device vault and backup files). It is not changed here
because every device in the clinic must derive the same key: changing it
means **re-encrypting the whole cloud copy** and updating every device at
once, and the stored envelopes do not yet record which setting made them.
Recommendation: before real patient data goes to the cloud, (1) add a key
version to the envelope, (2) move to 600,000 and a 12-character minimum,
(3) re-encrypt in one supervised step.


### 🟦 Two devices editing the same patient's investigation orders — found 2026-09-25
Order changes now reach other devices (before the audit they never did). Cloud
sync resolves a whole **patient record** at a time. If device A (clinician)
and device B (technician) both change the same patient's orders **before
either has synced**, B's change is recorded as a sync conflict: A's version
is kept, the conflict is logged, and B's results do not merge in by
themselves. Normal use (B records results, syncs, then A reviews) is not
affected. The proper fix is to store orders as their own synced records, one
per order, instead of a list inside the patient. That is an architecture
change I have not made. Recommendation: do it before the investigations
workflow is used across devices in a busy unit.

### 🟦 Practice (student) records sync to the cloud like real ones — found 2026-09-25
When cloud sync is on, practice exams are encrypted and sent like real
records, and count toward the clinic's cloud storage. Whether practice data
should leave the device at all is a product decision. Recommendation: keep
practice records on the device only.


### 🟦 Backend / persistence (Supabase) — BUILT (free tier)
Done, at your go-ahead: Supabase project `entopic` (free tier, $0/mo), full
schema + RLS + Realtime, and an offline-first client sync layer. Tenant
isolation is proven server-side. See `docs/CLOUD_SETUP.md`. Open items for you:
- **Run the live two-browser sync test** once on a normal network (the build
  sandbox couldn't reach the project domain to test the WebSocket live). Steps
  are in `docs/CLOUD_SETUP.md`.
- **Multi-clinician invites**: today the clinic *creator* self-enrolls; adding
  teammates to an existing clinic needs an invite flow (next backend step).
- **Enable leaked-password protection** (Supabase Auth → one toggle;
  HaveIBeenPwned check). Minor, recommended.
- **Push the full KB to the cloud** table when ready:
  `node tools/seed-cloud-kb.js` (idempotent upsert). A 5-condition sample is
  seeded now to prove the round-trip.

### 🟦 Registry flywheel (de-identified encounters → cloud) — READY, awaiting go-ahead
Every completed exam already builds a **fully de-identified** encounter record
(`buildAnonymizedEncounter` in `js/storage.js`: age *bracket* not DOB, sex,
symptom/finding/diagnosis tokens, treatment *category* — no names, no free
text, no PII) and queues it locally in `registry_queue`. Nothing drains that
queue yet, so it just accumulates on-device.

Wiring it to the existing cloud `encounters` table would give you an anonymized
clinical registry — the raw material for calibrating the scoring engine against
real presentations (the "sparse-definition score inflation" item above needs
exactly this kind of data). It's a bounded, offline-first addition (same outbox
pattern as patient sync).

**Why engineering did not just switch it on:** it starts a *new outbound flow
of clinical data* to the cloud. Even fully de-identified, that's your call to
make, not a silent default. If you want it, say so and it gets built + tested
behind an explicit opt-in toggle (off by default). The de-identification is
already in place and unit-testable; the live round-trip needs a normal network
to verify (this sandbox can't reach the project domain).

### 🟦 Local persistence hardening — DONE
IndexedDB safety mirror (increment J) removes the "clear cache = lose clinic"
risk. A full IndexedDB primary store (replacing localStorage) remains a future
option but is lower priority now that the mirror + cloud backup exist.

### 🟦 Local app login is a convenience gate, not a security boundary
The in-app username/password (the very first screen) is stored **in plain
text in the browser's localStorage**, and all clinic data in localStorage is
readable by anyone with access to the device profile anyway. So this login
deters casual access only — it is not encryption and not real authentication.
(The **cloud** login is real authentication — Supabase Auth with proper
hashing.) Options, in increasing effort: (a) accept it as a device-local gate
and say so in the UI; (b) hash the stored password (stops shoulder-surfing
the storage, still doesn't protect the data itself); (c) encrypt clinic data
at rest with a key derived from the password — real protection, but a
forgotten password then means unrecoverable local data. Recommendation: (a)
now, revisit (c) if devices are shared. Your call.

### 🟦 Offline-first: fonts load from a CDN
`index.html` pulls web fonts from Google Fonts. Cosmetic (system-font
fallback works), but it's a network dependency in an offline-first app.
Low-priority: self-host the fonts to make the app fully self-contained.
