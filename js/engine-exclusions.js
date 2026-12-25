/* ═══════════════════════════════════════════════════════════════ */
/* ENGINE — STAGE 8: EXCLUSION RULES                               */
/*                                                                  */
/* Removes conditions that are clinically incompatible with the     */
/* current presentation: when a condition scores high enough to be  */
/* taken seriously, the things IT rules out come off the list.      */
/*                                                                  */
/* Split out of js/engine.js (2026-08-08). Two reasons, in order:   */
/*                                                                  */
/*  1. This is the only stage of the pipeline that DELETES a        */
/*     clinical possibility, and it did so wrongly — a single stray */
/*     property on Object.prototype turned every lookup below into  */
/*     a match, and a differential of 4 correct conditions came     */
/*     back as 1 unrelated one, with no error raised anywhere       */
/*     (tools/stress/attack.js, attack E7). A stage that can remove */
/*     a diagnosis deserves its own file, its own tests, and to be  */
/*     readable end to end without scrolling through 2,300 lines.   */
/*                                                                  */
/*  2. engine.js was at its complexity cap. Shaving the comments    */
/*     that explain the above until it fit would have been the      */
/*     wrong trade.                                                 */
/*                                                                  */
/* Load order: after knowledge/loader.js (reads KB_EXCLUSION_MAP)   */
/* and before js/engine.js, which calls applyExclusions().          */
/* ═══════════════════════════════════════════════════════════════ */
"use strict";

/* Exclusion strings are snake_case ("acute_angle_closure") while condition
   names are display strings ("Acute Angle Closure Crisis"). Normalise both
   sides before comparing — a raw substring comparison between the two formats
   never matches, so every exclusion rule would silently do nothing. */
function _exclNormName(name) {
  return String(name).toLowerCase()
    .replace(/[^a-z0-9]+/g, "_")
    .replace(/^_+|_+$/g, "");
}

/* ── DEMOTE, NEVER DELETE (second engine audit, 2026-10-27) ──────────
   An exclusion used to REMOVE its targets outright, whatever their own
   evidence. Matching is by name fragment, so the reach was wide: Allergic
   Conjunctivitis "excludes" 24 conditions containing "keratitis" or "uveitis",
   Acute Anterior Uveitis among them. Measured on the real engine, 12 fully
   presented conditions vanished this way — a fourth-nerve palsy scoring 0.81
   was deleted because Convergence Insufficiency scored 0.5.

   A patient can have two things at once; that is what the problem-foci view
   is for. So an exclusion now says what its author meant — "if A is the
   explanation, B is LESS LIKELY":
     - the target is DEMOTED (score × exclusion_demote_factor) and labelled
       with the condition that argued against it, never removed;
     - only a condition that is BETTER supported than the target can argue
       against it — a weaker one is not the leading explanation;
     - a target with ALL its required findings present is established and is
       not touched — exclusions prune speculative candidates only;
     - urgent conditions are never touched (unchanged). */
function applyExclusions(results, tokens) {
  /* Condition names that scored high enough for their exclusions to apply.

     Object.create(null), not {}. This map is keyed by condition NAME —
     clinician-authored conditions included — and is read below with `for...in`
     and a lookup into KB_EXCLUSION_MAP. With a plain object, every property of
     Object.prototype answered both. One stray global (`Object.prototype.x =
     "yes"` — a sloppy script, a polyfill, a browser extension) made
     KB_EXCLUSION_MAP[anything] return "yes"; the loop below then read that
     string's CHARACTERS as exclusion names and struck out every condition
     whose name contained the letter "e".

     Same clinical input, different differential, nothing thrown, nothing
     logged. See kbMap() in knowledge/loader.js for the same fix applied to
     the knowledge indexes. */
  var highScorers = Object.create(null);
  for (var i = 0; i < results.length; i++) {
    if (results[i].score >= scoreThreshold("exclusion_high_scorer", 0.5)) {
      highScorers[results[i].name] = results[i].score;
    }
  }
  var demote = scoreThreshold("exclusion_demote_factor", 0.5);

  /* Decide every demotion against the ORIGINAL scores first, then apply —
     so the outcome cannot depend on the order the results arrived in. */
  var decided = [];
  for (var k = 0; k < results.length; k++) {
    var r = results[k];
    /* SAFETY: urgent conditions are never touched by exclusion logic.
       A high-scoring chronic condition must not hide an emergency from the
       differential. Red flags stay visible; the clinician decides. */
    if (r.urgent) continue;
    /* A condition whose required findings are ALL present is established on
       its own evidence: exclusions prune speculative candidates, they do not
       overrule one. Halving a complete fourth-nerve palsy (0.82) because
       Convergence Insufficiency scored 0.87 still pushed it off the shown list
       — that is suppression by a different route. Two established conditions
       are two problems, ranked by their evidence. */
    if (r._scoreDetail && r._scoreDetail.reqMissing === 0 && r._scoreDetail.reqMatched > 0) continue;

    var rNorm = _exclNormName(r.name);
    var by = null, byScore = -1;

    for (var condName in highScorers) {
      if (condName === r.name) continue;   /* a condition never excludes itself */
      /* Only a better-supported condition can argue against this one. */
      if (!(highScorers[condName] > r.score)) continue;

      /* Array.isArray, not truthiness. An exclusion rule is a LIST of
         condition names; anything else reaching here is not a rule and must
         not be indexed into as though it were. */
      var exclusions = (typeof KB_EXCLUSION_MAP !== "undefined")
        ? KB_EXCLUSION_MAP[condName] : null;
      if (!Array.isArray(exclusions)) continue;

      for (var ei = 0; ei < exclusions.length; ei++) {
        /* Normalised substring match: "acute_angle_closure" matches
           "acute_angle_closure_crisis".

           An entry that normalises to nothing ("", " ", "-") is skipped: every
           name contains the empty string, so one such entry would have caught
           EVERY non-urgent condition (second full audit, 2026-10-27). */
        var exNorm = _exclNormName(exclusions[ei]);
        if (!exNorm) continue;
        if (rNorm.indexOf(exNorm) >= 0) {
          if (highScorers[condName] > byScore) { by = condName; byScore = highScorers[condName]; }
          break;
        }
      }
    }
    if (by) decided.push({ r: r, by: by });
  }

  /* Once, by the strongest objector — two exclusions do not stack. */
  for (var d = 0; d < decided.length; d++) {
    decided[d].r.score = decided[d].r.score * demote;
    decided[d].r._excludedBy = decided[d].by;
  }
  return results;
}

/* ═══════════════════════════════════════════════════════════════ */
/* STAGE 8a: NORMAL RESULTS ARGUE AGAINST (founder ask, 2026-12-25)  */
/*                                                                  */
/* Until v1.19.70 a normal result changed nothing: open angles on   */
/* gonioscopy left angle-closure glaucoma at 80%, a clear lens left  */
/* nuclear cataract at 68%. Only normal IOP was ever read.           */
/*                                                                  */
/* A rule fires only on what was ENTERED in BOTH eyes and is normal  */
/* in both. An empty box is never normal, and visits made before     */
/* boxes started empty (v1.19.19) are skipped, because their normal  */
/* words were pre-filled, not entered. A condition is lowered only   */
/* where the rule's finding is one it rests on (required or its own  */
/* tests: x NORMAL_RESULT_DEFINING) or supports it (x _SUPPORT), and */
/* only when none of those findings is present anyway. Urgent        */
/* conditions move less and are never taken off; alerts are         */
/* computed separately and do not read this.                         */
/* ═══════════════════════════════════════════════════════════════ */

function _nrTxt(v) { return String(v === null || v === undefined ? "" : v).toLowerCase().trim(); }
/* Normal wording, with negated mentions ("no drusen") taken out first. */
function _nrTextNormal(v, keywords) {
  var t = _nrTxt(v);
  if (!t) return false;
  if (/view|not seen|unable|poor|hazy|limited|ungrad|not done|not assessed|n\/a|\?/.test(t)) return false;
  var stripped = t.replace(/\b(no|nil|without|absent|free of)\s+[a-z\-]+/g, " ");
  for (var i = 0; i < keywords.length; i++) if (stripped.indexOf(keywords[i]) >= 0) return false;
  return /\b(normal|clear|wnl|nad|flat|healthy|pink|quiet|white|preserved|well[- ]?defined|no breaks|attached|intact)\b/.test(t);
}
function _nrGrade0(v) { var t = _nrTxt(v); return t === "0" || t === "0.0" || t === "clear" || t === "none"; }
function _nrBoth(fn) { return fn("od") && fn("os"); }
function _nrEye(V, root, eye) { return V && V[root] && V[root][eye] ? V[root][eye] : null; }

var NORMAL_RESULT_RULES = [
  { id: "lens_clear", label: "a clear lens in both eyes (LOCS 0)", alsoLens: true,
    test: function (V) { return _nrBoth(function (e) { var s = _nrEye(V, "sl", e);
      return !!s && _nrGrade0(s.ns) && _nrGrade0(s.c) && _nrGrade0(s.psc); }); },
    against: ["nuclear_sclerosis_grade_2", "nuclear_sclerosis_grade_3", "nuclear_sclerosis_grade_4", "cortical_opacity",
      "psc_opacity", "white_cataract", "lens_opacity", "morgagnian_cataract", "anterior_polar_opacity",
      "anterior_subcapsular_opacity", "polychromatic_cataract", "snowflake_cataract", "cerulean_opacities",
      "lamellar_cataract", "sutural_cataract", "oil_droplet_cataract", "sunflower_cataract", "atopic_shield_cataract"] },
  { id: "angle_open", label: "open angles on gonioscopy in both eyes",
    test: function (V) { return _nrBoth(function (e) { var g = _nrEye(V, "gon", e); if (!g) return false;
      var seen = 0, ok = true;
      ["s", "n", "i", "t"].forEach(function (q) { var t = _nrTxt(g[q]); if (!t) return; seen++;
        if (!(/\b(open|wide)\b/.test(t) || /^(grade\s*)?[34]$/.test(t)) || /closed|narrow|slit/.test(t)) ok = false; });
      /* All four quadrants graded open, or one summary word for the eye
         ("Open", "Open (Grade 4)", as the Normal button writes). A single
         quadrant's number alone says nothing about the other three. */
      if (seen === 1) { var one = ["s", "n", "i", "t"].map(function (q) { return _nrTxt(g[q]); }).filter(Boolean)[0];
        return ok && /\b(open|wide)\b/.test(one); }
      return ok && seen === 4; }); },
    against: ["narrow_angle", "angle_closure_risk"] },
  { id: "ac_quiet", label: "no cells or flare in either eye",
    test: function (V) { return _nrBoth(function (e) { var s = _nrEye(V, "sl", e);
      return !!s && _nrGrade0(s.cells) && _nrGrade0(s.flare); }); },
    against: ["cells_present", "flare_present", "cells_2", "cells_3", "cells_4", "flare_2", "flare_3", "flare_4"] },
  { id: "cornea_clear", label: "a clear cornea in both eyes",
    test: function (V) { return _nrBoth(function (e) { var s = _nrEye(V, "sl", e);
      return !!s && _nrTextNormal(s.cornea, ["edema", "oedema", "scar", "opacit", "infiltrat", "ulcer", "dendri", "guttat", "neovasc", "thin", "pannus", "keratic", "kp"]); }); },
    against: ["corneal_edema", "corneal_scar", "corneal_opacity", "stromal_infiltrate", "epithelial_defect",
      "dendritic_ulcer", "guttata", "corneal_neovascularization", "corneal_thinning", "pannus", "keratic_precipitates"] },
  { id: "disc_normal", label: "normal discs in both eyes (cup:disc ratio and rim)",
    test: function (V) {
      var hi = (typeof clinThreshold === "function") ? clinThreshold("cd_increased", 0.6) : 0.6;
      var asym = (typeof clinThreshold === "function") ? clinThreshold("cd_asymmetry", 0.2) : 0.2;
      var cd = { od: null, os: null };
      var ok = _nrBoth(function (e) { var f = _nrEye(V, "fun", e); if (!f) return false;
        var x = parseFloat(f.cd_v); if (!(isFinite(x) && x > 0 && x < hi)) return false; cd[e] = x;
        return _nrTextNormal(f.nrr, ["thin", "notch"]); });
      return ok && Math.abs(cd.od - cd.os) <= asym; },
    against: ["increased_cd", "cd_asymmetry", "nrr_thinning"] },
  { id: "macula_normal", label: "a normal macula in both eyes",
    test: function (V) { return _nrBoth(function (e) { var f = _nrEye(V, "fun", e);
      return !!f && _nrTextNormal(f.mac, ["drusen", "edema", "oedema", "hole", "cnv", "cherry", "pucker", "erm", "atrophy", "star", "haem", "hem"]); }); },
    against: ["drusen_medium_63_125_m", "macular_edema_clinical", "macular_hole", "subretinal_hemorrhage_cnv",
      "cherry_red_spot", "erm_macular_pucker", "geographic_atrophy", "macular_star"] },
  { id: "periphery_normal", label: "a flat retina with no breaks in both eyes",
    test: function (V) { return _nrBoth(function (e) { var f = _nrEye(V, "fun", e);
      return !!f && _nrTextNormal(f.periph, ["lattice", "tear", "break", "detach", "hole", "schisis"]); }); },
    against: ["lattice_degeneration", "retinal_break", "retinal_detachment_partial", "retinoschisis"] },
  /* v1.19.78: the other tests the app suggests. Structure and function tests
     (fields, RNFL, colour, Amsler, pupils) only make a disease LESS likely:
     an early defect can be missed, so they carry a milder factor. */
  { id: "tear_normal", label: "a normal tear break-up time in both eyes (10 s or more)",
    test: function (V) { return _nrBoth(function (e) { var s = _nrEye(V, "sl", e); var x = s ? parseFloat(s.but) : NaN;
      return isFinite(x) && x >= ((typeof clinThreshold === "function") ? clinThreshold("tbut_reduced", 10) : 10); }); },
    against: ["TBUT_reduced", "tear_film_instability"] },
  { id: "schirmer_normal", label: "a normal Schirmer test in both eyes (10 mm or more)",
    test: function (V) { return _nrBoth(function (e) { var s = _nrEye(V, "sl", e); var x = s ? parseFloat(s.schirmer) : NaN;
      return isFinite(x) && x >= ((typeof clinThreshold === "function") ? clinThreshold("schirmer_low", 10) : 10); }); },
    against: ["schirmer_low", "reduced_tearing"] },
  { id: "rnfl_normal", label: "a normal RNFL on OCT in both eyes", factor: 0.6,
    test: function (V) { if (!V.inv) return false; var t = (typeof clinThreshold === "function") ? clinThreshold("rnfl_thin", 80) : 80;
      var a = parseFloat(V.inv.oct_rnfl_od), b = parseFloat(V.inv.oct_rnfl_os); return isFinite(a) && isFinite(b) && a >= t && b >= t; },
    against: ["RNFL_thinning"] },
  { id: "field_normal", label: "a normal visual field in both eyes (MD -3 dB or better)", factor: 0.6,
    test: function (V) { if (!V.inv || String(V.inv.vf_md_od || "").trim() === "" || String(V.inv.vf_md_os || "").trim() === "") return false;
      var t = (typeof clinThreshold === "function") ? clinThreshold("vf_md_defect", -3) : -3;
      var a = parseFloat(V.inv.vf_md_od), b = parseFloat(V.inv.vf_md_os); return isFinite(a) && isFinite(b) && a >= t && b >= t; },
    against: ["field_defect", "visual_field_defect"] },
  { id: "colour_normal", label: "normal colour vision", factor: 0.6,
    test: function (V) { return !!(V.neuro && V.neuro.cv && V.neuro.cv.status === "Normal"); },
    against: ["color_vision_loss"] },
  { id: "amsler_normal", label: "a normal Amsler grid", factor: 0.6,
    test: function (V) { return !!(V.neuro && V.neuro.amsler === "Normal"); },
    against: ["distortion", "central_scotoma"] },
  { id: "motility_full", label: "full eye movements (versions and ductions)",
    test: function (V) { return !!(V.mot && V.mot.versions === "Full" && V.mot.ductions === "Full"); },
    against: ["restricted_motility", "limited_abduction", "adduction_deficit"] },
  { id: "cover_ortho", label: "orthophoria on cover test at distance and near",
    test: function (V) { return !!(V.bv && /^ortho/i.test(_nrTxt(V.bv.ct_type_d)) && /^ortho/i.test(_nrTxt(V.bv.ct_type_n))); },
    against: ["exo_near", "eso_near", "exo_distance", "eso_distance", "manifest_squint"] },
  { id: "no_rapd", label: "no relative afferent pupil defect", factor: 0.6,
    test: function (V) { var t = _nrTxt(V.pupil && V.pupil.rapd); return /^(none|nil|no|absent|negative)\b/.test(t); },
    against: ["RAPD_positive"] },
  /* v1.19.82. Accommodation: the engine's own Hofstetter minimum, under 40 only,
     and lowered to 0.6 because the result depends on the method (Leon et al.,
     Optom Vis Sci 2024;101(1):44-54, doi 10.1097/OPX.0000000000002097). */
  { id: "accommodation_normal", label: "accommodation at or above the minimum for age in both eyes", factor: 0.6,
    test: function (V) {
      var age = (typeof P !== "undefined" && P && typeof engineAgeYears === "function") ? engineAgeYears(P) : null;
      if (age === null || age >= 40 || typeof hofstetter !== "function") return false;
      var min = hofstetter(age).min, a = parseFloat(V.bv && V.bv.acc_od), b = parseFloat(V.bv && V.bv.acc_os);
      return min !== null && isFinite(a) && isFinite(b) && a >= min && b >= min; },
    against: ["reduced_amplitude", "low_amplitude"] },
  { id: "npc_normal", label: "a normal near point of convergence (under the engine's 6 cm)",
    test: function (V) { var x = parseFloat(V.bv && V.bv.npc_b);
      return isFinite(x) && x > 0 && x < ((typeof clinThreshold === "function") ? clinThreshold("npc_receded", 6) : 6); },
    against: ["NPC_receded"] },
  /* Macular OCT central subfield under 290 um in both eyes: below the lowest
     centre-involved diabetic macular oedema threshold the DRCR Retina Network
     used (Baker et al., JAMA 2019;321(19):1880-1894, doi 10.1001/jama.2019.5790),
     whichever device. 0.6, since a small cyst can sit off centre.
     NEEDS_CLINICAL_REVIEW: device norms differ. */
  { id: "cst_normal", label: "a macular OCT central thickness under 290 µm in both eyes", factor: 0.6,
    test: function (V) { return _nrBoth(function (e) { var x = parseFloat(V.inv && V.inv["oct_cst_" + e]); return isFinite(x) && x > 150 && x < 290; }); },
    against: ["macular_edema_clinical", "cystoid_macular_edema_cme"] }
];

/* ── ONE GENERAL RULE (step 2, built 2026-12-25, off until the founder
   approves: NORMAL_GENERAL_ON) ──────────────────────────────────────
   Each slit-lamp and fundus box written as plainly normal in BOTH eyes,
   with no finding tapped for that structure in either eye, argues against
   every finding that structure's own finding list can produce and no other
   structure can. The tokens are built from SL_FINDINGS, FUN_FINDINGS and
   FINDING_TOKEN_MAP, so no condition is listed by hand. A token a measured
   box derives (engine_derived) and a token another rule above already
   covers are left out. The usual factors, urgent rules and "not done /
   unreliable gives no normal" apply unchanged. */
var NORMAL_GENERAL_ON = true;   /* switched on 2026-12-25 on the founder's word (v1.19.107) */
var NORMAL_GENERAL_PARTS = [
  { id: "lids_normal", list: "sl", group: "Lids & Adnexa", fields: ["lids"], label: "normal lids in both eyes" },
  { id: "conj_normal", list: "sl", group: "Conjunctiva", fields: ["conj"], label: "a white, quiet conjunctiva in both eyes" },
  { id: "cornea_general", list: "sl", group: "Cornea", fields: ["cornea"], label: "a clear cornea in both eyes" },
  { id: "disc_look_normal", list: "fun", group: "Optic Disc", fields: ["disc", "margin"], label: "a pink disc with a well-defined margin in both eyes" },
  { id: "macula_general", list: "fun", group: "Macula", fields: ["mac"], label: "a normal macula in both eyes" },
  { id: "vessels_normal", list: "fun", group: "Vasculature", fields: ["vessels"], label: "normal retinal vessels in both eyes" },
  { id: "periph_general", list: "fun", group: "Peripheral Retina", fields: ["periph"], label: "a flat retina with no breaks in both eyes" },
  { id: "vitreous_normal", list: "fun", group: "Vitreous", fields: ["vit"], label: "a clear vitreous in both eyes" }
];
/* Only plain normal words: anything else ("no drusen", "mild", a number)
   is not read as a normal box. */
var _NR_PLAIN = /^(normal|wnl|nad|clear|quiet|white|and|healthy|pink|flat|attached|intact|a\/v|av|ratio|foveal|reflex|present|preserved|isnt|well|defined|well-defined|deep|formed|round|regular|smooth|sharp|ou|both|eyes|abnormality|abnormalities|detected|seen|with|of|the|a|normal-looking)$/;
function _nrPlainNormal(v) {
  var t = _nrTxt(v); if (!t || /[?!;:()]/.test(t)) return false;
  /* "no" only in a set phrase; anywhere else ("no foveal reflex",
     "normal, no reflex") it is not a normal box. */
  var u = t.replace(/[^a-z0/\- ]+/g, " ").replace(/\s+/g, " ").trim()
    .replace(/\bno (retinal )?(breaks?|tears?|holes?)\b/g, " ").replace(/\bno (abnormalit(y|ies))( detected| seen)?\b/g, " ").trim();
  if (/\b(no|not|non|absent|without|nil)\b/.test(u)) return false;
  if (!u && /\bno abnormalit/.test(t)) return true;
  var w = u.split(/\s+/).filter(Boolean);
  if (!w.length || !w.every(function (x) { return _NR_PLAIN.test(x); })) return false;
  return /\b(normal|wnl|nad|clear|quiet|white|healthy|pink|flat|attached|intact|well[- ]?defined)\b/.test(t);
}
var _nrGeneralBuilt = false;
function _nrBuildGeneral() {
  if (_nrGeneralBuilt) return; _nrGeneralBuilt = true;
  if (typeof SL_FINDINGS === "undefined" || typeof FUN_FINDINGS === "undefined" || typeof FINDING_TOKEN_MAP === "undefined") return;
  var canon = function (t) { return typeof canonicalToken === "function" ? canonicalToken(t) : t; };
  var where = Object.create(null), lists = { sl: SL_FINDINGS, fun: FUN_FINDINGS };
  ["sl", "fun"].forEach(function (l) { for (var g in lists[l]) (lists[l][g] || []).forEach(function (lab) {
    (FINDING_TOKEN_MAP[lab] || []).forEach(function (t) { t = canon(t); (where[t] = where[t] || Object.create(null))[l + ":" + g] = true; }); }); });
  var taken = Object.create(null);
  NORMAL_RESULT_RULES.forEach(function (r) { (r.against || []).forEach(function (t) { taken[canon(t)] = true; }); });
  var reg = typeof TOKEN_REGISTRY !== "undefined" ? TOKEN_REGISTRY : {};
  NORMAL_GENERAL_PARTS.forEach(function (G) {
    var key = G.list + ":" + G.group, ag = [], labels = Object.create(null);
    if (!lists[G.list][G.group]) return;
    lists[G.list][G.group].forEach(function (lab) { labels[lab] = true; });
    for (var t in where) {
      var ks = Object.keys(where[t]); if (ks.length !== 1 || ks[0] !== key || taken[t]) continue;
      if (((reg[t] && reg[t].sources) || []).indexOf("engine_derived") >= 0) continue;
      if (/normal|brisk|healthy|quiet|_clear\b|^clear/.test(t)) continue;   /* a normal finding is never argued against */
      ag.push(t);
    }
    NORMAL_RESULT_STEP[G.id] = G.list === "sl" ? "slit_lamp" : "fundus";
    NORMAL_RESULT_RULES.push({ id: G.id, label: G.label, general: true, against: ag,
      test: function (V) { if (!NORMAL_GENERAL_ON) return false;
        var fs = (V[G.list] && V[G.list].findings) || [];
        return _nrBoth(function (e) { var s = _nrEye(V, G.list, e); if (!s) return false;
          for (var i = 0; i < G.fields.length; i++) if (!_nrPlainNormal(s[G.fields[i]])) return false;
          var E = e.toUpperCase(), other = E === "OD" ? "OS" : "OD";
          return !fs.some(function (x) { return x && labels[x.label] && String(x.eye || "").toUpperCase() !== other; }); }); } });
  });
}

var NORMAL_RESULT_DEFINING = 0.3, NORMAL_RESULT_SUPPORT = 0.85;
var NORMAL_RESULT_URGENT_DEFINING = 1, NORMAL_RESULT_URGENT_SUPPORT = 1;
var NORMAL_RESULT_URGENT_KEEP = 0.25;   /* at or above DX_FLOOR and the derived-alert floor */

/* Which rules fire for this visit. Exported for the panel and tests. */
/* The exam step each rule reads. A step marked not done, or its results
   marked unreliable, gives no normal result (v1.19.83). */
var NORMAL_RESULT_STEP = { lens_clear: "slit_lamp", angle_open: "gonioscopy", ac_quiet: "slit_lamp", cornea_clear: "slit_lamp",
  disc_normal: "fundus", macula_normal: "fundus", periphery_normal: "fundus", tear_normal: "slit_lamp", schirmer_normal: "slit_lamp",
  rnfl_normal: "investigations", field_normal: "investigations", cst_normal: "investigations", colour_normal: "neuro", amsler_normal: "neuro",
  motility_full: "motility", cover_ortho: "bv", accommodation_normal: "bv", npc_normal: "bv", no_rapd: "pupil", iop_normal: "iop" };
/* A reading from a part marked unreliable or not done is never a normal one.
   Only ever removes a normal: "not done" never becomes a negative (v1.19.97,
   also used by js/engine.js for the normal-pressure token). */
function normalReadingTrusted(V, step) {
  return !(V && ((V.sectionReliability && V.sectionReliability[step]) || (V.sectionStatus && V.sectionStatus[step] && V.sectionStatus[step].state === "not_done")));
}
function normalResultsFired(V) {
  if (!V || V.boxes_start_empty !== true) return [];
  _nrBuildGeneral();
  var out = [];
  for (var i = 0; i < NORMAL_RESULT_RULES.length; i++) {
    var r = NORMAL_RESULT_RULES[i], st = NORMAL_RESULT_STEP[r.id];
    if (st && !normalReadingTrusted(V, st)) continue;
    try { if (r.test(V)) out.push(r); } catch (e) { /* a malformed box is not a normal result */ }
  }
  return out;
}

/* A MEASUREMENT THAT RULES A CONDITION OUT (v1.19.98, founder decision
   2026-12-25: "Drop it above 21"). Normal tension glaucoma is, by its name,
   glaucoma at a normal pressure, so a pressure above the high-IOP line (the
   same line that records high_iop, so 21 itself still lists it) in either eye
   takes it off the list. Either eye, because the definition is a normal
   pressure in both; a high reading in one eye points to POAG or a secondary
   cause, which the same token already raises. A reading marked unreliable or
   not done rules nothing out. Urgent conditions are never removed. The KB
   entry is unchanged, so no sign-off is reset. */
var MEASURED_RULE_OUTS = [
  { name: "Normal Tension Glaucoma (NTG)", step: "iop", why: "pressure above 21 mmHg",
    test: function (V) {
      var hi = (typeof clinThreshold === "function") ? clinThreshold("iop_high", 21) : 21;
      return !!V.iop && Math.max(parseFloat(V.iop.od) || 0, parseFloat(V.iop.os) || 0) > hi;
    } }
];
function applyMeasuredRuleOuts(results, V) {
  if (!V || !Array.isArray(results)) return results;
  var out = MEASURED_RULE_OUTS.filter(function (r) { return normalReadingTrusted(V, r.step) && r.test(V); });
  if (!out.length) return results;
  var kept = results.filter(function (x) { return !(x && !x.urgent && out.some(function (r) { return r.name === x.name; })); });
  kept._ruledOut = results.filter(function (x) { return kept.indexOf(x) < 0; }).map(function (x) {
    return { name: x.name, why: out.filter(function (r) { return r.name === x.name; })[0].why };
  });
  return kept;
}

function applyNormalResults(results, tokens, V, condOf) {
  results = applyMeasuredRuleOuts(results, V);
  var fired = normalResultsFired(V);
  if (!fired.length) return results;
  var has = function (t) { return tokens && (typeof tokens.has === "function" ? tokens.has(t) : tokens.indexOf(t) >= 0); };
  for (var k = 0; k < results.length; k++) {
    var r = results[k], c = condOf ? condOf(r.name) : null;
    if (!c) continue;
    var defining = [].concat(c.req || [], c.tests || []);
    (c.alt_req || []).concat(c.complaint_req || []).forEach(function (a) { defining = defining.concat(a || []); });
    var factor = 1, why = [];
    for (var f = 0; f < fired.length; f++) {
      var ag = fired[f].against;
      if (ag.some(has)) continue;            /* the finding is present anyway */
      /* Some lens conditions name no lens finding at all (Posterior Polar
         Cataract rests on blur and glare); a clear lens still bears on them. */
      /* The general rule goes by the condition's own required and supporting
         findings only: a test to check (c.tests) is not what defines it. */
      var defs = fired[f].general ? [].concat(c.req || [], [].concat.apply([], (c.alt_req || []).concat(c.complaint_req || []))) : defining;
      var inDef = ag.some(function (t) { return defs.indexOf(t) >= 0; }) ||
        (!!fired[f].alsoLens && /cataract/i.test(c.name) && !/surgery|after|post|pseudophak|aphak|retained|fragment|iol/i.test(c.name) && /lens/i.test(c._domain || c.domain || ""));
      var inSup = !inDef && ag.some(function (t) { return (c.sup || []).indexOf(t) >= 0; });
      if (!inDef && !inSup) continue;
      factor *= r.urgent ? (inDef ? NORMAL_RESULT_URGENT_DEFINING : NORMAL_RESULT_URGENT_SUPPORT)
                         : (inDef ? (fired[f].factor || NORMAL_RESULT_DEFINING) : NORMAL_RESULT_SUPPORT);
      why.push(fired[f].label);
    }
    if (!why.length) continue;
    var next = r.score * Math.max(factor, 0.25);
    /* An urgent condition moves down but keeps the strength that put it on
       the list and raised its warning: one normal test rarely rules it out. */
    if (r.urgent) next = Math.max(next, Math.min(r.score, NORMAL_RESULT_URGENT_KEEP));
    r.score = next; r._normalAgainst = why.join("; ");
  }
  return results;
}

if (typeof module !== "undefined" && module.exports) {
  module.exports = { applyExclusions: applyExclusions, applyNormalResults: applyNormalResults, normalReadingTrusted: normalReadingTrusted, applyMeasuredRuleOuts: applyMeasuredRuleOuts,
    normalResultsFired: normalResultsFired, NORMAL_RESULT_RULES: NORMAL_RESULT_RULES };
}


/* ═══════════════════════════════════════════════════════════════ */
/* THE NEXT TEST FROM THE COMPLAINT (step 3, v1.19.108)             */
/*                                                                  */
/* Many common conditions are found by looking, not from the story: */
/* a pterygium, an entropion, open-angle glaucoma, a vein occlusion. */
/* No complaint should list them, but the complaint and the age      */
/* should send the clinician to the test that finds them. Each row   */
/* fires only while that step is not yet recorded. Ages come from    */
/* the existing age tokens; no new cut-off is used.                  */
/* ═══════════════════════════════════════════════════════════════ */
/* What the patient sees but only the exam can name (typed words only). */
var NUDGE_WORDS = {
  lashes: /\b(?:eye)?lash(?:es)?\b[^.,;]{0,20}\b(?:pok|rub|touch|prick|scratch|grow\w*\s+(?:in|inwards?|into)|turn\w*\s+in|going in|curl\w*\s+in)|\bin-?grow\w*\s+(?:eye)?lash|\btrichiasis\b/,
  growth: /\b(?:growth|flesh|fleshy|extra skin|skin|membrane|layer|lump|swelling|film)\b[^.,;]{0,20}\b(?:on|over|in|across|towards)\b[^.,;]{0,15}\b(?:eye|white|cornea|black part)\b|\bsomething\s+(?:is\s+)?growing\b[^.,;]{0,20}\beye|\b(?:flesh|skin|membrane|film)\b[^.,;]{0,10}\bgrowing\b|\bpterygium\b|\bpinguecula\b/,
  yellow: /\byellow\w*\b[^.,;]{0,20}\b(?:patch|plaque|spot|lump|mark|bump|deposit)\w*\b[^.,;]{0,30}\b(?:eye)?lids?\b|\bxanthelasma/
};

function complaintNudges(V, tokens) {
  if (!V || !Array.isArray(tokens)) return [];
  var has = function (t) { return tokens.indexOf(t) >= 0; };
  var any = function (l) { return l.some(has); };
  var done = {};
  (V.completed || []).forEach(function (st) { if (typeof normalReadingTrusted !== "function" || normalReadingTrusted(V, st)) done[st] = true; });
  var out = [];
  function add(when, step, m, t, urgent) { if (when && !done[step]) out.push({ m: m, t: t || step, urgent: urgent === true, lead: urgent === "lead" }); }
  var older = has("age_over_40"), young = has("under_40_age") || has("paediatric_age");
  /* Same-day matters first. */
  add(has("sudden_vision_loss"), "pupil",
    "Sudden loss of vision: check the pupils for an RAPD and examine the dilated fundus now, and refer the same day" + (has("age_over_50") ? "; ask about headache, jaw pain and scalp tenderness (giant cell arteritis)" : ""), "pupil", true);
  add(has("headache") && any(["vomiting", "transient_vision_loss", "diplopia", "bilateral_transient_dimming"]), "fundus",
    "Headache with vomiting, double vision or brief blackouts of vision: look at both optic discs today; swollen discs need same-day referral", "fundus", true);
  add(has("facial_weakness"), "neuro",
    "Facial weakness: check whether the forehead moves (a spared forehead points to a stroke, which needs emergency referral), whether the eye closes fully, and stain the cornea", "neuro", true);
  add(any(["recent_eye_trauma", "high_speed_particle"]), "slit_lamp",
    "After an injury: look for an open wound before pressing on the eye, then at the slit lamp look for blood in the front chamber (hyphema) and measure the pressure", "slit_lamp", true);
  /* The test that finds the condition. */
  add(has("lagophthalmos"), "slit_lamp",
    "Eye does not close fully: check lid closure and blinking, stain the cornea for exposure, and test the facial nerve (forehead, eye closure, smile)", "slit_lamp", "lead");
  add(has("dermatomal_rash"), "slit_lamp",
    "Rash on the forehead or scalp: stain the cornea with fluorescein, test corneal sensation and look at the tip of the nose (Hutchinson sign)");
  add(has("post_cataract_surgery_blur"), "slit_lamp",
    "Blur after cataract surgery: look at the lens implant and the posterior capsule through a dilated pupil");
  add(has("gradual_blur") && !done.slit_lamp, "refraction",
    "Gradual blur: check the pinhole acuity and refract first (refractive blur improves with a pinhole), then look at the lens through a dilated pupil", "refraction", "lead");
  add(older && has("glare") && !has("gradual_blur"), "slit_lamp",
    "Glare: look at the lens through a dilated pupil (nuclear, cortical and posterior subcapsular opacity)");
  add(any(["foreign_body_sensation", "grittiness", "irritation", "chronic_irritation", "watering", "burning", "dryness", "chronic_redness"]), "slit_lamp",
    "Irritation, watering or a gritty feeling: at the slit lamp check the lash direction, whether a lid turns in or out, the lid margins and meibomian glands, and evert the upper lid; look at the conjunctiva for a pinguecula or pterygium");
  add(any(["ptosis", "excess_lid_skin"]), "pupil",
    "Drooping lid: measure the lid height, look for excess upper-lid skin, and check the pupils and eye movements (with a large pupil or limited movement, refer the same day)");
  add(has("halos"), "gonioscopy",
    "Haloes around lights: check how deep the angle is (van Herick, then gonioscopy), measure the pressure, and look at the cornea and lens");
  add(any(["peripheral_field_loss", "tunnel_vision", "field_loss"]), "investigations",
    "Loss of side vision: visual field test, eye pressure and both optic discs");
  add(any(["reduced_vision", "blur", "distortion", "central_blur", "sudden_vision_loss", "vision_hazy"]) && (has("age_over_50") || has("hypertension_history") || has("diabetes_history")), "fundus",
    "Reduced vision or distortion " + (has("diabetes_history") ? "with diabetes" : has("hypertension_history") ? "with high blood pressure" : "at this age") + ": examine the dilated fundus, the macula and the retinal veins and arteries");
  add(has("hypertension_history") && !any(["reduced_vision", "blur", "distortion"]), "fundus",
    "High blood pressure recorded: look at the retinal vessels (narrowed arteries, crossing changes, haemorrhages)");
  add(young && any(["progressive_blur", "ghosting", "rapid_change"]), "refraction",
    "Changing glasses or ghosting in a young patient: retinoscopy (look for a scissors reflex) and keratometry or corneal topography");
  add(any(["unequal_vision", "suppression"]), "refraction",
    "Vision unequal between the eyes: measure each eye, refract both (cycloplegic in a child) and compare them");
  add(any(["near_strain", "headache_near", "eye_strain", "difficulty_reading", "double_vision_near", "intermittent_diplopia"]) || (has("near_blur") && !older), "bv",
    "Strain or double vision at near: cover test at distance and near, near point of convergence and accommodation");
  /* What the patient sees but only the exam can name (typed words only). */
  var cc = (typeof normaliseComplaintText === "function" ? normaliseComplaintText(V.cc) : String(V.cc || "")).toLowerCase();
  add(NUDGE_WORDS.lashes.test(cc), "slit_lamp",
    "Lashes touching the eye: check the lash direction and whether the lid turns in (entropion), and stain the cornea");
  add(NUDGE_WORDS.growth.test(cc), "slit_lamp",
    "A growth on the eye: at the slit lamp look at the conjunctiva and the edge of the cornea (pinguecula, pterygium, or a raised or pigmented lesion that needs referral)");
  add(NUDGE_WORDS.yellow.test(cc), "slit_lamp",
    "Yellow patches on the lids: look at the lids for xanthelasma and suggest a blood cholesterol test");
  /* Last: what the age or the family history asks for anyway. It stays
     last in the shown list too (readingNudges), so it never crowds out a
     line that bears on the complaint. */
  add(older || has("family_history_glaucoma"), "iop",
    (has("family_history_glaucoma") ? "Family history of glaucoma" : "Age 40 or over") + ": measure the eye pressure and look at both optic discs (cup-to-disc ratio and rim), even with no symptoms");
  /* One row per step, in the order above. */
  var seen = {};
  return out.filter(function (n) { if (seen[n.t]) return false; seen[n.t] = true; return true; });
}

/* The general lines a specific next test may replace. */
var GENERAL_NUDGES = ["Slit lamp exam", "Slit lamp / tear film assessment", "Lens assessment (slit lamp)", "Measure IOP", "Perform gonioscopy",
  "Assess optic disc", "Dilated fundus exam", "Visual field and OCT RNFL", "BV assessment", "Cover test", "Assess binocular status (cover test, stereo)",
  "Neuro-ophthalmic assessment", "Check pupils / RAPD", "Complete refraction", "Consider cycloplegic refraction at this age"];

/* WHICH EVENT A PAST TIME BELONGS TO (v1.19.109). A past time reaches only
   its own event: the words from the nearest "had / diagnosed / underwent /
   operated" up to "ago", the words after "history of / h/o" up to the next
   comma or the disease named, or, with neither, the words just before "ago"
   back to the last comma, "and" or "with". Everything else in the sentence
   is today's, with or without a time word of its own, so "severe eye pain
   with vomiting, had migraine 2 years ago" keeps the pain. When the reader
   cannot tell, the symptom stays. */
var PAST_SUFFIX = /\b(?:(?:\d+|a|an|one|two|three|four|five|six|seven|eight|nine|ten|few|a few|several|many|some)\s+)?(?:years?|months?|decades?)\s+(?:ago|back|before)\b|\bin\s+(?:19|20)\d\d\b|\blong\s+(?:ago|back)\b|\bas\s+a\s+(?:child|kid|baby|teenager)\b|\bin\s+(?:my\s+)?childhood\b|\bin\s+the\s+past\b|\blast\s+year\b/gi;
var PAST_PREFIX = /\b(?:history\s+of|h\/o|k\/c\/o|known\s+case\s+of|previously)\b/gi;
var HX_VERB = /\b(?:had|has\s+had|have\s+had|was\s+diagnosed(?:\s+with)?|diagnosed(?:\s+with)?|underwent|was\s+operated|operated|suffered(?:\s+from)?|got|stopped|quit|started|began|took|gave\s+up|moved|shifted|retired|joined|married|changed|switched|lost(?!\s+(?:\w+\s+)?(?:vision|sight|eyesight)))\b/gi;
var PAST_SEP = /,|;|\band\b|\bwith\b|\bbut\b|\bsince\b/gi;
var FWD_SEP = /,|;|\bbut\b|\bsince\b/i;   /* a history read forward may run over "and" or "with": the symptom words decide */
var EVENT_NOUN = /\b(?:stroke|migraine|diabet\w*|dm|sugar|hypertension|htn|bp|blood\s+pressure|glaucoma|cataracts?|surgery|surgeries|operation|lasik|prk|injury|trauma|accident|tb|tuberculosis|asthma|thyroid|uveitis|iritis|retinal\s+detachment|detachment|squint|cancer|tumou?r|heart\s+attack|bypass|covid|jaundice|typhoid|malaria|dengue|chickenpox|shingles|herpes|fracture|vitrectomy|laser|injection|infection|conjunctivitis|stye|chalazion|keratoconus|macular\s+degeneration|amd|arthritis|epilepsy|fits|kidney\s+disease|myopia|retinoblastoma|smoking|alcohol)(?:\s+(?:surgery|operation|repair|treatment|attack))?\b/i;
var PAST_FILLER = /^(?:\s|it|was|this|that|about|around|nearly|almost|approx\w*|some|the|a)*$/i;
function _lastMatch(re, str) { var m, last = null; re.lastIndex = 0; while ((m = re.exec(str))) { last = m; if (!m[0].length) re.lastIndex++; } return last; }
/* Symptom phrases are the boundaries (v1.19.109). The reader knows the
   symptom phrases, so a past time reaches a symptom only when nothing but an
   eye, a side, "in", "on" or an article stands between them: "curtain over
   vision blorped 3 years ago" keeps the curtain, whatever "blorped" is. Going
   forward from "history of", "had" or a relative, the reach ends where the
   first symptom phrase starts, or after the first symptom phrase if that is
   what it names, and never takes a second one. In doubt the symptom stays. */
var GAP_OK = /^(?:\s|eyes?|right|left|side|both|one|other|in|on|from|of|at|my|the|a|an|his|her|its|this|that|it|was|about|around|nearly|almost|approx\w*)*$/i;
var SYM_SKIP = /_history$|^post_surgery$|^recent_eye_surgery$|^chronic\w*$|^contact_lens\w*$|^acute(?:_bias)?$|_age$|^age_|^older_age$/;
function _symTok(str) { return String(str).trim() ? parseComplaintClauses(str).filter(function (k) { return !SYM_SKIP.test(k); }) : []; }
function _sameSet(x, y) { return x.length === y.length && x.every(function (k) { return y.indexOf(k) >= 0; }); }
function _union(x, y) { return x.concat(y.filter(function (k) { return x.indexOf(k) < 0; })); }
function _words(str, base) { var out = [], m, re = /\S+/g; while ((m = re.exec(str))) out.push([base + m.index, base + m.index + m[0].length]); return out; }
/* The words symptom phrases are made of: every chip label's words and the
   everyday words of typed symptoms, less the names of illnesses and
   operations. A word outside it, made up or not, is part of some other event. */
var _SYM_VOCAB = null;
var SYM_EXTRA = "haloes halos halo rainbow rainbows coloured colored rings headache heavy discharge upper lid seeing lots wiping after pouring out eyelid drooping has come right left my me can't cannot can not unable able see seeing coming came come going went gone go goes black dark dim dimmer grey gray blank minute minutes seconds second moment blacks out is are was it its straight wavy bent crooked distorted slowly gradually suddenly sudden worst life thunderclap terrible unbearable severe behind front deep boring aching ache wakes wake woke night at acid lime chemical chuna cleaning liquid splashed splash lots pouring keeps keep coming thick yellow pus wiping comes corner pushed forward bulging protruding bump lump jerking darting directions about randomly dropped drooping droop face facial mouth side one paralysis bell's palsy then back for few a an the of over across like into in on from with veil curtain shadow part missing things lines look looks all once two double see half vision sight eyesight eye eyes lid eyelid";
var SYM_NOT = /^(?:any|medicines?|medications?|tablets|drugs|glasses|spectacles|specs|complaints?|wore|wear|worn|had|has|have|did|got|fell|last|check|up|surgery|operation|operated|trauma|injury|injured|history|diabetes|diabetic|migraine|glaucoma|cataract|stroke|hypertension|treatment|disease|problem|same|family|mother|father)$/;
function _symVocab() {
  if (_SYM_VOCAB) return _SYM_VOCAB;
  var v = {}, add = function (txt) { String(txt).toLowerCase().replace(/[^a-z' ]/g, " ").split(/\s+/).forEach(function (w) { if (w && !SYM_NOT.test(w)) if (!EVENT_NOUN.test(w)) v[w] = 1; }); };
  add(SYM_EXTRA);
  if (typeof SYM_CATS !== "undefined" && SYM_CATS) for (var g in SYM_CATS) for (var k in SYM_CATS[g]) add(SYM_CATS[g][k]);
  _SYM_VOCAB = v; return v;
}
var SYM_START = /^(?:chuna|gradual\w*|slowly|steadily|progressive\w*|getting|going|everything|vision|thick|pouring|jerking|darting|bulging|protruding|pushed|eyes?|part|half|portion|corner|something|everything|things|objects|upper|lower|lid|eyelid|eyeball|pupil|lots|thick|heavy|yellow|cleaning|can|not|seeing|see|blood|straight|lines|light|lights|bright|sensitive|suddenly|both|one|severe|sudden\w*|red\w*|pain\w*|blur\w*|double|flash\w*|floater\w*|curtain|watering|watery|itch\w*|swell\w*|swollen|discharge|pus|can't|cannot|unable|lost|loss|losing|decreased|reduced|dim|white|droop\w*|bulg\w*|chemical|acid|lime|headache|worst|thunderclap|vomit\w*|nausea|photophobia|glare|halos?|distorted|straight|lines|eye|eyes|face|facial|mouth|deep|boring|terrible|unbearable|shadow|veil|temporary|vision|sight)$/i;
var PHRASE_END = /^(?:eyes|blindness|squint|dryness|glaucoma|cataracts?|pain\w*|vision|sight|eyesight|eyes?|loss|lights?|flash\w*|floaters?|redness|red|headache|discharge|pus|watering|watery|swelling|swollen|blur\w*|itch\w*|vomiting|nausea|droop\w*|bulging|protruding|out|face|lid|eyelid|wavy|bent|distorted|dim|black|dark|double|glare|halos?)$/i;
/* Where a later phrase starts: the smallest cut after which both sides keep
   their own tokens, share none, and together keep them all, at a word that
   starts a symptom and not just after a joining word. */
function _firstCut(str, w, A, from) {
  var base = w.length ? w[0][0] : 0;
  for (var j = Math.max(1, from || 1); j < w.length; j++) {
    var first = str.slice(w[j][0] - base, w[j][1] - base), prev = str.slice(w[j - 1][0] - base, w[j - 1][1] - base);
    if (!SYM_START.test(first) || !PHRASE_END.test(prev)) continue;
    var L = _symTok(str.slice(0, w[j][0] - base)), R = _symTok(str.slice(w[j][0] - base));
    if (L.length && R.length && !L.some(function (k) { return R.indexOf(k) >= 0; }) && _sameSet(_union(L, R), A)) return j;
  }
  return -1;
}
/* The reach of a history marker forward over `str` (absolute offset `base`):
   returns the end offset. */
function complaintReachForward(str, base) {
  var lead = str.match(/^\s*/)[0].length; str = str.slice(lead); base += lead;
  var w = _words(str, base), end = base + str.length; if (!w.length) return base;
  var A = _symTok(str); if (!A.length) return end;
  /* The first symptom word ends an illness or event the reader may not know
     ("retinitis pigmentosa", "same problem", "tb"). */
  var V = _symVocab(), f = -1;
  for (var j = 0; j < w.length; j++) { var x = str.slice(w[j][0] - base, w[j][1] - base).replace(/[^a-z']/g, ""); if (x && V[x] && !GAP_OK.test(x)) { f = j; break; } }
  /* "diabetes both eyes go dim": the eye or side words just before belong to the symptom. */
  while (f > 0 && GAP_OK.test(str.slice(w[f - 1][0] - base, w[f - 1][1] - base))) f--;
  if (f > 0) return w[f][0];
  if (f < 0) return end;
  var cut = _firstCut(str, w, A, 1);
  return cut > 0 ? w[cut][0] : end;   /* the first symptom phrase only */
}
/* The reach of a time backward over `str` (absolute offset `base`, ending at
   the time): returns the start offset. */
/* A cut splits a phrase when the whole reads a token that neither side reads alone. */
function _splitsPhrase(str, at) {
  var right = str.slice(at);
  /* A right side that is plainly an event (a history verb or an illness) splits nothing. */
  HX_VERB.lastIndex = 0;
  if (HX_VERB.test(right) || EVENT_NOUN.test(right)) { HX_VERB.lastIndex = 0; return false; }
  var L = _symTok(str.slice(0, at)), R = _symTok(right);
  return _symTok(str).some(function (k) { return L.indexOf(k) < 0 && R.indexOf(k) < 0; });
}
function complaintReachBack(str, base) {
  var lead = str.match(/^\s*/)[0].length; str = str.slice(lead); base += lead;
  var w = _words(str, base); if (!w.length) return base + str.length;
  var A = _symTok(str); if (!A.length) return base;
  var j0 = 0, cut, from = 1;
  while ((cut = _firstCut(str.slice(w[j0][0] - base), w.slice(j0), _symTok(str.slice(w[j0][0] - base)), from)) > 0) { j0 += cut; from = 1; }
  /* After the last symptom phrase, the first word that is not a symptom word
     (nor an eye, a side or an article) starts the event: "double vision fell
     down 3 years ago", "curtain over vision blorped 3 years ago". */
  var V = _symVocab(), i = -1, k;
  for (k = w.length - 1; k >= j0; k--) { var wd = str.slice(w[k][0] - base, w[k][1] - base).replace(/[^a-z']/g, ""); if (wd && !V[wd] && !GAP_OK.test(wd)) { i = k; break; } }
  /* A history verb with nothing of a symptom after it starts the event: "sudden
     loss of vision lost weight long ago". */
  var hv = _lastMatch(HX_VERB, str);
  if (hv && hv.index >= w[j0][0] - base && !_splitsPhrase(str, hv.index)) return base + hv.index;
  if (i < 0) return w[j0][0];   /* the symptom itself is the past event */
  for (k = i; k > j0; k--) { var wp = str.slice(w[k - 1][0] - base, w[k - 1][1] - base).replace(/[^a-z']/g, ""); if (V[wp] || GAP_OK.test(wp)) break; }
  if (k === j0) return w[j0][0];   /* nothing of a symptom before the strange word: all past */
  /* A strange word the symptom needs is part of it ("chemical fell in my eye
     10 years ago"): then the symptom is the past event. */
  /* If the symptom still reads on its own it stays today's; if it reads only
     with the strange word, the symptom is the past event. */
  if (_splitsPhrase(str, w[k][0] - base) && !_symTok(str.slice(w[j0][0] - base, w[k][0] - base)).length) return w[j0][0];
  return w[k][0];
}
function complaintPastSpans(sentence) {
  var spans = [], m;
  PAST_SUFFIX.lastIndex = 0;
  while ((m = PAST_SUFFIX.exec(sentence))) {
    var ms = m.index, me = ms + m[0].length, pre = sentence.slice(0, ms), start;
    var sep = _lastMatch(PAST_SEP, pre);
    start = sep ? sep.index + sep[0].length : 0;
    if (sep && /^since$/i.test(sep[0])) { var q2 = pre.slice(start).match(/^\s*(?:(?:\d+|an?|one|two|three|four|five|six|seven|few|a few|couple of|several)\s+(?:hours?|days?|weeks?|months?|years?)|yesterday|(?:this\s+)?morning|(?:this\s+)?evening|last\s+(?:night|week)|today)\b/i); if (q2) start += q2[0].length; }
    if (PAST_FILLER.test(pre.slice(start)) && sep) { var sep2 = _lastMatch(PAST_SEP, pre.slice(0, sep.index)); start = sep2 ? sep2.index + sep2[0].length : 0; }
    /* "cannot look to the left with both eyes fell down 3 years ago": the part
       after "with" completes the symptom, so the whole is read. */
    else if (sep && /^(?:with|and)$/i.test(sep[0]) && !_symTok(pre.slice(start)).length) {
      var whole = pre.slice(0, start), sep3 = _lastMatch(PAST_SEP, pre.slice(0, sep.index)), st3 = sep3 ? sep3.index + sep3[0].length : 0;
      if (!_sameSet(_symTok(pre.slice(st3)), _symTok(pre.slice(st3, sep.index)))) start = st3;
    }
    spans.push([complaintReachBack(sentence.slice(start, ms), start), me]);
  }
  PAST_PREFIX.lastIndex = 0;
  while ((m = PAST_PREFIX.exec(sentence))) {
    var e0 = m.index + m[0].length, rest = sentence.slice(e0);
    var sp = rest.match(FWD_SEP), lim = sp ? sp.index : rest.length;
    spans.push([m.index, complaintReachForward(rest.slice(0, lim), e0)]);
  }
  spans.sort(function (x, y) { return x[0] - y[0]; });
  var merged = [];
  spans.forEach(function (q) { var l = merged[merged.length - 1]; if (l && q[0] <= l[1]) l[1] = Math.max(l[1], q[1]); else merged.push(q.slice()); });
  /* A span that says it is new or back again is today's; so is one followed
     only by "worse again today". */
  return merged.filter(function (q, i) {
    if (/\b(?:new|again|now|today|currently)\b/i.test(sentence.slice(q[0], q[1]))) return false;
    var after = sentence.slice(q[1], i + 1 < merged.length ? merged[i + 1][0] : sentence.length);
    if (COMPLAINT_NOW.test(after) && /\b(?:worse\w*|again|back|recurr\w*|worsen\w*|returned|new)\b/i.test(after) &&
        parseComplaintClauses(after).every(function (k) { return /^(?:acute|sudden_onset|recurrent|worsening|progressive_blur)$/.test(k); })) return false;
    return true;
  });
}
/* A relative's illness reaches only the illness named after it: "severe eye
   pain with vomiting and mother had glaucoma" keeps the pain. "Mother had" or
   "father died of" with no illness named reaches the end of its clause. A
   relative with a symptom today ("my mother has sudden loss of vision") is a
   relative typing for the patient and stays; so does a child's parent. */
var REL_WORD = /\b(?:my\s+|our\s+|his\s+|her\s+)?(?:mother|father|mom|mum|dad|brother|sister|son|daughter|grandmother|grandfather|grandma|grandpa|granny|aunt|uncle|wife|husband|cousin|nephew|niece|parents?|siblings?|family)\b/gi;
var REL_PAST = /^\s*(?:'s\s+)?(?:also\s+)?(?:had|has\s+had|was\s+diagnosed(?:\s+with)?|diagnosed(?:\s+with)?|died(?:\s+(?:of|from|with))?|passed\s+away(?:\s+(?:of|from|with))?|suffered(?:\s+from)?|history\s+of|h\/o|hx\s+of)\b/i;
var REL_NOW = /^\s*(?:'s\s+)?(?:also\s+)?(?:has|have|with|suffers\s+from|suffering\s+from|is\s+on|got|gets|is\s+a\s+known\s+case\s+of)\b/i;
/* Index of the first symptom word in `seg` (eye or side words before it count), or -1. */
function _firstSymWord(seg) {
  var V = _symVocab(), w = _words(seg, 0), f = -1;
  for (var j = 0; j < w.length; j++) { var x = seg.slice(w[j][0], w[j][1]).replace(/[^a-z']/g, ""); if (x && V[x] && !GAP_OK.test(x)) { f = j; break; } }
  while (f > 0 && GAP_OK.test(seg.slice(w[f - 1][0], w[f - 1][1]))) f--;
  return f;
}
/* Where the first symptom phrase of `seg` ends and the next begins. */
function _famCut(seg) {
  var w = _words(seg, 0), A = _symTok(seg);
  for (var e = 1; e < w.length; e++) {
    var prev = seg.slice(w[e - 1][0], w[e - 1][1]);
    if (!PHRASE_END.test(prev)) continue;
    /* The word before ends a phrase; the next is no word that carries it on. */
    if (/^(?:like|as|in|on|of|from|at|to|for|into|over|across|around|near|behind|since|which|that|when|while|after|before|during|than|is|was|are|were|been|being|for)$/i.test(seg.slice(w[e][0], w[e][1]))) continue;
    var L = _symTok(seg.slice(0, w[e][0])), R = _symTok(seg.slice(w[e][0]));
    /* The relative's part reads as in the whole; the rest may read better alone. */
    if (L.length && R.length && L.every(function (k) { return A.indexOf(k) >= 0; })) return w[e][0];
    /* Words in the patient's own voice after it are today's ("can't open my eye fully"). */
    if (_sameSet(L, A) && !R.length && /\b(?:my|i|me|i'm|can'?t|cannot|unable|suddenly|today|now)\b/i.test(seg.slice(w[e][0]))) return w[e][0];
  }
  return -1;
}
function complaintFamilySpans(sentence, age) {
  var spans = [], m, childPatient = typeof age === "number" && isFinite(age) && age < 18;
  REL_WORD.lastIndex = 0;
  while ((m = REL_WORD.exec(sentence))) {
    var after = sentence.slice(m.index + m[0].length), v = after.match(REL_PAST), now = !v && after.match(REL_NOW);
    if (!v && !now) continue;
    if (childPatient && /\b(?:son|daughter|child|kid|boy|girl|baby)\b/i.test(m[0])) continue;
    var vEnd = m.index + m[0].length + (v || now)[0].length, rest = sentence.slice(vEnd);
    var sep = rest.match(FWD_SEP), lim = sep ? sep.index : rest.length, seg = rest.slice(0, lim);
    var A = _symTok(seg);
    /* A relative with a symptom today ("my mother has sudden loss of vision",
       "mother with eye pain") is a relative typing for the patient: kept. */
    if (now && A.length && _firstSymWord(seg) === 0) continue;
    /* A relative's symptom reaches its first phrase only; a later symptom is
       today's ("uncle had night blindness suddenly cannot see from left eye"). */
    var fc = A.length && _firstSymWord(seg) === 0 ? _famCut(seg) : -1;
    var end = fc >= 0 ? vEnd + fc : complaintReachForward(seg, vEnd);
    spans.push([m.index, end]);
  }
  return spans;
}
function complaintSplitPast(sentence, age) {
  var fam = complaintFamilySpans(sentence, age);
  var spans = complaintPastSpans(sentence).concat(fam).sort(function (x, y) { return x[0] - y[0]; }).reduce(function (acc, q) {
    var l = acc[acc.length - 1]; if (l && q[0] <= l[1]) l[1] = Math.max(l[1], q[1]); else acc.push(q.slice()); return acc; }, []);
  var cur = "", last = 0, past = [];
  spans.forEach(function (q) { cur += sentence.slice(last, q[0]) + " , "; var txt = sentence.slice(q[0], q[1]); if (!fam.some(function (f) { return f[0] >= q[0] && f[1] <= q[1]; })) past.push(txt); last = q[1]; });
  return { current: cur + sentence.slice(last), past: past };
}
/* A relative's disease is family history ("mother had glaucoma", "father has
   diabetes"), but a relative may be typing for the patient: "my mother has
   sudden loss of vision", "mother says child has white pupil" keep the
   symptom. A child's parent speaks for the child. */
var COMPLAINT_CHILD = /\b(?:son|daughter|baby|child|kid|boy|girl|infant|toddler)\b/i;
function complaintPartIsFamily(part, age) {
  if (!COMPLAINT_FAMILY.test(part)) return false;
  if (/\bfamily\s+history\b|\bhistory\s+of\b|\bh\/o\b|\b(?:had|was|were|died|passed\s+away|suffered|diagnosed|operated|underwent|got\s+operated)\b/i.test(part)) {
    return !(COMPLAINT_CHILD.test(part) && typeof age === "number" && isFinite(age) && age < 18 && !/\b(?:mother|father|mom|mum|dad|grand\w*|aunt|uncle)\s+(?:had|was|died)\b/i.test(part));
  }
  if (/\b(?:has|have|is|are|got|gets)\s+(?:a\s+|an\s+)?(?:\w+\s+)?/i.test(part) && EVENT_NOUN.test(part) && !(COMPLAINT_CHILD.test(part) && typeof age === "number" && age < 18)) return true;
  return false;
}

/* EYE SURGERY AND HOW RECENT (v1.19.109). The time must be the operation's:
   in "cataract surgery 5 years ago, red painful eye since yesterday" the
   yesterday is the red eye's. "Recent" is the last six weeks, the window of
   the Endophthalmitis Vitrectomy Study (cataract surgery or secondary IOL),
   an undated "recently", "post-op day 3" or a date within six weeks of the
   visit. A disease name alone ("mother has glaucoma") is not an operation;
   surgery elsewhere on the body, or planned surgery, is not an eye operation. */
var EYE_OP_WORD = /\b(?:phaco\w*|sics|ecce|iol|lens\s+implant\w*|vitrectomy|lasik|prk|icl|keratoplasty|trabeculectomy|trab|intravitreal|avastin|lucentis|eylea|anti-?vegf)\b|\b(?:cataract|eye|lens|retina\w*|glaucoma|squint|strabismus|cornea\w*|ptosis|laser|refractive)\s+(?:\w+\s+)?(?:surgery|operation|op|procedure|repair|injection)\b|\binjection\s+(?:in|into)\s+(?:my\s+|the\s+)?eye\b|\boperated\s+(?:for|on)\s+(?:my\s+|the\s+)?(?:\w+\s+)?(?:eye|cataract|glaucoma|squint|retina)\b/i;
var ANY_OP_WORD = /\b(?:surgery|surgeries|operation|operated|procedure|post[-\s]?op\w*|pod\s*\d)\b/i;
var NON_EYE_OP = /\b(?:abdom\w*|delivery|lscs|laparoscop\w*|tubectomy|vasectomy|sterili[sz]\w*|cholecyst\w*|angioplasty|stents?|caesar\w*|knee|hip|heart|cardiac|bypass|back|spine|spinal|gall\w*|appendi\w*|hernia|c-?section|caesarean|cesarean|dental|tooth|teeth|leg|arm|hand|shoulder|abdominal|stomach|kidney|liver|uterus|hysterectomy|breast|thyroid|nose|nasal|sinus|ear|throat|tonsil\w*|brain|bowel|piles|fracture|foot|ankle|wrist|neck|bariatric|prostate)\b/i;
var OP_PLANNED = /\b(?:next|coming|upcoming|planned|scheduled|due|tomorrow|will\s+(?:have|be|undergo))\b/i;
var MONTHS = { jan: 0, feb: 1, mar: 2, apr: 3, may: 4, jun: 5, jul: 6, aug: 7, sep: 8, oct: 9, nov: 10, dec: 11 };
function _opDaysAgo(c, ref) {
  var m, w = { a: 1, an: 1, one: 1, two: 2, three: 3, four: 4, five: 5, six: 6, seven: 7, eight: 8, nine: 9, ten: 10, few: 3, "a few": 3, "couple of": 2 };
  if ((m = c.match(/\b(\d+|an?|one|two|three|four|five|six|seven|eight|nine|ten|few|a few|couple of)\s+(days?|weeks?|months?|years?)\s+(?:ago|back|before)\b/)))
    return (/^\d+$/.test(m[1]) ? +m[1] : w[m[1]]) * (/^day/.test(m[2]) ? 1 : /^week/.test(m[2]) ? 7 : /^month/.test(m[2]) ? 30 : 365);
  if ((m = c.match(/\b(?:post[-\s]?op(?:erative)?\s+day|pod)\s*(\d+)\b/))) return +m[1];
  var d = null, ref0 = ref instanceof Date && !isNaN(ref) ? ref : new Date();
  if ((m = c.match(/\b(\d{1,2})(?:st|nd|rd|th)?\s+(jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)\w*(?:\s+(\d{4}))?\b/)) || (m = c.match(/\b(jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)\w*\s+(\d{1,2})(?:st|nd|rd|th)?(?:,?\s+(\d{4}))?\b/))) {
    var day = /^\d/.test(m[1]) ? +m[1] : +m[2], mon = MONTHS[/^\d/.test(m[1]) ? m[2] : m[1]], yr = m[3] ? +m[3] : ref0.getFullYear();
    d = new Date(yr, mon, day); if (!m[3] && d > ref0) d = new Date(yr - 1, mon, day);
  } else if ((m = c.match(/\b(\d{1,2})[\/\-.](\d{1,2})[\/\-.](\d{2,4})\b/))) d = new Date(+m[3] < 100 ? 2000 + +m[3] : +m[3], +m[2] - 1, +m[1]);
  if (d && !isNaN(d)) return Math.floor((ref0 - d) / 864e5);
  if (/\b(?:today|yesterday|this\s+week|last\s+week|past\s+week|this\s+month|last\s+month)\b/.test(c)) return /month/.test(c) ? 30 : 7;
  if (/\brecent(?:ly)?\b|\bjust\s+(?:had|operated)\b|\bpost[-\s]?op\w*\b|\bsince\s+(?:my\s+|the\s+)?(?:\w+\s+)?(?:operation|surgery)\b/.test(c)) return 0;
  return null;
}
function eyeSurgeryInText(text, ref) {
  var out = { eye: false, recent: false };
  String(text || "").toLowerCase().split(/[;!?]|\.(?!\d)|,|\band\b|\bbut\b|(?<=\b(?:ago|back|before)\b)/).forEach(function (c) {
    var eye = EYE_OP_WORD.test(c), any = ANY_OP_WORD.test(c) || eye;
    if (!any || OP_PLANNED.test(c) || (!eye && NON_EYE_OP.test(c))) return;
    /* In an eye clinic an operation named without a body part is taken as the eye's. */
    out.eye = true;
    var days = _opDaysAgo(c, ref);
    if (days !== null && days >= 0 && days <= 42) out.recent = true;
  });
  return out;
}

/* Sight lost or gone within the last four weeks ("lost vision 2 days ago",
   "lost vision last week") is a sudden loss that still needs a same-day look. */
function _lostWithinWeeks(text) {
  var m = text.match(/\b(\d+|an?|one|two|three|four|few|a few|couple of)\s+(days?|weeks?)\s+(?:ago|back)\b|\bsince\s+(\d+|an?|one|two|three|four|few|a few|couple of)\s+(days?|weeks?)\b/);
  if (/\b(?:slowly|gradual\w*|steadily|progressive\w*|over\s+(?:the\s+)?(?:years|months))\b/.test(text)) return false;
  if (/\b(?:last|this|past)\s+week\b|\bfew\s+days\b/.test(text)) return true;
  if (!m) return false;
  var w = { a: 1, an: 1, one: 1, two: 2, three: 3, four: 4, few: 3, "a few": 3, "couple of": 2 }, n = m[1] || m[3], u = m[2] || m[4];
  return (/^\d+$/.test(n) ? +n : w[n]) * (/^day/.test(u) ? 1 : 7) <= 28;
}
