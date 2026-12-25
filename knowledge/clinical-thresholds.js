/* ═══════════════════════════════════════════════════════════════ */
/* ENTOPIC — CLINICAL THRESHOLDS  (Phase 4 finding F-4)            */
/*                                                                  */
/* ── THE DEFECT THIS CLOSES ──                                    */
/*                                                                  */
/* js/engine.js contained 129 numeric comparisons. Most are         */
/* structural — array bounds, loop limits, sentinel values. But a   */
/* sizeable minority are CLINICAL DECISIONS written as JavaScript   */
/* literals:                                                        */
/*                                                                  */
/*     if (iopMax > 21) addToken("high_iop");                       */
/*     if (cctMin < 520) addToken("thin_cornea");                   */
/*     if (mdOd < -6) addToken("visual_field_defect");              */
/*                                                                  */
/* Each of those numbers changes which conditions appear in a       */
/* differential. A clinician signing off 394 conditions was NOT     */
/* signing these off, and had no way to see them. They were the     */
/* least reviewed and most load-bearing numbers in the product.     */
/*                                                                  */
/* ── WHAT THIS FILE DOES AND DOES NOT DO ──                       */
/*                                                                  */
/* It does NOT introduce a single new number. Every `v` below is a  */
/* verbatim transcription of the literal that was already in        */
/* js/engine.js on 2026-08-03. Behaviour is unchanged by design,    */
/* and tests/clinical-thresholds.test.js pins each value to the     */
/* fallback literal still present at the engine call site, so the   */
/* two can never drift apart.                                       */
/*                                                                  */
/* Moving them here does not make them right. It makes them         */
/* VISIBLE, so that they can be made right.                         */
/*                                                                  */
/* ── SOURCES ARE DELIBERATELY EMPTY ──                            */
/*                                                                  */
/* Every entry carries `src: ""` and `status: "UNVERIFIED"`.        */
/*                                                                  */
/* Several of these numbers are ones a clinician would recognise    */
/* instantly, and it would be easy to attach a plausible-sounding   */
/* guideline name to each. That is precisely the failure mode this  */
/* project has already had once (invented trial percentages in      */
/* js/risk-calc.js, since quarantined). A citation nobody read is   */
/* worse than no citation, because it stops the reader checking.    */
/*                                                                  */
/* So: no source is written here until the founder reads the source */
/* and writes it. `status` moves to "VERIFIED" in the same edit.    */
/*                                                                  */
/* ── HOW TO CHANGE A VALUE ──                                     */
/*                                                                  */
/*   1. Change `v` here.                                            */
/*   2. Change the matching fallback literal in js/engine.js — the  */
/*      test will tell you exactly which line if you forget.        */
/*   3. Fill in `src` and set `status: "VERIFIED"`.                 */
/*   4. Run `node tests/engine-golden.test.js` and read what moved. */
/*                                                                  */
/* Load order: before knowledge/loader.js and js/engine.js.         */
/* Pure data — no DOM, no storage, no dependencies.                 */
/* ═══════════════════════════════════════════════════════════════ */
"use strict";

/* Field meanings:
     v       the number itself
     unit    what it is measured in ("" for unitless ratios and grades)
     op      how the engine compares against it, as written in the code
     what    one line a clinician can judge without reading JavaScript
     emits   the token(s) produced when the comparison is true
     where   which part of the engine applies it
     src     the citation — EMPTY until a human reads one (see header)
     status  UNVERIFIED until the founder signs the row off
     note    anything a reviewer needs to know before changing it        */

var CLINICAL_THRESHOLDS = {

  /* ── AGE BRACKETS ────────────────────────────────────────────── */

  age_paediatric_max: {
    v: 18, unit: "years", op: "<",
    what: "Age below which a patient is treated as paediatric",
    emits: ["paediatric_age", "young_age"],
    where: "token derivation — age brackets",
    src: "", status: "UNVERIFIED",
    note: "Also the rule for the DEPRECATED `young_age` token. Changing this " +
          "moves every condition still tagged young_age. See knowledge/age-classification.js."
  },
  age_young_adult_max: {
    v: 40, unit: "years", op: "<",
    what: "Upper edge of the young-adult bracket (lower edge is age_paediatric_max)",
    emits: ["young_adult_age", "under_40_age"],
    where: "token derivation — age brackets",
    src: "", status: "UNVERIFIED"
  },
  age_presbyopia_min: {
    v: 35, unit: "years", op: "<",
    what: "Below this age presbyopia is marked down (used ONLY by Presbyopia; founder decision 28)",
    emits: ["under_35_age"],
    where: "token derivation — age brackets",
    src: "", status: "UNVERIFIED",
    note: "Founder decision 28 chose 35 over 40: Jain 1982, Am J Optom Physiol Opt " +
          "59(12):1002-4, doi:10.1097/00006324-198212000-00012 (800 presbyopes in India; " +
          "35.75% presbyopic at or before 38)."
  },
  age_over_40: {
    v: 40, unit: "years", op: ">=",
    what: "Age at which presbyopic / age-related conditions become plausible",
    emits: ["age_over_40", "age_related"],
    where: "token derivation — age brackets",
    src: "", status: "UNVERIFIED",
    note: "Deliberately the same number as age_young_adult_max — the brackets " +
          "abut. If one moves and the other does not, an age falls in a gap."
  },
  age_older: {
    v: 60, unit: "years", op: ">=",
    what: "Age at which the engine treats the patient as older",
    emits: ["older_age"],
    where: "token derivation — age brackets",
    src: "", status: "UNVERIFIED"
  },
  age_gca_min: {
    v: 50, unit: "years", op: ">=",
    what: "Age from which giant cell arteritis is treated as plausible (used ONLY by the two GCA entries)",
    emits: ["age_over_50", "under_50_age"],
    where: "token derivation — age brackets",
    src: "", status: "UNVERIFIED",
    note: "Added 2026-12-14 on the founder's decision (Oct 27 review, age item): " +
          "GCA had required older_age (60+), so a 55-year-old with the classic " +
          "picture ranked GCA 4th. 50 is the age floor in the ACR 1990 and " +
          "2022 ACR/EULAR GCA classification criteria; references are listed " +
          "in NEEDS_REVIEW.md. src stays empty until the founder reads them. " +
          "older_age (age_older) is deliberately NOT changed."
  },
  age_paediatric_workup: {
    v: 16, unit: "years", op: "<=",
    what: "Age at or below which the paediatric section and binocular status are suggested",
    emits: [],
    where: "next-test suggestions — documentation nudges only",
    src: "", status: "UNVERIFIED",
    note: "Suggests paperwork. Produces no token and no differential."
  },
  age_cycloplegic_refraction: {
    v: 8, unit: "years", op: "<=",
    what: "Age at or below which cycloplegic refraction is suggested",
    emits: [],
    where: "next-test suggestions — documentation nudges only",
    src: "", status: "UNVERIFIED"
  },

  /* ── INTRAOCULAR PRESSURE ────────────────────────────────────── */

  iop_high: {
    v: 21, unit: "mmHg", op: ">",
    what: "IOP above which the engine treats pressure as raised",
    emits: ["high_iop"],
    where: "token derivation; also the 'IOP elevated' warn alert",
    src: "", status: "UNVERIFIED",
    note: "At or below this value the engine emits `normal_iop` instead. " +
          "One number therefore decides both tokens — they cannot overlap or gap."
  },
  iop_very_high: {
    v: 30, unit: "mmHg", op: ">",
    what: "IOP above which the engine treats pressure as markedly raised",
    emits: ["very_high_iop"],
    where: "token derivation; also the 'urgent assessment' alert band",
    src: "", status: "UNVERIFIED"
  },
  iop_critical: {
    v: 40, unit: "mmHg", op: ">",
    what: "IOP above which an acute angle-closure alert is raised",
    emits: [],
    where: "computeAlerts — urgent alert band only",
    src: "", status: "UNVERIFIED",
    note: "Alert wording only; emits no token. Raising an alert never removes one."
  },

  /* ── ANTERIOR SEGMENT ────────────────────────────────────────── */

  cct_thin: {
    v: 520, unit: "µm", op: "<",
    what: "Central corneal thickness below which the cornea is treated as thin",
    emits: ["thin_cornea"],
    where: "token derivation — pachymetry",
    src: "", status: "UNVERIFIED",
    note: "Applied to the THINNER of the two eyes."
  },
  van_herick_narrow: {
    v: 2, unit: "grade", op: "<=",
    what: "Van Herick grade at or below which the angle is treated as narrow",
    emits: ["narrow_angle", "shallow_ac"],
    where: "token derivation; also the 'gonioscopy before dilation' warn alert",
    src: "", status: "UNVERIFIED"
  },
  ac_cells_graded: {
    v: 2, unit: "SUN grade", op: ">=",
    what: "Anterior chamber cell grade at or above which a graded severity token is emitted",
    emits: ["cells_2", "cells_3", "cells_4"],
    where: "token derivation — slit lamp grades",
    src: "", status: "UNVERIFIED",
    note: "Any cell grade above zero already emits `cells_present`. This is the " +
          "extra threshold for the graded token; lowering it does not hide anything."
  },
  ac_flare_graded: {
    v: 2, unit: "SUN grade", op: ">=",
    what: "Anterior chamber flare grade at or above which a graded severity token is emitted",
    emits: ["flare_2", "flare_3", "flare_4"],
    where: "token derivation — slit lamp grades",
    src: "", status: "UNVERIFIED"
  },
  tbut_reduced: {
    v: 10, unit: "seconds", op: "<",
    what: "Tear break-up time below which the tear film is treated as unstable",
    emits: ["dryness", "TBUT_reduced", "tear_film_instability"],
    where: "token derivation — slit lamp",
    src: "", status: "UNVERIFIED",
    note: "Applied to the LOWER of the two eyes."
  },
  schirmer_low: {
    v: 10, unit: "mm/5min", op: "<",
    what: "Schirmer result below which tear production is treated as reduced",
    emits: ["reduced_tearing", "schirmer_low"],
    where: "token derivation — slit lamp",
    src: "", status: "UNVERIFIED",
    note: "Applied to the LOWER of the two eyes. The engine does not currently " +
          "distinguish anaesthetised from unanaesthetised Schirmer — a reviewer " +
          "should decide whether it must."
  },

  /* ── LENS (LOCS-style grading) ───────────────────────────────── */

  locs_ns_graded: {
    v: 2, unit: "grade", op: ">=",
    what: "Nuclear sclerosis grade at or above which a graded lens token is emitted",
    emits: ["nuclear_sclerosis_grade_2", "nuclear_sclerosis_grade_3", "nuclear_sclerosis_grade_4"],
    where: "token derivation — lens grades",
    src: "", status: "UNVERIFIED"
  },
  locs_cortical_opacity: {
    v: 2, unit: "grade", op: ">=",
    what: "Cortical grade at or above which a cortical opacity is recorded",
    emits: ["cortical_opacity"],
    where: "token derivation — lens grades",
    src: "", status: "UNVERIFIED"
  },
  locs_psc_opacity: {
    v: 2, unit: "grade", op: ">=",
    what: "Posterior subcapsular grade at or above which a PSC opacity is recorded",
    emits: ["psc_opacity"],
    where: "token derivation — lens grades",
    src: "", status: "UNVERIFIED"
  },
  locs_ns_symptomatic: {
    v: 2, unit: "grade", op: ">=",
    what: "Nuclear sclerosis grade at or above which gradual blur is inferred",
    emits: ["gradual_blur"],
    where: "token derivation — lens grades",
    src: "", status: "UNVERIFIED",
    note: "⚠ This infers a SYMPTOM from a SIGN. The patient may not have " +
          "reported blur. A reviewer should decide whether that inference is " +
          "acceptable or whether it should require the patient to say so."
  },
  locs_ns_glare: {
    v: 3, unit: "grade", op: ">=",
    what: "Nuclear sclerosis grade at or above which glare is inferred",
    emits: ["glare"],
    where: "token derivation — lens grades",
    src: "", status: "UNVERIFIED",
    note: "Same sign-to-symptom inference as locs_ns_symptomatic."
  },
  locs_psc_symptomatic: {
    v: 1, unit: "grade", op: ">=",
    what: "Posterior subcapsular grade at or above which near blur and glare are inferred",
    emits: ["near_blur", "glare"],
    where: "token derivation — lens grades",
    src: "", status: "UNVERIFIED",
    note: "The lowest inference threshold in the table. Same caveat as above."
  },

  /* ── REFRACTION ──────────────────────────────────────────────── */

  myopia_min: {
    v: -0.50, unit: "D (sphere)", op: "<",
    what: "Spherical power below which the eye is treated as myopic",
    emits: ["myopia"],
    where: "token derivation — refraction",
    src: "", status: "UNVERIFIED",
    note: "Applied per eye; either eye triggers it."
  },
  hyperopia_min: {
    v: 0.75, unit: "D (sphere)", op: ">",
    what: "Spherical power above which the eye is treated as hyperopic",
    emits: ["hyperopia"],
    where: "token derivation — refraction",
    src: "", status: "UNVERIFIED",
    note: "Not symmetrical with myopia_min. That asymmetry was in the original " +
          "code and is preserved deliberately — a reviewer should confirm it is intended."
  },
  astigmatism_min: {
    v: 0.75, unit: "D (cylinder)", op: ">= (absolute)",
    what: "Cylinder magnitude at or above which astigmatism is recorded",
    emits: ["astigmatism"],
    where: "token derivation — refraction",
    src: "", status: "UNVERIFIED"
  },
  anisometropia_min: {
    v: 1.0, unit: "D (difference)", op: ">= (absolute)",
    what: "Inter-eye spherical difference at or above which anisometropia is recorded",
    emits: ["unequal_refractive_error"],
    where: "token derivation — refraction",
    src: "", status: "UNVERIFIED",
    note: "Spherical difference only — cylinder difference is not considered. " +
          "A reviewer should decide whether it should be."
  },

  /* ── BINOCULAR VISION & ACCOMMODATION ────────────────────────── */

  npc_receded: {
    v: 6, unit: "cm", op: ">=",
    what: "Near point of convergence at or beyond which convergence is treated as receded",
    emits: ["NPC_receded"],
    where: "token derivation — binocular vision",
    src: "", status: "UNVERIFIED",
    note: "Reads the BREAK value (V.bv.npc_b), not recovery."
  },
  phoria_near_significant: {
    v: 6, unit: "Δ", op: ">",
    what: "Near phoria magnitude above which exo/eso at near is recorded",
    emits: ["exo_near", "eso_near"],
    where: "token derivation — cover test at near",
    src: "", status: "UNVERIFIED",
    note: "One number for both directions. Exophoria and esophoria at near are " +
          "not clinically equivalent — a reviewer may want two numbers here."
  },
  phoria_distance_significant: {
    v: 6, unit: "Δ", op: ">",
    what: "Distance phoria magnitude above which exo/eso at distance is recorded",
    emits: ["exo_distance", "eso_distance"],
    where: "token derivation — cover test at distance",
    src: "", status: "UNVERIFIED",
    note: "Same single-number caveat as phoria_near_significant, and the same " +
          "value as the near threshold, which a reviewer may not intend."
  },
  aca_high: {
    v: 6, unit: "Δ/D", op: ">",
    what: "AC/A ratio above which the ratio is treated as high",
    emits: ["high_ACA_ratio"],
    where: "token derivation — binocular vision",
    src: "", status: "UNVERIFIED",
    note: "There is no matching LOW threshold — a low AC/A ratio currently " +
          "produces no token at all."
  },
  flipper_reduced: {
    v: 8, unit: "cpm", op: "<",
    what: "Accommodative facility below which the flipper rate is treated as reduced",
    emits: ["reduced_flipper_rate"],
    where: "token derivation — binocular vision",
    src: "", status: "UNVERIFIED",
    note: "Reads the monocular OD field only (V.bv.maf_od). OS and binocular " +
          "facility are recorded but not scored."
  },
  pfv_reduced: {
    v: 15, unit: "Δ", op: "<",
    what: "Base-out break at near below which positive fusional vergence is treated as reduced",
    emits: ["reduced_PFV"],
    where: "token derivation — binocular vision",
    src: "", status: "UNVERIFIED"
  },
  vergence_range_reduced: {
    v: 8, unit: "Δ", op: "<",
    what: "Any vergence break value below which the ranges are treated as reduced",
    emits: ["reduced_vergence_ranges"],
    where: "token derivation — binocular vision",
    src: "", status: "UNVERIFIED",
    note: "Applied to BO/BI at distance and near alike, with one number. Those " +
          "four ranges have different normal values — a reviewer may want four."
  },

  /* ── VISUAL ACUITY (v1.19.103, js/engine-inputs.js) ────────── */

  va_reduced: {
    v: 0.3, unit: "logMAR", op: "> (worse than)",
    what: "Best-corrected (or pinhole) acuity worse than this in either eye is recorded as reduced vision (age 4 and over)",
    emits: ["reduced_vision"],
    where: "token derivation — acuity",
    src: "", status: "UNVERIFIED",
    note: "Proposed source, checked on PubMed: worse than 6/12 is mild visual impairment in Bourne RRA et al., " +
          "Lancet Glob Health 2017;5(9):e888-e897, doi:10.1016/S2214-109X(17)30293-0 (a population survey of presenting acuity, applied here to one patient's best-corrected acuity). For children 4 and over the " +
          "same line (worse than 20/40) is the referral criterion in Table 1 of Hutchinson AK et al., Pediatric Eye " +
          "Evaluations Preferred Practice Pattern, Ophthalmology 2023;130(3):P222-P270, doi:10.1016/j.ophtha.2022.10.030. " +
          "Switched on 2026-12-25 on the founder's word (v1.19.104). src stays empty until he reads the source himself."
  },
  va_reduced_age3: {
    v: 0.4, unit: "logMAR", op: "> (worse than)",
    what: "Acuity cut-off for children aged 3 (worse than 20/50, 6/15)",
    emits: ["reduced_vision"],
    where: "token derivation — acuity",
    src: "", status: "UNVERIFIED",
    note: "Proposed source, checked in the full text: Table 1 of Hutchinson AK et al., Ophthalmology " +
          "2023;130(3):P222-P270, doi:10.1016/j.ophtha.2022.10.030 (ages 3 to 4: worse than 20/50). No letter " +
          "cut-off is used under 3. Switched on 2026-12-25 on the founder's word. src stays empty until he reads the source himself."
  },
  va_interocular: {
    v: 0.2, unit: "logMAR", op: ">= (difference)",
    what: "Difference between the eyes' best acuities at or above which unequal vision is recorded (two lines)",
    emits: ["unequal_vision"],
    where: "token derivation — acuity",
    src: "", status: "UNVERIFIED",
    note: "Proposed source, checked in the full text: '2 lines of difference between the eyes' in Table 1 of " +
          "Hutchinson AK et al., Ophthalmology 2023;130(3):P222-P270, doi:10.1016/j.ophtha.2022.10.030. Used at " +
          "every age. Switched on 2026-12-25 on the founder's word. src stays empty until he reads the source himself."
  },
  va_severe: {
    v: 1.3, unit: "logMAR", op: "> (worse than)",
    what: "Acuity worse than this (3/60, counting fingers or worse) in an eye asks for the severe-loss checks first",
    emits: [],
    where: "next tests — acuity",
    src: "", status: "UNVERIFIED",
    note: "Proposed source, checked on PubMed: worse than 3/60 is blindness in Bourne RRA et al., Lancet Glob " +
          "Health 2017;5(9):e888-e897, doi:10.1016/S2214-109X(17)30293-0 (presenting acuity in a population survey). It adds a next test, never an alert. " +
          "Switched on 2026-12-25 on the founder's word (v1.19.104). src stays empty until he reads the source himself."
  },

  /* ── PUPILS & ORBIT ──────────────────────────────────────────── */

  anisocoria_min: {
    v: 1, unit: "mm", op: ">= (difference)",
    what: "Inter-pupil size difference at or above which anisocoria is recorded",
    emits: ["anisocoria"],
    where: "token derivation — pupils",
    src: "", status: "UNVERIFIED",
    note: "Measured on the light-reaction sizes. The engine does not compare " +
          "light and dark measurements, which is how Horner is distinguished."
  },
  proptosis_absolute: {
    v: 21, unit: "mm", op: ">=",
    what: "Exophthalmometry reading at or above which proptosis is recorded",
    emits: ["proptosis"],
    where: "token derivation — orbit",
    src: "", status: "UNVERIFIED",
    note: "Exophthalmometry normals vary by population and by instrument base " +
          "setting; neither is currently recorded."
  },
  proptosis_asymmetry: {
    v: 2, unit: "mm", op: ">= (difference)",
    what: "Inter-eye exophthalmometry difference at or above which proptosis is recorded",
    emits: ["proptosis"],
    where: "token derivation — orbit",
    src: "", status: "UNVERIFIED"
  },

  /* ── POSTERIOR SEGMENT & INVESTIGATIONS ──────────────────────── */

  cd_increased: {
    v: 0.6, unit: "ratio", op: ">=",
    what: "Vertical cup-to-disc ratio at or above which the cup is treated as enlarged",
    emits: ["increased_cd"],
    where: "token derivation — fundus",
    src: "", status: "UNVERIFIED",
    note: "Disc size is not recorded, so a large physiological cup in a large " +
          "disc scores identically to a pathological one."
  },
  cd_asymmetry: {
    v: 0.2, unit: "ratio (difference)", op: "> (absolute)",
    what: "Inter-eye cup-to-disc difference above which asymmetry is recorded",
    emits: ["cd_asymmetry"],
    where: "token derivation — fundus",
    src: "", status: "UNVERIFIED"
  },
  rnfl_thin: {
    v: 80, unit: "µm", op: "<",
    what: "OCT average RNFL thickness below which thinning is recorded",
    emits: ["RNFL_thinning", "field_defect"],
    where: "token derivation — investigations",
    src: "", status: "UNVERIFIED",
    note: "⚠ This also emits `field_defect`, i.e. a structural measurement is " +
          "asserting a FUNCTIONAL finding that was never tested. A reviewer " +
          "should decide whether that second token belongs here."
  },
  cst_thickened: {
    v: 320, unit: "µm", op: ">=",
    what: "OCT central subfield thickness (either eye) at or above which a thickened macula is recorded",
    emits: ["retinal_thickening"],
    where: "token derivation — investigations",
    src: "", status: "UNVERIFIED",
    note: "Proposed source, for a reviewer to read and sign: Baker CW et al. (DRCR Retina Network, Protocol V), " +
          "JAMA 2019;321(19):1880-1894, doi:10.1001/jama.2019.5790. Device norms differ. 320 µm is the highest of the trial's centre-involved oedema cut-offs (Spectralis, men), " +
          "so it is at or above the cut-off on every device it used; a lower reading can still be oedema on another device. " +
          "It only raises macular oedema (a test result there); no condition lists it against itself, and nothing urgent is lowered. " +
          "The cut-offs by device are as recalled from the trial's methods and need a reviewer to confirm against the paper."
  },
  vf_md_defect: {
    v: -3, unit: "dB", op: "<",
    what: "Visual field mean deviation below which a field defect is recorded",
    emits: ["field_defect"],
    where: "token derivation — investigations",
    src: "", status: "UNVERIFIED",
    note: "Reliability indices are not recorded, so an unreliable field scores " +
          "the same as a reliable one."
  },
  vf_md_significant: {
    v: -6, unit: "dB", op: "<",
    what: "Visual field mean deviation below which a significant field defect is recorded",
    emits: ["visual_field_defect"],
    where: "token derivation — investigations",
    src: "", status: "UNVERIFIED"
  }
};


/* ═══════════════════════════════════════════════════════════════ */
/* SCORING THRESHOLDS                                              */
/*                                                                  */
/* Kept SEPARATE from the clinical table above, deliberately.       */
/*                                                                  */
/* The numbers above are statements about eyes: 21 mmHg is a claim  */
/* about intraocular pressure. The numbers below are statements     */
/* about the engine's own arithmetic — where it draws the line      */
/* between "worth showing" and "noise". A clinician can judge the   */
/* first from experience; the second only makes sense alongside the */
/* scoring model in js/engine.js.                                   */
/*                                                                  */
/* Mixing them would invite a reviewer to sign off a scoring        */
/* constant as though it were a clinical fact.                      */
/* ═══════════════════════════════════════════════════════════════ */

var SCORING_THRESHOLDS = {
  confidence_high: {
    v: 0.80, what: "Score at or above which confidence reads 'High'",
    where: "interpretConfidence", src: "", status: "UNVERIFIED"
  },
  confidence_moderate_high: {
    v: 0.60, what: "Score at or above which confidence reads 'Moderate-High'",
    where: "interpretConfidence", src: "", status: "UNVERIFIED"
  },
  confidence_moderate: {
    v: 0.40, what: "Score at or above which confidence reads 'Moderate'",
    where: "interpretConfidence", src: "", status: "UNVERIFIED"
  },
  confidence_low_moderate: {
    v: 0.20, what: "Score at or above which confidence reads 'Low-Moderate'",
    where: "interpretConfidence", src: "", status: "UNVERIFIED",
    note: "Phase 4 finding F-3: these four boundaries are evenly spaced and " +
          "were never calibrated against outcomes. The WORDS are the problem — " +
          "'High' reads as diagnostic certainty when it means 'matched most of " +
          "the tokens we happened to ask for'. Band boundaries and wording are " +
          "the founder's call."
  },
  derived_alert_min: {
    v: 0.15, what: "Score at or above which an urgent condition also raises an alert banner",
    where: "computeDerivedAlerts", src: "", status: "UNVERIFIED",
    note: "Phase 4 finding F-1. Lowering it raises more banners; raising it " +
          "raises fewer. It can never suppress the condition itself, which " +
          "appears in the differential marked URGENT regardless."
  },
  overlay_floor: {
    v: 0.15, what: "Score at or above which a clinician-authored condition is shown",
    where: "stage 8b overlay merge", src: "", status: "UNVERIFIED"
  },
  focus_lead_min: {
    v: 0.15, what: "Score a problem focus's leader must reach for the focus to be shown",
    where: "problem foci", src: "", status: "UNVERIFIED"
  },
  exclusion_high_scorer: {
    v: 0.5, what: "Score at or above which a condition can argue against a rival",
    where: "stage 8 exclusions", src: "", status: "UNVERIFIED",
    note: "Since 2026-10-27 an exclusion DEMOTES its target (see " +
          "exclusion_demote_factor) and never removes it, and only a condition " +
          "scoring higher than the target can argue against it. Urgent " +
          "conditions are exempt by separate rule."
  },
  exclusion_demote_factor: {
    v: 0.5, what: "Multiplier applied to a condition that a better-supported condition argues against",
    where: "stage 8 exclusions", src: "", status: "UNVERIFIED",
    note: "Engineering default: halving moves the target below its objector " +
          "while keeping it visible, labelled 'less likely given …'. 1 would " +
          "switch exclusions off; it can never reach 0 (deletion)."
  },
  nondiscriminating_share: {
    v: 0.5, what: "Share of all conditions above which a finding is too common to establish any one of them by itself",
    where: "scoreCondition — substantive-finding rule", src: "", status: "UNVERIFIED",
    note: "Measured from the KB, not asserted: today only 'reduced vision' (listed " +
          "by 212 of 394 conditions) is above it. Such a finding still adds to a " +
          "condition that other findings support; it can no longer be the ONLY " +
          "finding behind one (Optic Atrophy, Cortical Visual Impairment and Optic " +
          "Neuritis each required nothing else)."
  },
  second_problem_min_findings: {
    v: 2, what: "Recorded findings EACH of two conditions must explain that the other does not, before one's finding stops counting against the other",
    where: "engineAttributeContradictions (js/engine-evidence.js) — stage 7b", src: "", status: "UNVERIFIED",
    note: "An engineering threshold, not a clinical one: how separate two pictures " +
          "must be before the engine treats them as two problems. At 2, \"itchy, red, " +
          "painful, light-sensitive eye\" stays ONE picture (itching still counts " +
          "against uveitis); add two more allergic findings and it becomes two."
  },
  derived_alert_partial_df_max: {
    v: 5, what: "A required finding listed by this many conditions or fewer counts as distinctive",
    where: "computeDerivedAlerts — partial matches", src: "", status: "UNVERIFIED",
    note: "A partial match of an urgent condition raises its banner only if a " +
          "distinctive required finding is present (high-speed particle: 5 " +
          "conditions). 5 is where three-quarters of all findings sit. At 10, " +
          "'pain on eye movement' (6) would banner Orbital Cellulitis on every " +
          "optic-neuritis presentation."
  },
  urgent_sort_bonus: {
    v: 0.02, what: "Ranking-only bonus that puts an urgent condition first when it is within this margin of a non-urgent one",
    where: "stage 8 sort", src: "", status: "UNVERIFIED",
    note: "Was 0.08 (a local constant in the engine). At 0.08 a worse-matched " +
          "urgent condition outranked the best-matched diagnosis: Retinal " +
          "Detachment (0.78) led a Hemiretinal Vein Occlusion presentation " +
          "scoring 0.85. 0.02 keeps urgency as a tie-break between genuinely " +
          "close candidates; urgency itself is shown by the URGENT badge and the " +
          "alert banners, which do not depend on rank."
  }
};


/* Read a threshold. `fallback` is the literal still present at the call site,
   so the engine keeps working if this file fails to load — the exam must run
   with no network and no surprises (ADR-006).

   tests/clinical-thresholds.test.js asserts every fallback equals its table
   value, so the fallback can never silently become a second, different rule. */
function clinThreshold(id, fallback) {
  var t = (typeof CLINICAL_THRESHOLDS !== "undefined") ? CLINICAL_THRESHOLDS[id] : null;
  return (t && typeof t.v === "number") ? t.v : fallback;
}

function scoreThreshold(id, fallback) {
  var t = (typeof SCORING_THRESHOLDS !== "undefined") ? SCORING_THRESHOLDS[id] : null;
  return (t && typeof t.v === "number") ? t.v : fallback;
}

/* Every row a reviewer still has to sign off. */
function thresholdsUnverified() {
  var out = [];
  [["clinical", CLINICAL_THRESHOLDS], ["scoring", SCORING_THRESHOLDS]].forEach(function (pair) {
    Object.keys(pair[1]).forEach(function (id) {
      if (pair[1][id].status !== "VERIFIED") out.push({ table: pair[0], id: id, row: pair[1][id] });
    });
  });
  return out;
}

if (typeof module !== "undefined" && module.exports) {
  module.exports = {
    CLINICAL_THRESHOLDS: CLINICAL_THRESHOLDS,
    SCORING_THRESHOLDS: SCORING_THRESHOLDS,
    clinThreshold: clinThreshold,
    scoreThreshold: scoreThreshold,
    thresholdsUnverified: thresholdsUnverified
  };
}
