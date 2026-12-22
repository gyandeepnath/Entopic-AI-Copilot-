/* ═══════════════════════════════════════════════════════════════ */
/* ICD-10-CM CODE MAP                                              */
/*                                                                  */
/* Maps condition display names → a DEFAULT ICD-10-CM code.         */
/* Loaded before loader.js, which backfills each condition's `icd`  */
/* field from here (engine + coding page already read `cond.icd`).  */
/*                                                                  */
/* PROVENANCE & SAFETY                                              */
/* - Every code here was looked up and validated against the        */
/*   ICD-10-CM code set of its date (via the ICD-10 MCP tool).       */
/*   Codes are real and billable (valid_for_hipaa_transactions);     */
/*   none were invented.                                            */
/* - Defaults use the "unspecified eye / unspecified stage" variant, */
/*   because the app does not yet capture laterality/stage at coding */
/*   time. The clinician must refine laterality/stage/etiology.     */
/* - `status: "NEEDS_CLINICAL_REVIEW"` on every entry: the founder    */
/*   must confirm each mapping is the correct code for the intended  */
/*   clinical entity before it is treated as authoritative. A valid  */
/*   code is not necessarily the RIGHT code for a given condition.   */
/* - Entries flagged `caution` are known judgment calls (ambiguous   */
/*   mapping, a non-specific "unspecified/other" bucket, or an       */
/*   assumption such as diabetes type / laterality).                 */
/*                                                                  */
/* Coverage: all 818 conditions (394 curated + 424 clinic          */
/* expansion, 2026-12-22). Extend by hand, one verified code at a    */
/* time. A code here is confirmed SEPARATELY from the sign-off on    */
/* its condition (js/kb-signoffs.js): set status to                  */
/* "VERIFIED_BY_CLINICIAN" only on the founder's word for that code. */
/* ═══════════════════════════════════════════════════════════════ */
"use strict";

var ICD_MAP = {

  /* ═══ Expansion 2026-07-12 (founder-requested) — all codes verified real
     and billable via ICD-10 tool; default to unspecified eye/laterality.
     Every entry NEEDS_CLINICAL_REVIEW like the rest of the map. ═══ */
  "Orbital Cellulitis":
    { icd10: "H05.019", label: "Cellulitis of unspecified orbit", laterality: "unspecified", status: "NEEDS_CLINICAL_REVIEW", caution: "sight/life-threatening; laterality per patient (H05.011 R / H05.012 L)", verified: "2026-07-12 ICD-10-CM 2026" },
  "Endophthalmitis":
    { icd10: "H44.009", label: "Unspecified purulent endophthalmitis, unspecified eye", laterality: "unspecified", status: "NEEDS_CLINICAL_REVIEW", caution: "purulent bucket; post-op vs endogenous vs parasitic differ (H44.1-)", verified: "2026-07-12 ICD-10-CM 2026" },
  "Scleritis":
    { icd10: "H15.009", label: "Unspecified scleritis, unspecified eye", laterality: "unspecified", status: "NEEDS_CLINICAL_REVIEW", caution: "anterior H15.01- is more specific; code systemic association separately", verified: "2026-07-12 ICD-10-CM 2026" },
  "Episcleritis":
    { icd10: "H15.109", label: "Unspecified episcleritis, unspecified eye", laterality: "unspecified", status: "NEEDS_CLINICAL_REVIEW", caution: "nodular H15.12- if nodular", verified: "2026-07-12 ICD-10-CM 2026" },
  "Thyroid Eye Disease":
    { icd10: "H05.20", label: "Unspecified exophthalmos", laterality: "n/a", status: "NEEDS_CLINICAL_REVIEW", caution: "site code only; code Graves/thyroid dysfunction (E05.-) and any optic neuropathy separately; H06.2- for dysthyroid exophthalmos may be preferable", verified: "2026-07-12 ICD-10-CM 2026" },
  "Horner Syndrome":
    { icd10: "G90.2", label: "Horner's syndrome", laterality: "n/a", status: "NEEDS_CLINICAL_REVIEW", caution: "neurologic code; underlying cause must be sought and coded", verified: "2026-07-12 ICD-10-CM 2026" },
  "Migraine with Visual Aura":
    { icd10: "G43.109", label: "Migraine with aura, not intractable, without status migrainosus", laterality: "n/a", status: "NEEDS_CLINICAL_REVIEW", caution: "neurologic code; ophthalmic exam typically normal", verified: "2026-07-12 ICD-10-CM 2026" },

  /* ═══ Glaucoma ═══ */
  "Primary Open Angle Glaucoma (POAG)":
    { icd10: "H40.1190", label: "Primary open-angle glaucoma, unspecified eye, stage unspecified", laterality: "unspecified", status: "NEEDS_CLINICAL_REVIEW", verified: "2026-07-04 ICD-10-CM 2026" },
  "Primary Angle Closure Glaucoma (PACG)":
    { icd10: "H40.2290", label: "Chronic angle-closure glaucoma, unspecified eye, stage unspecified", laterality: "unspecified", status: "NEEDS_CLINICAL_REVIEW", verified: "2026-07-04 ICD-10-CM 2026" },
  "Acute Angle Closure Crisis":
    { icd10: "H40.219", label: "Acute angle-closure glaucoma, unspecified eye", laterality: "unspecified", status: "NEEDS_CLINICAL_REVIEW", verified: "2026-07-04 ICD-10-CM 2026" },
  "Normal Tension Glaucoma (NTG)":
    { icd10: "H40.1290", label: "Low-tension glaucoma, unspecified eye, stage unspecified", laterality: "unspecified", status: "NEEDS_CLINICAL_REVIEW", verified: "2026-07-04 ICD-10-CM 2026" },
  "Glaucoma Suspect / Ocular Hypertension":
    { icd10: "H40.059", label: "Ocular hypertension, unspecified eye", laterality: "unspecified", status: "NEEDS_CLINICAL_REVIEW", caution: "true glaucoma-suspect (H40.00-) differs from ocular hypertension; confirm intent", verified: "2026-07-04 ICD-10-CM 2026" },
  "Pigmentary Glaucoma":
    { icd10: "H40.1390", label: "Pigmentary glaucoma, unspecified eye, stage unspecified", laterality: "unspecified", status: "NEEDS_CLINICAL_REVIEW", verified: "2026-07-04 ICD-10-CM 2026" },
  "Pseudoexfoliation Glaucoma":
    { icd10: "H40.1490", label: "Capsular glaucoma with pseudoexfoliation of lens, unspecified eye, stage unspecified", laterality: "unspecified", status: "NEEDS_CLINICAL_REVIEW", verified: "2026-07-04 ICD-10-CM 2026" },
  "Neovascular Glaucoma":
    { icd10: "H40.849", label: "Neovascular secondary angle closure glaucoma, unspecified eye", laterality: "unspecified", status: "NEEDS_CLINICAL_REVIEW", verified: "2026-07-04 ICD-10-CM 2026" },

  /* ═══ Refractive ═══ */
  "Myopia":
    { icd10: "H52.10", label: "Myopia, unspecified eye", laterality: "unspecified", status: "NEEDS_CLINICAL_REVIEW", verified: "2026-07-04 ICD-10-CM 2026" },
  "Hyperopia":
    { icd10: "H52.00", label: "Hypermetropia, unspecified eye", laterality: "unspecified", status: "NEEDS_CLINICAL_REVIEW", verified: "2026-07-04 ICD-10-CM 2026" },
  "Astigmatism":
    { icd10: "H52.209", label: "Unspecified astigmatism, unspecified eye", laterality: "unspecified", status: "NEEDS_CLINICAL_REVIEW", verified: "2026-07-04 ICD-10-CM 2026" },
  "Presbyopia":
    { icd10: "H52.4", label: "Presbyopia", laterality: "n/a", status: "NEEDS_CLINICAL_REVIEW", verified: "2026-07-04 ICD-10-CM 2026" },
  "Anisometropia":
    { icd10: "H52.31", label: "Anisometropia", laterality: "n/a", status: "NEEDS_CLINICAL_REVIEW", verified: "2026-07-04 ICD-10-CM 2026" },

  /* ═══ Binocular Vision ═══ */
  "Convergence Insufficiency":
    { icd10: "H51.11", label: "Convergence insufficiency", laterality: "n/a", status: "NEEDS_CLINICAL_REVIEW", verified: "2026-07-04 ICD-10-CM 2026" },
  "Convergence Excess":
    { icd10: "H51.12", label: "Convergence excess", laterality: "n/a", status: "NEEDS_CLINICAL_REVIEW", verified: "2026-07-04 ICD-10-CM 2026" },
  "Divergence Insufficiency":
    { icd10: "H51.8", label: "Other specified disorders of binocular movement", laterality: "n/a", status: "NEEDS_CLINICAL_REVIEW", caution: "no specific divergence-insufficiency code; non-specific bucket", verified: "2026-07-04 ICD-10-CM 2026" },
  "Divergence Excess":
    { icd10: "H51.8", label: "Other specified disorders of binocular movement", laterality: "n/a", status: "NEEDS_CLINICAL_REVIEW", caution: "no specific divergence-excess code; non-specific bucket", verified: "2026-07-04 ICD-10-CM 2026" },
  "Accommodative Insufficiency":
    { icd10: "H52.529", label: "Paresis of accommodation, unspecified eye", laterality: "unspecified", status: "NEEDS_CLINICAL_REVIEW", caution: "paresis code used as nearest match for accommodative insufficiency", verified: "2026-07-04 ICD-10-CM 2026" },
  "Accommodative Excess":
    { icd10: "H52.539", label: "Spasm of accommodation, unspecified eye", laterality: "unspecified", status: "NEEDS_CLINICAL_REVIEW", verified: "2026-07-04 ICD-10-CM 2026" },
  "Accommodative Infacility":
    { icd10: "H53.30", label: "Unspecified disorder of binocular vision", laterality: "n/a", status: "NEEDS_CLINICAL_REVIEW", caution: "no specific accommodative-infacility code; generic binocular-vision bucket", verified: "2026-07-04 ICD-10-CM 2026" },
  "Fusional Vergence Dysfunction":
    { icd10: "H53.30", label: "Unspecified disorder of binocular vision", laterality: "n/a", status: "NEEDS_CLINICAL_REVIEW", caution: "no specific fusional-vergence code; generic binocular-vision bucket", verified: "2026-07-04 ICD-10-CM 2026" },
  "Intermittent Exotropia":
    { icd10: "H50.30", label: "Unspecified intermittent heterotropia", laterality: "n/a", status: "NEEDS_CLINICAL_REVIEW", caution: "H50.33-/H50.34 specify monocular vs alternating — refine", verified: "2026-07-04 ICD-10-CM 2026" },
  "Esotropia":
    { icd10: "H50.00", label: "Unspecified esotropia", laterality: "n/a", status: "NEEDS_CLINICAL_REVIEW", verified: "2026-07-04 ICD-10-CM 2026" },

  /* ═══ Retina ═══ */
  "Posterior Vitreous Detachment (PVD)":
    { icd10: "H43.819", label: "Vitreous degeneration, unspecified eye", laterality: "unspecified", status: "NEEDS_CLINICAL_REVIEW", caution: "no dedicated PVD code; vitreous degeneration used \u2014 set the eye (H43.811 R / H43.812 L / H43.813 both). Corrected 2026-12-22 from a right-eye default", verified: "2026-12-22 ICD-10-CM 2027" },
  "Retinal Tear":
    { icd10: "H33.319", label: "Horseshoe tear of retina without detachment, unspecified eye", laterality: "unspecified", status: "NEEDS_CLINICAL_REVIEW", caution: "operculated/atrophic tears use different codes", verified: "2026-07-04 ICD-10-CM 2026" },
  "Retinal Detachment":
    { icd10: "H33.009", label: "Unspecified retinal detachment with retinal break, unspecified eye", laterality: "unspecified", status: "NEEDS_CLINICAL_REVIEW", caution: "tractional/serous RD use H33.4-/H33.2-", verified: "2026-07-04 ICD-10-CM 2026" },
  "Age-related Macular Degeneration (Dry)":
    { icd10: "H35.3190", label: "Nonexudative age-related macular degeneration, unspecified eye, stage unspecified", laterality: "unspecified", status: "NEEDS_CLINICAL_REVIEW", verified: "2026-07-04 ICD-10-CM 2026" },
  "Age-related Macular Degeneration (Wet)":
    { icd10: "H35.3290", label: "Exudative age-related macular degeneration, unspecified eye, stage unspecified", laterality: "unspecified", status: "NEEDS_CLINICAL_REVIEW", verified: "2026-07-04 ICD-10-CM 2026" },
  "Diabetic Retinopathy":
    { icd10: "E11.319", label: "Type 2 diabetes mellitus with unspecified diabetic retinopathy without macular edema", laterality: "n/a", status: "NEEDS_CLINICAL_REVIEW", caution: "ASSUMES type-2 DM and no macular edema; type-1 uses E10.319, and severity/ME change the code — confirm", verified: "2026-07-04 ICD-10-CM 2026" },
  "Central Serous Chorioretinopathy":
    { icd10: "H35.719", label: "Central serous chorioretinopathy, unspecified eye", laterality: "unspecified", status: "NEEDS_CLINICAL_REVIEW", verified: "2026-07-04 ICD-10-CM 2026" },
  "Central Retinal Artery Occlusion (CRAO)":
    { icd10: "H34.10", label: "Central retinal artery occlusion, unspecified eye", laterality: "unspecified", status: "NEEDS_CLINICAL_REVIEW", verified: "2026-07-04 ICD-10-CM 2026" },
  "Central Retinal Vein Occlusion (CRVO)":
    { icd10: "H34.8192", label: "Central retinal vein occlusion, unspecified eye, stable", laterality: "unspecified", status: "NEEDS_CLINICAL_REVIEW", caution: "CRVO codes need eye + stability + macular-oedema status; defaults to unspecified eye/stable \u2014 refine. Corrected 2026-12-22 from a right-eye default", verified: "2026-12-22 ICD-10-CM 2027" },
  "Macular Hole":
    { icd10: "H35.349", label: "Macular cyst, hole, or pseudohole, unspecified eye", laterality: "unspecified", status: "NEEDS_CLINICAL_REVIEW", verified: "2026-07-04 ICD-10-CM 2026" },
  "Epiretinal Membrane (ERM)":
    { icd10: "H35.379", label: "Puckering of macula, unspecified eye", laterality: "unspecified", status: "NEEDS_CLINICAL_REVIEW", caution: "code inferred (H35.37- puckering of macula); confirm", verified: "2026-07-04 ICD-10-CM 2026" },
  "Cystoid Macular Edema (CME)":
    { icd10: "H35.359", label: "Cystoid macular degeneration, unspecified eye", laterality: "unspecified", status: "NEEDS_CLINICAL_REVIEW", caution: "H35.35- (cystoid macular degeneration) inferred; post-surgical CME is H59.03-. Corrected 2026-12-22 from a right-eye default", verified: "2026-12-22 ICD-10-CM 2027" },
  "Macular Edema (General)":
    { icd10: "H35.81", label: "Retinal edema", laterality: "n/a", status: "NEEDS_CLINICAL_REVIEW", caution: "generic retinal-edema bucket; underlying cause should be coded", verified: "2026-07-04 ICD-10-CM 2026" },
  "Vitreous Hemorrhage":
    { icd10: "H43.10", label: "Vitreous hemorrhage, unspecified eye", laterality: "unspecified", status: "NEEDS_CLINICAL_REVIEW", verified: "2026-07-04 ICD-10-CM 2026" },
  "Retinitis Pigmentosa":
    { icd10: "H35.52", label: "Pigmentary retinal dystrophy", laterality: "n/a", status: "NEEDS_CLINICAL_REVIEW", verified: "2026-07-04 ICD-10-CM 2026" },
  "Hypertensive Retinopathy":
    { icd10: "H35.039", label: "Hypertensive retinopathy, unspecified eye", laterality: "unspecified", status: "NEEDS_CLINICAL_REVIEW", verified: "2026-07-04 ICD-10-CM 2026" },
  "Branch Retinal Vein Occlusion (BRVO)":
    { icd10: "H34.8392", label: "Tributary (branch) retinal vein occlusion, unspecified eye, stable", laterality: "unspecified", status: "NEEDS_CLINICAL_REVIEW", caution: "BRVO codes need eye + stability + macular-oedema status; defaults to unspecified eye/stable \u2014 refine. Corrected 2026-12-22 from a right-eye default", verified: "2026-12-22 ICD-10-CM 2027" },
  "Lattice Degeneration":
    { icd10: "H35.419", label: "Lattice degeneration of retina, unspecified eye", laterality: "unspecified", status: "NEEDS_CLINICAL_REVIEW", verified: "2026-07-04 ICD-10-CM 2026" },
  "Choroidal Nevus":
    { icd10: "D31.30", label: "Benign neoplasm of unspecified choroid", laterality: "unspecified", status: "NEEDS_CLINICAL_REVIEW", caution: "benign choroidal neoplasm site code", verified: "2026-07-04 ICD-10-CM 2026" },
  "Choroidal Melanoma":
    { icd10: "C69.30", label: "Malignant neoplasm of unspecified choroid", laterality: "unspecified", status: "NEEDS_CLINICAL_REVIEW", caution: "site code for malignant choroidal neoplasm", verified: "2026-07-04 ICD-10-CM 2026" },
  "Macular Telangiectasia":
    { icd10: "H35.079", label: "Retinal telangiectasis, unspecified eye", laterality: "unspecified", status: "NEEDS_CLINICAL_REVIEW", caution: "retinal-telangiectasis code used for macular telangiectasia — confirm", verified: "2026-07-04 ICD-10-CM 2026" },
  "Central Retinal Artery Occlusion (Transient / Amaurosis Fugax)":
    { icd10: "G45.3", label: "Amaurosis fugax", laterality: "n/a", status: "NEEDS_CLINICAL_REVIEW", verified: "2026-07-04 ICD-10-CM 2026" },

  /* ═══ Neuro-Ophthalmic ═══ */
  "Optic Neuritis":
    { icd10: "H46.9", label: "Unspecified optic neuritis", laterality: "n/a", status: "NEEDS_CLINICAL_REVIEW", verified: "2026-07-04 ICD-10-CM 2026" },
  "Ischemic Optic Neuropathy (AION)":
    { icd10: "H47.019", label: "Ischemic optic neuropathy, unspecified eye", laterality: "unspecified", status: "NEEDS_CLINICAL_REVIEW", verified: "2026-07-04 ICD-10-CM 2026" },
  "Compressive Optic Neuropathy":
    { icd10: "H47.099", label: "Other disorders of optic nerve, not elsewhere classified, unspecified eye", laterality: "unspecified", status: "NEEDS_CLINICAL_REVIEW", caution: "no specific compressive code; non-specific bucket — verify", verified: "2026-07-04 ICD-10-CM 2026" },
  "Papilledema":
    { icd10: "H47.10", label: "Unspecified papilledema", laterality: "n/a", status: "NEEDS_CLINICAL_REVIEW", caution: "H47.11 if raised ICP confirmed", verified: "2026-07-04 ICD-10-CM 2026" },
  "Third Cranial Nerve Palsy":
    { icd10: "H49.00", label: "Third [oculomotor] nerve palsy, unspecified eye", laterality: "unspecified", status: "NEEDS_CLINICAL_REVIEW", verified: "2026-07-04 ICD-10-CM 2026" },
  "Sixth Cranial Nerve Palsy":
    { icd10: "H49.20", label: "Sixth [abducent] nerve palsy, unspecified eye", laterality: "unspecified", status: "NEEDS_CLINICAL_REVIEW", verified: "2026-07-04 ICD-10-CM 2026" },
  "Fourth Cranial Nerve Palsy":
    { icd10: "H49.10", label: "Fourth [trochlear] nerve palsy, unspecified eye", laterality: "unspecified", status: "NEEDS_CLINICAL_REVIEW", verified: "2026-07-04 ICD-10-CM 2026" },
  "Internuclear Ophthalmoplegia (INO)":
    { icd10: "H51.20", label: "Internuclear ophthalmoplegia, unspecified eye", laterality: "unspecified", status: "NEEDS_CLINICAL_REVIEW", verified: "2026-07-04 ICD-10-CM 2026" },
  "Homonymous Hemianopia":
    { icd10: "H53.469", label: "Homonymous bilateral field defects, unspecified side", laterality: "n/a", status: "NEEDS_CLINICAL_REVIEW", verified: "2026-07-04 ICD-10-CM 2026" },
  "Bitemporal Hemianopia":
    { icd10: "H53.47", label: "Heteronymous bilateral field defects", laterality: "n/a", status: "NEEDS_CLINICAL_REVIEW", verified: "2026-07-04 ICD-10-CM 2026" },
  "Quadrantanopia":
    { icd10: "H53.459", label: "Other localized visual field defect, unspecified eye", laterality: "unspecified", status: "NEEDS_CLINICAL_REVIEW", caution: "no dedicated quadrantanopia code; localized-defect bucket inferred", verified: "2026-07-04 ICD-10-CM 2026" },
  "Optic Atrophy":
    { icd10: "H47.20", label: "Unspecified optic atrophy", laterality: "n/a", status: "NEEDS_CLINICAL_REVIEW", verified: "2026-07-04 ICD-10-CM 2026" },
  "Cortical Visual Impairment":
    { icd10: "H47.619", label: "Cortical blindness, unspecified side of brain", laterality: "n/a", status: "NEEDS_CLINICAL_REVIEW", caution: "cortical blindness code used for cortical visual impairment — confirm severity/wording", verified: "2026-07-04 ICD-10-CM 2026" },

  /* ═══ Surface & Lids ═══ */
  "Dry Eye Disease - Evaporative (MGD)":
    { icd10: "H02.889", label: "Meibomian gland dysfunction of unspecified eye, unspecified eyelid", laterality: "unspecified", status: "NEEDS_CLINICAL_REVIEW", caution: "MGD coded; associated dry eye (H16.229) may be coded additionally", verified: "2026-07-04 ICD-10-CM 2026" },
  "Dry Eye Disease - Aqueous Deficient":
    { icd10: "H16.229", label: "Keratoconjunctivitis sicca, not specified as Sjogren's, unspecified eye", laterality: "unspecified", status: "NEEDS_CLINICAL_REVIEW", verified: "2026-07-04 ICD-10-CM 2026" },
  "Allergic Conjunctivitis":
    { icd10: "H10.45", label: "Other chronic allergic conjunctivitis", laterality: "n/a", status: "NEEDS_CLINICAL_REVIEW", caution: "H10.1- for acute atopic; verify acuity", verified: "2026-07-04 ICD-10-CM 2026" },
  "Bacterial Conjunctivitis":
    { icd10: "H10.029", label: "Other mucopurulent conjunctivitis, unspecified eye", laterality: "unspecified", status: "NEEDS_CLINICAL_REVIEW", caution: "mucopurulent conjunctivitis used for bacterial; organism-specific codes exist", verified: "2026-07-04 ICD-10-CM 2026" },
  "Viral Conjunctivitis":
    { icd10: "B30.9", label: "Viral conjunctivitis, unspecified", laterality: "n/a", status: "NEEDS_CLINICAL_REVIEW", verified: "2026-07-04 ICD-10-CM 2026" },
  "Blepharitis - Anterior":
    { icd10: "H01.009", label: "Unspecified blepharitis, unspecified eye, unspecified eyelid", laterality: "unspecified", status: "NEEDS_CLINICAL_REVIEW", verified: "2026-07-04 ICD-10-CM 2026" },
  "Blepharitis - Posterior (MGD)":
    { icd10: "H02.889", label: "Meibomian gland dysfunction of unspecified eye, unspecified eyelid", laterality: "unspecified", status: "NEEDS_CLINICAL_REVIEW", verified: "2026-07-04 ICD-10-CM 2026" },
  "Demodex Blepharitis":
    { icd10: "H01.009", label: "Unspecified blepharitis, unspecified eye, unspecified eyelid", laterality: "unspecified", status: "NEEDS_CLINICAL_REVIEW", caution: "no Demodex-specific code; unspecified blepharitis used (B88.0 infestation may be added)", verified: "2026-07-04 ICD-10-CM 2026" },
  "Vernal Keratoconjunctivitis":
    { icd10: "H10.44", label: "Vernal conjunctivitis", laterality: "n/a", status: "NEEDS_CLINICAL_REVIEW", caution: "H16.26- if limbal/corneal involvement", verified: "2026-07-04 ICD-10-CM 2026" },
  "Atopic Keratoconjunctivitis":
    { icd10: "H10.10", label: "Acute atopic conjunctivitis, unspecified eye", laterality: "unspecified", status: "NEEDS_CLINICAL_REVIEW", verified: "2026-07-04 ICD-10-CM 2026" },
  "Pinguecula":
    { icd10: "H11.159", label: "Pinguecula, unspecified eye", laterality: "unspecified", status: "NEEDS_CLINICAL_REVIEW", verified: "2026-07-04 ICD-10-CM 2026" },
  "Pterygium":
    { icd10: "H11.009", label: "Unspecified pterygium of unspecified eye", laterality: "unspecified", status: "NEEDS_CLINICAL_REVIEW", verified: "2026-07-04 ICD-10-CM 2026" },
  "Subconjunctival Hemorrhage":
    { icd10: "H11.30", label: "Conjunctival hemorrhage, unspecified eye", laterality: "unspecified", status: "NEEDS_CLINICAL_REVIEW", verified: "2026-07-04 ICD-10-CM 2026" },
  "Conjunctival Cyst":
    { icd10: "H11.449", label: "Conjunctival cysts, unspecified eye", laterality: "unspecified", status: "NEEDS_CLINICAL_REVIEW", verified: "2026-07-04 ICD-10-CM 2026" },
  "Contact Lens Intolerance":
    { icd10: "H18.829", label: "Corneal disorder due to contact lens, unspecified eye", laterality: "unspecified", status: "NEEDS_CLINICAL_REVIEW", caution: "corneal-disorder-due-to-CL used; Z46.0 (device fitting) may fit better for pure intolerance", verified: "2026-07-04 ICD-10-CM 2026" },
  "Angular Blepharitis":
    { icd10: "H01.009", label: "Unspecified blepharitis, unspecified eye, unspecified eyelid", laterality: "unspecified", status: "NEEDS_CLINICAL_REVIEW", caution: "no angular-specific code; unspecified blepharitis used", verified: "2026-07-04 ICD-10-CM 2026" },
  "Hordeolum (Stye)":
    { icd10: "H00.019", label: "Hordeolum externum, unspecified eye, unspecified eyelid", laterality: "unspecified", status: "NEEDS_CLINICAL_REVIEW", verified: "2026-07-04 ICD-10-CM 2026" },
  "Chalazion":
    { icd10: "H00.19", label: "Chalazion, unspecified eye, unspecified eyelid", laterality: "unspecified", status: "NEEDS_CLINICAL_REVIEW", verified: "2026-07-04 ICD-10-CM 2026" },
  "Preseptal Cellulitis":
    { icd10: "L03.213", label: "Periorbital cellulitis", laterality: "n/a", status: "NEEDS_CLINICAL_REVIEW", verified: "2026-07-04 ICD-10-CM 2026" },
  "Dacryocystitis":
    { icd10: "H04.309", label: "Unspecified dacryocystitis of unspecified lacrimal passage", laterality: "unspecified", status: "NEEDS_CLINICAL_REVIEW", caution: "H04.30- acute vs H04.41- chronic — confirm acuity", verified: "2026-07-04 ICD-10-CM 2026" },
  "Epiphora (Lacrimal Obstruction)":
    { icd10: "H04.209", label: "Unspecified epiphora, unspecified side", laterality: "unspecified", status: "NEEDS_CLINICAL_REVIEW", verified: "2026-07-04 ICD-10-CM 2026" },
  "Conjunctival Foreign Body":
    { icd10: "T15.10XA", label: "Foreign body in conjunctival sac, unspecified eye, initial encounter", laterality: "unspecified", status: "NEEDS_CLINICAL_REVIEW", caution: "7th char (A/D/S) is encounter type — set per visit", verified: "2026-07-04 ICD-10-CM 2026" },
  "Exposure Keratopathy (Surface Related)":
    { icd10: "H16.219", label: "Exposure keratoconjunctivitis, unspecified eye", laterality: "unspecified", status: "NEEDS_CLINICAL_REVIEW", verified: "2026-07-04 ICD-10-CM 2026" },
  "Lagophthalmos":
    { icd10: "H02.209", label: "Unspecified lagophthalmos, unspecified eye, unspecified eyelid", laterality: "unspecified", status: "NEEDS_CLINICAL_REVIEW", verified: "2026-07-04 ICD-10-CM 2026" },
  "Madarosis":
    { icd10: "H02.729", label: "Madarosis of unspecified eye, unspecified eyelid and periocular area", laterality: "unspecified", status: "NEEDS_CLINICAL_REVIEW", verified: "2026-07-04 ICD-10-CM 2026" },
  "Trichiasis":
    { icd10: "H02.059", label: "Trichiasis without entropion, unspecified eye, unspecified eyelid", laterality: "unspecified", status: "NEEDS_CLINICAL_REVIEW", verified: "2026-07-04 ICD-10-CM 2026" },
  "Entropion":
    { icd10: "H02.009", label: "Unspecified entropion of unspecified eye, unspecified eyelid", laterality: "unspecified", status: "NEEDS_CLINICAL_REVIEW", verified: "2026-07-04 ICD-10-CM 2026" },
  "Ectropion":
    { icd10: "H02.109", label: "Unspecified ectropion of unspecified eye, unspecified eyelid", laterality: "unspecified", status: "NEEDS_CLINICAL_REVIEW", verified: "2026-07-04 ICD-10-CM 2026" },
  "Conjunctival Hyperemia (Non-specific)":
    { icd10: "H11.439", label: "Conjunctival hyperemia, unspecified eye", laterality: "unspecified", status: "NEEDS_CLINICAL_REVIEW", verified: "2026-07-04 ICD-10-CM 2026" },

  /* ═══ Cornea ═══ */
  "Corneal Abrasion":
    { icd10: "S05.00XA", label: "Injury of conjunctiva and corneal abrasion without foreign body, unspecified eye, initial encounter", laterality: "unspecified", status: "NEEDS_CLINICAL_REVIEW", caution: "7th char (A/D/S) is encounter type — set per visit", verified: "2026-07-04 ICD-10-CM 2026" },
  "Microbial Keratitis":
    { icd10: "H16.9", label: "Unspecified keratitis", laterality: "n/a", status: "NEEDS_CLINICAL_REVIEW", caution: "code organism-specific keratitis/ulcer where known", verified: "2026-07-04 ICD-10-CM 2026" },
  "Herpes Simplex Keratitis":
    { icd10: "B00.52", label: "Herpesviral keratitis", laterality: "n/a", status: "NEEDS_CLINICAL_REVIEW", verified: "2026-07-04 ICD-10-CM 2026" },
  "Herpes Zoster Ophthalmicus (Corneal)":
    { icd10: "B02.33", label: "Zoster keratitis", laterality: "n/a", status: "NEEDS_CLINICAL_REVIEW", verified: "2026-07-04 ICD-10-CM 2026" },
  "Corneal Ulcer":
    { icd10: "H16.009", label: "Unspecified corneal ulcer, unspecified eye", laterality: "unspecified", status: "NEEDS_CLINICAL_REVIEW", verified: "2026-07-04 ICD-10-CM 2026" },
  "Corneal Edema":
    { icd10: "H18.20", label: "Unspecified corneal edema", laterality: "n/a", status: "NEEDS_CLINICAL_REVIEW", verified: "2026-07-04 ICD-10-CM 2026" },
  "Recurrent Corneal Erosion":
    { icd10: "H18.839", label: "Recurrent erosion of cornea, unspecified eye", laterality: "unspecified", status: "NEEDS_CLINICAL_REVIEW", verified: "2026-07-04 ICD-10-CM 2026" },
  "Keratoconus":
    { icd10: "H18.609", label: "Keratoconus, unspecified, unspecified eye", laterality: "unspecified", status: "NEEDS_CLINICAL_REVIEW", verified: "2026-07-04 ICD-10-CM 2026" },
  "Fuchs Endothelial Dystrophy":
    { icd10: "H18.519", label: "Endothelial corneal dystrophy, unspecified eye", laterality: "unspecified", status: "NEEDS_CLINICAL_REVIEW", verified: "2026-07-04 ICD-10-CM 2026" },
  "Contact Lens Related Keratitis":
    { icd10: "H16.149", label: "Punctate keratitis, unspecified eye", laterality: "unspecified", status: "NEEDS_CLINICAL_REVIEW", caution: "CL-related keratitis mapped to punctate keratitis; H18.82- (corneal disorder due to CL) may be added", verified: "2026-07-04 ICD-10-CM 2026" },
  "Band Keratopathy":
    { icd10: "H18.429", label: "Band keratopathy, unspecified eye", laterality: "unspecified", status: "NEEDS_CLINICAL_REVIEW", verified: "2026-07-04 ICD-10-CM 2026" },
  "Arcus Senilis":
    { icd10: "H18.419", label: "Arcus senilis, unspecified eye", laterality: "unspecified", status: "NEEDS_CLINICAL_REVIEW", verified: "2026-07-04 ICD-10-CM 2026" },
  "Corneal Scar":
    { icd10: "H17.9", label: "Unspecified corneal scar and opacity", laterality: "n/a", status: "NEEDS_CLINICAL_REVIEW", verified: "2026-07-04 ICD-10-CM 2026" },
  "Marginal Keratitis":
    { icd10: "H16.049", label: "Marginal corneal ulcer, unspecified eye", laterality: "unspecified", status: "NEEDS_CLINICAL_REVIEW", caution: "marginal keratitis mapped to marginal corneal ulcer; confirm", verified: "2026-07-04 ICD-10-CM 2026" },
  "Phlyctenular Keratoconjunctivitis":
    { icd10: "H16.259", label: "Phlyctenular keratoconjunctivitis, unspecified eye", laterality: "unspecified", status: "NEEDS_CLINICAL_REVIEW", verified: "2026-07-04 ICD-10-CM 2026" },
  "Interstitial Keratitis":
    { icd10: "H16.309", label: "Unspecified interstitial keratitis, unspecified eye", laterality: "unspecified", status: "NEEDS_CLINICAL_REVIEW", verified: "2026-07-04 ICD-10-CM 2026" },
  "Neurotrophic Keratitis":
    { icd10: "H16.239", label: "Neurotrophic keratoconjunctivitis, unspecified eye", laterality: "unspecified", status: "NEEDS_CLINICAL_REVIEW", verified: "2026-07-04 ICD-10-CM 2026" },
  "Bullous Keratopathy":
    { icd10: "H18.10", label: "Bullous keratopathy, unspecified eye", laterality: "unspecified", status: "NEEDS_CLINICAL_REVIEW", verified: "2026-07-04 ICD-10-CM 2026" },
  "Corneal Neovascularization":
    { icd10: "H16.409", label: "Unspecified corneal neovascularization, unspecified eye", laterality: "unspecified", status: "NEEDS_CLINICAL_REVIEW", verified: "2026-07-04 ICD-10-CM 2026" },
  "Pellucid Marginal Degeneration":
    { icd10: "H18.719", label: "Corneal ectasia, unspecified eye", laterality: "unspecified", status: "NEEDS_CLINICAL_REVIEW", caution: "corneal-ectasia bucket (shared with keratoglobus)", verified: "2026-07-04 ICD-10-CM 2026" },
  "Keratoglobus":
    { icd10: "H18.719", label: "Corneal ectasia, unspecified eye", laterality: "unspecified", status: "NEEDS_CLINICAL_REVIEW", caution: "corneal-ectasia bucket (shared with pellucid marginal degeneration)", verified: "2026-07-04 ICD-10-CM 2026" },
  "Salzmann Nodular Degeneration":
    { icd10: "H18.459", label: "Nodular corneal degeneration, unspecified eye", laterality: "unspecified", status: "NEEDS_CLINICAL_REVIEW", verified: "2026-07-04 ICD-10-CM 2026" },
  "Thygeson Superficial Punctate Keratitis":
    { icd10: "H16.149", label: "Punctate keratitis, unspecified eye", laterality: "unspecified", status: "NEEDS_CLINICAL_REVIEW", verified: "2026-07-04 ICD-10-CM 2026" },
  "Superficial Punctate Keratitis":
    { icd10: "H16.109", label: "Unspecified superficial keratitis, unspecified eye", laterality: "unspecified", status: "NEEDS_CLINICAL_REVIEW", verified: "2026-07-04 ICD-10-CM 2026" },
  "Exposure Keratitis":
    { icd10: "H16.219", label: "Exposure keratoconjunctivitis, unspecified eye", laterality: "unspecified", status: "NEEDS_CLINICAL_REVIEW", verified: "2026-07-04 ICD-10-CM 2026" },

  /* ═══ Anterior / Uveitis ═══ */
  "Anterior Uveitis (Acute)":
    { icd10: "H20.00", label: "Unspecified acute and subacute iridocyclitis", laterality: "n/a", status: "NEEDS_CLINICAL_REVIEW", verified: "2026-07-04 ICD-10-CM 2026" },
  "Anterior Uveitis (Chronic / Recurrent)":
    { icd10: "H20.10", label: "Chronic iridocyclitis, unspecified eye", laterality: "unspecified", status: "NEEDS_CLINICAL_REVIEW", verified: "2026-07-04 ICD-10-CM 2026" },
  "Intermediate Uveitis":
    { icd10: "H30.20", label: "Posterior cyclitis, unspecified eye", laterality: "unspecified", status: "NEEDS_CLINICAL_REVIEW", caution: "pars planitis/intermediate uveitis mapped to posterior cyclitis — confirm", verified: "2026-07-04 ICD-10-CM 2026" },
  "Posterior Uveitis":
    { icd10: "H30.90", label: "Unspecified chorioretinal inflammation, unspecified eye", laterality: "unspecified", status: "NEEDS_CLINICAL_REVIEW", verified: "2026-07-04 ICD-10-CM 2026" },
  "Panuveitis":
    { icd10: "H44.119", label: "Panuveitis, unspecified eye", laterality: "unspecified", status: "NEEDS_CLINICAL_REVIEW", verified: "2026-07-04 ICD-10-CM 2026" },
  "HLA-B27 Associated Uveitis":
    { icd10: "H20.00", label: "Unspecified acute and subacute iridocyclitis", laterality: "n/a", status: "NEEDS_CLINICAL_REVIEW", caution: "no HLA-B27-specific code; acute iridocyclitis used — underlying systemic association coded separately", verified: "2026-07-04 ICD-10-CM 2026" },
  "Herpetic Anterior Uveitis":
    { icd10: "B00.51", label: "Herpesviral iridocyclitis", laterality: "n/a", status: "NEEDS_CLINICAL_REVIEW", verified: "2026-07-04 ICD-10-CM 2026" },
  "Traumatic Iritis":
    { icd10: "H20.9", label: "Unspecified iridocyclitis", laterality: "n/a", status: "NEEDS_CLINICAL_REVIEW", caution: "no traumatic-iritis-specific code; unspecified iridocyclitis + external-cause code", verified: "2026-07-04 ICD-10-CM 2026" },
  "Lens-induced Uveitis":
    { icd10: "H20.20", label: "Lens-induced iridocyclitis, unspecified eye", laterality: "unspecified", status: "NEEDS_CLINICAL_REVIEW", verified: "2026-07-04 ICD-10-CM 2026" },
  "Hypopyon Uveitis":
    { icd10: "H20.059", label: "Hypopyon, unspecified eye", laterality: "unspecified", status: "NEEDS_CLINICAL_REVIEW", verified: "2026-07-04 ICD-10-CM 2026" },

  /* ═══ Lens ═══ */
  "Nuclear Sclerotic Cataract":
    { icd10: "H25.10", label: "Age-related nuclear cataract, unspecified eye", laterality: "unspecified", status: "NEEDS_CLINICAL_REVIEW", verified: "2026-07-04 ICD-10-CM 2026" },
  "Cortical Cataract":
    { icd10: "H25.019", label: "Cortical age-related cataract, unspecified eye", laterality: "unspecified", status: "NEEDS_CLINICAL_REVIEW", verified: "2026-07-04 ICD-10-CM 2026" },
  "Posterior Subcapsular Cataract (PSC)":
    { icd10: "H25.049", label: "Posterior subcapsular polar age-related cataract, unspecified eye", laterality: "unspecified", status: "NEEDS_CLINICAL_REVIEW", verified: "2026-07-04 ICD-10-CM 2026" },
  "Traumatic Cataract":
    { icd10: "H26.109", label: "Unspecified traumatic cataract, unspecified eye", laterality: "unspecified", status: "NEEDS_CLINICAL_REVIEW", verified: "2026-07-04 ICD-10-CM 2026" },
  "Congenital Cataract":
    { icd10: "Q12.0", label: "Congenital cataract", laterality: "n/a", status: "NEEDS_CLINICAL_REVIEW", verified: "2026-07-04 ICD-10-CM 2026" },
  "Drug-induced Cataract (Steroid)":
    { icd10: "H26.30", label: "Drug-induced cataract, unspecified eye", laterality: "unspecified", status: "NEEDS_CLINICAL_REVIEW", caution: "add the causative-drug (T-code) per coding rules", verified: "2026-07-04 ICD-10-CM 2026" },
  "Posterior Capsular Opacification (PCO)":
    { icd10: "H26.499", label: "Other secondary cataract, unspecified eye", laterality: "unspecified", status: "NEEDS_CLINICAL_REVIEW", caution: "after-cataract / secondary cataract bucket", verified: "2026-07-04 ICD-10-CM 2026" },
  "Lens Subluxation / Dislocation":
    { icd10: "H27.10", label: "Unspecified dislocation of lens", laterality: "n/a", status: "NEEDS_CLINICAL_REVIEW", verified: "2026-07-04 ICD-10-CM 2026" },


  /* ═══════════════════════════════════════════════════════════════ */
  /* EXPANSION CODING 2026-07-17 (founder-requested — fill the 197     */
  /* provisional expansion conditions that shipped without a code).    */
  /* Every icd10 below was validated real + HIPAA-billable against     */
  /* ICD-10-CM 2026 via the ICD-10 tool before entry; defaults use the */
  /* unspecified-eye / unspecified-stage leaf. NEEDS_CLINICAL_REVIEW   */
  /* on all — a valid code is not proof it is the RIGHT code for the   */
  /* entity; the founder confirms the mapping. Done in domain batches. */
  /* ═══════════════════════════════════════════════════════════════ */

  /* ─ Refractive ─ */
  "Anisometropic Refractive Error":
    { icd10: "H52.31", label: "Anisometropia", laterality: "n/a", status: "NEEDS_CLINICAL_REVIEW", verified: "2026-07-17 ICD-10-CM 2026" },
  "Pseudomyopia (Accommodative Spasm)":
    { icd10: "H52.539", label: "Spasm of accommodation, unspecified eye", laterality: "unspecified", status: "NEEDS_CLINICAL_REVIEW", verified: "2026-07-17 ICD-10-CM 2026" },
  "Post-Refractive-Surgery Ectasia":
    { icd10: "H18.719", label: "Corneal ectasia, unspecified eye", laterality: "unspecified", status: "NEEDS_CLINICAL_REVIEW", caution: "post-surgical ectasia coded under corneal ectasia; no procedure-specific code", verified: "2026-07-17 ICD-10-CM 2026" },

  /* ─ Lens ─ */
  "Anterior Polar Cataract":
    { icd10: "Q12.0", label: "Congenital cataract", laterality: "n/a", status: "NEEDS_CLINICAL_REVIEW", caution: "anterior polar is classically congenital; if age-related use H25.03-", verified: "2026-07-17 ICD-10-CM 2026" },
  "Posterior Polar Cataract":
    { icd10: "H26.8", label: "Other specified cataract", laterality: "n/a", status: "NEEDS_CLINICAL_REVIEW", caution: "no distinct posterior-polar code; if congenital use Q12.0", verified: "2026-07-17 ICD-10-CM 2026" },
  "Phacomorphic Angle Closure":
    { icd10: "H40.50X0", label: "Glaucoma secondary to other eye disorders, unspecified eye, stage unspecified", laterality: "unspecified", status: "NEEDS_CLINICAL_REVIEW", caution: "lens-mechanism (intumescent lens); no distinct phacomorphic code", verified: "2026-07-17 ICD-10-CM 2026" },
  "Ectopia Lentis (Marfan)":
    { icd10: "Q12.1", label: "Congenital displaced lens", laterality: "n/a", status: "NEEDS_CLINICAL_REVIEW", caution: "code the Marfan syndrome (Q87.40-) alongside per coding rules", verified: "2026-07-17 ICD-10-CM 2026" },
  "Microspherophakia":
    { icd10: "Q12.8", label: "Other congenital lens malformations", laterality: "n/a", status: "NEEDS_CLINICAL_REVIEW", verified: "2026-07-17 ICD-10-CM 2026" },

  /* ─ Binocular Vision ─ */
  "Basic Exotropia":
    { icd10: "H50.10", label: "Unspecified exotropia", laterality: "n/a", status: "NEEDS_CLINICAL_REVIEW", caution: "unspecified exotropia bucket; intermittent/constant subtypes differ (H50.11-/H50.12-)", verified: "2026-07-17 ICD-10-CM 2026" },
  "Consecutive Exotropia":
    { icd10: "H50.10", label: "Unspecified exotropia", laterality: "n/a", status: "NEEDS_CLINICAL_REVIEW", caution: "no distinct consecutive-XT code; unspecified exotropia bucket", verified: "2026-07-17 ICD-10-CM 2026" },
  "Sensory Strabismus":
    { icd10: "H50.9", label: "Unspecified strabismus", laterality: "n/a", status: "NEEDS_CLINICAL_REVIEW", caution: "sensory strabismus has no distinct code; refine by deviation direction", verified: "2026-07-17 ICD-10-CM 2026" },
  "Decompensated Phoria":
    { icd10: "H50.50", label: "Unspecified heterophoria", laterality: "n/a", status: "NEEDS_CLINICAL_REVIEW", verified: "2026-07-17 ICD-10-CM 2026" },
  "Vertical Heterophoria":
    { icd10: "H50.53", label: "Vertical heterophoria", laterality: "n/a", status: "NEEDS_CLINICAL_REVIEW", verified: "2026-07-17 ICD-10-CM 2026" },
  "Amblyopia (Refractive)":
    { icd10: "H53.029", label: "Refractive amblyopia, unspecified eye", laterality: "unspecified", status: "NEEDS_CLINICAL_REVIEW", verified: "2026-07-17 ICD-10-CM 2026" },
  "Accommodative Esotropia":
    { icd10: "H50.43", label: "Accommodative component in esotropia", laterality: "n/a", status: "NEEDS_CLINICAL_REVIEW", verified: "2026-07-17 ICD-10-CM 2026" },
  "Convergence Paralysis":
    { icd10: "H51.8", label: "Other specified disorders of binocular movement", laterality: "n/a", status: "NEEDS_CLINICAL_REVIEW", caution: "convergence paralysis has no distinct code; convergence insufficiency is H51.11", verified: "2026-07-17 ICD-10-CM 2026" },
  "Duane Retraction Syndrome":
    { icd10: "H50.811", label: "Duane's syndrome, right eye", laterality: "right (default)", status: "NEEDS_CLINICAL_REVIEW", caution: "no unspecified-eye code; set laterality per patient (H50.812 left)", verified: "2026-07-17 ICD-10-CM 2026" },
  "Brown Syndrome":
    { icd10: "H50.611", label: "Brown's sheath syndrome, right eye", laterality: "right (default)", status: "NEEDS_CLINICAL_REVIEW", caution: "no unspecified-eye code; set laterality per patient (H50.612 left)", verified: "2026-07-17 ICD-10-CM 2026" },

  /* ─ Glaucoma (secondary/mechanism codes; ICD-10 lacks distinct codes for
       most named secondary glaucomas → the H40.x0X0 secondary buckets) ─ */
  "Steroid-Induced Glaucoma":
    { icd10: "H40.60X0", label: "Glaucoma secondary to drugs, unspecified eye, stage unspecified", laterality: "unspecified", status: "NEEDS_CLINICAL_REVIEW", caution: "add the causative-drug T-code per coding rules", verified: "2026-07-17 ICD-10-CM 2026" },
  "Angle Recession Glaucoma":
    { icd10: "H40.30X0", label: "Glaucoma secondary to eye trauma, unspecified eye, stage unspecified", laterality: "unspecified", status: "NEEDS_CLINICAL_REVIEW", caution: "add the prior-trauma code per coding rules", verified: "2026-07-17 ICD-10-CM 2026" },
  "Juvenile Open Angle Glaucoma":
    { icd10: "H40.89", label: "Other specified glaucoma", laterality: "n/a", status: "NEEDS_CLINICAL_REVIEW", caution: "no distinct juvenile-OAG code; some code as POAG (H40.11-)", verified: "2026-07-17 ICD-10-CM 2026" },
  "Neovascular Glaucoma (Diabetic)":
    { icd10: "H40.50X0", label: "Glaucoma secondary to other eye disorders, unspecified eye, stage unspecified", laterality: "unspecified", status: "NEEDS_CLINICAL_REVIEW", caution: "code the diabetic retinopathy etiology (E1x.39-) alongside", verified: "2026-07-17 ICD-10-CM 2026" },
  "Aphakic Glaucoma":
    { icd10: "H40.50X0", label: "Glaucoma secondary to other eye disorders, unspecified eye, stage unspecified", laterality: "unspecified", status: "NEEDS_CLINICAL_REVIEW", caution: "aphakia-related secondary glaucoma; code aphakia (H27.0-) alongside", verified: "2026-07-17 ICD-10-CM 2026" },
  "Uveitis-Glaucoma-Hyphema (UGH) Syndrome":
    { icd10: "H40.50X0", label: "Glaucoma secondary to other eye disorders, unspecified eye, stage unspecified", laterality: "unspecified", status: "NEEDS_CLINICAL_REVIEW", caution: "IOL-related; no distinct UGH code", verified: "2026-07-17 ICD-10-CM 2026" },
  "Posner-Schlossman Syndrome (Glaucomatocyclitic Crisis)":
    { icd10: "H40.40X0", label: "Glaucoma secondary to eye inflammation, unspecified eye, stage unspecified", laterality: "unspecified", status: "NEEDS_CLINICAL_REVIEW", caution: "no distinct Posner-Schlossman code; inflammatory secondary glaucoma", verified: "2026-07-17 ICD-10-CM 2026" },
  "Iridocorneal Endothelial (ICE) Syndrome":
    { icd10: "H40.50X0", label: "Glaucoma secondary to other eye disorders, unspecified eye, stage unspecified", laterality: "unspecified", status: "NEEDS_CLINICAL_REVIEW", caution: "ICE spectrum; corneal/iris component coded separately (H18.-/H21.-)", verified: "2026-07-17 ICD-10-CM 2026" },
  "Malignant Glaucoma (Aqueous Misdirection)":
    { icd10: "H40.839", label: "Aqueous misdirection, unspecified eye", laterality: "unspecified", status: "NEEDS_CLINICAL_REVIEW", verified: "2026-07-17 ICD-10-CM 2026" },
  "Phacolytic Glaucoma":
    { icd10: "H40.50X0", label: "Glaucoma secondary to other eye disorders, unspecified eye, stage unspecified", laterality: "unspecified", status: "NEEDS_CLINICAL_REVIEW", caution: "lens-protein mechanism; code the hypermature cataract alongside", verified: "2026-07-17 ICD-10-CM 2026" },
  "Plateau Iris Syndrome":
    { icd10: "H40.89", label: "Other specified glaucoma", laterality: "n/a", status: "NEEDS_CLINICAL_REVIEW", caution: "plateau-iris angle-closure configuration; no distinct code", verified: "2026-07-17 ICD-10-CM 2026" },
  "Primary Congenital Glaucoma":
    { icd10: "Q15.0", label: "Congenital glaucoma", laterality: "n/a", status: "NEEDS_CLINICAL_REVIEW", verified: "2026-07-17 ICD-10-CM 2026" },
  "Ghost Cell Glaucoma":
    { icd10: "H40.50X0", label: "Glaucoma secondary to other eye disorders, unspecified eye, stage unspecified", laterality: "unspecified", status: "NEEDS_CLINICAL_REVIEW", caution: "degenerated-RBC mechanism after vitreous hemorrhage; no distinct code", verified: "2026-07-17 ICD-10-CM 2026" },
  "Schwartz-Matsuo Syndrome":
    { icd10: "H40.50X0", label: "Glaucoma secondary to other eye disorders, unspecified eye, stage unspecified", laterality: "unspecified", status: "NEEDS_CLINICAL_REVIEW", caution: "rhegmatogenous-RD-associated raised IOP; code the detachment alongside", verified: "2026-07-17 ICD-10-CM 2026" },

  /* ─ Anterior / Uveitis ─ */
  "Fuchs Heterochromic Uveitis":
    { icd10: "H20.819", label: "Fuchs' heterochromic cyclitis, unspecified eye", laterality: "unspecified", status: "NEEDS_CLINICAL_REVIEW", verified: "2026-07-17 ICD-10-CM 2026" },
  "Sarcoid Uveitis":
    { icd10: "D86.83", label: "Sarcoid iridocyclitis", laterality: "n/a", status: "NEEDS_CLINICAL_REVIEW", caution: "code the underlying sarcoidosis (D86.-) as principal per coding rules", verified: "2026-07-17 ICD-10-CM 2026" },
  "Toxoplasma Retinochoroiditis":
    { icd10: "B58.01", label: "Toxoplasma chorioretinitis", laterality: "n/a", status: "NEEDS_CLINICAL_REVIEW", verified: "2026-07-17 ICD-10-CM 2026" },
  "Sympathetic Ophthalmia":
    { icd10: "H44.139", label: "Sympathetic uveitis, unspecified eye", laterality: "unspecified", status: "NEEDS_CLINICAL_REVIEW", verified: "2026-07-17 ICD-10-CM 2026" },
  "Pars Planitis":
    { icd10: "H30.899", label: "Other chorioretinal inflammations, unspecified eye", laterality: "unspecified", status: "NEEDS_CLINICAL_REVIEW", caution: "intermediate uveitis / pars planitis; posterior-cyclitis family is H30.2-", verified: "2026-07-17 ICD-10-CM 2026" },
  "Posterior Scleritis":
    { icd10: "H15.039", label: "Posterior scleritis, unspecified eye", laterality: "unspecified", status: "NEEDS_CLINICAL_REVIEW", verified: "2026-07-17 ICD-10-CM 2026" },
  "Traumatic Hyphema":
    { icd10: "H21.00", label: "Hyphema, unspecified eye", laterality: "unspecified", status: "NEEDS_CLINICAL_REVIEW", caution: "code the causative trauma (S05.-) alongside", verified: "2026-07-17 ICD-10-CM 2026" },
  "Toxic Anterior Segment Syndrome":
    { icd10: "H21.89", label: "Other specified disorders of iris and ciliary body", laterality: "n/a", status: "NEEDS_CLINICAL_REVIEW", caution: "TASS has no distinct code; post-procedural sterile inflammation", verified: "2026-07-17 ICD-10-CM 2026" },
  "Vogt-Koyanagi-Harada Disease":
    { icd10: "H30.899", label: "Other chorioretinal inflammations, unspecified eye", laterality: "unspecified", status: "NEEDS_CLINICAL_REVIEW", caution: "VKH has no distinct code; panuveitis with systemic features", verified: "2026-07-17 ICD-10-CM 2026" },
  "Behcet Disease (Ocular)":
    { icd10: "M35.2", label: "Behcet's disease", laterality: "n/a", status: "NEEDS_CLINICAL_REVIEW", caution: "systemic code; add the ocular manifestation (H20.-/H30.-) per coding rules", verified: "2026-07-17 ICD-10-CM 2026" },
  "Ocular Toxocariasis":
    { icd10: "B83.0", label: "Visceral larva migrans", laterality: "n/a", status: "NEEDS_CLINICAL_REVIEW", caution: "ocular larva migrans; add chorioretinitis (H30.-) as needed", verified: "2026-07-17 ICD-10-CM 2026" },
  "Aniridia":
    { icd10: "Q13.1", label: "Absence of iris", laterality: "n/a", status: "NEEDS_CLINICAL_REVIEW", verified: "2026-07-17 ICD-10-CM 2026" },
  "Juvenile Idiopathic Arthritis (JIA) Uveitis":
    { icd10: "H20.9", label: "Unspecified iridocyclitis", laterality: "n/a", status: "NEEDS_CLINICAL_REVIEW", caution: "code the JIA (M08.-) alongside; typically chronic anterior uveitis (H20.1-)", verified: "2026-07-17 ICD-10-CM 2026" },
  "Tubulointerstitial Nephritis & Uveitis (TINU)":
    { icd10: "H20.9", label: "Unspecified iridocyclitis", laterality: "n/a", status: "NEEDS_CLINICAL_REVIEW", caution: "code the tubulointerstitial nephritis (N10-N12) alongside", verified: "2026-07-17 ICD-10-CM 2026" },
  "Syphilitic Uveitis":
    { icd10: "A51.43", label: "Secondary syphilitic oculopathy", laterality: "n/a", status: "NEEDS_CLINICAL_REVIEW", caution: "stage-dependent; late syphilitic oculopathy is A52.71", verified: "2026-07-17 ICD-10-CM 2026" },

  /* ─ Retina (batch A) ─ */
  "Diabetic Macular Edema":
    { icd10: "E11.311", label: "Type 2 diabetes mellitus with unspecified diabetic retinopathy with macular edema", laterality: "n/a", status: "NEEDS_CLINICAL_REVIEW", caution: "assumes type 2; DM1 is E10.311; specify retinopathy severity per patient", verified: "2026-07-17 ICD-10-CM 2026" },
  "Proliferative Diabetic Retinopathy":
    { icd10: "E11.3599", label: "Type 2 diabetes with proliferative diabetic retinopathy without macular edema, unspecified eye", laterality: "unspecified", status: "NEEDS_CLINICAL_REVIEW", caution: "assumes type 2 without ME; with-ME variant is E11.351-; DM1 is E10.35-", verified: "2026-07-17 ICD-10-CM 2026" },
  "Retinal Artery Macroaneurysm":
    { icd10: "H35.09", label: "Other intraretinal microvascular abnormalities", laterality: "n/a", status: "NEEDS_CLINICAL_REVIEW", caution: "no distinct macroaneurysm code; retinal vascular changes bucket", verified: "2026-07-17 ICD-10-CM 2026" },
  "Valsalva Retinopathy":
    { icd10: "H35.60", label: "Retinal hemorrhage, unspecified eye", laterality: "unspecified", status: "NEEDS_CLINICAL_REVIEW", caution: "pre-/sub-hyaloid hemorrhage; retinal hemorrhage bucket", verified: "2026-07-17 ICD-10-CM 2026" },
  "Central Serous Chorioretinopathy (Chronic)":
    { icd10: "H35.719", label: "Central serous chorioretinopathy, unspecified eye", laterality: "unspecified", status: "NEEDS_CLINICAL_REVIEW", verified: "2026-07-17 ICD-10-CM 2026" },
  "Myopic Macular Degeneration":
    { icd10: "H44.2E9", label: "Degenerative myopia with other maculopathy, unspecified eye", laterality: "unspecified", status: "NEEDS_CLINICAL_REVIEW", caution: "non-neovascular myopic maculopathy; with CNV use H44.2A-, macular hole H44.2B-, detachment H44.2C-, foveoschisis H44.2D-. Corrected 2026-12-22 from the CNV code", verified: "2026-12-22 ICD-10-CM 2027" },
  "Stargardt Disease":
    { icd10: "H35.53", label: "Other dystrophies primarily involving the sensory retina", laterality: "n/a", status: "NEEDS_CLINICAL_REVIEW", caution: "hereditary macular dystrophy bucket; no Stargardt-specific code", verified: "2026-07-17 ICD-10-CM 2026" },
  "Best Vitelliform Dystrophy":
    { icd10: "H35.53", label: "Other dystrophies primarily involving the sensory retina", laterality: "n/a", status: "NEEDS_CLINICAL_REVIEW", caution: "hereditary macular dystrophy bucket; no Best-specific code", verified: "2026-07-17 ICD-10-CM 2026" },
  "Cone Dystrophy":
    { icd10: "H35.53", label: "Other dystrophies primarily involving the sensory retina", laterality: "n/a", status: "NEEDS_CLINICAL_REVIEW", caution: "hereditary retinal dystrophy bucket; no cone-dystrophy-specific code", verified: "2026-07-17 ICD-10-CM 2026" },
  "Choroideremia":
    { icd10: "H31.21", label: "Choroideremia", laterality: "n/a", status: "NEEDS_CLINICAL_REVIEW", verified: "2026-07-17 ICD-10-CM 2026" },
  "Degenerative Retinoschisis":
    { icd10: "H33.109", label: "Unspecified retinoschisis, unspecified eye", laterality: "unspecified", status: "NEEDS_CLINICAL_REVIEW", caution: "retinoschisis bucket; senile/degenerative not separately coded", verified: "2026-07-17 ICD-10-CM 2026" },
  "Ocular Ischemic Syndrome":
    { icd10: "H35.82", label: "Retinal ischemia", laterality: "n/a", status: "NEEDS_CLINICAL_REVIEW", caution: "code the carotid occlusive disease (I65.2-) alongside", verified: "2026-07-17 ICD-10-CM 2026" },
  "Commotio Retinae":
    { icd10: "H35.81", label: "Retinal edema", laterality: "n/a", status: "NEEDS_CLINICAL_REVIEW", caution: "traumatic (Berlin) edema; code the ocular trauma (S05.-) alongside", verified: "2026-07-17 ICD-10-CM 2026" },

  /* ─ Retina (batch B) ─ */
  "Vitreomacular Traction":
    { icd10: "H43.89", label: "Other disorders of vitreous body", laterality: "n/a", status: "NEEDS_CLINICAL_REVIEW", caution: "no distinct VMT code; vitreous-disorder bucket", verified: "2026-07-17 ICD-10-CM 2026" },
  "Solar (Photic) Retinopathy":
    { icd10: "H31.029", label: "Solar retinopathy, unspecified eye", laterality: "unspecified", status: "NEEDS_CLINICAL_REVIEW", caution: "ICD-10-CM has a dedicated solar retinopathy code (H31.02-). Corrected 2026-12-22 from H35.89", verified: "2026-12-22 ICD-10-CM 2027" },
  "Hemiretinal Vein Occlusion":
    { icd10: "H34.8390", label: "Tributary (branch) retinal vein occlusion, unspecified eye, with macular edema", laterality: "unspecified", status: "NEEDS_CLINICAL_REVIEW", caution: "hemi-RVO coded under branch RVO; without-macular-edema variant is H34.8391-type", verified: "2026-07-17 ICD-10-CM 2026" },
  "Retinal Vasculitis":
    { icd10: "H35.069", label: "Retinal vasculitis, unspecified eye", laterality: "unspecified", status: "NEEDS_CLINICAL_REVIEW", verified: "2026-07-17 ICD-10-CM 2026" },
  "Retinopathy of Prematurity (Cicatricial)":
    { icd10: "H35.179", label: "Retrolental fibroplasia, unspecified eye", laterality: "unspecified", status: "NEEDS_CLINICAL_REVIEW", caution: "cicatricial ROP (retrolental fibroplasia); active-stage ROP is H35.10-H35.16", verified: "2026-07-17 ICD-10-CM 2026" },
  "Choroidal Hemangioma":
    { icd10: "D31.30", label: "Benign neoplasm of unspecified choroid", laterality: "unspecified", status: "NEEDS_CLINICAL_REVIEW", caution: "circumscribed vs diffuse (Sturge-Weber) not distinguished in code", verified: "2026-07-17 ICD-10-CM 2026" },
  "Gyrate Atrophy":
    { icd10: "H31.23", label: "Gyrate atrophy, choroid", laterality: "n/a", status: "NEEDS_CLINICAL_REVIEW", verified: "2026-07-17 ICD-10-CM 2026" },
  "Birdshot Chorioretinopathy":
    { icd10: "H30.899", label: "Other chorioretinal inflammations, unspecified eye", laterality: "unspecified", status: "NEEDS_CLINICAL_REVIEW", caution: "no birdshot-specific code; posterior chorioretinal inflammation bucket", verified: "2026-07-17 ICD-10-CM 2026" },
  "Choroidal Rupture":
    { icd10: "H31.309", label: "Unspecified choroidal hemorrhage, unspecified eye", laterality: "unspecified", status: "NEEDS_CLINICAL_REVIEW", caution: "traumatic choroidal rupture; code the ocular trauma (S05.-) alongside", verified: "2026-07-17 ICD-10-CM 2026" },
  "Ocular Siderosis (Retained IOFB)":
    { icd10: "H44.329", label: "Siderosis of eye, unspecified eye", laterality: "unspecified", status: "NEEDS_CLINICAL_REVIEW", caution: "iron IOFB; code the retained intraocular foreign body alongside", verified: "2026-07-17 ICD-10-CM 2026" },
  "Malignant Hypertensive Retinopathy":
    { icd10: "H35.039", label: "Hypertensive retinopathy, unspecified eye", laterality: "unspecified", status: "NEEDS_CLINICAL_REVIEW", caution: "code the systemic hypertension (I10-I16) alongside; 'malignant' is a severity descriptor", verified: "2026-07-17 ICD-10-CM 2026" },
  "Purtscher Retinopathy":
    { icd10: "H35.89", label: "Other specified retinal disorders", laterality: "n/a", status: "NEEDS_CLINICAL_REVIEW", caution: "Purtscher/Purtscher-like; no distinct code; code the precipitant (trauma/pancreatitis)", verified: "2026-07-17 ICD-10-CM 2026" },
  "Optic Pit Maculopathy":
    { icd10: "Q14.2", label: "Congenital malformation of optic disc", laterality: "n/a", status: "NEEDS_CLINICAL_REVIEW", caution: "the pit is congenital (Q14.2); the serous maculopathy component is coded separately (H35.-)", verified: "2026-07-17 ICD-10-CM 2026" },

  /* ─ Retina (batch C) ─ */
  "Coats Disease":
    { icd10: "H35.029", label: "Exudative retinopathy, unspecified eye", laterality: "unspecified", status: "NEEDS_CLINICAL_REVIEW", caution: "Coats' telangiectatic exudative retinopathy; no eponymous code", verified: "2026-07-17 ICD-10-CM 2026" },
  "Sickle Cell Retinopathy":
    { icd10: "H35.89", label: "Other specified retinal disorders", laterality: "n/a", status: "NEEDS_CLINICAL_REVIEW", caution: "code the sickle-cell disease (D57.-) alongside; no distinct sickle-retinopathy code", verified: "2026-07-17 ICD-10-CM 2026" },
  "Angioid Streaks":
    { icd10: "H35.33", label: "Angioid streaks of macula", laterality: "n/a", status: "NEEDS_CLINICAL_REVIEW", caution: "consider systemic association (pseudoxanthoma elasticum, Paget, sickle) and code it", verified: "2026-07-17 ICD-10-CM 2026" },
  "Ocular Histoplasmosis Syndrome (POHS)":
    { icd10: "H30.899", label: "Other chorioretinal inflammations, unspecified eye", laterality: "unspecified", status: "NEEDS_CLINICAL_REVIEW", caution: "presumed ocular histoplasmosis; no distinct code; CNV component coded separately", verified: "2026-07-17 ICD-10-CM 2026" },
  "Multiple Evanescent White Dot Syndrome (MEWDS)":
    { icd10: "H30.899", label: "Other chorioretinal inflammations, unspecified eye", laterality: "unspecified", status: "NEEDS_CLINICAL_REVIEW", caution: "white-dot syndrome; no distinct MEWDS code", verified: "2026-07-17 ICD-10-CM 2026" },
  "APMPPE (Acute Posterior Multifocal Placoid Pigment Epitheliopathy)":
    { icd10: "H30.149", label: "Acute posterior multifocal placoid pigment epitheliopathy, unspecified eye", laterality: "unspecified", status: "NEEDS_CLINICAL_REVIEW", verified: "2026-07-17 ICD-10-CM 2026" },
  "Punctate Inner Choroidopathy (PIC)":
    { icd10: "H30.899", label: "Other chorioretinal inflammations, unspecified eye", laterality: "unspecified", status: "NEEDS_CLINICAL_REVIEW", caution: "white-dot/inner-choroidopathy syndrome; no distinct PIC code", verified: "2026-07-17 ICD-10-CM 2026" },
  "Asteroid Hyalosis":
    { icd10: "H43.819", label: "Vitreous degeneration, unspecified eye", laterality: "unspecified", status: "NEEDS_CLINICAL_REVIEW", caution: "asteroid hyalosis sits in the vitreous-degeneration bucket", verified: "2026-07-17 ICD-10-CM 2026" },
  "Vitreous Amyloidosis":
    { icd10: "H43.89", label: "Other disorders of vitreous body", laterality: "n/a", status: "NEEDS_CLINICAL_REVIEW", caution: "code the underlying amyloidosis (E85.-) alongside", verified: "2026-07-17 ICD-10-CM 2026" },
  "Familial Exudative Vitreoretinopathy (FEVR)":
    { icd10: "H35.029", label: "Exudative retinopathy, unspecified eye", laterality: "unspecified", status: "NEEDS_CLINICAL_REVIEW", caution: "familial exudative vitreoretinopathy; exudative-retinopathy bucket", verified: "2026-07-17 ICD-10-CM 2026" },
  "Retinoblastoma":
    { icd10: "C69.20", label: "Malignant neoplasm of unspecified retina", laterality: "unspecified", status: "NEEDS_CLINICAL_REVIEW", caution: "sight/life-threatening malignancy; set laterality (C69.21 R / C69.22 L); bilateral in hereditary form", verified: "2026-07-17 ICD-10-CM 2026" },
  "Acute Retinal Necrosis (ARN)":
    { icd10: "H30.899", label: "Other chorioretinal inflammations, unspecified eye", laterality: "unspecified", status: "NEEDS_CLINICAL_REVIEW", caution: "usually herpetic (VZV/HSV) necrotizing retinitis; code the viral cause (B00.-/B02.-)", verified: "2026-07-17 ICD-10-CM 2026" },
  "Cytomegalovirus (CMV) Retinitis":
    { icd10: "B25.9", label: "Cytomegaloviral disease, unspecified", laterality: "n/a", status: "NEEDS_CLINICAL_REVIEW", caution: "CMV retinitis; typically in immunocompromise; code the immune status alongside", verified: "2026-07-17 ICD-10-CM 2026" },

  /* ─ Retina (batch D — completes the domain) ─ */
  "Chorioretinal Coloboma":
    { icd10: "Q14.3", label: "Congenital malformation of choroid", laterality: "n/a", status: "NEEDS_CLINICAL_REVIEW", caution: "chorioretinal coloboma; iris/lens/disc colobomas coded separately (Q13.0/Q12.2/Q14.2)", verified: "2026-07-17 ICD-10-CM 2026" },
  "Ocular Albinism":
    { icd10: "E70.319", label: "Ocular albinism, unspecified", laterality: "n/a", status: "NEEDS_CLINICAL_REVIEW", caution: "X-linked (Nettleship-Falls) is E70.310; distinguish oculocutaneous forms (E70.3-)", verified: "2026-07-17 ICD-10-CM 2026" },
  "Achromatopsia":
    { icd10: "H53.51", label: "Achromatopsia", laterality: "n/a", status: "NEEDS_CLINICAL_REVIEW", verified: "2026-07-17 ICD-10-CM 2026" },
  "Terson Syndrome":
    { icd10: "H43.10", label: "Vitreous hemorrhage, unspecified eye", laterality: "unspecified", status: "NEEDS_CLINICAL_REVIEW", caution: "vitreous/intraretinal hemorrhage with intracranial hemorrhage — code the CNS bleed (I60.-) alongside", verified: "2026-07-17 ICD-10-CM 2026" },
  "Serpiginous Choroiditis":
    { icd10: "H30.899", label: "Other chorioretinal inflammations, unspecified eye", laterality: "unspecified", status: "NEEDS_CLINICAL_REVIEW", caution: "serpiginous (geographic) choroiditis; no distinct code", verified: "2026-07-17 ICD-10-CM 2026" },
  "Leber Congenital Amaurosis":
    { icd10: "H35.50", label: "Unspecified hereditary retinal dystrophy", laterality: "n/a", status: "NEEDS_CLINICAL_REVIEW", caution: "severe infantile hereditary retinal dystrophy; no LCA-specific code", verified: "2026-07-17 ICD-10-CM 2026" },
  "Uveal Effusion Syndrome":
    { icd10: "H31.409", label: "Unspecified choroidal detachment, unspecified eye", laterality: "unspecified", status: "NEEDS_CLINICAL_REVIEW", caution: "idiopathic uveal effusion; serous choroidal/ciliary detachment", verified: "2026-07-17 ICD-10-CM 2026" },
  "Choroidal Effusion (Post-operative)":
    { icd10: "H31.409", label: "Unspecified choroidal detachment, unspecified eye", laterality: "unspecified", status: "NEEDS_CLINICAL_REVIEW", caution: "post-operative serous choroidal effusion; serous variant is H31.41-, hemorrhagic H31.42-", verified: "2026-07-17 ICD-10-CM 2026" },
  "Multifocal Choroiditis & Panuveitis":
    { icd10: "H30.899", label: "Other chorioretinal inflammations, unspecified eye", laterality: "unspecified", status: "NEEDS_CLINICAL_REVIEW", caution: "multifocal choroiditis with panuveitis; no distinct code", verified: "2026-07-17 ICD-10-CM 2026" },
  "Acute Zonal Occult Outer Retinopathy (AZOOR)":
    { icd10: "H35.89", label: "Other specified retinal disorders", laterality: "n/a", status: "NEEDS_CLINICAL_REVIEW", caution: "AZOOR outer-retinopathy spectrum; no distinct code", verified: "2026-07-17 ICD-10-CM 2026" },
  "Cancer-Associated Retinopathy (CAR)":
    { icd10: "H35.89", label: "Other specified retinal disorders", laterality: "n/a", status: "NEEDS_CLINICAL_REVIEW", caution: "paraneoplastic retinopathy; code the underlying malignancy alongside", verified: "2026-07-17 ICD-10-CM 2026" },
  "Eales Disease":
    { icd10: "H35.069", label: "Retinal vasculitis, unspecified eye", laterality: "unspecified", status: "NEEDS_CLINICAL_REVIEW", caution: "Eales' idiopathic peripheral periphlebitis; retinal-vasculitis bucket", verified: "2026-07-17 ICD-10-CM 2026" },
  "Hypotony Maculopathy":
    { icd10: "H44.40", label: "Unspecified hypotony of eye", laterality: "n/a", status: "NEEDS_CLINICAL_REVIEW", caution: "maculopathy secondary to ocular hypotony; code the cause (over-filtration, leak, cyclitis)", verified: "2026-07-17 ICD-10-CM 2026" },

  /* ─ Cornea (batch A) ─ */
  "Acanthamoeba Keratitis":
    { icd10: "B60.13", label: "Keratoconjunctivitis due to Acanthamoeba", laterality: "n/a", status: "NEEDS_CLINICAL_REVIEW", caution: "sight-threatening; strongly linked to contact-lens wear/water exposure", verified: "2026-07-17 ICD-10-CM 2026" },
  "Fungal Keratitis":
    { icd10: "H16.8", label: "Other keratitis", laterality: "n/a", status: "NEEDS_CLINICAL_REVIEW", caution: "no fungal-specific keratitis code; code the organism (B35-B49) alongside", verified: "2026-07-17 ICD-10-CM 2026" },
  "Filamentary Keratitis":
    { icd10: "H16.129", label: "Filamentary keratitis, unspecified eye", laterality: "unspecified", status: "NEEDS_CLINICAL_REVIEW", verified: "2026-07-17 ICD-10-CM 2026" },
  "Map-Dot-Fingerprint Dystrophy":
    { icd10: "H18.599", label: "Other hereditary corneal dystrophies, unspecified eye", laterality: "unspecified", status: "NEEDS_CLINICAL_REVIEW", caution: "epithelial basement membrane dystrophy; hereditary-dystrophy bucket", verified: "2026-07-17 ICD-10-CM 2026" },
  "Lattice Corneal Dystrophy":
    { icd10: "H18.549", label: "Lattice corneal dystrophy, unspecified eye", laterality: "unspecified", status: "NEEDS_CLINICAL_REVIEW", verified: "2026-07-17 ICD-10-CM 2026" },
  "Granular Corneal Dystrophy":
    { icd10: "H18.539", label: "Granular corneal dystrophy, unspecified eye", laterality: "unspecified", status: "NEEDS_CLINICAL_REVIEW", verified: "2026-07-17 ICD-10-CM 2026" },
  "Terrien Marginal Degeneration":
    { icd10: "H18.49", label: "Other corneal degeneration", laterality: "n/a", status: "NEEDS_CLINICAL_REVIEW", caution: "Terrien marginal degeneration; other-corneal-degeneration bucket", verified: "2026-07-17 ICD-10-CM 2026" },
  "Superior Limbic Keratoconjunctivitis":
    { icd10: "H16.299", label: "Other keratoconjunctivitis, unspecified eye", laterality: "unspecified", status: "NEEDS_CLINICAL_REVIEW", caution: "SLK; no distinct code; consider thyroid association", verified: "2026-07-17 ICD-10-CM 2026" },
  "Contact Lens Corneal Warpage":
    { icd10: "H18.899", label: "Other specified disorders of cornea, unspecified eye", laterality: "unspecified", status: "NEEDS_CLINICAL_REVIEW", caution: "contact-lens-induced warpage; no distinct code", verified: "2026-07-17 ICD-10-CM 2026" },
  "Corneal Foreign Body (Metallic)":
    { icd10: "T15.00XA", label: "Foreign body in cornea, unspecified eye, initial encounter", laterality: "unspecified", status: "NEEDS_CLINICAL_REVIEW", caution: "7th char A = initial encounter; set laterality (T15.01/02) and encounter type per visit", verified: "2026-07-17 ICD-10-CM 2026" },
  "Vortex Keratopathy (Drug-Induced)":
    { icd10: "H18.899", label: "Other specified disorders of cornea, unspecified eye", laterality: "unspecified", status: "NEEDS_CLINICAL_REVIEW", caution: "cornea verticillata; code the causative drug (T-code) alongside", verified: "2026-07-17 ICD-10-CM 2026" },
  "Iron Line (Corneal)":
    { icd10: "H18.069", label: "Stromal corneal pigmentations, unspecified eye", laterality: "unspecified", status: "NEEDS_CLINICAL_REVIEW", caution: "corneal iron line (Hudson-Stahli/Fleischer); pigmentation/deposit family, layer not captured in code", verified: "2026-07-17 ICD-10-CM 2026" },
  "Limbal Stem Cell Deficiency":
    { icd10: "H18.899", label: "Other specified disorders of cornea, unspecified eye", laterality: "unspecified", status: "NEEDS_CLINICAL_REVIEW", caution: "LSCD; no distinct code; code the cause (chemical burn, aniridia, CL) alongside", verified: "2026-07-17 ICD-10-CM 2026" },

  /* ─ Cornea (batch B) ─ */
  "Chemical Eye Burn":
    { icd10: "T26.60XA", label: "Corrosion of cornea and conjunctival sac, unspecified eye, initial encounter", laterality: "unspecified", status: "NEEDS_CLINICAL_REVIEW", caution: "emergency; 7th char A = initial; alkali vs acid and severity/agent (X-code) coded separately; burn (thermal) is T26.1-", verified: "2026-07-17 ICD-10-CM 2026" },
  "Open Globe Injury":
    { icd10: "S05.60XA", label: "Penetrating wound without foreign body of unspecified eyeball, initial encounter", laterality: "unspecified", status: "NEEDS_CLINICAL_REVIEW", caution: "surgical emergency; 7th char A = initial; set laterality; with-foreign-body is S05.5-", verified: "2026-07-17 ICD-10-CM 2026" },
  "Intraocular Foreign Body":
    { icd10: "S05.50XA", label: "Penetrating wound with foreign body of unspecified eyeball, initial encounter", laterality: "unspecified", status: "NEEDS_CLINICAL_REVIEW", caution: "surgical emergency; 7th char A = initial; also code the retained-foreign-body (Z18.-) at follow-up", verified: "2026-07-17 ICD-10-CM 2026" },
  "Corneal Laceration":
    { icd10: "S05.30XA", label: "Ocular laceration without prolapse or loss of intraocular tissue, unspecified eye, initial encounter", laterality: "unspecified", status: "NEEDS_CLINICAL_REVIEW", caution: "7th char A = initial; with-prolapse is S05.2-; a full-thickness laceration is an open globe", verified: "2026-07-17 ICD-10-CM 2026" },
  "Mooren Ulcer":
    { icd10: "H16.059", label: "Mooren's corneal ulcer, unspecified eye", laterality: "unspecified", status: "NEEDS_CLINICAL_REVIEW", caution: "painful idiopathic peripheral ulcerative keratitis; sight-threatening", verified: "2026-07-17 ICD-10-CM 2026" },
  "Peripheral Ulcerative Keratitis":
    { icd10: "H16.049", label: "Marginal corneal ulcer, unspecified eye", laterality: "unspecified", status: "NEEDS_CLINICAL_REVIEW", caution: "PUK; code the systemic association (RA, GPA, etc.) alongside; can perforate", verified: "2026-07-17 ICD-10-CM 2026" },
  "Vernal Shield Ulcer":
    { icd10: "H16.8", label: "Other keratitis", laterality: "n/a", status: "NEEDS_CLINICAL_REVIEW", caution: "sterile shield ulcer complicating vernal keratoconjunctivitis (H10.44)", verified: "2026-07-17 ICD-10-CM 2026" },
  "Contact Lens Acute Red Eye (CLARE)":
    { icd10: "H16.8", label: "Other keratitis", laterality: "n/a", status: "NEEDS_CLINICAL_REVIEW", caution: "contact-lens acute red eye — sterile inflammatory reaction; exclude microbial keratitis first", verified: "2026-07-17 ICD-10-CM 2026" },
  "Corneal Graft Rejection":
    { icd10: "T86.8409", label: "Corneal transplant rejection, unspecified eye", laterality: "unspecified", status: "NEEDS_CLINICAL_REVIEW", caution: "graft emergency; set laterality; transplant FAILURE is T86.841-", verified: "2026-07-17 ICD-10-CM 2026" },
  "Corneal Dermoid":
    { icd10: "Q13.4", label: "Other congenital corneal malformations", laterality: "n/a", status: "NEEDS_CLINICAL_REVIEW", caution: "limbal dermoid (choristoma); may be part of Goldenhar spectrum", verified: "2026-07-17 ICD-10-CM 2026" },
  "Descemetocele":
    { icd10: "H18.739", label: "Descemetocele, unspecified eye", laterality: "unspecified", status: "NEEDS_CLINICAL_REVIEW", caution: "impending perforation — emergency", verified: "2026-07-17 ICD-10-CM 2026" },
  "Peters Anomaly":
    { icd10: "Q13.4", label: "Other congenital corneal malformations", laterality: "n/a", status: "NEEDS_CLINICAL_REVIEW", caution: "Peters anomaly; congenital anterior-segment dysgenesis with central corneal opacity", verified: "2026-07-17 ICD-10-CM 2026" },
  "Corneal Hydrops (Acute)":
    { icd10: "H18.629", label: "Keratoconus, unstable, unspecified eye", laterality: "unspecified", status: "NEEDS_CLINICAL_REVIEW", caution: "acute hydrops usually complicates keratoconus/ectasia (Descemet break with stromal oedema)", verified: "2026-07-17 ICD-10-CM 2026" },

  /* ─ Cornea (batch C — completes the domain) ─ */
  "Posterior Polymorphous Corneal Dystrophy":
    { icd10: "H18.519", label: "Endothelial corneal dystrophy, unspecified eye", laterality: "unspecified", status: "NEEDS_CLINICAL_REVIEW", caution: "PPMD (endothelial dystrophy family); shares the code with Fuchs", verified: "2026-07-17 ICD-10-CM 2026" },
  "Schnyder Corneal Dystrophy":
    { icd10: "H18.599", label: "Other hereditary corneal dystrophies, unspecified eye", laterality: "unspecified", status: "NEEDS_CLINICAL_REVIEW", caution: "Schnyder crystalline dystrophy; check lipid profile", verified: "2026-07-17 ICD-10-CM 2026" },
  "Meesmann Corneal Dystrophy":
    { icd10: "H18.529", label: "Epithelial (juvenile) corneal dystrophy, unspecified eye", laterality: "unspecified", status: "NEEDS_CLINICAL_REVIEW", verified: "2026-07-17 ICD-10-CM 2026" },
  "Macular Corneal Dystrophy":
    { icd10: "H18.559", label: "Macular corneal dystrophy, unspecified eye", laterality: "unspecified", status: "NEEDS_CLINICAL_REVIEW", verified: "2026-07-17 ICD-10-CM 2026" },
  "Congenital Hereditary Endothelial Dystrophy (CHED)":
    { icd10: "H18.519", label: "Endothelial corneal dystrophy, unspecified eye", laterality: "unspecified", status: "NEEDS_CLINICAL_REVIEW", caution: "CHED (congenital endothelial dystrophy); endothelial-dystrophy family", verified: "2026-07-17 ICD-10-CM 2026" },
  "Corneal Dellen":
    { icd10: "H18.49", label: "Other corneal degeneration", laterality: "n/a", status: "NEEDS_CLINICAL_REVIEW", caution: "focal thinning from adjacent surface elevation/drying; degeneration bucket", verified: "2026-07-17 ICD-10-CM 2026" },
  "Gelatinous Drop-like Corneal Dystrophy":
    { icd10: "H18.599", label: "Other hereditary corneal dystrophies, unspecified eye", laterality: "unspecified", status: "NEEDS_CLINICAL_REVIEW", caution: "amyloid subepithelial deposits; hereditary-dystrophy bucket", verified: "2026-07-17 ICD-10-CM 2026" },
  "Spheroidal Degeneration (Climatic Droplet Keratopathy)":
    { icd10: "H18.49", label: "Other corneal degeneration", laterality: "n/a", status: "NEEDS_CLINICAL_REVIEW", caution: "climatic droplet/Labrador keratopathy; other-corneal-degeneration bucket", verified: "2026-07-17 ICD-10-CM 2026" },

  /* ─ Neuro-Ophthalmic (batch A) ─ */
  "Giant Cell Arteritis (Arteritic AION)":
    { icd10: "M31.6", label: "Other giant cell arteritis", laterality: "n/a", status: "NEEDS_CLINICAL_REVIEW", caution: "sight/life-threatening; code the arteritic ischemic optic neuropathy (H47.01-) alongside; start steroids before biopsy", verified: "2026-07-17 ICD-10-CM 2026" },
  "Idiopathic Intracranial Hypertension":
    { icd10: "G93.2", label: "Benign intracranial hypertension", laterality: "n/a", status: "NEEDS_CLINICAL_REVIEW", caution: "papilloedema threatens vision; code the papilloedema (H47.1-) if documented", verified: "2026-07-17 ICD-10-CM 2026" },
  "Pituitary Adenoma (Chiasmal Compression)":
    { icd10: "D35.2", label: "Benign neoplasm of pituitary gland", laterality: "n/a", status: "NEEDS_CLINICAL_REVIEW", caution: "code the chiasmal field defect (H47.-) / bitemporal hemianopia as documented", verified: "2026-07-17 ICD-10-CM 2026" },
  "Ocular Myasthenia Gravis":
    { icd10: "G70.00", label: "Myasthenia gravis without (acute) exacerbation", laterality: "n/a", status: "NEEDS_CLINICAL_REVIEW", caution: "ocular MG (ptosis/diplopia); with-exacerbation is G70.01", verified: "2026-07-17 ICD-10-CM 2026" },
  "Nutritional / Toxic Optic Neuropathy":
    { icd10: "H47.099", label: "Other disorders of optic nerve, not elsewhere classified, unspecified eye", laterality: "unspecified", status: "NEEDS_CLINICAL_REVIEW", caution: "identify and code the toxin/nutritional deficiency (e.g. B12, alcohol/tobacco, drugs)", verified: "2026-07-17 ICD-10-CM 2026" },
  "Leber Hereditary Optic Neuropathy":
    { icd10: "H47.22", label: "Hereditary optic atrophy", laterality: "n/a", status: "NEEDS_CLINICAL_REVIEW", caution: "LHON; mitochondrial inheritance — relevant for family counselling", verified: "2026-07-17 ICD-10-CM 2026" },
  "Idiopathic Orbital Inflammation (Pseudotumor)":
    { icd10: "H05.119", label: "Granuloma of unspecified orbit", laterality: "unspecified", status: "NEEDS_CLINICAL_REVIEW", caution: "orbital pseudotumor / idiopathic orbital inflammation; exclude specific causes", verified: "2026-07-17 ICD-10-CM 2026" },
  "Adie Tonic Pupil":
    { icd10: "H57.059", label: "Tonic pupil, unspecified eye", laterality: "unspecified", status: "NEEDS_CLINICAL_REVIEW", verified: "2026-07-17 ICD-10-CM 2026" },
  "Downbeat Nystagmus":
    { icd10: "H55.09", label: "Other forms of nystagmus", laterality: "n/a", status: "NEEDS_CLINICAL_REVIEW", caution: "downbeat nystagmus; suggests cranio-cervical junction pathology — image accordingly", verified: "2026-07-17 ICD-10-CM 2026" },
  "Skew Deviation":
    { icd10: "H51.8", label: "Other specified disorders of binocular movement", laterality: "n/a", status: "NEEDS_CLINICAL_REVIEW", caution: "vertical misalignment localising to brainstem/cerebellum; part of the ocular tilt reaction", verified: "2026-07-17 ICD-10-CM 2026" },
  "Chronic Progressive External Ophthalmoplegia":
    { icd10: "H49.40", label: "Progressive external ophthalmoplegia, unspecified eye", laterality: "unspecified", status: "NEEDS_CLINICAL_REVIEW", caution: "CPEO; mitochondrial — consider Kearns-Sayre (retinopathy, cardiac block)", verified: "2026-07-17 ICD-10-CM 2026" },
  "Convergence-Retraction Nystagmus (Dorsal Midbrain)":
    { icd10: "H55.09", label: "Other forms of nystagmus", laterality: "n/a", status: "NEEDS_CLINICAL_REVIEW", caution: "dorsal midbrain (Parinaud) syndrome; image the midbrain/pineal region", verified: "2026-07-17 ICD-10-CM 2026" },
  "Hemianopic Field Loss (Occipital Stroke)":
    { icd10: "H53.469", label: "Homonymous bilateral field defects, unspecified side", laterality: "n/a", status: "NEEDS_CLINICAL_REVIEW", caution: "code the underlying occipital stroke (I63.-) as principal", verified: "2026-07-17 ICD-10-CM 2026" },

  /* ─ Neuro-Ophthalmic (batch B) ─ */
  "Orbital Blowout Fracture":
    { icd10: "S02.30XA", label: "Fracture of orbital floor, unspecified side, initial encounter", laterality: "unspecified", status: "NEEDS_CLINICAL_REVIEW", caution: "7th char A = initial; set laterality; assess for muscle entrapment / diplopia / enophthalmos", verified: "2026-07-17 ICD-10-CM 2026" },
  "Traumatic Optic Neuropathy":
    { icd10: "S04.019A", label: "Injury of optic nerve, unspecified eye, initial encounter", laterality: "unspecified", status: "NEEDS_CLINICAL_REVIEW", caution: "7th char A = initial; set laterality; an RAPD after head/orbital trauma is the key sign", verified: "2026-07-17 ICD-10-CM 2026" },
  "Traumatic Mydriasis":
    { icd10: "H57.04", label: "Mydriasis", laterality: "n/a", status: "NEEDS_CLINICAL_REVIEW", caution: "traumatic iris sphincter tear; also code the ocular injury (S05.-)", verified: "2026-07-17 ICD-10-CM 2026" },
  "Giant Cell Arteritis (Occult / Systemic)":
    { icd10: "M31.6", label: "Other giant cell arteritis", laterality: "n/a", status: "NEEDS_CLINICAL_REVIEW", caution: "occult/systemic GCA (may threaten the eye without prior visual symptoms); PMR variant is M31.5", verified: "2026-07-17 ICD-10-CM 2026" },
  "Acquired Pendular Nystagmus":
    { icd10: "H55.09", label: "Other forms of nystagmus", laterality: "n/a", status: "NEEDS_CLINICAL_REVIEW", caution: "acquired pendular nystagmus; often demyelinating/brainstem — image and look for oscillopsia", verified: "2026-07-17 ICD-10-CM 2026" },
  "Spasmus Nutans":
    { icd10: "H55.09", label: "Other forms of nystagmus", laterality: "n/a", status: "NEEDS_CLINICAL_REVIEW", caution: "spasmus nutans triad (nystagmus, head nodding, torticollis); exclude chiasmal/optic glioma with imaging", verified: "2026-07-17 ICD-10-CM 2026" },
  "Superior Oblique Myokymia":
    { icd10: "H55.89", label: "Other irregular eye movements", laterality: "n/a", status: "NEEDS_CLINICAL_REVIEW", caution: "superior oblique myokymia; monocular torsional oscillopsia", verified: "2026-07-17 ICD-10-CM 2026" },
  "Carotid-Cavernous Fistula":
    { icd10: "I77.0", label: "Arteriovenous fistula, acquired", laterality: "n/a", status: "NEEDS_CLINICAL_REVIEW", caution: "CCF; code the ocular manifestations (raised IOP, dilated episcleral veins, proptosis); direct vs dural", verified: "2026-07-17 ICD-10-CM 2026" },
  "Neuroretinitis":
    { icd10: "H46.9", label: "Unspecified optic neuritis", laterality: "n/a", status: "NEEDS_CLINICAL_REVIEW", caution: "neuroretinitis (disc swelling + macular star); often infectious (e.g. Bartonella cat-scratch)", verified: "2026-07-17 ICD-10-CM 2026" },
  "Papillophlebitis":
    { icd10: "H47.099", label: "Other disorders of optic nerve, not elsewhere classified, unspecified eye", laterality: "unspecified", status: "NEEDS_CLINICAL_REVIEW", caution: "papillophlebitis / optic-disc vasculitis in the young (incipient non-ischaemic CRVO variant)", verified: "2026-07-17 ICD-10-CM 2026" },
  "Tolosa-Hunt Syndrome":
    { icd10: "H05.119", label: "Granuloma of unspecified orbit", laterality: "unspecified", status: "NEEDS_CLINICAL_REVIEW", caution: "Tolosa-Hunt: granulomatous cavernous-sinus / superior-orbital-fissure inflammation; no distinct code", verified: "2026-07-17 ICD-10-CM 2026" },
  "Cavernous Sinus Thrombosis":
    { icd10: "G08", label: "Intracranial and intraspinal phlebitis and thrombophlebitis", laterality: "n/a", status: "NEEDS_CLINICAL_REVIEW", caution: "life-threatening; septic (often sinus/facial infection) vs aseptic — code the source", verified: "2026-07-17 ICD-10-CM 2026" },
  "Infantile (Congenital) Nystagmus":
    { icd10: "H55.01", label: "Congenital nystagmus", laterality: "n/a", status: "NEEDS_CLINICAL_REVIEW", verified: "2026-07-17 ICD-10-CM 2026" },

  /* ─ Neuro-Ophthalmic (batch C — completes the domain) ─ */
  "Optic Nerve Hypoplasia":
    { icd10: "H47.039", label: "Optic nerve hypoplasia, unspecified eye", laterality: "unspecified", status: "NEEDS_CLINICAL_REVIEW", caution: "consider septo-optic dysplasia / midline CNS and endocrine associations", verified: "2026-07-17 ICD-10-CM 2026" },
  "Diabetic Papillopathy":
    { icd10: "H47.099", label: "Other disorders of optic nerve, not elsewhere classified, unspecified eye", laterality: "unspecified", status: "NEEDS_CLINICAL_REVIEW", caution: "diabetic papillopathy; code the diabetes (E1x.39-) alongside; a diagnosis of exclusion vs AION", verified: "2026-07-17 ICD-10-CM 2026" },
  "Foster Kennedy Syndrome":
    { icd10: "H47.099", label: "Other disorders of optic nerve, not elsewhere classified, unspecified eye", laterality: "unspecified", status: "NEEDS_CLINICAL_REVIEW", caution: "optic atrophy one eye + papilloedema fellow eye from a frontal mass — code the causative tumour", verified: "2026-07-17 ICD-10-CM 2026" },
  "Tilted Disc Syndrome":
    { icd10: "Q14.2", label: "Congenital malformation of optic disc", laterality: "n/a", status: "NEEDS_CLINICAL_REVIEW", caution: "tilted-disc congenital anomaly; can cause a non-neurological field defect", verified: "2026-07-17 ICD-10-CM 2026" },
  "Susac Syndrome":
    { icd10: "H35.069", label: "Retinal vasculitis, unspecified eye", laterality: "unspecified", status: "NEEDS_CLINICAL_REVIEW", caution: "Susac triad (branch retinal artery occlusions + sensorineural hearing loss + encephalopathy); no distinct code", verified: "2026-07-17 ICD-10-CM 2026" },
  "Orbital Rhabdomyosarcoma":
    { icd10: "C69.60", label: "Malignant neoplasm of unspecified orbit", laterality: "unspecified", status: "NEEDS_CLINICAL_REVIEW", caution: "commonest primary orbital malignancy of childhood; life-threatening — urgent; set laterality", verified: "2026-07-17 ICD-10-CM 2026" },
  "Orbital Lymphoma":
    { icd10: "C69.60", label: "Malignant neoplasm of unspecified orbit", laterality: "unspecified", status: "NEEDS_CLINICAL_REVIEW", caution: "orbital/adnexal lymphoma; also code the lymphoma subtype (C82-C88; commonly MALT)", verified: "2026-07-17 ICD-10-CM 2026" },

  /* ─ Surface & Lids (batch A) ─ */
  "Floppy Eyelid Syndrome":
    { icd10: "H02.89", label: "Other specified disorders of eyelid", laterality: "n/a", status: "NEEDS_CLINICAL_REVIEW", caution: "FES; no distinct code; strong association with obstructive sleep apnoea — screen for it", verified: "2026-07-17 ICD-10-CM 2026" },
  "Blepharospasm":
    { icd10: "G24.5", label: "Blepharospasm", laterality: "n/a", status: "NEEDS_CLINICAL_REVIEW", verified: "2026-07-17 ICD-10-CM 2026" },
  "Canaliculitis":
    { icd10: "H04.339", label: "Acute lacrimal canaliculitis of unspecified lacrimal passage", laterality: "unspecified", status: "NEEDS_CLINICAL_REVIEW", caution: "often Actinomyces with concretions; set laterality", verified: "2026-07-17 ICD-10-CM 2026" },
  "Sebaceous Gland Carcinoma":
    { icd10: "C44.1391", label: "Sebaceous cell carcinoma of skin of eyelid, including canthus", laterality: "SET per patient", status: "NEEDS_CLINICAL_REVIEW", caution: "aggressive lid malignancy that masquerades as chalazion/blepharitis — URGENT; the C44.139x codes are eyelid+side specific, SET the correct one (shown value is a placeholder)", verified: "2026-07-17 ICD-10-CM 2026" },
  "Conjunctival Melanoma":
    { icd10: "C69.00", label: "Malignant neoplasm of unspecified conjunctiva", laterality: "unspecified", status: "NEEDS_CLINICAL_REVIEW", caution: "URGENT; set laterality (C69.01/02); arises from PAM/nevus or de novo", verified: "2026-07-17 ICD-10-CM 2026" },
  "Ocular Surface Squamous Neoplasia":
    { icd10: "C69.00", label: "Malignant neoplasm of unspecified conjunctiva", laterality: "unspecified", status: "NEEDS_CLINICAL_REVIEW", caution: "OSSN spectrum (conjunctival/corneal intraepithelial neoplasia to invasive SCC); in-situ disease may be coded D09.2-", verified: "2026-07-17 ICD-10-CM 2026" },
  "Conjunctival Nevus":
    { icd10: "D31.00", label: "Benign neoplasm of unspecified conjunctiva", laterality: "unspecified", status: "NEEDS_CLINICAL_REVIEW", caution: "document to monitor for growth/change (melanoma risk)", verified: "2026-07-17 ICD-10-CM 2026" },
  "Giant Papillary Conjunctivitis":
    { icd10: "H10.419", label: "Chronic giant papillary conjunctivitis, unspecified eye", laterality: "unspecified", status: "NEEDS_CLINICAL_REVIEW", caution: "usually contact-lens/prosthesis/suture-associated", verified: "2026-07-17 ICD-10-CM 2026" },
  "Ligneous Conjunctivitis":
    { icd10: "H10.519", label: "Ligneous conjunctivitis, unspecified eye", laterality: "unspecified", status: "NEEDS_CLINICAL_REVIEW", caution: "associated with plasminogen deficiency", verified: "2026-07-17 ICD-10-CM 2026" },
  "Punctal Stenosis":
    { icd10: "H04.569", label: "Stenosis of unspecified lacrimal punctum", laterality: "unspecified", status: "NEEDS_CLINICAL_REVIEW", verified: "2026-07-17 ICD-10-CM 2026" },
  "Nasolacrimal Duct Obstruction (Congenital)":
    { icd10: "Q10.5", label: "Congenital stenosis and stricture of lacrimal duct", laterality: "n/a", status: "NEEDS_CLINICAL_REVIEW", caution: "congenital NLDO; most resolve in the first year", verified: "2026-07-17 ICD-10-CM 2026" },
  "Dacryoadenitis":
    { icd10: "H04.009", label: "Unspecified dacryoadenitis, unspecified lacrimal gland", laterality: "unspecified", status: "NEEDS_CLINICAL_REVIEW", caution: "set acute (H04.01-) vs chronic (H04.02-) and laterality", verified: "2026-07-17 ICD-10-CM 2026" },
  "Involutional Ptosis":
    { icd10: "H02.409", label: "Unspecified ptosis of unspecified eyelid", laterality: "unspecified", status: "NEEDS_CLINICAL_REVIEW", caution: "aponeurotic/involutional; set laterality (H02.40x); exclude neurogenic/myogenic causes", verified: "2026-07-17 ICD-10-CM 2026" },

  /* ─ Surface & Lids (batch B — completes the domain & the expansion set) ─ */
  "Eyelid Basal Cell Carcinoma":
    { icd10: "C44.1191", label: "Basal cell carcinoma of skin of eyelid, including canthus", laterality: "SET per patient", status: "NEEDS_CLINICAL_REVIEW", caution: "commonest lid malignancy (esp. lower lid/medial canthus) — URGENT referral; the C44.119x codes are eyelid+side specific, SET the correct one (shown value is a placeholder)", verified: "2026-07-17 ICD-10-CM 2026" },
  "Thermal Eyelid Burn":
    { icd10: "T26.00XA", label: "Burn of unspecified eyelid and periocular area, initial encounter", laterality: "unspecified", status: "NEEDS_CLINICAL_REVIEW", caution: "7th char A = initial; set laterality; assess cornea for exposure; chemical corrosion is T26.5-/T26.6-", verified: "2026-07-17 ICD-10-CM 2026" },
  "Ocular Rosacea":
    { icd10: "L71.8", label: "Other rosacea", laterality: "n/a", status: "NEEDS_CLINICAL_REVIEW", caution: "code the ocular manifestation (blepharitis/MGD, keratitis) alongside", verified: "2026-07-17 ICD-10-CM 2026" },
  "Chlamydial (Adult Inclusion) Conjunctivitis":
    { icd10: "A74.0", label: "Chlamydial conjunctivitis", laterality: "n/a", status: "NEEDS_CLINICAL_REVIEW", caution: "consider concurrent genital chlamydial infection and partner/STI management", verified: "2026-07-17 ICD-10-CM 2026" },
  "Ocular Cicatricial Pemphigoid":
    { icd10: "L12.1", label: "Cicatricial pemphigoid", laterality: "n/a", status: "NEEDS_CLINICAL_REVIEW", caution: "mucous membrane pemphigoid with progressive conjunctival cicatrisation/symblepharon; systemic immunosuppression", verified: "2026-07-17 ICD-10-CM 2026" },
  "Toxic Keratoconjunctivitis (Medicamentosa)":
    { icd10: "H16.299", label: "Other keratoconjunctivitis, unspecified eye", laterality: "unspecified", status: "NEEDS_CLINICAL_REVIEW", caution: "toxic/medicamentosa — code the offending drug/preservative (T-code); stop the culprit", verified: "2026-07-17 ICD-10-CM 2026" },
  "Molluscum Contagiosum (Lid)":
    { icd10: "B08.1", label: "Molluscum contagiosum", laterality: "n/a", status: "NEEDS_CLINICAL_REVIEW", caution: "lid-margin lesions cause a secondary follicular conjunctivitis; extensive disease suggests immunocompromise", verified: "2026-07-17 ICD-10-CM 2026" },
  "Conjunctivochalasis":
    { icd10: "H11.829", label: "Conjunctivochalasis, unspecified eye", laterality: "unspecified", status: "NEEDS_CLINICAL_REVIEW", verified: "2026-07-17 ICD-10-CM 2026" },
  "Xerophthalmia (Vitamin A Deficiency)":
    { icd10: "E50.7", label: "Other ocular manifestations of vitamin A deficiency", laterality: "n/a", status: "NEEDS_CLINICAL_REVIEW", caution: "nutritional emergency (esp. children) — night blindness/Bitot spots/keratomalacia; specific stages are E50.0-E50.6", verified: "2026-07-17 ICD-10-CM 2026" },
  "Giant Fornix Syndrome":
    { icd10: "H10.89", label: "Other conjunctivitis", laterality: "n/a", status: "NEEDS_CLINICAL_REVIEW", caution: "chronic relapsing purulent conjunctivitis from a protein/biofilm reservoir in a deep superior fornix (elderly)", verified: "2026-07-17 ICD-10-CM 2026" },
  "Blepharochalasis":
    { icd10: "H02.30", label: "Blepharochalasis, unspecified eye, unspecified eyelid", laterality: "unspecified", status: "NEEDS_CLINICAL_REVIEW", caution: "recurrent painless lid oedema leaving lax, thinned skin (young patients); distinct from age-related dermatochalasis", verified: "2026-07-17 ICD-10-CM 2026" },
  "Eyelid Capillary Hemangioma":
    { icd10: "D18.01", label: "Hemangioma of skin and subcutaneous tissue", laterality: "n/a", status: "NEEDS_CLINICAL_REVIEW", caution: "infantile periocular hemangioma; monitor for amblyopia from ptosis/astigmatism/occlusion", verified: "2026-07-17 ICD-10-CM 2026" },
  "Stevens-Johnson Syndrome (Ocular)":
    { icd10: "L51.1", label: "Stevens-Johnson syndrome", laterality: "n/a", status: "NEEDS_CLINICAL_REVIEW", caution: "systemic emergency (usually drug-induced); acute ocular surface involvement is sight-threatening; late cicatricial sequelae coded separately", verified: "2026-07-17 ICD-10-CM 2026" },
  "Trachoma":
    { icd10: "A71.1", label: "Active stage of trachoma", laterality: "n/a", status: "NEEDS_CLINICAL_REVIEW", caution: "leading infectious cause of blindness worldwide; scarring sequelae (entropion/trichiasis) fall under later A71.- stages", verified: "2026-07-17 ICD-10-CM 2026" },
  "Ophthalmia Neonatorum":
    { icd10: "P39.1", label: "Neonatal conjunctivitis and dacryocystitis", laterality: "n/a", status: "NEEDS_CLINICAL_REVIEW", caution: "identify the pathogen — gonococcal (A54.31) is a sight-threatening emergency; chlamydial is A74.0", verified: "2026-07-17 ICD-10-CM 2026" },
  "Conjunctival Lymphoma":
    { icd10: "C69.00", label: "Malignant neoplasm of unspecified conjunctiva", laterality: "unspecified", status: "NEEDS_CLINICAL_REVIEW", caution: "conjunctival (often MALT) lymphoma — salmon-pink patch; also code the lymphoma subtype (C82-C88) and stage systemically", verified: "2026-07-17 ICD-10-CM 2026" },
  "Conjunctival Pyogenic Granuloma":
    { icd10: "H11.89", label: "Other specified disorders of conjunctiva", laterality: "n/a", status: "NEEDS_CLINICAL_REVIEW", caution: "lobular capillary haemangioma; typically follows a chalazion, surgery or trauma", verified: "2026-07-17 ICD-10-CM 2026" },
  "Dacryolithiasis":
    { icd10: "H04.519", label: "Dacryolith of unspecified lacrimal passage", laterality: "unspecified", status: "NEEDS_CLINICAL_REVIEW", caution: "lacrimal stone; causes intermittent epiphora and can precipitate acute dacryocystitis", verified: "2026-07-17 ICD-10-CM 2026" },

  /* ─ Batch 10 (posterior-segment tumours & vasculitis) ─ */
  "Choroidal Osteoma":
    { icd10: "D31.30", label: "Benign neoplasm of unspecified choroid", laterality: "unspecified", status: "NEEDS_CLINICAL_REVIEW", caution: "ossifying benign choroidal tumour; no osteoma-specific code", verified: "2026-07-17 ICD-10-CM 2026" },
  "Sclerochoroidal Calcification":
    { icd10: "H31.8", label: "Other specified disorders of choroid", laterality: "n/a", status: "NEEDS_CLINICAL_REVIEW", caution: "benign calcium deposits; exclude metabolic (calcium/phosphate) causes", verified: "2026-07-17 ICD-10-CM 2026" },
  "Retinal Cavernous Hemangioma":
    { icd10: "D31.20", label: "Benign neoplasm of unspecified retina", laterality: "unspecified", status: "NEEDS_CLINICAL_REVIEW", caution: "benign vascular hamartoma; may be part of a neuro-oculo-cutaneous syndrome", verified: "2026-07-17 ICD-10-CM 2026" },
  "Frosted Branch Angiitis":
    { icd10: "H35.069", label: "Retinal vasculitis, unspecified eye", laterality: "unspecified", status: "NEEDS_CLINICAL_REVIEW", caution: "fulminant retinal vasculitis; often viral/immune-mediated — code the cause where known", verified: "2026-07-17 ICD-10-CM 2026" },
  "Bietti Crystalline Dystrophy":
    { icd10: "H35.50", label: "Unspecified hereditary retinal dystrophy", laterality: "n/a", status: "NEEDS_CLINICAL_REVIEW", caution: "crystalline retinopathy; no Bietti-specific code", verified: "2026-07-17 ICD-10-CM 2026" },

  /* ─ Batch 11 (intraocular tumours & disc anomalies) ─ */
  "Iris Melanoma":
    { icd10: "C69.40", label: "Malignant neoplasm of unspecified ciliary body", laterality: "unspecified", status: "NEEDS_CLINICAL_REVIEW", caution: "iris/ciliary-body melanoma; set laterality; urgent ocular-oncology referral", verified: "2026-07-17 ICD-10-CM 2026" },
  "Optic Disc Melanocytoma":
    { icd10: "D31.90", label: "Benign neoplasm of unspecified part of unspecified eye", laterality: "unspecified", status: "NEEDS_CLINICAL_REVIEW", caution: "benign melanocytic tumour of the disc; no specific code — monitor for rare malignant transformation", verified: "2026-07-17 ICD-10-CM 2026" },
  "Retinal Astrocytic Hamartoma":
    { icd10: "D31.20", label: "Benign neoplasm of unspecified retina", laterality: "unspecified", status: "NEEDS_CLINICAL_REVIEW", caution: "consider tuberous sclerosis / neurofibromatosis association", verified: "2026-07-17 ICD-10-CM 2026" },
  "Optic Disc Coloboma":
    { icd10: "Q14.2", label: "Congenital malformation of optic disc", laterality: "n/a", status: "NEEDS_CLINICAL_REVIEW", caution: "congenital disc coloboma; may be part of CHARGE or other syndromes", verified: "2026-07-17 ICD-10-CM 2026" },
  "Choroidal Metastasis":
    { icd10: "C79.49", label: "Secondary malignant neoplasm of other parts of nervous system", laterality: "n/a", status: "NEEDS_CLINICAL_REVIEW", caution: "the Table of Neoplasms gives C79.49 as the secondary code for choroid and eye; code the primary tumour (commonly breast or lung) as well. Corrected 2026-12-22 from C79.89", verified: "2026-12-22 ICD-10-CM 2027" },

  /* ─ Batch 12 (common Lens conditions) ─ */
  "Mature Cataract":
    { icd10: "H25.9", label: "Unspecified age-related cataract", laterality: "n/a", status: "NEEDS_CLINICAL_REVIEW", caution: "mature (fully opaque) age-related lens; specify morphology/eye where possible", verified: "2026-07-17 ICD-10-CM 2026" },
  "Hypermature (Morgagnian) Cataract":
    { icd10: "H25.89", label: "Other age-related cataract", laterality: "n/a", status: "NEEDS_CLINICAL_REVIEW", caution: "hypermature/Morgagnian (liquefied cortex); risk of phacolytic glaucoma", verified: "2026-07-17 ICD-10-CM 2026" },
  "Intumescent Cataract":
    { icd10: "H26.9", label: "Unspecified cataract", laterality: "n/a", status: "NEEDS_CLINICAL_REVIEW", caution: "swollen (intumescent) lens shallowing the AC; risk of phacomorphic angle closure", verified: "2026-07-17 ICD-10-CM 2026" },
  "Anterior Subcapsular Cataract":
    { icd10: "H25.039", label: "Anterior subcapsular polar age-related cataract, unspecified eye", laterality: "unspecified", status: "NEEDS_CLINICAL_REVIEW", verified: "2026-07-17 ICD-10-CM 2026" },
  "Pseudoexfoliation (Lens Deposition)":
    { icd10: "H26.8", label: "Other specified cataract", laterality: "n/a", status: "NEEDS_CLINICAL_REVIEW", caution: "pseudoexfoliation material on lens/capsule; if glaucoma present code H40.14-; weak zonules raise surgical risk", verified: "2026-07-17 ICD-10-CM 2026" },
  "Anterior Lenticonus":
    { icd10: "Q12.8", label: "Other congenital lens malformations", laterality: "n/a", status: "NEEDS_CLINICAL_REVIEW", caution: "anterior lenticonus; classic Alport syndrome association", verified: "2026-07-17 ICD-10-CM 2026" },
  "Christmas-Tree Cataract":
    { icd10: "H26.8", label: "Other specified cataract", laterality: "n/a", status: "NEEDS_CLINICAL_REVIEW", caution: "polychromatic (Christmas-tree) crystalline deposits; can accompany myotonic dystrophy", verified: "2026-07-17 ICD-10-CM 2026" },
  "Diabetic Snowflake Cataract":
    { icd10: "E11.36", label: "Type 2 diabetes mellitus with diabetic cataract", laterality: "n/a", status: "NEEDS_CLINICAL_REVIEW", caution: "true diabetic (snowflake) cataract of the young; assumes type 2 (DM1 is E10.36)", verified: "2026-07-17 ICD-10-CM 2026" },
  "IOL Dislocation":
    { icd10: "T85.22XA", label: "Displacement of intraocular lens, initial encounter", laterality: "n/a", status: "NEEDS_CLINICAL_REVIEW", caution: "7th char A = initial; dislocated/subluxed IOL after cataract surgery", verified: "2026-07-17 ICD-10-CM 2026" },
  "Aphakia":
    { icd10: "H27.00", label: "Aphakia, unspecified eye", laterality: "unspecified", status: "NEEDS_CLINICAL_REVIEW", caution: "absence of the lens (surgical or, rarely, congenital); set laterality", verified: "2026-07-17 ICD-10-CM 2026" },

  /* ─ Batch 13 (common Refractive & Binocular conditions) ─ */
  "High (Pathological) Myopia":
    { icd10: "H44.20", label: "Degenerative myopia, unspecified eye", laterality: "unspecified", status: "NEEDS_CLINICAL_REVIEW", caution: "pathological/degenerative myopia; simple high myopia without degeneration is H52.1-; watch for RD/CNV/glaucoma", verified: "2026-07-17 ICD-10-CM 2026" },
  "Aniseikonia":
    { icd10: "H52.32", label: "Aniseikonia", laterality: "n/a", status: "NEEDS_CLINICAL_REVIEW", caution: "unequal retinal image size, usually from anisometropia; contact lenses often help", verified: "2026-07-17 ICD-10-CM 2026" },
  "Irregular Astigmatism":
    { icd10: "H52.219", label: "Irregular astigmatism, unspecified eye", laterality: "unspecified", status: "NEEDS_CLINICAL_REVIEW", caution: "exclude a corneal cause (keratoconus, scar, ectasia); rigid/scleral lenses often needed", verified: "2026-07-17 ICD-10-CM 2026" },
  "Infantile (Congenital) Esotropia":
    { icd10: "H50.00", label: "Unspecified esotropia", laterality: "n/a", status: "NEEDS_CLINICAL_REVIEW", caution: "large-angle early-onset esotropia; specify monocular/alternating and constancy (H50.01-/H50.05-)", verified: "2026-07-17 ICD-10-CM 2026" },
  "Dissociated Vertical Deviation (DVD)":
    { icd10: "H50.9", label: "Unspecified strabismus", laterality: "n/a", status: "NEEDS_CLINICAL_REVIEW", caution: "DVD has no distinct code; a slow upward drift of the non-fixing eye, usually with infantile strabismus", verified: "2026-07-17 ICD-10-CM 2026" },
  "Pseudostrabismus":
    { icd10: "H50.9", label: "Unspecified strabismus", laterality: "n/a", status: "NEEDS_CLINICAL_REVIEW", caution: "APPARENT turn from facial features (epicanthus/wide bridge) — NOT a true deviation; confirm with cover test / symmetric corneal reflexes before coding", verified: "2026-07-17 ICD-10-CM 2026" },

  /* ─ Batch 14 (common Retina conditions) ─ */
  "Retinal Arterial Embolus (Hollenhorst Plaque)":
    { icd10: "H34.9", label: "Unspecified retinal vascular occlusion", laterality: "n/a", status: "NEEDS_CLINICAL_REVIEW", caution: "cholesterol embolus (Hollenhorst); a marker of carotid/cardiac disease — investigate the source (retinal-TIA)", verified: "2026-07-17 ICD-10-CM 2026" },
  "Branch Retinal Artery Occlusion (BRAO)":
    { icd10: "H34.239", label: "Retinal artery branch occlusion, unspecified eye", laterality: "unspecified", status: "NEEDS_CLINICAL_REVIEW", caution: "treat as an acute retinal stroke; find the embolic source (carotid/cardiac; GCA in the elderly)", verified: "2026-07-17 ICD-10-CM 2026" },
  "Roth Spots":
    { icd10: "H35.60", label: "Retinal hemorrhage, unspecified eye", laterality: "unspecified", status: "NEEDS_CLINICAL_REVIEW", caution: "white-centred haemorrhages — a sign, not a diagnosis; investigate for endocarditis, leukaemia, anaemia, diabetes", verified: "2026-07-17 ICD-10-CM 2026" },
  "Hydroxychloroquine (Plaquenil) Retinopathy":
    { icd10: "H35.389", label: "Toxic maculopathy, unspecified eye", laterality: "unspecified", status: "NEEDS_CLINICAL_REVIEW", caution: "drug-induced (antimalarial) bull's-eye maculopathy; also code the drug adverse effect (T37.2X5-); screening is key", verified: "2026-07-17 ICD-10-CM 2026" },
  "Congenital Hypertrophy of the RPE (CHRPE)":
    { icd10: "D31.20", label: "Benign neoplasm of unspecified retina", laterality: "unspecified", status: "NEEDS_CLINICAL_REVIEW", caution: "benign flat RPE lesion; multiple/atypical (pisciform) CHRPE can signal familial adenomatous polyposis", verified: "2026-07-17 ICD-10-CM 2026" },
  "Grouped Pigmentation (Bear Tracks)":
    { icd10: "Q14.1", label: "Congenital malformation of retina", laterality: "n/a", status: "NEEDS_CLINICAL_REVIEW", caution: "benign congenital grouped RPE pigmentation ('bear tracks'); typically asymptomatic", verified: "2026-07-17 ICD-10-CM 2026" },
  "Torpedo Maculopathy":
    { icd10: "Q14.1", label: "Congenital malformation of retina", laterality: "n/a", status: "NEEDS_CLINICAL_REVIEW", caution: "congenital torpedo-shaped RPE defect temporal to the fovea; usually asymptomatic", verified: "2026-07-17 ICD-10-CM 2026" },
  "Myelinated Nerve Fibres":
    { icd10: "Q14.1", label: "Congenital malformation of retina", laterality: "n/a", status: "NEEDS_CLINICAL_REVIEW", caution: "congenital myelinated retinal nerve-fibre patch; benign but can give a corresponding scotoma", verified: "2026-07-17 ICD-10-CM 2026" },
  "Retinal Pigment Epithelial Detachment (PED)":
    { icd10: "H35.729", label: "Serous detachment of retinal pigment epithelium, unspecified eye", laterality: "unspecified", status: "NEEDS_CLINICAL_REVIEW", caution: "serous PED — search for the cause (AMD/CNV, CSCR, polypoidal vasculopathy); haemorrhagic PED is H35.73-", verified: "2026-07-17 ICD-10-CM 2026" },
  "Snail-track Degeneration":
    { icd10: "H35.40", label: "Unspecified peripheral retinal degeneration", laterality: "n/a", status: "NEEDS_CLINICAL_REVIEW", caution: "snail-track (glistening) peripheral degeneration; a retinal-break/detachment risk factor akin to lattice", verified: "2026-07-17 ICD-10-CM 2026" },
  "Peripheral Cystoid Degeneration":
    { icd10: "H35.429", label: "Microcystoid degeneration of retina, unspecified eye", laterality: "unspecified", status: "NEEDS_CLINICAL_REVIEW", caution: "benign peripheral (typically ora) microcystoid change; rarely of clinical consequence", verified: "2026-07-17 ICD-10-CM 2026" },

  /* ─ Batch 15 (common Surface & Lids / adnexal conditions) ─ */
  "Dermatochalasis":
    { icd10: "H02.839", label: "Dermatochalasis of unspecified eye, unspecified eyelid", laterality: "unspecified", status: "NEEDS_CLINICAL_REVIEW", caution: "redundant lid skin; upper-lid excess can obscure the superior field (functional vs cosmetic)", verified: "2026-07-17 ICD-10-CM 2026" },
  "Xanthelasma":
    { icd10: "H02.60", label: "Xanthelasma of unspecified eye, unspecified eyelid", laterality: "unspecified", status: "NEEDS_CLINICAL_REVIEW", caution: "yellow lipid lid plaques; check a fasting lipid profile, especially if young", verified: "2026-07-17 ICD-10-CM 2026" },
  "Eyelid Papilloma":
    { icd10: "D23.10", label: "Other benign neoplasm of skin of unspecified eyelid, including canthus", laterality: "unspecified", status: "NEEDS_CLINICAL_REVIEW", caution: "benign squamous/viral papilloma; biopsy anything atypical or rapidly growing to exclude malignancy", verified: "2026-07-17 ICD-10-CM 2026" },
  "Eyelid Epidermoid / Sebaceous Cyst":
    { icd10: "H02.829", label: "Cysts of unspecified eye, unspecified eyelid", laterality: "unspecified", status: "NEEDS_CLINICAL_REVIEW", caution: "benign lid cyst (epidermoid, cyst of Moll/Zeis); simple excision if symptomatic", verified: "2026-07-17 ICD-10-CM 2026" },
  "Distichiasis":
    { icd10: "Q10.3", label: "Other congenital malformations of eyelid", laterality: "n/a", status: "NEEDS_CLINICAL_REVIEW", caution: "extra (aberrant) lash row from meibomian orifices; congenital here — acquired cicatricial distichiasis codes differently", verified: "2026-07-17 ICD-10-CM 2026" },
  "Eyelid Contact Dermatitis":
    { icd10: "H01.119", label: "Allergic dermatitis of unspecified eye, unspecified eyelid", laterality: "unspecified", status: "NEEDS_CLINICAL_REVIEW", caution: "identify and remove the allergen (cosmetics, drops/preservatives, nickel); irritant type is H01.12-", verified: "2026-07-17 ICD-10-CM 2026" },
  "Phthiriasis Palpebrarum (Lice)":
    { icd10: "B85.3", label: "Phthiriasis", laterality: "n/a", status: "NEEDS_CLINICAL_REVIEW", caution: "pubic-louse infestation of the lashes; a sexually transmitted/close-contact association — screen and treat contacts", verified: "2026-07-17 ICD-10-CM 2026" },
  "Congenital Ptosis":
    { icd10: "Q10.0", label: "Congenital ptosis", laterality: "n/a", status: "NEEDS_CLINICAL_REVIEW", caution: "watch for amblyopia (occlusion / induced astigmatism); a lid covering the axis needs earlier surgery", verified: "2026-07-17 ICD-10-CM 2026" },
  "Symblepharon":
    { icd10: "H11.239", label: "Symblepharon, unspecified eye", laterality: "unspecified", status: "NEEDS_CLINICAL_REVIEW", caution: "conjunctival adhesion — find the cicatrising cause (chemical burn, SJS, pemphigoid, trachoma) and treat it", verified: "2026-07-17 ICD-10-CM 2026" },
  "Conjunctival Concretions":
    { icd10: "H11.129", label: "Conjunctival concretions, unspecified eye", laterality: "unspecified", status: "NEEDS_CLINICAL_REVIEW", caution: "hard yellow tarsal deposits; only remove if eroding/symptomatic", verified: "2026-07-17 ICD-10-CM 2026" },
  "Chemosis (Conjunctival Edema)":
    { icd10: "H11.89", label: "Other specified disorders of conjunctiva", laterality: "n/a", status: "NEEDS_CLINICAL_REVIEW", caution: "conjunctival oedema is a sign — find the cause (allergy, infection/orbital cellulitis, thyroid eye disease, venous congestion)", verified: "2026-07-17 ICD-10-CM 2026" },

  /* ─ Batch 16 ─ */
  "Pseudophakia":
    { icd10: "Z96.1", label: "Presence of intraocular lens", laterality: "n/a", status: "NEEDS_CLINICAL_REVIEW", caution: "status code (post-cataract-surgery IOL in place); a complication (dysphotopsia, PCO, dislocation) is coded separately", verified: "2026-07-17 ICD-10-CM 2026" },

  /* ─ Batch 17 (genuinely-missing common conditions) ─ */
  "Computer Vision Syndrome (Digital Eye Strain)":
    { icd10: "H53.149", label: "Visual discomfort, unspecified", laterality: "set per eye", status: "NEEDS_CLINICAL_REVIEW", caution: "no dedicated CVS/asthenopia code; mapped to visual discomfort (H53.14-); associated dry eye or accommodative/refractive components may be coded additionally", verified: "2026-07-18 ICD-10-CM 2026" },
  "Strabismic Amblyopia":
    { icd10: "H53.039", label: "Strabismic amblyopia, unspecified eye", laterality: "set per eye", status: "NEEDS_CLINICAL_REVIEW", caution: "the underlying strabismus is coded separately (H50.-)", verified: "2026-07-18 ICD-10-CM 2026" },
  "Photokeratitis":
    { icd10: "H16.139", label: "Photokeratitis, unspecified eye", laterality: "set per eye", status: "NEEDS_CLINICAL_REVIEW", caution: "UV/actinic (welder's flash, snow blindness); often bilateral (H16.133)", verified: "2026-07-18 ICD-10-CM 2026" },
  "Vitreous Floaters (Benign)":
    { icd10: "H43.399", label: "Other vitreous opacities, unspecified eye", laterality: "set per eye", status: "NEEDS_CLINICAL_REVIEW", caution: "benign floaters / muscae volitantes; new-onset floaters with flashes require a dilated exam to exclude a retinal tear/detachment", verified: "2026-07-18 ICD-10-CM 2026" },

  /* ─ Batch 18 (genuinely-missing common conditions) ─ */
  "Anisometropic Amblyopia":
    { icd10: "H53.029", label: "Refractive amblyopia, unspecified eye", laterality: "set per eye", status: "NEEDS_CLINICAL_REVIEW", caution: "anisometropic amblyopia is a refractive amblyopia; the underlying anisometropia is coded separately (H52.31)", verified: "2026-07-18 ICD-10-CM 2026" },
  "Uveitic Glaucoma":
    { icd10: "H40.40X0", label: "Glaucoma secondary to eye inflammation, unspecified eye, stage unspecified", laterality: "set per eye", status: "NEEDS_CLINICAL_REVIEW", caution: "secondary glaucoma; the underlying uveitis is coded additionally; stage digit (0-4) set per exam", verified: "2026-07-18 ICD-10-CM 2026" },
  "Contact Lens Overwear (Corneal Hypoxia)":
    { icd10: "H18.829", label: "Corneal disorder due to contact lens, unspecified eye", laterality: "set per eye", status: "NEEDS_CLINICAL_REVIEW", caution: "contact-lens overwear / hypoxia; use corneal-edema-due-to-CL (H18.21-) if oedema dominates", verified: "2026-07-18 ICD-10-CM 2026" },
  "Latent Nystagmus":
    { icd10: "H55.02", label: "Latent nystagmus", laterality: "n/a", status: "NEEDS_CLINICAL_REVIEW", caution: "manifests on monocular occlusion; strongly associated with infantile esotropia / DVD", verified: "2026-07-18 ICD-10-CM 2026" },
  "Optic Disc Drusen":
    { icd10: "H47.329", label: "Drusen of optic disc, unspecified eye", laterality: "set per eye", status: "NEEDS_CLINICAL_REVIEW", caution: "a cause of pseudopapilledema; distinguish from true disc oedema (imaging/US) before an ICP work-up", verified: "2026-07-18 ICD-10-CM 2026" },

  /* ── Batch 19 (2026-07-18) ── */
  "Facial Nerve Palsy (Bell's) — Ocular":
    { icd10: "G51.0", label: "Bell's palsy", laterality: "n/a", status: "NEEDS_CLINICAL_REVIEW", caution: "the palsy itself is G51.0; the resulting exposure keratopathy / lagophthalmos is coded additionally (e.g. exposure keratoconjunctivitis H16.21-). New-onset facial palsy needs a cause work-up before labelling it idiopathic (Bell's)", verified: "2026-07-18 ICD-10-CM 2026" },
  "Ophthalmoplegic Migraine":
    { icd10: "G43.B0", label: "Ophthalmoplegic migraine, not intractable", laterality: "n/a", status: "NEEDS_CLINICAL_REVIEW", caution: "ICHD-3 reclassifies this as recurrent painful ophthalmoplegic neuropathy; ICD-10-CM retains the migraine term. A diagnosis of exclusion — neuroimaging must rule out a compressive third-nerve lesion (aneurysm) first. Use G43.B1 if documented as intractable", verified: "2026-07-18 ICD-10-CM 2026" },

  /* ── Clinic expansion codes (2026-12-22, founder decision 6) ──
     One default ICD-10-CM code for each of the 424 conditions added in the
     2026-12-15 clinic expansion. Each code was looked up and validated as a
     billable FY2027 code with the ICD-10 tool; none were invented. Every one is
     NEEDS_CLINICAL_REVIEW and is confirmed SEPARATELY from the sign-off on the
     condition (js/kb-signoffs.js), so adding them left those sign-offs intact. ── */
  /* Surface & Lids */
  "Eyelid Squamous Cell Carcinoma":
    { icd10: "C44.121", label: "Squamous cell carcinoma of skin of unspecified eyelid, including canthus", laterality: "unspecified", status: "NEEDS_CLINICAL_REVIEW", caution: "laterality and upper/lower lid per patient (C44.1221 etc.)", verified: "2026-12-22 ICD-10-CM 2027" },
  "Merkel Cell Carcinoma of the Eyelid":
    { icd10: "C4A.10", label: "Merkel cell carcinoma of unspecified eyelid, including canthus", laterality: "unspecified", status: "NEEDS_CLINICAL_REVIEW", caution: "laterality per patient", verified: "2026-12-22 ICD-10-CM 2027" },
  "Keratoacanthoma (Eyelid)":
    { icd10: "L85.8", label: "Other specified epidermal thickening", laterality: "n/a", status: "NEEDS_CLINICAL_REVIEW", caution: "ICD-10-CM indexes keratoacanthoma here; no eyelid-specific code", verified: "2026-12-22 ICD-10-CM 2027" },
  "Seborrhoeic Keratosis of the Eyelid":
    { icd10: "L82.1", label: "Other seborrheic keratosis", laterality: "n/a", status: "NEEDS_CLINICAL_REVIEW", caution: "not site-specific", verified: "2026-12-22 ICD-10-CM 2027" },
  "Actinic Keratosis of the Eyelid":
    { icd10: "L57.0", label: "Actinic keratosis", laterality: "n/a", status: "NEEDS_CLINICAL_REVIEW", caution: "not site-specific", verified: "2026-12-22 ICD-10-CM 2027" },
  "Kaposi Sarcoma of the Eyelid":
    { icd10: "C46.0", label: "Kaposi's sarcoma of skin", laterality: "n/a", status: "NEEDS_CLINICAL_REVIEW", caution: "code HIV (B20) first where present", verified: "2026-12-22 ICD-10-CM 2027" },
  "Eyelid Dermal Naevus":
    { icd10: "D22.10", label: "Melanocytic nevi of unspecified eyelid, including canthus", laterality: "unspecified", status: "NEEDS_CLINICAL_REVIEW", caution: "laterality per patient", verified: "2026-12-22 ICD-10-CM 2027" },
  "Eyelid Hidrocystoma (Apocrine / Eccrine)":
    { icd10: "H02.829", label: "Cysts of unspecified eye, unspecified eyelid", laterality: "unspecified", status: "NEEDS_CLINICAL_REVIEW", caution: "no hidrocystoma-specific code", verified: "2026-12-22 ICD-10-CM 2027" },
  "Syringoma (Periorbital)":
    { icd10: "D23.10", label: "Other benign neoplasm of skin of unspecified eyelid, including canthus", laterality: "unspecified", status: "NEEDS_CLINICAL_REVIEW", caution: "use for eyelid lesions; other facial skin D23.39", verified: "2026-12-22 ICD-10-CM 2027" },
  "Eyelid Milia":
    { icd10: "L72.0", label: "Epidermal cyst", laterality: "n/a", status: "NEEDS_CLINICAL_REVIEW", caution: "not site-specific", verified: "2026-12-22 ICD-10-CM 2027" },
  "Eyelid Laceration (Margin-Involving)":
    { icd10: "S01.119A", label: "Laceration without foreign body of unspecified eyelid and periocular area, initial encounter", laterality: "unspecified", status: "NEEDS_CLINICAL_REVIEW", caution: "laterality and encounter (A/D/S) per patient", verified: "2026-12-22 ICD-10-CM 2027" },
  "Canalicular Laceration":
    { icd10: "S01.119A", label: "Laceration without foreign body of unspecified eyelid and periocular area, initial encounter", laterality: "unspecified", status: "NEEDS_CLINICAL_REVIEW", caution: "no canaliculus-specific code; document canalicular involvement in the record", verified: "2026-12-22 ICD-10-CM 2027" },
  "Eyelid Myokymia":
    { icd10: "G51.4", label: "Facial myokymia", laterality: "n/a", status: "NEEDS_CLINICAL_REVIEW", caution: "no eyelid-specific myokymia code", verified: "2026-12-22 ICD-10-CM 2027" },
  "Hemifacial Spasm":
    { icd10: "G51.39", label: "Clonic hemifacial spasm, unspecified", laterality: "n/a", status: "NEEDS_CLINICAL_REVIEW", caution: "laterality: G51.31 right, G51.32 left, G51.33 bilateral", verified: "2026-12-22 ICD-10-CM 2027" },
  "Apraxia of Eyelid Opening":
    { icd10: "G24.5", label: "Blepharospasm", laterality: "n/a", status: "NEEDS_CLINICAL_REVIEW", caution: "no dedicated code; ALO often coexists with blepharospasm, judgment call", verified: "2026-12-22 ICD-10-CM 2027" },
  "Mechanical Ptosis":
    { icd10: "H02.419", label: "Mechanical ptosis of unspecified eyelid", laterality: "unspecified", status: "NEEDS_CLINICAL_REVIEW", caution: "laterality per patient; code the mass or cause separately", verified: "2026-12-22 ICD-10-CM 2027" },
  "Marcus Gunn Jaw-Winking Ptosis":
    { icd10: "Q07.8", label: "Other specified congenital malformations of nervous system", laterality: "n/a", status: "NEEDS_CLINICAL_REVIEW", caution: "ICD-10-CM indexes Marcus Gunn syndrome here; congenital ptosis Q10.0 may be added", verified: "2026-12-22 ICD-10-CM 2027" },
  "Brow Ptosis":
    { icd10: "H57.819", label: "Brow ptosis, unspecified", laterality: "n/a", status: "NEEDS_CLINICAL_REVIEW", caution: "laterality: H57.811 right, H57.812 left, H57.813 bilateral", verified: "2026-12-22 ICD-10-CM 2027" },
  "Blepharophimosis-Ptosis-Epicanthus Inversus Syndrome (BPES)":
    { icd10: "Q10.3", label: "Other congenital malformations of eyelid", laterality: "n/a", status: "NEEDS_CLINICAL_REVIEW", caution: "congenital; H02.52- blepharophimosis is the acquired code", verified: "2026-12-22 ICD-10-CM 2027" },
  "Epiblepharon":
    { icd10: "Q10.3", label: "Other congenital malformations of eyelid", laterality: "n/a", status: "NEEDS_CLINICAL_REVIEW", verified: "2026-12-22 ICD-10-CM 2027" },
  "Congenital Eyelid Coloboma":
    { icd10: "Q10.3", label: "Other congenital malformations of eyelid", laterality: "n/a", status: "NEEDS_CLINICAL_REVIEW", verified: "2026-12-22 ICD-10-CM 2027" },
  "Epicanthus":
    { icd10: "Q10.3", label: "Other congenital malformations of eyelid", laterality: "n/a", status: "NEEDS_CLINICAL_REVIEW", verified: "2026-12-22 ICD-10-CM 2027" },
  "Herpes Simplex Blepharoconjunctivitis (Primary Vesicular)":
    { icd10: "B00.59", label: "Other herpesviral disease of eye", laterality: "n/a", status: "NEEDS_CLINICAL_REVIEW", verified: "2026-12-22 ICD-10-CM 2027" },
  "Herpes Zoster Ophthalmicus (Periocular Skin, No Keratitis)":
    { icd10: "B02.39", label: "Other herpes zoster eye disease", laterality: "n/a", status: "NEEDS_CLINICAL_REVIEW", caution: "use B02.33 if keratitis develops", verified: "2026-12-22 ICD-10-CM 2027" },
  "Periocular Necrotising Fasciitis":
    { icd10: "M72.6", label: "Necrotizing fasciitis", laterality: "n/a", status: "NEEDS_CLINICAL_REVIEW", caution: "not site-specific; code the organism additionally", verified: "2026-12-22 ICD-10-CM 2027" },
  "Eyelid Abscess":
    { icd10: "H00.039", label: "Abscess of eyelid unspecified eye, unspecified eyelid", laterality: "unspecified", status: "NEEDS_CLINICAL_REVIEW", caution: "laterality and lid per patient", verified: "2026-12-22 ICD-10-CM 2027" },
  "Eyelid Angioedema (Allergic)":
    { icd10: "T78.3XXA", label: "Angioneurotic edema, initial encounter", laterality: "n/a", status: "NEEDS_CLINICAL_REVIEW", caution: "encounter character per visit", verified: "2026-12-22 ICD-10-CM 2027" },
  "Atopic Eyelid Dermatitis":
    { icd10: "H01.119", label: "Allergic dermatitis of unspecified eye, unspecified eyelid", laterality: "unspecified", status: "NEEDS_CLINICAL_REVIEW", caution: "atopic dermatitis itself is L20.-; judgment call", verified: "2026-12-22 ICD-10-CM 2027" },
  "Trichotillomania (Lashes / Brows)":
    { icd10: "F63.3", label: "Trichotillomania", laterality: "n/a", status: "NEEDS_CLINICAL_REVIEW", verified: "2026-12-22 ICD-10-CM 2027" },
  "Plexiform Neurofibroma of the Eyelid (NF1)":
    { icd10: "Q85.01", label: "Neurofibromatosis, type 1", laterality: "n/a", status: "NEEDS_CLINICAL_REVIEW", verified: "2026-12-22 ICD-10-CM 2027" },
  "Steatoblepharon (Orbital Fat Prolapse)":
    { icd10: "H05.89", label: "Other disorders of orbit", laterality: "n/a", status: "NEEDS_CLINICAL_REVIEW", caution: "no dedicated code; judgment call", verified: "2026-12-22 ICD-10-CM 2027" },
  "Lacrimal Gland Prolapse":
    { icd10: "H04.169", label: "Lacrimal gland dislocation, unspecified lacrimal gland", laterality: "n/a", status: "NEEDS_CLINICAL_REVIEW", caution: "laterality per patient", verified: "2026-12-22 ICD-10-CM 2027" },
  "Malar Festoons":
    { icd10: "H02.849", label: "Edema of unspecified eye, unspecified eyelid", laterality: "unspecified", status: "NEEDS_CLINICAL_REVIEW", caution: "no dedicated code; judgment call", verified: "2026-12-22 ICD-10-CM 2027" },
  "Drug-Induced Trichomegaly":
    { icd10: "H02.869", label: "Hypertrichosis of unspecified eye, unspecified eyelid", laterality: "unspecified", status: "NEEDS_CLINICAL_REVIEW", caution: "add the drug's adverse-effect T code (e.g. prostaglandin analogue)", verified: "2026-12-22 ICD-10-CM 2027" },
  "Primary Acquired Nasolacrimal Duct Obstruction (Adult)":
    { icd10: "H04.559", label: "Acquired stenosis of unspecified nasolacrimal duct", laterality: "n/a", status: "NEEDS_CLINICAL_REVIEW", caution: "laterality per patient", verified: "2026-12-22 ICD-10-CM 2027" },
  "Chronic Dacryocystitis with Mucocele":
    { icd10: "H04.439", label: "Chronic lacrimal mucocele of unspecified lacrimal passage", laterality: "n/a", status: "NEEDS_CLINICAL_REVIEW", caution: "chronic dacryocystitis itself is H04.41-", verified: "2026-12-22 ICD-10-CM 2027" },
  "Congenital Dacryocele":
    { icd10: "Q10.6", label: "Other congenital malformations of lacrimal apparatus", laterality: "n/a", status: "NEEDS_CLINICAL_REVIEW", verified: "2026-12-22 ICD-10-CM 2027" },
  "Lacrimal Sac Tumour":
    { icd10: "C69.50", label: "Malignant neoplasm of unspecified lacrimal gland and duct", laterality: "n/a", status: "NEEDS_CLINICAL_REVIEW", caution: "if malignant; benign is D31.5-; uncertain behaviour D48.7", verified: "2026-12-22 ICD-10-CM 2027" },
  "Canalicular Obstruction":
    { icd10: "H04.549", label: "Stenosis of unspecified lacrimal canaliculi", laterality: "n/a", status: "NEEDS_CLINICAL_REVIEW", caution: "laterality per patient", verified: "2026-12-22 ICD-10-CM 2027" },
  "Lacrimal Pump Failure (Functional Epiphora)":
    { icd10: "H04.229", label: "Epiphora due to insufficient drainage, unspecified side", laterality: "unspecified", status: "NEEDS_CLINICAL_REVIEW", verified: "2026-12-22 ICD-10-CM 2027" },
  "Gustatory Lacrimation (Crocodile Tears)":
    { icd10: "H04.219", label: "Epiphora due to excess lacrimation, unspecified lacrimal gland", laterality: "n/a", status: "NEEDS_CLINICAL_REVIEW", caution: "no dedicated code; judgment call", verified: "2026-12-22 ICD-10-CM 2027" },
  /* Neuro-Ophthalmic */
  "Subperiosteal Orbital Abscess":
    { icd10: "H05.019", label: "Cellulitis of unspecified orbit", laterality: "n/a", status: "NEEDS_CLINICAL_REVIEW", caution: "ICD-10-CM indexes orbital abscess under H05.01-; laterality per patient", verified: "2026-12-22 ICD-10-CM 2027" },
  "Rhino-Orbital-Cerebral Mucormycosis":
    { icd10: "B46.1", label: "Rhinocerebral mucormycosis", laterality: "n/a", status: "NEEDS_CLINICAL_REVIEW", verified: "2026-12-22 ICD-10-CM 2027" },
  "Orbital Compartment Syndrome (Retrobulbar Haemorrhage)":
    { icd10: "H05.239", label: "Hemorrhage of unspecified orbit", laterality: "n/a", status: "NEEDS_CLINICAL_REVIEW", caution: "traumatic: S05.- injury codes instead; laterality per patient", verified: "2026-12-22 ICD-10-CM 2027" },
  "Orbital Cavernous Venous Malformation (Cavernous Haemangioma)":
    { icd10: "D18.09", label: "Hemangioma of other sites", laterality: "n/a", status: "NEEDS_CLINICAL_REVIEW", caution: "no orbit-specific haemangioma code", verified: "2026-12-22 ICD-10-CM 2027" },
  "Orbital Lymphatic Malformation (Lymphangioma)":
    { icd10: "D18.1", label: "Lymphangioma, any site", laterality: "n/a", status: "NEEDS_CLINICAL_REVIEW", verified: "2026-12-22 ICD-10-CM 2027" },
  "Orbital Varix":
    { icd10: "I86.8", label: "Varicose veins of other specified sites", laterality: "n/a", status: "NEEDS_CLINICAL_REVIEW", caution: "no orbit-specific code", verified: "2026-12-22 ICD-10-CM 2027" },
  /* Surface & Lids */
  "Orbital Dermoid Cyst":
    { icd10: "D31.60", label: "Benign neoplasm of unspecified site of unspecified orbit", laterality: "n/a", status: "NEEDS_CLINICAL_REVIEW", caution: "choristoma coded as benign orbital neoplasm; laterality per patient", verified: "2026-12-22 ICD-10-CM 2027" },
  /* Neuro-Ophthalmic */
  "Orbital Metastasis":
    { icd10: "C79.49", label: "Secondary malignant neoplasm of other parts of nervous system", laterality: "n/a", status: "NEEDS_CLINICAL_REVIEW", caution: "the Table of Neoplasms gives C79.49 for orbit and orbital soft parts; a metastasis in the orbital bone is C79.51. Code the primary cancer as well. Corrected 2026-12-22 from C79.89", verified: "2026-12-22 ICD-10-CM 2027" },
  "Fronto-ethmoidal Mucocele":
    { icd10: "J34.1", label: "Cyst and mucocele of nose and nasal sinus", laterality: "n/a", status: "NEEDS_CLINICAL_REVIEW", caution: "sinus code; orbital displacement may be coded additionally", verified: "2026-12-22 ICD-10-CM 2027" },
  "IgG4-Related Orbital Disease":
    { icd10: "D89.84", label: "IgG4-related disease", laterality: "n/a", status: "NEEDS_CLINICAL_REVIEW", verified: "2026-12-22 ICD-10-CM 2027" },
  "Orbital Myositis":
    { icd10: "H05.129", label: "Orbital myositis, unspecified orbit", laterality: "n/a", status: "NEEDS_CLINICAL_REVIEW", caution: "laterality per patient", verified: "2026-12-22 ICD-10-CM 2027" },
  "Orbital Granulomatosis with Polyangiitis":
    { icd10: "M31.30", label: "Granulomatosis with polyangiitis without renal involvement", laterality: "n/a", status: "NEEDS_CLINICAL_REVIEW", caution: "M31.31 if the kidneys are involved", verified: "2026-12-22 ICD-10-CM 2027" },
  "Lacrimal Gland Pleomorphic Adenoma":
    { icd10: "D31.50", label: "Benign neoplasm of unspecified lacrimal gland and duct", laterality: "n/a", status: "NEEDS_CLINICAL_REVIEW", caution: "laterality per patient", verified: "2026-12-22 ICD-10-CM 2027" },
  "Lacrimal Gland Adenoid Cystic Carcinoma":
    { icd10: "C69.50", label: "Malignant neoplasm of unspecified lacrimal gland and duct", laterality: "n/a", status: "NEEDS_CLINICAL_REVIEW", caution: "laterality per patient", verified: "2026-12-22 ICD-10-CM 2027" },
  "Sarcoid Dacryoadenitis":
    { icd10: "D86.89", label: "Sarcoidosis of other sites", laterality: "n/a", status: "NEEDS_CLINICAL_REVIEW", caution: "dacryoadenitis H04.0- may be added", verified: "2026-12-22 ICD-10-CM 2027" },
  "Orbital Apex Syndrome":
    { icd10: "H05.89", label: "Other disorders of orbit", laterality: "n/a", status: "NEEDS_CLINICAL_REVIEW", caution: "no dedicated code; code the cause (infection, inflammation, tumour) as well", verified: "2026-12-22 ICD-10-CM 2027" },
  "Superior Orbital Fissure Syndrome":
    { icd10: "H05.89", label: "Other disorders of orbit", laterality: "n/a", status: "NEEDS_CLINICAL_REVIEW", caution: "no dedicated code; code the cause as well", verified: "2026-12-22 ICD-10-CM 2027" },
  "Silent Sinus Syndrome":
    { icd10: "H05.409", label: "Unspecified enophthalmos, unspecified eye", laterality: "unspecified", status: "NEEDS_CLINICAL_REVIEW", caution: "the maxillary sinus disorder (J34.89) may be added", verified: "2026-12-22 ICD-10-CM 2027" },
  "Medial Orbital Wall Fracture":
    { icd10: "S02.839A", label: "Fracture of medial orbital wall, unspecified side, initial encounter", laterality: "unspecified", status: "NEEDS_CLINICAL_REVIEW", caution: "side and encounter per patient", verified: "2026-12-22 ICD-10-CM 2027" },
  "Orbital Emphysema (Post-traumatic)":
    { icd10: "T79.7XXA", label: "Traumatic subcutaneous emphysema, initial encounter", laterality: "n/a", status: "NEEDS_CLINICAL_REVIEW", caution: "code the fracture as well", verified: "2026-12-22 ICD-10-CM 2027" },
  "Orbital Foreign Body":
    { icd10: "S05.40XA", label: "Penetrating wound of orbit with or without foreign body, unspecified eye, initial encounter", laterality: "unspecified", status: "NEEDS_CLINICAL_REVIEW", caution: "retained old foreign body: H05.5-", verified: "2026-12-22 ICD-10-CM 2027" },
  "Sphenoid Wing Meningioma":
    { icd10: "D32.0", label: "Benign neoplasm of cerebral meninges", laterality: "n/a", status: "NEEDS_CLINICAL_REVIEW", verified: "2026-12-22 ICD-10-CM 2027" },
  "Optic Nerve Sheath Meningioma":
    { icd10: "D32.9", label: "Benign neoplasm of meninges, unspecified", laterality: "n/a", status: "NEEDS_CLINICAL_REVIEW", caution: "judgment call; no optic-nerve-sheath code", verified: "2026-12-22 ICD-10-CM 2027" },
  "Orbital Plexiform Neurofibroma":
    { icd10: "Q85.01", label: "Neurofibromatosis, type 1", laterality: "n/a", status: "NEEDS_CLINICAL_REVIEW", verified: "2026-12-22 ICD-10-CM 2027" },
  /* Surface & Lids */
  "Dacryops (Lacrimal Ductule Cyst)":
    { icd10: "H04.119", label: "Dacryops of unspecified lacrimal gland", laterality: "n/a", status: "NEEDS_CLINICAL_REVIEW", caution: "laterality per patient", verified: "2026-12-22 ICD-10-CM 2027" },
  /* Neuro-Ophthalmic */
  "Orbital Metastatic Neuroblastoma":
    { icd10: "C79.51", label: "Secondary malignant neoplasm of bone", laterality: "n/a", status: "NEEDS_CLINICAL_REVIEW", caution: "neuroblastoma usually spreads to the orbital bones, which the Table of Neoplasms codes C79.51; a soft-tissue deposit is C79.49. Code the primary neuroblastoma as well. Corrected 2026-12-22 from C79.89", verified: "2026-12-22 ICD-10-CM 2027" },
  /* Surface & Lids */
  "Subconjunctival Orbital Fat Prolapse":
    { icd10: "H05.89", label: "Other disorders of orbit", laterality: "n/a", status: "NEEDS_CLINICAL_REVIEW", caution: "no dedicated code", verified: "2026-12-22 ICD-10-CM 2027" },
  /* Cornea */
  "Herpes Simplex Stromal Keratitis (Immune / Necrotizing)":
    { icd10: "B00.52", label: "Herpesviral keratitis", laterality: "n/a", status: "NEEDS_CLINICAL_REVIEW", verified: "2026-12-22 ICD-10-CM 2027" },
  "Herpes Simplex Endotheliitis (Disciform Keratitis)":
    { icd10: "B00.52", label: "Herpesviral keratitis", laterality: "n/a", status: "NEEDS_CLINICAL_REVIEW", verified: "2026-12-22 ICD-10-CM 2027" },
  "Microsporidial Keratoconjunctivitis":
    { icd10: "B60.8", label: "Other specified protozoal diseases", laterality: "n/a", status: "NEEDS_CLINICAL_REVIEW", caution: "ICD-10-CM indexes non-intestinal microsporidiosis here; keratitis H16.- may be added", verified: "2026-12-22 ICD-10-CM 2027" },
  "Pythium Keratitis":
    { icd10: "B48.8", label: "Other specified mycoses", laterality: "n/a", status: "NEEDS_CLINICAL_REVIEW", caution: "Pythium is an oomycete, coded with mycoses; keratitis H16.- may be added", verified: "2026-12-22 ICD-10-CM 2027" },
  "Nocardia Keratitis":
    { icd10: "A43.8", label: "Other forms of nocardiosis", laterality: "n/a", status: "NEEDS_CLINICAL_REVIEW", caution: "keratitis H16.- may be added", verified: "2026-12-22 ICD-10-CM 2027" },
  "Infectious Crystalline Keratopathy":
    { icd10: "H16.8", label: "Other keratitis", laterality: "n/a", status: "NEEDS_CLINICAL_REVIEW", verified: "2026-12-22 ICD-10-CM 2027" },
  "Topical Anaesthetic Abuse Keratopathy":
    { icd10: "H16.8", label: "Other keratitis", laterality: "n/a", status: "NEEDS_CLINICAL_REVIEW", caution: "add the drug's adverse-effect or abuse code", verified: "2026-12-22 ICD-10-CM 2027" },
  "Reis-B\u00fccklers Corneal Dystrophy":
    { icd10: "H18.599", label: "Other hereditary corneal dystrophies, unspecified eye", laterality: "unspecified", status: "NEEDS_CLINICAL_REVIEW", verified: "2026-12-22 ICD-10-CM 2027" },
  "Thiel-Behnke Corneal Dystrophy":
    { icd10: "H18.599", label: "Other hereditary corneal dystrophies, unspecified eye", laterality: "unspecified", status: "NEEDS_CLINICAL_REVIEW", verified: "2026-12-22 ICD-10-CM 2027" },
  "Avellino Corneal Dystrophy (Granular Type 2)":
    { icd10: "H18.539", label: "Granular corneal dystrophy, unspecified eye", laterality: "unspecified", status: "NEEDS_CLINICAL_REVIEW", verified: "2026-12-22 ICD-10-CM 2027" },
  "Fleck Corneal Dystrophy":
    { icd10: "H18.599", label: "Other hereditary corneal dystrophies, unspecified eye", laterality: "unspecified", status: "NEEDS_CLINICAL_REVIEW", verified: "2026-12-22 ICD-10-CM 2027" },
  "Posterior Crocodile Shagreen (incl. Central Cloudy Dystrophy)":
    { icd10: "H18.49", label: "Other corneal degeneration", laterality: "n/a", status: "NEEDS_CLINICAL_REVIEW", caution: "central cloudy dystrophy of Fran\u00e7ois could go to H18.599", verified: "2026-12-22 ICD-10-CM 2027" },
  "Anterior Crocodile Shagreen":
    { icd10: "H18.49", label: "Other corneal degeneration", laterality: "n/a", status: "NEEDS_CLINICAL_REVIEW", verified: "2026-12-22 ICD-10-CM 2027" },
  "Cornea Farinata":
    { icd10: "H18.49", label: "Other corneal degeneration", laterality: "n/a", status: "NEEDS_CLINICAL_REVIEW", verified: "2026-12-22 ICD-10-CM 2027" },
  "Polymorphic Amyloid Degeneration":
    { icd10: "H18.49", label: "Other corneal degeneration", laterality: "n/a", status: "NEEDS_CLINICAL_REVIEW", verified: "2026-12-22 ICD-10-CM 2027" },
  "Lipid Keratopathy":
    { icd10: "H18.49", label: "Other corneal degeneration", laterality: "n/a", status: "NEEDS_CLINICAL_REVIEW", verified: "2026-12-22 ICD-10-CM 2027" },
  "Kayser-Fleischer Ring (Wilson Disease)":
    { icd10: "H18.049", label: "Kayser-Fleischer ring, unspecified eye", laterality: "unspecified", status: "NEEDS_CLINICAL_REVIEW", caution: "code Wilson disease (E83.01) as well", verified: "2026-12-22 ICD-10-CM 2027" },
  "Cystinosis (Corneal Crystals)":
    { icd10: "E72.04", label: "Cystinosis", laterality: "n/a", status: "NEEDS_CLINICAL_REVIEW", verified: "2026-12-22 ICD-10-CM 2027" },
  "Fabry Disease (Cornea Verticillata)":
    { icd10: "E75.21", label: "Fabry (-Anderson) disease", laterality: "n/a", status: "NEEDS_CLINICAL_REVIEW", verified: "2026-12-22 ICD-10-CM 2027" },
  "Mucopolysaccharidosis (Corneal Clouding)":
    { icd10: "E76.3", label: "Mucopolysaccharidosis, unspecified", laterality: "n/a", status: "NEEDS_CLINICAL_REVIEW", caution: "type-specific codes E76.0- to E76.2- if known", verified: "2026-12-22 ICD-10-CM 2027" },
  "Corneal Haze after PRK":
    { icd10: "H17.89", label: "Other corneal scars and opacities", laterality: "n/a", status: "NEEDS_CLINICAL_REVIEW", verified: "2026-12-22 ICD-10-CM 2027" },
  "Diffuse Lamellar Keratitis (after LASIK)":
    { icd10: "H16.8", label: "Other keratitis", laterality: "n/a", status: "NEEDS_CLINICAL_REVIEW", caution: "a postprocedural complication code may be added", verified: "2026-12-22 ICD-10-CM 2027" },
  "Epithelial Ingrowth after LASIK":
    { icd10: "H18.899", label: "Other specified disorders of cornea, unspecified eye", laterality: "unspecified", status: "NEEDS_CLINICAL_REVIEW", verified: "2026-12-22 ICD-10-CM 2027" },
  "LASIK Flap Striae / Dislocation":
    { icd10: "H18.899", label: "Other specified disorders of cornea, unspecified eye", laterality: "unspecified", status: "NEEDS_CLINICAL_REVIEW", verified: "2026-12-22 ICD-10-CM 2027" },
  "Pressure-Induced Stromal Keratitis (after LASIK)":
    { icd10: "H18.899", label: "Other specified disorders of cornea, unspecified eye", laterality: "unspecified", status: "NEEDS_CLINICAL_REVIEW", caution: "code the steroid-induced pressure rise (H40.6-) as well", verified: "2026-12-22 ICD-10-CM 2027" },
  "Corneal Neuropathic Pain":
    { icd10: "H18.899", label: "Other specified disorders of cornea, unspecified eye", laterality: "unspecified", status: "NEEDS_CLINICAL_REVIEW", caution: "no dedicated code; judgment call", verified: "2026-12-22 ICD-10-CM 2027" },
  "Endothelial Keratoplasty Graft Detachment (DMEK / DSEK)":
    { icd10: "T86.8489", label: "Other complications of corneal transplant, unspecified eye", laterality: "unspecified", status: "NEEDS_CLINICAL_REVIEW", caution: "laterality per patient", verified: "2026-12-22 ICD-10-CM 2027" },
  "Corneal Graft Failure (Non-Rejection Endothelial Failure)":
    { icd10: "T86.8419", label: "Corneal transplant failure, unspecified eye", laterality: "unspecified", status: "NEEDS_CLINICAL_REVIEW", caution: "laterality per patient; rejection is T86.840-", verified: "2026-12-22 ICD-10-CM 2027" },
  "Megalocornea":
    { icd10: "Q13.4", label: "Other congenital corneal malformations", laterality: "n/a", status: "NEEDS_CLINICAL_REVIEW", caution: "with glaucoma: Q15.0", verified: "2026-12-22 ICD-10-CM 2027" },
  "Microcornea":
    { icd10: "Q13.4", label: "Other congenital corneal malformations", laterality: "n/a", status: "NEEDS_CLINICAL_REVIEW", verified: "2026-12-22 ICD-10-CM 2027" },
  "Sclerocornea":
    { icd10: "Q13.4", label: "Other congenital corneal malformations", laterality: "n/a", status: "NEEDS_CLINICAL_REVIEW", verified: "2026-12-22 ICD-10-CM 2027" },
  "Posterior Keratoconus":
    { icd10: "Q13.4", label: "Other congenital corneal malformations", laterality: "n/a", status: "NEEDS_CLINICAL_REVIEW", verified: "2026-12-22 ICD-10-CM 2027" },
  "Brittle Cornea Syndrome":
    { icd10: "Q13.4", label: "Other congenital corneal malformations", laterality: "n/a", status: "NEEDS_CLINICAL_REVIEW", caution: "judgment call; systemic connective-tissue features may be coded additionally", verified: "2026-12-22 ICD-10-CM 2027" },
  "Corneal Perforation (Non-traumatic)":
    { icd10: "H16.079", label: "Perforated corneal ulcer, unspecified eye", laterality: "unspecified", status: "NEEDS_CLINICAL_REVIEW", caution: "laterality per patient", verified: "2026-12-22 ICD-10-CM 2027" },
  "White Limbal Girdle of Vogt":
    { icd10: "H18.49", label: "Other corneal degeneration", laterality: "n/a", status: "NEEDS_CLINICAL_REVIEW", verified: "2026-12-22 ICD-10-CM 2027" },
  "Brown-McLean Syndrome":
    { icd10: "H18.239", label: "Secondary corneal edema, unspecified eye", laterality: "unspecified", status: "NEEDS_CLINICAL_REVIEW", verified: "2026-12-22 ICD-10-CM 2027" },
  "Furrow Degeneration":
    { icd10: "H18.469", label: "Peripheral corneal degeneration, unspecified eye", laterality: "unspecified", status: "NEEDS_CLINICAL_REVIEW", verified: "2026-12-22 ICD-10-CM 2027" },
  "Adenoviral Subepithelial Infiltrates (EKC)":
    { icd10: "B30.0", label: "Keratoconjunctivitis due to adenovirus", laterality: "n/a", status: "NEEDS_CLINICAL_REVIEW", verified: "2026-12-22 ICD-10-CM 2027" },
  /* Surface & Lids */
  "Pharyngoconjunctival Fever":
    { icd10: "B30.2", label: "Viral pharyngoconjunctivitis", laterality: "n/a", status: "NEEDS_CLINICAL_REVIEW", verified: "2026-12-22 ICD-10-CM 2027" },
  "Acute Haemorrhagic Conjunctivitis (Enteroviral)":
    { icd10: "B30.3", label: "Acute epidemic hemorrhagic conjunctivitis (enteroviral)", laterality: "n/a", status: "NEEDS_CLINICAL_REVIEW", verified: "2026-12-22 ICD-10-CM 2027" },
  "Hyperacute Gonococcal Conjunctivitis":
    { icd10: "A54.31", label: "Gonococcal conjunctivitis", laterality: "n/a", status: "NEEDS_CLINICAL_REVIEW", verified: "2026-12-22 ICD-10-CM 2027" },
  "Membranous / Pseudomembranous Conjunctivitis":
    { icd10: "H10.229", label: "Pseudomembranous conjunctivitis, unspecified eye", laterality: "unspecified", status: "NEEDS_CLINICAL_REVIEW", caution: "code the cause as well", verified: "2026-12-22 ICD-10-CM 2027" },
  "Parinaud Oculoglandular Syndrome":
    { icd10: "H10.89", label: "Other conjunctivitis", laterality: "n/a", status: "NEEDS_CLINICAL_REVIEW", caution: "if cat-scratch (Bartonella) is confirmed, code A28.1 as well", verified: "2026-12-22 ICD-10-CM 2027" },
  "Conjunctival Papilloma":
    { icd10: "D31.00", label: "Benign neoplasm of unspecified conjunctiva", laterality: "n/a", status: "NEEDS_CLINICAL_REVIEW", verified: "2026-12-22 ICD-10-CM 2027" },
  "Primary Acquired Melanosis (Conjunctiva)":
    { icd10: "H11.139", label: "Conjunctival pigmentations, unspecified eye", laterality: "unspecified", status: "NEEDS_CLINICAL_REVIEW", caution: "PAM with atypia may be coded as melanoma in situ (D03.8) by clinical judgment", verified: "2026-12-22 ICD-10-CM 2027" },
  "Complexion-Associated (Racial) Melanosis":
    { icd10: "H11.139", label: "Conjunctival pigmentations, unspecified eye", laterality: "unspecified", status: "NEEDS_CLINICAL_REVIEW", verified: "2026-12-22 ICD-10-CM 2027" },
  "Conjunctival Kaposi Sarcoma":
    { icd10: "C46.7", label: "Kaposi's sarcoma of other sites", laterality: "n/a", status: "NEEDS_CLINICAL_REVIEW", caution: "code HIV disease (B20) as well when present", verified: "2026-12-22 ICD-10-CM 2027" },
  "Conjunctival Amyloidosis":
    { icd10: "E85.4", label: "Organ-limited amyloidosis", laterality: "n/a", status: "NEEDS_CLINICAL_REVIEW", verified: "2026-12-22 ICD-10-CM 2027" },
  "Conjunctival Lymphangiectasia":
    { icd10: "H11.89", label: "Other specified disorders of conjunctiva", laterality: "n/a", status: "NEEDS_CLINICAL_REVIEW", verified: "2026-12-22 ICD-10-CM 2027" },
  "Pseudopterygium":
    { icd10: "H11.819", label: "Pseudopterygium of conjunctiva, unspecified eye", laterality: "unspecified", status: "NEEDS_CLINICAL_REVIEW", verified: "2026-12-22 ICD-10-CM 2027" },
  "Lid Wiper Epitheliopathy":
    { icd10: "H11.89", label: "Other specified disorders of conjunctiva", laterality: "n/a", status: "NEEDS_CLINICAL_REVIEW", caution: "no dedicated code", verified: "2026-12-22 ICD-10-CM 2027" },
  "Sjogren Syndrome Dry Eye":
    { icd10: "M35.01", label: "Sjogren syndrome with keratoconjunctivitis", laterality: "n/a", status: "NEEDS_CLINICAL_REVIEW", caution: "add a dry eye code if needed", verified: "2026-12-22 ICD-10-CM 2027" },
  "Ocular Graft-versus-Host Disease":
    { icd10: "D89.811", label: "Chronic graft-versus-host disease", laterality: "n/a", status: "NEEDS_CLINICAL_REVIEW", caution: "acute GVHD is D89.810", verified: "2026-12-22 ICD-10-CM 2027" },
  "Mucus Fishing Syndrome":
    { icd10: "H11.89", label: "Other specified disorders of conjunctiva", laterality: "n/a", status: "NEEDS_CLINICAL_REVIEW", caution: "no dedicated code", verified: "2026-12-22 ICD-10-CM 2027" },
  "Pingueculitis":
    { icd10: "H11.159", label: "Pinguecula, unspecified eye", laterality: "unspecified", status: "NEEDS_CLINICAL_REVIEW", verified: "2026-12-22 ICD-10-CM 2027" },
  /* Cornea */
  "Contact Lens Peripheral Ulcer (CLPU)":
    { icd10: "H18.829", label: "Corneal disorder due to contact lens, unspecified eye", laterality: "unspecified", status: "NEEDS_CLINICAL_REVIEW", verified: "2026-12-22 ICD-10-CM 2027" },
  "Contact Lens Sterile Infiltrative Keratitis":
    { icd10: "H18.829", label: "Corneal disorder due to contact lens, unspecified eye", laterality: "unspecified", status: "NEEDS_CLINICAL_REVIEW", verified: "2026-12-22 ICD-10-CM 2027" },
  "Solution-Induced Corneal Staining":
    { icd10: "H18.829", label: "Corneal disorder due to contact lens, unspecified eye", laterality: "unspecified", status: "NEEDS_CLINICAL_REVIEW", verified: "2026-12-22 ICD-10-CM 2027" },
  "Tight Lens Syndrome":
    { icd10: "H18.829", label: "Corneal disorder due to contact lens, unspecified eye", laterality: "unspecified", status: "NEEDS_CLINICAL_REVIEW", verified: "2026-12-22 ICD-10-CM 2027" },
  /* Surface & Lids */
  "Contact Lens Deposits (Spoilation)":
    { icd10: "H18.829", label: "Corneal disorder due to contact lens, unspecified eye", laterality: "unspecified", status: "NEEDS_CLINICAL_REVIEW", verified: "2026-12-22 ICD-10-CM 2027" },
  /* Cornea */
  "Superior Epithelial Arcuate Lesion (SEAL)":
    { icd10: "H18.829", label: "Corneal disorder due to contact lens, unspecified eye", laterality: "unspecified", status: "NEEDS_CLINICAL_REVIEW", verified: "2026-12-22 ICD-10-CM 2027" },
  "Three and Nine O'Clock Staining (RGP)":
    { icd10: "H18.829", label: "Corneal disorder due to contact lens, unspecified eye", laterality: "unspecified", status: "NEEDS_CLINICAL_REVIEW", verified: "2026-12-22 ICD-10-CM 2027" },
  /* Surface & Lids */
  "Contact Lens-Induced Ptosis":
    { icd10: "H02.409", label: "Unspecified ptosis of unspecified eyelid", laterality: "unspecified", status: "NEEDS_CLINICAL_REVIEW", caution: "no dedicated code", verified: "2026-12-22 ICD-10-CM 2027" },
  "Retained Contact Lens (Lost in Fornix)":
    { icd10: "T15.10XA", label: "Foreign body in conjunctival sac, unspecified eye, initial encounter", laterality: "unspecified", status: "NEEDS_CLINICAL_REVIEW", verified: "2026-12-22 ICD-10-CM 2027" },
  /* Glaucoma */
  "Primary Angle Closure Suspect (PACS)":
    { icd10: "H40.039", label: "Anatomical narrow angle, unspecified eye", laterality: "unspecified", status: "NEEDS_CLINICAL_REVIEW", verified: "2026-12-22 ICD-10-CM 2027" },
  "Primary Angle Closure (PAC)":
    { icd10: "H40.069", label: "Primary angle closure without glaucoma damage, unspecified eye", laterality: "unspecified", status: "NEEDS_CLINICAL_REVIEW", verified: "2026-12-22 ICD-10-CM 2027" },
  "Drug-induced Bilateral Angle Closure (Topiramate / Sulfa)":
    { icd10: "H40.60X0", label: "Glaucoma secondary to drugs, unspecified eye, stage unspecified", laterality: "unspecified", status: "NEEDS_CLINICAL_REVIEW", caution: "add the drug T code; an acute attack may be H40.21-", verified: "2026-12-22 ICD-10-CM 2027" },
  "Pseudophakic Pupillary Block":
    { icd10: "H40.89", label: "Other specified glaucoma", laterality: "n/a", status: "NEEDS_CLINICAL_REVIEW", verified: "2026-12-22 ICD-10-CM 2027" },
  "Secondary Angle Closure from Posterior Segment Causes":
    { icd10: "H40.50X0", label: "Glaucoma secondary to other eye disorders, unspecified eye, stage unspecified", laterality: "unspecified", status: "NEEDS_CLINICAL_REVIEW", caution: "code the underlying cause as well", verified: "2026-12-22 ICD-10-CM 2027" },
  "Nanophthalmos":
    { icd10: "Q11.2", label: "Microphthalmos", laterality: "n/a", status: "NEEDS_CLINICAL_REVIEW", caution: "nanophthalmos is indexed to microphthalmos", verified: "2026-12-22 ICD-10-CM 2027" },
  "Pigment Dispersion Syndrome":
    { icd10: "H21.239", label: "Degeneration of iris (pigmentary), unspecified eye", laterality: "unspecified", status: "NEEDS_CLINICAL_REVIEW", verified: "2026-12-22 ICD-10-CM 2027" },
  "Axenfeld-Rieger Syndrome":
    { icd10: "Q13.81", label: "Rieger anomaly", laterality: "n/a", status: "NEEDS_CLINICAL_REVIEW", caution: "add H40.- if glaucoma is present", verified: "2026-12-22 ICD-10-CM 2027" },
  "Sturge-Weber Syndrome Glaucoma":
    { icd10: "Q85.89", label: "Other phakomatoses, not elsewhere classified", laterality: "n/a", status: "NEEDS_CLINICAL_REVIEW", caution: "add a glaucoma code (H42 / H40.-)", verified: "2026-12-22 ICD-10-CM 2027" },
  "Glaucoma from Raised Episcleral Venous Pressure (Idiopathic)":
    { icd10: "H40.819", label: "Glaucoma with increased episcleral venous pressure, unspecified eye", laterality: "unspecified", status: "NEEDS_CLINICAL_REVIEW", verified: "2026-12-22 ICD-10-CM 2027" },
  "Iridoschisis":
    { icd10: "H21.259", label: "Iridoschisis, unspecified eye", laterality: "unspecified", status: "NEEDS_CLINICAL_REVIEW", verified: "2026-12-22 ICD-10-CM 2027" },
  "Lens Particle Glaucoma":
    { icd10: "H40.50X0", label: "Glaucoma secondary to other eye disorders, unspecified eye, stage unspecified", laterality: "unspecified", status: "NEEDS_CLINICAL_REVIEW", verified: "2026-12-22 ICD-10-CM 2027" },
  "Silicone Oil-Induced Raised IOP":
    { icd10: "H40.50X0", label: "Glaucoma secondary to other eye disorders, unspecified eye, stage unspecified", laterality: "unspecified", status: "NEEDS_CLINICAL_REVIEW", caution: "if the pressure is raised without glaucomatous damage, H40.059 ocular hypertension may fit better", verified: "2026-12-22 ICD-10-CM 2027" },
  "Raised IOP after Vitrectomy with Gas Tamponade":
    { icd10: "H40.059", label: "Ocular hypertension, unspecified eye", laterality: "unspecified", status: "NEEDS_CLINICAL_REVIEW", verified: "2026-12-22 ICD-10-CM 2027" },
  "Blebitis":
    { icd10: "H59.40", label: "Inflammation (infection) of postprocedural bleb, unspecified", laterality: "n/a", status: "NEEDS_CLINICAL_REVIEW", caution: "stages 1\u20133 are H59.41\u2013H59.43", verified: "2026-12-22 ICD-10-CM 2027" },
  "Bleb-related Endophthalmitis":
    { icd10: "H59.43", label: "Inflammation (infection) of postprocedural bleb, stage 3", laterality: "n/a", status: "NEEDS_CLINICAL_REVIEW", caution: "add H44.0- for the endophthalmitis", verified: "2026-12-22 ICD-10-CM 2027" },
  "Bleb Leak":
    { icd10: "H59.89", label: "Other postprocedural complications and disorders of eye and adnexa, NEC", laterality: "n/a", status: "NEEDS_CLINICAL_REVIEW", verified: "2026-12-22 ICD-10-CM 2027" },
  "Encapsulated Bleb (Tenon Cyst)":
    { icd10: "H59.89", label: "Other postprocedural complications and disorders of eye and adnexa, NEC", laterality: "n/a", status: "NEEDS_CLINICAL_REVIEW", verified: "2026-12-22 ICD-10-CM 2027" },
  "Overfiltration after Trabeculectomy":
    { icd10: "H44.40", label: "Unspecified hypotony of eye", laterality: "n/a", status: "NEEDS_CLINICAL_REVIEW", verified: "2026-12-22 ICD-10-CM 2027" },
  "Glaucoma Drainage Device Tube Exposure":
    { icd10: "T85.398A", label: "Other mechanical complication of other ocular prosthetic devices, implants and grafts, initial encounter", laterality: "n/a", status: "NEEDS_CLINICAL_REVIEW", verified: "2026-12-22 ICD-10-CM 2027" },
  "Prostaglandin-associated Periorbitopathy":
    { icd10: "H05.89", label: "Other disorders of orbit", laterality: "n/a", status: "NEEDS_CLINICAL_REVIEW", caution: "add the drug adverse-effect T code", verified: "2026-12-22 ICD-10-CM 2027" },
  "Brimonidine Allergic Conjunctivitis":
    { icd10: "H10.45", label: "Other chronic allergic conjunctivitis", laterality: "n/a", status: "NEEDS_CLINICAL_REVIEW", caution: "add the drug adverse-effect T code", verified: "2026-12-22 ICD-10-CM 2027" },
  "Epithelial Downgrowth":
    { icd10: "H21.89", label: "Other specified disorders of iris and ciliary body", laterality: "n/a", status: "NEEDS_CLINICAL_REVIEW", caution: "no dedicated code; a postprocedural code (H59.89) is an alternative", verified: "2026-12-22 ICD-10-CM 2027" },
  "Cyclodialysis Cleft":
    { icd10: "H21.89", label: "Other specified disorders of iris and ciliary body", laterality: "n/a", status: "NEEDS_CLINICAL_REVIEW", caution: "if traumatic, an injury code may apply", verified: "2026-12-22 ICD-10-CM 2027" },
  "Uveitic Pupillary Block (Iris Bombe)":
    { icd10: "H21.40", label: "Pupillary membranes, unspecified eye", laterality: "unspecified", status: "NEEDS_CLINICAL_REVIEW", caution: "iris bombe is an inclusion term here; add H40.40X- if glaucoma is present", verified: "2026-12-22 ICD-10-CM 2027" },
  "Iridociliary Cysts (Pseudoplateau Iris)":
    { icd10: "H21.309", label: "Idiopathic cysts of iris, ciliary body or anterior chamber, unspecified eye", laterality: "unspecified", status: "NEEDS_CLINICAL_REVIEW", verified: "2026-12-22 ICD-10-CM 2027" },
  "Congenital Ectropion Uveae":
    { icd10: "Q13.2", label: "Other congenital malformations of iris", laterality: "n/a", status: "NEEDS_CLINICAL_REVIEW", verified: "2026-12-22 ICD-10-CM 2027" },
  "Overhanging Bleb (Bleb Dysesthesia)":
    { icd10: "H59.89", label: "Other postprocedural complications and disorders of eye and adnexa, NEC", laterality: "n/a", status: "NEEDS_CLINICAL_REVIEW", verified: "2026-12-22 ICD-10-CM 2027" },
  /* Lens */
  "Cerulean (Blue-dot) Cataract":
    { icd10: "Q12.0", label: "Congenital cataract", laterality: "n/a", status: "NEEDS_CLINICAL_REVIEW", verified: "2026-12-22 ICD-10-CM 2027" },
  "Lamellar (Zonular) Cataract":
    { icd10: "Q12.0", label: "Congenital cataract", laterality: "n/a", status: "NEEDS_CLINICAL_REVIEW", verified: "2026-12-22 ICD-10-CM 2027" },
  "Sutural Cataract":
    { icd10: "Q12.0", label: "Congenital cataract", laterality: "n/a", status: "NEEDS_CLINICAL_REVIEW", verified: "2026-12-22 ICD-10-CM 2027" },
  "Electrical Injury Cataract":
    { icd10: "H26.109", label: "Unspecified traumatic cataract, unspecified eye", laterality: "unspecified", status: "NEEDS_CLINICAL_REVIEW", caution: "add the external-cause code for the electric current", verified: "2026-12-22 ICD-10-CM 2027" },
  "Radiation Cataract":
    { icd10: "H26.8", label: "Other specified cataract", laterality: "n/a", status: "NEEDS_CLINICAL_REVIEW", caution: "add the radiation external-cause code", verified: "2026-12-22 ICD-10-CM 2027" },
  "Galactosaemia Oil-droplet Cataract":
    { icd10: "E74.21", label: "Galactosemia", laterality: "n/a", status: "NEEDS_CLINICAL_REVIEW", caution: "add a cataract code (H28 is a manifestation code) as required", verified: "2026-12-22 ICD-10-CM 2027" },
  "Wilson Disease Sunflower Cataract":
    { icd10: "E83.01", label: "Wilson's disease", laterality: "n/a", status: "NEEDS_CLINICAL_REVIEW", verified: "2026-12-22 ICD-10-CM 2027" },
  "Ectopia Lentis (Homocystinuria)":
    { icd10: "E72.11", label: "Homocystinuria", laterality: "n/a", status: "NEEDS_CLINICAL_REVIEW", caution: "add H27.1- dislocation of lens", verified: "2026-12-22 ICD-10-CM 2027" },
  "Lens Coloboma":
    { icd10: "Q12.2", label: "Coloboma of lens", laterality: "n/a", status: "NEEDS_CLINICAL_REVIEW", verified: "2026-12-22 ICD-10-CM 2027" },
  "Posterior Lenticonus":
    { icd10: "Q12.8", label: "Other congenital lens malformations", laterality: "n/a", status: "NEEDS_CLINICAL_REVIEW", verified: "2026-12-22 ICD-10-CM 2027" },
  "Atopic Cataract":
    { icd10: "H26.8", label: "Other specified cataract", laterality: "n/a", status: "NEEDS_CLINICAL_REVIEW", caution: "add the atopic dermatitis code (L20.-)", verified: "2026-12-22 ICD-10-CM 2027" },
  "Capsular Block Syndrome":
    { icd10: "H59.89", label: "Other postprocedural complications and disorders of eye and adnexa, NEC", laterality: "n/a", status: "NEEDS_CLINICAL_REVIEW", caution: "no dedicated code", verified: "2026-12-22 ICD-10-CM 2027" },
  "Anterior Capsule Contraction (Phimosis)":
    { icd10: "H26.499", label: "Other secondary cataract, unspecified eye", laterality: "unspecified", status: "NEEDS_CLINICAL_REVIEW", caution: "T85.29XA is an alternative", verified: "2026-12-22 ICD-10-CM 2027" },
  "IOL Opacification (Calcification)":
    { icd10: "T85.29XA", label: "Other mechanical complication of intraocular lens, initial encounter", laterality: "n/a", status: "NEEDS_CLINICAL_REVIEW", verified: "2026-12-22 ICD-10-CM 2027" },
  "Negative Dysphotopsia":
    { icd10: "H53.19", label: "Other subjective visual disturbances", laterality: "n/a", status: "NEEDS_CLINICAL_REVIEW", verified: "2026-12-22 ICD-10-CM 2027" },
  "Positive Dysphotopsia":
    { icd10: "H53.19", label: "Other subjective visual disturbances", laterality: "n/a", status: "NEEDS_CLINICAL_REVIEW", verified: "2026-12-22 ICD-10-CM 2027" },
  "Multifocal IOL Intolerance":
    { icd10: "H53.19", label: "Other subjective visual disturbances", laterality: "n/a", status: "NEEDS_CLINICAL_REVIEW", caution: "no dedicated code", verified: "2026-12-22 ICD-10-CM 2027" },
  /* Retina */
  "Pseudophakic Cystoid Macular Oedema (Irvine-Gass)":
    { icd10: "H59.039", label: "Cystoid macular edema following cataract surgery, unspecified eye", laterality: "unspecified", status: "NEEDS_CLINICAL_REVIEW", verified: "2026-12-22 ICD-10-CM 2027" },
  /* Lens */
  "Retained Lens Fragment after Cataract Surgery":
    { icd10: "H59.029", label: "Cataract (lens) fragments in eye following cataract surgery, unspecified eye", laterality: "unspecified", status: "NEEDS_CLINICAL_REVIEW", verified: "2026-12-22 ICD-10-CM 2027" },
  /* Cornea */
  "Wound Leak after Cataract Surgery":
    { icd10: "H59.89", label: "Other postprocedural complications and disorders of eye and adnexa, NEC", laterality: "n/a", status: "NEEDS_CLINICAL_REVIEW", verified: "2026-12-22 ICD-10-CM 2027" },
  /* Lens */
  "Iris Prolapse after Cataract Surgery":
    { icd10: "H59.89", label: "Other postprocedural complications and disorders of eye and adnexa, NEC", laterality: "n/a", status: "NEEDS_CLINICAL_REVIEW", caution: "H21.89 is an alternative", verified: "2026-12-22 ICD-10-CM 2027" },
  /* Cornea */
  "Descemet Membrane Detachment":
    { icd10: "H18.30", label: "Unspecified corneal membrane change", laterality: "n/a", status: "NEEDS_CLINICAL_REVIEW", caution: "no dedicated code", verified: "2026-12-22 ICD-10-CM 2027" },
  "Early Post-operative Corneal Oedema (Striate Keratopathy)":
    { icd10: "H18.239", label: "Secondary corneal edema, unspecified eye", laterality: "unspecified", status: "NEEDS_CLINICAL_REVIEW", verified: "2026-12-22 ICD-10-CM 2027" },
  /* Glaucoma */
  "Early Post-operative IOP Rise (Retained Viscoelastic)":
    { icd10: "H40.059", label: "Ocular hypertension, unspecified eye", laterality: "unspecified", status: "NEEDS_CLINICAL_REVIEW", verified: "2026-12-22 ICD-10-CM 2027" },
  /* Lens */
  "Vitreous in Anterior Chamber after Capsule Rupture":
    { icd10: "H43.00", label: "Vitreous prolapse, unspecified eye", laterality: "unspecified", status: "NEEDS_CLINICAL_REVIEW", verified: "2026-12-22 ICD-10-CM 2027" },
  /* Anterior / Uveitis */
  "Silicone Oil in Anterior Chamber":
    { icd10: "H59.89", label: "Other postprocedural complications and disorders of eye and adnexa, NEC", laterality: "n/a", status: "NEEDS_CLINICAL_REVIEW", verified: "2026-12-22 ICD-10-CM 2027" },
  /* Lens */
  "Intraocular Lens Decentration / Tilt":
    { icd10: "T85.22XA", label: "Displacement of intraocular lens, initial encounter", laterality: "n/a", status: "NEEDS_CLINICAL_REVIEW", verified: "2026-12-22 ICD-10-CM 2027" },
  /* Anterior / Uveitis */
  "Tubercular Serpiginous-like Choroiditis":
    { icd10: "A18.53", label: "Tuberculous chorioretinitis", laterality: "n/a", status: "NEEDS_CLINICAL_REVIEW", verified: "2026-12-22 ICD-10-CM 2027" },
  "Choroidal Tuberculoma":
    { icd10: "A18.53", label: "Tuberculous chorioretinitis", laterality: "n/a", status: "NEEDS_CLINICAL_REVIEW", verified: "2026-12-22 ICD-10-CM 2027" },
  "Choroidal Tubercles (Disseminated Tuberculosis)":
    { icd10: "A18.53", label: "Tuberculous chorioretinitis", laterality: "n/a", status: "NEEDS_CLINICAL_REVIEW", caution: "code miliary tuberculosis (A19.-) as well", verified: "2026-12-22 ICD-10-CM 2027" },
  "Tubercular Anterior Uveitis (Granulomatous)":
    { icd10: "A18.54", label: "Tuberculous iridocyclitis", laterality: "n/a", status: "NEEDS_CLINICAL_REVIEW", verified: "2026-12-22 ICD-10-CM 2027" },
  "Ocular Cysticercosis (Intraocular)":
    { icd10: "B69.1", label: "Cysticercosis of eye", laterality: "n/a", status: "NEEDS_CLINICAL_REVIEW", verified: "2026-12-22 ICD-10-CM 2027" },
  "Diffuse Unilateral Subacute Neuroretinitis (DUSN)":
    { icd10: "H30.899", label: "Other chorioretinal inflammations, unspecified eye", laterality: "unspecified", status: "NEEDS_CLINICAL_REVIEW", caution: "add the nematode infection code if identified", verified: "2026-12-22 ICD-10-CM 2027" },
  "Intraocular Gnathostomiasis (Live Worm in the Eye)":
    { icd10: "B83.1", label: "Gnathostomiasis", laterality: "n/a", status: "NEEDS_CLINICAL_REVIEW", verified: "2026-12-22 ICD-10-CM 2027" },
  "Ophthalmomyiasis Interna":
    { icd10: "B87.2", label: "Ocular myiasis", laterality: "n/a", status: "NEEDS_CLINICAL_REVIEW", verified: "2026-12-22 ICD-10-CM 2027" },
  "Endogenous Bacterial Endophthalmitis":
    { icd10: "H44.009", label: "Unspecified purulent endophthalmitis, unspecified eye", laterality: "unspecified", status: "NEEDS_CLINICAL_REVIEW", caution: "add the organism and the source infection", verified: "2026-12-22 ICD-10-CM 2027" },
  "Endogenous Fungal (Candida) Endophthalmitis":
    { icd10: "B37.89", label: "Other sites of candidiasis", laterality: "n/a", status: "NEEDS_CLINICAL_REVIEW", caution: "add H44.00- for the endophthalmitis", verified: "2026-12-22 ICD-10-CM 2027" },
  "Exogenous Fungal Endophthalmitis (After Plant or Soil Injury)":
    { icd10: "H44.009", label: "Unspecified purulent endophthalmitis, unspecified eye", laterality: "unspecified", status: "NEEDS_CLINICAL_REVIEW", caution: "add the fungal infection code and the injury code", verified: "2026-12-22 ICD-10-CM 2027" },
  "Chronic Postoperative Endophthalmitis (Cutibacterium)":
    { icd10: "H44.19", label: "Other endophthalmitis", laterality: "n/a", status: "NEEDS_CLINICAL_REVIEW", caution: "add T81.4- infection following a procedure", verified: "2026-12-22 ICD-10-CM 2027" },
  "Progressive Outer Retinal Necrosis (PORN)":
    { icd10: "B02.39", label: "Other herpes zoster eye disease", laterality: "n/a", status: "NEEDS_CLINICAL_REVIEW", caution: "code HIV disease (B20) as well", verified: "2026-12-22 ICD-10-CM 2027" },
  "Cytomegalovirus Anterior Uveitis / Endotheliitis":
    { icd10: "B25.8", label: "Other cytomegaloviral diseases", laterality: "n/a", status: "NEEDS_CLINICAL_REVIEW", caution: "add H20.- for the uveitis", verified: "2026-12-22 ICD-10-CM 2027" },
  "Post-fever Retinitis (Rickettsial, Typhoid, Chikungunya)":
    { icd10: "H30.90", label: "Unspecified chorioretinal inflammation, unspecified eye", laterality: "unspecified", status: "NEEDS_CLINICAL_REVIEW", caution: "code the fever's cause as well", verified: "2026-12-22 ICD-10-CM 2027" },
  "Dengue Maculopathy":
    { icd10: "A90", label: "Dengue fever [classical dengue]", laterality: "n/a", status: "NEEDS_CLINICAL_REVIEW", caution: "severe dengue is A91; add a macular code if needed", verified: "2026-12-22 ICD-10-CM 2027" },
  "Leptospiral Uveitis":
    { icd10: "A27.9", label: "Leptospirosis, unspecified", laterality: "n/a", status: "NEEDS_CLINICAL_REVIEW", caution: "add H20.- for the uveitis", verified: "2026-12-22 ICD-10-CM 2027" },
  "Malarial Retinopathy":
    { icd10: "B50.0", label: "Plasmodium falciparum malaria with cerebral complications", laterality: "n/a", status: "NEEDS_CLINICAL_REVIEW", verified: "2026-12-22 ICD-10-CM 2027" },
  "Ocular Onchocerciasis (River Blindness)":
    { icd10: "B73.09", label: "Onchocerciasis with other eye involvement", laterality: "n/a", status: "NEEDS_CLINICAL_REVIEW", caution: "B73.01 or B73.02 if endophthalmitis or glaucoma", verified: "2026-12-22 ICD-10-CM 2027" },
  "Ocular Leprosy (Hansen Disease)":
    { icd10: "A30.9", label: "Leprosy, unspecified", laterality: "n/a", status: "NEEDS_CLINICAL_REVIEW", verified: "2026-12-22 ICD-10-CM 2027" },
  "West Nile Virus Chorioretinitis":
    { icd10: "A92.39", label: "West Nile virus infection with other complications", laterality: "n/a", status: "NEEDS_CLINICAL_REVIEW", verified: "2026-12-22 ICD-10-CM 2027" },
  "Immune Recovery Uveitis":
    { icd10: "H20.9", label: "Unspecified iridocyclitis", laterality: "n/a", status: "NEEDS_CLINICAL_REVIEW", caution: "code HIV disease (B20) as well", verified: "2026-12-22 ICD-10-CM 2027" },
  "Bisphosphonate-associated Uveitis / Scleritis":
    { icd10: "H20.049", label: "Secondary noninfectious iridocyclitis, unspecified eye", laterality: "unspecified", status: "NEEDS_CLINICAL_REVIEW", caution: "add the drug adverse-effect T code; scleritis is H15.-", verified: "2026-12-22 ICD-10-CM 2027" },
  "Rifabutin-associated Uveitis":
    { icd10: "H20.049", label: "Secondary noninfectious iridocyclitis, unspecified eye", laterality: "unspecified", status: "NEEDS_CLINICAL_REVIEW", caution: "add the drug adverse-effect T code", verified: "2026-12-22 ICD-10-CM 2027" },
  "Immune Checkpoint Inhibitor-associated Uveitis":
    { icd10: "H20.049", label: "Secondary noninfectious iridocyclitis, unspecified eye", laterality: "unspecified", status: "NEEDS_CLINICAL_REVIEW", caution: "add the drug adverse-effect T code", verified: "2026-12-22 ICD-10-CM 2027" },
  "Inflammatory Bowel Disease-associated Uveitis":
    { icd10: "H20.9", label: "Unspecified iridocyclitis", laterality: "n/a", status: "NEEDS_CLINICAL_REVIEW", caution: "code the bowel disease (K50.- or K51.-) as well", verified: "2026-12-22 ICD-10-CM 2027" },
  "Psoriatic Arthritis-associated Uveitis":
    { icd10: "H20.9", label: "Unspecified iridocyclitis", laterality: "n/a", status: "NEEDS_CLINICAL_REVIEW", caution: "code psoriatic arthritis (L40.5-) as well", verified: "2026-12-22 ICD-10-CM 2027" },
  "Reactive Arthritis (Conjunctivitis and Uveitis)":
    { icd10: "M02.30", label: "Reiter's disease, unspecified site", laterality: "n/a", status: "NEEDS_CLINICAL_REVIEW", verified: "2026-12-22 ICD-10-CM 2027" },
  "Vitreoretinal Lymphoma (Masquerade)":
    { icd10: "C83.390", label: "Primary central nervous system lymphoma", laterality: "n/a", status: "NEEDS_CLINICAL_REVIEW", caution: "primary vitreoretinal lymphoma is a subset of primary CNS lymphoma; C83.398 if not", verified: "2026-12-22 ICD-10-CM 2027" },
  "Leukaemic Anterior Segment Infiltration (Pseudohypopyon)":
    { icd10: "C95.90", label: "Leukemia, unspecified not having achieved remission", laterality: "n/a", status: "NEEDS_CLINICAL_REVIEW", caution: "use the specific leukaemia code when known", verified: "2026-12-22 ICD-10-CM 2027" },
  "Uveitic Macular Oedema":
    { icd10: "H35.81", label: "Retinal edema", laterality: "n/a", status: "NEEDS_CLINICAL_REVIEW", caution: "code the uveitis as well", verified: "2026-12-22 ICD-10-CM 2027" },
  "Relentless Placoid Chorioretinitis":
    { icd10: "H30.899", label: "Other chorioretinal inflammations, unspecified eye", laterality: "unspecified", status: "NEEDS_CLINICAL_REVIEW", verified: "2026-12-22 ICD-10-CM 2027" },
  "Blau Syndrome (Early-onset Granulomatous Uveitis)":
    { icd10: "M04.8", label: "Other autoinflammatory syndromes", laterality: "n/a", status: "NEEDS_CLINICAL_REVIEW", caution: "add H20.- for the uveitis", verified: "2026-12-22 ICD-10-CM 2027" },
  "Acute Syphilitic Posterior Placoid Chorioretinitis (ASPPC)":
    { icd10: "A51.43", label: "Secondary syphilitic oculopathy", laterality: "n/a", status: "NEEDS_CLINICAL_REVIEW", caution: "late or neurosyphilis has other codes", verified: "2026-12-22 ICD-10-CM 2027" },
  "Necrotising Anterior Scleritis (with Inflammation)":
    { icd10: "H15.019", label: "Anterior scleritis, unspecified eye", laterality: "unspecified", status: "NEEDS_CLINICAL_REVIEW", verified: "2026-12-22 ICD-10-CM 2027" },
  "Scleromalacia Perforans":
    { icd10: "H15.059", label: "Scleromalacia perforans, unspecified eye", laterality: "unspecified", status: "NEEDS_CLINICAL_REVIEW", verified: "2026-12-22 ICD-10-CM 2027" },
  "Nodular Anterior Scleritis":
    { icd10: "H15.019", label: "Anterior scleritis, unspecified eye", laterality: "unspecified", status: "NEEDS_CLINICAL_REVIEW", verified: "2026-12-22 ICD-10-CM 2027" },
  "Nodular Episcleritis":
    { icd10: "H15.129", label: "Nodular episcleritis, unspecified eye", laterality: "unspecified", status: "NEEDS_CLINICAL_REVIEW", verified: "2026-12-22 ICD-10-CM 2027" },
  "Infectious Scleritis":
    { icd10: "H15.099", label: "Other scleritis, unspecified eye", laterality: "unspecified", status: "NEEDS_CLINICAL_REVIEW", caution: "add the organism code", verified: "2026-12-22 ICD-10-CM 2027" },
  "Surgically Induced Necrotising Scleritis":
    { icd10: "H15.099", label: "Other scleritis, unspecified eye", laterality: "unspecified", status: "NEEDS_CLINICAL_REVIEW", verified: "2026-12-22 ICD-10-CM 2027" },
  "Blue Sclera (Osteogenesis Imperfecta)":
    { icd10: "Q78.0", label: "Osteogenesis imperfecta", laterality: "n/a", status: "NEEDS_CLINICAL_REVIEW", caution: "Q13.5 blue sclera may be added", verified: "2026-12-22 ICD-10-CM 2027" },
  "Anterior Scleral Staphyloma":
    { icd10: "H15.829", label: "Localized anterior staphyloma, unspecified eye", laterality: "unspecified", status: "NEEDS_CLINICAL_REVIEW", verified: "2026-12-22 ICD-10-CM 2027" },
  "Senile Scleral Plaque":
    { icd10: "H15.89", label: "Other disorders of sclera", laterality: "n/a", status: "NEEDS_CLINICAL_REVIEW", verified: "2026-12-22 ICD-10-CM 2027" },
  "Iris Naevus":
    { icd10: "D31.40", label: "Benign neoplasm of unspecified ciliary body", laterality: "n/a", status: "NEEDS_CLINICAL_REVIEW", caution: "iris is classified with ciliary body", verified: "2026-12-22 ICD-10-CM 2027" },
  "Iris Pigment Epithelial Cyst":
    { icd10: "H21.309", label: "Idiopathic cysts of iris, ciliary body or anterior chamber, unspecified eye", laterality: "unspecified", status: "NEEDS_CLINICAL_REVIEW", verified: "2026-12-22 ICD-10-CM 2027" },
  "Iris Stromal Cyst":
    { icd10: "H21.309", label: "Idiopathic cysts of iris, ciliary body or anterior chamber, unspecified eye", laterality: "unspecified", status: "NEEDS_CLINICAL_REVIEW", caution: "an implantation cyst is H21.32-", verified: "2026-12-22 ICD-10-CM 2027" },
  "Lisch Nodules (Neurofibromatosis Type 1)":
    { icd10: "Q85.01", label: "Neurofibromatosis, type 1", laterality: "n/a", status: "NEEDS_CLINICAL_REVIEW", verified: "2026-12-22 ICD-10-CM 2027" },
  "Juvenile Xanthogranuloma (Iris)":
    { icd10: "D76.3", label: "Other histiocytosis syndromes", laterality: "n/a", status: "NEEDS_CLINICAL_REVIEW", verified: "2026-12-22 ICD-10-CM 2027" },
  "Iris Neovascularisation (Early, Normal Pressure)":
    { icd10: "H21.1X9", label: "Other vascular disorders of iris and ciliary body, unspecified eye", laterality: "unspecified", status: "NEEDS_CLINICAL_REVIEW", caution: "code the cause (diabetes, vein occlusion) as well", verified: "2026-12-22 ICD-10-CM 2027" },
  "Traumatic Iridodialysis":
    { icd10: "H21.539", label: "Iridodialysis, unspecified eye", laterality: "unspecified", status: "NEEDS_CLINICAL_REVIEW", caution: "add the eye injury code", verified: "2026-12-22 ICD-10-CM 2027" },
  "Iris Coloboma":
    { icd10: "Q13.0", label: "Coloboma of iris", laterality: "n/a", status: "NEEDS_CLINICAL_REVIEW", verified: "2026-12-22 ICD-10-CM 2027" },
  "Persistent Pupillary Membrane":
    { icd10: "Q13.89", label: "Other congenital malformations of anterior segment of eye", laterality: "n/a", status: "NEEDS_CLINICAL_REVIEW", verified: "2026-12-22 ICD-10-CM 2027" },
  "Iris Metastasis":
    { icd10: "C79.49", label: "Secondary malignant neoplasm of other parts of nervous system", laterality: "n/a", status: "NEEDS_CLINICAL_REVIEW", caution: "the Table of Neoplasms gives C79.49 as the secondary code for iris and eye; code the primary cancer as well", verified: "2026-12-22 ICD-10-CM 2027" },
  "Granulomatosis with Polyangiitis (Ocular)":
    { icd10: "M31.30", label: "Wegener's granulomatosis without renal involvement", laterality: "n/a", status: "NEEDS_CLINICAL_REVIEW", caution: "M31.31 if the kidney is involved", verified: "2026-12-22 ICD-10-CM 2027" },
  /* Retina */
  "Lupus Retinopathy (Systemic Lupus Erythematosus)":
    { icd10: "M32.19", label: "Other organ or system involvement in systemic lupus erythematosus", laterality: "n/a", status: "NEEDS_CLINICAL_REVIEW", verified: "2026-12-22 ICD-10-CM 2027" },
  /* Anterior / Uveitis */
  "Relapsing Polychondritis (Ocular)":
    { icd10: "M94.1", label: "Relapsing polychondritis", laterality: "n/a", status: "NEEDS_CLINICAL_REVIEW", verified: "2026-12-22 ICD-10-CM 2027" },
  "Cogan Syndrome":
    { icd10: "H16.329", label: "Diffuse interstitial keratitis, unspecified eye", laterality: "unspecified", status: "NEEDS_CLINICAL_REVIEW", caution: "Cogan syndrome is an inclusion term here", verified: "2026-12-22 ICD-10-CM 2027" },
  /* Surface & Lids */
  "Kawasaki Disease (Ocular)":
    { icd10: "M30.3", label: "Mucocutaneous lymph node syndrome [Kawasaki]", laterality: "n/a", status: "NEEDS_CLINICAL_REVIEW", verified: "2026-12-22 ICD-10-CM 2027" },
  /* Anterior / Uveitis */
  "Ocular Melanocytosis (Naevus of Ota)":
    { icd10: "D22.39", label: "Melanocytic nevi of other parts of face", laterality: "n/a", status: "NEEDS_CLINICAL_REVIEW", caution: "fits the skin naevus of Ota; ocular-only melanocytosis has no dedicated code", verified: "2026-12-22 ICD-10-CM 2027" },
  "Ocular Ochronosis (Alkaptonuria)":
    { icd10: "E70.29", label: "Other disorders of tyrosine metabolism", laterality: "n/a", status: "NEEDS_CLINICAL_REVIEW", verified: "2026-12-22 ICD-10-CM 2027" },
  /* Retina */
  "Polypoidal Choroidal Vasculopathy":
    { icd10: "H35.3290", label: "Exudative age-related macular degeneration, unspecified eye, stage unspecified", laterality: "unspecified", status: "NEEDS_CLINICAL_REVIEW", caution: "no dedicated code; often coded as neovascular AMD", verified: "2026-12-22 ICD-10-CM 2027" },
  "Retinal Angiomatous Proliferation (Type 3 MNV)":
    { icd10: "H35.3290", label: "Exudative age-related macular degeneration, unspecified eye, stage unspecified", laterality: "unspecified", status: "NEEDS_CLINICAL_REVIEW", verified: "2026-12-22 ICD-10-CM 2027" },
  "Myopic Choroidal Neovascularisation":
    { icd10: "H44.2A9", label: "Degenerative myopia with choroidal neovascularization, unspecified eye", laterality: "unspecified", status: "NEEDS_CLINICAL_REVIEW", verified: "2026-12-22 ICD-10-CM 2027" },
  "Adult-Onset Foveomacular Vitelliform Dystrophy":
    { icd10: "H35.54", label: "Dystrophies primarily involving the retinal pigment epithelium", laterality: "n/a", status: "NEEDS_CLINICAL_REVIEW", verified: "2026-12-22 ICD-10-CM 2027" },
  "Pattern Dystrophy of the RPE":
    { icd10: "H35.54", label: "Dystrophies primarily involving the retinal pigment epithelium", laterality: "n/a", status: "NEEDS_CLINICAL_REVIEW", verified: "2026-12-22 ICD-10-CM 2027" },
  "Sorsby Fundus Dystrophy":
    { icd10: "H35.54", label: "Dystrophies primarily involving the retinal pigment epithelium", laterality: "n/a", status: "NEEDS_CLINICAL_REVIEW", verified: "2026-12-22 ICD-10-CM 2027" },
  "North Carolina Macular Dystrophy":
    { icd10: "H35.53", label: "Other dystrophies primarily involving the sensory retina", laterality: "n/a", status: "NEEDS_CLINICAL_REVIEW", verified: "2026-12-22 ICD-10-CM 2027" },
  "Doyne Honeycomb Retinal Dystrophy":
    { icd10: "H35.54", label: "Dystrophies primarily involving the retinal pigment epithelium", laterality: "n/a", status: "NEEDS_CLINICAL_REVIEW", verified: "2026-12-22 ICD-10-CM 2027" },
  "X-Linked Retinoschisis":
    { icd10: "H35.51", label: "Vitreoretinal dystrophy", laterality: "n/a", status: "NEEDS_CLINICAL_REVIEW", caution: "juvenile retinoschisis is excluded from H33.1", verified: "2026-12-22 ICD-10-CM 2027" },
  "Usher Syndrome":
    { icd10: "H35.52", label: "Pigmentary retinal dystrophy", laterality: "n/a", status: "NEEDS_CLINICAL_REVIEW", caution: "add the hearing loss code", verified: "2026-12-22 ICD-10-CM 2027" },
  "Congenital Stationary Night Blindness":
    { icd10: "H53.63", label: "Congenital night blindness", laterality: "n/a", status: "NEEDS_CLINICAL_REVIEW", verified: "2026-12-22 ICD-10-CM 2027" },
  "Fundus Albipunctatus":
    { icd10: "H53.63", label: "Congenital night blindness", laterality: "n/a", status: "NEEDS_CLINICAL_REVIEW", caution: "H35.53 is an alternative", verified: "2026-12-22 ICD-10-CM 2027" },
  "Oguchi Disease":
    { icd10: "H53.63", label: "Congenital night blindness", laterality: "n/a", status: "NEEDS_CLINICAL_REVIEW", verified: "2026-12-22 ICD-10-CM 2027" },
  "Bardet-Biedl Syndrome Retinopathy":
    { icd10: "Q87.83", label: "Bardet-Biedl syndrome", laterality: "n/a", status: "NEEDS_CLINICAL_REVIEW", caution: "add H35.52 for the retinal dystrophy if needed", verified: "2026-12-22 ICD-10-CM 2027" },
  "Cone-Rod Dystrophy":
    { icd10: "H35.53", label: "Other dystrophies primarily involving the sensory retina", laterality: "n/a", status: "NEEDS_CLINICAL_REVIEW", verified: "2026-12-22 ICD-10-CM 2027" },
  "Occult Macular Dystrophy":
    { icd10: "H35.53", label: "Other dystrophies primarily involving the sensory retina", laterality: "n/a", status: "NEEDS_CLINICAL_REVIEW", verified: "2026-12-22 ICD-10-CM 2027" },
  "Enhanced S-Cone Syndrome":
    { icd10: "H35.53", label: "Other dystrophies primarily involving the sensory retina", laterality: "n/a", status: "NEEDS_CLINICAL_REVIEW", verified: "2026-12-22 ICD-10-CM 2027" },
  "Cuticular Drusen":
    { icd10: "H35.369", label: "Drusen (degenerative) of macula, unspecified eye", laterality: "unspecified", status: "NEEDS_CLINICAL_REVIEW", verified: "2026-12-22 ICD-10-CM 2027" },
  "Reticular Pseudodrusen (Subretinal Drusenoid Deposits)":
    { icd10: "H35.3190", label: "Nonexudative age-related macular degeneration, unspecified eye, stage unspecified", laterality: "unspecified", status: "NEEDS_CLINICAL_REVIEW", caution: "stage by the AMD findings", verified: "2026-12-22 ICD-10-CM 2027" },
  "Pachychoroid Pigment Epitheliopathy":
    { icd10: "H35.719", label: "Central serous chorioretinopathy, unspecified eye", laterality: "unspecified", status: "NEEDS_CLINICAL_REVIEW", caution: "no dedicated code; coded within the pachychoroid spectrum", verified: "2026-12-22 ICD-10-CM 2027" },
  "Focal Choroidal Excavation":
    { icd10: "H31.8", label: "Other specified disorders of choroid", laterality: "n/a", status: "NEEDS_CLINICAL_REVIEW", verified: "2026-12-22 ICD-10-CM 2027" },
  "Dome-Shaped Macula":
    { icd10: "H44.20", label: "Degenerative myopia, unspecified eye", laterality: "unspecified", status: "NEEDS_CLINICAL_REVIEW", verified: "2026-12-22 ICD-10-CM 2027" },
  "Myopic Traction Maculopathy (Foveoschisis)":
    { icd10: "H44.2D9", label: "Degenerative myopia with foveoschisis, unspecified eye", laterality: "unspecified", status: "NEEDS_CLINICAL_REVIEW", verified: "2026-12-22 ICD-10-CM 2027" },
  "Lamellar Macular Hole":
    { icd10: "H35.349", label: "Macular cyst, hole, or pseudohole, unspecified eye", laterality: "unspecified", status: "NEEDS_CLINICAL_REVIEW", verified: "2026-12-22 ICD-10-CM 2027" },
  "Macular Pseudohole":
    { icd10: "H35.349", label: "Macular cyst, hole, or pseudohole, unspecified eye", laterality: "unspecified", status: "NEEDS_CLINICAL_REVIEW", verified: "2026-12-22 ICD-10-CM 2027" },
  "Paracentral Acute Middle Maculopathy":
    { icd10: "H35.89", label: "Other specified retinal disorders", laterality: "n/a", status: "NEEDS_CLINICAL_REVIEW", caution: "code the vascular cause as well", verified: "2026-12-22 ICD-10-CM 2027" },
  "Acute Macular Neuroretinopathy":
    { icd10: "H35.89", label: "Other specified retinal disorders", laterality: "n/a", status: "NEEDS_CLINICAL_REVIEW", verified: "2026-12-22 ICD-10-CM 2027" },
  "Tamoxifen Maculopathy":
    { icd10: "H35.389", label: "Toxic maculopathy, unspecified eye", laterality: "unspecified", status: "NEEDS_CLINICAL_REVIEW", caution: "add the drug adverse-effect T code", verified: "2026-12-22 ICD-10-CM 2027" },
  "Pentosan Polysulfate Maculopathy":
    { icd10: "H35.389", label: "Toxic maculopathy, unspecified eye", laterality: "unspecified", status: "NEEDS_CLINICAL_REVIEW", caution: "add the drug adverse-effect T code", verified: "2026-12-22 ICD-10-CM 2027" },
  "Thioridazine Retinopathy":
    { icd10: "H35.389", label: "Toxic maculopathy, unspecified eye", laterality: "unspecified", status: "NEEDS_CLINICAL_REVIEW", caution: "add the drug adverse-effect T code", verified: "2026-12-22 ICD-10-CM 2027" },
  "Quinine Retinal Toxicity":
    { icd10: "H35.389", label: "Toxic maculopathy, unspecified eye", laterality: "unspecified", status: "NEEDS_CLINICAL_REVIEW", caution: "add the drug adverse-effect or poisoning T code", verified: "2026-12-22 ICD-10-CM 2027" },
  "Desferrioxamine Retinopathy":
    { icd10: "H35.389", label: "Toxic maculopathy, unspecified eye", laterality: "unspecified", status: "NEEDS_CLINICAL_REVIEW", caution: "add the drug adverse-effect T code", verified: "2026-12-22 ICD-10-CM 2027" },
  "MEK-Inhibitor Serous Retinopathy":
    { icd10: "H35.389", label: "Toxic maculopathy, unspecified eye", laterality: "unspecified", status: "NEEDS_CLINICAL_REVIEW", caution: "add the drug adverse-effect T code", verified: "2026-12-22 ICD-10-CM 2027" },
  "Interferon Retinopathy":
    { icd10: "H35.389", label: "Toxic maculopathy, unspecified eye", laterality: "unspecified", status: "NEEDS_CLINICAL_REVIEW", caution: "add the drug adverse-effect T code", verified: "2026-12-22 ICD-10-CM 2027" },
  "Vigabatrin Retinal Toxicity":
    { icd10: "H35.389", label: "Toxic maculopathy, unspecified eye", laterality: "unspecified", status: "NEEDS_CLINICAL_REVIEW", caution: "add the drug T code and a field defect code (H53.4-)", verified: "2026-12-22 ICD-10-CM 2027" },
  "Laser Pointer Maculopathy":
    { icd10: "H31.029", label: "Solar retinopathy, unspecified eye", laterality: "unspecified", status: "NEEDS_CLINICAL_REVIEW", caution: "no dedicated code for laser injury; add the external-cause code", verified: "2026-12-22 ICD-10-CM 2027" },
  "Pre-eclampsia / HELLP Choroidopathy":
    { icd10: "O14.90", label: "Unspecified pre-eclampsia, unspecified trimester", laterality: "n/a", status: "NEEDS_CLINICAL_REVIEW", caution: "HELLP is O14.2-; add a choroid code if needed", verified: "2026-12-22 ICD-10-CM 2027" },
  "Fingolimod-Associated Macular Oedema":
    { icd10: "H35.81", label: "Retinal edema", laterality: "n/a", status: "NEEDS_CLINICAL_REVIEW", caution: "add the drug adverse-effect T code", verified: "2026-12-22 ICD-10-CM 2027" },
  "Retinal Pigment Epithelial Tear":
    { icd10: "H35.89", label: "Other specified retinal disorders", laterality: "n/a", status: "NEEDS_CLINICAL_REVIEW", caution: "no dedicated code", verified: "2026-12-22 ICD-10-CM 2027" },
  "Cilioretinal Artery Occlusion":
    { icd10: "H34.239", label: "Retinal artery branch occlusion, unspecified eye", laterality: "unspecified", status: "NEEDS_CLINICAL_REVIEW", verified: "2026-12-22 ICD-10-CM 2027" },
  "Ophthalmic Artery Occlusion":
    { icd10: "H34.10", label: "Central retinal artery occlusion, unspecified eye", laterality: "unspecified", status: "NEEDS_CLINICAL_REVIEW", caution: "no dedicated code; stroke codes may apply", verified: "2026-12-22 ICD-10-CM 2027" },
  "Combined Central Retinal Artery and Vein Occlusion":
    { icd10: "H34.10", label: "Central retinal artery occlusion, unspecified eye", laterality: "unspecified", status: "NEEDS_CLINICAL_REVIEW", caution: "add H34.81- for the vein occlusion", verified: "2026-12-22 ICD-10-CM 2027" },
  "Idiopathic Retinal Vasculitis, Aneurysms and Neuroretinitis (IRVAN)":
    { icd10: "H35.069", label: "Retinal vasculitis, unspecified eye", laterality: "unspecified", status: "NEEDS_CLINICAL_REVIEW", verified: "2026-12-22 ICD-10-CM 2027" },
  "Leukaemic Retinopathy":
    { icd10: "C95.90", label: "Leukemia, unspecified not having achieved remission", laterality: "n/a", status: "NEEDS_CLINICAL_REVIEW", caution: "use the specific leukaemia code; add H35.89", verified: "2026-12-22 ICD-10-CM 2027" },
  "Anaemic Retinopathy":
    { icd10: "H35.89", label: "Other specified retinal disorders", laterality: "n/a", status: "NEEDS_CLINICAL_REVIEW", caution: "code the anaemia as well", verified: "2026-12-22 ICD-10-CM 2027" },
  "Hyperviscosity Retinopathy":
    { icd10: "H35.89", label: "Other specified retinal disorders", laterality: "n/a", status: "NEEDS_CLINICAL_REVIEW", caution: "code the cause as well", verified: "2026-12-22 ICD-10-CM 2027" },
  "Hypertensive Choroidopathy (Elschnig Spots)":
    { icd10: "H35.039", label: "Hypertensive retinopathy, unspecified eye", laterality: "unspecified", status: "NEEDS_CLINICAL_REVIEW", caution: "code the hypertension as well", verified: "2026-12-22 ICD-10-CM 2027" },
  "HIV Microvasculopathy (Non-infectious HIV Retinopathy)":
    { icd10: "B20", label: "Human immunodeficiency virus [HIV] disease", laterality: "n/a", status: "NEEDS_CLINICAL_REVIEW", caution: "add a retinal code (H35.89)", verified: "2026-12-22 ICD-10-CM 2027" },
  "Radiation Retinopathy":
    { icd10: "H35.89", label: "Other specified retinal disorders", laterality: "n/a", status: "NEEDS_CLINICAL_REVIEW", caution: "add the radiation external-cause code", verified: "2026-12-22 ICD-10-CM 2027" },
  "Lipaemia Retinalis":
    { icd10: "E78.3", label: "Hyperchylomicronemia", laterality: "n/a", status: "NEEDS_CLINICAL_REVIEW", caution: "use the specific lipid disorder code when known", verified: "2026-12-22 ICD-10-CM 2027" },
  "Retinal Racemose Haemangioma (Wyburn-Mason)":
    { icd10: "Q85.89", label: "Other phakomatoses, not elsewhere classified", laterality: "n/a", status: "NEEDS_CLINICAL_REVIEW", verified: "2026-12-22 ICD-10-CM 2027" },
  "Giant Retinal Tear":
    { icd10: "H33.039", label: "Retinal detachment with giant retinal tear, unspecified eye", laterality: "unspecified", status: "NEEDS_CLINICAL_REVIEW", caution: "without detachment, H33.30-", verified: "2026-12-22 ICD-10-CM 2027" },
  "Retinal Dialysis":
    { icd10: "H33.049", label: "Retinal detachment with retinal dialysis, unspecified eye", laterality: "unspecified", status: "NEEDS_CLINICAL_REVIEW", caution: "without detachment, H33.30-", verified: "2026-12-22 ICD-10-CM 2027" },
  "Vitreous Base Avulsion":
    { icd10: "H43.89", label: "Other disorders of vitreous body", laterality: "n/a", status: "NEEDS_CLINICAL_REVIEW", caution: "add the eye injury code", verified: "2026-12-22 ICD-10-CM 2027" },
  "Tractional Retinal Detachment (Diabetic)":
    { icd10: "H33.40", label: "Traction detachment of retina, unspecified eye", laterality: "unspecified", status: "NEEDS_CLINICAL_REVIEW", caution: "diabetes combination codes (E10.352-/E11.352- etc.) usually take priority", verified: "2026-12-22 ICD-10-CM 2027" },
  "Exudative (Serous) Retinal Detachment":
    { icd10: "H33.20", label: "Serous retinal detachment, unspecified eye", laterality: "unspecified", status: "NEEDS_CLINICAL_REVIEW", verified: "2026-12-22 ICD-10-CM 2027" },
  "Proliferative Vitreoretinopathy":
    { icd10: "H35.20", label: "Other non-diabetic proliferative retinopathy, unspecified eye", laterality: "unspecified", status: "NEEDS_CLINICAL_REVIEW", verified: "2026-12-22 ICD-10-CM 2027" },
  "Atrophic Retinal Hole":
    { icd10: "H33.329", label: "Round hole, unspecified eye", laterality: "unspecified", status: "NEEDS_CLINICAL_REVIEW", verified: "2026-12-22 ICD-10-CM 2027" },
  "Retinal Tufts":
    { icd10: "H35.40", label: "Unspecified peripheral retinal degeneration", laterality: "n/a", status: "NEEDS_CLINICAL_REVIEW", caution: "no dedicated code", verified: "2026-12-22 ICD-10-CM 2027" },
  "Pavingstone Degeneration":
    { icd10: "H35.439", label: "Paving stone degeneration of retina, unspecified eye", laterality: "unspecified", status: "NEEDS_CLINICAL_REVIEW", verified: "2026-12-22 ICD-10-CM 2027" },
  "White Without Pressure":
    { icd10: "H35.40", label: "Unspecified peripheral retinal degeneration", laterality: "n/a", status: "NEEDS_CLINICAL_REVIEW", caution: "no dedicated code", verified: "2026-12-22 ICD-10-CM 2027" },
  "Meridional Fold":
    { icd10: "H35.40", label: "Unspecified peripheral retinal degeneration", laterality: "n/a", status: "NEEDS_CLINICAL_REVIEW", caution: "no dedicated code", verified: "2026-12-22 ICD-10-CM 2027" },
  "Synchysis Scintillans":
    { icd10: "H43.89", label: "Other disorders of vitreous body", laterality: "n/a", status: "NEEDS_CLINICAL_REVIEW", verified: "2026-12-22 ICD-10-CM 2027" },
  "Active Retinopathy of Prematurity":
    { icd10: "H35.109", label: "Retinopathy of prematurity, unspecified, unspecified eye", laterality: "unspecified", status: "NEEDS_CLINICAL_REVIEW", caution: "stage-specific codes H35.11- to H35.17-", verified: "2026-12-22 ICD-10-CM 2027" },
  "Persistent Fetal Vasculature":
    { icd10: "Q14.0", label: "Congenital malformation of vitreous humor", laterality: "n/a", status: "NEEDS_CLINICAL_REVIEW", verified: "2026-12-22 ICD-10-CM 2027" },
  "Incontinentia Pigmenti Retinopathy":
    { icd10: "Q82.3", label: "Incontinentia pigmenti", laterality: "n/a", status: "NEEDS_CLINICAL_REVIEW", verified: "2026-12-22 ICD-10-CM 2027" },
  "Norrie Disease":
    { icd10: "Q15.8", label: "Other specified congenital malformations of eye", laterality: "n/a", status: "NEEDS_CLINICAL_REVIEW", verified: "2026-12-22 ICD-10-CM 2027" },
  "Retinal Haemorrhages in Abusive Head Trauma":
    { icd10: "T74.4XXA", label: "Shaken infant syndrome, initial encounter", laterality: "n/a", status: "NEEDS_CLINICAL_REVIEW", caution: "confirmed versus suspected abuse use different codes (T74 / T76)", verified: "2026-12-22 ICD-10-CM 2027" },
  "Retinal Capillary Haemangioblastoma (von Hippel-Lindau)":
    { icd10: "Q85.83", label: "Von Hippel-Lindau syndrome", laterality: "n/a", status: "NEEDS_CLINICAL_REVIEW", caution: "add D31.2- for the retinal tumour", verified: "2026-12-22 ICD-10-CM 2027" },
  "Combined Hamartoma of the Retina and RPE":
    { icd10: "D31.20", label: "Benign neoplasm of unspecified retina", laterality: "n/a", status: "NEEDS_CLINICAL_REVIEW", verified: "2026-12-22 ICD-10-CM 2027" },
  "Vasoproliferative Tumour of the Retina":
    { icd10: "D31.20", label: "Benign neoplasm of unspecified retina", laterality: "n/a", status: "NEEDS_CLINICAL_REVIEW", verified: "2026-12-22 ICD-10-CM 2027" },
  "Ciliary Body Melanoma":
    { icd10: "C69.40", label: "Malignant neoplasm of unspecified ciliary body", laterality: "n/a", status: "NEEDS_CLINICAL_REVIEW", verified: "2026-12-22 ICD-10-CM 2027" },
  "Choroidal Lymphoma":
    { icd10: "C88.40", label: "Extranodal marginal zone B-cell lymphoma of MALT, not in remission", laterality: "n/a", status: "NEEDS_CLINICAL_REVIEW", caution: "most are MALT type; use the specific lymphoma code when known", verified: "2026-12-22 ICD-10-CM 2027" },
  "Peripheral Exudative Haemorrhagic Chorioretinopathy":
    { icd10: "H31.309", label: "Unspecified choroidal hemorrhage, unspecified eye", laterality: "unspecified", status: "NEEDS_CLINICAL_REVIEW", verified: "2026-12-22 ICD-10-CM 2027" },
  "Chorioretinitis Sclopetaria":
    { icd10: "S05.8X9A", label: "Other injuries of unspecified eye and orbit, initial encounter", laterality: "unspecified", status: "NEEDS_CLINICAL_REVIEW", verified: "2026-12-22 ICD-10-CM 2027" },
  "Suprachoroidal Haemorrhage":
    { icd10: "H31.419", label: "Hemorrhagic choroidal detachment, unspecified eye", laterality: "unspecified", status: "NEEDS_CLINICAL_REVIEW", caution: "intraoperative bleeding has H59.1- codes", verified: "2026-12-22 ICD-10-CM 2027" },
  "Talc Retinopathy":
    { icd10: "H35.89", label: "Other specified retinal disorders", laterality: "n/a", status: "NEEDS_CLINICAL_REVIEW", caution: "code the drug use as well", verified: "2026-12-22 ICD-10-CM 2027" },
  "Bilateral Diffuse Uveal Melanocytic Proliferation (BDUMP)":
    { icd10: "H31.8", label: "Other specified disorders of choroid", laterality: "n/a", status: "NEEDS_CLINICAL_REVIEW", caution: "code the primary cancer as well", verified: "2026-12-22 ICD-10-CM 2027" },
  "Emulsified Silicone Oil":
    { icd10: "H59.89", label: "Other postprocedural complications and disorders of eye and adnexa, NEC", laterality: "n/a", status: "NEEDS_CLINICAL_REVIEW", verified: "2026-12-22 ICD-10-CM 2027" },
  /* Neuro-Ophthalmic */
  "Neuromyelitis Optica Spectrum Disorder (Optic Neuritis)":
    { icd10: "G36.0", label: "Neuromyelitis optica [Devic]", laterality: "n/a", status: "NEEDS_CLINICAL_REVIEW", verified: "2026-12-22 ICD-10-CM 2027" },
  "MOG Antibody-Associated Optic Neuritis":
    { icd10: "G37.81", label: "Myelin oligodendrocyte glycoprotein antibody disease", laterality: "n/a", status: "NEEDS_CLINICAL_REVIEW", verified: "2026-12-22 ICD-10-CM 2027" },
  "Posterior Ischaemic Optic Neuropathy":
    { icd10: "H47.019", label: "Ischemic optic neuropathy, unspecified eye", laterality: "unspecified", status: "NEEDS_CLINICAL_REVIEW", verified: "2026-12-22 ICD-10-CM 2027" },
  "Ethambutol Optic Neuropathy":
    { icd10: "H46.3", label: "Toxic optic neuropathy", laterality: "n/a", status: "NEEDS_CLINICAL_REVIEW", caution: "add the drug adverse-effect T code", verified: "2026-12-22 ICD-10-CM 2027" },
  "Methanol Optic Neuropathy":
    { icd10: "H46.3", label: "Toxic optic neuropathy", laterality: "n/a", status: "NEEDS_CLINICAL_REVIEW", caution: "add the methanol poisoning code (T51.1-)", verified: "2026-12-22 ICD-10-CM 2027" },
  "Dominant Optic Atrophy (Kjer)":
    { icd10: "H47.22", label: "Hereditary optic atrophy", laterality: "n/a", status: "NEEDS_CLINICAL_REVIEW", verified: "2026-12-22 ICD-10-CM 2027" },
  "Optic Pathway Glioma (Childhood / NF1)":
    { icd10: "C72.30", label: "Malignant neoplasm of unspecified optic nerve", laterality: "n/a", status: "NEEDS_CLINICAL_REVIEW", caution: "chiasm involvement is C72.39; code NF1 (Q85.01) as well", verified: "2026-12-22 ICD-10-CM 2027" },
  "Radiation Optic Neuropathy":
    { icd10: "H47.099", label: "Other disorders of optic nerve, NEC, unspecified eye", laterality: "unspecified", status: "NEEDS_CLINICAL_REVIEW", caution: "add the radiation external-cause code", verified: "2026-12-22 ICD-10-CM 2027" },
  "Infiltrative Optic Neuropathy (Leukaemia / Lymphoma)":
    { icd10: "H47.099", label: "Other disorders of optic nerve, NEC, unspecified eye", laterality: "unspecified", status: "NEEDS_CLINICAL_REVIEW", caution: "code the cancer as well", verified: "2026-12-22 ICD-10-CM 2027" },
  "Optic Perineuritis":
    { icd10: "H46.9", label: "Unspecified optic neuritis", laterality: "n/a", status: "NEEDS_CLINICAL_REVIEW", verified: "2026-12-22 ICD-10-CM 2027" },
  "Morning Glory Disc Anomaly":
    { icd10: "Q14.2", label: "Congenital malformation of optic disc", laterality: "n/a", status: "NEEDS_CLINICAL_REVIEW", verified: "2026-12-22 ICD-10-CM 2027" },
  "Megalopapilla":
    { icd10: "Q14.2", label: "Congenital malformation of optic disc", laterality: "n/a", status: "NEEDS_CLINICAL_REVIEW", verified: "2026-12-22 ICD-10-CM 2027" },
  "Superior Segmental Optic Nerve Hypoplasia":
    { icd10: "H47.039", label: "Optic nerve hypoplasia, unspecified eye", laterality: "unspecified", status: "NEEDS_CLINICAL_REVIEW", verified: "2026-12-22 ICD-10-CM 2027" },
  "Peripapillary Staphyloma":
    { icd10: "Q14.2", label: "Congenital malformation of optic disc", laterality: "n/a", status: "NEEDS_CLINICAL_REVIEW", verified: "2026-12-22 ICD-10-CM 2027" },
  "Pituitary Apoplexy":
    { icd10: "E23.6", label: "Other disorders of pituitary gland", laterality: "n/a", status: "NEEDS_CLINICAL_REVIEW", caution: "code the pituitary tumour (D35.2) as well", verified: "2026-12-22 ICD-10-CM 2027" },
  "Craniopharyngioma":
    { icd10: "D44.4", label: "Neoplasm of uncertain behavior of craniopharyngeal duct", laterality: "n/a", status: "NEEDS_CLINICAL_REVIEW", verified: "2026-12-22 ICD-10-CM 2027" },
  "Cerebral Venous Sinus Thrombosis (Papilloedema)":
    { icd10: "I67.6", label: "Nonpyogenic thrombosis of intracranial venous system", laterality: "n/a", status: "NEEDS_CLINICAL_REVIEW", caution: "add H47.1- for papilloedema", verified: "2026-12-22 ICD-10-CM 2027" },
  "Charles Bonnet Syndrome":
    { icd10: "H53.16", label: "Psychophysical visual disturbances", laterality: "n/a", status: "NEEDS_CLINICAL_REVIEW", caution: "visual hallucinations are an inclusion term here", verified: "2026-12-22 ICD-10-CM 2027" },
  "Visual Snow Syndrome":
    { icd10: "H53.19", label: "Other subjective visual disturbances", laterality: "n/a", status: "NEEDS_CLINICAL_REVIEW", caution: "no dedicated code", verified: "2026-12-22 ICD-10-CM 2027" },
  "Functional (Non-Organic) Visual Loss":
    { icd10: "H53.8", label: "Other visual disturbances", laterality: "n/a", status: "NEEDS_CLINICAL_REVIEW", caution: "F44.6 only if a conversion disorder is diagnosed", verified: "2026-12-22 ICD-10-CM 2027" },
  "Palinopsia":
    { icd10: "H53.16", label: "Psychophysical visual disturbances", laterality: "n/a", status: "NEEDS_CLINICAL_REVIEW", verified: "2026-12-22 ICD-10-CM 2027" },
  "Posterior Cortical Atrophy":
    { icd10: "G30.8", label: "Other Alzheimer's disease", laterality: "n/a", status: "NEEDS_CLINICAL_REVIEW", caution: "most cases are Alzheimer pathology; code otherwise if another cause is shown", verified: "2026-12-22 ICD-10-CM 2027" },
  "Cortical Blindness (Bilateral Occipital)":
    { icd10: "H47.619", label: "Cortical blindness, unspecified side of brain", laterality: "unspecified", status: "NEEDS_CLINICAL_REVIEW", caution: "code the cause (stroke, hypoxia) as well", verified: "2026-12-22 ICD-10-CM 2027" },
  "Posterior Reversible Encephalopathy Syndrome (PRES)":
    { icd10: "I67.83", label: "Posterior reversible encephalopathy syndrome", laterality: "n/a", status: "NEEDS_CLINICAL_REVIEW", verified: "2026-12-22 ICD-10-CM 2027" },
  "Vertebrobasilar Transient Visual Loss":
    { icd10: "G45.0", label: "Vertebro-basilar artery syndrome", laterality: "n/a", status: "NEEDS_CLINICAL_REVIEW", verified: "2026-12-22 ICD-10-CM 2027" },
  "Wolfram Syndrome (Optic Atrophy)":
    { icd10: "H47.22", label: "Hereditary optic atrophy", laterality: "n/a", status: "NEEDS_CLINICAL_REVIEW", caution: "no dedicated code; code the diabetes as well", verified: "2026-12-22 ICD-10-CM 2027" },
  "Amiodarone Optic Neuropathy":
    { icd10: "H46.3", label: "Toxic optic neuropathy", laterality: "n/a", status: "NEEDS_CLINICAL_REVIEW", caution: "add the drug adverse-effect T code", verified: "2026-12-22 ICD-10-CM 2027" },
  "Optic Tract Syndrome":
    { icd10: "H47.9", label: "Unspecified disorder of visual pathways", laterality: "n/a", status: "NEEDS_CLINICAL_REVIEW", caution: "H47.51- to H47.53- if the cause is known", verified: "2026-12-22 ICD-10-CM 2027" },
  "Uhthoff Phenomenon":
    { icd10: "G35.D", label: "Multiple sclerosis, unspecified", laterality: "n/a", status: "NEEDS_CLINICAL_REVIEW", caution: "G35 was split in Oct 2025; use the MS type code when known", verified: "2026-12-22 ICD-10-CM 2027" },
  "Alice in Wonderland Syndrome":
    { icd10: "H53.15", label: "Visual distortions of shape and size", laterality: "n/a", status: "NEEDS_CLINICAL_REVIEW", verified: "2026-12-22 ICD-10-CM 2027" },
  "Occipital Lobe Epilepsy (Visual Seizures)":
    { icd10: "G40.909", label: "Epilepsy, unspecified, not intractable, without status epilepticus", laterality: "n/a", status: "NEEDS_CLINICAL_REVIEW", caution: "use the focal epilepsy code (G40.1- / G40.2-) when classified", verified: "2026-12-22 ICD-10-CM 2027" },
  "Argyll Robertson Pupil":
    { icd10: "A52.19", label: "Other symptomatic neurosyphilis", laterality: "n/a", status: "NEEDS_CLINICAL_REVIEW", caution: "non-syphilitic causes use H57.09", verified: "2026-12-22 ICD-10-CM 2027" },
  "Pharmacological Mydriasis":
    { icd10: "H57.04", label: "Mydriasis", laterality: "n/a", status: "NEEDS_CLINICAL_REVIEW", caution: "add the drug T code", verified: "2026-12-22 ICD-10-CM 2027" },
  "Physiological (Simple) Anisocoria":
    { icd10: "H57.02", label: "Anisocoria", laterality: "n/a", status: "NEEDS_CLINICAL_REVIEW", verified: "2026-12-22 ICD-10-CM 2027" },
  "Tadpole Pupil":
    { icd10: "H57.09", label: "Other anomalies of pupillary function", laterality: "n/a", status: "NEEDS_CLINICAL_REVIEW", verified: "2026-12-22 ICD-10-CM 2027" },
  "Painful Horner Syndrome (Carotid Artery Dissection)":
    { icd10: "I77.71", label: "Dissection of carotid artery", laterality: "n/a", status: "NEEDS_CLINICAL_REVIEW", caution: "add G90.2 Horner syndrome", verified: "2026-12-22 ICD-10-CM 2027" },
  "Miller Fisher Syndrome":
    { icd10: "G61.0", label: "Guillain-Barre syndrome", laterality: "n/a", status: "NEEDS_CLINICAL_REVIEW", caution: "Miller Fisher is an inclusion term here", verified: "2026-12-22 ICD-10-CM 2027" },
  "Wernicke Encephalopathy":
    { icd10: "E51.2", label: "Wernicke's encephalopathy", laterality: "n/a", status: "NEEDS_CLINICAL_REVIEW", verified: "2026-12-22 ICD-10-CM 2027" },
  "Progressive Supranuclear Palsy":
    { icd10: "G23.1", label: "Progressive supranuclear ophthalmoplegia", laterality: "n/a", status: "NEEDS_CLINICAL_REVIEW", verified: "2026-12-22 ICD-10-CM 2027" },
  "One-and-a-Half Syndrome":
    { icd10: "H51.0", label: "Palsy (spasm) of conjugate gaze", laterality: "n/a", status: "NEEDS_CLINICAL_REVIEW", caution: "add H51.2- internuclear ophthalmoplegia", verified: "2026-12-22 ICD-10-CM 2027" },
  "Horizontal Gaze Palsy":
    { icd10: "H51.0", label: "Palsy (spasm) of conjugate gaze", laterality: "n/a", status: "NEEDS_CLINICAL_REVIEW", verified: "2026-12-22 ICD-10-CM 2027" },
  "Botulism":
    { icd10: "A05.1", label: "Botulism food poisoning", laterality: "n/a", status: "NEEDS_CLINICAL_REVIEW", caution: "wound botulism A48.52, infant A48.51", verified: "2026-12-22 ICD-10-CM 2027" },
  "Lambert-Eaton Myasthenic Syndrome":
    { icd10: "G70.80", label: "Lambert-Eaton syndrome, unspecified", laterality: "n/a", status: "NEEDS_CLINICAL_REVIEW", caution: "with cancer, G73.1", verified: "2026-12-22 ICD-10-CM 2027" },
  "Ocular Neuromyotonia":
    { icd10: "H53.2", label: "Diplopia", laterality: "n/a", status: "NEEDS_CLINICAL_REVIEW", caution: "no dedicated code; add a radiation history code if relevant", verified: "2026-12-22 ICD-10-CM 2027" },
  "Mobius Syndrome":
    { icd10: "Q87.0", label: "Congenital malformation syndromes predominantly affecting facial appearance", laterality: "n/a", status: "NEEDS_CLINICAL_REVIEW", verified: "2026-12-22 ICD-10-CM 2027" },
  "Congenital Fibrosis of the Extraocular Muscles (CFEOM)":
    { icd10: "H50.89", label: "Other specified strabismus", laterality: "n/a", status: "NEEDS_CLINICAL_REVIEW", caution: "no dedicated code", verified: "2026-12-22 ICD-10-CM 2027" },
  "Gaze-Evoked Nystagmus":
    { icd10: "H55.09", label: "Other forms of nystagmus", laterality: "n/a", status: "NEEDS_CLINICAL_REVIEW", verified: "2026-12-22 ICD-10-CM 2027" },
  "Upbeat Nystagmus":
    { icd10: "H55.09", label: "Other forms of nystagmus", laterality: "n/a", status: "NEEDS_CLINICAL_REVIEW", verified: "2026-12-22 ICD-10-CM 2027" },
  "Periodic Alternating Nystagmus":
    { icd10: "H55.09", label: "Other forms of nystagmus", laterality: "n/a", status: "NEEDS_CLINICAL_REVIEW", verified: "2026-12-22 ICD-10-CM 2027" },
  "See-Saw Nystagmus":
    { icd10: "H55.09", label: "Other forms of nystagmus", laterality: "n/a", status: "NEEDS_CLINICAL_REVIEW", verified: "2026-12-22 ICD-10-CM 2027" },
  "Opsoclonus / Ocular Flutter":
    { icd10: "H55.89", label: "Other irregular eye movements", laterality: "n/a", status: "NEEDS_CLINICAL_REVIEW", caution: "code the cause (paraneoplastic, neuroblastoma) as well", verified: "2026-12-22 ICD-10-CM 2027" },
  "Benign Paroxysmal Positional Vertigo (BPPV)":
    { icd10: "H81.10", label: "Benign paroxysmal vertigo, unspecified ear", laterality: "unspecified", status: "NEEDS_CLINICAL_REVIEW", verified: "2026-12-22 ICD-10-CM 2027" },
  "Vestibular Neuritis":
    { icd10: "H81.20", label: "Vestibular neuronitis, unspecified ear", laterality: "unspecified", status: "NEEDS_CLINICAL_REVIEW", verified: "2026-12-22 ICD-10-CM 2027" },
  "Bilateral Vestibulopathy":
    { icd10: "H81.8X3", label: "Other disorders of vestibular function, bilateral", laterality: "bilateral", status: "NEEDS_CLINICAL_REVIEW", verified: "2026-12-22 ICD-10-CM 2027" },
  "Spasm of the Near Reflex":
    { icd10: "H52.539", label: "Spasm of accommodation, unspecified eye", laterality: "unspecified", status: "NEEDS_CLINICAL_REVIEW", verified: "2026-12-22 ICD-10-CM 2027" },
  "Cluster Headache with Ocular Features":
    { icd10: "G44.009", label: "Cluster headache syndrome, unspecified, not intractable", laterality: "n/a", status: "NEEDS_CLINICAL_REVIEW", verified: "2026-12-22 ICD-10-CM 2027" },
  "Trigeminal Neuralgia (Ocular Pain)":
    { icd10: "G50.0", label: "Trigeminal neuralgia", laterality: "n/a", status: "NEEDS_CLINICAL_REVIEW", verified: "2026-12-22 ICD-10-CM 2027" },
  "Aberrant Regeneration of the Third Nerve":
    { icd10: "H49.00", label: "Third [oculomotor] nerve palsy, unspecified eye", laterality: "unspecified", status: "NEEDS_CLINICAL_REVIEW", caution: "no dedicated code", verified: "2026-12-22 ICD-10-CM 2027" },
  "Congenital Ocular Motor Apraxia":
    { icd10: "H51.8", label: "Other specified disorders of binocular movement", laterality: "n/a", status: "NEEDS_CLINICAL_REVIEW", verified: "2026-12-22 ICD-10-CM 2027" },
  "Lateral Medullary (Wallenberg) Syndrome":
    { icd10: "G46.3", label: "Brain stem stroke syndrome", laterality: "n/a", status: "NEEDS_CLINICAL_REVIEW", caution: "code the infarction (I63.-) first", verified: "2026-12-22 ICD-10-CM 2027" },
  "Oculogyric Crisis (Drug-Induced)":
    { icd10: "G24.02", label: "Drug induced acute dystonia", laterality: "n/a", status: "NEEDS_CLINICAL_REVIEW", caution: "add the drug adverse-effect T code", verified: "2026-12-22 ICD-10-CM 2027" },
  "Voluntary Nystagmus":
    { icd10: "H55.09", label: "Other forms of nystagmus", laterality: "n/a", status: "NEEDS_CLINICAL_REVIEW", verified: "2026-12-22 ICD-10-CM 2027" },
  /* Binocular Vision */
  "Microtropia (Monofixation Syndrome)":
    { icd10: "H50.42", label: "Monofixation syndrome", laterality: "n/a", status: "NEEDS_CLINICAL_REVIEW", verified: "2026-12-22 ICD-10-CM 2027" },
  "Acute Acquired Comitant Esotropia":
    { icd10: "H50.00", label: "Unspecified esotropia", laterality: "n/a", status: "NEEDS_CLINICAL_REVIEW", verified: "2026-12-22 ICD-10-CM 2027" },
  "Sagging Eye Syndrome":
    { icd10: "H50.89", label: "Other specified strabismus", laterality: "n/a", status: "NEEDS_CLINICAL_REVIEW", caution: "no dedicated code", verified: "2026-12-22 ICD-10-CM 2027" },
  "Heavy Eye Syndrome (Myopic Strabismus Fixus)":
    { icd10: "H50.89", label: "Other specified strabismus", laterality: "n/a", status: "NEEDS_CLINICAL_REVIEW", caution: "add H44.2- degenerative myopia", verified: "2026-12-22 ICD-10-CM 2027" },
  "A-Pattern Strabismus":
    { icd10: "H50.06", label: "Alternating esotropia with A pattern", laterality: "n/a", status: "NEEDS_CLINICAL_REVIEW", caution: "exotropia with A pattern is H50.16", verified: "2026-12-22 ICD-10-CM 2027" },
  "V-Pattern Strabismus":
    { icd10: "H50.07", label: "Alternating esotropia with V pattern", laterality: "n/a", status: "NEEDS_CLINICAL_REVIEW", caution: "exotropia with V pattern is H50.17", verified: "2026-12-22 ICD-10-CM 2027" },
  "Primary Inferior Oblique Overaction":
    { icd10: "H50.89", label: "Other specified strabismus", laterality: "n/a", status: "NEEDS_CLINICAL_REVIEW", caution: "no dedicated code", verified: "2026-12-22 ICD-10-CM 2027" },
  "Superior Oblique Overaction":
    { icd10: "H50.89", label: "Other specified strabismus", laterality: "n/a", status: "NEEDS_CLINICAL_REVIEW", caution: "no dedicated code", verified: "2026-12-22 ICD-10-CM 2027" },
  "Congenital Superior Oblique Palsy (Decompensated)":
    { icd10: "H49.10", label: "Fourth [trochlear] nerve palsy, unspecified eye", laterality: "unspecified", status: "NEEDS_CLINICAL_REVIEW", verified: "2026-12-22 ICD-10-CM 2027" },
  "Cyclic Esotropia":
    { icd10: "H50.00", label: "Unspecified esotropia", laterality: "n/a", status: "NEEDS_CLINICAL_REVIEW", verified: "2026-12-22 ICD-10-CM 2027" },
  "Nystagmus Blockage Syndrome":
    { icd10: "H50.00", label: "Unspecified esotropia", laterality: "n/a", status: "NEEDS_CLINICAL_REVIEW", caution: "add H55.0- for the nystagmus", verified: "2026-12-22 ICD-10-CM 2027" },
  "Partially Accommodative Esotropia":
    { icd10: "H50.43", label: "Accommodative component in esotropia", laterality: "n/a", status: "NEEDS_CLINICAL_REVIEW", verified: "2026-12-22 ICD-10-CM 2027" },
  "Dissociated Horizontal Deviation":
    { icd10: "H50.89", label: "Other specified strabismus", laterality: "n/a", status: "NEEDS_CLINICAL_REVIEW", caution: "no dedicated code", verified: "2026-12-22 ICD-10-CM 2027" },
  "Monocular Elevation Deficiency":
    { icd10: "H49.889", label: "Other paralytic strabismus, unspecified eye", laterality: "unspecified", status: "NEEDS_CLINICAL_REVIEW", verified: "2026-12-22 ICD-10-CM 2027" },
  "Deprivation Amblyopia":
    { icd10: "H53.019", label: "Deprivation amblyopia, unspecified eye", laterality: "unspecified", status: "NEEDS_CLINICAL_REVIEW", verified: "2026-12-22 ICD-10-CM 2027" },
  "Bilateral Refractive (Isoametropic) Amblyopia":
    { icd10: "H53.023", label: "Refractive amblyopia, bilateral", laterality: "bilateral", status: "NEEDS_CLINICAL_REVIEW", verified: "2026-12-22 ICD-10-CM 2027" },
  "Meridional Amblyopia":
    { icd10: "H53.029", label: "Refractive amblyopia, unspecified eye", laterality: "unspecified", status: "NEEDS_CLINICAL_REVIEW", verified: "2026-12-22 ICD-10-CM 2027" },
  "Post-Concussion Vision Syndrome":
    { icd10: "F07.81", label: "Postconcussional syndrome", laterality: "n/a", status: "NEEDS_CLINICAL_REVIEW", caution: "add the specific vision codes (convergence, accommodation)", verified: "2026-12-22 ICD-10-CM 2027" },
  "Restrictive Strabismus after Scleral Buckle or Drainage Device":
    { icd10: "H50.69", label: "Other mechanical strabismus", laterality: "n/a", status: "NEEDS_CLINICAL_REVIEW", verified: "2026-12-22 ICD-10-CM 2027" },
  "Delayed Visual Maturation":
    { icd10: "H53.8", label: "Other visual disturbances", laterality: "n/a", status: "NEEDS_CLINICAL_REVIEW", caution: "no dedicated code", verified: "2026-12-22 ICD-10-CM 2027" },
  "Basic Esophoria":
    { icd10: "H50.51", label: "Esophoria", laterality: "n/a", status: "NEEDS_CLINICAL_REVIEW", verified: "2026-12-22 ICD-10-CM 2027" },
  "Consecutive Esotropia":
    { icd10: "H50.00", label: "Unspecified esotropia", laterality: "n/a", status: "NEEDS_CLINICAL_REVIEW", verified: "2026-12-22 ICD-10-CM 2027" },
  "Central Fusion Disruption (Horror Fusionis)":
    { icd10: "H53.33", label: "Simultaneous visual perception without fusion", laterality: "n/a", status: "NEEDS_CLINICAL_REVIEW", caution: "add H53.2 diplopia", verified: "2026-12-22 ICD-10-CM 2027" },
  "Visual Stress (Pattern-Related)":
    { icd10: "H53.149", label: "Visual discomfort, unspecified", laterality: "n/a", status: "NEEDS_CLINICAL_REVIEW", verified: "2026-12-22 ICD-10-CM 2027" },
  /* Refractive */
  "Near-Work-Induced Transient Myopia":
    { icd10: "H52.10", label: "Myopia, unspecified eye", laterality: "unspecified", status: "NEEDS_CLINICAL_REVIEW", verified: "2026-12-22 ICD-10-CM 2027" },
  "Latent Hyperopia":
    { icd10: "H52.00", label: "Hypermetropia, unspecified eye", laterality: "unspecified", status: "NEEDS_CLINICAL_REVIEW", verified: "2026-12-22 ICD-10-CM 2027" },
  "Index Myopia (Lens-Induced Myopic Shift)":
    { icd10: "H52.10", label: "Myopia, unspecified eye", laterality: "unspecified", status: "NEEDS_CLINICAL_REVIEW", caution: "code the nuclear cataract (H25.1-) as well", verified: "2026-12-22 ICD-10-CM 2027" },
  "Diabetic Refractive Shift":
    { icd10: "H52.7", label: "Unspecified disorder of refraction", laterality: "n/a", status: "NEEDS_CLINICAL_REVIEW", caution: "code the diabetes as well", verified: "2026-12-22 ICD-10-CM 2027" },
  "Night Myopia":
    { icd10: "H52.10", label: "Myopia, unspecified eye", laterality: "unspecified", status: "NEEDS_CLINICAL_REVIEW", verified: "2026-12-22 ICD-10-CM 2027" },
  "Drug-Induced Accommodative Paresis":
    { icd10: "H52.529", label: "Paresis of accommodation, unspecified eye", laterality: "unspecified", status: "NEEDS_CLINICAL_REVIEW", caution: "add the drug adverse-effect T code", verified: "2026-12-22 ICD-10-CM 2027" },
  "Spectacle Non-Tolerance":
    { icd10: "H53.149", label: "Visual discomfort, unspecified", laterality: "n/a", status: "NEEDS_CLINICAL_REVIEW", caution: "no dedicated code", verified: "2026-12-22 ICD-10-CM 2027" },
  "Progressive Addition Lens Adaptation Difficulty":
    { icd10: "H53.149", label: "Visual discomfort, unspecified", laterality: "n/a", status: "NEEDS_CLINICAL_REVIEW", caution: "no dedicated code", verified: "2026-12-22 ICD-10-CM 2027" },
  "Monovision Intolerance":
    { icd10: "H53.149", label: "Visual discomfort, unspecified", laterality: "n/a", status: "NEEDS_CLINICAL_REVIEW", caution: "no dedicated code", verified: "2026-12-22 ICD-10-CM 2027" },
  "Chalazion-Induced Astigmatism":
    { icd10: "H52.209", label: "Unspecified astigmatism, unspecified eye", laterality: "unspecified", status: "NEEDS_CLINICAL_REVIEW", caution: "code the chalazion (H00.1-) as well", verified: "2026-12-22 ICD-10-CM 2027" },
  "Progressive Childhood Myopia":
    { icd10: "H52.10", label: "Myopia, unspecified eye", laterality: "unspecified", status: "NEEDS_CLINICAL_REVIEW", caution: "degenerative myopia is H44.2-", verified: "2026-12-22 ICD-10-CM 2027" },
  "Refractive Surprise after Cataract Surgery":
    { icd10: "H52.7", label: "Unspecified disorder of refraction", laterality: "n/a", status: "NEEDS_CLINICAL_REVIEW", caution: "T85.29XA if attributed to the IOL", verified: "2026-12-22 ICD-10-CM 2027" }

};
