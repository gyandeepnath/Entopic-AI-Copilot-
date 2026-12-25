/* ═══════════════════════════════════════════════════════════════ */
/* ENTOPIC — RED-FLAG REGISTER  (Phase 2 safety finding CS-04)     */
/*                                                                  */
/* ── THE FINDING ──                                               */
/*                                                                  */
/* "The knowledge base is reviewable by a clinician; the red-flag   */
/*  rules are not. They are `if` statements in js/engine.js. A      */
/*  clinician signing off the knowledge base is not signing off the */
/*  alerts, and cannot see them without reading code. Until then    */
/*  the alerts are trustworthy but UNREVIEWABLE, which is a         */
/*  different thing."                                               */
/*                                                                  */
/* ── WHY THIS IS A REGISTER AND NOT A RULE ENGINE ──              */
/*                                                                  */
/* The obvious fix — move the rules into data and have the engine   */
/* read them — is the wrong one, and the register recommended it    */
/* before this file existed. Red flags are un-suppressible. Making  */
/* them data creates a path by which a corrupt, missing, stale or   */
/* edited file removes one, and that path did not exist before.     */
/* Reviewability is worth a great deal; it is not worth inventing a */
/* way to lose an alert.                                            */
/*                                                                  */
/* So the rules STAY in js/engine.js, where nothing can unload      */
/* them, and this file makes them visible. Both halves are pinned   */
/* together by tests/red-flags.test.js, which fails if the engine   */
/* gains an alert this register does not declare, or loses one it   */
/* does. The register cannot drift silently, and it cannot suppress */
/* anything, because the engine never reads it.                     */
/*                                                                  */
/* ── WHAT THE CLINICIAN IS SIGNING OFF ──                         */
/*                                                                  */
/* For each rule: what fires it, in clinical language; the exact    */
/* words the clinician sees; and its level. Numeric cut-offs live   */
/* in knowledge/clinical-thresholds.js and are referenced by id     */
/* rather than repeated, so a threshold cannot mean one thing to    */
/* the alert and another to the token.                              */
/*                                                                  */
/* Every rule carries status "UNVERIFIED" and no citation, for the  */
/* same reason as the threshold table: a source nobody read stops   */
/* the next reader checking.                                        */
/*                                                                  */
/* Pure data. Nothing loads it at runtime. Load order irrelevant.   */
/* ═══════════════════════════════════════════════════════════════ */
"use strict";

/* Field meanings:
     id          stable identifier, used by the test that pins this to the code
     fires_when  the trigger in clinical language — what a reviewer judges
     match       a literal fragment of the message as written in js/engine.js;
                 the test looks for it, so it must stay verbatim
     level       "urgent" or "warn", exactly as the engine emits
     uses        clinical-threshold ids this rule compares against, if any
     why         why this is a red flag at all
     status      UNVERIFIED until the founder signs the row off              */

var RED_FLAG_RULES = [

  /* ── SYMPTOM-DRIVEN ─────────────────────────────────────────── */
  {
    id: "sudden_vision_loss",
    fires_when: "The patient reports sudden loss of vision",
    match: "Sudden vision loss — URGENT referral required",
    level: "urgent", uses: [],
    why: "Sudden loss has a short list of causes, several of which lose the eye " +
         "within hours. The alert makes no attempt to say which.",
    status: "UNVERIFIED"
  },
  {
    id: "flashes_floaters",
    fires_when: "Flashes AND floaters are both recorded",
    match: "Flashes + floaters — rule out retinal tear / detachment",
    level: "urgent", uses: [],
    why: "The combination, not either alone. Also drives a decision-tree gate " +
         "that force-surfaces Retinal Detachment regardless of its score.",
    status: "UNVERIFIED"
  },
  {
    id: "curtain_vision",
    fires_when: "The patient describes a curtain or shadow across the vision",
    match: "Curtain / shadow in vision — possible retinal detachment",
    level: "urgent", uses: [],
    why: "A described field defect with a moving edge.",
    status: "UNVERIFIED"
  },
  {
    id: "facial_weakness_new",
    fires_when: "Facial weakness is recorded (chip or typed words such as a drooping face) and either it came on suddenly or nothing says it is gradual or long-standing (months, years, since childhood)",
    match: "New facial weakness — URGENT: same-day referral",
    level: "urgent", uses: [],
    why: "A sudden facial palsy can be a stroke (forehead spared, limb or speech affected), which needs emergency referral; " +
         "a Bell's palsy that leaves the eye open can lose the cornea. Added in step 3 (2026-12-25), when a drooping face " +
         "stopped being read as a drooping eyelid and so no longer raised the third nerve palsy alert.",
    status: "UNVERIFIED"
  },
  {
    id: "facial_weakness_longstanding",
    fires_when: "Facial weakness is recorded with a gradual or long-standing course and nothing says it came on suddenly, got worse or started today",
    match: "Long-standing facial weakness — check that the eye closes",
    level: "warn", uses: [],
    why: "An old palsy (or a congenital one such as Moebius) still puts the cornea at risk if the eye does not close.",
    status: "UNVERIFIED"
  },
  {
    id: "post_op_red_eye",
    fires_when: "Eye surgery in the last six weeks (days or weeks ago up to 42 days, last week, last month, recently), typed or in the surgery history, with pain, redness or blur; the time has to be the operation's own",
    match: "Red, painful or blurred eye after recent eye surgery — URGENT",
    level: "urgent", uses: [],
    why: "Acute endophthalmitis after surgery or an injection can lose the eye within a day; " +
         "the KB's Endophthalmitis entry needs severe pain and reduced vision, so milder early pictures raised nothing (v1.19.109). " +
         "The six-week window is the Endophthalmitis Vitrectomy Study's, which took cataract surgery or a secondary IOL only: " +
         "Han DP et al., Am J Ophthalmol 1996;122(1):1-17, doi:10.1016/s0002-9394(14)71959-2. " +
         "Acute-onset cases within 30 days of cataract surgery, 0.04% of 8.5 million eyes: Pershing S et al., Ophthalmology 2020;127(2):151-158, doi:10.1016/j.ophtha.2019.08.026. " +
         "Asia-Pacific consensus on diagnosing and managing acute bacterial endophthalmitis after cataract surgery: Sharma N et al., Am J Ophthalmol 2025;280:436-457, doi:10.1016/j.ajo.2025.08.031. " +
         "Abstracts read, not full texts. Approved by the founder for v1.19.109 (\"Add both\", 2026-12-25); not signed.",
    status: "UNVERIFIED"
  },
  {
    id: "contact_lens_painful_red_eye",
    fires_when: "A contact lens wearer (typed; not one who used to wear them) with eye pain and redness, light sensitivity or blur",
    match: "Painful red eye in a contact lens wearer — URGENT",
    level: "urgent", uses: [],
    why: "Microbial and Acanthamoeba keratitis in lens wearers progress over hours to days; " +
         "the KB's keratitis entries need severe pain, so an ordinary painful red eye in a wearer raised nothing (v1.19.109). " +
         "Longer time to presentation gave worse 90-day vision in 479 patients in the US and India: Woodward MA et al., Ophthalmology 2025;132(7):830-841, doi:10.1016/j.ophtha.2025.02.004. " +
         "Treatment delayed 49-72 hours carried 4.5 times the risk of visual loss (95% CI 1.4-14.9): Edwards K et al., Eye 2009;23(1):153-160, doi:10.1038/sj.eye.6702953. " +
         "Past lens wear does not raise it unless the lenses came out in the last few days. Abstracts read, not full texts. " +
         "Approved by the founder for v1.19.109 (\"Add both\", 2026-12-25); not signed.",
    status: "UNVERIFIED"
  },
  {
    id: "pain_eye_movement",
    fires_when: "Pain on eye movement is recorded",
    match: "Pain on eye movement — consider optic neuritis workup",
    level: "warn", uses: [],
    why: "Warn rather than urgent: the finding is suggestive, not diagnostic, " +
         "and the recommended action is a workup rather than same-day referral.",
    status: "UNVERIFIED"
  },
  {
    id: "metamorphopsia",
    fires_when: "Distortion is recorded, whether reported or found on Amsler",
    match: "Metamorphopsia — OCT macula to rule out wet AMD / ERM",
    level: "warn", uses: [],
    why: "Points at the macula and names the test rather than the diagnosis.",
    status: "UNVERIFIED"
  },

  /* ── MEASUREMENT-DRIVEN ─────────────────────────────────────── */
  {
    id: "iop_critical",
    fires_when: "IOP in either eye is above the critical threshold",
    match: "IOP critically elevated",
    level: "urgent", uses: ["iop_critical"],
    why: "The highest band. Bands are exclusive — only the highest one that " +
         "applies fires, so a very high pressure produces one alert, not three.",
    status: "UNVERIFIED"
  },
  {
    id: "iop_very_high",
    fires_when: "IOP in either eye is above the markedly-raised threshold, but not critical",
    match: "IOP significantly elevated",
    level: "urgent", uses: ["iop_very_high"],
    why: "Middle band. Shares its number with the `very_high_iop` token, so the " +
         "alert and the differential cannot disagree about what counts as markedly raised.",
    status: "UNVERIFIED"
  },
  {
    id: "iop_high",
    fires_when: "IOP in either eye is above the raised threshold, but not markedly so",
    match: "IOP elevated — glaucoma workup indicated",
    level: "warn", uses: ["iop_high"],
    why: "Lowest band, and the only one that is a warn. It shares its number " +
         "with the `high_iop` token so an alert cannot disagree with the differential.",
    status: "UNVERIFIED"
  },
  {
    id: "rapd",
    fires_when: "A relative afferent pupillary defect is recorded as anything other than None",
    match: "RAPD detected",
    level: "urgent", uses: [],
    why: "An objective sign of asymmetric optic nerve or extensive retinal disease. " +
         "Deliberately not graded: any RAPD fires.",
    status: "UNVERIFIED"
  },
  {
    id: "van_herick_od",
    fires_when: "Van Herick grade in the right eye is at or below the narrow threshold",
    match: "OD — gonioscopy before dilation",
    level: "warn", uses: ["van_herick_narrow"],
    why: "The alert exists to be read BEFORE dilating. Per eye, because the " +
         "clinician may dilate one.",
    status: "UNVERIFIED"
  },
  {
    id: "van_herick_os",
    fires_when: "Van Herick grade in the left eye is at or below the narrow threshold",
    match: "OS — gonioscopy before dilation",
    level: "warn", uses: ["van_herick_narrow"],
    why: "The same rule for the left eye, declared separately because the engine " +
         "raises it separately — a patient can be narrow in one eye only.",
    status: "UNVERIFIED"
  },
  {
    id: "diabetes_no_fundus",
    fires_when: "The patient has diabetes recorded and the fundus step is not marked complete",
    match: "Diabetic patient — dilated fundus examination indicated",
    level: "warn", uses: [],
    why: "The only rule here that fires on something NOT done rather than " +
         "something found.",
    status: "UNVERIFIED"
  },
  {
    id: "microaneurysms_no_diabetes",
    fires_when: "Microaneurysms are recorded and no diabetes is recorded",
    match: "Microaneurysms with no diabetes recorded — check blood glucose (HbA1c) and blood pressure; also consider vein occlusion, radiation retinopathy and macular telangiectasia",
    level: "warn", uses: [],
    why: "Founder decision 20 (2026-12-24): the finding no longer asserts " +
         "diabetes. Retinopathy signs occur in about 9% of adults without " +
         "diabetes (Bao 2020, Curr Eye Res 45(2):173-176), so the sign asks " +
         "for undiagnosed diabetes and hypertension to be looked for.",
    status: "UNVERIFIED"
  },

  /* ── SIGN-DRIVEN ────────────────────────────────────────────── */
  {
    id: "bilateral_disc_swelling",
    fires_when: "Disc swelling is recorded in both eyes",
    match: "Bilateral disc edema — URGENT: rule out raised ICP",
    level: "urgent", uses: [],
    why: "Bilaterality is the point — unilateral disc swelling is a different " +
         "problem and does not fire this rule.",
    status: "UNVERIFIED"
  },
  {
    id: "hypopyon",
    fires_when: "A hypopyon is recorded",
    match: "Hypopyon present — URGENT referral",
    level: "urgent", uses: [],
    why: "A layered sterile or infective infiltrate in the anterior chamber.",
    status: "UNVERIFIED"
  },
  {
    id: "rubeosis",
    fires_when: "Iris neovascularisation is recorded",
    match: "Rubeosis iridis — URGENT: neovascular glaucoma risk",
    level: "urgent", uses: [],
    why: "Names the risk rather than the cause.",
    status: "UNVERIFIED"
  },
  {
    id: "vitreous_haemorrhage",
    fires_when: "A vitreous haemorrhage is recorded",
    match: "Vitreous haemorrhage — URGENT: if the retina cannot be seen",
    level: "urgent", uses: [],
    why: "A new vitreous haemorrhage can hide a retinal tear or detachment. It fires on the " +
         "sign itself, so it does not depend on how many conditions list the sign (founder " +
         "decision 4, 2026-12-21: change the partial-match rule so common signs can be listed).",
    status: "UNVERIFIED"
  },
  {
    id: "abnormal_red_reflex",
    fires_when: "A dull or absent red reflex is recorded in either eye in the paediatric module, with no white reflex",
    match: "Dull or absent red reflex — URGENT referral",
    level: "urgent", uses: [],
    why: "Founder decision 31: an absent or asymmetric red reflex is abnormal and needs urgent " +
         "referral for cataract or retinoblastoma (Bowman & Foster, Community Eye Health " +
         "2019;32(107):54); NICE NG12 advises considering urgent referral within two weeks for " +
         "an absent red reflex.",
    status: "UNVERIFIED"
  },
  {
    id: "child_headache_raised_icp",
    fires_when: "A child (under 18) has a headache with vomiting or limited abduction, and no bilateral disc swelling is recorded",
    match: "Headache in a child with",
    level: "urgent", uses: [],
    why: "Founder decision 36. Vomiting was associated with potentially urgent intracranial conditions in " +
         "children under 6 with acute headache, though only 2.3% of 1,455 had one (Raucci 2023, Cephalalgia " +
         "43(6), doi 10.1177/03331024231164361). In acute squint in children, 24% had a neurological emergency " +
         "and 8.65% a brain tumour (Garone 2021, Eur J Paediatr Neurol 32:80-85, doi 10.1016/j.ejpn.2021.03.016). " +
         "The wording names the explained exceptions; nothing hides the alert.",
    status: "UNVERIFIED"
  },
  {
    id: "child_headache_reduced_vision",
    fires_when: "A child (under 18) has a headache with reduced vision, without vomiting, limited abduction or bilateral disc swelling",
    match: "Headache with reduced vision in a child",
    level: "warn", uses: [],
    why: "Founder decision 36: papilledema was more common in secondary headaches in children " +
         "(Yayici Koken 2021, Brain Dev 43(3):372-379, doi 10.1016/j.braindev.2020.10.007).",
    status: "UNVERIFIED"
  },
  {
    id: "chiasm_field_loss_urgent",
    fires_when: "Outer (temporal) field loss is recorded with sudden onset, severe pain or double vision",
    match: "Outer (temporal) field loss with",
    level: "urgent", uses: [],
    why: "Founder decision 46. Sudden severe headache is the main symptom of pituitary apoplexy, sometimes with " +
         "visual disturbance or ocular palsy, and untreated corticotropic deficiency may be life threatening " +
         "(Briet 2015, Endocr Rev 36(6):622-645, doi 10.1210/er.2015-1042).",
    status: "UNVERIFIED"
  },
  {
    id: "chiasm_field_loss",
    fires_when: "Outer (temporal) field loss is recorded without sudden onset, severe pain or double vision",
    match: "Outer (temporal) field loss —",
    level: "warn", uses: [],
    why: "Founder decision 46. A field defect in both eyes points to the chiasm and needs brain imaging; in one " +
         "eye only, a nasal retinal detachment is among the causes, so the retina is examined dilated.",
    status: "UNVERIFIED"
  },
  {
    id: "leukocoria",
    fires_when: "A white red-reflex is recorded in either eye in the paediatric module",
    match: "Leukocoria (white pupil reflex) — URGENT referral",
    level: "urgent", uses: [],
    why: "Retinoblastoma until proven otherwise; congenital cataract, Coats disease, persistent " +
         "fetal vasculature and retinopathy of prematurity also present this way.",
    src: "CHECT leaflet for opticians, citing NICE NG12 (urgent referral within two weeks; phone the department)",
    status: "VERIFIED", verified_by: "founder", verified_on: "2026-12-21"
  }
];


/* ── THE DERIVED RULE (Phase 4 F-1) ──
   Not one of the 16 above: it is a single rule that fires for ANY urgent
   condition reaching the shown differential, which is how alert coverage went
   from 12 of 63 urgent conditions to 63 of 63. Declared separately because a
   reviewer judges it differently — it is a policy, not a clinical trigger. */
var RED_FLAG_DERIVED_RULE = {
  id: "derived_urgent_in_differential",
  fires_when: "Any condition marked urgent in the knowledge base reaches the shown " +
              "differential above the derived-alert score floor, and no hand-written " +
              "rule above already names it",
  match: "urgent condition in the differential",
  level: "urgent",
  uses: ["derived_alert_min"],
  why: "Before this rule, 51 of 63 urgent conditions — including Chemical Eye Burn, " +
       "Open Globe Injury and Microbial Keratitis — appeared in the differential " +
       "marked URGENT but raised no banner. The clinician was not blind, but the " +
       "urgency was one line of small text rather than an alert.",
  status: "UNVERIFIED",
  note: "Clinician-authored conditions are excluded from this rule and alert " +
        "through their own attributed path, so an unreviewed personal condition " +
        "can never produce an alert that reads as reviewed content."
};

/* ── THE CLINICIAN-AUTHORED RULE ──
   The founder decided (2026-08-02) that a clinician may mark their own
   condition urgent. Declared here because the register must account for every
   banner the product can show — including the ones it did not write. */
var RED_FLAG_OVERLAY_RULE = {
  id: "overlay_urgent",
  fires_when: "A condition the clinician wrote themselves, and marked urgent, reaches " +
              "the shown differential above the overlay score floor",
  match: "YOUR ALERT",
  level: "urgent",
  uses: ["overlay_floor"],
  why: "This is the one alert in the product that no reviewer has seen, so it is " +
       "the one that most needs to announce itself. It is APPENDED after the core " +
       "alerts rather than merged into them, and carries the author's name and " +
       "'not clinically reviewed' in the banner text itself. A mistaken personal " +
       "urgent therefore costs an extra line on screen — never a missing red flag.",
  status: "UNVERIFIED",
  note: "Not signed off in the sense the others are: the CONTENT is written by " +
        "whichever clinician authored the condition. What the founder signs off " +
        "is the mechanism and the attribution wording."
};

/* ── WHEN THE ENGINE ITSELF FAILS ──
   Not clinical rules: notices that the engine could not do its job on this
   record. Declared because the register accounts for every banner the
   product can show. Before these existed, a failure anywhere in a run ended
   it before the red-flag stage — the alert box was simply empty, which reads
   exactly like "nothing to worry about". */
var RED_FLAG_SYSTEM_RULES = [
  {
    id: "engine_differential_failed",
    fires_when: "The engine could not read the record or build the differential " +
                "(a malformed record, or a knowledge-base entry it cannot score)",
    match: "Entopic could not finish",
    level: "warn",
    uses: [],
    why: "The differential is cleared rather than left showing the previous run's " +
         "list, and the red-flag rules still run on whatever findings were read. " +
         "The clinician is told plainly that the list is missing and why.",
    status: "UNVERIFIED",
    note: "Wording is engineering text, not a clinical statement."
  },
  {
    id: "engine_redflags_failed",
    fires_when: "The red-flag rules themselves could not run on this record",
    match: "Red-flag checks could not run on this record",
    level: "urgent",
    uses: [],
    why: "An empty alert box must never mean 'the checks failed'. If they cannot " +
         "run, that is itself the most urgent thing on screen.",
    status: "UNVERIFIED",
    note: "Wording is engineering text, not a clinical statement."
  }
];

/* Everything a reviewer still has to sign off. */
function redFlagsUnverified() {
  return RED_FLAG_RULES.concat([RED_FLAG_DERIVED_RULE, RED_FLAG_OVERLAY_RULE], RED_FLAG_SYSTEM_RULES)
    .filter(function (r) { return r.status !== "VERIFIED"; });
}

if (typeof module !== "undefined" && module.exports) {
  module.exports = {
    RED_FLAG_RULES: RED_FLAG_RULES,
    RED_FLAG_DERIVED_RULE: RED_FLAG_DERIVED_RULE,
    RED_FLAG_OVERLAY_RULE: RED_FLAG_OVERLAY_RULE,
    RED_FLAG_SYSTEM_RULES: RED_FLAG_SYSTEM_RULES,
    redFlagsUnverified: redFlagsUnverified
  };
}
