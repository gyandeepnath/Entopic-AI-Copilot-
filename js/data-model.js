/* ═══════════════════════════════════════════════════════════════ */
/* ENTOPIC — DATA MODEL                                            */
/* Constants, blank visit, exam steps, symptom categories,         */
/* clinical reference values                                       */
/* ═══════════════════════════════════════════════════════════════ */
"use strict";

/* ═══════════════════════════════════════════════════════════════ */
/* TOKEN ALIASES — single source of truth for synonyms             */
/*                                                                  */
/* Different inputs that mean the SAME clinical thing must feed the */
/* engine the SAME token, or the differential fragments depending   */
/* on which phrasing the clinician happened to pick. Every producer */
/* (symptom chips, free-text, findings, derived measurements) is    */
/* canonicalised through this map inside the engine's addToken, and */
/* the KB is authored against the canonical (right-hand) tokens.    */
/*                                                                  */
/* Only EXACT synonyms belong here (word-order variants, identical  */
/* meaning). Graded tiers that legitimately co-exist (e.g. high_iop */
/* > 21 vs very_high_iop > 30, which BOTH fire above 30) are NOT    */
/* aliases — they are distinct, cumulative signals. A test enforces */
/* that no alias key is ever consumed by the KB. NEEDS_CLINICAL_    */
/* REVIEW candidates with any nuance are left OUT and flagged to    */
/* the founder rather than merged.                                  */
/* ═══════════════════════════════════════════════════════════════ */
var TOKEN_ALIASES = {
  /* near-vision blur — "Difficulty focusing near" == "Blurred near vision" */
  blur_near: "near_blur",
  /* reading — "Trouble reading / near tasks" == "Difficulty reading" */
  reading_difficulty: "difficulty_reading",
  /* epiphora — "Excess tearing" / "Overflowing tears" == "Watery eyes" */
  tearing: "watering",
  excess_tearing: "watering",
  /* generic vision loss — "General vision loss" == "Reduced overall vision" */
  vision_loss: "reduced_vision",
  /* naming consistency with high_iop / normal_iop (a rename, not a merge) */
  IOP_very_high: "very_high_iop"
};

/* Canonicalise a single token through the alias map (identity if none). */
function canonicalToken(t) {
  return (t && TOKEN_ALIASES[t]) ? TOKEN_ALIASES[t] : t;
}


/* ── EXAM STEPS (22 steps, sidebar navigation) ── */

var STEPS = [
  { id: "demographics",     l: "Demographics",        c: "Registration",    n: "01" },
  { id: "chief_complaint",  l: "Chief Complaint",     c: "Registration",    n: "02" },
  { id: "hx_ocular",        l: "Ocular History",      c: "History",         n: "03" },
  { id: "hx_medical",       l: "Medical / Systemic",  c: "History",         n: "04" },
  { id: "hx_family",        l: "Family & Social",     c: "History",         n: "05" },
  { id: "va",               l: "Visual Acuity",       c: "Examination",     n: "06" },
  { id: "refraction",       l: "Refraction",          c: "Examination",     n: "07" },
  { id: "dilation",         l: "Dilation",            c: "Examination",     n: "08" },
  { id: "slit_lamp",        l: "Slit Lamp",           c: "Examination",     n: "09" },
  { id: "iop",              l: "IOP / Tonometry",     c: "Examination",     n: "10" },
  { id: "pupil",            l: "Pupils",              c: "Examination",     n: "11" },
  { id: "motility",         l: "Ocular Motility",     c: "Examination",     n: "12" },
  { id: "bv",               l: "Binocular Vision",    c: "Examination",     n: "13" },
  { id: "gonioscopy",       l: "Gonioscopy",          c: "Examination",     n: "14" },
  { id: "fundus",           l: "Fundus / Posterior",   c: "Examination",     n: "15" },
  { id: "neuro",            l: "Neuro-Ophthalmology",  c: "Examination",     n: "16" },
  { id: "investigations",   l: "Investigations",      c: "Investigations",  n: "17" },
  { id: "diagnosis",        l: "Diagnosis / DDx",     c: "Assessment",      n: "18" },
  { id: "plan",             l: "Plan / Management",   c: "Management",      n: "19" },
  { id: "coding",           l: "ICD-10 Coding",       c: "Documentation",   n: "20" },
  { id: "report",           l: "Report",              c: "Documentation",   n: "21" },
  { id: "prescription",     l: "Prescription",        c: "Documentation",   n: "22" },

  /* ── OPTIONAL MODULES ──────────────────────────────────────────
     The core flow stays 22 steps. These appear in the sidebar only
     when switched on for a patient (V.modules), so a routine exam is
     unchanged while a paediatric / low-vision / contact-lens case has
     a proper section instead of being squeezed into free text. */
  { id: "paediatric",   l: "Paediatric",     c: "Optional modules", n: "P", opt: "paediatric" },
  { id: "low_vision",   l: "Low Vision",     c: "Optional modules", n: "L", opt: "low_vision" },
  { id: "contact_lens", l: "Contact Lens",   c: "Optional modules", n: "C", opt: "contact_lens" }
];

/* Modules the clinician can switch on for a visit. */
var EXAM_MODULES = [
  { id: "paediatric",   label: "Paediatric",   blurb: "Fixation, objective acuity, cycloplegic Rx, amblyopia and squint work-up." },
  { id: "low_vision",   label: "Low Vision",   blurb: "Goals, magnification, aids trialled, lighting, functional field and support." },
  { id: "contact_lens", label: "Contact Lens", blurb: "Fitting, lens parameters, fluorescein pattern, over-refraction and aftercare." }
];

/* Is an optional module switched on for the current visit? */
function moduleOn(id) {
  return !!(typeof V !== "undefined" && V && V.modules && V.modules[id]);
}

/* Specialty-clinic sections are appended to STEPS once js/clinics.js has
   loaded. They behave exactly like optional modules: hidden until the pack
   that owns them is switched on for the visit. */
function registerClinicSteps() {
  if (typeof clinicAllSteps !== "function") return;
  clinicAllSteps().forEach(function (cs) {
    for (var i = 0; i < STEPS.length; i++) if (STEPS[i].id === cs.id) return;
    STEPS.push({ id: cs.id, l: cs.label, c: "Specialty clinic", n: "◆", clinic: cs.packId });
  });
}


/* ═══════════════════════════════════════════════════════════════ */
/* VISUAL ACUITY CONSTANTS                                         */
/* ═══════════════════════════════════════════════════════════════ */

/* Metric (Snellen 6m) */
var VA_M = [
  "6/4", "6/5", "6/6", "6/7.5", "6/9", "6/12", "6/15",
  "6/18", "6/24", "6/36", "6/60", "3/60", "1/60",
  "HM", "PL+", "PL-", "NPL"
];

/* Imperial (Snellen 20ft) — parallel to VA_M for display */
var VA_I = [
  "20/13", "20/16", "20/20", "20/25", "20/30", "20/40", "20/50",
  "20/60", "20/80", "20/120", "20/200", "20/400", "20/1200",
  "HM", "PL+", "PL-", "NPL"
];

/* Near VA (N-notation) */
var VA_N = [
  "N4", "N5", "N6", "N8", "N10", "N12",
  "N14", "N18", "N24", "N36", "N48"
];

/* (VA_LOG, a "LogMAR equivalents" list, was removed: nothing read it, and
   its first entries did not match the Snellen list above — 6/4 is about
   -0.18 logMAR, not -0.10. LogMAR conversion lives in vaLogMAR(),
   js/engine-inputs.js.) */

/* Chart types */
var CHART_TYPES = [
  "Snellen",
  "LogMAR/ETDRS",
  "Sheridan-Gardiner",
  "Kay Pictures",
  "Lea Symbols",
  "Teller Acuity Cards",
  "HOTV",
  "Cardiff Cards",
  "Preferential Looking",
  "Custom"
];

/* Age-adaptive chart recommendations */
var AGE_CHART_MAP = {
  "0-2":   ["Preferential Looking", "Teller Acuity Cards", "Cardiff Cards"],
  "2-4":   ["Kay Pictures", "Lea Symbols", "Cardiff Cards"],
  "4-7":   ["Lea Symbols", "HOTV", "Sheridan-Gardiner", "Kay Pictures"],
  "7-16":  ["Snellen", "LogMAR/ETDRS", "Sheridan-Gardiner"],
  "16+":   ["Snellen", "LogMAR/ETDRS"]
};


/* ═══════════════════════════════════════════════════════════════ */
/* REFRACTION CONSTANTS                                            */
/* ═══════════════════════════════════════════════════════════════ */

var RX_METHODS = [
  "Subjective",
  "Cycloplegic",
  "Static retinoscopy",
  "Dynamic retinoscopy (MEM)",
  "Autorefractor only",
  "Autorefractor + subjective",
  "Trial frame",
  "Phoropter",
  "Over-refraction (CL)"
];

/* Sphere values for dropdown */
var RX_SPH_VALUES = [];
(function() {
  for (var i = -20; i <= 20; i += 0.25) {
    var v = i.toFixed(2);
    if (i > 0) v = "+" + v;
    RX_SPH_VALUES.push(v);
  }
})();

/* Cylinder values */
var RX_CYL_VALUES = [];
(function() {
  for (var i = -8; i <= 0; i += 0.25) {
    RX_CYL_VALUES.push(i.toFixed(2));
  }
})();

/* Axis values */
var RX_AX_VALUES = [];
(function() {
  for (var i = 1; i <= 180; i++) {
    RX_AX_VALUES.push(i);
  }
})();

/* Add values */
var RX_ADD_VALUES = [];
(function() {
  for (var i = 0.25; i <= 4.00; i += 0.25) {
    RX_ADD_VALUES.push("+" + i.toFixed(2));
  }
})();


/* ═══════════════════════════════════════════════════════════════ */
/* DILATION DRUGS                                                  */
/* ═══════════════════════════════════════════════════════════════ */

var DIL_DRUGS = [
  "",
  "Tropicamide 0.5%",
  "Tropicamide 1%",
  "Cyclopentolate 0.5%",
  "Cyclopentolate 1%",
  "Phenylephrine 2.5%",
  "Phenylephrine 10%",
  "Atropine 0.5%",
  "Atropine 1%",
  "Tropicamide + Phenylephrine",
  "Cyclopentolate + Tropicamide",
  "Cyclopentolate + Phenylephrine"
];


/* ═══════════════════════════════════════════════════════════════ */
/* BINOCULAR VISION — MORGAN'S NORMS                               */
/* ═══════════════════════════════════════════════════════════════ */

var MORGANS = {
  ph_d:    "1 exo ±2Δ",
  ph_n:    "3 exo ±3Δ",
  bo_d:    "9/19/10",
  bi_d:    "—/7/4",
  bo_n:    "17/21/11",
  bi_n:    "13/21/13",
  npc:     "≤5 cm",
  aca:     "3:1 to 5:1",
  nra:     "+2.00 to +2.50",
  pra:     "-2.00 to -2.50",
  baf:     "≥8 cpm",
  maf:     "≥12 cpm",
  stereo:  "≤40 sec arc"
};


/* ═══════════════════════════════════════════════════════════════ */
/* TONOMETRY METHODS                                               */
/* ═══════════════════════════════════════════════════════════════ */

var IOP_METHODS = [
  "GAT (Goldmann)",
  "NCT (Non-contact)",
  "iCare (Rebound)",
  "Tono-Pen",
  "Perkins",
  "Dynamic Contour (DCT)",
  "Ocular Response Analyzer"
];


/* ═══════════════════════════════════════════════════════════════ */
/* TEMPORAL PATTERN OPTIONS                                        */
/* ═══════════════════════════════════════════════════════════════ */

var TEMPORAL_ONSET = [
  { key: "acute",        label: "Sudden" },
  { key: "gradual",      label: "Gradual" },
  { key: "progressive",  label: "Progressive" },
  { key: "recurrent",    label: "Recurrent" },
  { key: "intermittent", label: "Intermittent" },
  { key: "seasonal",     label: "Seasonal" },
  { key: "chronic",      label: "Chronic" }
];

var TEMPORAL_DURATION = [
  { key: "hours",   label: "Hours" },
  { key: "days",    label: "Days" },
  { key: "weeks",   label: "Weeks" },
  { key: "months",  label: "Months" },
  { key: "years",   label: "Years" }
];

var TEMPORAL_COURSE = [
  { key: "improving",  label: "Improving" },
  { key: "stable",     label: "Stable" },
  { key: "worsening",  label: "Worsening" },
  { key: "variable",   label: "Variable" }
];

/* ── REFERRAL DESTINATIONS AND URGENCY ──
   Moved here from inline <option> markup in ui-pages-2.js. The research
   corpus checks a stored referral against this list before letting it into a
   de-identified export — a value that arrived from a restored backup or a
   synced record never passed through the dropdown, and used to travel out as
   free text (found by tools/stress/privacy.js). Having the list as data also
   stops each label being written twice, which is how a list drifts.

   These are ROUTING categories, not a clinical standard; the urgency wording
   is the founder's to confirm and asserts no guideline timeframe. */
var REFERRAL_TARGETS = [
  "Ophthalmologist",
  "Cornea specialist",
  "Glaucoma specialist",
  "Retina specialist",
  "Neuro-ophthalmologist",
  "Paediatric ophthalmologist",
  "GP / Physician",
  "Neurologist",
  "Endocrinologist"
];

var REFERRAL_URGENCIES = [
  "Routine",
  "Soon (within 2 weeks)",
  "Urgent (within 48 hours)",
  "Emergency (same day)"
];



/* ═══════════════════════════════════════════════════════════════ */
/* EXPANDED SYMPTOM CATEGORIES                                     */
/* 12 groups, 150+ symptoms — each maps to engine tokens           */
/* ═══════════════════════════════════════════════════════════════ */

var SYM_CATS = {

  /* ── 1. VISION — DISTANCE ── */
  "Vision — Distance": {
    refractive_surprise: "Unexpected need for glasses after cataract or lens surgery",
    rapid_myopia_progression: "Short-sight getting stronger quickly",
    night_distance_blur: "Distance blur only in dim light or when driving at night",
    myopic_shift: "Becoming more short-sighted / reading without glasses again",
    poor_fixation_infant: "Baby does not fix on or follow faces",
    high_astigmatism: "High astigmatism (strong cylinder in glasses)",
    high_hyperopia: "Very long-sighted (high hyperopia)",
    distance_blur:       "Blurred distance vision",
    squinting:           "Squinting to see far",
    better_near:         "Better near than far",
    clear_near:          "Clear near vision",
    reduced_vision:      "Reduced overall vision",
    high_myopia:         "Very short-sighted (high myopia)",
    image_size_difference: "Objects look a different size in each eye"
  },

  /* ── 2. VISION — NEAR ── */
  "Vision — Near": {
    near_blur:           "Blurred near vision",
    blur_near:           "Difficulty focusing near",
    difficulty_reading:  "Difficulty reading",
    holding_far:         "Holding things far to read",
    near_strain:         "Strain during near work",
    losing_place_reading: "Losing place while reading"
  },

  /* ── 3. VISION — QUALITY ── */
  "Vision — Quality": {
    pattern_glare: "Stripes or lines of text shimmer, blur or move",
    glucose_linked_blur: "Vision changes with blood sugar level",
    oscillopsia_head_movement: "Vision bounces when walking or moving the head",
    size_distortion_episodes: "Episodes where things look too big, too small or far away",
    palinopsia_afterimages: "Images linger or repeat after looking away",
    visual_static: "Constant fine flicker or TV-like static over all of vision",
    formed_hallucinations: "Seeing people, faces or patterns that are not there",
    congenital_night_blindness: "Night blindness since early childhood, not worsening",
    light_arcs_streaks: "Light streaks, arcs or reflections from lights",
    temporal_dark_crescent: "Dark crescent or shadow at the side of vision",
    variable_blur:       "Variable / fluctuating blur",
    fluctuating_blur:    "Vision comes and goes",
    distortion:          "Distortion / metamorphopsia",
    ghosting:            "Ghosting / shadow images",
    shadowing:           "Shadow around objects",
    glare:               "Glare / dazzle",
    halos:               "Halos around lights",
    micropsia:           "Objects appear smaller",
    central_blur:        "Central vision blurred",
    central_scotoma:     "Dark spot in center",
    color_vision_loss:   "Colour vision change",
    scintillating_scotoma: "Shimmering / zig-zag light patch",
    oscillopsia:         "Objects appear to shake / wobble",
    reduced_contrast:    "Reduced contrast / washed out",
    night_blindness:     "Difficulty seeing at dark / night",
    morning_blur:        "Blurred vision on waking"
  },

  /* ── 4. VISION — FIELD LOSS ── */
  "Vision — Field Loss": {
    field_loss:          "Part of vision missing",
    curtain_vision:      "Curtain / shadow across vision",
    peripheral_field_loss: "Side vision missing",
    tunnel_vision:       "Tunnel vision",
    field_loss_half:     "Half of vision gone",
    temporal_field_loss: "Outer (temporal) vision lost",
    quadrant_field_loss: "Quarter of vision gone",
    sectoral_blur:       "Blurred in one area only",
    transient_vision_loss: "Temporary complete vision loss"
  },

  /* ── 5. VISION — SUDDEN ── */
  "Vision — Sudden Changes": {
    heat_induced_dimming: "Vision dims with heat, exercise or a hot bath, then recovers",
    bilateral_transient_dimming: "Both eyes dim or grey out together for a few minutes",
    acute_myopic_shift: "Distance vision suddenly blurred, near still clear",
    sudden_vision_loss:  "Sudden complete vision loss",
    progressive_vision_loss: "Progressively worsening vision",
    vision_loss:         "General vision loss",
    rapid_change:        "Rapid change in vision"
  },

  /* ── 6. PAIN & DISCOMFORT ── */
  "Pain & Discomfort": {
    electric_face_pain: "Electric-shock face pain set off by touch or chewing",
    cluster_attacks: "Attacks of severe one-sided pain around the eye",
    neck_pain: "Neck pain on one side",
    sudden_severe_headache: "Sudden, severe 'worst ever' headache",
    ear_cartilage_inflammation: "Red, painful outer ear (spares the earlobe)",
    pain_with_normal_looking_eye: "Ongoing eye pain though the eye looks normal",
    pain:                "Eye pain (general)",
    pain_acute:          "Sharp / sudden pain",
    pain_severe:         "Severe pain",
    pain_moderate:       "Moderate pain",
    pain_morning:        "Pain on waking",
    pain_eye_movement:   "Pain on eye movement",
    deep_boring_pain:    "Deep, boring / aching pain",
    pain_worse_night:    "Pain worse at night / wakes from sleep",
    burning:             "Burning / stinging",
    foreign_body_sensation: "Foreign body sensation",
    grittiness:          "Gritty / sandy feeling",
    asthenopia:          "Eye strain / fatigue",
    eye_strain:          "Tired eyes",
    headache:            "Headache",
    headache_near:       "Headache after near work",
    tenderness:          "Tenderness around eye",
    photophobia:         "Light sensitivity",
    photophobia_mild:    "Mild light sensitivity",
    jaw_claudication:    "Jaw pain / cramping when chewing",
    scalp_tenderness:    "Tender scalp / temples",
    contact_lens_discomfort: "Discomfort with contact lenses"
  },

  /* ── TRAUMA & INJURY ── */
  "Trauma & Injury": {
    laser_exposure: "Looked into a laser beam / laser pointer",
    electrical_injury: "Electric shock or lightning strike",
    recent_eye_trauma:   "Recent blow / injury to the eye",
    chemical_splash:     "Chemical / liquid splashed into eye",
    high_speed_particle: "Metal grinding / high-speed particle hit eye"
  },

  /* ── 7. EXTERNAL / SURFACE ── */
  "External & Surface": {
    mucus_fishing: "Repeatedly pulling mucus strands from the eye",
    hyperpurulent_discharge: "Heavy pus that quickly returns after wiping",
    bloody_tears: "Blood-stained tears",
    redness:             "Redness",
    sectoral_redness:    "Redness in one sector / patch",
    chronic_redness:     "Persistent redness",
    dryness:             "Dryness",
    itching_dominant:    "Itching (main symptom)",
    itching_lashes:      "Itching at lash line",
    tearing:             "Excess tearing",
    watering:            "Watery eyes",
    excess_tearing:      "Overflowing tears",
    purulent_discharge:  "Thick yellow/green discharge",
    watery_discharge:    "Clear watery discharge",
    ropy_discharge:      "Stringy / ropy discharge",
    stringy_mucus:       "Stringy mucus",
    discharge:           "Discharge (general)",
    lid_crusting:        "Crusting on lids",
    lid_sticking_morning: "Lids stuck together on waking",
    morning_stickiness:  "Morning stickiness",
    irritation:          "General irritation",
    chronic_irritation:  "Persistent irritation", red_patch: "Red patch or blood spot on the white of the eye"
  },

  /* ── 8. LID & PERIOCULAR ── */
  "Lid & Periocular": {
    bilateral_mydriasis: "Both pupils large and slow to react",
    lid_lifts_on_gaze: "Lid lifts when the eye looks in or down",
    tadpole_pupil: "Pupil briefly pulls into a teardrop shape",
    nasal_crusting_epistaxis: "Nosebleeds or bloody crusting in the nose",
    enophthalmos: "Eye looks sunken or set back",
    proptosis_on_straining: "Eye bulges when bending, straining or crying",
    periocular_numbness: "Numb forehead, cheek or skin around the eye",
    tears_when_eating: "Tears when eating",
    cafe_au_lait_spots: "Coffee-coloured skin patches",
    lash_pulling: "Pulls out own lashes or brows",
    sudden_lid_lip_swelling: "Sudden puffy swelling of lids or lips",
    jaw_winking: "Lid lifts when chewing / sucking",
    cannot_open_eyes: "Hard to open eyes at will",
    hemifacial_twitching: "One side of face twitching",
    lid_twitching: "Eyelid twitching / flickering",
    rapidly_growing_lump: "Lid lump growing quickly",
    localized_lid_swelling: "Localized lid lump / swelling",
    lid_swelling_diffuse:   "Diffuse lid swelling",
    painless_lid_nodule:    "Painless lid nodule",
    medial_canthus_swelling: "Swelling near nose bridge",
    ptosis:                 "Drooping eyelid",
    fever:                  "Fever (systemic)",
    cracking_skin:          "Cracking skin at lid corners",
    localized_swelling:     "Localized swelling",
    proptosis:              "Bulging / protruding eye",
    lid_retraction:         "Upper lid pulled back (staring)",
    anisocoria: "Unequal pupil sizes", lagophthalmos: "Cannot close the eye fully", dermatomal_rash: "Rash or blisters on the forehead, scalp or nose (one side)"
  },

  /* ── 9. FLOATERS & FLASHES ── */
  "Floaters & Flashes": {
    coloured_circles: "Brief bright coloured circles or blobs in one side of vision",
    floaters:            "Floaters",
    sudden_floaters:     "Sudden onset of new floaters",
    flashes:             "Flashes of light",
    dark_spots:          "Dark spots in vision",
    vision_hazy:         "Hazy / smoky vision"
  },

  /* ── 10. DIPLOPIA & ALIGNMENT ── */
  "Diplopia & Alignment": {
    cannot_fuse_aligned: "Double vision stays even when the images are lined up with prisms",
    dhd_drift: "One eye drifts out when covered or tired, without the other eye moving",
    residual_eso_with_glasses: "Eye still turns in with full glasses on",
    alternate_day_squint: "Eye turn comes and goes on alternate days",
    childhood_head_tilt: "Head tilt since childhood (seen in old photos)",
    v_pattern: "V pattern: eyes more turned in looking down than looking up",
    a_pattern: "A pattern: eyes more turned in looking up than looking down",
    small_angle_deviation: "Small eye turn seen only on careful cover test",
    comitant_diplopia: "Double vision the same in every direction of gaze",
    diplopia_sustained_gaze: "Double vision after holding gaze in one direction",
    diplopia:            "Double vision (general)",
    double_vision_near:  "Double vision at near",
    horizontal_diplopia: "Horizontal double vision",
    vertical_diplopia:   "Vertical double vision",
    distance_diplopia:   "Double vision at distance",
    intermittent_diplopia: "Intermittent double vision",
    closing_one_eye:     "Closing one eye to see",
    intermittent_eye_out: "Eye drifting outward",
    eye_inward:          "Eye turning inward",
    constant_deviation:  "Constant eye turn",
    manifest_squint:     "Visible / obvious eye turn",
    vertical_eye_drift:  "One eye drifts upward",
    abnormal_head_posture: "Habitual head turn / tilt"
  },

  /* ── 11. ACCOMMODATION & FOCUS ── */
  "Accommodation & Focus": {
    distance_blur_after_near: "Distance blurry just after a spell of near work",
    latent_hyperopia_cycloplegia: "More long-sightedness found with dilating (cycloplegic) drops",
    difficulty_focusing:    "Difficulty focusing",
    difficulty_relaxing_focus: "Difficulty relaxing focus",
    difficulty_focus_change:  "Slow to change focus distance",
    slow_focus_shift:       "Slow focus shift near↔far",
    difficulty_sustaining_focus: "Cannot sustain focus",
    reduced_stamina:        "Visual stamina reduced",
    spasm:                  "Eyes locking / spasm",
    fatigue:                "Visual fatigue",
    reduced_amplitude:      "Reduced focusing ability"
  },

  /* ── 12. FUNCTIONAL & ENVIRONMENTAL ── */
  "Functional & Environmental": {
    monovision_intolerance: "Trouble with one eye set for near (monovision)",
    varifocal_difficulty: "Trouble adapting to varifocals / progressives",
    new_glasses_intolerance: "Problems since getting new glasses",
    visual_motion_sensitivity: "Busy scenes, scrolling or crowds make me dizzy",
    reduced_stereopsis: "Poor depth perception / 3D vision",
    excessive_thirst: "Very thirsty and passing a lot of urine",
    visuospatial_difficulty: "Cannot find things in plain view or judge space, though eyes test well",
    dry_mouth: "Dry mouth (needs water to swallow food)",
    worse_evening:           "Symptoms worse by evening",
    screen_use_exacerbation: "Worse with screen use",
    uv_exposure:             "Recent UV / welding / snow-glare exposure",
    contact_lens_intolerance: "Contact lens intolerance",
    reduced_wear_time:       "Reduced CL wearing time",
    worse_distance:          "Worse at distance",
    distance_problem:        "Problems at distance",
    reduced_tearing:         "Reduced tear production",
    unequal_vision:          "Vision different each eye",
    suppression:             "Ignoring one eye",
    vomiting:                "Nausea / vomiting",
    visual_disturbance:      "General visual disturbance",
    bilateral:               "Both eyes affected",
    reading_difficulty:      "Trouble reading / near tasks",
    difficulty_near:         "Difficulty with near vision",
    progressive_blur:        "Blur getting steadily worse"
  },

  /* ── 13. EYE MOVEMENT & NEURO (observations) ──
     Enterable observations that several neuro/motility conditions require,
     so those conditions can actually be surfaced from the exam. */
  "Eye Movement & Neuro": {
    limited_elevation: "Eye will not look up (in any direction)",
    nystagmus_dampens_convergence: "Nystagmus settles when the eyes turn in",
    so_overaction: "Eye shoots down when looking in toward the nose",
    io_overaction: "Eye shoots up when looking in toward the nose",
    voluntary_eye_shaking: "Can make the eyes shake on purpose",
    eyes_forced_upward: "Eyes forced upward, cannot look down",
    convergence_spasm: "Eyes cross with small pupils in episodes",
    head_thrusts: "Child jerks head to shift gaze",
    positional_vertigo: "Brief spinning when lying down or turning in bed",
    vertigo: "Spinning dizziness (vertigo)",
    chaotic_eye_movements: "Rapid chaotic darting eye movements",
    seesaw_nystagmus: "One eye rises while the other falls (see-saw)",
    direction_changing_nystagmus: "Nystagmus keeps reversing direction",
    upbeat_nystagmus: "Eyes drift down and beat upward",
    gaze_evoked_nystagmus: "Nystagmus only when looking to the side",
    eyes_fixed_downward: "Eyes held down, cannot look up (from infancy)",
    horizontal_gaze_palsy: "Both eyes cannot look to one side",
    vertical_gaze_palsy: "Cannot look up or down",
    facial_numbness: "Numb face on one side",
    facial_weakness: "Weak or expressionless face",
    limb_weakness: "Weak legs or arms (e.g. trouble climbing stairs)",
    bulbar_weakness: "Trouble swallowing or slurred speech",
    confusion: "Confusion or drowsiness",
    ataxia: "Unsteady walking / poor balance",
    brainstem_symptoms: "Dizziness, unsteadiness, slurred speech or face/limb numbness",
    nonorganic_signs: "Test results that do not fit together (e.g. tunnel field that does not widen)",
    brisk_pupils_poor_vision: "Pupils react normally despite very poor vision",
    intractable_hiccups: "Hiccups, nausea or vomiting that will not stop",
    myelitis_symptoms: "Limb numbness, weakness or bladder trouble",
    seizure: "Seizure or fit",
    vestibuloauditory_symptoms: "New hearing loss, ringing in the ears or vertigo",
    nystagmus_other_eye:  "Nystagmus (eyes oscillating)",
    head_tilt:            "Compensatory head tilt / turn",
    eye_down_out:         "Eye rests down-and-out",
    limited_abduction:    "Eye won't turn outward",
    adduction_deficit:    "Eye won't turn inward",
    pupil_involvement:    "Pupil involved (dilated/unreactive)"
  },

  /* ── 14. CORNEA & SURFACE SIGNS ── */
  "Cornea & Surface Signs": {
    peripheral_infiltrate:     "Peripheral corneal infiltrate",
    stromal_inflammation:      "Corneal stromal inflammation",
    punctate_epithelial_lesions: "Punctate epithelial lesions",
    madarosis:                 "Lash loss (madarosis)"
  },

  /* ── 15. HISTORY & TRIGGERS ── */
  "History & Triggers": {
    early_visual_deprivation: "Cataract, droopy lid or corneal scar blocking vision in infancy",
    lost_contact_lens: "A contact lens went missing or may be stuck in the eye",
    sore_throat: "Sore throat with the red eye",
    nasal_symptoms: "Blocked nose, nosebleeds or crusting in the nose",
    recent_viral_history:     "Recent viral illness / cold",
    steroid_history:          "Steroid use (drops / systemic)",
    stress_history:           "Recent stress",
    history_trauma_or_infection: "Past trauma or infection"
  },

  "Systemic History": {
    immunosuppression_history: "HIV, transplant or immune-suppressing treatment",
    malignancy_history: "Cancer (now or before)",
    sti_history: "Sexually transmitted infection (e.g. syphilis)",
    neurological_disease_history: "Neurological disease (e.g. stroke, Parkinson's)",
    skin_disease_history: "Skin disease (e.g. rosacea, psoriasis, pemphigoid)",
    animal_contact_history: "Close contact with cats, dogs or farm animals",
    alcohol_tobacco_history: "Heavy alcohol or tobacco use",
    kidney_disease_history: "Kidney disease or dialysis",
    sinus_disease_history: "Sinus disease",
    hearing_loss_history: "Hearing loss",
    vegetative_trauma_history: "Eye injury with plant matter or soil",
    cardiovascular_history: "Heart disease, arrhythmia or high cholesterol",
    developmental_delay_history: "Developmental delay or a neurological condition in a child",
    radiation_history: "Radiotherapy to the head or neck",
    tb_history: "Tuberculosis (now or before)",
    systemic_infection_history: "Bloodstream infection, IV line or injecting drug use",
    recent_fever_history: "Recent fever illness (e.g. dengue, typhoid, malaria)",
    bowel_inflammation_history: "Inflammatory bowel disease",
    arthritis_history: "Arthritis, joint pain or back stiffness",
    bone_fragility_history: "Brittle bones or repeated fractures",
    pregnancy_history: "Pregnant or recently gave birth",
    polydactyly_history: "Extra fingers or toes (polydactyly)",
    head_injury_history: "Recent head injury",
    nutritional_deficiency_history: "Poor diet, malnutrition or weight-loss surgery",
    premature_birth_history: "Born premature or low birth weight",
    recent_major_surgery_history: "Recent major surgery, heavy blood loss or very low blood pressure"
  },

  "Medicines & Exposures": {
    prostaglandin_drop_use: "Prostaglandin glaucoma drops (e.g. latanoprost)",
    cancer_therapy_use: "Cancer medicines (chemotherapy, targeted or immune therapy)",
    anticoagulant_use: "Blood thinners",
    topical_anaesthetic_abuse: "Repeated use of numbing eye drops",
    amiodarone_use: "Amiodarone",
    topiramate_use: "Topiramate or another sulfa-type medicine",
    brimonidine_use: "Brimonidine drops",
    anticholinergic_use: "Antihistamine, antidepressant or other anticholinergic medicine",
    bisphosphonate_use: "Bisphosphonate (bone medicine)",
    rifabutin_use: "Rifabutin (TB / MAC medicine)",
    tamoxifen_use: "Tamoxifen",
    pentosan_use: "Pentosan polysulfate (bladder medicine)",
    phenothiazine_use: "Thioridazine or chlorpromazine",
    quinine_use: "Quinine",
    desferrioxamine_use: "Desferrioxamine (iron chelation)",
    vigabatrin_use: "Vigabatrin",
    fingolimod_use: "Fingolimod (MS medicine)",
    interferon_use: "Interferon treatment (e.g. for hepatitis, MS or melanoma)",
    ethambutol_use: "Ethambutol or isoniazid (TB medicines)",
    hcq_use: "Hydroxychloroquine or chloroquine",
    methanol_exposure: "Drank illicit or home-made alcohol",
    aminoglycoside_use: "Gentamicin or another aminoglycoside antibiotic",
    anticonvulsant_use: "Epilepsy medicine (e.g. phenytoin, carbamazepine)"
  }
};


/* ═══════════════════════════════════════════════════════════════ */
/* SLIT LAMP FINDINGS (expanded for knowledge base coverage)       */
/* ═══════════════════════════════════════════════════════════════ */

var SL_FINDINGS = {

  "Lids & Adnexa": [
    "Deep superior sulcus",
    "Eyelash lengthening (hypertrichosis)",
    "Deep upper lid sulcus",
    "Port-wine stain (face)",
    "Lid wiper staining (lid margin)",
    "Penetrating lid / orbital wound",
    "Temporal fossa fullness",
    "Periorbital ecchymosis",
    "Orbital crepitus (air under lid skin)",
    "S-shaped upper lid",
    "Firm mass at lateral brow",
    "Lacrimal gland mass (upper outer orbit)",
    "Black eschar (lid, nose or palate)",
    "Tense orbit (resists retropulsion)",
    "Globe displaced (non-axial)",
    "Mucoid / pus reflux on lacrimal sac pressure",
    "Firm mass above medial canthal tendon",
    "Bluish medial canthal swelling (newborn)",
    "Long thick lashes (trichomegaly)",
    "Malar festoons (cheek bags)",
    "Lateral upper lid fullness (lacrimal gland prolapse)",
    "Lower lid fat bulging",
    "S-shaped lid with soft thickened tissue",
    "Broken lashes of uneven length",
    "Thickened lichenified lid skin",
    "Fluctuant lid swelling (pus pointing)",
    "Dusky / black lid skin (necrosis)",
    "Clustered lid vesicles",
    "Epicanthal fold",
    "Full-thickness lid notch (coloboma)",
    "Lower lid skin fold turning lashes onto cornea",
    "Short narrow lid fissures (blepharophimosis)",
    "Brow ptosis (low brow)",
    "Lid mass weighing lid down",
    "Lid laceration — medial to punctum (canalicular)",
    "Lid laceration — margin involved",
    "Tiny white lid cysts (milia)",
    "Multiple small skin-coloured lid papules",
    "Translucent bluish lid cyst",
    "Dome-shaped lid naevus",
    "Purple vascular lid / conjunctival lesion",
    "Rough scaly lid patch (sun damage)",
    "Stuck-on waxy lid lesion",
    "Dome nodule with central keratin crater",
    "Firm red-violet lid nodule",
    "Keratotic / ulcerated lid lesion",
    "Blepharitis — anterior",
    "Blepharitis — posterior",
    "Chalazion",
    "Hordeolum (stye)",
    "Ptosis",
    "Entropion",
    "Ectropion",
    "Trichiasis",
    "Madarosis (lash loss)",
    "Meibomian gland plugging",
    "Meibomian gland dropout",
    "Lid edema — localized",
    "Lid edema — diffuse",
    "Lagophthalmos",
    "Incomplete blink",
    "Lid margin irregularity",
    "Cylindrical dandruff (Demodex)",
    "Collarettes",
    "Lash debris",
    "Lateral canthus inflammation",
    "Medial canthus swelling",
    "Dermatochalasis (excess lid skin)",
    "Xanthelasma (yellow lid plaque)",
    "Lid papilloma / wart",
    "Lid cyst (clear / pearly)",
    "Distichiasis (extra lash row)",
    "Lid contact dermatitis / eczema",
    "Phthiriasis (lice/nits on lashes)",
    "Zoster rash (forehead / V1 dermatome)",
    "Punctal stenosis (narrowed / closed punctum)"
  ],

  "Conjunctiva": [
    "Scleral buckle / drainage plate visible",
    "Sentinel episcleral vessels",
    "Dark brown scleral pigment at muscle insertions",
    "Slate-grey episcleral pigment (melanocytosis)",
    "Senile scleral plaque (grey patch in front of muscle insertion)",
    "Scleral staphyloma (bulging, uvea showing)",
    "Scleral abscess / suppuration",
    "Episcleral nodule (mobile)",
    "Scleral nodule (immobile, tender)",
    "Scleral thinning (bluish uveal show)",
    "Scleral necrosis (avascular white patch)",
    "Dilated episcleral veins",
    "Drainage tube or plate exposed",
    "Overhanging bleb (onto cornea)",
    "Encapsulated bleb (Tenon cyst)",
    "Bleb leak (Seidel positive)",
    "Bleb infiltrate (milky bleb)",
    "Filtering bleb",
    "Limbal impression ring (tight lens)",
    "Pseudopterygium (probe passes under)",
    "Dilated clear lymphatic channels (beaded)",
    "Waxy yellow-pink subconjunctival deposit",
    "Red-purple vascular conjunctival mass",
    "Flat perilimbal pigmentation (both eyes)",
    "Flat acquired pigmentation (one eye)",
    "Conjunctival papilloma (fleshy, vascular fronds)",
    "Bulbar injection sparing the limbus",
    "Conjunctival granuloma (nodular)",
    "Pseudomembrane / membrane on tarsal conjunctiva",
    "Blue sclera",
    "Injection over rectus insertion",
    "Orbital fat prolapse (yellow fornix mass)",
    "Dacryops (lateral fornix cyst)",
    "Diffuse injection",
    "Sectoral injection",
    "Ciliary flush",
    "Papillae",
    "Giant papillae",
    "Follicles",
    "Chemosis",
    "Subconjunctival hemorrhage",
    "Pinguecula",
    "Salmon-pink conjunctival mass",
    "Pterygium",
    "Conjunctival cyst",
    "Conjunctival foreign body",
    "Conjunctival edema",
    "Preauricular lymph node",
    "Cobblestone papillae",
    "Symblepharon (lid-globe adhesion)",
    "Conjunctival concretions"
  ],

  "Cornea": [
    "Coin-shaped keratic precipitates",
    "Descemet membrane detachment",
    "Retrocorneal membrane (downgrowth)",
    "Posterior embryotoxon",
    "Staining at three and nine o'clock",
    "Superior arcuate epithelial staining",
    "Diffuse annular punctate staining (solution)",
    "Multiple small infiltrates, epithelium intact",
    "Subepithelial infiltrates (nummular, post-viral)",
    "Peripheral furrow thinning inside arcus",
    "Peripheral corneal edema with clear centre",
    "White limbal girdle (Vogt)",
    "Seidel positive (wound leak)",
    "Posterior corneal surface excavation",
    "Scleralised cornea with blurred limbus",
    "Small corneal diameter (microcornea)",
    "Enlarged clear cornea (megalocornea)",
    "Cloudy corneal graft (graft edema)",
    "Endothelial graft detached from stroma",
    "Interface fluid cleft under LASIK flap",
    "LASIK flap striae or displaced flap",
    "Epithelial nests in flap interface",
    "Interface granular infiltrate (sands of Sahara)",
    "Subepithelial haze after surface ablation",
    "Diffuse ground-glass stromal clouding",
    "Whorl-like epithelial opacity (verticillata)",
    "Fine iridescent crystals throughout stroma",
    "Kayser-Fleischer ring",
    "Yellow stromal lipid deposit",
    "Deep polymorphic refractile stromal filaments",
    "Deep stromal flour-like dots (farinata)",
    "Anterior crocodile shagreen",
    "Posterior crocodile shagreen",
    "Fine stromal flecks (dandruff-like)",
    "Granular deposits with lattice lines",
    "Honeycomb subepithelial opacity",
    "Geographic Bowman-layer opacity",
    "Ring-shaped stromal infiltrate",
    "Branching crystalline stromal opacity",
    "Wreath-like patchy superficial infiltrate",
    "Reticular infiltrate with tentacle-like extensions",
    "Raised multifocal coarse epithelial lesions",
    "Disciform stromal edema with KPs beneath",
    "Epithelial defect",
    "Punctate staining (SPK)",
    "Dendritic ulcer",
    "Stromal infiltrate",
    "Corneal edema",
    "Corneal opacity — central",
    "Corneal opacity — peripheral",
    "Corneal opacity — band",
    "Corneal scar",
    "Guttata",
    "Descemet folds",
    "Pannus",
    "Fleischer ring",
    "Vogt striae",
    "Krukenberg spindle",
    "Corneal neovascularization",
    "Corneal foreign body",
    "Corneal thinning — central",
    "Corneal thinning — inferior",
    "Corneal thinning — generalized",
    "Irregular corneal surface",
    "Subepithelial nodules",
    "Bullae / blisters",
    "Limbal nodule",
    "Peripheral corneal ring (arcus)",
    "Reduced corneal sensation",
    "Keratic precipitates — fine (non-granulomatous)",
    "Keratic precipitates — stellate (diffuse)",
    "Keratic precipitates — mutton-fat (granulomatous)"
  ],

  "Anterior Chamber": [
    "Emulsified silicone oil (inverse hypopyon)",
    "Live worm in anterior chamber",
    "Microfilariae in anterior chamber",
    "Pseudohypopyon",
    "Vitreous in AC / strand to wound",
    "Retained lens fragment",
    "Blood in Schlemm canal (gonioscopy)",
    "Cyclodialysis cleft (gonioscopy)",
    "Silicone oil droplets in AC",
    "Lens particles in AC",
    "Shallow AC",
    "Cells — 0.5+",
    "Cells — 1+",
    "Cells — 2+",
    "Cells — 3+",
    "Cells — 4+",
    "Flare — 1+",
    "Flare — 2+",
    "Flare — 3+",
    "Flare — 4+",
    "Hypopyon",
    "Hyphema",
    "Fibrin",
    "Pigment dispersion"
  ],

  "Iris": [
    "Pupils brisk to light and near",
    "Anisocoria equal in dim and bright light",
    "Dilated pupil, no constriction to pilocarpine",
    "Small irregular pupils",
    "Light-near dissociation (pupils)",
    "Iris mass — amelanotic (yellow-white, fluffy)",
    "Persistent pupillary membrane strands",
    "Iris coloboma (keyhole pupil)",
    "Iridodialysis (iris root torn away)",
    "Yellow-orange vascular iris lesion (child)",
    "Iris cyst — stromal (translucent, within iris)",
    "Iris cyst — pigment epithelial (dark, behind iris)",
    "Iris naevus (flat pigmented spot)",
    "Iris pearls",
    "Peaked / distorted pupil",
    "Iris prolapse / incarcerated in wound",
    "Iridociliary cyst (iris bulge)",
    "Ectropion uveae",
    "Corectopia / polycoria",
    "Iridoschisis (split iris stroma)",
    "Iris bombe",
    "Lisch nodules",
    "Posterior synechiae",
    "Anterior synechiae",
    "Rubeosis iridis",
    "Transillumination defects",
    "Heterochromia",
    "Koeppe nodules",
    "Busacca nodules",
    "Iris atrophy",
    "Iris hypoplasia (aniridia)",
    "Iris mass / pigmented lesion"
  ],

  "Lens": [
    "White capsular plaque (after surgery)",
    "IOL — tilted / optic edge in pupil",
    "IOL — multifocal / extended depth of focus",
    "IOL optic opacification / calcification",
    "Anterior capsule contraction (phimosis)",
    "Distended capsular bag (fluid behind IOL)",
    "Shield-shaped anterior subcapsular plaque",
    "Posterior lenticonus",
    "Lens coloboma (notched lens edge)",
    "Lens subluxed down / inferonasally",
    "Sunflower cataract",
    "Oil-droplet central opacity",
    "Y-sutural opacity",
    "Lamellar (zonular) opacity with riders",
    "Blue-dot (cerulean) opacities",
    "IOL in anterior chamber",
    "Nuclear sclerosis — Grade 1",
    "Nuclear sclerosis — Grade 2",
    "Nuclear sclerosis — Grade 3",
    "Nuclear sclerosis — Grade 4+",
    "Cortical opacity",
    "PSC opacity",
    "PXF material",
    "Phacodonesis",
    "Subluxation",
    "IOL — in bag",
    "IOL — sulcus",
    "IOL — decentered",
    "PCO",
    "Aphakia",
    "White cataract",
    "Leukocoria (white pupillary reflex)",
    "Hypermature / Morgagnian cataract",
    "Anterior subcapsular opacity",
    "Anterior polar opacity",
    "Lenticonus (conical lens)",
    "Christmas-tree (polychromatic) opacity",
    "Snowflake cataract"
  ],

  "Tear Film": [
    "Contact lens deposits / poor lens wetting",
    "Dye disappearance delayed",
    "Syringing — patent to nose",
    "Syringing — reflux via same punctum",
    "Syringing — reflux via opposite punctum",
    "TBUT reduced (<10s)",
    "TBUT severely reduced (<5s)",
    "Tear meniscus low",
    "Tear meniscus absent",
    "Meibum quality poor — thick/paste",
    "Meibum quality poor — granular",
    "Schirmer reduced (<10mm)",
    "Schirmer severely reduced (<5mm)",
    "Tear film debris",
    "Tear film foamy"
  ]
};


/* ═══════════════════════════════════════════════════════════════ */
/* FUNDUS FINDINGS (expanded for knowledge base coverage)          */
/* ═══════════════════════════════════════════════════════════════ */

var FUN_FINDINGS = {

  "Optic Disc": [
    "Band (bow-tie) atrophy",
    "Temporal disc pallor",
    "Disc infiltration (fluffy, elevated)",
    "Peripapillary staphyloma",
    "Superior segmental disc hypoplasia",
    "Megalopapilla (very large disc)",
    "Morning glory disc (funnel, central glial tuft)",
    "Optociliary shunt vessels",
    "Increased C/D ratio",
    "C/D asymmetry >0.2",
    "NRR thinning",
    "NRR notching",
    "ISNT rule violation",
    "Disc hemorrhage",
    "Disc pallor — partial",
    "Disc pallor — total",
    "Disc edema — unilateral",
    "Disc edema — bilateral",
    "NVD (neovascularization disc)",
    "Peripapillary atrophy — alpha zone",
    "Peripapillary atrophy — beta zone",
    "Optic pit",
    "Tilted disc",
    "Disc melanocytoma (dark lesion)",
    "Disc coloboma / excavation",
    "Myelinated nerve fibres",
    "Optic disc drusen (buried / visible)"
  ],

  "Macula": [
    "Combined hamartoma (grey, elevated, tortuous vessels)",
    "RPE tear (scrolled edge beside a bare area)",
    "Multifocal shallow serous detachments (both eyes)",
    "Foveal laser burn (yellow spot or striated pigment)",
    "Foveal ellipsoid zone loss on OCT, fundus normal",
    "Paracentral pigment spots with yellow deposits (pentosan pattern)",
    "Refractile crystals around the fovea",
    "Wedge-shaped red-brown parafoveal lesions (AMN)",
    "Parafoveal grey-white patches, middle retina (PAMM)",
    "Macular pseudohole (ERM edge, OCT)",
    "Lamellar macular hole (OCT)",
    "Dome-shaped macula (OCT bulge in staphyloma)",
    "Focal choroidal excavation (OCT)",
    "RPE mottling over thick choroid, no fluid (pachychoroid)",
    "Reticular pseudodrusen",
    "Cuticular drusen (myriad small uniform drusen)",
    "Myopic foveoschisis (retinal splitting in staphyloma)",
    "Foveal schisis (spoke-wheel cysts)",
    "Radial drusen (honeycomb pattern)",
    "Coloboma-like macular lesion since childhood",
    "Yellow sub-RPE deposits along arcades (young adult)",
    "Butterfly or reticular pigment figure at fovea",
    "Yellow subfoveal vitelliform deposit (adult)",
    "Egg-yolk vitelliform macular lesion (child or young adult)",
    "Lacquer cracks",
    "Small grey subfoveal membrane in high myopia (myopic CNV)",
    "Intraretinal haemorrhage at a deep anastomosis (RAP)",
    "Orange-red subretinal nodules (polyps)",
    "Retinitis patches (white, inner retinal)",
    "Foveolitis (yellow-orange foveal lesion)",
    "Large yellow placoid macular lesion",
    "Drusen — small (<63μm)",
    "Drusen — medium (63-125μm)",
    "Drusen — large (>125μm)",
    "RPE changes",
    "Geographic atrophy",
    "Subretinal hemorrhage / CNV",
    "Subretinal fluid",
    "Macular edema — clinical",
    "Cystoid macular edema (CME)",
    "ERM / macular pucker",
    "Macular hole",
    "Foveal reflex absent",
    "Macular star",
    "Cherry red spot",
    "Bull's-eye maculopathy",
    "RPE detachment (PED)",
    "Torpedo lesion (macula)"
  ],

  "Vasculature": [
    "Multilayered haemorrhages, too many to count",
    "Refractile crystals in small arterioles",
    "Retinal arteriovenous malformation",
    "Creamy white vessels (lipaemia retinalis)",
    "Pale fundus with pale vessels",
    "Venous sausaging (segmented dilated veins)",
    "Arteriolar aneurysms at bifurcations",
    "Diffuse retinal whitening, no cherry-red spot",
    "Cilioretinal artery territory whitening",
    "Patchy retinal whitening with orange-white vessels",
    "Microaneurysms",
    "Dot-blot hemorrhages",
    "Flame hemorrhages",
    "Hard exudates",
    "Cotton wool spots",
    "Venous beading",
    "Venous looping",
    "IRMA",
    "NVE (neovascularization elsewhere)",
    "AV nicking",
    "Arteriolar narrowing",
    "Silver/copper wiring",
    "Dilated tortuous veins",
    "Sectoral hemorrhage",
    "Retinal embolus (Hollenhorst plaque)",
    "Sectoral retinal whitening (infarct)",
    "Roth spot (white-centred hemorrhage)"
  ],

  "Peripheral Retina": [
    "Peripheral subretinal haemorrhage / exudation",
    "Vasoproliferative tumour (peripheral yellow-red mass)",
    "Capillary haemangioblastoma (red nodule, feeder vessels)",
    "Meridional fold / complex",
    "Retinal tuft (cystic / zonular)",
    "Atrophic round hole",
    "Fixed / star folds (PVR)",
    "Shifting subretinal fluid (exudative RD)",
    "Tractional retinal detachment",
    "Retinal dialysis at ora serrata",
    "Giant retinal tear (very wide)",
    "ROP ridge / demarcation line (infant)",
    "Avascular peripheral retina",
    "Round pigment clumps along arcades (nummular)",
    "Golden metallic fundus sheen that fades in the dark",
    "Multiple small white dots, no pigment (albipunctate)",
    "Deep multifocal retinal necrosis, little vitritis",
    "Criss-crossing subretinal tracks",
    "Motile subretinal worm",
    "Lattice degeneration",
    "Retinal break",
    "Retinal tear — horseshoe",
    "Retinal tear — operculated",
    "Retinal detachment — partial",
    "Retinal detachment — total",
    "Retinoschisis",
    "Pavingstone degeneration",
    "White without pressure",
    "Astrocytic hamartoma (mulberry)",
    "Snail-track degeneration",
    "Peripheral cystoid degeneration",
    "CHRPE (flat dark RPE patch)",
    "Grouped pigmentation (bear tracks)"
  ],

  "Vitreous": [
    "Synchysis scintillans (settling crystals)",
    "Persistent hyaloid stalk / retrolental membrane",
    "Vitreous base avulsion",
    "Cyst with scolex (vitreous / subretinal)",
    "Vitreous membranes / veils",
    "Vitreous puff-balls (string of pearls)",
    "Retained lens fragment in vitreous",
    "Intraocular gas bubble",
    "PVD / Weiss ring",
    "Vitreous hemorrhage",
    "Vitreous cells",
    "Shafer sign (tobacco dust)",
    "Asteroid hyalosis",
    "Vitreous opacity"
  ],

  "Choroid": [
    "Chorioretinal coloboma (white bare-sclera gap, inferior, since birth)",
    "Multiple orange-red RPE patches (BDUMP)",
    "Dark choroidal detachment (suprachoroidal bleed)",
    "Sclopetaria (chorioretinal rupture, bare sclera)",
    "Creamy multifocal choroidal infiltrates",
    "Yellow choroidal patches (Elschnig spots)",
    "Coin-shaped chorioretinal atrophy patches (posterior pole)",
    "Mid-peripheral choroidal atrophy showing choroidal vessels or sclera (central island spared)",
    "Sub-RPE creamy infiltrates",
    "Many placoid lesions, posterior pole to periphery",
    "Linear streaks of chorioretinal spots",
    "Multiple small choroidal tubercles",
    "Choroidal granuloma (solitary, yellow)",
    "Multifocal serpiginoid choroiditis",
    "Choroidal effusion (smooth peripheral domes)",
    "Choroidal nevus — flat",
    "Choroidal lesion — elevated",
    "Yellow-white plaques along vascular arcades",
    "Choroidal folds",
    "Choroidal rupture",
    "Focal retinochoroiditis (active white lesion)",
    "Chorioretinal scar (pigmented / atrophic)"
  ]
};


/* ═══════════════════════════════════════════════════════════════ */
/* MEDICAL HISTORY — STRUCTURED FLAGS                              */
/* ═══════════════════════════════════════════════════════════════ */

var MED_FLAGS = [
  { key: "dm",          label: "Diabetes Mellitus" },
  { key: "htn",         label: "Hypertension" },
  { key: "autoimmune",  label: "Autoimmune Disease" },
  { key: "thyroid",     label: "Thyroid Disease" },
  { key: "asthma",      label: "Asthma / Atopy" },
  { key: "eczema",      label: "Eczema / Dermatitis" },
  { key: "ra",          label: "Rheumatoid Arthritis" },
  { key: "sle",         label: "SLE / Lupus" },
  { key: "ms",          label: "Multiple Sclerosis" },
  { key: "migraine",    label: "Migraine" }
];

var FAMILY_FLAGS = [
  { key: "glaucoma",    label: "Glaucoma" },
  { key: "amd",         label: "AMD" },
  { key: "rd",          label: "Retinal Detachment" },
  { key: "strabismus",  label: "Strabismus / Amblyopia" },
  { key: "dm",          label: "Diabetes" },
  { key: "keratoconus", label: "Keratoconus" },
  { key: "myopia_high", label: "High Myopia" },
  { key: "inherited",   label: "Other inherited eye disease" }
];

var OCULAR_HISTORY_FLAGS = [
  { key: "cl_wear",       label: "Contact Lens Wearer" },
  { key: "cl_soft",       label: "CL — Soft" },
  { key: "cl_rgp",        label: "CL — RGP" },
  { key: "cl_scleral",    label: "CL — Scleral" },
  { key: "trauma",        label: "Ocular Trauma History" },
  { key: "surgery",       label: "Previous Eye Surgery" },
  { key: "blepharitis",   label: "History of Blepharitis" },
  { key: "uveitis",       label: "History of Uveitis" },
  { key: "herpes",        label: "History of Herpes (HSV/HZV)" },
  { key: "amblyopia",     label: "History of Amblyopia" }
];


/* ═══════════════════════════════════════════════════════════════ */
/* BLANK VISIT DATA                                                */
/* Every field the visit tracks. This is the master schema.        */
/* ═══════════════════════════════════════════════════════════════ */

/* The normal word of each box that used to start filled in. New visits start
   these empty (founder, 2026-12-22) and "✓ Normal" writes the words. A visit
   without `boxes_start_empty` began filled, so there its own word still means
   "nobody touched this". `iris` and `media` have no box on any page. */
var EXAM_NORMALS = { "pupil.rapd": "None", "neuro.amsler": "Normal", "mot.versions": "Full", "mot.ductions": "Full",
  "mot.saccades": "Normal", "mot.pursuits": "Normal", "mot.hirsch": "Ortho", "mot.nystagmus": "None" };
["od", "os"].forEach(function (e) {
  var put = function (at, words) { for (var k in words) EXAM_NORMALS[at + k] = words[k]; };
  put("sl." + e + ".", { lids: "WNL", conj: "White and quiet", cornea: "Clear", cells: "0", flare: "0", iris: "Normal", ns: "0", c: "0", psc: "0" });
  put("pupil." + e + "_", { dir: "Brisk", cons: "Brisk" });
  put("fun." + e + ".", { media: "Clear", nrr: "ISNT preserved", disc: "Pink", margin: "Well-defined", mac: "Normal foveal reflex",
    vessels: "Normal A/V ratio", periph: "Flat, no breaks", vit: "Clear" });
});
function visitStartWord(v, path) { return v && v.boxes_start_empty ? "" : (EXAM_NORMALS[path] || ""); }

function blankVisit() {
  return {

    /* Current step */
    step: "demographics",
    boxes_start_empty: true,   /* see EXAM_NORMALS above */

    /* Chief Complaint */
    cc: "",
    /* The exam written as notes, and what the sorter put where (Undo). */
    exam_note: "", exam_note_put: [],
    foldarq: { F: "", O: "", L: "", D: "", A: "", R: "", S: "" },
    symptoms: [],
    temporal: { onset: "", duration: "", course: "" },

    /* History */
    hxO: {
      conditions: "", surgeries: "", glasses_rx: "", cl_type: "",
      medications: "", last_exam: "", flags: []
    },
    hxM: {
      conditions: "", medications: "", allergies: "",
      dm: false, htn: false, autoimmune: false, thyroid: false,
      asthma: false, eczema: false, ra: false, sle: false, ms: false, migraine: false,
      drug_list: []
    },
    hxF: {
      glaucoma: false, amd: false, rd: false, strabismus: false,
      dm: false, keratoconus: false, myopia_high: false, inherited: false,
      details: ""
    },
    hxS: { smoking: "", vdu: "", occupation: "" },

    /* Visual Acuity */
    va: {
      chart: "Snellen", dist: "6m",
      near_chart: "N-notation", near_dist: "40cm",
      od_un: "", os_un: "", ou_un: "",
      od_aid: "", os_aid: "",
      od_ph: "", os_ph: "",
      od_bva: "", os_bva: "",
      od_near: "", os_near: "",
      /* Pinhole interpretation + free remarks (fixation, cooperation,
         eccentric viewing, chart used at a non-standard distance, …). */
      ph_improves: "", remarks: ""
    },

    /* Refraction — staged to match the real clinical sequence:
       habitual correction → objective (AR / retinoscopy, dry or cycloplegic)
       → subjective → final prescription.
       NOTE: od_sph/od_cyl/od_ax/od_add (and os_) remain the SUBJECTIVE /
       working refraction — the engine and the spectacle advisor read these,
       so the field names are deliberately unchanged. */
    /* Published clinical scales (knowledge/clinical-scales.js). Answers are
       the clinician's explicit yes/no per eye, e.g.
         scales.areds_simplified = { od: { large_drusen: true, … }, os: {…} }
       An absent key means "not answered" and must never be read as "absent" —
       js/clinical-scales.js refuses to produce a risk figure until every
       required input has a real answer. */
    scales: {},

    rx: {
      method: "Subjective",
      pd_type: "binocular", pd_bi: "", pd_od: "", pd_os: "",
      /* Dispensing specification (clinical review RX-2). These were UI-only
         dropdowns bound to nothing: a clinician selecting polycarbonate for a
         child recorded nothing and printed nothing. They are part of the
         prescription — an optician needs them — so they live in the record. */
      lens_type: "", lens_material: "", lens_coating: "", lens_tint: "",
      frame_type: "", frame_size: "", frame_note: "",
      /* Rx validity is a CLINICAL judgement, not a constant. Twelve months is
         wrong for a child in a myopia-progression year, for keratoconus, and
         after surgery. Blank means "use the clinic default"; the clinician can
         shorten or lengthen it per prescription. */
      validity_months: "",

      /* ① Habitual / current correction */
      hab_type: "None",              /* None | Spectacles | Contact lenses */
      hab_age: "",                   /* how old the current correction is */
      hab_od_sph: "", hab_od_cyl: "", hab_od_ax: "", hab_od_add: "",
      hab_os_sph: "", hab_os_cyl: "", hab_os_ax: "", hab_os_add: "",
      hab_va_od: "", hab_va_os: "",  /* VA through the current correction */
      cl_bc: "", cl_dia: "", cl_modality: "", cl_material: "",
      hab_notes: "",

      /* ② Objective — autorefraction */
      ar_od_sph: "", ar_od_cyl: "", ar_od_ax: "",
      ar_os_sph: "", ar_os_cyl: "", ar_os_ax: "",
      ar_od: "", ar_os: "",          /* legacy free-text, still honoured */

      /* ② Objective — retinoscopy (dry by default) */
      ret_state: "Dry",              /* Dry | Cycloplegic */
      ret_wd: "0.67 m",              /* working distance (for net vs gross) */
      ret_od_sph: "", ret_od_cyl: "", ret_od_ax: "",
      ret_os_sph: "", ret_os_cyl: "", ret_os_ax: "",
      ret_od: "", ret_os: "",        /* legacy free-text, still honoured */

      /* ② Cycloplegic block — instil, hold, then repeat retinoscopy */
      cyclo_agent: "", cyclo_drops: "", cyclo_instilled: "", cyclo_wait: "30",
      cyclo_od_sph: "", cyclo_od_cyl: "", cyclo_od_ax: "",
      cyclo_os_sph: "", cyclo_os_cyl: "", cyclo_os_ax: "",
      cyclo_notes: "",

      /* ③ Subjective (engine-facing — do not rename) */
      od_sph: "", od_cyl: "", od_ax: "", od_add: "", od_prism: "", od_base: "",
      os_sph: "", os_cyl: "", os_ax: "", os_add: "", os_prism: "", os_base: "",
      sub_va_od: "", sub_va_os: "", sub_balance: "",

      /* ④ Final prescription issued */
      fin_od_sph: "", fin_od_cyl: "", fin_od_ax: "", fin_od_add: "", fin_od_prism: "", fin_od_base: "",
      fin_os_sph: "", fin_os_cyl: "", fin_os_ax: "", fin_os_add: "", fin_os_prism: "", fin_os_base: "",
      fin_lens_type: "", fin_advice: "", fin_notes: "", age_confirmed: "", age_confirmed_at: "", age_confirmed_by: ""
    },

    /* Dilation */
    dil: { drug: "", time: "", eye: "OU", drops: 1 },

    /* Slit Lamp */
    sl: {
      od: { lids: "", conj: "", cornea: "", vh: "", cells: "", flare: "", iris: "",
        ns: "", c: "", psc: "", but: "", schirmer: "", notes: "" },
      os: { lids: "", conj: "", cornea: "", vh: "", cells: "", flare: "", iris: "",
        ns: "", c: "", psc: "", but: "", schirmer: "", notes: "" },
      findings: [],
      drawings: []
    },

    /* IOP */
    iop: {
      od: "", os: "",
      method: "GAT (Goldmann)",
      time: "",
      od_cct: "", os_cct: "",
      od_corrected: "", os_corrected: "",
      diurnal: []
    },

    /* Pupils */
    pupil: {
      od_l: "", os_l: "",
      od_dk: "", os_dk: "",
      od_dir: "", os_dir: "",
      od_cons: "", os_cons: "",
      rapd: "", rapd_grade: "",
      notes: ""
    },

    /* Motility */
    mot: {
      versions: "", ductions: "",
      saccades: "", pursuits: "",
      hirsch: "",
      nystagmus: "",
      notes: ""
    },

    /* Orbit / exophthalmometry (drives proptosis / lid_retraction tokens for
       Thyroid Eye Disease, Orbital Cellulitis). Optional — blank by default;
       the engine only reads these when present. */
    orbit: {
      exoph_od: "", exoph_os: "",
      lid_retraction: false,
      notes: ""
    },

    /* Binocular Vision — full evaluation.
       The engine-facing field names (ct_d, ct_n, npc_b, bo_n_bk, aca, acc_od,
       acc_os, maf_od) are deliberately unchanged; everything else is added
       around them. */
    bv: {
      /* Conditions of testing */
      correction: "With habitual Rx",   /* With habitual Rx | With new Rx | Unaided */
      target_d: "", target_n: "",

      /* ── Alignment ── */
      ct_d: "", ct_n: "",               /* cover test distance / near */
      ct_type_d: "", ct_type_n: "",     /* Orthophoria | Phoria | Intermittent tropia | Constant tropia */
      ct_lat: "",                       /* Alternating | Right | Left */
      hirsch: "", krimsky: "",
      maddox_h: "", maddox_v: "",
      vongraefe_d: "", vongraefe_v_d: "",
      vongraefe_n: "", vongraefe_v_n: "",
      thorington_d: "", thorington_n: "",
      four_bo: "",                      /* 4Δ base-out test */
      comitancy: "",                    /* Comitant | Incomitant */
      gaze_notes: "",                   /* 9-position / Park's 3-step findings */
      parks: "",

      /* ── Sensory fusion ── */
      w4d: "", w4n: "",                 /* Worth 4-dot distance / near */
      bagolini: "",
      stereo: "", stereo_test: "",      /* seconds of arc + which test */
      suppression: "",
      correspondence: "",               /* NRC | ARC | Not assessed */
      fixation_od: "", fixation_os: "", /* central / eccentric (visuoscopy) */

      /* ── Vergence ── */
      npc_b: "", npc_r: "", npc_target: "",
      bo_d_bl: "", bo_d_bk: "", bo_d_r: "",
      bi_d_bl: "", bi_d_bk: "", bi_d_r: "",
      bo_n_bl: "", bo_n_bk: "", bo_n_r: "",
      bi_n_bl: "", bi_n_bk: "", bi_n_r: "",
      vf_cpm: "", vf_fail: "",          /* vergence facility 12BO/3BI */
      fd_d: "", fd_n: "",               /* fixation disparity */
      assoc_phoria: "",                 /* associated phoria / prism to neutralise */
      aca: "", aca_grad: "", cac: "",

      /* ── Accommodation ── */
      acc_od: "", acc_os: "", acc_ou: "",   /* amplitude */
      amp_method: "",                        /* Push-up | Pull-away | Minus lens */
      maf_od: "", maf_os: "",                /* monocular facility cpm */
      baf_od: "", baf_os: "",                /* binocular facility cpm */
      facility_fail: "",                     /* which lens fails: plus / minus */
      nra: "", pra: "",
      mem_od: "", mem_os: "",                /* MEM / Nott lag */
      lag_method: "",

      /* ── Analysis & impression ── */
      sheard: "", percival: "",
      impression: "",
      management: "",
      notes: ""
    },

    /* Gonioscopy */
    gon: {
      od: { s: "", n: "", i: "", t: "", pig: "", notes: "" },
      os: { s: "", n: "", i: "", t: "", pig: "", notes: "" }
    },

    /* Fundus */
    fun: {
      method: "90D", dilated: false,
      od: { media: "", cd_v: "", cd_h: "", nrr: "", disc: "", margin: "",
        mac: "", vessels: "", periph: "", vit: "", notes: "" },
      os: { media: "", cd_v: "", cd_h: "", nrr: "", disc: "", margin: "",
        mac: "", vessels: "", periph: "", vit: "", notes: "" },
      findings: [],
      drawings: []
    },

    /* Neuro-Ophthalmology */
    neuro: {
      /* Legacy free-text colour-vision fields — kept so visits recorded before
         the structured `cv` block still read correctly. */
      color_od: "", color_os: "",
      /* Structured colour vision. `status` is the clinician's overall call —
         recording NORMAL explicitly is a first-class option, so a normal result
         is never mistaken for a defect. The detail fields document HOW it was
         assessed; the engine reads `status` (+ `nature`). */
      cv: {
        status: "",        /* "" (not recorded) | Normal | Defective | Not tested */
        test: "Ishihara",  /* which test was used */
        plates: "",        /* plates/caps used, e.g. 17 */
        od_score: "", os_score: "",
        nature: "",        /* Acquired / suspected | Known congenital | Uncertain */
        axis: "",          /* Protan | Deutan | Tritan | Mixed | Not characterised */
        severity: "",      /* Mild | Moderate | Severe */
        d15_od: "", d15_os: "",
        notes: ""
      },
      cvf_od: "", cvf_os: "",
      amsler: "",
      notes: ""
    },

    /* Investigations */
    inv: {
      oct_rnfl_od: "", oct_rnfl_os: "",
      oct_cst_od: "", oct_cst_os: "",
      oct_ganglion_od: "", oct_ganglion_os: "",
      vf_md_od: "", vf_md_os: "",
      vf_psd_od: "", vf_psd_os: "",
      vf_pattern: "",
      topo_od: "", topo_os: "",
      pachymetry_od: "", pachymetry_os: "",
      photos: [],
      notes: ""
    },

    /* OSDI Questionnaire */
    osdi: {
      scores: [],
      total: null,
      severity: ""
    },

    /* Plan */
    plan: {
      mgmt: "", followup: "", education: "",
      ref_to: "", ref_urgency: "",
      ref_letter: "",
      /* A note carried to the next clinician (founder ask, 2026-12-25):
         shown at the start of this patient's next visit, and/or printed in
         the referral letter, as handover_for says. */
      handover: "", handover_for: "",
      /* v1.19.83: the department or clinician the note is for, and, on the
         visit that dealt with an earlier note, what was done about it. */
      handover_to: "", handover_done: "", handover_done_ref: ""
    },

    /* Sections whose results the clinician marked unreliable (v1.19.83):
       { step: { reason, by, at } }. Never read as normal. */
    sectionReliability: {},

    /* Optional modules switched on for this visit */
    modules: { paediatric: false, low_vision: false, contact_lens: false },

    /* Specialty clinic packs switched on, and their recorded values
       (V.clinic[stepId][fieldKey]) — see js/clinics.js */
    clinics: {},
    clinic: {},

    /* Paediatric assessment (module) */
    paed: {
      birth_hx: "", ga: "", bw: "", milestones: "", systemic: "",
      fix_od: "", fix_os: "", fix_ou: "",          /* fix & follow / CSM */
      csm_od: "", csm_os: "",
      objective_test: "", objective_od: "", objective_os: "",
      cycloplegic_done: "", cyclo_agent: "",
      squint_present: "", squint_type: "", squint_onset: "", squint_constancy: "",
      amblyopia_suspected: "", amblyopia_type: "", amblyopia_density: "",
      occlusion_hx: "", compliance: "",
      red_reflex_od: "", red_reflex_os: "",
      screening_referral: "", school_perf: "",
      notes: ""
    },

    /* Low vision assessment (module) */
    lv: {
      goals: "", onset: "", diagnosis: "",
      va_dist_od: "", va_dist_os: "", va_near_od: "", va_near_os: "",
      va_best_binoc: "", near_chart: "", working_dist: "",
      contrast_test: "", contrast_score: "",
      field_status: "", field_notes: "",
      glare: "", lighting_pref: "", tint_trialled: "",
      mag_required: "", mag_calc: "",
      aids_trialled: "", aid_issued: "", aid_outcome: "",
      eccentric_viewing: "", training_given: "",
      mobility: "", reading_speed: "",
      registration: "", support_referral: "",
      driving_discussed: "",
      notes: ""
    },

    /* Contact lens fitting (module) */
    cl: {
      indication: "", wear_hx: "", previous_lens: "", wear_time: "",
      lens_type: "", material: "", modality: "", brand: "",
      od_bc: "", od_dia: "", od_power: "", od_cyl: "", od_axis: "", od_add: "",
      os_bc: "", os_dia: "", os_power: "", os_cyl: "", os_axis: "", os_add: "",
      k_od_1: "", k_od_2: "", k_os_1: "", k_os_2: "",
      hvid_od: "", hvid_os: "",
      tbut_od: "", tbut_os: "",
      centration_od: "", centration_os: "",
      movement_od: "", movement_os: "",
      fluorescein_od: "", fluorescein_os: "",
      over_ref_od: "", over_ref_os: "",
      va_od: "", va_os: "",
      comfort: "", handling_taught: "", hygiene_advice: "",
      solution: "", replacement: "", aftercare: "",
      complications: "",
      notes: ""
    },

    /* What the CLINICIAN chose or wrote, as distinct from the engine's
       advisory dxList. The engine never sets these. dx_items is the list,
       dx_removed what was taken out of it, final_dx its one-line mirror for
       search, archive and older builds (js/clinician-dx.js). */
    dx_items: [],
    dx_removed: [],
    final_dx: "",

    /* Tracking */
    completed: [],
    dxList: [],
    problemFoci: [],
    alerts: [],
    nudges: [],
    sugTests: [],
    engineLog: [],

    /* Anonymized encounter data (for registry opt-in) */
    encounter: {
      age_bracket: "",
      sex: "",
      region: "",
      symptom_tokens: [],
      finding_tokens: [],
      diagnosis_tokens: [],
      treatment_category: "",
      referral_type: ""
    }
  };
}


/* ═══════════════════════════════════════════════════════════════ */
/* BLANK PATIENT                                                   */
/* ═══════════════════════════════════════════════════════════════ */

function blankPatient(pid, mrn) {
  return {
    id: pid,
    mrn: mrn,
    first_name: "",
    last_name: "",
    dob: "",
    age: "",
    sex: "",
    phone: "",
    email: "",
    occupation: "",
    address: "",
    referred_by: "",
    created: new Date().toISOString()
  };
}


/* ═══════════════════════════════════════════════════════════════ */
/* HOFSTETTER'S FORMULA (age-based accommodation norms)            */
/* ═══════════════════════════════════════════════════════════════ */

function hofstetter(age) {
  if (!age || age < 5) return { min: null, avg: null, max: null };
  return {
    min: parseFloat((15 - 0.25 * age).toFixed(2)),
    avg: parseFloat((18.5 - 0.30 * age).toFixed(2)),
    max: parseFloat((25 - 0.40 * age).toFixed(2))
  };
}


/* ═══════════════════════════════════════════════════════════════ */
/* AGE BRACKET (for anonymized encounter data)                     */
/* ═══════════════════════════════════════════════════════════════ */

function getAgeBracket(age) {
  /* A blank age is unknown — `parseInt(age) || 0` filed it as "0-4". */
  var raw = (age === null || age === undefined) ? "" : String(age).trim();
  if (raw === "" || !isFinite(parseFloat(raw))) return "unknown";
  age = parseFloat(raw);
  if (age < 5) return "0-4";
  if (age < 13) return "5-12";
  if (age < 18) return "13-17";
  if (age < 30) return "18-29";
  if (age < 45) return "30-44";
  if (age < 60) return "45-59";
  if (age < 75) return "60-74";
  return "75+";
}
