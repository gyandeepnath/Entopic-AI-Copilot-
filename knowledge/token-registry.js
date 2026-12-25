/* ═══════════════════════════════════════════════════════════════ */
/* TOKEN REGISTRY — GENERATED FILE, DO NOT EDIT BY HAND            */
/* Regenerate with: node tools/gen-token-registry.js               */
/*                                                                  */
/* Single source of truth for the engine token vocabulary:          */
/* every token's producers (input paths), KB usage counts, and      */
/* reachability. type_hint is mechanically inferred and PROVISIONAL */
/* — not verified clinical classification.                          */
/*                                                                  */
/* ── NAMING CONVENTION (Phase 3, knowledge audit) ──               */
/*                                                                  */
/*   lower_snake_case, ALWAYS — 468 of the 481 tokens in use.       */
/*                                                                  */
/*   EXCEPT that an established clinical ABBREVIATION keeps its     */
/*   capitals, because RAPD is not rapd to a clinician and a token  */
/*   a specialist cannot recognise is a token nobody will author    */
/*   correctly. The thirteen in use:                                */
/*                                                                  */
/*     TBUT_reduced   RAPD_positive   CNVM        OCT_edema         */
/*     MLF_lesion_sign   NPC_receded   reduced_PFV                  */
/*     high_ACA_ratio   RNFL_thinning   gonioscopy_NVA              */
/*     stellate_KPs   B_scan_ultrasound   CT_orbits_imaging         */
/*                                                                  */
/*   The rule: capitals ONLY for the abbreviation itself; the rest  */
/*   of the token stays lower_snake_case. No spaces, no hyphens —   */
/*   zero tokens use either today and none ever should.             */
/*                                                                  */
/*   This is documented rather than normalised on purpose. Renaming */
/*   a token changes engine behaviour for no clinical gain; writing */
/*   the convention down costs nothing and tells the next author    */
/*   which form to use. tests/token-registry.test.js enforces it.   */
/* ═══════════════════════════════════════════════════════════════ */
"use strict";

var TOKEN_REGISTRY = {
  "B_scan_ultrasound": {
    "type_hint": "unknown",
    "sources": [],
    "usage": {
      "req": 0,
      "sup": 0,
      "con": 0,
      "temporal": 0,
      "tests": 1
    },
    "reachable": false
  },
  "CNVM": {
    "type_hint": "unknown",
    "sources": [],
    "usage": {
      "req": 0,
      "sup": 0,
      "con": 0,
      "temporal": 0,
      "tests": 1
    },
    "reachable": false
  },
  "CT_orbits_imaging": {
    "type_hint": "unknown",
    "sources": [],
    "usage": {
      "req": 0,
      "sup": 0,
      "con": 0,
      "temporal": 0,
      "tests": 1
    },
    "reachable": false
  },
  "MLF_lesion_sign": {
    "type_hint": "unknown",
    "sources": [],
    "usage": {
      "req": 0,
      "sup": 0,
      "con": 0,
      "temporal": 0,
      "tests": 1
    },
    "reachable": false
  },
  "NPC_receded": {
    "type_hint": "derived_measurement_or_history",
    "sources": [
      "engine_derived"
    ],
    "usage": {
      "req": 0,
      "sup": 1,
      "con": 0,
      "temporal": 0,
      "tests": 1
    },
    "reachable": true
  },
  "OCT_edema": {
    "type_hint": "unknown",
    "sources": [],
    "usage": {
      "req": 0,
      "sup": 0,
      "con": 0,
      "temporal": 0,
      "tests": 1
    },
    "reachable": false
  },
  "RAPD_positive": {
    "type_hint": "derived_measurement_or_history",
    "sources": [
      "engine_derived"
    ],
    "usage": {
      "req": 1,
      "sup": 4,
      "con": 4,
      "temporal": 0,
      "tests": 11
    },
    "reachable": true
  },
  "RNFL_thinning": {
    "type_hint": "derived_measurement_or_history",
    "sources": [
      "engine_derived"
    ],
    "usage": {
      "req": 0,
      "sup": 0,
      "con": 0,
      "temporal": 0,
      "tests": 3
    },
    "reachable": true
  },
  "TBUT_reduced": {
    "type_hint": "derived_measurement_or_history",
    "sources": [
      "engine_derived"
    ],
    "usage": {
      "req": 0,
      "sup": 0,
      "con": 0,
      "temporal": 0,
      "tests": 1
    },
    "reachable": true
  },
  "a_pattern": {
    "type_hint": "symptom",
    "sources": [
      "symptom_chip"
    ],
    "usage": {
      "req": 1,
      "sup": 1,
      "con": 1,
      "temporal": 0,
      "tests": 0
    },
    "reachable": true
  },
  "abnormal_head_posture": {
    "type_hint": "symptom",
    "sources": [
      "symptom_chip"
    ],
    "usage": {
      "req": 0,
      "sup": 13,
      "con": 0,
      "temporal": 0,
      "tests": 0
    },
    "reachable": true
  },
  "abnormal_red_reflex": {
    "type_hint": "derived_measurement_or_history",
    "sources": [
      "engine_derived"
    ],
    "usage": {
      "req": 0,
      "sup": 1,
      "con": 0,
      "temporal": 0,
      "tests": 0
    },
    "reachable": true
  },
  "ac_iol": {
    "type_hint": "sign",
    "sources": [
      "finding_map"
    ],
    "usage": {
      "req": 0,
      "sup": 1,
      "con": 0,
      "temporal": 0,
      "tests": 0
    },
    "reachable": true
  },
  "ac_microfilariae": {
    "type_hint": "sign",
    "sources": [
      "finding_map"
    ],
    "usage": {
      "req": 1,
      "sup": 0,
      "con": 0,
      "temporal": 0,
      "tests": 0
    },
    "reachable": true
  },
  "acquired_conjunctival_melanosis": {
    "type_hint": "sign",
    "sources": [
      "finding_map"
    ],
    "usage": {
      "req": 1,
      "sup": 0,
      "con": 0,
      "temporal": 0,
      "tests": 0
    },
    "reachable": true
  },
  "acute": {
    "type_hint": "derived_measurement_or_history",
    "sources": [
      "engine_derived",
      "temporal"
    ],
    "usage": {
      "req": 0,
      "sup": 0,
      "con": 0,
      "temporal": 207,
      "tests": 0
    },
    "reachable": true
  },
  "acute_bias": {
    "type_hint": "temporal",
    "sources": [
      "temporal"
    ],
    "usage": {
      "req": 0,
      "sup": 0,
      "con": 0,
      "temporal": 0,
      "tests": 0
    },
    "reachable": true
  },
  "acute_myopic_shift": {
    "type_hint": "symptom",
    "sources": [
      "symptom_chip"
    ],
    "usage": {
      "req": 1,
      "sup": 0,
      "con": 0,
      "temporal": 0,
      "tests": 0
    },
    "reachable": true
  },
  "add_required": {
    "type_hint": "derived_measurement_or_history",
    "sources": [
      "engine_derived"
    ],
    "usage": {
      "req": 0,
      "sup": 1,
      "con": 0,
      "temporal": 0,
      "tests": 1
    },
    "reachable": true
  },
  "adduction_deficit": {
    "type_hint": "derived_measurement_or_history",
    "sources": [
      "dictionary",
      "engine_derived",
      "symptom_chip"
    ],
    "usage": {
      "req": 2,
      "sup": 1,
      "con": 1,
      "temporal": 0,
      "tests": 0
    },
    "reachable": true
  },
  "adult_vitelliform_deposit": {
    "type_hint": "sign",
    "sources": [
      "finding_map"
    ],
    "usage": {
      "req": 1,
      "sup": 1,
      "con": 0,
      "temporal": 0,
      "tests": 0
    },
    "reachable": true
  },
  "age_over_40": {
    "type_hint": "derived_measurement_or_history",
    "sources": [
      "dictionary",
      "engine_derived"
    ],
    "usage": {
      "req": 0,
      "sup": 17,
      "con": 2,
      "temporal": 0,
      "tests": 0
    },
    "reachable": true
  },
  "age_over_50": {
    "type_hint": "derived_measurement_or_history",
    "sources": [
      "dictionary",
      "engine_derived"
    ],
    "usage": {
      "req": 1,
      "sup": 1,
      "con": 0,
      "temporal": 0,
      "tests": 0
    },
    "reachable": true
  },
  "age_related": {
    "type_hint": "derived_measurement_or_history",
    "sources": [
      "dictionary",
      "engine_derived",
      "finding_map"
    ],
    "usage": {
      "req": 0,
      "sup": 3,
      "con": 0,
      "temporal": 0,
      "tests": 0
    },
    "reachable": true
  },
  "alcohol_tobacco_history": {
    "type_hint": "symptom",
    "sources": [
      "symptom_chip"
    ],
    "usage": {
      "req": 0,
      "sup": 6,
      "con": 0,
      "temporal": 0,
      "tests": 0
    },
    "reachable": true
  },
  "alternate_day_squint": {
    "type_hint": "symptom",
    "sources": [
      "symptom_chip"
    ],
    "usage": {
      "req": 1,
      "sup": 0,
      "con": 0,
      "temporal": 0,
      "tests": 0
    },
    "reachable": true
  },
  "altitudinal_field_defect": {
    "type_hint": "unknown",
    "sources": [],
    "usage": {
      "req": 0,
      "sup": 0,
      "con": 0,
      "temporal": 0,
      "tests": 1
    },
    "reachable": false
  },
  "amblyopia_history": {
    "type_hint": "derived_measurement_or_history",
    "sources": [
      "dictionary",
      "engine_derived"
    ],
    "usage": {
      "req": 0,
      "sup": 15,
      "con": 0,
      "temporal": 0,
      "tests": 0
    },
    "reachable": true
  },
  "amelanotic_iris_mass": {
    "type_hint": "sign",
    "sources": [
      "finding_map"
    ],
    "usage": {
      "req": 1,
      "sup": 0,
      "con": 0,
      "temporal": 0,
      "tests": 0
    },
    "reachable": true
  },
  "aminoglycoside_use": {
    "type_hint": "symptom",
    "sources": [
      "symptom_chip"
    ],
    "usage": {
      "req": 0,
      "sup": 1,
      "con": 0,
      "temporal": 0,
      "tests": 0
    },
    "reachable": true
  },
  "amiodarone_use": {
    "type_hint": "symptom",
    "sources": [
      "symptom_chip"
    ],
    "usage": {
      "req": 1,
      "sup": 0,
      "con": 1,
      "temporal": 0,
      "tests": 0
    },
    "reachable": true
  },
  "amn_wedge_lesion": {
    "type_hint": "sign",
    "sources": [
      "finding_map"
    ],
    "usage": {
      "req": 1,
      "sup": 0,
      "con": 0,
      "temporal": 0,
      "tests": 0
    },
    "reachable": true
  },
  "angle_closure_risk": {
    "type_hint": "derived_measurement_or_history",
    "sources": [
      "engine_derived",
      "medication"
    ],
    "usage": {
      "req": 1,
      "sup": 0,
      "con": 0,
      "temporal": 0,
      "tests": 0
    },
    "reachable": true
  },
  "animal_contact_history": {
    "type_hint": "symptom",
    "sources": [
      "symptom_chip"
    ],
    "usage": {
      "req": 0,
      "sup": 6,
      "con": 0,
      "temporal": 0,
      "tests": 0
    },
    "reachable": true
  },
  "anisocoria": {
    "type_hint": "derived_measurement_or_history",
    "sources": [
      "engine_derived",
      "finding_map",
      "symptom_chip"
    ],
    "usage": {
      "req": 4,
      "sup": 8,
      "con": 10,
      "temporal": 0,
      "tests": 0
    },
    "reachable": true
  },
  "anisocoria_dark_greater": {
    "type_hint": "unknown",
    "sources": [],
    "usage": {
      "req": 0,
      "sup": 0,
      "con": 0,
      "temporal": 0,
      "tests": 1
    },
    "reachable": false
  },
  "anisocoria_equal_light_dark": {
    "type_hint": "sign",
    "sources": [
      "finding_map"
    ],
    "usage": {
      "req": 1,
      "sup": 0,
      "con": 0,
      "temporal": 0,
      "tests": 0
    },
    "reachable": true
  },
  "annular_corneal_staining": {
    "type_hint": "sign",
    "sources": [
      "finding_map"
    ],
    "usage": {
      "req": 1,
      "sup": 0,
      "con": 0,
      "temporal": 0,
      "tests": 0
    },
    "reachable": true
  },
  "anterior_crocodile_shagreen": {
    "type_hint": "sign",
    "sources": [
      "finding_map"
    ],
    "usage": {
      "req": 1,
      "sup": 0,
      "con": 0,
      "temporal": 0,
      "tests": 0
    },
    "reachable": true
  },
  "anterior_polar_opacity": {
    "type_hint": "sign",
    "sources": [
      "finding_map"
    ],
    "usage": {
      "req": 1,
      "sup": 1,
      "con": 0,
      "temporal": 0,
      "tests": 0
    },
    "reachable": true
  },
  "anterior_subcapsular_opacity": {
    "type_hint": "sign",
    "sources": [
      "finding_map"
    ],
    "usage": {
      "req": 1,
      "sup": 2,
      "con": 0,
      "temporal": 0,
      "tests": 1
    },
    "reachable": true
  },
  "anterior_synechiae": {
    "type_hint": "sign",
    "sources": [
      "finding_map"
    ],
    "usage": {
      "req": 1,
      "sup": 0,
      "con": 1,
      "temporal": 0,
      "tests": 0
    },
    "reachable": true
  },
  "anticholinergic_use": {
    "type_hint": "symptom",
    "sources": [
      "symptom_chip"
    ],
    "usage": {
      "req": 0,
      "sup": 3,
      "con": 0,
      "temporal": 0,
      "tests": 0
    },
    "reachable": true
  },
  "anticoagulant_use": {
    "type_hint": "symptom",
    "sources": [
      "symptom_chip"
    ],
    "usage": {
      "req": 0,
      "sup": 3,
      "con": 0,
      "temporal": 0,
      "tests": 0
    },
    "reachable": true
  },
  "anticonvulsant_use": {
    "type_hint": "symptom",
    "sources": [
      "symptom_chip"
    ],
    "usage": {
      "req": 0,
      "sup": 1,
      "con": 0,
      "temporal": 0,
      "tests": 0
    },
    "reachable": true
  },
  "aphakia": {
    "type_hint": "sign",
    "sources": [
      "finding_map"
    ],
    "usage": {
      "req": 1,
      "sup": 2,
      "con": 2,
      "temporal": 0,
      "tests": 1
    },
    "reachable": true
  },
  "apraclonidine_test": {
    "type_hint": "unknown",
    "sources": [],
    "usage": {
      "req": 0,
      "sup": 0,
      "con": 0,
      "temporal": 0,
      "tests": 1
    },
    "reachable": false
  },
  "arteriolar_aneurysms": {
    "type_hint": "sign",
    "sources": [
      "finding_map"
    ],
    "usage": {
      "req": 1,
      "sup": 0,
      "con": 0,
      "temporal": 0,
      "tests": 0
    },
    "reachable": true
  },
  "arteriolar_changes": {
    "type_hint": "sign",
    "sources": [
      "dictionary",
      "finding_map"
    ],
    "usage": {
      "req": 1,
      "sup": 1,
      "con": 0,
      "temporal": 0,
      "tests": 0
    },
    "reachable": true
  },
  "arteriolar_crystals": {
    "type_hint": "sign",
    "sources": [
      "finding_map"
    ],
    "usage": {
      "req": 1,
      "sup": 0,
      "con": 0,
      "temporal": 0,
      "tests": 0
    },
    "reachable": true
  },
  "arteriolar_narrowing": {
    "type_hint": "sign",
    "sources": [
      "exam_text",
      "finding_map"
    ],
    "usage": {
      "req": 0,
      "sup": 1,
      "con": 0,
      "temporal": 0,
      "tests": 1
    },
    "reachable": true
  },
  "arthritis_history": {
    "type_hint": "symptom",
    "sources": [
      "symptom_chip"
    ],
    "usage": {
      "req": 1,
      "sup": 3,
      "con": 0,
      "temporal": 0,
      "tests": 0
    },
    "reachable": true
  },
  "asteroid_hyalosis": {
    "type_hint": "sign",
    "sources": [
      "exam_text",
      "finding_map"
    ],
    "usage": {
      "req": 1,
      "sup": 0,
      "con": 1,
      "temporal": 0,
      "tests": 1
    },
    "reachable": true
  },
  "asthenopia": {
    "type_hint": "symptom",
    "sources": [
      "dictionary",
      "free_text",
      "symptom_chip"
    ],
    "usage": {
      "req": 0,
      "sup": 21,
      "con": 1,
      "temporal": 0,
      "tests": 0
    },
    "reachable": true
  },
  "asthma_atopy": {
    "type_hint": "derived_measurement_or_history",
    "sources": [
      "engine_derived"
    ],
    "usage": {
      "req": 0,
      "sup": 7,
      "con": 0,
      "temporal": 0,
      "tests": 0
    },
    "reachable": true
  },
  "astigmatism": {
    "type_hint": "derived_measurement_or_history",
    "sources": [
      "engine_derived"
    ],
    "usage": {
      "req": 1,
      "sup": 13,
      "con": 0,
      "temporal": 0,
      "tests": 0
    },
    "reachable": true
  },
  "ataxia": {
    "type_hint": "symptom",
    "sources": [
      "symptom_chip"
    ],
    "usage": {
      "req": 1,
      "sup": 10,
      "con": 2,
      "temporal": 0,
      "tests": 0
    },
    "reachable": true
  },
  "atopic_shield_cataract": {
    "type_hint": "sign",
    "sources": [
      "finding_map"
    ],
    "usage": {
      "req": 1,
      "sup": 0,
      "con": 0,
      "temporal": 0,
      "tests": 1
    },
    "reachable": true
  },
  "atrophic_hole": {
    "type_hint": "sign",
    "sources": [
      "finding_map"
    ],
    "usage": {
      "req": 1,
      "sup": 0,
      "con": 0,
      "temporal": 0,
      "tests": 0
    },
    "reachable": true
  },
  "autoimmune_history": {
    "type_hint": "derived_measurement_or_history",
    "sources": [
      "engine_derived"
    ],
    "usage": {
      "req": 3,
      "sup": 18,
      "con": 1,
      "temporal": 0,
      "tests": 0
    },
    "reachable": true
  },
  "av_nicking": {
    "type_hint": "sign",
    "sources": [
      "exam_text",
      "finding_map"
    ],
    "usage": {
      "req": 0,
      "sup": 0,
      "con": 0,
      "temporal": 0,
      "tests": 1
    },
    "reachable": true
  },
  "baseline_fields": {
    "type_hint": "unknown",
    "sources": [],
    "usage": {
      "req": 0,
      "sup": 0,
      "con": 0,
      "temporal": 0,
      "tests": 1
    },
    "reachable": false
  },
  "bdump_patches": {
    "type_hint": "sign",
    "sources": [
      "finding_map"
    ],
    "usage": {
      "req": 1,
      "sup": 0,
      "con": 0,
      "temporal": 0,
      "tests": 0
    },
    "reachable": true
  },
  "better_near": {
    "type_hint": "symptom",
    "sources": [
      "dictionary",
      "symptom_chip"
    ],
    "usage": {
      "req": 0,
      "sup": 1,
      "con": 0,
      "temporal": 0,
      "tests": 0
    },
    "reachable": true
  },
  "bilateral": {
    "type_hint": "symptom",
    "sources": [
      "dictionary",
      "symptom_chip"
    ],
    "usage": {
      "req": 3,
      "sup": 132,
      "con": 29,
      "temporal": 0,
      "tests": 0
    },
    "reachable": true
  },
  "bilateral_disc_swelling": {
    "type_hint": "sign",
    "sources": [
      "dictionary",
      "finding_map"
    ],
    "usage": {
      "req": 3,
      "sup": 1,
      "con": 1,
      "temporal": 0,
      "tests": 0
    },
    "reachable": true
  },
  "bilateral_mydriasis": {
    "type_hint": "symptom",
    "sources": [
      "symptom_chip"
    ],
    "usage": {
      "req": 1,
      "sup": 0,
      "con": 0,
      "temporal": 0,
      "tests": 0
    },
    "reachable": true
  },
  "bilateral_transient_dimming": {
    "type_hint": "symptom",
    "sources": [
      "symptom_chip"
    ],
    "usage": {
      "req": 1,
      "sup": 0,
      "con": 0,
      "temporal": 0,
      "tests": 0
    },
    "reachable": true
  },
  "bisphosphonate_use": {
    "type_hint": "symptom",
    "sources": [
      "symptom_chip"
    ],
    "usage": {
      "req": 1,
      "sup": 0,
      "con": 0,
      "temporal": 0,
      "tests": 0
    },
    "reachable": true
  },
  "black_eschar": {
    "type_hint": "sign",
    "sources": [
      "finding_map"
    ],
    "usage": {
      "req": 1,
      "sup": 0,
      "con": 0,
      "temporal": 0,
      "tests": 0
    },
    "reachable": true
  },
  "bleb_infiltrate": {
    "type_hint": "sign",
    "sources": [
      "finding_map"
    ],
    "usage": {
      "req": 2,
      "sup": 0,
      "con": 3,
      "temporal": 0,
      "tests": 0
    },
    "reachable": true
  },
  "bleb_leak": {
    "type_hint": "sign",
    "sources": [
      "finding_map"
    ],
    "usage": {
      "req": 1,
      "sup": 0,
      "con": 2,
      "temporal": 0,
      "tests": 0
    },
    "reachable": true
  },
  "blepharitis_anterior": {
    "type_hint": "sign",
    "sources": [
      "exam_text",
      "finding_map"
    ],
    "usage": {
      "req": 0,
      "sup": 0,
      "con": 0,
      "temporal": 0,
      "tests": 0
    },
    "reachable": true
  },
  "blepharitis_history": {
    "type_hint": "derived_measurement_or_history",
    "sources": [
      "dictionary",
      "engine_derived"
    ],
    "usage": {
      "req": 0,
      "sup": 1,
      "con": 0,
      "temporal": 0,
      "tests": 0
    },
    "reachable": true
  },
  "blepharitis_posterior": {
    "type_hint": "sign",
    "sources": [
      "finding_map"
    ],
    "usage": {
      "req": 0,
      "sup": 0,
      "con": 0,
      "temporal": 0,
      "tests": 0
    },
    "reachable": true
  },
  "blepharophimosis": {
    "type_hint": "sign",
    "sources": [
      "finding_map"
    ],
    "usage": {
      "req": 1,
      "sup": 0,
      "con": 0,
      "temporal": 0,
      "tests": 0
    },
    "reachable": true
  },
  "blink_exam": {
    "type_hint": "unknown",
    "sources": [],
    "usage": {
      "req": 0,
      "sup": 0,
      "con": 0,
      "temporal": 0,
      "tests": 1
    },
    "reachable": false
  },
  "blood_in_schlemm_canal": {
    "type_hint": "sign",
    "sources": [
      "finding_map"
    ],
    "usage": {
      "req": 0,
      "sup": 2,
      "con": 0,
      "temporal": 0,
      "tests": 0
    },
    "reachable": true
  },
  "bloody_tears": {
    "type_hint": "symptom",
    "sources": [
      "symptom_chip"
    ],
    "usage": {
      "req": 0,
      "sup": 1,
      "con": 0,
      "temporal": 0,
      "tests": 0
    },
    "reachable": true
  },
  "blue_sclera": {
    "type_hint": "sign",
    "sources": [
      "finding_map"
    ],
    "usage": {
      "req": 2,
      "sup": 0,
      "con": 0,
      "temporal": 0,
      "tests": 0
    },
    "reachable": true
  },
  "bluish_canthal_swelling": {
    "type_hint": "sign",
    "sources": [
      "finding_map"
    ],
    "usage": {
      "req": 1,
      "sup": 0,
      "con": 0,
      "temporal": 0,
      "tests": 0
    },
    "reachable": true
  },
  "blur": {
    "type_hint": "sign",
    "sources": [
      "dictionary",
      "finding_map",
      "free_text"
    ],
    "usage": {
      "req": 1,
      "sup": 36,
      "con": 0,
      "temporal": 0,
      "tests": 0
    },
    "reachable": true
  },
  "bone_fragility_history": {
    "type_hint": "symptom",
    "sources": [
      "symptom_chip"
    ],
    "usage": {
      "req": 0,
      "sup": 1,
      "con": 0,
      "temporal": 0,
      "tests": 0
    },
    "reachable": true
  },
  "bone_spicules": {
    "type_hint": "unknown",
    "sources": [],
    "usage": {
      "req": 0,
      "sup": 0,
      "con": 0,
      "temporal": 0,
      "tests": 1
    },
    "reachable": false
  },
  "bowel_inflammation_history": {
    "type_hint": "symptom",
    "sources": [
      "symptom_chip"
    ],
    "usage": {
      "req": 1,
      "sup": 0,
      "con": 0,
      "temporal": 0,
      "tests": 0
    },
    "reachable": true
  },
  "bowtie_atrophy": {
    "type_hint": "sign",
    "sources": [
      "finding_map"
    ],
    "usage": {
      "req": 0,
      "sup": 1,
      "con": 0,
      "temporal": 0,
      "tests": 0
    },
    "reachable": true
  },
  "brainstem_symptoms": {
    "type_hint": "symptom",
    "sources": [
      "symptom_chip"
    ],
    "usage": {
      "req": 0,
      "sup": 1,
      "con": 0,
      "temporal": 0,
      "tests": 0
    },
    "reachable": true
  },
  "branching_crystalline_infiltrate": {
    "type_hint": "sign",
    "sources": [
      "finding_map"
    ],
    "usage": {
      "req": 1,
      "sup": 0,
      "con": 0,
      "temporal": 0,
      "tests": 0
    },
    "reachable": true
  },
  "brimonidine_use": {
    "type_hint": "symptom",
    "sources": [
      "symptom_chip"
    ],
    "usage": {
      "req": 1,
      "sup": 0,
      "con": 0,
      "temporal": 0,
      "tests": 0
    },
    "reachable": true
  },
  "brisk_pupil_reactions": {
    "type_hint": "sign",
    "sources": [
      "finding_map"
    ],
    "usage": {
      "req": 0,
      "sup": 1,
      "con": 0,
      "temporal": 0,
      "tests": 0
    },
    "reachable": true
  },
  "brisk_pupils_poor_vision": {
    "type_hint": "symptom",
    "sources": [
      "symptom_chip"
    ],
    "usage": {
      "req": 1,
      "sup": 2,
      "con": 0,
      "temporal": 0,
      "tests": 0
    },
    "reachable": true
  },
  "broken_uneven_lashes": {
    "type_hint": "sign",
    "sources": [
      "finding_map"
    ],
    "usage": {
      "req": 1,
      "sup": 0,
      "con": 0,
      "temporal": 0,
      "tests": 0
    },
    "reachable": true
  },
  "brow_mass": {
    "type_hint": "sign",
    "sources": [
      "finding_map"
    ],
    "usage": {
      "req": 1,
      "sup": 0,
      "con": 0,
      "temporal": 0,
      "tests": 0
    },
    "reachable": true
  },
  "brow_ptosis": {
    "type_hint": "sign",
    "sources": [
      "finding_map"
    ],
    "usage": {
      "req": 1,
      "sup": 0,
      "con": 0,
      "temporal": 0,
      "tests": 0
    },
    "reachable": true
  },
  "bulbar_weakness": {
    "type_hint": "symptom",
    "sources": [
      "symptom_chip"
    ],
    "usage": {
      "req": 1,
      "sup": 2,
      "con": 2,
      "temporal": 0,
      "tests": 0
    },
    "reachable": true
  },
  "bullae_blisters": {
    "type_hint": "sign",
    "sources": [
      "finding_map"
    ],
    "usage": {
      "req": 0,
      "sup": 0,
      "con": 0,
      "temporal": 0,
      "tests": 2
    },
    "reachable": true
  },
  "bulls_eye_maculopathy": {
    "type_hint": "sign",
    "sources": [
      "finding_map"
    ],
    "usage": {
      "req": 1,
      "sup": 2,
      "con": 0,
      "temporal": 0,
      "tests": 1
    },
    "reachable": true
  },
  "burning": {
    "type_hint": "sign",
    "sources": [
      "dictionary",
      "finding_map",
      "free_text",
      "symptom_chip"
    ],
    "usage": {
      "req": 0,
      "sup": 22,
      "con": 0,
      "temporal": 0,
      "tests": 0
    },
    "reachable": true
  },
  "busacca_nodules": {
    "type_hint": "sign",
    "sources": [
      "finding_map"
    ],
    "usage": {
      "req": 0,
      "sup": 1,
      "con": 0,
      "temporal": 0,
      "tests": 0
    },
    "reachable": true
  },
  "butterfly_pigment_figure": {
    "type_hint": "sign",
    "sources": [
      "finding_map"
    ],
    "usage": {
      "req": 1,
      "sup": 0,
      "con": 0,
      "temporal": 0,
      "tests": 0
    },
    "reachable": true
  },
  "c_d_asymmetry_0_2": {
    "type_hint": "sign",
    "sources": [
      "finding_map"
    ],
    "usage": {
      "req": 0,
      "sup": 0,
      "con": 0,
      "temporal": 0,
      "tests": 0
    },
    "reachable": true
  },
  "cafe_au_lait_spots": {
    "type_hint": "symptom",
    "sources": [
      "symptom_chip"
    ],
    "usage": {
      "req": 0,
      "sup": 1,
      "con": 0,
      "temporal": 0,
      "tests": 0
    },
    "reachable": true
  },
  "calcium_deposition": {
    "type_hint": "unknown",
    "sources": [],
    "usage": {
      "req": 0,
      "sup": 0,
      "con": 0,
      "temporal": 0,
      "tests": 1
    },
    "reachable": false
  },
  "canalicular_laceration": {
    "type_hint": "sign",
    "sources": [
      "finding_map"
    ],
    "usage": {
      "req": 1,
      "sup": 0,
      "con": 0,
      "temporal": 0,
      "tests": 0
    },
    "reachable": true
  },
  "cancer_therapy_use": {
    "type_hint": "symptom",
    "sources": [
      "symptom_chip"
    ],
    "usage": {
      "req": 2,
      "sup": 3,
      "con": 0,
      "temporal": 0,
      "tests": 0
    },
    "reachable": true
  },
  "cannot_fuse_aligned": {
    "type_hint": "symptom",
    "sources": [
      "symptom_chip"
    ],
    "usage": {
      "req": 1,
      "sup": 0,
      "con": 0,
      "temporal": 0,
      "tests": 0
    },
    "reachable": true
  },
  "cannot_open_eyes": {
    "type_hint": "symptom",
    "sources": [
      "symptom_chip"
    ],
    "usage": {
      "req": 1,
      "sup": 0,
      "con": 0,
      "temporal": 0,
      "tests": 0
    },
    "reachable": true
  },
  "capsular_bag_distension": {
    "type_hint": "sign",
    "sources": [
      "finding_map"
    ],
    "usage": {
      "req": 1,
      "sup": 0,
      "con": 0,
      "temporal": 0,
      "tests": 1
    },
    "reachable": true
  },
  "capsular_plaque": {
    "type_hint": "sign",
    "sources": [
      "finding_map"
    ],
    "usage": {
      "req": 1,
      "sup": 0,
      "con": 0,
      "temporal": 0,
      "tests": 0
    },
    "reachable": true
  },
  "capsule_phimosis": {
    "type_hint": "sign",
    "sources": [
      "finding_map"
    ],
    "usage": {
      "req": 1,
      "sup": 0,
      "con": 0,
      "temporal": 0,
      "tests": 1
    },
    "reachable": true
  },
  "cardiovascular_history": {
    "type_hint": "symptom",
    "sources": [
      "symptom_chip"
    ],
    "usage": {
      "req": 0,
      "sup": 9,
      "con": 0,
      "temporal": 0,
      "tests": 0
    },
    "reachable": true
  },
  "cd_asymmetry": {
    "type_hint": "derived_measurement_or_history",
    "sources": [
      "engine_derived",
      "finding_map"
    ],
    "usage": {
      "req": 0,
      "sup": 8,
      "con": 0,
      "temporal": 0,
      "tests": 0
    },
    "reachable": true
  },
  "cells_0_5": {
    "type_hint": "sign",
    "sources": [
      "finding_map"
    ],
    "usage": {
      "req": 0,
      "sup": 0,
      "con": 0,
      "temporal": 0,
      "tests": 0
    },
    "reachable": true
  },
  "cells_1": {
    "type_hint": "sign",
    "sources": [
      "finding_map"
    ],
    "usage": {
      "req": 0,
      "sup": 0,
      "con": 0,
      "temporal": 0,
      "tests": 0
    },
    "reachable": true
  },
  "cells_2": {
    "type_hint": "sign",
    "sources": [
      "finding_map"
    ],
    "usage": {
      "req": 0,
      "sup": 1,
      "con": 0,
      "temporal": 0,
      "tests": 0
    },
    "reachable": true
  },
  "cells_3": {
    "type_hint": "sign",
    "sources": [
      "finding_map"
    ],
    "usage": {
      "req": 0,
      "sup": 1,
      "con": 0,
      "temporal": 0,
      "tests": 0
    },
    "reachable": true
  },
  "cells_4": {
    "type_hint": "sign",
    "sources": [
      "finding_map"
    ],
    "usage": {
      "req": 0,
      "sup": 2,
      "con": 1,
      "temporal": 0,
      "tests": 1
    },
    "reachable": true
  },
  "cells_present": {
    "type_hint": "derived_measurement_or_history",
    "sources": [
      "engine_derived",
      "finding_map"
    ],
    "usage": {
      "req": 10,
      "sup": 28,
      "con": 14,
      "temporal": 0,
      "tests": 20
    },
    "reachable": true
  },
  "central_blur": {
    "type_hint": "sign",
    "sources": [
      "dictionary",
      "finding_map",
      "symptom_chip"
    ],
    "usage": {
      "req": 9,
      "sup": 36,
      "con": 3,
      "temporal": 0,
      "tests": 0
    },
    "reachable": true
  },
  "central_scotoma": {
    "type_hint": "derived_measurement_or_history",
    "sources": [
      "dictionary",
      "engine_derived",
      "finding_map",
      "symptom_chip"
    ],
    "usage": {
      "req": 13,
      "sup": 45,
      "con": 6,
      "temporal": 0,
      "tests": 0
    },
    "reachable": true
  },
  "cerulean_opacities": {
    "type_hint": "sign",
    "sources": [
      "finding_map"
    ],
    "usage": {
      "req": 1,
      "sup": 0,
      "con": 0,
      "temporal": 0,
      "tests": 1
    },
    "reachable": true
  },
  "chalazion": {
    "type_hint": "sign",
    "sources": [
      "finding_map"
    ],
    "usage": {
      "req": 1,
      "sup": 0,
      "con": 0,
      "temporal": 0,
      "tests": 0
    },
    "reachable": true
  },
  "chaotic_eye_movements": {
    "type_hint": "symptom",
    "sources": [
      "symptom_chip"
    ],
    "usage": {
      "req": 1,
      "sup": 0,
      "con": 0,
      "temporal": 0,
      "tests": 0
    },
    "reachable": true
  },
  "chemical_splash": {
    "type_hint": "symptom",
    "sources": [
      "free_text",
      "symptom_chip"
    ],
    "usage": {
      "req": 1,
      "sup": 2,
      "con": 0,
      "temporal": 0,
      "tests": 0
    },
    "reachable": true
  },
  "chemosis": {
    "type_hint": "sign",
    "sources": [
      "exam_text",
      "finding_map"
    ],
    "usage": {
      "req": 0,
      "sup": 6,
      "con": 1,
      "temporal": 0,
      "tests": 0
    },
    "reachable": true
  },
  "cherry_red_spot": {
    "type_hint": "sign",
    "sources": [
      "exam_text",
      "finding_map"
    ],
    "usage": {
      "req": 1,
      "sup": 1,
      "con": 2,
      "temporal": 0,
      "tests": 1
    },
    "reachable": true
  },
  "chiasmal_lesion_pattern": {
    "type_hint": "unknown",
    "sources": [],
    "usage": {
      "req": 0,
      "sup": 0,
      "con": 0,
      "temporal": 0,
      "tests": 1
    },
    "reachable": false
  },
  "childhood_head_tilt": {
    "type_hint": "symptom",
    "sources": [
      "symptom_chip"
    ],
    "usage": {
      "req": 1,
      "sup": 0,
      "con": 1,
      "temporal": 0,
      "tests": 0
    },
    "reachable": true
  },
  "chorioretinal_coloboma": {
    "type_hint": "sign",
    "sources": [
      "finding_map"
    ],
    "usage": {
      "req": 1,
      "sup": 0,
      "con": 0,
      "temporal": 0,
      "tests": 0
    },
    "reachable": true
  },
  "chorioretinal_scar": {
    "type_hint": "sign",
    "sources": [
      "finding_map"
    ],
    "usage": {
      "req": 1,
      "sup": 0,
      "con": 0,
      "temporal": 0,
      "tests": 1
    },
    "reachable": true
  },
  "choroidal_effusion": {
    "type_hint": "sign",
    "sources": [
      "finding_map"
    ],
    "usage": {
      "req": 1,
      "sup": 4,
      "con": 0,
      "temporal": 0,
      "tests": 1
    },
    "reachable": true
  },
  "choroidal_folds": {
    "type_hint": "sign",
    "sources": [
      "finding_map"
    ],
    "usage": {
      "req": 1,
      "sup": 8,
      "con": 0,
      "temporal": 0,
      "tests": 0
    },
    "reachable": true
  },
  "choroidal_granuloma": {
    "type_hint": "sign",
    "sources": [
      "finding_map"
    ],
    "usage": {
      "req": 1,
      "sup": 0,
      "con": 0,
      "temporal": 0,
      "tests": 0
    },
    "reachable": true
  },
  "choroidal_infiltrates": {
    "type_hint": "sign",
    "sources": [
      "finding_map"
    ],
    "usage": {
      "req": 1,
      "sup": 0,
      "con": 0,
      "temporal": 0,
      "tests": 0
    },
    "reachable": true
  },
  "choroidal_lesion_elevated": {
    "type_hint": "sign",
    "sources": [
      "finding_map"
    ],
    "usage": {
      "req": 4,
      "sup": 1,
      "con": 0,
      "temporal": 0,
      "tests": 3
    },
    "reachable": true
  },
  "choroidal_nevus_flat": {
    "type_hint": "sign",
    "sources": [
      "finding_map"
    ],
    "usage": {
      "req": 0,
      "sup": 0,
      "con": 0,
      "temporal": 0,
      "tests": 1
    },
    "reachable": true
  },
  "choroidal_rupture": {
    "type_hint": "sign",
    "sources": [
      "finding_map"
    ],
    "usage": {
      "req": 0,
      "sup": 0,
      "con": 0,
      "temporal": 0,
      "tests": 0
    },
    "reachable": true
  },
  "choroidal_tubercles": {
    "type_hint": "sign",
    "sources": [
      "finding_map"
    ],
    "usage": {
      "req": 1,
      "sup": 0,
      "con": 0,
      "temporal": 0,
      "tests": 0
    },
    "reachable": true
  },
  "chronic": {
    "type_hint": "derived_measurement_or_history",
    "sources": [
      "engine_derived",
      "free_text",
      "temporal"
    ],
    "usage": {
      "req": 0,
      "sup": 0,
      "con": 0,
      "temporal": 412,
      "tests": 0
    },
    "reachable": true
  },
  "chronic_bias": {
    "type_hint": "temporal",
    "sources": [
      "temporal"
    ],
    "usage": {
      "req": 0,
      "sup": 0,
      "con": 0,
      "temporal": 0,
      "tests": 0
    },
    "reachable": true
  },
  "chronic_irritation": {
    "type_hint": "sign",
    "sources": [
      "dictionary",
      "finding_map",
      "symptom_chip"
    ],
    "usage": {
      "req": 2,
      "sup": 44,
      "con": 18,
      "temporal": 0,
      "tests": 0
    },
    "reachable": true
  },
  "chronic_redness": {
    "type_hint": "symptom",
    "sources": [
      "dictionary",
      "symptom_chip"
    ],
    "usage": {
      "req": 6,
      "sup": 11,
      "con": 1,
      "temporal": 0,
      "tests": 0
    },
    "reachable": true
  },
  "ciliary_flush": {
    "type_hint": "sign",
    "sources": [
      "finding_map"
    ],
    "usage": {
      "req": 0,
      "sup": 2,
      "con": 1,
      "temporal": 0,
      "tests": 0
    },
    "reachable": true
  },
  "cilioretinal_whitening": {
    "type_hint": "sign",
    "sources": [
      "finding_map"
    ],
    "usage": {
      "req": 1,
      "sup": 0,
      "con": 0,
      "temporal": 0,
      "tests": 0
    },
    "reachable": true
  },
  "clear_bubble": {
    "type_hint": "sign",
    "sources": [
      "dictionary",
      "finding_map"
    ],
    "usage": {
      "req": 1,
      "sup": 0,
      "con": 0,
      "temporal": 0,
      "tests": 0
    },
    "reachable": true
  },
  "clear_near": {
    "type_hint": "symptom",
    "sources": [
      "dictionary",
      "symptom_chip"
    ],
    "usage": {
      "req": 0,
      "sup": 2,
      "con": 0,
      "temporal": 0,
      "tests": 0
    },
    "reachable": true
  },
  "clinical_exam": {
    "type_hint": "unknown",
    "sources": [],
    "usage": {
      "req": 0,
      "sup": 0,
      "con": 0,
      "temporal": 0,
      "tests": 1
    },
    "reachable": false
  },
  "closing_one_eye": {
    "type_hint": "symptom",
    "sources": [
      "dictionary",
      "free_text",
      "symptom_chip"
    ],
    "usage": {
      "req": 0,
      "sup": 7,
      "con": 0,
      "temporal": 0,
      "tests": 0
    },
    "reachable": true
  },
  "cluster_attacks": {
    "type_hint": "symptom",
    "sources": [
      "symptom_chip"
    ],
    "usage": {
      "req": 1,
      "sup": 0,
      "con": 0,
      "temporal": 0,
      "tests": 0
    },
    "reachable": true
  },
  "cobblestone_papillae": {
    "type_hint": "sign",
    "sources": [
      "finding_map"
    ],
    "usage": {
      "req": 0,
      "sup": 0,
      "con": 0,
      "temporal": 0,
      "tests": 1
    },
    "reachable": true
  },
  "coin_shaped_kps": {
    "type_hint": "sign",
    "sources": [
      "finding_map"
    ],
    "usage": {
      "req": 1,
      "sup": 0,
      "con": 0,
      "temporal": 0,
      "tests": 0
    },
    "reachable": true
  },
  "collarettes": {
    "type_hint": "sign",
    "sources": [
      "finding_map"
    ],
    "usage": {
      "req": 0,
      "sup": 0,
      "con": 0,
      "temporal": 0,
      "tests": 1
    },
    "reachable": true
  },
  "color_vision_loss": {
    "type_hint": "derived_measurement_or_history",
    "sources": [
      "dictionary",
      "engine_derived",
      "free_text",
      "symptom_chip"
    ],
    "usage": {
      "req": 6,
      "sup": 23,
      "con": 2,
      "temporal": 0,
      "tests": 1
    },
    "reachable": true
  },
  "coloured_circles": {
    "type_hint": "symptom",
    "sources": [
      "symptom_chip"
    ],
    "usage": {
      "req": 1,
      "sup": 0,
      "con": 0,
      "temporal": 0,
      "tests": 0
    },
    "reachable": true
  },
  "combined_hamartoma": {
    "type_hint": "sign",
    "sources": [
      "finding_map"
    ],
    "usage": {
      "req": 1,
      "sup": 0,
      "con": 0,
      "temporal": 0,
      "tests": 0
    },
    "reachable": true
  },
  "comitant_diplopia": {
    "type_hint": "symptom",
    "sources": [
      "symptom_chip"
    ],
    "usage": {
      "req": 1,
      "sup": 0,
      "con": 0,
      "temporal": 0,
      "tests": 0
    },
    "reachable": true
  },
  "confusion": {
    "type_hint": "symptom",
    "sources": [
      "symptom_chip"
    ],
    "usage": {
      "req": 1,
      "sup": 0,
      "con": 2,
      "temporal": 0,
      "tests": 0
    },
    "reachable": true
  },
  "congenital_night_blindness": {
    "type_hint": "symptom",
    "sources": [
      "symptom_chip"
    ],
    "usage": {
      "req": 1,
      "sup": 2,
      "con": 0,
      "temporal": 0,
      "tests": 0
    },
    "reachable": true
  },
  "conjunctival_amyloid_deposit": {
    "type_hint": "sign",
    "sources": [
      "finding_map"
    ],
    "usage": {
      "req": 1,
      "sup": 0,
      "con": 0,
      "temporal": 0,
      "tests": 0
    },
    "reachable": true
  },
  "conjunctival_concretions": {
    "type_hint": "sign",
    "sources": [
      "finding_map"
    ],
    "usage": {
      "req": 1,
      "sup": 0,
      "con": 0,
      "temporal": 0,
      "tests": 1
    },
    "reachable": true
  },
  "conjunctival_cyst": {
    "type_hint": "sign",
    "sources": [
      "finding_map"
    ],
    "usage": {
      "req": 1,
      "sup": 0,
      "con": 0,
      "temporal": 0,
      "tests": 0
    },
    "reachable": true
  },
  "conjunctival_edema": {
    "type_hint": "sign",
    "sources": [
      "finding_map"
    ],
    "usage": {
      "req": 1,
      "sup": 3,
      "con": 0,
      "temporal": 0,
      "tests": 2
    },
    "reachable": true
  },
  "conjunctival_foreign_body": {
    "type_hint": "sign",
    "sources": [
      "finding_map"
    ],
    "usage": {
      "req": 0,
      "sup": 0,
      "con": 0,
      "temporal": 0,
      "tests": 0
    },
    "reachable": true
  },
  "conjunctival_granuloma": {
    "type_hint": "sign",
    "sources": [
      "finding_map"
    ],
    "usage": {
      "req": 1,
      "sup": 0,
      "con": 0,
      "temporal": 0,
      "tests": 0
    },
    "reachable": true
  },
  "conjunctival_growth_cornea": {
    "type_hint": "sign",
    "sources": [
      "dictionary",
      "finding_map"
    ],
    "usage": {
      "req": 2,
      "sup": 0,
      "con": 0,
      "temporal": 0,
      "tests": 0
    },
    "reachable": true
  },
  "conjunctival_papilloma": {
    "type_hint": "sign",
    "sources": [
      "finding_map"
    ],
    "usage": {
      "req": 1,
      "sup": 0,
      "con": 0,
      "temporal": 0,
      "tests": 0
    },
    "reachable": true
  },
  "conjunctival_vascular_mass": {
    "type_hint": "sign",
    "sources": [
      "finding_map"
    ],
    "usage": {
      "req": 1,
      "sup": 0,
      "con": 0,
      "temporal": 0,
      "tests": 0
    },
    "reachable": true
  },
  "constant": {
    "type_hint": "unknown",
    "sources": [],
    "usage": {
      "req": 0,
      "sup": 0,
      "con": 0,
      "temporal": 1,
      "tests": 0
    },
    "reachable": false
  },
  "constant_deviation": {
    "type_hint": "symptom",
    "sources": [
      "dictionary",
      "symptom_chip"
    ],
    "usage": {
      "req": 1,
      "sup": 5,
      "con": 14,
      "temporal": 0,
      "tests": 0
    },
    "reachable": true
  },
  "contact_lens_discomfort": {
    "type_hint": "symptom",
    "sources": [
      "dictionary",
      "symptom_chip"
    ],
    "usage": {
      "req": 1,
      "sup": 6,
      "con": 0,
      "temporal": 0,
      "tests": 0
    },
    "reachable": true
  },
  "contact_lens_history": {
    "type_hint": "derived_measurement_or_history",
    "sources": [
      "dictionary",
      "engine_derived"
    ],
    "usage": {
      "req": 0,
      "sup": 2,
      "con": 0,
      "temporal": 0,
      "tests": 0
    },
    "reachable": true
  },
  "contact_lens_intolerance": {
    "type_hint": "derived_measurement_or_history",
    "sources": [
      "dictionary",
      "engine_derived",
      "symptom_chip"
    ],
    "usage": {
      "req": 1,
      "sup": 2,
      "con": 0,
      "temporal": 0,
      "tests": 0
    },
    "reachable": true
  },
  "contact_lens_use": {
    "type_hint": "derived_measurement_or_history",
    "sources": [
      "dictionary",
      "engine_derived"
    ],
    "usage": {
      "req": 13,
      "sup": 5,
      "con": 4,
      "temporal": 0,
      "tests": 0
    },
    "reachable": true
  },
  "convergence_spasm": {
    "type_hint": "symptom",
    "sources": [
      "symptom_chip"
    ],
    "usage": {
      "req": 1,
      "sup": 0,
      "con": 0,
      "temporal": 0,
      "tests": 0
    },
    "reachable": true
  },
  "corectopia": {
    "type_hint": "sign",
    "sources": [
      "finding_map"
    ],
    "usage": {
      "req": 1,
      "sup": 2,
      "con": 0,
      "temporal": 0,
      "tests": 0
    },
    "reachable": true
  },
  "cornea_verticillata": {
    "type_hint": "sign",
    "sources": [
      "finding_map"
    ],
    "usage": {
      "req": 1,
      "sup": 0,
      "con": 0,
      "temporal": 0,
      "tests": 0
    },
    "reachable": true
  },
  "corneal_edema": {
    "type_hint": "sign",
    "sources": [
      "dictionary",
      "exam_text",
      "finding_map"
    ],
    "usage": {
      "req": 7,
      "sup": 26,
      "con": 4,
      "temporal": 0,
      "tests": 1
    },
    "reachable": true
  },
  "corneal_exposure": {
    "type_hint": "sign",
    "sources": [
      "dictionary",
      "finding_map"
    ],
    "usage": {
      "req": 1,
      "sup": 2,
      "con": 0,
      "temporal": 0,
      "tests": 1
    },
    "reachable": true
  },
  "corneal_foreign_body": {
    "type_hint": "sign",
    "sources": [
      "finding_map"
    ],
    "usage": {
      "req": 0,
      "sup": 0,
      "con": 0,
      "temporal": 0,
      "tests": 0
    },
    "reachable": true
  },
  "corneal_graft_edema": {
    "type_hint": "sign",
    "sources": [
      "finding_map"
    ],
    "usage": {
      "req": 1,
      "sup": 0,
      "con": 0,
      "temporal": 0,
      "tests": 0
    },
    "reachable": true
  },
  "corneal_neovascularization": {
    "type_hint": "sign",
    "sources": [
      "exam_text",
      "finding_map"
    ],
    "usage": {
      "req": 0,
      "sup": 0,
      "con": 0,
      "temporal": 0,
      "tests": 0
    },
    "reachable": true
  },
  "corneal_opacity": {
    "type_hint": "sign",
    "sources": [
      "dictionary",
      "exam_text",
      "finding_map"
    ],
    "usage": {
      "req": 6,
      "sup": 2,
      "con": 0,
      "temporal": 0,
      "tests": 0
    },
    "reachable": true
  },
  "corneal_opacity_band": {
    "type_hint": "sign",
    "sources": [
      "dictionary",
      "finding_map"
    ],
    "usage": {
      "req": 2,
      "sup": 2,
      "con": 0,
      "temporal": 0,
      "tests": 1
    },
    "reachable": true
  },
  "corneal_opacity_central": {
    "type_hint": "sign",
    "sources": [
      "finding_map"
    ],
    "usage": {
      "req": 2,
      "sup": 1,
      "con": 0,
      "temporal": 0,
      "tests": 0
    },
    "reachable": true
  },
  "corneal_opacity_peripheral": {
    "type_hint": "sign",
    "sources": [
      "finding_map"
    ],
    "usage": {
      "req": 1,
      "sup": 2,
      "con": 0,
      "temporal": 0,
      "tests": 0
    },
    "reachable": true
  },
  "corneal_scar": {
    "type_hint": "sign",
    "sources": [
      "exam_text",
      "finding_map"
    ],
    "usage": {
      "req": 0,
      "sup": 0,
      "con": 0,
      "temporal": 0,
      "tests": 0
    },
    "reachable": true
  },
  "corneal_sensitivity_test": {
    "type_hint": "unknown",
    "sources": [],
    "usage": {
      "req": 0,
      "sup": 0,
      "con": 0,
      "temporal": 0,
      "tests": 1
    },
    "reachable": false
  },
  "corneal_staining": {
    "type_hint": "unknown",
    "sources": [],
    "usage": {
      "req": 0,
      "sup": 0,
      "con": 0,
      "temporal": 0,
      "tests": 1
    },
    "reachable": false
  },
  "corneal_thinning": {
    "type_hint": "sign",
    "sources": [
      "exam_text",
      "finding_map"
    ],
    "usage": {
      "req": 1,
      "sup": 0,
      "con": 0,
      "temporal": 0,
      "tests": 1
    },
    "reachable": true
  },
  "corneal_thinning_central": {
    "type_hint": "sign",
    "sources": [
      "finding_map"
    ],
    "usage": {
      "req": 1,
      "sup": 1,
      "con": 0,
      "temporal": 0,
      "tests": 0
    },
    "reachable": true
  },
  "corneal_thinning_generalized": {
    "type_hint": "sign",
    "sources": [
      "finding_map"
    ],
    "usage": {
      "req": 0,
      "sup": 0,
      "con": 0,
      "temporal": 0,
      "tests": 0
    },
    "reachable": true
  },
  "corneal_thinning_inferior": {
    "type_hint": "sign",
    "sources": [
      "finding_map"
    ],
    "usage": {
      "req": 0,
      "sup": 0,
      "con": 0,
      "temporal": 0,
      "tests": 0
    },
    "reachable": true
  },
  "cortical_opacity": {
    "type_hint": "derived_measurement_or_history",
    "sources": [
      "engine_derived",
      "finding_map"
    ],
    "usage": {
      "req": 0,
      "sup": 1,
      "con": 0,
      "temporal": 0,
      "tests": 1
    },
    "reachable": true
  },
  "cotton_wool_spots": {
    "type_hint": "sign",
    "sources": [
      "exam_text",
      "finding_map"
    ],
    "usage": {
      "req": 6,
      "sup": 7,
      "con": 0,
      "temporal": 0,
      "tests": 2
    },
    "reachable": true
  },
  "cracking_skin": {
    "type_hint": "symptom",
    "sources": [
      "dictionary",
      "symptom_chip"
    ],
    "usage": {
      "req": 0,
      "sup": 4,
      "con": 0,
      "temporal": 0,
      "tests": 0
    },
    "reachable": true
  },
  "curtain_vision": {
    "type_hint": "sign",
    "sources": [
      "dictionary",
      "finding_map",
      "symptom_chip"
    ],
    "usage": {
      "req": 0,
      "sup": 2,
      "con": 8,
      "temporal": 0,
      "tests": 0
    },
    "reachable": true
  },
  "cuticular_drusen": {
    "type_hint": "sign",
    "sources": [
      "finding_map"
    ],
    "usage": {
      "req": 1,
      "sup": 1,
      "con": 0,
      "temporal": 0,
      "tests": 0
    },
    "reachable": true
  },
  "cyclodialysis_cleft": {
    "type_hint": "sign",
    "sources": [
      "finding_map"
    ],
    "usage": {
      "req": 1,
      "sup": 0,
      "con": 0,
      "temporal": 0,
      "tests": 0
    },
    "reachable": true
  },
  "cylinder_needed": {
    "type_hint": "unknown",
    "sources": [],
    "usage": {
      "req": 0,
      "sup": 0,
      "con": 0,
      "temporal": 0,
      "tests": 1
    },
    "reachable": false
  },
  "cylindrical_dandruff": {
    "type_hint": "sign",
    "sources": [
      "dictionary",
      "finding_map"
    ],
    "usage": {
      "req": 1,
      "sup": 1,
      "con": 1,
      "temporal": 0,
      "tests": 0
    },
    "reachable": true
  },
  "cylindrical_dandruff_demodex": {
    "type_hint": "sign",
    "sources": [
      "finding_map"
    ],
    "usage": {
      "req": 0,
      "sup": 0,
      "con": 0,
      "temporal": 0,
      "tests": 0
    },
    "reachable": true
  },
  "cystic_spaces": {
    "type_hint": "unknown",
    "sources": [],
    "usage": {
      "req": 0,
      "sup": 0,
      "con": 0,
      "temporal": 0,
      "tests": 1
    },
    "reachable": false
  },
  "cystoid_macular_edema_cme": {
    "type_hint": "sign",
    "sources": [
      "finding_map"
    ],
    "usage": {
      "req": 3,
      "sup": 6,
      "con": 1,
      "temporal": 0,
      "tests": 1
    },
    "reachable": true
  },
  "dacryops_cyst": {
    "type_hint": "sign",
    "sources": [
      "finding_map"
    ],
    "usage": {
      "req": 1,
      "sup": 0,
      "con": 0,
      "temporal": 0,
      "tests": 0
    },
    "reachable": true
  },
  "dark_disc_lesion": {
    "type_hint": "sign",
    "sources": [
      "finding_map"
    ],
    "usage": {
      "req": 1,
      "sup": 0,
      "con": 0,
      "temporal": 0,
      "tests": 1
    },
    "reachable": true
  },
  "dark_spots": {
    "type_hint": "symptom",
    "sources": [
      "dictionary",
      "symptom_chip"
    ],
    "usage": {
      "req": 0,
      "sup": 13,
      "con": 0,
      "temporal": 0,
      "tests": 0
    },
    "reachable": true
  },
  "deep_boring_pain": {
    "type_hint": "symptom",
    "sources": [
      "symptom_chip"
    ],
    "usage": {
      "req": 4,
      "sup": 6,
      "con": 3,
      "temporal": 0,
      "tests": 0
    },
    "reachable": true
  },
  "deep_superior_sulcus": {
    "type_hint": "sign",
    "sources": [
      "finding_map"
    ],
    "usage": {
      "req": 1,
      "sup": 0,
      "con": 0,
      "temporal": 0,
      "tests": 0
    },
    "reachable": true
  },
  "deep_upper_lid_sulcus": {
    "type_hint": "sign",
    "sources": [
      "finding_map"
    ],
    "usage": {
      "req": 1,
      "sup": 0,
      "con": 0,
      "temporal": 0,
      "tests": 0
    },
    "reachable": true
  },
  "delayed_dye_disappearance": {
    "type_hint": "sign",
    "sources": [
      "finding_map"
    ],
    "usage": {
      "req": 1,
      "sup": 2,
      "con": 0,
      "temporal": 0,
      "tests": 0
    },
    "reachable": true
  },
  "dendritic_ulcer": {
    "type_hint": "sign",
    "sources": [
      "exam_text",
      "finding_map"
    ],
    "usage": {
      "req": 0,
      "sup": 0,
      "con": 5,
      "temporal": 0,
      "tests": 1
    },
    "reachable": true
  },
  "dermatomal_rash": {
    "type_hint": "sign",
    "sources": [
      "finding_map",
      "free_text",
      "symptom_chip"
    ],
    "usage": {
      "req": 2,
      "sup": 0,
      "con": 1,
      "temporal": 0,
      "tests": 1
    },
    "reachable": true
  },
  "descemet_detachment": {
    "type_hint": "sign",
    "sources": [
      "finding_map"
    ],
    "usage": {
      "req": 1,
      "sup": 0,
      "con": 1,
      "temporal": 0,
      "tests": 1
    },
    "reachable": true
  },
  "descemet_folds": {
    "type_hint": "sign",
    "sources": [
      "finding_map"
    ],
    "usage": {
      "req": 1,
      "sup": 0,
      "con": 1,
      "temporal": 0,
      "tests": 2
    },
    "reachable": true
  },
  "desferrioxamine_use": {
    "type_hint": "symptom",
    "sources": [
      "symptom_chip"
    ],
    "usage": {
      "req": 1,
      "sup": 0,
      "con": 0,
      "temporal": 0,
      "tests": 0
    },
    "reachable": true
  },
  "developmental_delay_history": {
    "type_hint": "symptom",
    "sources": [
      "symptom_chip"
    ],
    "usage": {
      "req": 0,
      "sup": 10,
      "con": 0,
      "temporal": 0,
      "tests": 0
    },
    "reachable": true
  },
  "dhd_drift": {
    "type_hint": "symptom",
    "sources": [
      "symptom_chip"
    ],
    "usage": {
      "req": 1,
      "sup": 0,
      "con": 0,
      "temporal": 0,
      "tests": 0
    },
    "reachable": true
  },
  "diabetes_history": {
    "type_hint": "derived_measurement_or_history",
    "sources": [
      "dictionary",
      "engine_derived"
    ],
    "usage": {
      "req": 5,
      "sup": 21,
      "con": 2,
      "temporal": 0,
      "tests": 0
    },
    "reachable": true
  },
  "difficulty_focus_change": {
    "type_hint": "symptom",
    "sources": [
      "dictionary",
      "symptom_chip"
    ],
    "usage": {
      "req": 1,
      "sup": 0,
      "con": 0,
      "temporal": 0,
      "tests": 0
    },
    "reachable": true
  },
  "difficulty_focusing": {
    "type_hint": "symptom",
    "sources": [
      "dictionary",
      "symptom_chip"
    ],
    "usage": {
      "req": 1,
      "sup": 4,
      "con": 0,
      "temporal": 0,
      "tests": 0
    },
    "reachable": true
  },
  "difficulty_near": {
    "type_hint": "symptom",
    "sources": [
      "dictionary",
      "symptom_chip"
    ],
    "usage": {
      "req": 0,
      "sup": 3,
      "con": 0,
      "temporal": 0,
      "tests": 0
    },
    "reachable": true
  },
  "difficulty_reading": {
    "type_hint": "symptom",
    "sources": [
      "dictionary",
      "symptom_chip"
    ],
    "usage": {
      "req": 0,
      "sup": 29,
      "con": 0,
      "temporal": 0,
      "tests": 0
    },
    "reachable": true
  },
  "difficulty_relaxing_focus": {
    "type_hint": "symptom",
    "sources": [
      "dictionary",
      "symptom_chip"
    ],
    "usage": {
      "req": 1,
      "sup": 0,
      "con": 0,
      "temporal": 0,
      "tests": 0
    },
    "reachable": true
  },
  "difficulty_sustaining_focus": {
    "type_hint": "symptom",
    "sources": [
      "dictionary",
      "symptom_chip"
    ],
    "usage": {
      "req": 0,
      "sup": 2,
      "con": 0,
      "temporal": 0,
      "tests": 0
    },
    "reachable": true
  },
  "diffuse_injection": {
    "type_hint": "sign",
    "sources": [
      "finding_map"
    ],
    "usage": {
      "req": 0,
      "sup": 1,
      "con": 0,
      "temporal": 0,
      "tests": 0
    },
    "reachable": true
  },
  "diffuse_retinal_whitening": {
    "type_hint": "sign",
    "sources": [
      "finding_map"
    ],
    "usage": {
      "req": 1,
      "sup": 0,
      "con": 0,
      "temporal": 0,
      "tests": 0
    },
    "reachable": true
  },
  "diffuse_stromal_clouding": {
    "type_hint": "sign",
    "sources": [
      "finding_map"
    ],
    "usage": {
      "req": 1,
      "sup": 0,
      "con": 0,
      "temporal": 0,
      "tests": 0
    },
    "reachable": true
  },
  "diffuse_stromal_crystals": {
    "type_hint": "sign",
    "sources": [
      "finding_map"
    ],
    "usage": {
      "req": 1,
      "sup": 0,
      "con": 0,
      "temporal": 0,
      "tests": 0
    },
    "reachable": true
  },
  "dilated_tortuous_veins": {
    "type_hint": "sign",
    "sources": [
      "exam_text",
      "finding_map"
    ],
    "usage": {
      "req": 3,
      "sup": 8,
      "con": 1,
      "temporal": 0,
      "tests": 2
    },
    "reachable": true
  },
  "diplopia": {
    "type_hint": "sign",
    "sources": [
      "dictionary",
      "finding_map",
      "free_text",
      "symptom_chip"
    ],
    "usage": {
      "req": 6,
      "sup": 45,
      "con": 39,
      "temporal": 0,
      "tests": 0
    },
    "reachable": true
  },
  "diplopia_sustained_gaze": {
    "type_hint": "symptom",
    "sources": [
      "symptom_chip"
    ],
    "usage": {
      "req": 1,
      "sup": 0,
      "con": 0,
      "temporal": 0,
      "tests": 0
    },
    "reachable": true
  },
  "direction_changing_nystagmus": {
    "type_hint": "symptom",
    "sources": [
      "symptom_chip"
    ],
    "usage": {
      "req": 1,
      "sup": 0,
      "con": 0,
      "temporal": 0,
      "tests": 0
    },
    "reachable": true
  },
  "disc_coloboma": {
    "type_hint": "sign",
    "sources": [
      "finding_map"
    ],
    "usage": {
      "req": 1,
      "sup": 1,
      "con": 0,
      "temporal": 0,
      "tests": 1
    },
    "reachable": true
  },
  "disc_drusen": {
    "type_hint": "sign",
    "sources": [
      "finding_map"
    ],
    "usage": {
      "req": 1,
      "sup": 0,
      "con": 0,
      "temporal": 0,
      "tests": 1
    },
    "reachable": true
  },
  "disc_edema": {
    "type_hint": "sign",
    "sources": [
      "exam_text",
      "finding_map"
    ],
    "usage": {
      "req": 6,
      "sup": 7,
      "con": 10,
      "temporal": 0,
      "tests": 8
    },
    "reachable": true
  },
  "disc_edema_bilateral": {
    "type_hint": "sign",
    "sources": [
      "finding_map"
    ],
    "usage": {
      "req": 0,
      "sup": 0,
      "con": 0,
      "temporal": 0,
      "tests": 0
    },
    "reachable": true
  },
  "disc_edema_unilateral": {
    "type_hint": "sign",
    "sources": [
      "finding_map"
    ],
    "usage": {
      "req": 0,
      "sup": 0,
      "con": 0,
      "temporal": 0,
      "tests": 0
    },
    "reachable": true
  },
  "disc_hemorrhage": {
    "type_hint": "sign",
    "sources": [
      "finding_map"
    ],
    "usage": {
      "req": 0,
      "sup": 2,
      "con": 3,
      "temporal": 0,
      "tests": 0
    },
    "reachable": true
  },
  "disc_infiltration": {
    "type_hint": "sign",
    "sources": [
      "finding_map"
    ],
    "usage": {
      "req": 1,
      "sup": 0,
      "con": 0,
      "temporal": 0,
      "tests": 0
    },
    "reachable": true
  },
  "disc_pallor_partial": {
    "type_hint": "sign",
    "sources": [
      "finding_map"
    ],
    "usage": {
      "req": 0,
      "sup": 0,
      "con": 0,
      "temporal": 0,
      "tests": 0
    },
    "reachable": true
  },
  "disc_pallor_total": {
    "type_hint": "sign",
    "sources": [
      "finding_map"
    ],
    "usage": {
      "req": 0,
      "sup": 0,
      "con": 0,
      "temporal": 0,
      "tests": 0
    },
    "reachable": true
  },
  "discharge": {
    "type_hint": "symptom",
    "sources": [
      "dictionary",
      "exam_text",
      "symptom_chip"
    ],
    "usage": {
      "req": 0,
      "sup": 15,
      "con": 2,
      "temporal": 0,
      "tests": 0
    },
    "reachable": true
  },
  "discharge_present": {
    "type_hint": "unknown",
    "sources": [],
    "usage": {
      "req": 0,
      "sup": 0,
      "con": 0,
      "temporal": 0,
      "tests": 1
    },
    "reachable": false
  },
  "disciform_edema": {
    "type_hint": "sign",
    "sources": [
      "finding_map"
    ],
    "usage": {
      "req": 1,
      "sup": 0,
      "con": 0,
      "temporal": 0,
      "tests": 0
    },
    "reachable": true
  },
  "distance_blur": {
    "type_hint": "symptom",
    "sources": [
      "dictionary",
      "free_text",
      "symptom_chip"
    ],
    "usage": {
      "req": 2,
      "sup": 18,
      "con": 3,
      "temporal": 0,
      "tests": 0
    },
    "reachable": true
  },
  "distance_blur_after_near": {
    "type_hint": "symptom",
    "sources": [
      "symptom_chip"
    ],
    "usage": {
      "req": 1,
      "sup": 0,
      "con": 0,
      "temporal": 0,
      "tests": 0
    },
    "reachable": true
  },
  "distance_diplopia": {
    "type_hint": "symptom",
    "sources": [
      "dictionary",
      "symptom_chip"
    ],
    "usage": {
      "req": 2,
      "sup": 0,
      "con": 3,
      "temporal": 0,
      "tests": 0
    },
    "reachable": true
  },
  "distance_problem": {
    "type_hint": "symptom",
    "sources": [
      "dictionary",
      "symptom_chip"
    ],
    "usage": {
      "req": 0,
      "sup": 2,
      "con": 0,
      "temporal": 0,
      "tests": 0
    },
    "reachable": true
  },
  "distortion": {
    "type_hint": "derived_measurement_or_history",
    "sources": [
      "dictionary",
      "engine_derived",
      "finding_map",
      "free_text",
      "symptom_chip"
    ],
    "usage": {
      "req": 9,
      "sup": 55,
      "con": 34,
      "temporal": 0,
      "tests": 0
    },
    "reachable": true
  },
  "dome_shaped_macula": {
    "type_hint": "sign",
    "sources": [
      "finding_map"
    ],
    "usage": {
      "req": 1,
      "sup": 0,
      "con": 0,
      "temporal": 0,
      "tests": 0
    },
    "reachable": true
  },
  "dot_blot_hemorrhages": {
    "type_hint": "sign",
    "sources": [
      "exam_text",
      "finding_map"
    ],
    "usage": {
      "req": 0,
      "sup": 0,
      "con": 0,
      "temporal": 0,
      "tests": 1
    },
    "reachable": true
  },
  "double_vision_near": {
    "type_hint": "symptom",
    "sources": [
      "dictionary",
      "symptom_chip"
    ],
    "usage": {
      "req": 1,
      "sup": 3,
      "con": 0,
      "temporal": 0,
      "tests": 0
    },
    "reachable": true
  },
  "drusen_large_125_m": {
    "type_hint": "sign",
    "sources": [
      "finding_map"
    ],
    "usage": {
      "req": 0,
      "sup": 2,
      "con": 3,
      "temporal": 0,
      "tests": 0
    },
    "reachable": true
  },
  "drusen_medium_63_125_m": {
    "type_hint": "sign",
    "sources": [
      "exam_text",
      "finding_map"
    ],
    "usage": {
      "req": 0,
      "sup": 0,
      "con": 0,
      "temporal": 0,
      "tests": 1
    },
    "reachable": true
  },
  "drusen_small_63_m": {
    "type_hint": "sign",
    "sources": [
      "finding_map"
    ],
    "usage": {
      "req": 0,
      "sup": 0,
      "con": 0,
      "temporal": 0,
      "tests": 0
    },
    "reachable": true
  },
  "dry_mouth": {
    "type_hint": "symptom",
    "sources": [
      "symptom_chip"
    ],
    "usage": {
      "req": 2,
      "sup": 1,
      "con": 0,
      "temporal": 0,
      "tests": 0
    },
    "reachable": true
  },
  "dryness": {
    "type_hint": "derived_measurement_or_history",
    "sources": [
      "dictionary",
      "engine_derived",
      "finding_map",
      "free_text",
      "symptom_chip"
    ],
    "usage": {
      "req": 8,
      "sup": 29,
      "con": 0,
      "temporal": 0,
      "tests": 0
    },
    "reachable": true
  },
  "ear_cartilage_inflammation": {
    "type_hint": "symptom",
    "sources": [
      "symptom_chip"
    ],
    "usage": {
      "req": 1,
      "sup": 0,
      "con": 0,
      "temporal": 0,
      "tests": 0
    },
    "reachable": true
  },
  "early_visual_deprivation": {
    "type_hint": "symptom",
    "sources": [
      "symptom_chip"
    ],
    "usage": {
      "req": 1,
      "sup": 0,
      "con": 0,
      "temporal": 0,
      "tests": 0
    },
    "reachable": true
  },
  "ectropion": {
    "type_hint": "sign",
    "sources": [
      "exam_text",
      "finding_map"
    ],
    "usage": {
      "req": 0,
      "sup": 0,
      "con": 0,
      "temporal": 0,
      "tests": 0
    },
    "reachable": true
  },
  "ectropion_uveae": {
    "type_hint": "sign",
    "sources": [
      "finding_map"
    ],
    "usage": {
      "req": 1,
      "sup": 0,
      "con": 0,
      "temporal": 0,
      "tests": 0
    },
    "reachable": true
  },
  "eczema_history": {
    "type_hint": "derived_measurement_or_history",
    "sources": [
      "dictionary",
      "engine_derived"
    ],
    "usage": {
      "req": 0,
      "sup": 4,
      "con": 0,
      "temporal": 0,
      "tests": 0
    },
    "reachable": true
  },
  "electric_face_pain": {
    "type_hint": "symptom",
    "sources": [
      "symptom_chip"
    ],
    "usage": {
      "req": 1,
      "sup": 0,
      "con": 0,
      "temporal": 0,
      "tests": 0
    },
    "reachable": true
  },
  "electrical_injury": {
    "type_hint": "symptom",
    "sources": [
      "symptom_chip"
    ],
    "usage": {
      "req": 1,
      "sup": 0,
      "con": 0,
      "temporal": 0,
      "tests": 0
    },
    "reachable": true
  },
  "elevated_lesion": {
    "type_hint": "unknown",
    "sources": [],
    "usage": {
      "req": 0,
      "sup": 0,
      "con": 0,
      "temporal": 0,
      "tests": 1
    },
    "reachable": false
  },
  "elevated_mass": {
    "type_hint": "sign",
    "sources": [
      "dictionary",
      "finding_map"
    ],
    "usage": {
      "req": 4,
      "sup": 1,
      "con": 4,
      "temporal": 0,
      "tests": 0
    },
    "reachable": true
  },
  "elschnig_spots": {
    "type_hint": "sign",
    "sources": [
      "finding_map"
    ],
    "usage": {
      "req": 1,
      "sup": 1,
      "con": 0,
      "temporal": 0,
      "tests": 0
    },
    "reachable": true
  },
  "emulsified_silicone_oil": {
    "type_hint": "sign",
    "sources": [
      "finding_map"
    ],
    "usage": {
      "req": 1,
      "sup": 0,
      "con": 0,
      "temporal": 0,
      "tests": 0
    },
    "reachable": true
  },
  "encapsulated_bleb": {
    "type_hint": "sign",
    "sources": [
      "finding_map"
    ],
    "usage": {
      "req": 1,
      "sup": 0,
      "con": 2,
      "temporal": 0,
      "tests": 0
    },
    "reachable": true
  },
  "endothelial_graft_detached": {
    "type_hint": "sign",
    "sources": [
      "finding_map"
    ],
    "usage": {
      "req": 1,
      "sup": 0,
      "con": 0,
      "temporal": 0,
      "tests": 0
    },
    "reachable": true
  },
  "enophthalmos": {
    "type_hint": "symptom",
    "sources": [
      "symptom_chip"
    ],
    "usage": {
      "req": 1,
      "sup": 3,
      "con": 0,
      "temporal": 0,
      "tests": 0
    },
    "reachable": true
  },
  "entropion": {
    "type_hint": "sign",
    "sources": [
      "exam_text",
      "finding_map"
    ],
    "usage": {
      "req": 0,
      "sup": 2,
      "con": 0,
      "temporal": 0,
      "tests": 0
    },
    "reachable": true
  },
  "epiblepharon_fold": {
    "type_hint": "sign",
    "sources": [
      "finding_map"
    ],
    "usage": {
      "req": 1,
      "sup": 0,
      "con": 0,
      "temporal": 0,
      "tests": 0
    },
    "reachable": true
  },
  "epicanthal_fold": {
    "type_hint": "sign",
    "sources": [
      "finding_map"
    ],
    "usage": {
      "req": 1,
      "sup": 1,
      "con": 0,
      "temporal": 0,
      "tests": 0
    },
    "reachable": true
  },
  "episcleral_nodule": {
    "type_hint": "sign",
    "sources": [
      "finding_map"
    ],
    "usage": {
      "req": 1,
      "sup": 0,
      "con": 1,
      "temporal": 0,
      "tests": 0
    },
    "reachable": true
  },
  "episcleral_slate_pigment": {
    "type_hint": "sign",
    "sources": [
      "finding_map"
    ],
    "usage": {
      "req": 1,
      "sup": 0,
      "con": 0,
      "temporal": 0,
      "tests": 0
    },
    "reachable": true
  },
  "episcleral_venous_dilation": {
    "type_hint": "sign",
    "sources": [
      "finding_map"
    ],
    "usage": {
      "req": 1,
      "sup": 1,
      "con": 0,
      "temporal": 0,
      "tests": 0
    },
    "reachable": true
  },
  "episodic": {
    "type_hint": "unknown",
    "sources": [],
    "usage": {
      "req": 0,
      "sup": 0,
      "con": 0,
      "temporal": 1,
      "tests": 0
    },
    "reachable": false
  },
  "epithelial_defect": {
    "type_hint": "sign",
    "sources": [
      "exam_text",
      "finding_map"
    ],
    "usage": {
      "req": 1,
      "sup": 1,
      "con": 2,
      "temporal": 0,
      "tests": 3
    },
    "reachable": true
  },
  "epithelial_instability": {
    "type_hint": "unknown",
    "sources": [],
    "usage": {
      "req": 0,
      "sup": 0,
      "con": 0,
      "temporal": 0,
      "tests": 1
    },
    "reachable": false
  },
  "erm_macular_pucker": {
    "type_hint": "sign",
    "sources": [
      "exam_text",
      "finding_map"
    ],
    "usage": {
      "req": 0,
      "sup": 4,
      "con": 0,
      "temporal": 0,
      "tests": 1
    },
    "reachable": true
  },
  "eso_deviation_near": {
    "type_hint": "unknown",
    "sources": [],
    "usage": {
      "req": 0,
      "sup": 0,
      "con": 0,
      "temporal": 0,
      "tests": 1
    },
    "reachable": false
  },
  "eso_distance": {
    "type_hint": "derived_measurement_or_history",
    "sources": [
      "engine_derived"
    ],
    "usage": {
      "req": 1,
      "sup": 5,
      "con": 1,
      "temporal": 0,
      "tests": 0
    },
    "reachable": true
  },
  "eso_distance_more": {
    "type_hint": "unknown",
    "sources": [],
    "usage": {
      "req": 0,
      "sup": 0,
      "con": 0,
      "temporal": 0,
      "tests": 1
    },
    "reachable": false
  },
  "eso_near": {
    "type_hint": "derived_measurement_or_history",
    "sources": [
      "engine_derived"
    ],
    "usage": {
      "req": 3,
      "sup": 1,
      "con": 1,
      "temporal": 0,
      "tests": 0
    },
    "reachable": true
  },
  "eso_tropia": {
    "type_hint": "unknown",
    "sources": [],
    "usage": {
      "req": 0,
      "sup": 0,
      "con": 0,
      "temporal": 0,
      "tests": 1
    },
    "reachable": false
  },
  "ethambutol_use": {
    "type_hint": "symptom",
    "sources": [
      "symptom_chip"
    ],
    "usage": {
      "req": 1,
      "sup": 0,
      "con": 0,
      "temporal": 0,
      "tests": 0
    },
    "reachable": true
  },
  "excess_lid_skin": {
    "type_hint": "sign",
    "sources": [
      "finding_map"
    ],
    "usage": {
      "req": 1,
      "sup": 3,
      "con": 1,
      "temporal": 0,
      "tests": 1
    },
    "reachable": true
  },
  "excessive_thirst": {
    "type_hint": "symptom",
    "sources": [
      "symptom_chip"
    ],
    "usage": {
      "req": 0,
      "sup": 2,
      "con": 0,
      "temporal": 0,
      "tests": 0
    },
    "reachable": true
  },
  "exo_distance": {
    "type_hint": "derived_measurement_or_history",
    "sources": [
      "engine_derived"
    ],
    "usage": {
      "req": 3,
      "sup": 0,
      "con": 6,
      "temporal": 0,
      "tests": 0
    },
    "reachable": true
  },
  "exo_distance_more": {
    "type_hint": "unknown",
    "sources": [],
    "usage": {
      "req": 0,
      "sup": 0,
      "con": 0,
      "temporal": 0,
      "tests": 1
    },
    "reachable": false
  },
  "exo_near": {
    "type_hint": "derived_measurement_or_history",
    "sources": [
      "engine_derived"
    ],
    "usage": {
      "req": 0,
      "sup": 1,
      "con": 2,
      "temporal": 0,
      "tests": 1
    },
    "reachable": true
  },
  "exo_tropia": {
    "type_hint": "unknown",
    "sources": [],
    "usage": {
      "req": 0,
      "sup": 0,
      "con": 0,
      "temporal": 0,
      "tests": 1
    },
    "reachable": false
  },
  "extra_lash_row": {
    "type_hint": "sign",
    "sources": [
      "finding_map"
    ],
    "usage": {
      "req": 1,
      "sup": 0,
      "con": 0,
      "temporal": 0,
      "tests": 1
    },
    "reachable": true
  },
  "eye_down_out": {
    "type_hint": "derived_measurement_or_history",
    "sources": [
      "dictionary",
      "engine_derived",
      "symptom_chip"
    ],
    "usage": {
      "req": 0,
      "sup": 3,
      "con": 1,
      "temporal": 0,
      "tests": 0
    },
    "reachable": true
  },
  "eye_inward": {
    "type_hint": "symptom",
    "sources": [
      "dictionary",
      "symptom_chip"
    ],
    "usage": {
      "req": 5,
      "sup": 12,
      "con": 3,
      "temporal": 0,
      "tests": 0
    },
    "reachable": true
  },
  "eye_strain": {
    "type_hint": "symptom",
    "sources": [
      "dictionary",
      "symptom_chip"
    ],
    "usage": {
      "req": 1,
      "sup": 12,
      "con": 1,
      "temporal": 0,
      "tests": 0
    },
    "reachable": true
  },
  "eyes_fixed_downward": {
    "type_hint": "symptom",
    "sources": [
      "symptom_chip"
    ],
    "usage": {
      "req": 1,
      "sup": 0,
      "con": 0,
      "temporal": 0,
      "tests": 0
    },
    "reachable": true
  },
  "eyes_forced_upward": {
    "type_hint": "symptom",
    "sources": [
      "symptom_chip"
    ],
    "usage": {
      "req": 1,
      "sup": 0,
      "con": 0,
      "temporal": 0,
      "tests": 0
    },
    "reachable": true
  },
  "facial_numbness": {
    "type_hint": "symptom",
    "sources": [
      "symptom_chip"
    ],
    "usage": {
      "req": 1,
      "sup": 0,
      "con": 2,
      "temporal": 0,
      "tests": 0
    },
    "reachable": true
  },
  "facial_weakness": {
    "type_hint": "symptom",
    "sources": [
      "free_text",
      "symptom_chip"
    ],
    "usage": {
      "req": 1,
      "sup": 2,
      "con": 0,
      "temporal": 0,
      "tests": 0
    },
    "reachable": true
  },
  "family_history": {
    "type_hint": "derived_measurement_or_history",
    "sources": [
      "dictionary",
      "engine_derived"
    ],
    "usage": {
      "req": 0,
      "sup": 94,
      "con": 6,
      "temporal": 0,
      "tests": 0
    },
    "reachable": true
  },
  "family_history_amd": {
    "type_hint": "derived_measurement_or_history",
    "sources": [
      "dictionary",
      "engine_derived"
    ],
    "usage": {
      "req": 0,
      "sup": 2,
      "con": 0,
      "temporal": 0,
      "tests": 0
    },
    "reachable": true
  },
  "family_history_glaucoma": {
    "type_hint": "derived_measurement_or_history",
    "sources": [
      "dictionary",
      "engine_derived"
    ],
    "usage": {
      "req": 0,
      "sup": 7,
      "con": 0,
      "temporal": 0,
      "tests": 0
    },
    "reachable": true
  },
  "family_history_keratoconus": {
    "type_hint": "derived_measurement_or_history",
    "sources": [
      "dictionary",
      "engine_derived"
    ],
    "usage": {
      "req": 0,
      "sup": 1,
      "con": 0,
      "temporal": 0,
      "tests": 0
    },
    "reachable": true
  },
  "family_history_myopia": {
    "type_hint": "derived_measurement_or_history",
    "sources": [
      "dictionary",
      "engine_derived"
    ],
    "usage": {
      "req": 0,
      "sup": 4,
      "con": 0,
      "temporal": 0,
      "tests": 0
    },
    "reachable": true
  },
  "farinata_deep_dots": {
    "type_hint": "sign",
    "sources": [
      "finding_map"
    ],
    "usage": {
      "req": 1,
      "sup": 0,
      "con": 0,
      "temporal": 0,
      "tests": 0
    },
    "reachable": true
  },
  "fatigue": {
    "type_hint": "symptom",
    "sources": [
      "dictionary",
      "symptom_chip"
    ],
    "usage": {
      "req": 0,
      "sup": 10,
      "con": 0,
      "temporal": 0,
      "tests": 0
    },
    "reachable": true
  },
  "fb_sensation": {
    "type_hint": "lexical",
    "sources": [
      "dictionary"
    ],
    "usage": {
      "req": 0,
      "sup": 0,
      "con": 0,
      "temporal": 0,
      "tests": 0
    },
    "reachable": true
  },
  "fever": {
    "type_hint": "symptom",
    "sources": [
      "dictionary",
      "symptom_chip"
    ],
    "usage": {
      "req": 2,
      "sup": 17,
      "con": 29,
      "temporal": 0,
      "tests": 0
    },
    "reachable": true
  },
  "fibrin": {
    "type_hint": "sign",
    "sources": [
      "finding_map"
    ],
    "usage": {
      "req": 0,
      "sup": 0,
      "con": 3,
      "temporal": 0,
      "tests": 1
    },
    "reachable": true
  },
  "field_defect": {
    "type_hint": "derived_measurement_or_history",
    "sources": [
      "engine_derived",
      "finding_map"
    ],
    "usage": {
      "req": 2,
      "sup": 30,
      "con": 4,
      "temporal": 0,
      "tests": 0
    },
    "reachable": true
  },
  "field_loss": {
    "type_hint": "sign",
    "sources": [
      "dictionary",
      "finding_map",
      "free_text",
      "symptom_chip"
    ],
    "usage": {
      "req": 3,
      "sup": 38,
      "con": 44,
      "temporal": 0,
      "tests": 0
    },
    "reachable": true
  },
  "field_loss_half": {
    "type_hint": "symptom",
    "sources": [
      "dictionary",
      "symptom_chip"
    ],
    "usage": {
      "req": 3,
      "sup": 5,
      "con": 5,
      "temporal": 0,
      "tests": 0
    },
    "reachable": true
  },
  "filtering_bleb": {
    "type_hint": "sign",
    "sources": [
      "finding_map"
    ],
    "usage": {
      "req": 1,
      "sup": 5,
      "con": 0,
      "temporal": 0,
      "tests": 0
    },
    "reachable": true
  },
  "fingolimod_use": {
    "type_hint": "symptom",
    "sources": [
      "symptom_chip"
    ],
    "usage": {
      "req": 1,
      "sup": 0,
      "con": 0,
      "temporal": 0,
      "tests": 0
    },
    "reachable": true
  },
  "flame_hemorrhages": {
    "type_hint": "sign",
    "sources": [
      "exam_text",
      "finding_map"
    ],
    "usage": {
      "req": 3,
      "sup": 10,
      "con": 0,
      "temporal": 0,
      "tests": 1
    },
    "reachable": true
  },
  "flap_striae": {
    "type_hint": "sign",
    "sources": [
      "finding_map"
    ],
    "usage": {
      "req": 1,
      "sup": 0,
      "con": 0,
      "temporal": 0,
      "tests": 0
    },
    "reachable": true
  },
  "flare_1": {
    "type_hint": "sign",
    "sources": [
      "finding_map"
    ],
    "usage": {
      "req": 0,
      "sup": 0,
      "con": 0,
      "temporal": 0,
      "tests": 0
    },
    "reachable": true
  },
  "flare_2": {
    "type_hint": "sign",
    "sources": [
      "finding_map"
    ],
    "usage": {
      "req": 0,
      "sup": 1,
      "con": 0,
      "temporal": 0,
      "tests": 0
    },
    "reachable": true
  },
  "flare_3": {
    "type_hint": "sign",
    "sources": [
      "finding_map"
    ],
    "usage": {
      "req": 0,
      "sup": 1,
      "con": 0,
      "temporal": 0,
      "tests": 0
    },
    "reachable": true
  },
  "flare_4": {
    "type_hint": "sign",
    "sources": [
      "finding_map"
    ],
    "usage": {
      "req": 0,
      "sup": 2,
      "con": 0,
      "temporal": 0,
      "tests": 0
    },
    "reachable": true
  },
  "flare_present": {
    "type_hint": "derived_measurement_or_history",
    "sources": [
      "engine_derived",
      "finding_map"
    ],
    "usage": {
      "req": 0,
      "sup": 0,
      "con": 0,
      "temporal": 0,
      "tests": 1
    },
    "reachable": true
  },
  "flashes": {
    "type_hint": "sign",
    "sources": [
      "dictionary",
      "finding_map",
      "free_text",
      "symptom_chip"
    ],
    "usage": {
      "req": 3,
      "sup": 8,
      "con": 37,
      "temporal": 0,
      "tests": 0
    },
    "reachable": true
  },
  "fleischer_ring": {
    "type_hint": "sign",
    "sources": [
      "finding_map"
    ],
    "usage": {
      "req": 0,
      "sup": 0,
      "con": 1,
      "temporal": 0,
      "tests": 0
    },
    "reachable": true
  },
  "floaters": {
    "type_hint": "sign",
    "sources": [
      "dictionary",
      "finding_map",
      "free_text",
      "symptom_chip"
    ],
    "usage": {
      "req": 17,
      "sup": 39,
      "con": 12,
      "temporal": 0,
      "tests": 1
    },
    "reachable": true
  },
  "fluctuant_lid_swelling": {
    "type_hint": "sign",
    "sources": [
      "finding_map"
    ],
    "usage": {
      "req": 1,
      "sup": 0,
      "con": 0,
      "temporal": 0,
      "tests": 0
    },
    "reachable": true
  },
  "fluctuating_blur": {
    "type_hint": "symptom",
    "sources": [
      "dictionary",
      "free_text",
      "symptom_chip"
    ],
    "usage": {
      "req": 0,
      "sup": 16,
      "con": 0,
      "temporal": 0,
      "tests": 0
    },
    "reachable": true
  },
  "fluorescein_multiple_spots": {
    "type_hint": "unknown",
    "sources": [],
    "usage": {
      "req": 0,
      "sup": 0,
      "con": 0,
      "temporal": 0,
      "tests": 1
    },
    "reachable": false
  },
  "fluorescein_positive": {
    "type_hint": "unknown",
    "sources": [],
    "usage": {
      "req": 0,
      "sup": 0,
      "con": 0,
      "temporal": 0,
      "tests": 1
    },
    "reachable": false
  },
  "focal_choroidal_excavation": {
    "type_hint": "sign",
    "sources": [
      "finding_map"
    ],
    "usage": {
      "req": 1,
      "sup": 0,
      "con": 0,
      "temporal": 0,
      "tests": 0
    },
    "reachable": true
  },
  "follicles": {
    "type_hint": "sign",
    "sources": [
      "exam_text",
      "finding_map"
    ],
    "usage": {
      "req": 6,
      "sup": 5,
      "con": 6,
      "temporal": 0,
      "tests": 3
    },
    "reachable": true
  },
  "follicles_present": {
    "type_hint": "unknown",
    "sources": [],
    "usage": {
      "req": 0,
      "sup": 0,
      "con": 0,
      "temporal": 0,
      "tests": 1
    },
    "reachable": false
  },
  "foreign_body_sensation": {
    "type_hint": "sign",
    "sources": [
      "dictionary",
      "finding_map",
      "free_text",
      "symptom_chip"
    ],
    "usage": {
      "req": 6,
      "sup": 100,
      "con": 1,
      "temporal": 0,
      "tests": 0
    },
    "reachable": true
  },
  "formed_hallucinations": {
    "type_hint": "symptom",
    "sources": [
      "symptom_chip"
    ],
    "usage": {
      "req": 1,
      "sup": 0,
      "con": 0,
      "temporal": 0,
      "tests": 0
    },
    "reachable": true
  },
  "foveal_ez_loss": {
    "type_hint": "sign",
    "sources": [
      "finding_map"
    ],
    "usage": {
      "req": 1,
      "sup": 0,
      "con": 0,
      "temporal": 0,
      "tests": 0
    },
    "reachable": true
  },
  "foveal_reflex_absent": {
    "type_hint": "sign",
    "sources": [
      "finding_map"
    ],
    "usage": {
      "req": 0,
      "sup": 0,
      "con": 0,
      "temporal": 0,
      "tests": 0
    },
    "reachable": true
  },
  "foveal_schisis": {
    "type_hint": "sign",
    "sources": [
      "finding_map"
    ],
    "usage": {
      "req": 1,
      "sup": 0,
      "con": 0,
      "temporal": 0,
      "tests": 0
    },
    "reachable": true
  },
  "foveolitis": {
    "type_hint": "sign",
    "sources": [
      "finding_map"
    ],
    "usage": {
      "req": 0,
      "sup": 1,
      "con": 0,
      "temporal": 0,
      "tests": 0
    },
    "reachable": true
  },
  "fundal_lesion": {
    "type_hint": "sign",
    "sources": [
      "finding_map"
    ],
    "usage": {
      "req": 0,
      "sup": 0,
      "con": 0,
      "temporal": 0,
      "tests": 3
    },
    "reachable": true
  },
  "fundus_white_dots": {
    "type_hint": "sign",
    "sources": [
      "finding_map"
    ],
    "usage": {
      "req": 1,
      "sup": 0,
      "con": 1,
      "temporal": 0,
      "tests": 0
    },
    "reachable": true
  },
  "furrow_peripheral_thinning": {
    "type_hint": "sign",
    "sources": [
      "finding_map"
    ],
    "usage": {
      "req": 1,
      "sup": 0,
      "con": 0,
      "temporal": 0,
      "tests": 0
    },
    "reachable": true
  },
  "gaze_evoked_nystagmus": {
    "type_hint": "symptom",
    "sources": [
      "symptom_chip"
    ],
    "usage": {
      "req": 1,
      "sup": 0,
      "con": 0,
      "temporal": 0,
      "tests": 0
    },
    "reachable": true
  },
  "generalized_corneal_thinning": {
    "type_hint": "sign",
    "sources": [
      "dictionary",
      "finding_map"
    ],
    "usage": {
      "req": 2,
      "sup": 0,
      "con": 0,
      "temporal": 0,
      "tests": 0
    },
    "reachable": true
  },
  "geographic_atrophy": {
    "type_hint": "sign",
    "sources": [
      "exam_text",
      "finding_map"
    ],
    "usage": {
      "req": 0,
      "sup": 1,
      "con": 0,
      "temporal": 0,
      "tests": 0
    },
    "reachable": true
  },
  "geographic_bowman_opacity": {
    "type_hint": "sign",
    "sources": [
      "finding_map"
    ],
    "usage": {
      "req": 1,
      "sup": 0,
      "con": 0,
      "temporal": 0,
      "tests": 0
    },
    "reachable": true
  },
  "ghosting": {
    "type_hint": "symptom",
    "sources": [
      "dictionary",
      "free_text",
      "symptom_chip"
    ],
    "usage": {
      "req": 0,
      "sup": 20,
      "con": 0,
      "temporal": 0,
      "tests": 0
    },
    "reachable": true
  },
  "giant_papillae": {
    "type_hint": "sign",
    "sources": [
      "dictionary",
      "finding_map"
    ],
    "usage": {
      "req": 0,
      "sup": 4,
      "con": 0,
      "temporal": 0,
      "tests": 0
    },
    "reachable": true
  },
  "giant_retinal_tear": {
    "type_hint": "sign",
    "sources": [
      "finding_map"
    ],
    "usage": {
      "req": 1,
      "sup": 0,
      "con": 0,
      "temporal": 0,
      "tests": 0
    },
    "reachable": true
  },
  "glare": {
    "type_hint": "derived_measurement_or_history",
    "sources": [
      "dictionary",
      "engine_derived",
      "finding_map",
      "free_text",
      "symptom_chip"
    ],
    "usage": {
      "req": 4,
      "sup": 66,
      "con": 0,
      "temporal": 0,
      "tests": 0
    },
    "reachable": true
  },
  "global_thinning": {
    "type_hint": "unknown",
    "sources": [],
    "usage": {
      "req": 0,
      "sup": 0,
      "con": 0,
      "temporal": 0,
      "tests": 1
    },
    "reachable": false
  },
  "globe_displacement": {
    "type_hint": "sign",
    "sources": [
      "finding_map"
    ],
    "usage": {
      "req": 3,
      "sup": 2,
      "con": 0,
      "temporal": 0,
      "tests": 0
    },
    "reachable": true
  },
  "glucose_linked_blur": {
    "type_hint": "symptom",
    "sources": [
      "symptom_chip"
    ],
    "usage": {
      "req": 1,
      "sup": 0,
      "con": 0,
      "temporal": 0,
      "tests": 0
    },
    "reachable": true
  },
  "golden_sheen_fundus": {
    "type_hint": "sign",
    "sources": [
      "finding_map"
    ],
    "usage": {
      "req": 1,
      "sup": 0,
      "con": 1,
      "temporal": 0,
      "tests": 0
    },
    "reachable": true
  },
  "gonioscopy_NVA": {
    "type_hint": "unknown",
    "sources": [],
    "usage": {
      "req": 0,
      "sup": 0,
      "con": 0,
      "temporal": 0,
      "tests": 1
    },
    "reachable": false
  },
  "gradual": {
    "type_hint": "temporal",
    "sources": [
      "temporal"
    ],
    "usage": {
      "req": 0,
      "sup": 1,
      "con": 0,
      "temporal": 2,
      "tests": 0
    },
    "reachable": true
  },
  "gradual_blur": {
    "type_hint": "derived_measurement_or_history",
    "sources": [
      "engine_derived",
      "finding_map"
    ],
    "usage": {
      "req": 3,
      "sup": 34,
      "con": 11,
      "temporal": 0,
      "tests": 0
    },
    "reachable": true
  },
  "gradual_onset": {
    "type_hint": "derived_measurement_or_history",
    "sources": [
      "engine_derived",
      "free_text"
    ],
    "usage": {
      "req": 0,
      "sup": 2,
      "con": 119,
      "temporal": 6,
      "tests": 0
    },
    "reachable": true
  },
  "granular_lattice_deposits": {
    "type_hint": "sign",
    "sources": [
      "finding_map"
    ],
    "usage": {
      "req": 1,
      "sup": 0,
      "con": 0,
      "temporal": 0,
      "tests": 0
    },
    "reachable": true
  },
  "grittiness": {
    "type_hint": "symptom",
    "sources": [
      "dictionary",
      "free_text",
      "symptom_chip"
    ],
    "usage": {
      "req": 0,
      "sup": 9,
      "con": 0,
      "temporal": 0,
      "tests": 0
    },
    "reachable": true
  },
  "grouped_pigmentation": {
    "type_hint": "sign",
    "sources": [
      "finding_map"
    ],
    "usage": {
      "req": 1,
      "sup": 0,
      "con": 0,
      "temporal": 0,
      "tests": 1
    },
    "reachable": true
  },
  "guttata": {
    "type_hint": "sign",
    "sources": [
      "exam_text",
      "finding_map"
    ],
    "usage": {
      "req": 1,
      "sup": 0,
      "con": 2,
      "temporal": 0,
      "tests": 2
    },
    "reachable": true
  },
  "halos": {
    "type_hint": "sign",
    "sources": [
      "dictionary",
      "finding_map",
      "free_text",
      "symptom_chip"
    ],
    "usage": {
      "req": 1,
      "sup": 41,
      "con": 3,
      "temporal": 0,
      "tests": 0
    },
    "reachable": true
  },
  "hard_exudates": {
    "type_hint": "sign",
    "sources": [
      "exam_text",
      "finding_map"
    ],
    "usage": {
      "req": 0,
      "sup": 6,
      "con": 1,
      "temporal": 0,
      "tests": 1
    },
    "reachable": true
  },
  "hcq_use": {
    "type_hint": "symptom",
    "sources": [
      "symptom_chip"
    ],
    "usage": {
      "req": 0,
      "sup": 1,
      "con": 0,
      "temporal": 0,
      "tests": 0
    },
    "reachable": true
  },
  "head_injury_history": {
    "type_hint": "symptom",
    "sources": [
      "symptom_chip"
    ],
    "usage": {
      "req": 0,
      "sup": 5,
      "con": 0,
      "temporal": 0,
      "tests": 0
    },
    "reachable": true
  },
  "head_thrusts": {
    "type_hint": "symptom",
    "sources": [
      "symptom_chip"
    ],
    "usage": {
      "req": 1,
      "sup": 0,
      "con": 0,
      "temporal": 0,
      "tests": 0
    },
    "reachable": true
  },
  "head_tilt": {
    "type_hint": "symptom",
    "sources": [
      "dictionary",
      "symptom_chip"
    ],
    "usage": {
      "req": 2,
      "sup": 10,
      "con": 1,
      "temporal": 0,
      "tests": 0
    },
    "reachable": true
  },
  "headache": {
    "type_hint": "symptom",
    "sources": [
      "dictionary",
      "free_text",
      "symptom_chip"
    ],
    "usage": {
      "req": 7,
      "sup": 59,
      "con": 6,
      "temporal": 0,
      "tests": 0
    },
    "reachable": true
  },
  "headache_near": {
    "type_hint": "symptom",
    "sources": [
      "dictionary",
      "symptom_chip"
    ],
    "usage": {
      "req": 0,
      "sup": 9,
      "con": 0,
      "temporal": 0,
      "tests": 0
    },
    "reachable": true
  },
  "hearing_loss_history": {
    "type_hint": "symptom",
    "sources": [
      "symptom_chip"
    ],
    "usage": {
      "req": 1,
      "sup": 11,
      "con": 2,
      "temporal": 0,
      "tests": 0
    },
    "reachable": true
  },
  "heat_induced_dimming": {
    "type_hint": "symptom",
    "sources": [
      "symptom_chip"
    ],
    "usage": {
      "req": 1,
      "sup": 0,
      "con": 0,
      "temporal": 0,
      "tests": 0
    },
    "reachable": true
  },
  "hemifacial_twitching": {
    "type_hint": "symptom",
    "sources": [
      "symptom_chip"
    ],
    "usage": {
      "req": 1,
      "sup": 0,
      "con": 1,
      "temporal": 0,
      "tests": 0
    },
    "reachable": true
  },
  "herpes_history": {
    "type_hint": "derived_measurement_or_history",
    "sources": [
      "dictionary",
      "engine_derived"
    ],
    "usage": {
      "req": 0,
      "sup": 8,
      "con": 0,
      "temporal": 0,
      "tests": 0
    },
    "reachable": true
  },
  "heterochromia": {
    "type_hint": "sign",
    "sources": [
      "finding_map"
    ],
    "usage": {
      "req": 0,
      "sup": 9,
      "con": 0,
      "temporal": 0,
      "tests": 0
    },
    "reachable": true
  },
  "high_ACA_ratio": {
    "type_hint": "derived_measurement_or_history",
    "sources": [
      "engine_derived"
    ],
    "usage": {
      "req": 1,
      "sup": 0,
      "con": 2,
      "temporal": 0,
      "tests": 1
    },
    "reachable": true
  },
  "high_astigmatism": {
    "type_hint": "symptom",
    "sources": [
      "symptom_chip"
    ],
    "usage": {
      "req": 1,
      "sup": 0,
      "con": 0,
      "temporal": 0,
      "tests": 0
    },
    "reachable": true
  },
  "high_hyperopia": {
    "type_hint": "symptom",
    "sources": [
      "symptom_chip"
    ],
    "usage": {
      "req": 2,
      "sup": 0,
      "con": 0,
      "temporal": 0,
      "tests": 0
    },
    "reachable": true
  },
  "high_iop": {
    "type_hint": "derived_measurement_or_history",
    "sources": [
      "engine_derived"
    ],
    "usage": {
      "req": 19,
      "sup": 43,
      "con": 16,
      "temporal": 0,
      "tests": 17
    },
    "reachable": true
  },
  "high_myopia": {
    "type_hint": "symptom",
    "sources": [
      "symptom_chip"
    ],
    "usage": {
      "req": 2,
      "sup": 6,
      "con": 2,
      "temporal": 0,
      "tests": 0
    },
    "reachable": true
  },
  "high_speed_particle": {
    "type_hint": "symptom",
    "sources": [
      "symptom_chip"
    ],
    "usage": {
      "req": 2,
      "sup": 3,
      "con": 1,
      "temporal": 0,
      "tests": 0
    },
    "reachable": true
  },
  "history_positive": {
    "type_hint": "unknown",
    "sources": [],
    "usage": {
      "req": 0,
      "sup": 0,
      "con": 0,
      "temporal": 0,
      "tests": 1
    },
    "reachable": false
  },
  "history_trauma_or_infection": {
    "type_hint": "symptom",
    "sources": [
      "dictionary",
      "symptom_chip"
    ],
    "usage": {
      "req": 0,
      "sup": 8,
      "con": 0,
      "temporal": 0,
      "tests": 0
    },
    "reachable": true
  },
  "holding_far": {
    "type_hint": "symptom",
    "sources": [
      "dictionary",
      "symptom_chip"
    ],
    "usage": {
      "req": 0,
      "sup": 1,
      "con": 1,
      "temporal": 0,
      "tests": 0
    },
    "reachable": true
  },
  "honeycomb_subepithelial_opacity": {
    "type_hint": "sign",
    "sources": [
      "finding_map"
    ],
    "usage": {
      "req": 1,
      "sup": 0,
      "con": 0,
      "temporal": 0,
      "tests": 0
    },
    "reachable": true
  },
  "hordeolum_stye": {
    "type_hint": "sign",
    "sources": [
      "exam_text",
      "finding_map"
    ],
    "usage": {
      "req": 0,
      "sup": 0,
      "con": 0,
      "temporal": 0,
      "tests": 0
    },
    "reachable": true
  },
  "horizontal_diplopia": {
    "type_hint": "symptom",
    "sources": [
      "dictionary",
      "symptom_chip"
    ],
    "usage": {
      "req": 2,
      "sup": 6,
      "con": 2,
      "temporal": 0,
      "tests": 0
    },
    "reachable": true
  },
  "horizontal_gaze_palsy": {
    "type_hint": "symptom",
    "sources": [
      "symptom_chip"
    ],
    "usage": {
      "req": 2,
      "sup": 0,
      "con": 0,
      "temporal": 0,
      "tests": 0
    },
    "reachable": true
  },
  "hyperopia": {
    "type_hint": "derived_measurement_or_history",
    "sources": [
      "engine_derived"
    ],
    "usage": {
      "req": 1,
      "sup": 18,
      "con": 6,
      "temporal": 0,
      "tests": 1
    },
    "reachable": true
  },
  "hyperpurulent_discharge": {
    "type_hint": "symptom",
    "sources": [
      "symptom_chip"
    ],
    "usage": {
      "req": 1,
      "sup": 0,
      "con": 0,
      "temporal": 0,
      "tests": 0
    },
    "reachable": true
  },
  "hypertension_history": {
    "type_hint": "derived_measurement_or_history",
    "sources": [
      "dictionary",
      "engine_derived",
      "finding_map"
    ],
    "usage": {
      "req": 3,
      "sup": 21,
      "con": 1,
      "temporal": 0,
      "tests": 0
    },
    "reachable": true
  },
  "hyphema": {
    "type_hint": "sign",
    "sources": [
      "finding_map"
    ],
    "usage": {
      "req": 1,
      "sup": 0,
      "con": 0,
      "temporal": 0,
      "tests": 1
    },
    "reachable": true
  },
  "hyphema_visible": {
    "type_hint": "sign",
    "sources": [
      "finding_map"
    ],
    "usage": {
      "req": 1,
      "sup": 6,
      "con": 2,
      "temporal": 0,
      "tests": 0
    },
    "reachable": true
  },
  "hypopyon": {
    "type_hint": "sign",
    "sources": [
      "finding_map"
    ],
    "usage": {
      "req": 1,
      "sup": 0,
      "con": 8,
      "temporal": 0,
      "tests": 2
    },
    "reachable": true
  },
  "hypopyon_visible": {
    "type_hint": "sign",
    "sources": [
      "finding_map"
    ],
    "usage": {
      "req": 1,
      "sup": 8,
      "con": 6,
      "temporal": 0,
      "tests": 0
    },
    "reachable": true
  },
  "ifis_risk": {
    "type_hint": "risk_factor",
    "sources": [
      "medication"
    ],
    "usage": {
      "req": 0,
      "sup": 0,
      "con": 0,
      "temporal": 0,
      "tests": 0
    },
    "reachable": true
  },
  "image_size_difference": {
    "type_hint": "symptom",
    "sources": [
      "symptom_chip"
    ],
    "usage": {
      "req": 1,
      "sup": 0,
      "con": 0,
      "temporal": 0,
      "tests": 0
    },
    "reachable": true
  },
  "immunosuppression_history": {
    "type_hint": "symptom",
    "sources": [
      "symptom_chip"
    ],
    "usage": {
      "req": 1,
      "sup": 18,
      "con": 0,
      "temporal": 0,
      "tests": 0
    },
    "reachable": true
  },
  "improves_with_correction": {
    "type_hint": "derived_measurement_or_history",
    "sources": [
      "engine_derived"
    ],
    "usage": {
      "req": 0,
      "sup": 6,
      "con": 0,
      "temporal": 0,
      "tests": 4
    },
    "reachable": true
  },
  "improves_with_minus": {
    "type_hint": "unknown",
    "sources": [],
    "usage": {
      "req": 0,
      "sup": 0,
      "con": 0,
      "temporal": 0,
      "tests": 1
    },
    "reachable": false
  },
  "incomplete_blink": {
    "type_hint": "sign",
    "sources": [
      "dictionary",
      "finding_map"
    ],
    "usage": {
      "req": 0,
      "sup": 5,
      "con": 0,
      "temporal": 0,
      "tests": 0
    },
    "reachable": true
  },
  "incomplete_lid_closure": {
    "type_hint": "sign",
    "sources": [
      "dictionary",
      "finding_map"
    ],
    "usage": {
      "req": 1,
      "sup": 0,
      "con": 0,
      "temporal": 0,
      "tests": 0
    },
    "reachable": true
  },
  "increased_c_d_ratio": {
    "type_hint": "sign",
    "sources": [
      "finding_map"
    ],
    "usage": {
      "req": 0,
      "sup": 0,
      "con": 0,
      "temporal": 0,
      "tests": 0
    },
    "reachable": true
  },
  "increased_cd": {
    "type_hint": "derived_measurement_or_history",
    "sources": [
      "engine_derived",
      "finding_map"
    ],
    "usage": {
      "req": 0,
      "sup": 17,
      "con": 3,
      "temporal": 0,
      "tests": 5
    },
    "reachable": true
  },
  "inferior_corneal_thinning": {
    "type_hint": "sign",
    "sources": [
      "dictionary",
      "finding_map"
    ],
    "usage": {
      "req": 1,
      "sup": 0,
      "con": 0,
      "temporal": 0,
      "tests": 0
    },
    "reachable": true
  },
  "inferior_staining": {
    "type_hint": "unknown",
    "sources": [],
    "usage": {
      "req": 0,
      "sup": 0,
      "con": 0,
      "temporal": 0,
      "tests": 1
    },
    "reachable": false
  },
  "inferonasal_lens_subluxation": {
    "type_hint": "sign",
    "sources": [
      "finding_map"
    ],
    "usage": {
      "req": 1,
      "sup": 0,
      "con": 0,
      "temporal": 0,
      "tests": 0
    },
    "reachable": true
  },
  "interface_epithelial_nests": {
    "type_hint": "sign",
    "sources": [
      "finding_map"
    ],
    "usage": {
      "req": 1,
      "sup": 0,
      "con": 0,
      "temporal": 0,
      "tests": 0
    },
    "reachable": true
  },
  "interface_fluid_cleft": {
    "type_hint": "sign",
    "sources": [
      "finding_map"
    ],
    "usage": {
      "req": 1,
      "sup": 0,
      "con": 0,
      "temporal": 0,
      "tests": 0
    },
    "reachable": true
  },
  "interface_granular_infiltrate": {
    "type_hint": "sign",
    "sources": [
      "finding_map"
    ],
    "usage": {
      "req": 1,
      "sup": 0,
      "con": 0,
      "temporal": 0,
      "tests": 0
    },
    "reachable": true
  },
  "interferon_use": {
    "type_hint": "symptom",
    "sources": [
      "symptom_chip"
    ],
    "usage": {
      "req": 1,
      "sup": 0,
      "con": 0,
      "temporal": 0,
      "tests": 0
    },
    "reachable": true
  },
  "intermittent": {
    "type_hint": "derived_measurement_or_history",
    "sources": [
      "engine_derived",
      "temporal"
    ],
    "usage": {
      "req": 0,
      "sup": 1,
      "con": 0,
      "temporal": 36,
      "tests": 0
    },
    "reachable": true
  },
  "intermittent_diplopia": {
    "type_hint": "symptom",
    "sources": [
      "dictionary",
      "symptom_chip"
    ],
    "usage": {
      "req": 2,
      "sup": 11,
      "con": 0,
      "temporal": 0,
      "tests": 0
    },
    "reachable": true
  },
  "intermittent_eye_out": {
    "type_hint": "symptom",
    "sources": [
      "dictionary",
      "symptom_chip"
    ],
    "usage": {
      "req": 1,
      "sup": 5,
      "con": 4,
      "temporal": 0,
      "tests": 0
    },
    "reachable": true
  },
  "interpalpebral_band": {
    "type_hint": "unknown",
    "sources": [],
    "usage": {
      "req": 0,
      "sup": 0,
      "con": 0,
      "temporal": 0,
      "tests": 1
    },
    "reachable": false
  },
  "intractable_hiccups": {
    "type_hint": "symptom",
    "sources": [
      "symptom_chip"
    ],
    "usage": {
      "req": 0,
      "sup": 1,
      "con": 0,
      "temporal": 0,
      "tests": 0
    },
    "reachable": true
  },
  "intraocular_cyst_scolex": {
    "type_hint": "sign",
    "sources": [
      "finding_map"
    ],
    "usage": {
      "req": 1,
      "sup": 0,
      "con": 0,
      "temporal": 0,
      "tests": 0
    },
    "reachable": true
  },
  "intraocular_gas": {
    "type_hint": "sign",
    "sources": [
      "finding_map"
    ],
    "usage": {
      "req": 1,
      "sup": 0,
      "con": 0,
      "temporal": 0,
      "tests": 0
    },
    "reachable": true
  },
  "intraocular_worm": {
    "type_hint": "sign",
    "sources": [
      "finding_map"
    ],
    "usage": {
      "req": 1,
      "sup": 0,
      "con": 0,
      "temporal": 0,
      "tests": 0
    },
    "reachable": true
  },
  "inward_lid_turning": {
    "type_hint": "sign",
    "sources": [
      "dictionary",
      "finding_map"
    ],
    "usage": {
      "req": 1,
      "sup": 0,
      "con": 1,
      "temporal": 0,
      "tests": 0
    },
    "reachable": true
  },
  "io_overaction": {
    "type_hint": "symptom",
    "sources": [
      "symptom_chip"
    ],
    "usage": {
      "req": 1,
      "sup": 2,
      "con": 2,
      "temporal": 0,
      "tests": 0
    },
    "reachable": true
  },
  "iol_decentered": {
    "type_hint": "sign",
    "sources": [
      "finding_map"
    ],
    "usage": {
      "req": 1,
      "sup": 2,
      "con": 0,
      "temporal": 0,
      "tests": 2
    },
    "reachable": true
  },
  "iol_in_bag": {
    "type_hint": "sign",
    "sources": [
      "finding_map"
    ],
    "usage": {
      "req": 4,
      "sup": 7,
      "con": 0,
      "temporal": 0,
      "tests": 1
    },
    "reachable": true
  },
  "iol_multifocal": {
    "type_hint": "sign",
    "sources": [
      "finding_map"
    ],
    "usage": {
      "req": 1,
      "sup": 0,
      "con": 0,
      "temporal": 0,
      "tests": 0
    },
    "reachable": true
  },
  "iol_opacification": {
    "type_hint": "sign",
    "sources": [
      "finding_map"
    ],
    "usage": {
      "req": 1,
      "sup": 0,
      "con": 0,
      "temporal": 0,
      "tests": 1
    },
    "reachable": true
  },
  "iol_sulcus": {
    "type_hint": "sign",
    "sources": [
      "finding_map"
    ],
    "usage": {
      "req": 0,
      "sup": 2,
      "con": 0,
      "temporal": 0,
      "tests": 0
    },
    "reachable": true
  },
  "iol_tilt": {
    "type_hint": "sign",
    "sources": [
      "finding_map"
    ],
    "usage": {
      "req": 1,
      "sup": 0,
      "con": 0,
      "temporal": 0,
      "tests": 1
    },
    "reachable": true
  },
  "iridociliary_cyst": {
    "type_hint": "sign",
    "sources": [
      "finding_map"
    ],
    "usage": {
      "req": 1,
      "sup": 0,
      "con": 0,
      "temporal": 0,
      "tests": 0
    },
    "reachable": true
  },
  "iridodialysis": {
    "type_hint": "sign",
    "sources": [
      "finding_map"
    ],
    "usage": {
      "req": 1,
      "sup": 0,
      "con": 0,
      "temporal": 0,
      "tests": 0
    },
    "reachable": true
  },
  "iridoschisis": {
    "type_hint": "sign",
    "sources": [
      "finding_map"
    ],
    "usage": {
      "req": 1,
      "sup": 0,
      "con": 0,
      "temporal": 0,
      "tests": 0
    },
    "reachable": true
  },
  "iris_atrophy": {
    "type_hint": "sign",
    "sources": [
      "finding_map"
    ],
    "usage": {
      "req": 1,
      "sup": 5,
      "con": 0,
      "temporal": 0,
      "tests": 0
    },
    "reachable": true
  },
  "iris_bombe": {
    "type_hint": "sign",
    "sources": [
      "finding_map"
    ],
    "usage": {
      "req": 2,
      "sup": 0,
      "con": 0,
      "temporal": 0,
      "tests": 0
    },
    "reachable": true
  },
  "iris_coloboma": {
    "type_hint": "sign",
    "sources": [
      "finding_map"
    ],
    "usage": {
      "req": 1,
      "sup": 1,
      "con": 0,
      "temporal": 0,
      "tests": 0
    },
    "reachable": true
  },
  "iris_hypoplasia": {
    "type_hint": "sign",
    "sources": [
      "finding_map"
    ],
    "usage": {
      "req": 1,
      "sup": 0,
      "con": 0,
      "temporal": 0,
      "tests": 0
    },
    "reachable": true
  },
  "iris_mass_lesion": {
    "type_hint": "sign",
    "sources": [
      "finding_map"
    ],
    "usage": {
      "req": 1,
      "sup": 2,
      "con": 1,
      "temporal": 0,
      "tests": 1
    },
    "reachable": true
  },
  "iris_naevus": {
    "type_hint": "sign",
    "sources": [
      "finding_map"
    ],
    "usage": {
      "req": 1,
      "sup": 0,
      "con": 0,
      "temporal": 0,
      "tests": 0
    },
    "reachable": true
  },
  "iris_pearls": {
    "type_hint": "sign",
    "sources": [
      "finding_map"
    ],
    "usage": {
      "req": 1,
      "sup": 0,
      "con": 0,
      "temporal": 0,
      "tests": 0
    },
    "reachable": true
  },
  "iris_pigment_epithelial_cyst": {
    "type_hint": "sign",
    "sources": [
      "finding_map"
    ],
    "usage": {
      "req": 1,
      "sup": 0,
      "con": 0,
      "temporal": 0,
      "tests": 0
    },
    "reachable": true
  },
  "iris_prolapse": {
    "type_hint": "sign",
    "sources": [
      "finding_map"
    ],
    "usage": {
      "req": 1,
      "sup": 0,
      "con": 0,
      "temporal": 0,
      "tests": 1
    },
    "reachable": true
  },
  "iris_stromal_cyst": {
    "type_hint": "sign",
    "sources": [
      "finding_map"
    ],
    "usage": {
      "req": 1,
      "sup": 0,
      "con": 0,
      "temporal": 0,
      "tests": 0
    },
    "reachable": true
  },
  "iris_xanthogranuloma": {
    "type_hint": "sign",
    "sources": [
      "finding_map"
    ],
    "usage": {
      "req": 1,
      "sup": 0,
      "con": 0,
      "temporal": 0,
      "tests": 0
    },
    "reachable": true
  },
  "irma": {
    "type_hint": "sign",
    "sources": [
      "finding_map"
    ],
    "usage": {
      "req": 0,
      "sup": 0,
      "con": 0,
      "temporal": 0,
      "tests": 0
    },
    "reachable": true
  },
  "irregular_astigmatism": {
    "type_hint": "sign",
    "sources": [
      "dictionary",
      "finding_map"
    ],
    "usage": {
      "req": 6,
      "sup": 12,
      "con": 0,
      "temporal": 0,
      "tests": 0
    },
    "reachable": true
  },
  "irregular_corneal_surface": {
    "type_hint": "sign",
    "sources": [
      "finding_map"
    ],
    "usage": {
      "req": 0,
      "sup": 0,
      "con": 0,
      "temporal": 0,
      "tests": 0
    },
    "reachable": true
  },
  "irritation": {
    "type_hint": "sign",
    "sources": [
      "dictionary",
      "finding_map",
      "symptom_chip"
    ],
    "usage": {
      "req": 0,
      "sup": 29,
      "con": 0,
      "temporal": 0,
      "tests": 0
    },
    "reachable": true
  },
  "isnt_rule_violation": {
    "type_hint": "sign",
    "sources": [
      "finding_map"
    ],
    "usage": {
      "req": 0,
      "sup": 0,
      "con": 0,
      "temporal": 0,
      "tests": 0
    },
    "reachable": true
  },
  "itching_dominant": {
    "type_hint": "sign",
    "sources": [
      "dictionary",
      "finding_map",
      "free_text",
      "symptom_chip"
    ],
    "usage": {
      "req": 5,
      "sup": 5,
      "con": 344,
      "temporal": 0,
      "tests": 0
    },
    "reachable": true
  },
  "itching_lashes": {
    "type_hint": "symptom",
    "sources": [
      "dictionary",
      "symptom_chip"
    ],
    "usage": {
      "req": 0,
      "sup": 4,
      "con": 1,
      "temporal": 0,
      "tests": 0
    },
    "reachable": true
  },
  "jaw_claudication": {
    "type_hint": "symptom",
    "sources": [
      "symptom_chip"
    ],
    "usage": {
      "req": 1,
      "sup": 1,
      "con": 0,
      "temporal": 0,
      "tests": 0
    },
    "reachable": true
  },
  "jaw_winking": {
    "type_hint": "symptom",
    "sources": [
      "symptom_chip"
    ],
    "usage": {
      "req": 1,
      "sup": 0,
      "con": 0,
      "temporal": 0,
      "tests": 0
    },
    "reachable": true
  },
  "juvenile_vitelliform_lesion": {
    "type_hint": "sign",
    "sources": [
      "finding_map"
    ],
    "usage": {
      "req": 1,
      "sup": 0,
      "con": 0,
      "temporal": 0,
      "tests": 0
    },
    "reachable": true
  },
  "kayser_fleischer_ring": {
    "type_hint": "sign",
    "sources": [
      "finding_map"
    ],
    "usage": {
      "req": 1,
      "sup": 1,
      "con": 0,
      "temporal": 0,
      "tests": 0
    },
    "reachable": true
  },
  "keratic_precipitates": {
    "type_hint": "sign",
    "sources": [
      "exam_text",
      "finding_map"
    ],
    "usage": {
      "req": 0,
      "sup": 4,
      "con": 2,
      "temporal": 0,
      "tests": 1
    },
    "reachable": true
  },
  "keratin_crater_nodule": {
    "type_hint": "sign",
    "sources": [
      "finding_map"
    ],
    "usage": {
      "req": 1,
      "sup": 0,
      "con": 0,
      "temporal": 0,
      "tests": 0
    },
    "reachable": true
  },
  "keratotic_ulcerated_lid_lesion": {
    "type_hint": "sign",
    "sources": [
      "finding_map"
    ],
    "usage": {
      "req": 1,
      "sup": 0,
      "con": 3,
      "temporal": 0,
      "tests": 0
    },
    "reachable": true
  },
  "kidney_disease_history": {
    "type_hint": "symptom",
    "sources": [
      "symptom_chip"
    ],
    "usage": {
      "req": 0,
      "sup": 11,
      "con": 0,
      "temporal": 0,
      "tests": 0
    },
    "reachable": true
  },
  "koeppe_nodules": {
    "type_hint": "sign",
    "sources": [
      "finding_map"
    ],
    "usage": {
      "req": 0,
      "sup": 1,
      "con": 0,
      "temporal": 0,
      "tests": 0
    },
    "reachable": true
  },
  "kp_fine": {
    "type_hint": "sign",
    "sources": [
      "finding_map"
    ],
    "usage": {
      "req": 0,
      "sup": 0,
      "con": 0,
      "temporal": 0,
      "tests": 0
    },
    "reachable": true
  },
  "kp_granulomatous": {
    "type_hint": "sign",
    "sources": [
      "finding_map"
    ],
    "usage": {
      "req": 2,
      "sup": 1,
      "con": 4,
      "temporal": 0,
      "tests": 0
    },
    "reachable": true
  },
  "krukenberg_spindle": {
    "type_hint": "sign",
    "sources": [
      "finding_map"
    ],
    "usage": {
      "req": 0,
      "sup": 2,
      "con": 0,
      "temporal": 0,
      "tests": 0
    },
    "reachable": true
  },
  "lacquer_cracks": {
    "type_hint": "sign",
    "sources": [
      "finding_map"
    ],
    "usage": {
      "req": 0,
      "sup": 1,
      "con": 0,
      "temporal": 0,
      "tests": 0
    },
    "reachable": true
  },
  "lacrimal_gland_mass": {
    "type_hint": "sign",
    "sources": [
      "finding_map"
    ],
    "usage": {
      "req": 4,
      "sup": 0,
      "con": 0,
      "temporal": 0,
      "tests": 0
    },
    "reachable": true
  },
  "lacrimal_gland_prolapse": {
    "type_hint": "sign",
    "sources": [
      "finding_map"
    ],
    "usage": {
      "req": 1,
      "sup": 0,
      "con": 0,
      "temporal": 0,
      "tests": 0
    },
    "reachable": true
  },
  "lacrimal_regurgitation": {
    "type_hint": "unknown",
    "sources": [],
    "usage": {
      "req": 0,
      "sup": 0,
      "con": 0,
      "temporal": 0,
      "tests": 1
    },
    "reachable": false
  },
  "lag_accommodation": {
    "type_hint": "unknown",
    "sources": [],
    "usage": {
      "req": 0,
      "sup": 0,
      "con": 0,
      "temporal": 0,
      "tests": 1
    },
    "reachable": false
  },
  "lagophthalmos": {
    "type_hint": "sign",
    "sources": [
      "finding_map",
      "free_text",
      "symptom_chip"
    ],
    "usage": {
      "req": 1,
      "sup": 5,
      "con": 0,
      "temporal": 0,
      "tests": 1
    },
    "reachable": true
  },
  "lamellar_cataract": {
    "type_hint": "sign",
    "sources": [
      "finding_map"
    ],
    "usage": {
      "req": 1,
      "sup": 0,
      "con": 0,
      "temporal": 0,
      "tests": 1
    },
    "reachable": true
  },
  "lamellar_hole": {
    "type_hint": "sign",
    "sources": [
      "finding_map"
    ],
    "usage": {
      "req": 1,
      "sup": 0,
      "con": 1,
      "temporal": 0,
      "tests": 0
    },
    "reachable": true
  },
  "large_corneal_diameter": {
    "type_hint": "sign",
    "sources": [
      "finding_map"
    ],
    "usage": {
      "req": 1,
      "sup": 0,
      "con": 0,
      "temporal": 0,
      "tests": 0
    },
    "reachable": true
  },
  "laser_exposure": {
    "type_hint": "symptom",
    "sources": [
      "symptom_chip"
    ],
    "usage": {
      "req": 0,
      "sup": 1,
      "con": 0,
      "temporal": 0,
      "tests": 0
    },
    "reachable": true
  },
  "laser_foveal_lesion": {
    "type_hint": "sign",
    "sources": [
      "finding_map"
    ],
    "usage": {
      "req": 1,
      "sup": 0,
      "con": 0,
      "temporal": 0,
      "tests": 0
    },
    "reachable": true
  },
  "lash_debris": {
    "type_hint": "sign",
    "sources": [
      "finding_map"
    ],
    "usage": {
      "req": 0,
      "sup": 0,
      "con": 0,
      "temporal": 0,
      "tests": 1
    },
    "reachable": true
  },
  "lash_direction_exam": {
    "type_hint": "unknown",
    "sources": [],
    "usage": {
      "req": 0,
      "sup": 0,
      "con": 0,
      "temporal": 0,
      "tests": 1
    },
    "reachable": false
  },
  "lash_exam": {
    "type_hint": "unknown",
    "sources": [],
    "usage": {
      "req": 0,
      "sup": 0,
      "con": 0,
      "temporal": 0,
      "tests": 1
    },
    "reachable": false
  },
  "lash_hypertrichosis": {
    "type_hint": "sign",
    "sources": [
      "finding_map"
    ],
    "usage": {
      "req": 0,
      "sup": 1,
      "con": 0,
      "temporal": 0,
      "tests": 0
    },
    "reachable": true
  },
  "lash_lice": {
    "type_hint": "sign",
    "sources": [
      "finding_map"
    ],
    "usage": {
      "req": 1,
      "sup": 0,
      "con": 0,
      "temporal": 0,
      "tests": 1
    },
    "reachable": true
  },
  "lash_loss": {
    "type_hint": "sign",
    "sources": [
      "dictionary",
      "finding_map"
    ],
    "usage": {
      "req": 1,
      "sup": 6,
      "con": 5,
      "temporal": 0,
      "tests": 0
    },
    "reachable": true
  },
  "lash_mite_visualization": {
    "type_hint": "unknown",
    "sources": [],
    "usage": {
      "req": 0,
      "sup": 0,
      "con": 0,
      "temporal": 0,
      "tests": 1
    },
    "reachable": false
  },
  "lash_pulling": {
    "type_hint": "symptom",
    "sources": [
      "symptom_chip"
    ],
    "usage": {
      "req": 0,
      "sup": 1,
      "con": 0,
      "temporal": 0,
      "tests": 0
    },
    "reachable": true
  },
  "latent_hyperopia_cycloplegia": {
    "type_hint": "symptom",
    "sources": [
      "symptom_chip"
    ],
    "usage": {
      "req": 1,
      "sup": 0,
      "con": 0,
      "temporal": 0,
      "tests": 0
    },
    "reachable": true
  },
  "lateral_canthus_inflammation": {
    "type_hint": "sign",
    "sources": [
      "finding_map"
    ],
    "usage": {
      "req": 0,
      "sup": 0,
      "con": 0,
      "temporal": 0,
      "tests": 0
    },
    "reachable": true
  },
  "lateral_canthus_irritation": {
    "type_hint": "sign",
    "sources": [
      "dictionary",
      "finding_map"
    ],
    "usage": {
      "req": 1,
      "sup": 0,
      "con": 0,
      "temporal": 0,
      "tests": 0
    },
    "reachable": true
  },
  "lattice_degeneration": {
    "type_hint": "sign",
    "sources": [
      "exam_text",
      "finding_map"
    ],
    "usage": {
      "req": 0,
      "sup": 1,
      "con": 0,
      "temporal": 0,
      "tests": 1
    },
    "reachable": true
  },
  "lead_of_accommodation": {
    "type_hint": "unknown",
    "sources": [],
    "usage": {
      "req": 0,
      "sup": 0,
      "con": 0,
      "temporal": 0,
      "tests": 1
    },
    "reachable": false
  },
  "lens_coloboma": {
    "type_hint": "sign",
    "sources": [
      "finding_map"
    ],
    "usage": {
      "req": 1,
      "sup": 0,
      "con": 0,
      "temporal": 0,
      "tests": 1
    },
    "reachable": true
  },
  "lens_deposits": {
    "type_hint": "sign",
    "sources": [
      "finding_map"
    ],
    "usage": {
      "req": 1,
      "sup": 0,
      "con": 0,
      "temporal": 0,
      "tests": 0
    },
    "reachable": true
  },
  "lens_displacement": {
    "type_hint": "sign",
    "sources": [
      "finding_map"
    ],
    "usage": {
      "req": 3,
      "sup": 3,
      "con": 0,
      "temporal": 0,
      "tests": 0
    },
    "reachable": true
  },
  "lens_impression_ring": {
    "type_hint": "sign",
    "sources": [
      "finding_map"
    ],
    "usage": {
      "req": 1,
      "sup": 0,
      "con": 0,
      "temporal": 0,
      "tests": 0
    },
    "reachable": true
  },
  "lens_opacity": {
    "type_hint": "unknown",
    "sources": [],
    "usage": {
      "req": 0,
      "sup": 0,
      "con": 0,
      "temporal": 0,
      "tests": 2
    },
    "reachable": false
  },
  "lens_particles_ac": {
    "type_hint": "sign",
    "sources": [
      "finding_map"
    ],
    "usage": {
      "req": 1,
      "sup": 0,
      "con": 0,
      "temporal": 0,
      "tests": 0
    },
    "reachable": true
  },
  "lenticonus": {
    "type_hint": "sign",
    "sources": [
      "finding_map"
    ],
    "usage": {
      "req": 1,
      "sup": 0,
      "con": 0,
      "temporal": 0,
      "tests": 1
    },
    "reachable": true
  },
  "leukocoria": {
    "type_hint": "derived_measurement_or_history",
    "sources": [
      "dictionary",
      "engine_derived",
      "finding_map"
    ],
    "usage": {
      "req": 4,
      "sup": 6,
      "con": 1,
      "temporal": 0,
      "tests": 0
    },
    "reachable": true
  },
  "leukocoria_white_pupillary_reflex": {
    "type_hint": "sign",
    "sources": [
      "finding_map"
    ],
    "usage": {
      "req": 0,
      "sup": 0,
      "con": 0,
      "temporal": 0,
      "tests": 0
    },
    "reachable": true
  },
  "lichenified_lid_skin": {
    "type_hint": "sign",
    "sources": [
      "finding_map"
    ],
    "usage": {
      "req": 1,
      "sup": 0,
      "con": 0,
      "temporal": 0,
      "tests": 0
    },
    "reachable": true
  },
  "lid_coloboma": {
    "type_hint": "sign",
    "sources": [
      "finding_map"
    ],
    "usage": {
      "req": 1,
      "sup": 0,
      "con": 0,
      "temporal": 0,
      "tests": 0
    },
    "reachable": true
  },
  "lid_crusting": {
    "type_hint": "sign",
    "sources": [
      "dictionary",
      "exam_text",
      "finding_map",
      "free_text",
      "symptom_chip"
    ],
    "usage": {
      "req": 1,
      "sup": 2,
      "con": 4,
      "temporal": 0,
      "tests": 0
    },
    "reachable": true
  },
  "lid_cyst": {
    "type_hint": "sign",
    "sources": [
      "finding_map"
    ],
    "usage": {
      "req": 1,
      "sup": 1,
      "con": 0,
      "temporal": 0,
      "tests": 1
    },
    "reachable": true
  },
  "lid_dermatitis": {
    "type_hint": "sign",
    "sources": [
      "finding_map"
    ],
    "usage": {
      "req": 1,
      "sup": 2,
      "con": 0,
      "temporal": 0,
      "tests": 1
    },
    "reachable": true
  },
  "lid_edema_diffuse": {
    "type_hint": "sign",
    "sources": [
      "finding_map"
    ],
    "usage": {
      "req": 0,
      "sup": 3,
      "con": 0,
      "temporal": 0,
      "tests": 0
    },
    "reachable": true
  },
  "lid_edema_localized": {
    "type_hint": "sign",
    "sources": [
      "finding_map"
    ],
    "usage": {
      "req": 0,
      "sup": 1,
      "con": 0,
      "temporal": 0,
      "tests": 0
    },
    "reachable": true
  },
  "lid_entry_wound": {
    "type_hint": "sign",
    "sources": [
      "finding_map"
    ],
    "usage": {
      "req": 1,
      "sup": 0,
      "con": 0,
      "temporal": 0,
      "tests": 0
    },
    "reachable": true
  },
  "lid_eversion": {
    "type_hint": "unknown",
    "sources": [],
    "usage": {
      "req": 0,
      "sup": 0,
      "con": 0,
      "temporal": 0,
      "tests": 1
    },
    "reachable": false
  },
  "lid_fat_prolapse": {
    "type_hint": "sign",
    "sources": [
      "finding_map"
    ],
    "usage": {
      "req": 1,
      "sup": 1,
      "con": 0,
      "temporal": 0,
      "tests": 0
    },
    "reachable": true
  },
  "lid_lifts_on_gaze": {
    "type_hint": "symptom",
    "sources": [
      "symptom_chip"
    ],
    "usage": {
      "req": 1,
      "sup": 0,
      "con": 0,
      "temporal": 0,
      "tests": 0
    },
    "reachable": true
  },
  "lid_margin_irregularity": {
    "type_hint": "sign",
    "sources": [
      "dictionary",
      "finding_map"
    ],
    "usage": {
      "req": 1,
      "sup": 11,
      "con": 1,
      "temporal": 0,
      "tests": 0
    },
    "reachable": true
  },
  "lid_margin_laceration": {
    "type_hint": "sign",
    "sources": [
      "finding_map"
    ],
    "usage": {
      "req": 1,
      "sup": 1,
      "con": 0,
      "temporal": 0,
      "tests": 0
    },
    "reachable": true
  },
  "lid_mass_ptosis": {
    "type_hint": "sign",
    "sources": [
      "finding_map"
    ],
    "usage": {
      "req": 1,
      "sup": 0,
      "con": 0,
      "temporal": 0,
      "tests": 0
    },
    "reachable": true
  },
  "lid_naevus": {
    "type_hint": "sign",
    "sources": [
      "finding_map"
    ],
    "usage": {
      "req": 1,
      "sup": 0,
      "con": 0,
      "temporal": 0,
      "tests": 0
    },
    "reachable": true
  },
  "lid_papilloma": {
    "type_hint": "sign",
    "sources": [
      "finding_map"
    ],
    "usage": {
      "req": 1,
      "sup": 0,
      "con": 0,
      "temporal": 0,
      "tests": 1
    },
    "reachable": true
  },
  "lid_position_exam": {
    "type_hint": "unknown",
    "sources": [],
    "usage": {
      "req": 0,
      "sup": 0,
      "con": 0,
      "temporal": 0,
      "tests": 2
    },
    "reachable": false
  },
  "lid_retraction": {
    "type_hint": "derived_measurement_or_history",
    "sources": [
      "engine_derived",
      "symptom_chip"
    ],
    "usage": {
      "req": 0,
      "sup": 2,
      "con": 1,
      "temporal": 0,
      "tests": 0
    },
    "reachable": true
  },
  "lid_skin_necrosis": {
    "type_hint": "sign",
    "sources": [
      "finding_map"
    ],
    "usage": {
      "req": 1,
      "sup": 0,
      "con": 0,
      "temporal": 0,
      "tests": 0
    },
    "reachable": true
  },
  "lid_sticking_morning": {
    "type_hint": "symptom",
    "sources": [
      "dictionary",
      "symptom_chip"
    ],
    "usage": {
      "req": 0,
      "sup": 1,
      "con": 0,
      "temporal": 0,
      "tests": 0
    },
    "reachable": true
  },
  "lid_swelling_diffuse": {
    "type_hint": "sign",
    "sources": [
      "dictionary",
      "finding_map",
      "symptom_chip"
    ],
    "usage": {
      "req": 3,
      "sup": 2,
      "con": 1,
      "temporal": 0,
      "tests": 0
    },
    "reachable": true
  },
  "lid_twitching": {
    "type_hint": "symptom",
    "sources": [
      "symptom_chip"
    ],
    "usage": {
      "req": 1,
      "sup": 1,
      "con": 0,
      "temporal": 0,
      "tests": 0
    },
    "reachable": true
  },
  "lid_vesicles": {
    "type_hint": "sign",
    "sources": [
      "finding_map"
    ],
    "usage": {
      "req": 1,
      "sup": 1,
      "con": 0,
      "temporal": 0,
      "tests": 0
    },
    "reachable": true
  },
  "lid_wiper_staining": {
    "type_hint": "sign",
    "sources": [
      "finding_map"
    ],
    "usage": {
      "req": 1,
      "sup": 0,
      "con": 0,
      "temporal": 0,
      "tests": 0
    },
    "reachable": true
  },
  "light_arcs_streaks": {
    "type_hint": "symptom",
    "sources": [
      "symptom_chip"
    ],
    "usage": {
      "req": 1,
      "sup": 0,
      "con": 0,
      "temporal": 0,
      "tests": 0
    },
    "reachable": true
  },
  "light_near_dissociation": {
    "type_hint": "sign",
    "sources": [
      "finding_map"
    ],
    "usage": {
      "req": 1,
      "sup": 0,
      "con": 1,
      "temporal": 0,
      "tests": 0
    },
    "reachable": true
  },
  "limb_weakness": {
    "type_hint": "symptom",
    "sources": [
      "symptom_chip"
    ],
    "usage": {
      "req": 1,
      "sup": 0,
      "con": 0,
      "temporal": 0,
      "tests": 0
    },
    "reachable": true
  },
  "limbal_girdle_vogt": {
    "type_hint": "sign",
    "sources": [
      "finding_map"
    ],
    "usage": {
      "req": 1,
      "sup": 0,
      "con": 0,
      "temporal": 0,
      "tests": 0
    },
    "reachable": true
  },
  "limbal_nodule": {
    "type_hint": "sign",
    "sources": [
      "dictionary",
      "finding_map"
    ],
    "usage": {
      "req": 2,
      "sup": 0,
      "con": 0,
      "temporal": 0,
      "tests": 0
    },
    "reachable": true
  },
  "limbal_sparing_injection": {
    "type_hint": "sign",
    "sources": [
      "finding_map"
    ],
    "usage": {
      "req": 1,
      "sup": 0,
      "con": 0,
      "temporal": 0,
      "tests": 0
    },
    "reachable": true
  },
  "limited_abduction": {
    "type_hint": "derived_measurement_or_history",
    "sources": [
      "dictionary",
      "engine_derived",
      "symptom_chip"
    ],
    "usage": {
      "req": 2,
      "sup": 5,
      "con": 4,
      "temporal": 0,
      "tests": 1
    },
    "reachable": true
  },
  "limited_elevation": {
    "type_hint": "symptom",
    "sources": [
      "symptom_chip"
    ],
    "usage": {
      "req": 1,
      "sup": 0,
      "con": 0,
      "temporal": 0,
      "tests": 0
    },
    "reachable": true
  },
  "linear_chorioretinal_streaks": {
    "type_hint": "sign",
    "sources": [
      "finding_map"
    ],
    "usage": {
      "req": 1,
      "sup": 0,
      "con": 0,
      "temporal": 0,
      "tests": 0
    },
    "reachable": true
  },
  "lipaemia_retinalis": {
    "type_hint": "sign",
    "sources": [
      "finding_map"
    ],
    "usage": {
      "req": 1,
      "sup": 0,
      "con": 0,
      "temporal": 0,
      "tests": 0
    },
    "reachable": true
  },
  "lipid_ring": {
    "type_hint": "unknown",
    "sources": [],
    "usage": {
      "req": 0,
      "sup": 0,
      "con": 0,
      "temporal": 0,
      "tests": 1
    },
    "reachable": false
  },
  "lisch_nodules": {
    "type_hint": "sign",
    "sources": [
      "finding_map"
    ],
    "usage": {
      "req": 2,
      "sup": 1,
      "con": 0,
      "temporal": 0,
      "tests": 0
    },
    "reachable": true
  },
  "localized_conjunctival_elevation": {
    "type_hint": "sign",
    "sources": [
      "dictionary",
      "finding_map"
    ],
    "usage": {
      "req": 2,
      "sup": 11,
      "con": 0,
      "temporal": 0,
      "tests": 0
    },
    "reachable": true
  },
  "localized_inflammation": {
    "type_hint": "unknown",
    "sources": [],
    "usage": {
      "req": 0,
      "sup": 0,
      "con": 0,
      "temporal": 0,
      "tests": 1
    },
    "reachable": false
  },
  "localized_lid_swelling": {
    "type_hint": "sign",
    "sources": [
      "dictionary",
      "exam_text",
      "finding_map",
      "symptom_chip"
    ],
    "usage": {
      "req": 4,
      "sup": 6,
      "con": 0,
      "temporal": 0,
      "tests": 0
    },
    "reachable": true
  },
  "localized_pustule": {
    "type_hint": "unknown",
    "sources": [],
    "usage": {
      "req": 0,
      "sup": 0,
      "con": 0,
      "temporal": 0,
      "tests": 1
    },
    "reachable": false
  },
  "localized_swelling": {
    "type_hint": "symptom",
    "sources": [
      "dictionary",
      "symptom_chip"
    ],
    "usage": {
      "req": 0,
      "sup": 7,
      "con": 0,
      "temporal": 0,
      "tests": 0
    },
    "reachable": true
  },
  "losing_place_reading": {
    "type_hint": "symptom",
    "sources": [
      "dictionary",
      "symptom_chip"
    ],
    "usage": {
      "req": 0,
      "sup": 4,
      "con": 0,
      "temporal": 0,
      "tests": 0
    },
    "reachable": true
  },
  "lost_contact_lens": {
    "type_hint": "symptom",
    "sources": [
      "symptom_chip"
    ],
    "usage": {
      "req": 1,
      "sup": 0,
      "con": 0,
      "temporal": 0,
      "tests": 0
    },
    "reachable": true
  },
  "low_amplitude": {
    "type_hint": "derived_measurement_or_history",
    "sources": [
      "engine_derived"
    ],
    "usage": {
      "req": 0,
      "sup": 0,
      "con": 0,
      "temporal": 0,
      "tests": 1
    },
    "reachable": true
  },
  "lymphangiectasia": {
    "type_hint": "sign",
    "sources": [
      "finding_map"
    ],
    "usage": {
      "req": 1,
      "sup": 0,
      "con": 0,
      "temporal": 0,
      "tests": 0
    },
    "reachable": true
  },
  "macular_coloboma_lesion": {
    "type_hint": "sign",
    "sources": [
      "finding_map"
    ],
    "usage": {
      "req": 1,
      "sup": 0,
      "con": 0,
      "temporal": 0,
      "tests": 0
    },
    "reachable": true
  },
  "macular_edema_clinical": {
    "type_hint": "sign",
    "sources": [
      "exam_text",
      "finding_map"
    ],
    "usage": {
      "req": 0,
      "sup": 1,
      "con": 0,
      "temporal": 0,
      "tests": 0
    },
    "reachable": true
  },
  "macular_hole": {
    "type_hint": "sign",
    "sources": [
      "exam_text",
      "finding_map"
    ],
    "usage": {
      "req": 0,
      "sup": 1,
      "con": 2,
      "temporal": 0,
      "tests": 1
    },
    "reachable": true
  },
  "macular_pseudohole": {
    "type_hint": "sign",
    "sources": [
      "finding_map"
    ],
    "usage": {
      "req": 1,
      "sup": 0,
      "con": 0,
      "temporal": 0,
      "tests": 0
    },
    "reachable": true
  },
  "macular_screening_needed": {
    "type_hint": "risk_factor",
    "sources": [
      "medication"
    ],
    "usage": {
      "req": 0,
      "sup": 0,
      "con": 0,
      "temporal": 0,
      "tests": 14
    },
    "reachable": true
  },
  "macular_star": {
    "type_hint": "sign",
    "sources": [
      "exam_text",
      "finding_map"
    ],
    "usage": {
      "req": 0,
      "sup": 2,
      "con": 0,
      "temporal": 0,
      "tests": 1
    },
    "reachable": true
  },
  "madarosis": {
    "type_hint": "symptom",
    "sources": [
      "symptom_chip"
    ],
    "usage": {
      "req": 0,
      "sup": 3,
      "con": 0,
      "temporal": 0,
      "tests": 0
    },
    "reachable": true
  },
  "madarosis_lash_loss": {
    "type_hint": "sign",
    "sources": [
      "finding_map"
    ],
    "usage": {
      "req": 0,
      "sup": 0,
      "con": 0,
      "temporal": 0,
      "tests": 0
    },
    "reachable": true
  },
  "malar_festoons": {
    "type_hint": "sign",
    "sources": [
      "finding_map"
    ],
    "usage": {
      "req": 1,
      "sup": 0,
      "con": 0,
      "temporal": 0,
      "tests": 0
    },
    "reachable": true
  },
  "malarial_retinal_whitening": {
    "type_hint": "sign",
    "sources": [
      "finding_map"
    ],
    "usage": {
      "req": 1,
      "sup": 0,
      "con": 0,
      "temporal": 0,
      "tests": 0
    },
    "reachable": true
  },
  "malignancy_history": {
    "type_hint": "symptom",
    "sources": [
      "symptom_chip"
    ],
    "usage": {
      "req": 0,
      "sup": 16,
      "con": 0,
      "temporal": 0,
      "tests": 0
    },
    "reachable": true
  },
  "manifest_squint": {
    "type_hint": "derived_measurement_or_history",
    "sources": [
      "engine_derived",
      "symptom_chip"
    ],
    "usage": {
      "req": 2,
      "sup": 19,
      "con": 5,
      "temporal": 0,
      "tests": 0
    },
    "reachable": true
  },
  "mass_above_medial_tendon": {
    "type_hint": "sign",
    "sources": [
      "finding_map"
    ],
    "usage": {
      "req": 1,
      "sup": 0,
      "con": 0,
      "temporal": 0,
      "tests": 0
    },
    "reachable": true
  },
  "medial_canthus_swelling": {
    "type_hint": "sign",
    "sources": [
      "dictionary",
      "finding_map",
      "symptom_chip"
    ],
    "usage": {
      "req": 3,
      "sup": 5,
      "con": 1,
      "temporal": 0,
      "tests": 0
    },
    "reachable": true
  },
  "megalopapilla": {
    "type_hint": "sign",
    "sources": [
      "finding_map"
    ],
    "usage": {
      "req": 1,
      "sup": 0,
      "con": 0,
      "temporal": 0,
      "tests": 0
    },
    "reachable": true
  },
  "meibomian_dysfunction": {
    "type_hint": "sign",
    "sources": [
      "dictionary",
      "exam_text",
      "finding_map"
    ],
    "usage": {
      "req": 1,
      "sup": 1,
      "con": 0,
      "temporal": 0,
      "tests": 0
    },
    "reachable": true
  },
  "meibomian_gland_dropout": {
    "type_hint": "sign",
    "sources": [
      "finding_map"
    ],
    "usage": {
      "req": 0,
      "sup": 0,
      "con": 0,
      "temporal": 0,
      "tests": 1
    },
    "reachable": true
  },
  "meibomian_gland_plugging": {
    "type_hint": "sign",
    "sources": [
      "finding_map"
    ],
    "usage": {
      "req": 0,
      "sup": 0,
      "con": 0,
      "temporal": 0,
      "tests": 1
    },
    "reachable": true
  },
  "meibum_quality_poor": {
    "type_hint": "unknown",
    "sources": [],
    "usage": {
      "req": 0,
      "sup": 0,
      "con": 0,
      "temporal": 0,
      "tests": 1
    },
    "reachable": false
  },
  "meibum_quality_poor_granular": {
    "type_hint": "sign",
    "sources": [
      "finding_map"
    ],
    "usage": {
      "req": 0,
      "sup": 0,
      "con": 0,
      "temporal": 0,
      "tests": 0
    },
    "reachable": true
  },
  "meibum_quality_poor_thick_paste": {
    "type_hint": "sign",
    "sources": [
      "finding_map"
    ],
    "usage": {
      "req": 0,
      "sup": 0,
      "con": 0,
      "temporal": 0,
      "tests": 1
    },
    "reachable": true
  },
  "meridional_fold": {
    "type_hint": "sign",
    "sources": [
      "finding_map"
    ],
    "usage": {
      "req": 1,
      "sup": 0,
      "con": 0,
      "temporal": 0,
      "tests": 0
    },
    "reachable": true
  },
  "methanol_exposure": {
    "type_hint": "symptom",
    "sources": [
      "symptom_chip"
    ],
    "usage": {
      "req": 1,
      "sup": 0,
      "con": 0,
      "temporal": 0,
      "tests": 0
    },
    "reachable": true
  },
  "microaneurysms": {
    "type_hint": "sign",
    "sources": [
      "exam_text",
      "finding_map"
    ],
    "usage": {
      "req": 1,
      "sup": 1,
      "con": 2,
      "temporal": 0,
      "tests": 1
    },
    "reachable": true
  },
  "micropsia": {
    "type_hint": "symptom",
    "sources": [
      "dictionary",
      "symptom_chip"
    ],
    "usage": {
      "req": 0,
      "sup": 13,
      "con": 0,
      "temporal": 0,
      "tests": 0
    },
    "reachable": true
  },
  "midperipheral_choroidal_atrophy": {
    "type_hint": "sign",
    "sources": [
      "finding_map"
    ],
    "usage": {
      "req": 1,
      "sup": 0,
      "con": 0,
      "temporal": 0,
      "tests": 0
    },
    "reachable": true
  },
  "migraine_history": {
    "type_hint": "derived_measurement_or_history",
    "sources": [
      "engine_derived"
    ],
    "usage": {
      "req": 0,
      "sup": 6,
      "con": 0,
      "temporal": 0,
      "tests": 0
    },
    "reachable": true
  },
  "milia_white_cysts": {
    "type_hint": "sign",
    "sources": [
      "finding_map"
    ],
    "usage": {
      "req": 1,
      "sup": 0,
      "con": 0,
      "temporal": 0,
      "tests": 0
    },
    "reachable": true
  },
  "minus_acceptance": {
    "type_hint": "unknown",
    "sources": [],
    "usage": {
      "req": 0,
      "sup": 0,
      "con": 0,
      "temporal": 0,
      "tests": 1
    },
    "reachable": false
  },
  "misdirected_lashes": {
    "type_hint": "sign",
    "sources": [
      "dictionary",
      "finding_map"
    ],
    "usage": {
      "req": 1,
      "sup": 4,
      "con": 0,
      "temporal": 0,
      "tests": 0
    },
    "reachable": true
  },
  "monovision_intolerance": {
    "type_hint": "symptom",
    "sources": [
      "symptom_chip"
    ],
    "usage": {
      "req": 1,
      "sup": 0,
      "con": 0,
      "temporal": 0,
      "tests": 0
    },
    "reachable": true
  },
  "morgagnian_cataract": {
    "type_hint": "sign",
    "sources": [
      "finding_map"
    ],
    "usage": {
      "req": 1,
      "sup": 0,
      "con": 0,
      "temporal": 0,
      "tests": 2
    },
    "reachable": true
  },
  "morning_blur": {
    "type_hint": "sign",
    "sources": [
      "dictionary",
      "finding_map",
      "free_text",
      "symptom_chip"
    ],
    "usage": {
      "req": 1,
      "sup": 4,
      "con": 0,
      "temporal": 0,
      "tests": 0
    },
    "reachable": true
  },
  "morning_glory_disc": {
    "type_hint": "sign",
    "sources": [
      "finding_map"
    ],
    "usage": {
      "req": 1,
      "sup": 0,
      "con": 0,
      "temporal": 0,
      "tests": 0
    },
    "reachable": true
  },
  "morning_stickiness": {
    "type_hint": "symptom",
    "sources": [
      "dictionary",
      "symptom_chip"
    ],
    "usage": {
      "req": 1,
      "sup": 6,
      "con": 0,
      "temporal": 0,
      "tests": 0
    },
    "reachable": true
  },
  "ms_history": {
    "type_hint": "derived_measurement_or_history",
    "sources": [
      "engine_derived"
    ],
    "usage": {
      "req": 0,
      "sup": 6,
      "con": 0,
      "temporal": 0,
      "tests": 0
    },
    "reachable": true
  },
  "mucus_fishing": {
    "type_hint": "symptom",
    "sources": [
      "symptom_chip"
    ],
    "usage": {
      "req": 1,
      "sup": 0,
      "con": 0,
      "temporal": 0,
      "tests": 0
    },
    "reachable": true
  },
  "multifocal_serous_detachments": {
    "type_hint": "sign",
    "sources": [
      "finding_map"
    ],
    "usage": {
      "req": 1,
      "sup": 0,
      "con": 0,
      "temporal": 0,
      "tests": 0
    },
    "reachable": true
  },
  "multilayer_retinal_hemorrhages": {
    "type_hint": "sign",
    "sources": [
      "finding_map"
    ],
    "usage": {
      "req": 1,
      "sup": 0,
      "con": 0,
      "temporal": 0,
      "tests": 0
    },
    "reachable": true
  },
  "multiple_lid_papules": {
    "type_hint": "sign",
    "sources": [
      "finding_map"
    ],
    "usage": {
      "req": 1,
      "sup": 0,
      "con": 0,
      "temporal": 0,
      "tests": 0
    },
    "reachable": true
  },
  "multiple_placoid_lesions": {
    "type_hint": "sign",
    "sources": [
      "finding_map"
    ],
    "usage": {
      "req": 1,
      "sup": 0,
      "con": 0,
      "temporal": 0,
      "tests": 0
    },
    "reachable": true
  },
  "multiple_small_infiltrates": {
    "type_hint": "sign",
    "sources": [
      "finding_map"
    ],
    "usage": {
      "req": 1,
      "sup": 0,
      "con": 0,
      "temporal": 0,
      "tests": 0
    },
    "reachable": true
  },
  "myelinated_nerve_fibres": {
    "type_hint": "sign",
    "sources": [
      "finding_map"
    ],
    "usage": {
      "req": 1,
      "sup": 0,
      "con": 0,
      "temporal": 0,
      "tests": 1
    },
    "reachable": true
  },
  "myelitis_symptoms": {
    "type_hint": "symptom",
    "sources": [
      "symptom_chip"
    ],
    "usage": {
      "req": 0,
      "sup": 1,
      "con": 0,
      "temporal": 0,
      "tests": 0
    },
    "reachable": true
  },
  "myopia": {
    "type_hint": "derived_measurement_or_history",
    "sources": [
      "engine_derived"
    ],
    "usage": {
      "req": 5,
      "sup": 24,
      "con": 4,
      "temporal": 0,
      "tests": 0
    },
    "reachable": true
  },
  "myopic_cnv": {
    "type_hint": "sign",
    "sources": [
      "finding_map"
    ],
    "usage": {
      "req": 1,
      "sup": 0,
      "con": 0,
      "temporal": 0,
      "tests": 0
    },
    "reachable": true
  },
  "myopic_foveoschisis": {
    "type_hint": "sign",
    "sources": [
      "finding_map"
    ],
    "usage": {
      "req": 1,
      "sup": 0,
      "con": 0,
      "temporal": 0,
      "tests": 0
    },
    "reachable": true
  },
  "myopic_shift": {
    "type_hint": "symptom",
    "sources": [
      "symptom_chip"
    ],
    "usage": {
      "req": 1,
      "sup": 0,
      "con": 0,
      "temporal": 0,
      "tests": 0
    },
    "reachable": true
  },
  "narrow_angle": {
    "type_hint": "derived_measurement_or_history",
    "sources": [
      "engine_derived"
    ],
    "usage": {
      "req": 3,
      "sup": 2,
      "con": 2,
      "temporal": 0,
      "tests": 3
    },
    "reachable": true
  },
  "nasal_crusting_epistaxis": {
    "type_hint": "symptom",
    "sources": [
      "symptom_chip"
    ],
    "usage": {
      "req": 1,
      "sup": 0,
      "con": 0,
      "temporal": 0,
      "tests": 0
    },
    "reachable": true
  },
  "nasal_symptoms": {
    "type_hint": "symptom",
    "sources": [
      "symptom_chip"
    ],
    "usage": {
      "req": 1,
      "sup": 3,
      "con": 0,
      "temporal": 0,
      "tests": 0
    },
    "reachable": true
  },
  "near_blur": {
    "type_hint": "derived_measurement_or_history",
    "sources": [
      "dictionary",
      "engine_derived",
      "finding_map",
      "free_text",
      "symptom_chip"
    ],
    "usage": {
      "req": 6,
      "sup": 10,
      "con": 4,
      "temporal": 0,
      "tests": 1
    },
    "reachable": true
  },
  "near_strain": {
    "type_hint": "symptom",
    "sources": [
      "dictionary",
      "symptom_chip"
    ],
    "usage": {
      "req": 1,
      "sup": 9,
      "con": 3,
      "temporal": 0,
      "tests": 0
    },
    "reachable": true
  },
  "neck_pain": {
    "type_hint": "symptom",
    "sources": [
      "symptom_chip"
    ],
    "usage": {
      "req": 1,
      "sup": 0,
      "con": 0,
      "temporal": 0,
      "tests": 0
    },
    "reachable": true
  },
  "neuro_imaging": {
    "type_hint": "unknown",
    "sources": [],
    "usage": {
      "req": 0,
      "sup": 0,
      "con": 0,
      "temporal": 0,
      "tests": 1
    },
    "reachable": false
  },
  "neurological_disease_history": {
    "type_hint": "symptom",
    "sources": [
      "symptom_chip"
    ],
    "usage": {
      "req": 0,
      "sup": 9,
      "con": 1,
      "temporal": 0,
      "tests": 0
    },
    "reachable": true
  },
  "new_glasses_intolerance": {
    "type_hint": "symptom",
    "sources": [
      "symptom_chip"
    ],
    "usage": {
      "req": 1,
      "sup": 0,
      "con": 0,
      "temporal": 0,
      "tests": 0
    },
    "reachable": true
  },
  "new_vessels_cornea": {
    "type_hint": "sign",
    "sources": [
      "dictionary",
      "finding_map"
    ],
    "usage": {
      "req": 2,
      "sup": 2,
      "con": 1,
      "temporal": 0,
      "tests": 0
    },
    "reachable": true
  },
  "night_blindness": {
    "type_hint": "symptom",
    "sources": [
      "dictionary",
      "free_text",
      "symptom_chip"
    ],
    "usage": {
      "req": 11,
      "sup": 16,
      "con": 29,
      "temporal": 0,
      "tests": 0
    },
    "reachable": true
  },
  "night_distance_blur": {
    "type_hint": "symptom",
    "sources": [
      "symptom_chip"
    ],
    "usage": {
      "req": 1,
      "sup": 0,
      "con": 0,
      "temporal": 0,
      "tests": 0
    },
    "reachable": true
  },
  "nodular_elevation": {
    "type_hint": "unknown",
    "sources": [],
    "usage": {
      "req": 0,
      "sup": 0,
      "con": 0,
      "temporal": 0,
      "tests": 1
    },
    "reachable": false
  },
  "nodular_lesion": {
    "type_hint": "unknown",
    "sources": [],
    "usage": {
      "req": 0,
      "sup": 0,
      "con": 0,
      "temporal": 0,
      "tests": 1
    },
    "reachable": false
  },
  "nonorganic_signs": {
    "type_hint": "symptom",
    "sources": [
      "symptom_chip"
    ],
    "usage": {
      "req": 1,
      "sup": 0,
      "con": 1,
      "temporal": 0,
      "tests": 0
    },
    "reachable": true
  },
  "normal_fundus": {
    "type_hint": "unknown",
    "sources": [],
    "usage": {
      "req": 0,
      "sup": 0,
      "con": 0,
      "temporal": 0,
      "tests": 1
    },
    "reachable": false
  },
  "normal_iop": {
    "type_hint": "derived_measurement_or_history",
    "sources": [
      "engine_derived"
    ],
    "usage": {
      "req": 3,
      "sup": 4,
      "con": 22,
      "temporal": 0,
      "tests": 1
    },
    "reachable": true
  },
  "normal_or_swollen_disc": {
    "type_hint": "unknown",
    "sources": [],
    "usage": {
      "req": 0,
      "sup": 0,
      "con": 0,
      "temporal": 0,
      "tests": 1
    },
    "reachable": false
  },
  "nrr_notching": {
    "type_hint": "sign",
    "sources": [
      "finding_map"
    ],
    "usage": {
      "req": 0,
      "sup": 0,
      "con": 1,
      "temporal": 0,
      "tests": 0
    },
    "reachable": true
  },
  "nrr_thinning": {
    "type_hint": "sign",
    "sources": [
      "exam_text",
      "finding_map"
    ],
    "usage": {
      "req": 0,
      "sup": 4,
      "con": 2,
      "temporal": 0,
      "tests": 1
    },
    "reachable": true
  },
  "nuclear_sclerosis_grade_1": {
    "type_hint": "sign",
    "sources": [
      "finding_map"
    ],
    "usage": {
      "req": 0,
      "sup": 0,
      "con": 0,
      "temporal": 0,
      "tests": 0
    },
    "reachable": true
  },
  "nuclear_sclerosis_grade_2": {
    "type_hint": "sign",
    "sources": [
      "finding_map"
    ],
    "usage": {
      "req": 0,
      "sup": 2,
      "con": 0,
      "temporal": 0,
      "tests": 0
    },
    "reachable": true
  },
  "nuclear_sclerosis_grade_3": {
    "type_hint": "sign",
    "sources": [
      "finding_map"
    ],
    "usage": {
      "req": 0,
      "sup": 1,
      "con": 0,
      "temporal": 0,
      "tests": 1
    },
    "reachable": true
  },
  "nuclear_sclerosis_grade_4": {
    "type_hint": "sign",
    "sources": [
      "finding_map"
    ],
    "usage": {
      "req": 0,
      "sup": 1,
      "con": 0,
      "temporal": 0,
      "tests": 0
    },
    "reachable": true
  },
  "nummular_arcade_pigment": {
    "type_hint": "sign",
    "sources": [
      "finding_map"
    ],
    "usage": {
      "req": 1,
      "sup": 0,
      "con": 0,
      "temporal": 0,
      "tests": 0
    },
    "reachable": true
  },
  "nummular_chorioretinal_atrophy": {
    "type_hint": "sign",
    "sources": [
      "finding_map"
    ],
    "usage": {
      "req": 1,
      "sup": 0,
      "con": 0,
      "temporal": 0,
      "tests": 0
    },
    "reachable": true
  },
  "nutritional_deficiency_history": {
    "type_hint": "symptom",
    "sources": [
      "symptom_chip"
    ],
    "usage": {
      "req": 0,
      "sup": 3,
      "con": 0,
      "temporal": 0,
      "tests": 0
    },
    "reachable": true
  },
  "nvd_neovascularization_disc": {
    "type_hint": "sign",
    "sources": [
      "finding_map"
    ],
    "usage": {
      "req": 0,
      "sup": 0,
      "con": 0,
      "temporal": 0,
      "tests": 0
    },
    "reachable": true
  },
  "nve_neovascularization_elsewhere": {
    "type_hint": "sign",
    "sources": [
      "exam_text",
      "finding_map"
    ],
    "usage": {
      "req": 1,
      "sup": 8,
      "con": 0,
      "temporal": 0,
      "tests": 0
    },
    "reachable": true
  },
  "nystagmus_dampens_convergence": {
    "type_hint": "symptom",
    "sources": [
      "symptom_chip"
    ],
    "usage": {
      "req": 1,
      "sup": 0,
      "con": 0,
      "temporal": 0,
      "tests": 0
    },
    "reachable": true
  },
  "nystagmus_other_eye": {
    "type_hint": "derived_measurement_or_history",
    "sources": [
      "dictionary",
      "engine_derived",
      "symptom_chip"
    ],
    "usage": {
      "req": 7,
      "sup": 20,
      "con": 3,
      "temporal": 0,
      "tests": 0
    },
    "reachable": true
  },
  "oil_droplet_cataract": {
    "type_hint": "sign",
    "sources": [
      "finding_map"
    ],
    "usage": {
      "req": 1,
      "sup": 0,
      "con": 0,
      "temporal": 0,
      "tests": 1
    },
    "reachable": true
  },
  "older_age": {
    "type_hint": "derived_measurement_or_history",
    "sources": [
      "dictionary",
      "engine_derived"
    ],
    "usage": {
      "req": 7,
      "sup": 136,
      "con": 54,
      "temporal": 0,
      "tests": 0
    },
    "reachable": true
  },
  "opacity_localized": {
    "type_hint": "unknown",
    "sources": [],
    "usage": {
      "req": 0,
      "sup": 0,
      "con": 0,
      "temporal": 0,
      "tests": 1
    },
    "reachable": false
  },
  "optic_disc_change": {
    "type_hint": "unknown",
    "sources": [],
    "usage": {
      "req": 0,
      "sup": 0,
      "con": 0,
      "temporal": 0,
      "tests": 1
    },
    "reachable": false
  },
  "optic_pit": {
    "type_hint": "sign",
    "sources": [
      "finding_map"
    ],
    "usage": {
      "req": 1,
      "sup": 0,
      "con": 0,
      "temporal": 0,
      "tests": 0
    },
    "reachable": true
  },
  "optociliary_shunt": {
    "type_hint": "sign",
    "sources": [
      "finding_map"
    ],
    "usage": {
      "req": 1,
      "sup": 0,
      "con": 0,
      "temporal": 0,
      "tests": 0
    },
    "reachable": true
  },
  "orbital_crepitus": {
    "type_hint": "sign",
    "sources": [
      "finding_map"
    ],
    "usage": {
      "req": 1,
      "sup": 0,
      "con": 0,
      "temporal": 0,
      "tests": 0
    },
    "reachable": true
  },
  "orbital_fat_prolapse": {
    "type_hint": "sign",
    "sources": [
      "finding_map"
    ],
    "usage": {
      "req": 1,
      "sup": 0,
      "con": 0,
      "temporal": 0,
      "tests": 0
    },
    "reachable": true
  },
  "oscillopsia": {
    "type_hint": "symptom",
    "sources": [
      "symptom_chip"
    ],
    "usage": {
      "req": 3,
      "sup": 12,
      "con": 2,
      "temporal": 0,
      "tests": 0
    },
    "reachable": true
  },
  "oscillopsia_head_movement": {
    "type_hint": "symptom",
    "sources": [
      "symptom_chip"
    ],
    "usage": {
      "req": 1,
      "sup": 0,
      "con": 0,
      "temporal": 0,
      "tests": 0
    },
    "reachable": true
  },
  "outer_retinal_necrosis": {
    "type_hint": "sign",
    "sources": [
      "finding_map"
    ],
    "usage": {
      "req": 1,
      "sup": 0,
      "con": 0,
      "temporal": 0,
      "tests": 0
    },
    "reachable": true
  },
  "outward_lid_turning": {
    "type_hint": "sign",
    "sources": [
      "dictionary",
      "finding_map"
    ],
    "usage": {
      "req": 1,
      "sup": 1,
      "con": 0,
      "temporal": 0,
      "tests": 0
    },
    "reachable": true
  },
  "overhanging_bleb": {
    "type_hint": "sign",
    "sources": [
      "finding_map"
    ],
    "usage": {
      "req": 1,
      "sup": 0,
      "con": 0,
      "temporal": 0,
      "tests": 0
    },
    "reachable": true
  },
  "pachychoroid_rpe_changes": {
    "type_hint": "sign",
    "sources": [
      "finding_map"
    ],
    "usage": {
      "req": 1,
      "sup": 0,
      "con": 0,
      "temporal": 0,
      "tests": 0
    },
    "reachable": true
  },
  "paediatric_age": {
    "type_hint": "derived_measurement_or_history",
    "sources": [
      "engine_derived"
    ],
    "usage": {
      "req": 17,
      "sup": 96,
      "con": 57,
      "temporal": 0,
      "tests": 0
    },
    "reachable": true
  },
  "pain": {
    "type_hint": "sign",
    "sources": [
      "dictionary",
      "finding_map",
      "free_text",
      "symptom_chip"
    ],
    "usage": {
      "req": 12,
      "sup": 81,
      "con": 248,
      "temporal": 0,
      "tests": 0
    },
    "reachable": true
  },
  "pain_acute": {
    "type_hint": "sign",
    "sources": [
      "dictionary",
      "finding_map",
      "symptom_chip"
    ],
    "usage": {
      "req": 1,
      "sup": 3,
      "con": 3,
      "temporal": 0,
      "tests": 0
    },
    "reachable": true
  },
  "pain_eye_movement": {
    "type_hint": "symptom",
    "sources": [
      "dictionary",
      "free_text",
      "symptom_chip"
    ],
    "usage": {
      "req": 8,
      "sup": 4,
      "con": 29,
      "temporal": 0,
      "tests": 0
    },
    "reachable": true
  },
  "pain_moderate": {
    "type_hint": "sign",
    "sources": [
      "dictionary",
      "finding_map",
      "symptom_chip"
    ],
    "usage": {
      "req": 1,
      "sup": 0,
      "con": 0,
      "temporal": 0,
      "tests": 0
    },
    "reachable": true
  },
  "pain_morning": {
    "type_hint": "symptom",
    "sources": [
      "dictionary",
      "symptom_chip"
    ],
    "usage": {
      "req": 2,
      "sup": 1,
      "con": 0,
      "temporal": 0,
      "tests": 0
    },
    "reachable": true
  },
  "pain_severe": {
    "type_hint": "sign",
    "sources": [
      "dictionary",
      "finding_map",
      "free_text",
      "symptom_chip"
    ],
    "usage": {
      "req": 10,
      "sup": 15,
      "con": 217,
      "temporal": 0,
      "tests": 0
    },
    "reachable": true
  },
  "pain_with_normal_looking_eye": {
    "type_hint": "symptom",
    "sources": [
      "symptom_chip"
    ],
    "usage": {
      "req": 1,
      "sup": 0,
      "con": 0,
      "temporal": 0,
      "tests": 0
    },
    "reachable": true
  },
  "pain_worse_night": {
    "type_hint": "symptom",
    "sources": [
      "symptom_chip"
    ],
    "usage": {
      "req": 0,
      "sup": 4,
      "con": 0,
      "temporal": 0,
      "tests": 0
    },
    "reachable": true
  },
  "painless_lid_nodule": {
    "type_hint": "sign",
    "sources": [
      "dictionary",
      "exam_text",
      "finding_map",
      "symptom_chip"
    ],
    "usage": {
      "req": 4,
      "sup": 1,
      "con": 2,
      "temporal": 0,
      "tests": 0
    },
    "reachable": true
  },
  "pale_disc": {
    "type_hint": "sign",
    "sources": [
      "dictionary",
      "exam_text",
      "finding_map"
    ],
    "usage": {
      "req": 2,
      "sup": 9,
      "con": 5,
      "temporal": 0,
      "tests": 4
    },
    "reachable": true
  },
  "pale_fundus": {
    "type_hint": "sign",
    "sources": [
      "finding_map"
    ],
    "usage": {
      "req": 1,
      "sup": 0,
      "con": 0,
      "temporal": 0,
      "tests": 0
    },
    "reachable": true
  },
  "palinopsia_afterimages": {
    "type_hint": "symptom",
    "sources": [
      "symptom_chip"
    ],
    "usage": {
      "req": 1,
      "sup": 1,
      "con": 0,
      "temporal": 0,
      "tests": 0
    },
    "reachable": true
  },
  "pamm_band": {
    "type_hint": "sign",
    "sources": [
      "finding_map"
    ],
    "usage": {
      "req": 1,
      "sup": 0,
      "con": 0,
      "temporal": 0,
      "tests": 0
    },
    "reachable": true
  },
  "pannus": {
    "type_hint": "sign",
    "sources": [
      "exam_text",
      "finding_map"
    ],
    "usage": {
      "req": 0,
      "sup": 0,
      "con": 0,
      "temporal": 0,
      "tests": 0
    },
    "reachable": true
  },
  "papillae": {
    "type_hint": "sign",
    "sources": [
      "exam_text",
      "finding_map"
    ],
    "usage": {
      "req": 0,
      "sup": 1,
      "con": 0,
      "temporal": 0,
      "tests": 1
    },
    "reachable": true
  },
  "pattern_glare": {
    "type_hint": "symptom",
    "sources": [
      "symptom_chip"
    ],
    "usage": {
      "req": 1,
      "sup": 0,
      "con": 0,
      "temporal": 0,
      "tests": 0
    },
    "reachable": true
  },
  "pavingstone_degeneration": {
    "type_hint": "sign",
    "sources": [
      "finding_map"
    ],
    "usage": {
      "req": 1,
      "sup": 0,
      "con": 0,
      "temporal": 0,
      "tests": 0
    },
    "reachable": true
  },
  "pco": {
    "type_hint": "sign",
    "sources": [
      "finding_map"
    ],
    "usage": {
      "req": 0,
      "sup": 0,
      "con": 0,
      "temporal": 0,
      "tests": 1
    },
    "reachable": true
  },
  "pcv_polyps": {
    "type_hint": "sign",
    "sources": [
      "finding_map"
    ],
    "usage": {
      "req": 1,
      "sup": 0,
      "con": 0,
      "temporal": 0,
      "tests": 0
    },
    "reachable": true
  },
  "peaked_pupil": {
    "type_hint": "sign",
    "sources": [
      "finding_map"
    ],
    "usage": {
      "req": 0,
      "sup": 2,
      "con": 0,
      "temporal": 0,
      "tests": 0
    },
    "reachable": true
  },
  "pentosan_pigment_spots": {
    "type_hint": "sign",
    "sources": [
      "finding_map"
    ],
    "usage": {
      "req": 1,
      "sup": 0,
      "con": 0,
      "temporal": 0,
      "tests": 0
    },
    "reachable": true
  },
  "pentosan_use": {
    "type_hint": "symptom",
    "sources": [
      "symptom_chip"
    ],
    "usage": {
      "req": 0,
      "sup": 1,
      "con": 0,
      "temporal": 0,
      "tests": 0
    },
    "reachable": true
  },
  "perifoveal_crystals": {
    "type_hint": "sign",
    "sources": [
      "finding_map"
    ],
    "usage": {
      "req": 1,
      "sup": 0,
      "con": 0,
      "temporal": 0,
      "tests": 0
    },
    "reachable": true
  },
  "perilimbal_pigmentation_bilateral": {
    "type_hint": "sign",
    "sources": [
      "finding_map"
    ],
    "usage": {
      "req": 1,
      "sup": 0,
      "con": 0,
      "temporal": 0,
      "tests": 0
    },
    "reachable": true
  },
  "periocular_numbness": {
    "type_hint": "symptom",
    "sources": [
      "symptom_chip"
    ],
    "usage": {
      "req": 2,
      "sup": 2,
      "con": 1,
      "temporal": 0,
      "tests": 0
    },
    "reachable": true
  },
  "periorbital_ecchymosis": {
    "type_hint": "sign",
    "sources": [
      "finding_map"
    ],
    "usage": {
      "req": 1,
      "sup": 3,
      "con": 0,
      "temporal": 0,
      "tests": 0
    },
    "reachable": true
  },
  "peripapillary_atrophy_alpha_zone": {
    "type_hint": "sign",
    "sources": [
      "finding_map"
    ],
    "usage": {
      "req": 0,
      "sup": 1,
      "con": 0,
      "temporal": 0,
      "tests": 0
    },
    "reachable": true
  },
  "peripapillary_atrophy_beta_zone": {
    "type_hint": "sign",
    "sources": [
      "finding_map"
    ],
    "usage": {
      "req": 2,
      "sup": 1,
      "con": 1,
      "temporal": 0,
      "tests": 0
    },
    "reachable": true
  },
  "peripapillary_staphyloma": {
    "type_hint": "sign",
    "sources": [
      "finding_map"
    ],
    "usage": {
      "req": 1,
      "sup": 0,
      "con": 0,
      "temporal": 0,
      "tests": 0
    },
    "reachable": true
  },
  "peripheral_avascular_retina": {
    "type_hint": "sign",
    "sources": [
      "finding_map"
    ],
    "usage": {
      "req": 2,
      "sup": 1,
      "con": 0,
      "temporal": 0,
      "tests": 0
    },
    "reachable": true
  },
  "peripheral_corneal_edema": {
    "type_hint": "sign",
    "sources": [
      "finding_map"
    ],
    "usage": {
      "req": 1,
      "sup": 0,
      "con": 0,
      "temporal": 0,
      "tests": 0
    },
    "reachable": true
  },
  "peripheral_corneal_ring": {
    "type_hint": "sign",
    "sources": [
      "dictionary",
      "finding_map"
    ],
    "usage": {
      "req": 1,
      "sup": 0,
      "con": 0,
      "temporal": 0,
      "tests": 0
    },
    "reachable": true
  },
  "peripheral_corneal_ring_arcus": {
    "type_hint": "sign",
    "sources": [
      "finding_map"
    ],
    "usage": {
      "req": 1,
      "sup": 1,
      "con": 0,
      "temporal": 0,
      "tests": 0
    },
    "reachable": true
  },
  "peripheral_cystoid": {
    "type_hint": "sign",
    "sources": [
      "finding_map"
    ],
    "usage": {
      "req": 1,
      "sup": 0,
      "con": 0,
      "temporal": 0,
      "tests": 1
    },
    "reachable": true
  },
  "peripheral_degeneration": {
    "type_hint": "sign",
    "sources": [
      "dictionary",
      "finding_map"
    ],
    "usage": {
      "req": 2,
      "sup": 9,
      "con": 0,
      "temporal": 0,
      "tests": 0
    },
    "reachable": true
  },
  "peripheral_field_loss": {
    "type_hint": "symptom",
    "sources": [
      "dictionary",
      "free_text",
      "symptom_chip"
    ],
    "usage": {
      "req": 3,
      "sup": 16,
      "con": 4,
      "temporal": 0,
      "tests": 0
    },
    "reachable": true
  },
  "peripheral_infiltrate": {
    "type_hint": "symptom",
    "sources": [
      "dictionary",
      "symptom_chip"
    ],
    "usage": {
      "req": 4,
      "sup": 1,
      "con": 0,
      "temporal": 0,
      "tests": 0
    },
    "reachable": true
  },
  "peripheral_subretinal_hemorrhage": {
    "type_hint": "sign",
    "sources": [
      "finding_map"
    ],
    "usage": {
      "req": 1,
      "sup": 0,
      "con": 0,
      "temporal": 0,
      "tests": 0
    },
    "reachable": true
  },
  "peripheral_ulceration": {
    "type_hint": "unknown",
    "sources": [],
    "usage": {
      "req": 0,
      "sup": 0,
      "con": 0,
      "temporal": 0,
      "tests": 1
    },
    "reachable": false
  },
  "persistent_hyaloid": {
    "type_hint": "sign",
    "sources": [
      "finding_map"
    ],
    "usage": {
      "req": 1,
      "sup": 0,
      "con": 0,
      "temporal": 0,
      "tests": 0
    },
    "reachable": true
  },
  "persistent_pupillary_membrane": {
    "type_hint": "sign",
    "sources": [
      "finding_map"
    ],
    "usage": {
      "req": 1,
      "sup": 0,
      "con": 0,
      "temporal": 0,
      "tests": 0
    },
    "reachable": true
  },
  "phacodonesis": {
    "type_hint": "sign",
    "sources": [
      "finding_map"
    ],
    "usage": {
      "req": 0,
      "sup": 0,
      "con": 0,
      "temporal": 0,
      "tests": 1
    },
    "reachable": true
  },
  "phenothiazine_use": {
    "type_hint": "symptom",
    "sources": [
      "symptom_chip"
    ],
    "usage": {
      "req": 0,
      "sup": 2,
      "con": 0,
      "temporal": 0,
      "tests": 0
    },
    "reachable": true
  },
  "phenylephrine_blanch": {
    "type_hint": "unknown",
    "sources": [],
    "usage": {
      "req": 0,
      "sup": 0,
      "con": 0,
      "temporal": 0,
      "tests": 1
    },
    "reachable": false
  },
  "phenylephrine_no_blanch": {
    "type_hint": "unknown",
    "sources": [],
    "usage": {
      "req": 0,
      "sup": 0,
      "con": 0,
      "temporal": 0,
      "tests": 1
    },
    "reachable": false
  },
  "photophobia": {
    "type_hint": "sign",
    "sources": [
      "dictionary",
      "finding_map",
      "free_text",
      "symptom_chip"
    ],
    "usage": {
      "req": 8,
      "sup": 73,
      "con": 28,
      "temporal": 0,
      "tests": 0
    },
    "reachable": true
  },
  "photophobia_mild": {
    "type_hint": "symptom",
    "sources": [
      "dictionary",
      "symptom_chip"
    ],
    "usage": {
      "req": 0,
      "sup": 34,
      "con": 0,
      "temporal": 0,
      "tests": 0
    },
    "reachable": true
  },
  "pigment_dispersion": {
    "type_hint": "derived_measurement_or_history",
    "sources": [
      "engine_derived",
      "finding_map"
    ],
    "usage": {
      "req": 2,
      "sup": 1,
      "con": 7,
      "temporal": 0,
      "tests": 1
    },
    "reachable": true
  },
  "pigmented_lesion": {
    "type_hint": "sign",
    "sources": [
      "dictionary",
      "finding_map"
    ],
    "usage": {
      "req": 3,
      "sup": 4,
      "con": 3,
      "temporal": 0,
      "tests": 0
    },
    "reachable": true
  },
  "pilocarpine_unresponsive_pupil": {
    "type_hint": "sign",
    "sources": [
      "finding_map"
    ],
    "usage": {
      "req": 1,
      "sup": 0,
      "con": 0,
      "temporal": 0,
      "tests": 0
    },
    "reachable": true
  },
  "pinguecula": {
    "type_hint": "sign",
    "sources": [
      "finding_map"
    ],
    "usage": {
      "req": 1,
      "sup": 0,
      "con": 0,
      "temporal": 0,
      "tests": 0
    },
    "reachable": true
  },
  "placoid_macular_lesion": {
    "type_hint": "sign",
    "sources": [
      "finding_map"
    ],
    "usage": {
      "req": 1,
      "sup": 0,
      "con": 0,
      "temporal": 0,
      "tests": 0
    },
    "reachable": true
  },
  "plexiform_lid_thickening": {
    "type_hint": "sign",
    "sources": [
      "finding_map"
    ],
    "usage": {
      "req": 1,
      "sup": 0,
      "con": 0,
      "temporal": 0,
      "tests": 0
    },
    "reachable": true
  },
  "plus_acceptance": {
    "type_hint": "unknown",
    "sources": [],
    "usage": {
      "req": 0,
      "sup": 0,
      "con": 0,
      "temporal": 0,
      "tests": 1
    },
    "reachable": false
  },
  "polychromatic_cataract": {
    "type_hint": "sign",
    "sources": [
      "finding_map"
    ],
    "usage": {
      "req": 1,
      "sup": 0,
      "con": 0,
      "temporal": 0,
      "tests": 1
    },
    "reachable": true
  },
  "polydactyly_history": {
    "type_hint": "symptom",
    "sources": [
      "symptom_chip"
    ],
    "usage": {
      "req": 1,
      "sup": 0,
      "con": 0,
      "temporal": 0,
      "tests": 0
    },
    "reachable": true
  },
  "polymorphic_refractile_filaments": {
    "type_hint": "sign",
    "sources": [
      "finding_map"
    ],
    "usage": {
      "req": 1,
      "sup": 0,
      "con": 0,
      "temporal": 0,
      "tests": 0
    },
    "reachable": true
  },
  "poor_fixation_infant": {
    "type_hint": "symptom",
    "sources": [
      "symptom_chip"
    ],
    "usage": {
      "req": 1,
      "sup": 1,
      "con": 0,
      "temporal": 0,
      "tests": 0
    },
    "reachable": true
  },
  "port_wine_stain": {
    "type_hint": "sign",
    "sources": [
      "finding_map"
    ],
    "usage": {
      "req": 1,
      "sup": 0,
      "con": 1,
      "temporal": 0,
      "tests": 0
    },
    "reachable": true
  },
  "positional_vertigo": {
    "type_hint": "symptom",
    "sources": [
      "symptom_chip"
    ],
    "usage": {
      "req": 1,
      "sup": 0,
      "con": 6,
      "temporal": 0,
      "tests": 0
    },
    "reachable": true
  },
  "post_cataract_surgery_blur": {
    "type_hint": "sign",
    "sources": [
      "finding_map"
    ],
    "usage": {
      "req": 1,
      "sup": 1,
      "con": 0,
      "temporal": 0,
      "tests": 0
    },
    "reachable": true
  },
  "post_surgery": {
    "type_hint": "derived_measurement_or_history",
    "sources": [
      "engine_derived",
      "finding_map"
    ],
    "usage": {
      "req": 15,
      "sup": 52,
      "con": 8,
      "temporal": 0,
      "tests": 0
    },
    "reachable": true
  },
  "posterior_corneal_excavation": {
    "type_hint": "sign",
    "sources": [
      "finding_map"
    ],
    "usage": {
      "req": 1,
      "sup": 0,
      "con": 0,
      "temporal": 0,
      "tests": 0
    },
    "reachable": true
  },
  "posterior_crocodile_shagreen": {
    "type_hint": "sign",
    "sources": [
      "finding_map"
    ],
    "usage": {
      "req": 1,
      "sup": 0,
      "con": 0,
      "temporal": 0,
      "tests": 0
    },
    "reachable": true
  },
  "posterior_embryotoxon": {
    "type_hint": "sign",
    "sources": [
      "finding_map"
    ],
    "usage": {
      "req": 1,
      "sup": 0,
      "con": 0,
      "temporal": 0,
      "tests": 0
    },
    "reachable": true
  },
  "posterior_lenticonus": {
    "type_hint": "sign",
    "sources": [
      "finding_map"
    ],
    "usage": {
      "req": 1,
      "sup": 0,
      "con": 0,
      "temporal": 0,
      "tests": 1
    },
    "reachable": true
  },
  "posterior_synechiae": {
    "type_hint": "sign",
    "sources": [
      "finding_map"
    ],
    "usage": {
      "req": 1,
      "sup": 1,
      "con": 0,
      "temporal": 0,
      "tests": 1
    },
    "reachable": true
  },
  "preauricular_lymph_node": {
    "type_hint": "sign",
    "sources": [
      "finding_map"
    ],
    "usage": {
      "req": 0,
      "sup": 0,
      "con": 0,
      "temporal": 0,
      "tests": 1
    },
    "reachable": true
  },
  "preauricular_node": {
    "type_hint": "sign",
    "sources": [
      "finding_map"
    ],
    "usage": {
      "req": 1,
      "sup": 8,
      "con": 2,
      "temporal": 0,
      "tests": 0
    },
    "reachable": true
  },
  "pregnancy_history": {
    "type_hint": "symptom",
    "sources": [
      "symptom_chip"
    ],
    "usage": {
      "req": 1,
      "sup": 4,
      "con": 0,
      "temporal": 0,
      "tests": 0
    },
    "reachable": true
  },
  "premature_birth_history": {
    "type_hint": "symptom",
    "sources": [
      "symptom_chip"
    ],
    "usage": {
      "req": 1,
      "sup": 2,
      "con": 1,
      "temporal": 0,
      "tests": 0
    },
    "reachable": true
  },
  "progressive": {
    "type_hint": "derived_measurement_or_history",
    "sources": [
      "engine_derived",
      "temporal"
    ],
    "usage": {
      "req": 0,
      "sup": 2,
      "con": 0,
      "temporal": 206,
      "tests": 0
    },
    "reachable": true
  },
  "progressive_blur": {
    "type_hint": "symptom",
    "sources": [
      "dictionary",
      "free_text",
      "symptom_chip"
    ],
    "usage": {
      "req": 0,
      "sup": 5,
      "con": 1,
      "temporal": 0,
      "tests": 0
    },
    "reachable": true
  },
  "progressive_vision_loss": {
    "type_hint": "symptom",
    "sources": [
      "dictionary",
      "symptom_chip"
    ],
    "usage": {
      "req": 2,
      "sup": 4,
      "con": 7,
      "temporal": 0,
      "tests": 0
    },
    "reachable": true
  },
  "proptosis": {
    "type_hint": "derived_measurement_or_history",
    "sources": [
      "engine_derived",
      "symptom_chip"
    ],
    "usage": {
      "req": 12,
      "sup": 21,
      "con": 29,
      "temporal": 0,
      "tests": 1
    },
    "reachable": true
  },
  "proptosis_on_straining": {
    "type_hint": "symptom",
    "sources": [
      "symptom_chip"
    ],
    "usage": {
      "req": 1,
      "sup": 0,
      "con": 0,
      "temporal": 0,
      "tests": 0
    },
    "reachable": true
  },
  "prostaglandin_drop_use": {
    "type_hint": "symptom",
    "sources": [
      "symptom_chip"
    ],
    "usage": {
      "req": 0,
      "sup": 2,
      "con": 0,
      "temporal": 0,
      "tests": 0
    },
    "reachable": true
  },
  "psc_opacity": {
    "type_hint": "derived_measurement_or_history",
    "sources": [
      "engine_derived",
      "finding_map"
    ],
    "usage": {
      "req": 2,
      "sup": 1,
      "con": 0,
      "temporal": 0,
      "tests": 3
    },
    "reachable": true
  },
  "pseudohypopyon": {
    "type_hint": "sign",
    "sources": [
      "finding_map"
    ],
    "usage": {
      "req": 1,
      "sup": 0,
      "con": 0,
      "temporal": 0,
      "tests": 0
    },
    "reachable": true
  },
  "pseudomembrane": {
    "type_hint": "sign",
    "sources": [
      "finding_map"
    ],
    "usage": {
      "req": 2,
      "sup": 0,
      "con": 0,
      "temporal": 0,
      "tests": 0
    },
    "reachable": true
  },
  "pseudopterygium": {
    "type_hint": "sign",
    "sources": [
      "finding_map"
    ],
    "usage": {
      "req": 1,
      "sup": 0,
      "con": 0,
      "temporal": 0,
      "tests": 0
    },
    "reachable": true
  },
  "pterygium": {
    "type_hint": "sign",
    "sources": [
      "exam_text",
      "finding_map"
    ],
    "usage": {
      "req": 0,
      "sup": 0,
      "con": 0,
      "temporal": 0,
      "tests": 0
    },
    "reachable": true
  },
  "ptosis": {
    "type_hint": "sign",
    "sources": [
      "dictionary",
      "exam_text",
      "finding_map",
      "free_text",
      "symptom_chip"
    ],
    "usage": {
      "req": 11,
      "sup": 29,
      "con": 18,
      "temporal": 0,
      "tests": 1
    },
    "reachable": true
  },
  "punctal_stenosis": {
    "type_hint": "sign",
    "sources": [
      "finding_map"
    ],
    "usage": {
      "req": 1,
      "sup": 0,
      "con": 2,
      "temporal": 0,
      "tests": 0
    },
    "reachable": true
  },
  "punctate_epithelial_lesions": {
    "type_hint": "symptom",
    "sources": [
      "dictionary",
      "symptom_chip"
    ],
    "usage": {
      "req": 2,
      "sup": 0,
      "con": 0,
      "temporal": 0,
      "tests": 0
    },
    "reachable": true
  },
  "punctate_staining": {
    "type_hint": "sign",
    "sources": [
      "dictionary",
      "finding_map"
    ],
    "usage": {
      "req": 2,
      "sup": 5,
      "con": 2,
      "temporal": 0,
      "tests": 4
    },
    "reachable": true
  },
  "punctate_staining_spk": {
    "type_hint": "sign",
    "sources": [
      "finding_map"
    ],
    "usage": {
      "req": 0,
      "sup": 0,
      "con": 0,
      "temporal": 0,
      "tests": 1
    },
    "reachable": true
  },
  "pupil_abnormal": {
    "type_hint": "unknown",
    "sources": [],
    "usage": {
      "req": 0,
      "sup": 0,
      "con": 0,
      "temporal": 0,
      "tests": 1
    },
    "reachable": false
  },
  "pupil_involvement": {
    "type_hint": "symptom",
    "sources": [
      "dictionary",
      "symptom_chip"
    ],
    "usage": {
      "req": 1,
      "sup": 4,
      "con": 6,
      "temporal": 0,
      "tests": 0
    },
    "reachable": true
  },
  "purple_vascular_lid_lesion": {
    "type_hint": "sign",
    "sources": [
      "finding_map"
    ],
    "usage": {
      "req": 1,
      "sup": 0,
      "con": 0,
      "temporal": 0,
      "tests": 0
    },
    "reachable": true
  },
  "purulent_discharge": {
    "type_hint": "symptom",
    "sources": [
      "dictionary",
      "free_text",
      "symptom_chip"
    ],
    "usage": {
      "req": 3,
      "sup": 4,
      "con": 228,
      "temporal": 0,
      "tests": 0
    },
    "reachable": true
  },
  "pvd_weiss_ring": {
    "type_hint": "sign",
    "sources": [
      "exam_text",
      "finding_map"
    ],
    "usage": {
      "req": 0,
      "sup": 0,
      "con": 0,
      "temporal": 0,
      "tests": 1
    },
    "reachable": true
  },
  "pxf_material": {
    "type_hint": "sign",
    "sources": [
      "finding_map"
    ],
    "usage": {
      "req": 2,
      "sup": 2,
      "con": 3,
      "temporal": 0,
      "tests": 2
    },
    "reachable": true
  },
  "quadrant_field_loss": {
    "type_hint": "symptom",
    "sources": [
      "dictionary",
      "symptom_chip"
    ],
    "usage": {
      "req": 1,
      "sup": 0,
      "con": 0,
      "temporal": 0,
      "tests": 0
    },
    "reachable": true
  },
  "quinine_use": {
    "type_hint": "symptom",
    "sources": [
      "symptom_chip"
    ],
    "usage": {
      "req": 1,
      "sup": 0,
      "con": 0,
      "temporal": 0,
      "tests": 0
    },
    "reachable": true
  },
  "ra_history": {
    "type_hint": "derived_measurement_or_history",
    "sources": [
      "engine_derived"
    ],
    "usage": {
      "req": 0,
      "sup": 3,
      "con": 0,
      "temporal": 0,
      "tests": 0
    },
    "reachable": true
  },
  "radial_honeycomb_drusen": {
    "type_hint": "sign",
    "sources": [
      "finding_map"
    ],
    "usage": {
      "req": 1,
      "sup": 0,
      "con": 0,
      "temporal": 0,
      "tests": 0
    },
    "reachable": true
  },
  "radiation_history": {
    "type_hint": "symptom",
    "sources": [
      "symptom_chip"
    ],
    "usage": {
      "req": 2,
      "sup": 2,
      "con": 0,
      "temporal": 0,
      "tests": 0
    },
    "reachable": true
  },
  "raised_intracranial_pressure": {
    "type_hint": "unknown",
    "sources": [],
    "usage": {
      "req": 0,
      "sup": 0,
      "con": 0,
      "temporal": 0,
      "tests": 1
    },
    "reachable": false
  },
  "raised_iop_risk": {
    "type_hint": "risk_factor",
    "sources": [
      "medication"
    ],
    "usage": {
      "req": 0,
      "sup": 4,
      "con": 0,
      "temporal": 0,
      "tests": 0
    },
    "reachable": true
  },
  "raised_multifocal_epithelial_lesions": {
    "type_hint": "sign",
    "sources": [
      "finding_map"
    ],
    "usage": {
      "req": 1,
      "sup": 0,
      "con": 0,
      "temporal": 0,
      "tests": 0
    },
    "reachable": true
  },
  "rap_lesion": {
    "type_hint": "sign",
    "sources": [
      "finding_map"
    ],
    "usage": {
      "req": 1,
      "sup": 0,
      "con": 0,
      "temporal": 0,
      "tests": 0
    },
    "reachable": true
  },
  "rapid_change": {
    "type_hint": "sign",
    "sources": [
      "finding_map",
      "symptom_chip"
    ],
    "usage": {
      "req": 0,
      "sup": 2,
      "con": 0,
      "temporal": 0,
      "tests": 0
    },
    "reachable": true
  },
  "rapid_myopia_progression": {
    "type_hint": "symptom",
    "sources": [
      "symptom_chip"
    ],
    "usage": {
      "req": 1,
      "sup": 0,
      "con": 0,
      "temporal": 0,
      "tests": 0
    },
    "reachable": true
  },
  "rapidly_growing_lump": {
    "type_hint": "symptom",
    "sources": [
      "symptom_chip"
    ],
    "usage": {
      "req": 0,
      "sup": 3,
      "con": 7,
      "temporal": 0,
      "tests": 0
    },
    "reachable": true
  },
  "recent_eye_trauma": {
    "type_hint": "symptom",
    "sources": [
      "symptom_chip"
    ],
    "usage": {
      "req": 11,
      "sup": 30,
      "con": 10,
      "temporal": 0,
      "tests": 0
    },
    "reachable": true
  },
  "recent_fever_history": {
    "type_hint": "symptom",
    "sources": [
      "symptom_chip"
    ],
    "usage": {
      "req": 1,
      "sup": 5,
      "con": 0,
      "temporal": 0,
      "tests": 0
    },
    "reachable": true
  },
  "recent_major_surgery_history": {
    "type_hint": "symptom",
    "sources": [
      "symptom_chip"
    ],
    "usage": {
      "req": 1,
      "sup": 0,
      "con": 0,
      "temporal": 0,
      "tests": 0
    },
    "reachable": true
  },
  "recent_viral_history": {
    "type_hint": "symptom",
    "sources": [
      "dictionary",
      "symptom_chip"
    ],
    "usage": {
      "req": 1,
      "sup": 14,
      "con": 0,
      "temporal": 0,
      "tests": 0
    },
    "reachable": true
  },
  "rectus_insertion_injection": {
    "type_hint": "sign",
    "sources": [
      "finding_map"
    ],
    "usage": {
      "req": 1,
      "sup": 0,
      "con": 0,
      "temporal": 0,
      "tests": 0
    },
    "reachable": true
  },
  "recurrent": {
    "type_hint": "temporal",
    "sources": [
      "dictionary",
      "temporal"
    ],
    "usage": {
      "req": 0,
      "sup": 1,
      "con": 0,
      "temporal": 68,
      "tests": 0
    },
    "reachable": true
  },
  "recurrent_episode": {
    "type_hint": "derived_measurement_or_history",
    "sources": [
      "dictionary",
      "engine_derived"
    ],
    "usage": {
      "req": 8,
      "sup": 50,
      "con": 4,
      "temporal": 0,
      "tests": 0
    },
    "reachable": true
  },
  "red_patch": {
    "type_hint": "sign",
    "sources": [
      "dictionary",
      "exam_text",
      "finding_map",
      "free_text",
      "symptom_chip"
    ],
    "usage": {
      "req": 3,
      "sup": 7,
      "con": 0,
      "temporal": 0,
      "tests": 0
    },
    "reachable": true
  },
  "redness": {
    "type_hint": "sign",
    "sources": [
      "dictionary",
      "exam_text",
      "finding_map",
      "free_text",
      "symptom_chip"
    ],
    "usage": {
      "req": 3,
      "sup": 138,
      "con": 307,
      "temporal": 0,
      "tests": 0
    },
    "reachable": true
  },
  "reduced_PFV": {
    "type_hint": "derived_measurement_or_history",
    "sources": [
      "engine_derived"
    ],
    "usage": {
      "req": 1,
      "sup": 0,
      "con": 0,
      "temporal": 0,
      "tests": 1
    },
    "reachable": true
  },
  "reduced_amplitude": {
    "type_hint": "derived_measurement_or_history",
    "sources": [
      "dictionary",
      "engine_derived",
      "symptom_chip"
    ],
    "usage": {
      "req": 0,
      "sup": 2,
      "con": 0,
      "temporal": 0,
      "tests": 0
    },
    "reachable": true
  },
  "reduced_contrast": {
    "type_hint": "symptom",
    "sources": [
      "dictionary",
      "symptom_chip"
    ],
    "usage": {
      "req": 0,
      "sup": 36,
      "con": 0,
      "temporal": 0,
      "tests": 0
    },
    "reachable": true
  },
  "reduced_corneal_sensation": {
    "type_hint": "sign",
    "sources": [
      "dictionary",
      "finding_map"
    ],
    "usage": {
      "req": 2,
      "sup": 6,
      "con": 2,
      "temporal": 0,
      "tests": 0
    },
    "reachable": true
  },
  "reduced_flipper_rate": {
    "type_hint": "derived_measurement_or_history",
    "sources": [
      "engine_derived"
    ],
    "usage": {
      "req": 0,
      "sup": 0,
      "con": 0,
      "temporal": 0,
      "tests": 1
    },
    "reachable": true
  },
  "reduced_stamina": {
    "type_hint": "symptom",
    "sources": [
      "dictionary",
      "symptom_chip"
    ],
    "usage": {
      "req": 0,
      "sup": 2,
      "con": 0,
      "temporal": 0,
      "tests": 0
    },
    "reachable": true
  },
  "reduced_stereopsis": {
    "type_hint": "symptom",
    "sources": [
      "symptom_chip"
    ],
    "usage": {
      "req": 0,
      "sup": 2,
      "con": 0,
      "temporal": 0,
      "tests": 0
    },
    "reachable": true
  },
  "reduced_tearing": {
    "type_hint": "derived_measurement_or_history",
    "sources": [
      "dictionary",
      "engine_derived",
      "finding_map",
      "symptom_chip"
    ],
    "usage": {
      "req": 0,
      "sup": 10,
      "con": 0,
      "temporal": 0,
      "tests": 0
    },
    "reachable": true
  },
  "reduced_vergence_ranges": {
    "type_hint": "derived_measurement_or_history",
    "sources": [
      "engine_derived"
    ],
    "usage": {
      "req": 0,
      "sup": 0,
      "con": 0,
      "temporal": 0,
      "tests": 2
    },
    "reachable": true
  },
  "reduced_vision": {
    "type_hint": "derived_measurement_or_history",
    "sources": [
      "dictionary",
      "engine_derived",
      "finding_map",
      "free_text",
      "symptom_chip"
    ],
    "usage": {
      "req": 25,
      "sup": 425,
      "con": 160,
      "temporal": 0,
      "tests": 1
    },
    "reachable": true
  },
  "reduced_wear_time": {
    "type_hint": "symptom",
    "sources": [
      "dictionary",
      "symptom_chip"
    ],
    "usage": {
      "req": 0,
      "sup": 12,
      "con": 0,
      "temporal": 0,
      "tests": 0
    },
    "reachable": true
  },
  "refraction_difference": {
    "type_hint": "unknown",
    "sources": [],
    "usage": {
      "req": 0,
      "sup": 0,
      "con": 0,
      "temporal": 0,
      "tests": 2
    },
    "reachable": false
  },
  "refractive_surprise": {
    "type_hint": "symptom",
    "sources": [
      "symptom_chip"
    ],
    "usage": {
      "req": 1,
      "sup": 0,
      "con": 0,
      "temporal": 0,
      "tests": 0
    },
    "reachable": true
  },
  "residual_eso_with_glasses": {
    "type_hint": "symptom",
    "sources": [
      "symptom_chip"
    ],
    "usage": {
      "req": 1,
      "sup": 0,
      "con": 0,
      "temporal": 0,
      "tests": 0
    },
    "reachable": true
  },
  "restricted_motility": {
    "type_hint": "derived_measurement_or_history",
    "sources": [
      "engine_derived"
    ],
    "usage": {
      "req": 6,
      "sup": 25,
      "con": 9,
      "temporal": 0,
      "tests": 8
    },
    "reachable": true
  },
  "retained_lens_fragment": {
    "type_hint": "sign",
    "sources": [
      "finding_map"
    ],
    "usage": {
      "req": 1,
      "sup": 0,
      "con": 0,
      "temporal": 0,
      "tests": 1
    },
    "reachable": true
  },
  "reticular_pseudodrusen": {
    "type_hint": "sign",
    "sources": [
      "finding_map"
    ],
    "usage": {
      "req": 1,
      "sup": 1,
      "con": 0,
      "temporal": 0,
      "tests": 0
    },
    "reachable": true
  },
  "reticular_tentacle_infiltrate": {
    "type_hint": "sign",
    "sources": [
      "finding_map"
    ],
    "usage": {
      "req": 1,
      "sup": 0,
      "con": 0,
      "temporal": 0,
      "tests": 0
    },
    "reachable": true
  },
  "retinal_astrocytic_lesion": {
    "type_hint": "sign",
    "sources": [
      "finding_map"
    ],
    "usage": {
      "req": 1,
      "sup": 0,
      "con": 0,
      "temporal": 0,
      "tests": 1
    },
    "reachable": true
  },
  "retinal_avm": {
    "type_hint": "sign",
    "sources": [
      "finding_map"
    ],
    "usage": {
      "req": 1,
      "sup": 0,
      "con": 0,
      "temporal": 0,
      "tests": 0
    },
    "reachable": true
  },
  "retinal_break": {
    "type_hint": "sign",
    "sources": [
      "exam_text",
      "finding_map"
    ],
    "usage": {
      "req": 1,
      "sup": 1,
      "con": 1,
      "temporal": 0,
      "tests": 1
    },
    "reachable": true
  },
  "retinal_detachment_partial": {
    "type_hint": "sign",
    "sources": [
      "exam_text",
      "finding_map"
    ],
    "usage": {
      "req": 0,
      "sup": 3,
      "con": 0,
      "temporal": 0,
      "tests": 1
    },
    "reachable": true
  },
  "retinal_detachment_total": {
    "type_hint": "sign",
    "sources": [
      "finding_map"
    ],
    "usage": {
      "req": 0,
      "sup": 2,
      "con": 0,
      "temporal": 0,
      "tests": 0
    },
    "reachable": true
  },
  "retinal_dialysis": {
    "type_hint": "sign",
    "sources": [
      "finding_map"
    ],
    "usage": {
      "req": 1,
      "sup": 0,
      "con": 0,
      "temporal": 0,
      "tests": 0
    },
    "reachable": true
  },
  "retinal_embolus": {
    "type_hint": "sign",
    "sources": [
      "finding_map"
    ],
    "usage": {
      "req": 1,
      "sup": 1,
      "con": 0,
      "temporal": 0,
      "tests": 1
    },
    "reachable": true
  },
  "retinal_haemangioblastoma": {
    "type_hint": "sign",
    "sources": [
      "finding_map"
    ],
    "usage": {
      "req": 1,
      "sup": 0,
      "con": 0,
      "temporal": 0,
      "tests": 0
    },
    "reachable": true
  },
  "retinal_ischemia": {
    "type_hint": "sign",
    "sources": [
      "exam_text",
      "finding_map"
    ],
    "usage": {
      "req": 2,
      "sup": 13,
      "con": 0,
      "temporal": 0,
      "tests": 0
    },
    "reachable": true
  },
  "retinal_tear_horseshoe": {
    "type_hint": "sign",
    "sources": [
      "finding_map"
    ],
    "usage": {
      "req": 0,
      "sup": 0,
      "con": 0,
      "temporal": 0,
      "tests": 0
    },
    "reachable": true
  },
  "retinal_tear_operculated": {
    "type_hint": "sign",
    "sources": [
      "finding_map"
    ],
    "usage": {
      "req": 0,
      "sup": 0,
      "con": 0,
      "temporal": 0,
      "tests": 0
    },
    "reachable": true
  },
  "retinal_thickening": {
    "type_hint": "derived_measurement_or_history",
    "sources": [
      "engine_derived"
    ],
    "usage": {
      "req": 0,
      "sup": 0,
      "con": 0,
      "temporal": 0,
      "tests": 1
    },
    "reachable": true
  },
  "retinal_tuft": {
    "type_hint": "sign",
    "sources": [
      "finding_map"
    ],
    "usage": {
      "req": 1,
      "sup": 0,
      "con": 0,
      "temporal": 0,
      "tests": 0
    },
    "reachable": true
  },
  "retinitis_patches": {
    "type_hint": "sign",
    "sources": [
      "finding_map"
    ],
    "usage": {
      "req": 1,
      "sup": 0,
      "con": 0,
      "temporal": 0,
      "tests": 0
    },
    "reachable": true
  },
  "retinochoroiditis_active": {
    "type_hint": "sign",
    "sources": [
      "finding_map"
    ],
    "usage": {
      "req": 0,
      "sup": 0,
      "con": 1,
      "temporal": 0,
      "tests": 0
    },
    "reachable": true
  },
  "retinoschisis": {
    "type_hint": "sign",
    "sources": [
      "exam_text",
      "finding_map"
    ],
    "usage": {
      "req": 0,
      "sup": 2,
      "con": 0,
      "temporal": 0,
      "tests": 0
    },
    "reachable": true
  },
  "retrocorneal_membrane": {
    "type_hint": "sign",
    "sources": [
      "finding_map"
    ],
    "usage": {
      "req": 1,
      "sup": 0,
      "con": 0,
      "temporal": 0,
      "tests": 0
    },
    "reachable": true
  },
  "rifabutin_use": {
    "type_hint": "symptom",
    "sources": [
      "symptom_chip"
    ],
    "usage": {
      "req": 1,
      "sup": 0,
      "con": 0,
      "temporal": 0,
      "tests": 0
    },
    "reachable": true
  },
  "ring_infiltrate": {
    "type_hint": "sign",
    "sources": [
      "finding_map"
    ],
    "usage": {
      "req": 1,
      "sup": 0,
      "con": 0,
      "temporal": 0,
      "tests": 0
    },
    "reachable": true
  },
  "risk_detachment": {
    "type_hint": "derived_measurement_or_history",
    "sources": [
      "dictionary",
      "engine_derived",
      "finding_map"
    ],
    "usage": {
      "req": 0,
      "sup": 5,
      "con": 0,
      "temporal": 0,
      "tests": 0
    },
    "reachable": true
  },
  "rop_ridge": {
    "type_hint": "sign",
    "sources": [
      "finding_map"
    ],
    "usage": {
      "req": 1,
      "sup": 0,
      "con": 0,
      "temporal": 0,
      "tests": 0
    },
    "reachable": true
  },
  "ropy_discharge": {
    "type_hint": "symptom",
    "sources": [
      "dictionary",
      "symptom_chip"
    ],
    "usage": {
      "req": 0,
      "sup": 3,
      "con": 0,
      "temporal": 0,
      "tests": 0
    },
    "reachable": true
  },
  "roth_spots": {
    "type_hint": "sign",
    "sources": [
      "finding_map"
    ],
    "usage": {
      "req": 2,
      "sup": 3,
      "con": 0,
      "temporal": 0,
      "tests": 1
    },
    "reachable": true
  },
  "rpe_changes": {
    "type_hint": "sign",
    "sources": [
      "finding_map"
    ],
    "usage": {
      "req": 1,
      "sup": 1,
      "con": 0,
      "temporal": 0,
      "tests": 1
    },
    "reachable": true
  },
  "rpe_detachment": {
    "type_hint": "sign",
    "sources": [
      "finding_map"
    ],
    "usage": {
      "req": 1,
      "sup": 3,
      "con": 0,
      "temporal": 0,
      "tests": 1
    },
    "reachable": true
  },
  "rpe_hypertrophy_lesion": {
    "type_hint": "sign",
    "sources": [
      "finding_map"
    ],
    "usage": {
      "req": 1,
      "sup": 0,
      "con": 0,
      "temporal": 0,
      "tests": 1
    },
    "reachable": true
  },
  "rpe_tear": {
    "type_hint": "sign",
    "sources": [
      "finding_map"
    ],
    "usage": {
      "req": 1,
      "sup": 0,
      "con": 0,
      "temporal": 0,
      "tests": 0
    },
    "reachable": true
  },
  "rubeosis_iridis": {
    "type_hint": "sign",
    "sources": [
      "exam_text",
      "finding_map"
    ],
    "usage": {
      "req": 3,
      "sup": 2,
      "con": 6,
      "temporal": 0,
      "tests": 0
    },
    "reachable": true
  },
  "s_shaped_lid": {
    "type_hint": "sign",
    "sources": [
      "finding_map"
    ],
    "usage": {
      "req": 1,
      "sup": 0,
      "con": 0,
      "temporal": 0,
      "tests": 0
    },
    "reachable": true
  },
  "sac_pressure_reflux": {
    "type_hint": "sign",
    "sources": [
      "finding_map"
    ],
    "usage": {
      "req": 1,
      "sup": 0,
      "con": 1,
      "temporal": 0,
      "tests": 0
    },
    "reachable": true
  },
  "salmon_patch_conjunctival": {
    "type_hint": "sign",
    "sources": [
      "finding_map"
    ],
    "usage": {
      "req": 0,
      "sup": 1,
      "con": 0,
      "temporal": 0,
      "tests": 0
    },
    "reachable": true
  },
  "scalp_tenderness": {
    "type_hint": "symptom",
    "sources": [
      "symptom_chip"
    ],
    "usage": {
      "req": 1,
      "sup": 2,
      "con": 0,
      "temporal": 0,
      "tests": 0
    },
    "reachable": true
  },
  "scaly_lid_patch": {
    "type_hint": "sign",
    "sources": [
      "finding_map"
    ],
    "usage": {
      "req": 1,
      "sup": 0,
      "con": 0,
      "temporal": 0,
      "tests": 0
    },
    "reachable": true
  },
  "schirmer_low": {
    "type_hint": "derived_measurement_or_history",
    "sources": [
      "engine_derived"
    ],
    "usage": {
      "req": 0,
      "sup": 0,
      "con": 0,
      "temporal": 0,
      "tests": 2
    },
    "reachable": true
  },
  "schirmer_reduced_10mm": {
    "type_hint": "sign",
    "sources": [
      "finding_map"
    ],
    "usage": {
      "req": 0,
      "sup": 0,
      "con": 0,
      "temporal": 0,
      "tests": 0
    },
    "reachable": true
  },
  "schirmer_severely_reduced_5mm": {
    "type_hint": "sign",
    "sources": [
      "finding_map"
    ],
    "usage": {
      "req": 0,
      "sup": 0,
      "con": 0,
      "temporal": 0,
      "tests": 0
    },
    "reachable": true
  },
  "scintillating_scotoma": {
    "type_hint": "symptom",
    "sources": [
      "symptom_chip"
    ],
    "usage": {
      "req": 1,
      "sup": 0,
      "con": 3,
      "temporal": 0,
      "tests": 0
    },
    "reachable": true
  },
  "scleral_brown_pigment": {
    "type_hint": "sign",
    "sources": [
      "finding_map"
    ],
    "usage": {
      "req": 1,
      "sup": 0,
      "con": 0,
      "temporal": 0,
      "tests": 0
    },
    "reachable": true
  },
  "scleral_edema": {
    "type_hint": "unknown",
    "sources": [],
    "usage": {
      "req": 0,
      "sup": 0,
      "con": 0,
      "temporal": 0,
      "tests": 1
    },
    "reachable": false
  },
  "scleral_explant": {
    "type_hint": "sign",
    "sources": [
      "finding_map"
    ],
    "usage": {
      "req": 1,
      "sup": 0,
      "con": 0,
      "temporal": 0,
      "tests": 0
    },
    "reachable": true
  },
  "scleral_necrosis": {
    "type_hint": "sign",
    "sources": [
      "finding_map"
    ],
    "usage": {
      "req": 3,
      "sup": 2,
      "con": 1,
      "temporal": 0,
      "tests": 0
    },
    "reachable": true
  },
  "scleral_nodule": {
    "type_hint": "sign",
    "sources": [
      "finding_map"
    ],
    "usage": {
      "req": 1,
      "sup": 0,
      "con": 1,
      "temporal": 0,
      "tests": 0
    },
    "reachable": true
  },
  "scleral_plaque": {
    "type_hint": "sign",
    "sources": [
      "finding_map"
    ],
    "usage": {
      "req": 1,
      "sup": 0,
      "con": 0,
      "temporal": 0,
      "tests": 0
    },
    "reachable": true
  },
  "scleral_staphyloma": {
    "type_hint": "sign",
    "sources": [
      "finding_map"
    ],
    "usage": {
      "req": 1,
      "sup": 0,
      "con": 0,
      "temporal": 0,
      "tests": 0
    },
    "reachable": true
  },
  "scleral_suppuration": {
    "type_hint": "sign",
    "sources": [
      "finding_map"
    ],
    "usage": {
      "req": 1,
      "sup": 0,
      "con": 2,
      "temporal": 0,
      "tests": 0
    },
    "reachable": true
  },
  "scleral_thinning": {
    "type_hint": "sign",
    "sources": [
      "finding_map"
    ],
    "usage": {
      "req": 0,
      "sup": 2,
      "con": 0,
      "temporal": 0,
      "tests": 0
    },
    "reachable": true
  },
  "scleralised_cornea": {
    "type_hint": "sign",
    "sources": [
      "finding_map"
    ],
    "usage": {
      "req": 1,
      "sup": 0,
      "con": 0,
      "temporal": 0,
      "tests": 0
    },
    "reachable": true
  },
  "sclopetaria": {
    "type_hint": "sign",
    "sources": [
      "finding_map"
    ],
    "usage": {
      "req": 1,
      "sup": 0,
      "con": 0,
      "temporal": 0,
      "tests": 0
    },
    "reachable": true
  },
  "screen_use_exacerbation": {
    "type_hint": "symptom",
    "sources": [
      "dictionary",
      "free_text",
      "symptom_chip"
    ],
    "usage": {
      "req": 1,
      "sup": 6,
      "con": 0,
      "temporal": 0,
      "tests": 0
    },
    "reachable": true
  },
  "seasonal": {
    "type_hint": "temporal",
    "sources": [
      "dictionary",
      "temporal"
    ],
    "usage": {
      "req": 0,
      "sup": 2,
      "con": 2,
      "temporal": 2,
      "tests": 0
    },
    "reachable": true
  },
  "sectoral_blur": {
    "type_hint": "sign",
    "sources": [
      "dictionary",
      "finding_map",
      "symptom_chip"
    ],
    "usage": {
      "req": 2,
      "sup": 0,
      "con": 0,
      "temporal": 0,
      "tests": 0
    },
    "reachable": true
  },
  "sectoral_hemorrhage": {
    "type_hint": "sign",
    "sources": [
      "finding_map"
    ],
    "usage": {
      "req": 1,
      "sup": 1,
      "con": 0,
      "temporal": 0,
      "tests": 1
    },
    "reachable": true
  },
  "sectoral_injection": {
    "type_hint": "sign",
    "sources": [
      "finding_map"
    ],
    "usage": {
      "req": 1,
      "sup": 3,
      "con": 0,
      "temporal": 0,
      "tests": 0
    },
    "reachable": true
  },
  "sectoral_redness": {
    "type_hint": "symptom",
    "sources": [
      "symptom_chip"
    ],
    "usage": {
      "req": 1,
      "sup": 6,
      "con": 0,
      "temporal": 0,
      "tests": 0
    },
    "reachable": true
  },
  "sectoral_retinal_infarct": {
    "type_hint": "sign",
    "sources": [
      "finding_map"
    ],
    "usage": {
      "req": 1,
      "sup": 0,
      "con": 0,
      "temporal": 0,
      "tests": 1
    },
    "reachable": true
  },
  "seesaw_nystagmus": {
    "type_hint": "symptom",
    "sources": [
      "symptom_chip"
    ],
    "usage": {
      "req": 1,
      "sup": 0,
      "con": 0,
      "temporal": 0,
      "tests": 0
    },
    "reachable": true
  },
  "seidel_positive": {
    "type_hint": "sign",
    "sources": [
      "finding_map"
    ],
    "usage": {
      "req": 2,
      "sup": 1,
      "con": 0,
      "temporal": 0,
      "tests": 1
    },
    "reachable": true
  },
  "seizure": {
    "type_hint": "symptom",
    "sources": [
      "symptom_chip"
    ],
    "usage": {
      "req": 1,
      "sup": 2,
      "con": 1,
      "temporal": 0,
      "tests": 0
    },
    "reachable": true
  },
  "sentinel_vessels": {
    "type_hint": "sign",
    "sources": [
      "finding_map"
    ],
    "usage": {
      "req": 1,
      "sup": 0,
      "con": 0,
      "temporal": 0,
      "tests": 0
    },
    "reachable": true
  },
  "serpiginoid_choroiditis": {
    "type_hint": "sign",
    "sources": [
      "finding_map"
    ],
    "usage": {
      "req": 1,
      "sup": 0,
      "con": 0,
      "temporal": 0,
      "tests": 0
    },
    "reachable": true
  },
  "shadowing": {
    "type_hint": "symptom",
    "sources": [
      "dictionary",
      "symptom_chip"
    ],
    "usage": {
      "req": 1,
      "sup": 5,
      "con": 0,
      "temporal": 0,
      "tests": 0
    },
    "reachable": true
  },
  "shafer_sign_tobacco_dust": {
    "type_hint": "sign",
    "sources": [
      "exam_text",
      "finding_map"
    ],
    "usage": {
      "req": 0,
      "sup": 1,
      "con": 0,
      "temporal": 0,
      "tests": 0
    },
    "reachable": true
  },
  "shallow_ac": {
    "type_hint": "derived_measurement_or_history",
    "sources": [
      "engine_derived",
      "finding_map"
    ],
    "usage": {
      "req": 6,
      "sup": 15,
      "con": 3,
      "temporal": 0,
      "tests": 3
    },
    "reachable": true
  },
  "shifting_subretinal_fluid": {
    "type_hint": "sign",
    "sources": [
      "finding_map"
    ],
    "usage": {
      "req": 1,
      "sup": 0,
      "con": 0,
      "temporal": 0,
      "tests": 0
    },
    "reachable": true
  },
  "silicone_oil_ac": {
    "type_hint": "sign",
    "sources": [
      "finding_map"
    ],
    "usage": {
      "req": 2,
      "sup": 0,
      "con": 0,
      "temporal": 0,
      "tests": 1
    },
    "reachable": true
  },
  "silver_copper_wiring": {
    "type_hint": "sign",
    "sources": [
      "finding_map"
    ],
    "usage": {
      "req": 0,
      "sup": 0,
      "con": 0,
      "temporal": 0,
      "tests": 0
    },
    "reachable": true
  },
  "sinus_disease_history": {
    "type_hint": "symptom",
    "sources": [
      "symptom_chip"
    ],
    "usage": {
      "req": 0,
      "sup": 5,
      "con": 0,
      "temporal": 0,
      "tests": 0
    },
    "reachable": true
  },
  "size_distortion_episodes": {
    "type_hint": "symptom",
    "sources": [
      "symptom_chip"
    ],
    "usage": {
      "req": 1,
      "sup": 0,
      "con": 0,
      "temporal": 0,
      "tests": 0
    },
    "reachable": true
  },
  "skin_association": {
    "type_hint": "unknown",
    "sources": [],
    "usage": {
      "req": 0,
      "sup": 0,
      "con": 0,
      "temporal": 0,
      "tests": 1
    },
    "reachable": false
  },
  "skin_disease_history": {
    "type_hint": "symptom",
    "sources": [
      "symptom_chip"
    ],
    "usage": {
      "req": 1,
      "sup": 4,
      "con": 0,
      "temporal": 0,
      "tests": 0
    },
    "reachable": true
  },
  "sle_history": {
    "type_hint": "derived_measurement_or_history",
    "sources": [
      "engine_derived"
    ],
    "usage": {
      "req": 1,
      "sup": 0,
      "con": 0,
      "temporal": 0,
      "tests": 0
    },
    "reachable": true
  },
  "slitlamp_clear": {
    "type_hint": "unknown",
    "sources": [],
    "usage": {
      "req": 0,
      "sup": 0,
      "con": 0,
      "temporal": 0,
      "tests": 2
    },
    "reachable": false
  },
  "slitlamp_general": {
    "type_hint": "unknown",
    "sources": [],
    "usage": {
      "req": 0,
      "sup": 0,
      "con": 0,
      "temporal": 0,
      "tests": 1
    },
    "reachable": false
  },
  "slitlamp_localized": {
    "type_hint": "unknown",
    "sources": [],
    "usage": {
      "req": 0,
      "sup": 0,
      "con": 0,
      "temporal": 0,
      "tests": 1
    },
    "reachable": false
  },
  "slitlamp_progression": {
    "type_hint": "unknown",
    "sources": [],
    "usage": {
      "req": 0,
      "sup": 0,
      "con": 0,
      "temporal": 0,
      "tests": 1
    },
    "reachable": false
  },
  "slow_focus_shift": {
    "type_hint": "symptom",
    "sources": [
      "dictionary",
      "symptom_chip"
    ],
    "usage": {
      "req": 0,
      "sup": 2,
      "con": 0,
      "temporal": 0,
      "tests": 0
    },
    "reachable": true
  },
  "small_angle_deviation": {
    "type_hint": "symptom",
    "sources": [
      "symptom_chip"
    ],
    "usage": {
      "req": 1,
      "sup": 0,
      "con": 0,
      "temporal": 0,
      "tests": 0
    },
    "reachable": true
  },
  "small_corneal_diameter": {
    "type_hint": "sign",
    "sources": [
      "finding_map"
    ],
    "usage": {
      "req": 1,
      "sup": 0,
      "con": 0,
      "temporal": 0,
      "tests": 0
    },
    "reachable": true
  },
  "small_irregular_pupils": {
    "type_hint": "sign",
    "sources": [
      "finding_map"
    ],
    "usage": {
      "req": 1,
      "sup": 0,
      "con": 0,
      "temporal": 0,
      "tests": 0
    },
    "reachable": true
  },
  "snailtrack_degeneration": {
    "type_hint": "sign",
    "sources": [
      "finding_map"
    ],
    "usage": {
      "req": 1,
      "sup": 0,
      "con": 0,
      "temporal": 0,
      "tests": 1
    },
    "reachable": true
  },
  "snowball_opacities": {
    "type_hint": "unknown",
    "sources": [],
    "usage": {
      "req": 0,
      "sup": 0,
      "con": 0,
      "temporal": 0,
      "tests": 1
    },
    "reachable": false
  },
  "snowflake_cataract": {
    "type_hint": "sign",
    "sources": [
      "finding_map"
    ],
    "usage": {
      "req": 1,
      "sup": 0,
      "con": 0,
      "temporal": 0,
      "tests": 1
    },
    "reachable": true
  },
  "so_overaction": {
    "type_hint": "symptom",
    "sources": [
      "symptom_chip"
    ],
    "usage": {
      "req": 1,
      "sup": 1,
      "con": 2,
      "temporal": 0,
      "tests": 0
    },
    "reachable": true
  },
  "sore_throat": {
    "type_hint": "symptom",
    "sources": [
      "symptom_chip"
    ],
    "usage": {
      "req": 1,
      "sup": 0,
      "con": 0,
      "temporal": 0,
      "tests": 0
    },
    "reachable": true
  },
  "sorsby_deposits": {
    "type_hint": "sign",
    "sources": [
      "finding_map"
    ],
    "usage": {
      "req": 1,
      "sup": 0,
      "con": 0,
      "temporal": 0,
      "tests": 0
    },
    "reachable": true
  },
  "spasm": {
    "type_hint": "symptom",
    "sources": [
      "dictionary",
      "symptom_chip"
    ],
    "usage": {
      "req": 2,
      "sup": 4,
      "con": 1,
      "temporal": 0,
      "tests": 0
    },
    "reachable": true
  },
  "squinting": {
    "type_hint": "symptom",
    "sources": [
      "dictionary",
      "symptom_chip"
    ],
    "usage": {
      "req": 0,
      "sup": 10,
      "con": 0,
      "temporal": 0,
      "tests": 0
    },
    "reachable": true
  },
  "stable": {
    "type_hint": "derived_measurement_or_history",
    "sources": [
      "engine_derived"
    ],
    "usage": {
      "req": 0,
      "sup": 0,
      "con": 0,
      "temporal": 1,
      "tests": 0
    },
    "reachable": true
  },
  "star_folds": {
    "type_hint": "sign",
    "sources": [
      "finding_map"
    ],
    "usage": {
      "req": 1,
      "sup": 0,
      "con": 0,
      "temporal": 0,
      "tests": 0
    },
    "reachable": true
  },
  "stellate_KPs": {
    "type_hint": "sign",
    "sources": [
      "finding_map"
    ],
    "usage": {
      "req": 0,
      "sup": 0,
      "con": 0,
      "temporal": 0,
      "tests": 1
    },
    "reachable": true
  },
  "steroid_history": {
    "type_hint": "risk_factor",
    "sources": [
      "medication",
      "symptom_chip"
    ],
    "usage": {
      "req": 2,
      "sup": 5,
      "con": 2,
      "temporal": 0,
      "tests": 0
    },
    "reachable": true
  },
  "sti_history": {
    "type_hint": "symptom",
    "sources": [
      "symptom_chip"
    ],
    "usage": {
      "req": 0,
      "sup": 6,
      "con": 1,
      "temporal": 0,
      "tests": 0
    },
    "reachable": true
  },
  "stress_history": {
    "type_hint": "symptom",
    "sources": [
      "dictionary",
      "symptom_chip"
    ],
    "usage": {
      "req": 0,
      "sup": 8,
      "con": 0,
      "temporal": 0,
      "tests": 0
    },
    "reachable": true
  },
  "stringy_mucus": {
    "type_hint": "symptom",
    "sources": [
      "dictionary",
      "free_text",
      "symptom_chip"
    ],
    "usage": {
      "req": 0,
      "sup": 3,
      "con": 0,
      "temporal": 0,
      "tests": 0
    },
    "reachable": true
  },
  "stromal_flecks": {
    "type_hint": "sign",
    "sources": [
      "finding_map"
    ],
    "usage": {
      "req": 1,
      "sup": 0,
      "con": 0,
      "temporal": 0,
      "tests": 0
    },
    "reachable": true
  },
  "stromal_infiltrate": {
    "type_hint": "sign",
    "sources": [
      "exam_text",
      "finding_map"
    ],
    "usage": {
      "req": 0,
      "sup": 4,
      "con": 2,
      "temporal": 0,
      "tests": 4
    },
    "reachable": true
  },
  "stromal_inflammation": {
    "type_hint": "symptom",
    "sources": [
      "dictionary",
      "symptom_chip"
    ],
    "usage": {
      "req": 3,
      "sup": 0,
      "con": 0,
      "temporal": 0,
      "tests": 0
    },
    "reachable": true
  },
  "stromal_lipid_deposit": {
    "type_hint": "sign",
    "sources": [
      "finding_map"
    ],
    "usage": {
      "req": 1,
      "sup": 0,
      "con": 0,
      "temporal": 0,
      "tests": 0
    },
    "reachable": true
  },
  "stromal_opacity": {
    "type_hint": "unknown",
    "sources": [],
    "usage": {
      "req": 0,
      "sup": 0,
      "con": 0,
      "temporal": 0,
      "tests": 1
    },
    "reachable": false
  },
  "stuck_on_lid_lesion": {
    "type_hint": "sign",
    "sources": [
      "finding_map"
    ],
    "usage": {
      "req": 1,
      "sup": 0,
      "con": 0,
      "temporal": 0,
      "tests": 0
    },
    "reachable": true
  },
  "sub_rpe_infiltrates": {
    "type_hint": "sign",
    "sources": [
      "finding_map"
    ],
    "usage": {
      "req": 0,
      "sup": 1,
      "con": 0,
      "temporal": 0,
      "tests": 0
    },
    "reachable": true
  },
  "subacute": {
    "type_hint": "derived_measurement_or_history",
    "sources": [
      "engine_derived",
      "temporal"
    ],
    "usage": {
      "req": 0,
      "sup": 0,
      "con": 0,
      "temporal": 151,
      "tests": 0
    },
    "reachable": true
  },
  "subconjunctival_hemorrhage": {
    "type_hint": "sign",
    "sources": [
      "finding_map"
    ],
    "usage": {
      "req": 0,
      "sup": 2,
      "con": 0,
      "temporal": 0,
      "tests": 0
    },
    "reachable": true
  },
  "subepithelial_haze": {
    "type_hint": "sign",
    "sources": [
      "finding_map"
    ],
    "usage": {
      "req": 1,
      "sup": 0,
      "con": 0,
      "temporal": 0,
      "tests": 0
    },
    "reachable": true
  },
  "subepithelial_infiltrates": {
    "type_hint": "sign",
    "sources": [
      "finding_map"
    ],
    "usage": {
      "req": 1,
      "sup": 0,
      "con": 0,
      "temporal": 0,
      "tests": 0
    },
    "reachable": true
  },
  "subepithelial_nodules": {
    "type_hint": "sign",
    "sources": [
      "dictionary",
      "finding_map"
    ],
    "usage": {
      "req": 2,
      "sup": 0,
      "con": 0,
      "temporal": 0,
      "tests": 0
    },
    "reachable": true
  },
  "subluxation": {
    "type_hint": "sign",
    "sources": [
      "finding_map"
    ],
    "usage": {
      "req": 0,
      "sup": 0,
      "con": 0,
      "temporal": 0,
      "tests": 1
    },
    "reachable": true
  },
  "subretinal_fluid": {
    "type_hint": "sign",
    "sources": [
      "finding_map"
    ],
    "usage": {
      "req": 3,
      "sup": 12,
      "con": 1,
      "temporal": 0,
      "tests": 4
    },
    "reachable": true
  },
  "subretinal_hemorrhage_cnv": {
    "type_hint": "sign",
    "sources": [
      "exam_text",
      "finding_map"
    ],
    "usage": {
      "req": 2,
      "sup": 3,
      "con": 0,
      "temporal": 0,
      "tests": 0
    },
    "reachable": true
  },
  "subretinal_tracks": {
    "type_hint": "sign",
    "sources": [
      "finding_map"
    ],
    "usage": {
      "req": 1,
      "sup": 0,
      "con": 0,
      "temporal": 0,
      "tests": 0
    },
    "reachable": true
  },
  "subretinal_worm": {
    "type_hint": "sign",
    "sources": [
      "finding_map"
    ],
    "usage": {
      "req": 1,
      "sup": 0,
      "con": 0,
      "temporal": 0,
      "tests": 0
    },
    "reachable": true
  },
  "sudden_floaters": {
    "type_hint": "sign",
    "sources": [
      "dictionary",
      "finding_map",
      "symptom_chip"
    ],
    "usage": {
      "req": 1,
      "sup": 5,
      "con": 1,
      "temporal": 0,
      "tests": 0
    },
    "reachable": true
  },
  "sudden_lid_lip_swelling": {
    "type_hint": "symptom",
    "sources": [
      "symptom_chip"
    ],
    "usage": {
      "req": 1,
      "sup": 0,
      "con": 0,
      "temporal": 0,
      "tests": 0
    },
    "reachable": true
  },
  "sudden_onset": {
    "type_hint": "derived_measurement_or_history",
    "sources": [
      "engine_derived",
      "finding_map",
      "free_text"
    ],
    "usage": {
      "req": 2,
      "sup": 42,
      "con": 99,
      "temporal": 8,
      "tests": 0
    },
    "reachable": true
  },
  "sudden_severe_headache": {
    "type_hint": "symptom",
    "sources": [
      "symptom_chip"
    ],
    "usage": {
      "req": 1,
      "sup": 0,
      "con": 0,
      "temporal": 0,
      "tests": 0
    },
    "reachable": true
  },
  "sudden_vision_loss": {
    "type_hint": "sign",
    "sources": [
      "dictionary",
      "finding_map",
      "symptom_chip"
    ],
    "usage": {
      "req": 3,
      "sup": 9,
      "con": 127,
      "temporal": 0,
      "tests": 0
    },
    "reachable": true
  },
  "sunflower_cataract": {
    "type_hint": "sign",
    "sources": [
      "finding_map"
    ],
    "usage": {
      "req": 1,
      "sup": 0,
      "con": 0,
      "temporal": 0,
      "tests": 1
    },
    "reachable": true
  },
  "superior_arcuate_staining": {
    "type_hint": "sign",
    "sources": [
      "finding_map"
    ],
    "usage": {
      "req": 1,
      "sup": 0,
      "con": 0,
      "temporal": 0,
      "tests": 0
    },
    "reachable": true
  },
  "superior_oblique_defect": {
    "type_hint": "unknown",
    "sources": [],
    "usage": {
      "req": 0,
      "sup": 0,
      "con": 0,
      "temporal": 0,
      "tests": 1
    },
    "reachable": false
  },
  "superior_segmental_hypoplasia": {
    "type_hint": "sign",
    "sources": [
      "finding_map"
    ],
    "usage": {
      "req": 1,
      "sup": 0,
      "con": 0,
      "temporal": 0,
      "tests": 0
    },
    "reachable": true
  },
  "suppression": {
    "type_hint": "derived_measurement_or_history",
    "sources": [
      "dictionary",
      "engine_derived",
      "symptom_chip"
    ],
    "usage": {
      "req": 0,
      "sup": 15,
      "con": 0,
      "temporal": 0,
      "tests": 0
    },
    "reachable": true
  },
  "suprachoroidal_hemorrhage": {
    "type_hint": "sign",
    "sources": [
      "finding_map"
    ],
    "usage": {
      "req": 1,
      "sup": 0,
      "con": 0,
      "temporal": 0,
      "tests": 0
    },
    "reachable": true
  },
  "sutural_cataract": {
    "type_hint": "sign",
    "sources": [
      "finding_map"
    ],
    "usage": {
      "req": 1,
      "sup": 0,
      "con": 0,
      "temporal": 0,
      "tests": 1
    },
    "reachable": true
  },
  "symblepharon": {
    "type_hint": "sign",
    "sources": [
      "finding_map"
    ],
    "usage": {
      "req": 1,
      "sup": 1,
      "con": 0,
      "temporal": 0,
      "tests": 1
    },
    "reachable": true
  },
  "synchysis_scintillans": {
    "type_hint": "sign",
    "sources": [
      "finding_map"
    ],
    "usage": {
      "req": 1,
      "sup": 0,
      "con": 0,
      "temporal": 0,
      "tests": 0
    },
    "reachable": true
  },
  "synechiae": {
    "type_hint": "sign",
    "sources": [
      "finding_map"
    ],
    "usage": {
      "req": 1,
      "sup": 3,
      "con": 2,
      "temporal": 0,
      "tests": 0
    },
    "reachable": true
  },
  "syringing_block": {
    "type_hint": "unknown",
    "sources": [],
    "usage": {
      "req": 0,
      "sup": 0,
      "con": 0,
      "temporal": 0,
      "tests": 1
    },
    "reachable": false
  },
  "syringing_patent": {
    "type_hint": "sign",
    "sources": [
      "finding_map"
    ],
    "usage": {
      "req": 1,
      "sup": 1,
      "con": 1,
      "temporal": 0,
      "tests": 0
    },
    "reachable": true
  },
  "syringing_regurg_opposite": {
    "type_hint": "sign",
    "sources": [
      "finding_map"
    ],
    "usage": {
      "req": 1,
      "sup": 1,
      "con": 1,
      "temporal": 0,
      "tests": 0
    },
    "reachable": true
  },
  "syringing_regurg_same": {
    "type_hint": "sign",
    "sources": [
      "finding_map"
    ],
    "usage": {
      "req": 1,
      "sup": 0,
      "con": 1,
      "temporal": 0,
      "tests": 0
    },
    "reachable": true
  },
  "systemic_infection_history": {
    "type_hint": "symptom",
    "sources": [
      "symptom_chip"
    ],
    "usage": {
      "req": 1,
      "sup": 2,
      "con": 1,
      "temporal": 0,
      "tests": 0
    },
    "reachable": true
  },
  "tadpole_pupil": {
    "type_hint": "symptom",
    "sources": [
      "symptom_chip"
    ],
    "usage": {
      "req": 1,
      "sup": 0,
      "con": 0,
      "temporal": 0,
      "tests": 0
    },
    "reachable": true
  },
  "tamoxifen_use": {
    "type_hint": "symptom",
    "sources": [
      "symptom_chip"
    ],
    "usage": {
      "req": 0,
      "sup": 1,
      "con": 1,
      "temporal": 0,
      "tests": 0
    },
    "reachable": true
  },
  "tb_history": {
    "type_hint": "symptom",
    "sources": [
      "symptom_chip"
    ],
    "usage": {
      "req": 0,
      "sup": 5,
      "con": 0,
      "temporal": 0,
      "tests": 0
    },
    "reachable": true
  },
  "tbut_reduced_10s": {
    "type_hint": "sign",
    "sources": [
      "finding_map"
    ],
    "usage": {
      "req": 0,
      "sup": 0,
      "con": 0,
      "temporal": 0,
      "tests": 0
    },
    "reachable": true
  },
  "tbut_severely_reduced_5s": {
    "type_hint": "sign",
    "sources": [
      "finding_map"
    ],
    "usage": {
      "req": 0,
      "sup": 0,
      "con": 0,
      "temporal": 0,
      "tests": 0
    },
    "reachable": true
  },
  "tear_film_debris": {
    "type_hint": "sign",
    "sources": [
      "finding_map"
    ],
    "usage": {
      "req": 0,
      "sup": 0,
      "con": 0,
      "temporal": 0,
      "tests": 0
    },
    "reachable": true
  },
  "tear_film_foamy": {
    "type_hint": "sign",
    "sources": [
      "finding_map"
    ],
    "usage": {
      "req": 0,
      "sup": 0,
      "con": 0,
      "temporal": 0,
      "tests": 0
    },
    "reachable": true
  },
  "tear_film_instability": {
    "type_hint": "derived_measurement_or_history",
    "sources": [
      "engine_derived"
    ],
    "usage": {
      "req": 0,
      "sup": 0,
      "con": 0,
      "temporal": 0,
      "tests": 1
    },
    "reachable": true
  },
  "tear_meniscus_absent": {
    "type_hint": "sign",
    "sources": [
      "finding_map"
    ],
    "usage": {
      "req": 0,
      "sup": 0,
      "con": 0,
      "temporal": 0,
      "tests": 0
    },
    "reachable": true
  },
  "tear_meniscus_low": {
    "type_hint": "sign",
    "sources": [
      "finding_map"
    ],
    "usage": {
      "req": 0,
      "sup": 0,
      "con": 0,
      "temporal": 0,
      "tests": 1
    },
    "reachable": true
  },
  "tears_when_eating": {
    "type_hint": "symptom",
    "sources": [
      "symptom_chip"
    ],
    "usage": {
      "req": 1,
      "sup": 0,
      "con": 0,
      "temporal": 0,
      "tests": 0
    },
    "reachable": true
  },
  "temporal_dark_crescent": {
    "type_hint": "symptom",
    "sources": [
      "symptom_chip"
    ],
    "usage": {
      "req": 1,
      "sup": 0,
      "con": 0,
      "temporal": 0,
      "tests": 0
    },
    "reachable": true
  },
  "temporal_disc_pallor": {
    "type_hint": "sign",
    "sources": [
      "finding_map"
    ],
    "usage": {
      "req": 1,
      "sup": 0,
      "con": 0,
      "temporal": 0,
      "tests": 0
    },
    "reachable": true
  },
  "temporal_field_loss": {
    "type_hint": "symptom",
    "sources": [
      "dictionary",
      "symptom_chip"
    ],
    "usage": {
      "req": 3,
      "sup": 4,
      "con": 2,
      "temporal": 0,
      "tests": 0
    },
    "reachable": true
  },
  "temporal_fullness": {
    "type_hint": "sign",
    "sources": [
      "finding_map"
    ],
    "usage": {
      "req": 1,
      "sup": 0,
      "con": 0,
      "temporal": 0,
      "tests": 0
    },
    "reachable": true
  },
  "tenderness": {
    "type_hint": "sign",
    "sources": [
      "dictionary",
      "finding_map",
      "symptom_chip"
    ],
    "usage": {
      "req": 1,
      "sup": 13,
      "con": 9,
      "temporal": 0,
      "tests": 0
    },
    "reachable": true
  },
  "tense_orbit": {
    "type_hint": "sign",
    "sources": [
      "finding_map"
    ],
    "usage": {
      "req": 1,
      "sup": 0,
      "con": 0,
      "temporal": 0,
      "tests": 0
    },
    "reachable": true
  },
  "thin_cornea": {
    "type_hint": "derived_measurement_or_history",
    "sources": [
      "engine_derived"
    ],
    "usage": {
      "req": 0,
      "sup": 3,
      "con": 0,
      "temporal": 0,
      "tests": 1
    },
    "reachable": true
  },
  "three_nine_staining": {
    "type_hint": "sign",
    "sources": [
      "finding_map"
    ],
    "usage": {
      "req": 1,
      "sup": 0,
      "con": 0,
      "temporal": 0,
      "tests": 0
    },
    "reachable": true
  },
  "thyroid_function_tests": {
    "type_hint": "unknown",
    "sources": [],
    "usage": {
      "req": 0,
      "sup": 0,
      "con": 0,
      "temporal": 0,
      "tests": 1
    },
    "reachable": false
  },
  "thyroid_history": {
    "type_hint": "derived_measurement_or_history",
    "sources": [
      "engine_derived"
    ],
    "usage": {
      "req": 1,
      "sup": 3,
      "con": 5,
      "temporal": 0,
      "tests": 0
    },
    "reachable": true
  },
  "tilted_disc": {
    "type_hint": "sign",
    "sources": [
      "finding_map"
    ],
    "usage": {
      "req": 1,
      "sup": 0,
      "con": 0,
      "temporal": 0,
      "tests": 0
    },
    "reachable": true
  },
  "topical_anaesthetic_abuse": {
    "type_hint": "symptom",
    "sources": [
      "symptom_chip"
    ],
    "usage": {
      "req": 0,
      "sup": 1,
      "con": 0,
      "temporal": 0,
      "tests": 0
    },
    "reachable": true
  },
  "topiramate_use": {
    "type_hint": "symptom",
    "sources": [
      "symptom_chip"
    ],
    "usage": {
      "req": 0,
      "sup": 2,
      "con": 1,
      "temporal": 0,
      "tests": 0
    },
    "reachable": true
  },
  "topography_abnormal": {
    "type_hint": "unknown",
    "sources": [],
    "usage": {
      "req": 0,
      "sup": 0,
      "con": 0,
      "temporal": 0,
      "tests": 1
    },
    "reachable": false
  },
  "topography_pattern": {
    "type_hint": "unknown",
    "sources": [],
    "usage": {
      "req": 0,
      "sup": 0,
      "con": 0,
      "temporal": 0,
      "tests": 1
    },
    "reachable": false
  },
  "torpedo_lesion": {
    "type_hint": "sign",
    "sources": [
      "finding_map"
    ],
    "usage": {
      "req": 1,
      "sup": 0,
      "con": 0,
      "temporal": 0,
      "tests": 1
    },
    "reachable": true
  },
  "toxic_optic_risk": {
    "type_hint": "risk_factor",
    "sources": [
      "medication"
    ],
    "usage": {
      "req": 1,
      "sup": 0,
      "con": 0,
      "temporal": 0,
      "tests": 1
    },
    "reachable": true
  },
  "tractional_detachment": {
    "type_hint": "sign",
    "sources": [
      "finding_map"
    ],
    "usage": {
      "req": 1,
      "sup": 0,
      "con": 0,
      "temporal": 0,
      "tests": 0
    },
    "reachable": true
  },
  "transient_vision_loss": {
    "type_hint": "symptom",
    "sources": [
      "dictionary",
      "free_text",
      "symptom_chip"
    ],
    "usage": {
      "req": 1,
      "sup": 10,
      "con": 1,
      "temporal": 0,
      "tests": 0
    },
    "reachable": true
  },
  "transillumination_defects": {
    "type_hint": "sign",
    "sources": [
      "finding_map"
    ],
    "usage": {
      "req": 0,
      "sup": 4,
      "con": 0,
      "temporal": 0,
      "tests": 1
    },
    "reachable": true
  },
  "translucent_lid_cyst": {
    "type_hint": "sign",
    "sources": [
      "finding_map"
    ],
    "usage": {
      "req": 1,
      "sup": 0,
      "con": 0,
      "temporal": 0,
      "tests": 0
    },
    "reachable": true
  },
  "trauma_history": {
    "type_hint": "derived_measurement_or_history",
    "sources": [
      "dictionary",
      "engine_derived",
      "exam_text",
      "finding_map"
    ],
    "usage": {
      "req": 6,
      "sup": 23,
      "con": 4,
      "temporal": 0,
      "tests": 0
    },
    "reachable": true
  },
  "trichiasis": {
    "type_hint": "sign",
    "sources": [
      "finding_map"
    ],
    "usage": {
      "req": 1,
      "sup": 1,
      "con": 0,
      "temporal": 0,
      "tests": 0
    },
    "reachable": true
  },
  "trichomegaly": {
    "type_hint": "sign",
    "sources": [
      "finding_map"
    ],
    "usage": {
      "req": 1,
      "sup": 0,
      "con": 0,
      "temporal": 0,
      "tests": 0
    },
    "reachable": true
  },
  "tube_exposure": {
    "type_hint": "sign",
    "sources": [
      "finding_map"
    ],
    "usage": {
      "req": 1,
      "sup": 0,
      "con": 0,
      "temporal": 0,
      "tests": 0
    },
    "reachable": true
  },
  "tunnel_vision": {
    "type_hint": "symptom",
    "sources": [
      "dictionary",
      "free_text",
      "symptom_chip"
    ],
    "usage": {
      "req": 0,
      "sup": 5,
      "con": 2,
      "temporal": 0,
      "tests": 0
    },
    "reachable": true
  },
  "under_35_age": {
    "type_hint": "derived_measurement_or_history",
    "sources": [
      "engine_derived"
    ],
    "usage": {
      "req": 0,
      "sup": 0,
      "con": 1,
      "temporal": 0,
      "tests": 0
    },
    "reachable": true
  },
  "under_40_age": {
    "type_hint": "derived_measurement_or_history",
    "sources": [
      "engine_derived"
    ],
    "usage": {
      "req": 4,
      "sup": 14,
      "con": 2,
      "temporal": 0,
      "tests": 0
    },
    "reachable": true
  },
  "under_50_age": {
    "type_hint": "derived_measurement_or_history",
    "sources": [
      "engine_derived"
    ],
    "usage": {
      "req": 0,
      "sup": 0,
      "con": 2,
      "temporal": 0,
      "tests": 0
    },
    "reachable": true
  },
  "unequal_refractive_error": {
    "type_hint": "derived_measurement_or_history",
    "sources": [
      "dictionary",
      "engine_derived"
    ],
    "usage": {
      "req": 4,
      "sup": 3,
      "con": 2,
      "temporal": 0,
      "tests": 0
    },
    "reachable": true
  },
  "unequal_vision": {
    "type_hint": "symptom",
    "sources": [
      "dictionary",
      "symptom_chip"
    ],
    "usage": {
      "req": 1,
      "sup": 15,
      "con": 2,
      "temporal": 0,
      "tests": 0
    },
    "reachable": true
  },
  "upbeat_nystagmus": {
    "type_hint": "symptom",
    "sources": [
      "symptom_chip"
    ],
    "usage": {
      "req": 1,
      "sup": 0,
      "con": 0,
      "temporal": 0,
      "tests": 0
    },
    "reachable": true
  },
  "uv_exposure": {
    "type_hint": "symptom",
    "sources": [
      "symptom_chip"
    ],
    "usage": {
      "req": 1,
      "sup": 0,
      "con": 0,
      "temporal": 0,
      "tests": 0
    },
    "reachable": true
  },
  "uveitis_history": {
    "type_hint": "derived_measurement_or_history",
    "sources": [
      "dictionary",
      "engine_derived"
    ],
    "usage": {
      "req": 0,
      "sup": 15,
      "con": 1,
      "temporal": 0,
      "tests": 0
    },
    "reachable": true
  },
  "v_pattern": {
    "type_hint": "symptom",
    "sources": [
      "symptom_chip"
    ],
    "usage": {
      "req": 1,
      "sup": 1,
      "con": 2,
      "temporal": 0,
      "tests": 0
    },
    "reachable": true
  },
  "variable": {
    "type_hint": "derived_measurement_or_history",
    "sources": [
      "engine_derived"
    ],
    "usage": {
      "req": 0,
      "sup": 0,
      "con": 0,
      "temporal": 11,
      "tests": 0
    },
    "reachable": true
  },
  "variable_blur": {
    "type_hint": "symptom",
    "sources": [
      "dictionary",
      "symptom_chip"
    ],
    "usage": {
      "req": 1,
      "sup": 5,
      "con": 0,
      "temporal": 0,
      "tests": 0
    },
    "reachable": true
  },
  "varifocal_difficulty": {
    "type_hint": "symptom",
    "sources": [
      "symptom_chip"
    ],
    "usage": {
      "req": 1,
      "sup": 0,
      "con": 0,
      "temporal": 0,
      "tests": 0
    },
    "reachable": true
  },
  "vascular_ingrowth": {
    "type_hint": "unknown",
    "sources": [],
    "usage": {
      "req": 0,
      "sup": 0,
      "con": 0,
      "temporal": 0,
      "tests": 1
    },
    "reachable": false
  },
  "vascular_insufficiency": {
    "type_hint": "unknown",
    "sources": [],
    "usage": {
      "req": 0,
      "sup": 0,
      "con": 0,
      "temporal": 0,
      "tests": 1
    },
    "reachable": false
  },
  "vasoproliferative_mass": {
    "type_hint": "sign",
    "sources": [
      "finding_map"
    ],
    "usage": {
      "req": 1,
      "sup": 0,
      "con": 0,
      "temporal": 0,
      "tests": 0
    },
    "reachable": true
  },
  "vegetative_trauma_history": {
    "type_hint": "symptom",
    "sources": [
      "symptom_chip"
    ],
    "usage": {
      "req": 1,
      "sup": 3,
      "con": 1,
      "temporal": 0,
      "tests": 0
    },
    "reachable": true
  },
  "venous_beading": {
    "type_hint": "sign",
    "sources": [
      "exam_text",
      "finding_map"
    ],
    "usage": {
      "req": 0,
      "sup": 0,
      "con": 0,
      "temporal": 0,
      "tests": 0
    },
    "reachable": true
  },
  "venous_looping": {
    "type_hint": "sign",
    "sources": [
      "finding_map"
    ],
    "usage": {
      "req": 0,
      "sup": 0,
      "con": 0,
      "temporal": 0,
      "tests": 0
    },
    "reachable": true
  },
  "venous_sausaging": {
    "type_hint": "sign",
    "sources": [
      "finding_map"
    ],
    "usage": {
      "req": 1,
      "sup": 0,
      "con": 0,
      "temporal": 0,
      "tests": 0
    },
    "reachable": true
  },
  "vertical_diplopia": {
    "type_hint": "symptom",
    "sources": [
      "dictionary",
      "symptom_chip"
    ],
    "usage": {
      "req": 7,
      "sup": 8,
      "con": 3,
      "temporal": 0,
      "tests": 0
    },
    "reachable": true
  },
  "vertical_eye_drift": {
    "type_hint": "symptom",
    "sources": [
      "symptom_chip"
    ],
    "usage": {
      "req": 1,
      "sup": 1,
      "con": 0,
      "temporal": 0,
      "tests": 0
    },
    "reachable": true
  },
  "vertical_gaze_palsy": {
    "type_hint": "symptom",
    "sources": [
      "symptom_chip"
    ],
    "usage": {
      "req": 1,
      "sup": 0,
      "con": 0,
      "temporal": 0,
      "tests": 0
    },
    "reachable": true
  },
  "vertigo": {
    "type_hint": "symptom",
    "sources": [
      "symptom_chip"
    ],
    "usage": {
      "req": 2,
      "sup": 1,
      "con": 1,
      "temporal": 0,
      "tests": 0
    },
    "reachable": true
  },
  "very_high_iop": {
    "type_hint": "derived_measurement_or_history",
    "sources": [
      "engine_derived"
    ],
    "usage": {
      "req": 0,
      "sup": 0,
      "con": 3,
      "temporal": 0,
      "tests": 17
    },
    "reachable": true
  },
  "vestibuloauditory_symptoms": {
    "type_hint": "symptom",
    "sources": [
      "symptom_chip"
    ],
    "usage": {
      "req": 1,
      "sup": 0,
      "con": 0,
      "temporal": 0,
      "tests": 0
    },
    "reachable": true
  },
  "vigabatrin_use": {
    "type_hint": "symptom",
    "sources": [
      "symptom_chip"
    ],
    "usage": {
      "req": 1,
      "sup": 0,
      "con": 0,
      "temporal": 0,
      "tests": 0
    },
    "reachable": true
  },
  "violaceous_lid_nodule": {
    "type_hint": "sign",
    "sources": [
      "finding_map"
    ],
    "usage": {
      "req": 1,
      "sup": 0,
      "con": 0,
      "temporal": 0,
      "tests": 0
    },
    "reachable": true
  },
  "vision_hazy": {
    "type_hint": "sign",
    "sources": [
      "dictionary",
      "finding_map",
      "symptom_chip"
    ],
    "usage": {
      "req": 0,
      "sup": 16,
      "con": 2,
      "temporal": 0,
      "tests": 0
    },
    "reachable": true
  },
  "visual_disturbance": {
    "type_hint": "symptom",
    "sources": [
      "dictionary",
      "symptom_chip"
    ],
    "usage": {
      "req": 0,
      "sup": 12,
      "con": 0,
      "temporal": 0,
      "tests": 0
    },
    "reachable": true
  },
  "visual_field_defect": {
    "type_hint": "derived_measurement_or_history",
    "sources": [
      "engine_derived"
    ],
    "usage": {
      "req": 0,
      "sup": 0,
      "con": 0,
      "temporal": 0,
      "tests": 9
    },
    "reachable": true
  },
  "visual_field_localization": {
    "type_hint": "unknown",
    "sources": [],
    "usage": {
      "req": 0,
      "sup": 0,
      "con": 0,
      "temporal": 0,
      "tests": 1
    },
    "reachable": false
  },
  "visual_field_test": {
    "type_hint": "unknown",
    "sources": [],
    "usage": {
      "req": 0,
      "sup": 0,
      "con": 0,
      "temporal": 0,
      "tests": 1
    },
    "reachable": false
  },
  "visual_motion_sensitivity": {
    "type_hint": "symptom",
    "sources": [
      "symptom_chip"
    ],
    "usage": {
      "req": 1,
      "sup": 1,
      "con": 0,
      "temporal": 0,
      "tests": 0
    },
    "reachable": true
  },
  "visual_static": {
    "type_hint": "symptom",
    "sources": [
      "symptom_chip"
    ],
    "usage": {
      "req": 1,
      "sup": 0,
      "con": 0,
      "temporal": 0,
      "tests": 0
    },
    "reachable": true
  },
  "visuospatial_difficulty": {
    "type_hint": "symptom",
    "sources": [
      "symptom_chip"
    ],
    "usage": {
      "req": 1,
      "sup": 0,
      "con": 0,
      "temporal": 0,
      "tests": 0
    },
    "reachable": true
  },
  "vitreous_base_avulsion": {
    "type_hint": "sign",
    "sources": [
      "finding_map"
    ],
    "usage": {
      "req": 1,
      "sup": 1,
      "con": 0,
      "temporal": 0,
      "tests": 0
    },
    "reachable": true
  },
  "vitreous_cells": {
    "type_hint": "sign",
    "sources": [
      "exam_text",
      "finding_map"
    ],
    "usage": {
      "req": 6,
      "sup": 23,
      "con": 6,
      "temporal": 0,
      "tests": 4
    },
    "reachable": true
  },
  "vitreous_hemorrhage": {
    "type_hint": "sign",
    "sources": [
      "exam_text",
      "finding_map"
    ],
    "usage": {
      "req": 3,
      "sup": 8,
      "con": 0,
      "temporal": 0,
      "tests": 0
    },
    "reachable": true
  },
  "vitreous_in_ac": {
    "type_hint": "sign",
    "sources": [
      "finding_map"
    ],
    "usage": {
      "req": 1,
      "sup": 1,
      "con": 0,
      "temporal": 0,
      "tests": 1
    },
    "reachable": true
  },
  "vitreous_membranes": {
    "type_hint": "sign",
    "sources": [
      "finding_map"
    ],
    "usage": {
      "req": 1,
      "sup": 0,
      "con": 0,
      "temporal": 0,
      "tests": 0
    },
    "reachable": true
  },
  "vitreous_opacity": {
    "type_hint": "sign",
    "sources": [
      "finding_map"
    ],
    "usage": {
      "req": 1,
      "sup": 2,
      "con": 0,
      "temporal": 0,
      "tests": 2
    },
    "reachable": true
  },
  "vitreous_puffballs": {
    "type_hint": "sign",
    "sources": [
      "finding_map"
    ],
    "usage": {
      "req": 2,
      "sup": 0,
      "con": 0,
      "temporal": 0,
      "tests": 0
    },
    "reachable": true
  },
  "vogt_striae": {
    "type_hint": "sign",
    "sources": [
      "finding_map"
    ],
    "usage": {
      "req": 0,
      "sup": 0,
      "con": 0,
      "temporal": 0,
      "tests": 0
    },
    "reachable": true
  },
  "voluntary_eye_shaking": {
    "type_hint": "symptom",
    "sources": [
      "symptom_chip"
    ],
    "usage": {
      "req": 1,
      "sup": 0,
      "con": 0,
      "temporal": 0,
      "tests": 0
    },
    "reachable": true
  },
  "vomiting": {
    "type_hint": "symptom",
    "sources": [
      "dictionary",
      "free_text",
      "symptom_chip"
    ],
    "usage": {
      "req": 0,
      "sup": 22,
      "con": 1,
      "temporal": 0,
      "tests": 0
    },
    "reachable": true
  },
  "watering": {
    "type_hint": "sign",
    "sources": [
      "dictionary",
      "finding_map",
      "free_text",
      "symptom_chip"
    ],
    "usage": {
      "req": 6,
      "sup": 76,
      "con": 3,
      "temporal": 0,
      "tests": 0
    },
    "reachable": true
  },
  "watery_discharge": {
    "type_hint": "symptom",
    "sources": [
      "dictionary",
      "symptom_chip"
    ],
    "usage": {
      "req": 1,
      "sup": 6,
      "con": 2,
      "temporal": 0,
      "tests": 0
    },
    "reachable": true
  },
  "white_cataract": {
    "type_hint": "sign",
    "sources": [
      "finding_map"
    ],
    "usage": {
      "req": 4,
      "sup": 2,
      "con": 0,
      "temporal": 0,
      "tests": 3
    },
    "reachable": true
  },
  "white_without_pressure": {
    "type_hint": "sign",
    "sources": [
      "finding_map"
    ],
    "usage": {
      "req": 1,
      "sup": 0,
      "con": 0,
      "temporal": 0,
      "tests": 0
    },
    "reachable": true
  },
  "worse_distance": {
    "type_hint": "symptom",
    "sources": [
      "dictionary",
      "symptom_chip"
    ],
    "usage": {
      "req": 0,
      "sup": 6,
      "con": 0,
      "temporal": 0,
      "tests": 0
    },
    "reachable": true
  },
  "worse_evening": {
    "type_hint": "symptom",
    "sources": [
      "dictionary",
      "free_text",
      "symptom_chip"
    ],
    "usage": {
      "req": 1,
      "sup": 21,
      "con": 8,
      "temporal": 0,
      "tests": 0
    },
    "reachable": true
  },
  "wreath_pattern_infiltrate": {
    "type_hint": "sign",
    "sources": [
      "finding_map"
    ],
    "usage": {
      "req": 1,
      "sup": 0,
      "con": 0,
      "temporal": 0,
      "tests": 0
    },
    "reachable": true
  },
  "xanthelasma_plaque": {
    "type_hint": "sign",
    "sources": [
      "finding_map"
    ],
    "usage": {
      "req": 1,
      "sup": 1,
      "con": 0,
      "temporal": 0,
      "tests": 1
    },
    "reachable": true
  },
  "yellow_white_arcade_plaques": {
    "type_hint": "sign",
    "sources": [
      "finding_map"
    ],
    "usage": {
      "req": 0,
      "sup": 1,
      "con": 0,
      "temporal": 0,
      "tests": 0
    },
    "reachable": true
  },
  "young_adult_age": {
    "type_hint": "derived_measurement_or_history",
    "sources": [
      "engine_derived"
    ],
    "usage": {
      "req": 2,
      "sup": 30,
      "con": 7,
      "temporal": 0,
      "tests": 0
    },
    "reachable": true
  },
  "young_age": {
    "type_hint": "derived_measurement_or_history",
    "sources": [
      "dictionary",
      "engine_derived"
    ],
    "usage": {
      "req": 0,
      "sup": 66,
      "con": 21,
      "temporal": 0,
      "tests": 0
    },
    "reachable": true
  },
  "zonule_assessment": {
    "type_hint": "unknown",
    "sources": [],
    "usage": {
      "req": 0,
      "sup": 0,
      "con": 0,
      "temporal": 0,
      "tests": 1
    },
    "reachable": false
  }
};

var TOKEN_REGISTRY_STATS = {
  "total": 989,
  "reachable": 906,
  "unreachable_required": [],
  "unreachable_supportive": [],
  "test_label_only": 81,
  "produced_never_consumed": 52
};
