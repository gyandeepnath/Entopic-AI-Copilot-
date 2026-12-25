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
