/* ═══════════════════════════════════════════════════════════════ */
/* ENTOPIC — "NORMAL (WNL)" QUICK-FILL TEMPLATES                   */
/*                                                                  */
/* One click fills a step with its normal result, marks it done and */
/* re-runs the engine, so normal findings become pertinent          */
/* negatives (a normal IOP derives `normal_iop`, which argues       */
/* against glaucoma). The clinician then only stops to type what is */
/* ABNORMAL — which is where the time in a routine exam goes.       */
/*                                                                  */
/* ⚠ THE RULE THESE TEMPLATES MUST FOLLOW                          */
/* ───────────────────────────────────────                          */
/* A template may assert a normal RESULT. It must not invent a      */
/* MEASUREMENT.                                                     */
/*                                                                  */
/* "Orthophoria", "Comitant", "Fusion (4 dots)", "Open (Grade 4)"   */
/* are results — the normal outcome of a test that was performed.   */
/* A stereo threshold in seconds of arc, an NPC break in            */
/* centimetres or a vergence range in prism dioptres is a number    */
/* SOMEBODY OBTAINED. Writing one nobody obtained puts a fabricated */
/* measurement in a medical record — the same defect as the         */
/* prescription that printed "plano" for an unmeasured refraction.  */
/*                                                                  */
/* ⚠ NEEDS_CLINICAL_REVIEW — the va, iop and fundus templates       */
/* PREDATE that rule and do write numbers: VA 6/6, IOP 15 mmHg,     */
/* C:D 0.3. Each is a plausible normal, and each records a figure   */
/* the clinician may not have measured. Whether that is acceptable  */
/* documentation shorthand or a defect is a clinical and            */
/* medico-legal judgement for the founder. Raised as CS-01 in the   */
/* Clinical Safety Register and deliberately NOT changed here:      */
/* altering what lands in a patient record is his call, not mine.   */
/*                                                                  */
/* Load order: after data-model.js. Only read on a button press.    */
/* ═══════════════════════════════════════════════════════════════ */
"use strict";

/* Every template fills BLANKS ONLY. The slit-lamp, pupil and motility ones
   used to overwrite: a recorded RAPD, corneal oedema or restricted duction was
   silently replaced by the normal value — and with it the red flag — when
   "✓ Normal" was pressed to finish the rest of the step (second full audit,
   2026-10-27).

   Since v1.19.19 the boxes start empty, so the press writes every normal word
   the page used to start with (EXAM_NORMALS, js/data-model.js), plus these. */
var WNL_EXTRA = {
  va:         { "va.od_un": "6/6", "va.os_un": "6/6" },
  iop:        { "iop.od": "15", "iop.os": "15", "iop.method": "GAT" },
  slit_lamp:  {},
  pupil:      { "pupil.notes": "PERRL, no RAPD" },
  motility:   {},
  gonioscopy: { "gon.od.s": "Open (Grade 4)", "gon.os.s": "Open (Grade 4)" },
  fundus:     { "fun.od.cd_v": "0.3", "fun.os.cd_v": "0.3" },
  neuro:      { "neuro.color_od": "Normal", "neuro.notes": "Colour, fields, Amsler normal" },

  /* Binocular vision — the heaviest step in the exam (68 fields, measured).
     A routine BV screen that is entirely unremarkable previously had to be
     left blank, which is indistinguishable in the record from "not assessed".

     CATEGORICAL RESULTS ONLY, per the rule at the top of this file: no stereo
     threshold, no NPC break, no vergence range. Those are measurements. */
  bv:         { "bv.ct_type_d": "Orthophoria", "bv.ct_type_n": "Orthophoria", "bv.comitancy": "Comitant",
                "bv.w4d": "Fusion (4 dots)", "bv.w4n": "Fusion (4 dots)", "bv.correspondence": "Normal (NRC)" }
};
var WNL_ROOT = { slit_lamp: "sl.", pupil: "pupil.", motility: "mot.", fundus: "fun.", neuro: "neuro." };

/* What "✓ Normal" stands for on a step, box by box. Iris and media are left
   out: they have no box on the page, so nobody could see or correct them. */
function wnlValues(step) {
  var out = {}, k, root = WNL_ROOT[step];
  for (k in EXAM_NORMALS) if (root && k.indexOf(root) === 0 && !/\.(iris|media)$/.test(k)) out[k] = EXAM_NORMALS[k];
  for (k in WNL_EXTRA[step]) out[k] = WNL_EXTRA[step][k];
  return out;
}

/* Write them into the empty boxes — all of the step, or only the boxes in
   `only` — and return the boxes written, so that an Undo can empty exactly
   those again. */
function wnlFill(step, only, visit) {
  var vals = wnlValues(step), done = [];
  Object.keys(vals).forEach(function (path) {
    if (only && only.indexOf(path) < 0) return;
    var at = path.split("."), key = at.pop();
    var o = at.reduce(function (x, n) { return x && x[n]; }, visit || V);
    if (!o || String(o[key] === undefined || o[key] === null ? "" : o[key]).trim()) return;
    o[key] = vals[path];
    done.push(path);
  });
  return done;
}

var WNL_TEMPLATES = {};
Object.keys(WNL_EXTRA).forEach(function (step) { WNL_TEMPLATES[step] = function () { return wnlFill(step); }; });

if (typeof module !== "undefined" && module.exports) {
  module.exports = { WNL_TEMPLATES: WNL_TEMPLATES, wnlValues: wnlValues, wnlFill: wnlFill };
}
