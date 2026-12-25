/* ═══════════════════════════════════════════════════════════════ */
/* ENTOPIC — SECTION STATUS ("not assessed" is a clinical statement) */
/*                                                                  */
/* THE PROBLEM THIS SOLVES                                          */
/* ──────────────────────                                           */
/* An empty field used to mean three different things:              */
/*                                                                  */
/*   "I examined this and it was normal, I just didn't type it"     */
/*   "I deliberately chose not to examine this"                     */
/*   "I forgot"                                                     */
/*                                                                  */
/* Nobody reading the record later — the same clinician at the next */
/* visit, a colleague, a supervisor, or a court — can tell which.   */
/* In glaucoma follow-up, "gonioscopy not performed" and            */
/* "gonioscopy normal" carry completely different weight, and the   */
/* record could not distinguish them.                               */
/*                                                                  */
/* THE MODEL                                                        */
/* ─────────                                                        */
/* Four states per exam section:                                    */
/*                                                                  */
/*   ""            untouched — nothing said either way (the default) */
/*   "normal"      assessed, nothing abnormal found                 */
/*   "abnormal"    assessed, findings recorded                      */
/*   "not_done"    DELIBERATELY not assessed, with a reason         */
/*                                                                  */
/* `abnormal` is DERIVED, never asserted: if a section holds data,  */
/* it is abnormal-or-recorded regardless of what any flag says.     */
/* Data always outranks a status flag, so a stale flag can never    */
/* hide a finding that is actually in the record.                   */
/*                                                                  */
/* WHY not_done CARRIES A REASON                                    */
/* ────────────────────────────                                     */
/* "Not done" without a reason is barely better than blank. The     */
/* reason is what makes it a clinical decision rather than an       */
/* omission: patient declined, unable to cooperate, not indicated,  */
/* equipment unavailable, deferred to next visit.                   */
/*                                                                  */
/* WHAT THIS DELIBERATELY DOES NOT DO                               */
/* ─────────────────────────────────                                */
/* It does not feed the diagnostic engine. A section marked         */
/* "not_done" must NOT become a pertinent negative — that would     */
/* turn "I didn't look" into "I looked and it was fine", which is   */
/* the exact confusion this module exists to remove. The engine     */
/* sees findings, not statuses.                                     */
/*                                                                  */
/* BACKWARD COMPATIBLE: visits saved before this module have no     */
/* `sectionStatus` map. They read as "" (untouched), which is       */
/* exactly what they were.                                          */
/*                                                                  */
/* Second half (v1.17): what was ACTUALLY examined, part by part —  */
/* see "WHAT WAS ACTUALLY EXAMINED" below.                          */
/*                                                                  */
/* Load order: after data-model.js, before app.js.                  */
/* ═══════════════════════════════════════════════════════════════ */
"use strict";

var SECTION_STATES = ["", "normal", "abnormal", "not_done"];

/* Why a clinician might deliberately not assess something. Ordered by how
   often they occur in practice, commonest first. */
var NOT_DONE_REASONS = [
  "Patient declined",
  "Unable to cooperate",
  "Not clinically indicated",
  "Equipment unavailable",
  "Deferred to next visit",
  "Time constraint",
  "Contraindicated"
];

/* Sections this applies to. Documentation and history steps are excluded:
   "not assessed" is not a meaningful statement about a report or an ICD code. */
var STATUS_SECTIONS = [
  "va", "refraction", "dilation", "slit_lamp", "iop", "pupil", "motility",
  "bv", "gonioscopy", "fundus", "neuro", "investigations"
];

function sectionStatusApplies(step) {
  return STATUS_SECTIONS.indexOf(step) >= 0;
}

/* Read the stored flag. Absent on older visits — that is not an error. */
function sectionStatusRaw(visit, step) {
  var v = visit || (typeof V !== "undefined" ? V : null);
  if (!v || !v.sectionStatus) return "";
  var s = v.sectionStatus[step];
  return (s && s.state) || "";
}

function sectionStatusReason(visit, step) {
  var v = visit || (typeof V !== "undefined" ? V : null);
  if (!v || !v.sectionStatus) return "";
  var s = v.sectionStatus[step];
  return (s && s.reason) || "";
}

/* The EFFECTIVE state, which is what everything should read.

   Data wins over flags, always. If a section holds findings it reports
   "abnormal" even if somebody left it flagged "not_done" — a stale flag must
   never be able to hide a finding that is genuinely in the record. */
function sectionStatus(visit, step) {
  var v = visit || (typeof V !== "undefined" ? V : null);
  if (!v) return "";
  var hasData = (typeof stepHasData === "function") ? stepHasData(step, v) : false;
  /* stepHasData looks at one or two fields a step. Pupil sizes, a TBUT or a
     typed corneal finding were invisible to it, so a section holding them
     could still be marked "not assessed" and reported as "no record". */
  var ev = examStepState(step, v);
  var flag = sectionStatusRaw(v, step);

  if (hasData || (ev.entered && !ev.normal)) return "abnormal";
  if (flag === "normal" && v.boxes_start_empty && ev.cover === "none") return "";   /* marked, then every box emptied again */
  if (flag === "abnormal") return "";       /* claimed abnormal but empty — say nothing */
  if (!flag && ev.cover === "full") return "normal";   /* every part confirmed normal, one by one */
  if (!flag && ev.cover === "part") return "abnormal"; /* a record exists; the report says it is partial */
  return flag;                              /* "", "normal" or "not_done" */
}

/* Record a deliberate clinical statement about a section. */
function sectionStatusSet(step, state, reason) {
  if (typeof V === "undefined" || !V) return false;
  if (SECTION_STATES.indexOf(state) < 0) return false;
  if (!V.sectionStatus) V.sectionStatus = {};

  if (!state) {
    delete V.sectionStatus[step];
  } else {
    V.sectionStatus[step] = {
      state: state,
      reason: (state === "not_done") ? (reason || "") : "",
      by: (typeof CU !== "undefined" && CU) ? (CU.name || CU.username || "") : "",
      at: new Date().toISOString()
    };
  }

  /* Deliberately NOT assessing something is a clinical decision and belongs in
     the audit trail alongside the rest of the encounter. */
  if (state === "not_done" && typeof logAudit === "function") {
    try {
      logAudit("section_not_assessed",
        step + " recorded as not assessed" + (reason ? " (" + reason + ")" : ""),
        { patient_id: (typeof P !== "undefined" && P) ? P.id : null,
          visit_id: V.id || null });
    } catch (e) {}
  }
  return true;
}

/* RESULTS MARKED UNRELIABLE (v1.19.83, founder ask 2026-12-25). A section
   can hold results that the clinician does not trust: a child who would not
   fixate, a field with many fixation losses. The results stay in the record,
   but a normal result there is never counted as normal (js/engine-exclusions.js),
   the step is still suggested, and the next visit is told. */
var UNRELIABLE_REASONS = ["Poor cooperation", "Poor fixation", "Responses varied", "Poor view", "Fixation losses or false responses", "Language or understanding"];
function sectionUnreliable(visit, step) {
  var v = visit || (typeof V !== "undefined" ? V : null);
  var r = v && v.sectionReliability && v.sectionReliability[step];
  return r ? (r.reason || "Marked unreliable") : "";
}
function sectionUnreliableSet(step, reason) {
  if (typeof V === "undefined" || !V) return false;
  if (!V.sectionReliability) V.sectionReliability = {};
  if (reason === null || reason === undefined || reason === false) { delete V.sectionReliability[step]; return true; }
  V.sectionReliability[step] = { reason: String(reason || "").trim() || "Marked unreliable", by: (typeof CU !== "undefined" && CU) ? (CU.name || CU.username || "") : "", at: new Date().toISOString() };
  if (typeof logAudit === "function") { try { logAudit("section_unreliable", step + " marked unreliable (" + V.sectionReliability[step].reason + ")", { visit_id: V.id || null }); } catch (e) {} }
  return true;
}
function sectionUnreliableList(visit) {
  var v = visit || (typeof V !== "undefined" ? V : null), out = [];
  if (!v || !v.sectionReliability) return out;
  STATUS_SECTIONS.forEach(function (step) { var r = sectionUnreliable(v, step); if (r) out.push({ step: step, label: sectionLabel(step), reason: r }); });
  return out;
}
/* Not counted as examined: deliberately not done, or results not trusted. */
function sectionNotTrusted(visit, step) {
  var v = visit || (typeof V !== "undefined" ? V : null);
  return !!v && (sectionStatusRaw(v, step) === "not_done" || !!sectionUnreliable(v, step));
}

/* Everything the clinician has explicitly declined to assess this visit.
   Surfaced on the report so it travels with the record rather than being
   discoverable only by clicking through every step. */
function sectionStatusNotDone(visit) {
  var v = visit || (typeof V !== "undefined" ? V : null);
  if (!v || !v.sectionStatus) return [];
  var out = [];
  for (var i = 0; i < STATUS_SECTIONS.length; i++) {
    var step = STATUS_SECTIONS[i];
    if (sectionStatus(v, step) !== "not_done") continue;
    out.push({ step: step, label: sectionLabel(step), reason: sectionStatusReason(v, step) });
  }
  return out;
}

/* Sections nobody has said anything about at all — neither examined nor
   explicitly declined. This is the honest "incomplete examination" list. */
function sectionStatusUntouched(visit) {
  var v = visit || (typeof V !== "undefined" ? V : null);
  if (!v) return [];
  var out = [];
  for (var i = 0; i < STATUS_SECTIONS.length; i++) {
    if (sectionStatus(v, STATUS_SECTIONS[i]) === "") {
      out.push({ step: STATUS_SECTIONS[i], label: sectionLabel(STATUS_SECTIONS[i]) });
    }
  }
  return out;
}

function sectionLabel(step) {
  if (typeof STEPS !== "undefined" && STEPS) {
    for (var i = 0; i < STEPS.length; i++) if (STEPS[i].id === step) return STEPS[i].l;
  }
  return step;
}

/* A one-line completeness summary for the report and the advisory panel. */
function sectionStatusSummary(visit) {
  var v = visit || (typeof V !== "undefined" ? V : null);
  /* `partial` is a subset of the assessed ones, never a fifth bucket. */
  var counts = { assessed: 0, normal: 0, not_done: 0, untouched: 0, partial: [] };
  if (!v) return counts;
  for (var i = 0; i < STATUS_SECTIONS.length; i++) {
    var s = sectionStatus(v, STATUS_SECTIONS[i]);
    var part = examStepState(STATUS_SECTIONS[i], v);
    if (s === "abnormal" && part.cover === "part") {
      counts.partial.push({ step: STATUS_SECTIONS[i], label: sectionLabel(STATUS_SECTIONS[i]), missing: part.missing });
    }
    if (s === "abnormal") counts.assessed++;
    else if (s === "normal") counts.normal++;
    else if (s === "not_done") counts.not_done++;
    else counts.untouched++;
  }
  return counts;
}


/* ═══════════════════════════════════════════════════════════════ */
/* WHAT WAS ACTUALLY EXAMINED  (v1.17)                             */
/*                                                                  */
/* The step list used to tick a step when stepHasData() was true.   */
/* That was wrong in both directions:                               */
/*                                                                  */
/*   - ticked, though nobody had done it: history copied from the   */
/*     last visit, and a diagnosis step holding only the engine's   */
/*     own suggestions;                                             */
/*   - not ticked, though it was done: "✓ Normal" on the slit lamp  */
/*     left no trace at all.                                        */
/*                                                                  */
/* THE RULE: a part counts as examined only on something the        */
/* clinician did — an entry, or an explicit "normal". Everything    */
/* here is worked out against what the visit STARTED with:          */
/*                                                                  */
/*   - a new visit starts with its boxes empty (since v1.19.19,     */
/*     founder 2026-12-22), so any word in them is an entry, and a  */
/*     box still empty beside one is still to do;                   */
/*   - an older visit started with "WNL", "Brisk", "Full", "Clear"  */
/*     … already typed. There those words mean nobody looked, until */
/*     the clinician confirms them (EXAM_NORMALS, data-model.js).   */
/*                                                                  */
/* Display only. The diagnostic engine never reads any of this, and */
/* V.completed (which the engine does read) changes only when a     */
/* whole step is marked normal, or that is undone.                  */
/* ═══════════════════════════════════════════════════════════════ */

/* The parts of each step. `od` / `os` / `any` list the fields that count.
   `at` is the heading on the page (or `id` of a folding section) that carries
   the mark. `need`: the step is complete when every need-group has one
   complete part; a part without `need` is optional. */
function _ssEye(path, keys) {
  return { od: keys.map(function (k) { return path + ".od." + k; }),
           os: keys.map(function (k) { return path + ".os." + k; }) };
}
function _ssRx(stage) {
  var keys = /^(ar|ret|cyclo)_$/.test(stage) ? ["sph", "cyl", "ax"] : ["sph", "cyl", "ax", "add"];
  var f = function (e) { return keys.map(function (x) { return "rx." + stage + e + "_" + x; }); };
  return { od: f("od"), os: f("os") };
}
function _ssPair(prefix, keys) {
  return { od: keys.map(function (k) { return prefix + k + "_od"; }), os: keys.map(function (k) { return prefix + k + "_os"; }) };
}
function _ssBlock(id, label, at, need, fields) {
  return { id: id, l: label, at: at, need: need, od: fields.od || [], os: fields.os || [], any: fields.any || [], list: fields.list || "",
    one: need === "inv" };   /* a scan of one eye is a complete scan */
}
function _ssBv(keys) { return { any: keys.split(" ").map(function (k) { return "bv." + k; }) }; }

var EXAM_BLOCKS = {
  chief_complaint: [
    _ssBlock("cc", "Complaint", "", "cc", { any: ["cc"] }),
    _ssBlock("pattern", "Onset and pattern", "Onset", "", { any: ["temporal.onset", "temporal.duration", "temporal.course"] }),
    _ssBlock("foldars", "FOLDARS", "FOLDARS", "", { any: ["F", "O", "L", "D", "A", "R", "S"].map(function (k) { return "foldarq." + k; }) }),
    _ssBlock("sym", "Symptoms", "Select Symptoms", "cc", { any: ["symptoms"] })
  ],
  hx_ocular: [
    _ssBlock("flags", "Quick flags", "Quick Flags", "hx", { any: ["hxO.flags"] }),
    _ssBlock("detail", "Details", "", "hx", { any: ["conditions", "surgeries", "glasses_rx", "last_exam", "cl_type", "medications"].map(function (k) { return "hxO." + k; }) })
  ],
  hx_medical: [
    _ssBlock("detail", "Medical history", "", "hx", { any: ["dm", "htn", "autoimmune", "thyroid", "asthma", "eczema", "ra", "sle", "ms", "migraine",
      "conditions", "medications", "allergies", "drug_list"].map(function (k) { return "hxM." + k; }) })
  ],
  hx_family: [
    _ssBlock("detail", "Family and social", "", "hx", { any: ["hxF.glaucoma", "hxF.amd", "hxF.rd", "hxF.strabismus", "hxF.dm", "hxF.keratoconus",
      "hxF.myopia_high", "hxF.inherited", "hxF.details", "hxS.smoking", "hxS.vdu", "hxS.occupation"] })
  ],
  va: [
    _ssBlock("dist", "Distance", "Distance VA", "va", { od: ["va.od_un", "va.od_aid", "va.od_ph", "va.od_bva"], os: ["va.os_un", "va.os_aid", "va.os_ph", "va.os_bva"] }),
    _ssBlock("near", "Near", "Near VA", "", { od: ["va.od_near"], os: ["va.os_near"] }),
    _ssBlock("rem", "Remarks", "Interpretation", "", { any: ["va.ph_improves", "va.remarks"] })
  ],
  refraction: [
    _ssBlock("hab", "Current glasses", "①", "", { any: ["rx.hab_type"].concat(_ssRx("hab_").od, _ssRx("hab_").os) }),
    _ssBlock("obj", "Objective", "②", "rx", {
      od: _ssRx("ar_").od.concat(_ssRx("ret_").od, _ssRx("cyclo_").od, ["rx.ar_od", "rx.ret_od"]),
      os: _ssRx("ar_").os.concat(_ssRx("ret_").os, _ssRx("cyclo_").os, ["rx.ar_os", "rx.ret_os"]) }),
    _ssBlock("sub", "Subjective", "③", "rx", _ssRx("")),
    _ssBlock("fin", "Final prescription", "④", "", _ssRx("fin_"))
  ],
  dilation: [_ssBlock("dil", "Drops", "", "dil", { any: ["dil.drug", "dil.time"] })],
  slit_lamp: [
    _ssBlock("od", "OD", "OD", "od", { od: _ssEye("sl", ["lids", "conj", "cornea", "vh", "cells", "flare", "ns", "c", "psc", "but", "schirmer", "notes"]).od }),
    _ssBlock("os", "OS", "OS", "os", { os: _ssEye("sl", ["lids", "conj", "cornea", "vh", "cells", "flare", "ns", "c", "psc", "but", "schirmer", "notes"]).os }),
    _ssBlock("find", "Findings", "Select Findings", "", { list: "sl.findings" }),
    _ssBlock("draw", "Drawings", "", "", { any: ["sl.drawings"] })
  ],
  iop: [_ssBlock("iop", "Pressure", "", "iop", { od: ["iop.od"], os: ["iop.os"] }),
    _ssBlock("cct", "CCT", "", "", { od: ["iop.od_cct"], os: ["iop.os_cct"] })],
  pupil: [
    _ssBlock("react", "Size and reactions", "Size", "react", { od: ["pupil.od_l", "pupil.od_dk", "pupil.od_dir", "pupil.od_cons"], os: ["pupil.os_l", "pupil.os_dk", "pupil.os_dir", "pupil.os_cons"] }),
    _ssBlock("rapd", "RAPD", "RAPD", "rapd", { any: ["pupil.rapd"] }),
    _ssBlock("notes", "Notes", "", "", { any: ["pupil.notes"] })
  ],
  motility: [
    _ssBlock("mot", "Movements", "Eye movements", "mot", { any: ["versions", "ductions", "saccades", "pursuits", "hirsch", "nystagmus"].map(function (k) { return "mot." + k; }) }),
    _ssBlock("notes", "Notes", "", "", { any: ["mot.notes"] })
  ],
  bv: [
    _ssBlock("align", "Alignment", "#bvSecAlign", "bv", _ssBv("ct_d ct_n ct_type_d ct_type_n ct_lat comitancy hirsch krimsky maddox_h maddox_v vongraefe_d vongraefe_v_d vongraefe_n vongraefe_v_n thorington_d thorington_n four_bo parks gaze_notes")),
    _ssBlock("sens", "Sensory fusion", "#bvSecSens", "bv", _ssBv("w4d w4n bagolini correspondence stereo suppression fixation_od fixation_os")),
    _ssBlock("verg", "Vergence", "#bvSecVerg", "bv", _ssBv("npc_b npc_r bo_d_bl bo_d_bk bo_d_r bi_d_bl bi_d_bk bi_d_r bo_n_bl bo_n_bk bo_n_r bi_n_bl bi_n_bk bi_n_r vf_cpm vf_fail fd_d fd_n assoc_phoria aca aca_grad cac")),
    _ssBlock("accom", "Accommodation", "#bvSecAccom", "bv", _ssBv("acc_od acc_os acc_ou maf_od maf_os baf_od facility_fail nra pra mem_od mem_os")),
    _ssBlock("anal", "Analysis", "#bvSecAnalysis", "", _ssBv("sheard percival impression management notes"))
  ],
  gonioscopy: [
    _ssBlock("od", "OD", "OD", "od", { od: _ssEye("gon", ["s", "n", "i", "t", "pig", "notes"]).od }),
    _ssBlock("os", "OS", "OS", "os", { os: _ssEye("gon", ["s", "n", "i", "t", "pig", "notes"]).os })
  ],
  fundus: [
    _ssBlock("od", "OD", "OD", "od", { od: _ssEye("fun", ["cd_v", "cd_h", "nrr", "disc", "margin", "mac", "vessels", "periph", "vit", "notes"]).od }),
    _ssBlock("os", "OS", "OS", "os", { os: _ssEye("fun", ["cd_v", "cd_h", "nrr", "disc", "margin", "mac", "vessels", "periph", "vit", "notes"]).os }),
    _ssBlock("find", "Findings", "Select Findings", "", { list: "fun.findings" }),
    _ssBlock("draw", "Drawings", "", "", { any: ["fun.drawings"] })
  ],
  neuro: [
    _ssBlock("cv", "Colour vision", "Colour Vision", "n", { any: ["neuro.cv.status", "neuro.color_od", "neuro.color_os"] }),
    _ssBlock("fields", "Fields and Amsler", "Fields", "n", { any: ["neuro.cvf_od", "neuro.cvf_os", "neuro.amsler", "neuro.notes"] })
  ],
  investigations: [
    _ssBlock("oct", "OCT", "OCT", "inv", _ssPair("inv.", ["oct_rnfl", "oct_cst", "oct_ganglion"])),
    _ssBlock("vf", "Visual field", "Visual Field", "inv", { od: ["inv.vf_md_od", "inv.vf_psd_od"], os: ["inv.vf_md_os", "inv.vf_psd_os"], any: ["inv.vf_pattern"] }),
    _ssBlock("topo", "Topography", "Corneal Topography", "inv", _ssPair("inv.", ["topo"])),
    _ssBlock("pachy", "Pachymetry", "Pachymetry", "inv", _ssPair("inv.", ["pachymetry"])),
    _ssBlock("notes", "Notes", "", "inv", { any: ["inv.notes", "inv.photos"] })
  ],
  /* The engine's own suggestions are not a diagnosis anybody made. */
  diagnosis: [_ssBlock("dx", "Clinician's diagnosis", "", "dx", { any: ["final_dx", "dx_items"] })],
  plan: [
    _ssBlock("mgmt", "Management", "", "plan", { any: ["plan.mgmt", "plan.followup", "plan.education"] }),
    _ssBlock("ref", "Referral", "Referral", "plan", { any: ["plan.ref_to", "plan.ref_urgency"] })
  ]
};

/* Steps that hold no answer of their own: they show what the others hold. */
var EXAM_VIEW_STEPS = ["report", "prescription"];
/* A history step may be marked "asked, nothing to report". */
var EXAM_HISTORY_STEPS = ["hx_ocular", "hx_medical", "hx_family"];
var EXAM_MODULE_STORE = { paediatric: "paed", low_vision: "lv", contact_lens: "cl" };

/* "Not done" chosen from a list says the opposite of examined. */
var _SS_NOT_DONE = /^\s*(not (done|tested|assessed|calculated|performed)|—|-)\s*$/i;
/* Typed in place of the usual normal word ("clear and compact").
   Only decides between "examined" and "examined, with findings"; the words
   themselves are always shown beside the mark. */
var _SS_NORMAL_WORDS = /^\s*(normal|wnl|nad|clear|quiet|white (and|&) quiet|healthy|unremarkable|flat|intact|attached|full(?! thickness)|brisk|ortho|none|nil|no (cells|flare|breaks|defect|rapd|abnormal)|pink|well[- ]defined|isnt|preserved)\b/i;
var _SS_BUT = /\b(but|except|apart|with|mild|trace|early|old)\b|\+|\d/i;
function _ssNormalWords(t) { return _SS_NORMAL_WORDS.test(t) && !_SS_BUT.test(t); }

var _ssBlankCache = null;
function _ssBlank() {
  if (!_ssBlankCache && typeof blankVisit === "function") _ssBlankCache = blankVisit();
  return _ssBlankCache;
}
function _ssGet(o, path) {
  var parts = path.split(".");
  for (var i = 0; i < parts.length; i++) {
    if (o === undefined || o === null) return undefined;
    o = o[parts[i]];
  }
  return o;
}
function _ssText(x) { return String(x === undefined || x === null ? "" : x).trim(); }

/* One field:
     entered    someone put it there today
     asUsual    … and it is the usual normal word
     finding    … and it is not a normal word
     prefilled  still what the visit started with
     open       empty, though this box takes a normal word */
function examField(path, v) {
  var word = EXAM_NORMALS[path] || "", val = _ssGet(v, path), def = visitStartWord(v, path) || _ssGet(_ssBlank(), path);
  var r = { entered: false, asUsual: false, prefilled: false, open: false, carried: false, finding: false };
  if (Array.isArray(val)) r.entered = val.some(function (x) { return x !== null && x !== undefined && x !== ""; });
  else if (typeof val === "boolean") r.entered = val === true;
  else {
    var t = _ssText(val), d = _ssText(def);
    r.open = !t && !!word && !!v.boxes_start_empty;
    if (!t || _SS_NOT_DONE.test(t)) return r;
    if (d && t.toLowerCase() === d.toLowerCase()) { r.prefilled = d !== "None" || path === "pupil.rapd" || path === "mot.nystagmus"; return r; }
    r.entered = true;
    r.asUsual = !!word && t.toLowerCase() === word.toLowerCase();
    r.finding = (!!(word || d) && path.indexOf("rx.") !== 0 && !r.asUsual && !_ssNormalWords(t)) || (path === "neuro.cv.status" && t === "Defective");
  }
  /* Copied from the last visit and not yet confirmed today. */
  if (r.entered && v.carried && v.carried[path]) { r.entered = false; r.carried = true; }
  return r;
}

function _ssMark(v, step, block) {
  var m = (v.sectionStatus || {})[block ? step + "/" + block : step];
  return !!(m && m.state === "normal");
}

/* Until v1.19.21 "✓ Normal" on acuity, pressure and fundus also wrote a NUMBER
   nobody measured. A visit saved with one says so while it still stands. The
   mark lists what the press wrote; marks older than that list are taken to
   have written the number they stand beside. */
var _SS_NUMBERS = { va: ["va.od_un", "va.os_un"], iop: ["iop.od", "iop.os"], fundus: ["fun.od.cd_v", "fun.os.cd_v"] };
function examFilledByNormal(step, visit) {
  var v = visit || (typeof V !== "undefined" ? V : null), s = (v && v.sectionStatus) || {};
  return (_SS_NUMBERS[step] || []).some(function (p) {
    return _ssText(_ssGet(v, p)) === WNL_OLD_NUMBERS[p] && Object.keys(s).some(function (k) {
      if (k.split("/")[0] !== step || !s[k] || s[k].state !== "normal") return false;
      return s[k].filled ? s[k].filled.indexOf(p) >= 0 : k === step && !v.boxes_start_empty;
    });
  });
}

/* After "✓ Normal" on the fundus: the eyes whose cup:disc ratio is still to be entered. */
function examNoCupDisc(visit) {
  var v = visit || V, st = examStepState("fundus", v);
  if (st.cover !== "full" || st.sim !== null) return [];
  return ["OD", "OS"].filter(function (e) { return !_ssText(_ssGet(v, "fun." + e.toLowerCase() + ".cd_v")); });
}

/* In a practice case, examining is the press of "Examine this section". */
function _ssSim(step) {
  if (typeof SIM === "undefined" || !SIM || !SIM.active || !SIM.theCase) return null;
  return !!(SIM.revealed && SIM.revealed[step]);
}

function _ssFindingEyes(list) {
  var c = { od: 0, os: 0, n: (list || []).length };
  (list || []).forEach(function (f) {
    var e = (f && f.eye) || "";
    if (e === "OD" || e === "OU") c.od++;
    if (e === "OS" || e === "OU") c.os++;
  });
  return c;
}

/* "✓ Normal" on the whole step speaks for the parts that take a normal word,
   not for a part nobody filled (near acuity, vergence ranges). */
function _ssSpeaks(b, v) {
  return b.od.concat(b.os, b.any).some(function (p) { return v.boxes_start_empty ? !!EXAM_NORMALS[p] : examField(p, v).prefilled; });
}

/* One part of a step:
     cover    "full" | "part" | "none"
     normal   marked normal by the clinician
     prefill  has boxes for a normal word that nobody has filled or confirmed */
function examBlockState(step, b, v) {
  var sim = _ssSim(step), marked = sim === true || _ssMark(v, step, b.id) || (_ssMark(v, step, "") && _ssSpeaks(b, v));
  var out = { id: b.id, l: b.l, cover: "none", finding: false, normal: false, prefill: false, carried: false, entered: false, other: false, count: 0, od: null, os: null };
  if (b.list) {
    out.count = _ssFindingEyes(_ssGet(v, b.list)).n;
    if (out.count) { out.cover = "full"; out.finding = out.entered = out.other = true; }
    return out;
  }
  function side(paths, eye) {
    var s = { entered: false, prefill: 0, open: 0 };
    paths.forEach(function (p) {
      var f = examField(p, v);
      if (f.entered) s.entered = out.entered = true;
      if (f.entered && !f.asUsual) out.other = true;
      if (f.finding) out.finding = true;
      if (f.prefilled || f.open) s.prefill++;
      if (f.open) s.open++;
      if (f.carried) out.carried = true;
    });
    /* A finding picked for this eye is an examination of this eye. */
    var list = (step === "slit_lamp" && v.sl && v.sl.findings) || (step === "fundus" && v.fun && v.fun.findings);
    if (eye && list && _ssFindingEyes(list)[eye]) { s.entered = out.entered = out.other = out.finding = true; }
    /* A "normal" does not speak for a box that is empty again. */
    var sure = sim === true || (marked && !s.open);
    if (s.prefill && !sure) out.prefill = true;
    s.full = sure || (s.entered && !s.prefill);
    s.some = sure || s.entered;
    return s;
  }
  var sides = [];
  if (b.od.length) { out.od = side(b.od, "od"); sides.push(out.od); }
  if (b.os.length) { out.os = side(b.os, "os"); sides.push(out.os); }
  if (b.any.length) {
    var a = side(b.any, "");
    /* Beside per-eye fields a shared one (the field pattern) is an extra. */
    if (!sides.length || a.some && !sides.some(function (s) { return s.some; })) sides.push(a);
  }
  var full = sides.length > 0 && sides.every(function (s) { return s.full; });
  var some = sides.some(function (s) { return s.some; });
  out.cover = full ? "full" : some ? "part" : "none";
  /* Only one eye recorded: said in words wherever the mark is shown. */
  if (out.od && out.os && out.od.some !== out.os.some) out.eye = out.od.some ? "OD" : "OS";
  if (b.one && some && !out.prefill) out.cover = "full";
  out.normal = marked && some && !out.finding && !out.other;   /* never "normal" beside a number */
  return out;
}

/* What is still to do, in words: "OS", "rest of OD", "RAPD". */
function _ssMissing(defs, states, groups) {
  var word = function (l) { return /^[A-Z]{2}/.test(l) ? l : l.charAt(0).toLowerCase() + l.slice(1); };
  var out = [], byNeed = {};
  defs.forEach(function (b, i) {
    var s = states[i];
    if (s.prefill && s.cover !== "none") { out.push("rest of " + word(b.l)); return; }
    if (!b.need || (groups[b.need] && !s.prefill)) return;
    if (s.prefill) { out.push(word(b.l)); return; }
    (byNeed[b.need] = byNeed[b.need] || []).push({ l: word(b.l), s: s });
  });
  Object.keys(byNeed).forEach(function (n) {
    var part = byNeed[n].filter(function (x) { return x.s.cover === "part"; })[0];
    if (part) out.push((part.s.eye === "OD" ? "OS" : "OD") + (/^(pressure|distance)$/.test(part.l) ? "" : " " + part.l));
    else out.push(byNeed[n].length > 2 ? "the tests" : byNeed[n].map(function (x) { return x.l; }).join(" or "));
  });
  return out;
}

/* A whole step, as the step list and the bar on the page show it:
     cover    "full" | "part" | "skipped" | "carried" | "none" | "view"
     missing  what is still to do, in words */
function examStepState(step, visit, patient) {
  var v = visit || (typeof V !== "undefined" ? V : null);
  var out = { step: step, cover: "none", finding: false, normal: false, prefill: false, entered: false, missing: [], blocks: [], reason: "", sim: _ssSim(step) };
  if (!v || !_ssBlank()) return out;
  if (EXAM_VIEW_STEPS.indexOf(step) >= 0) { out.cover = "view"; return out; }

  if (step === "demographics") {
    var p = patient || ((typeof V !== "undefined" && v === V && typeof P !== "undefined") ? P : null) || {};
    var need = [["first_name", "first name"], ["last_name", "last name"], ["age", "age"], ["sex", "sex"]];
    out.missing = need.filter(function (n) { return !_ssText(p[n[0]]); }).map(function (n) { return n[1]; });
    out.entered = out.missing.length < need.length;
    out.cover = !out.missing.length ? "full" : out.entered ? "part" : "none";
    return out;
  }

  /* One code for each diagnosis the clinician chose (js/clinician-dx.js).
     Nothing chosen: nothing to code, so neither done nor left. */
  if (step === "coding") {
    var chosen = (typeof dxChosen === "function") ? dxChosen(v) : [];
    var coded = chosen.filter(function (x) { return x.code; }).length;
    out.entered = coded > 0;
    out.cover = !chosen.length ? "view" : coded === chosen.length ? "full" : coded ? "part" : "none";
    if (out.cover === "part") out.missing.push((chosen.length - coded) + " to code");
    return out;
  }

  /* Optional modules and clinic packs: any answer of their own. */
  if (!EXAM_BLOCKS[step]) {
    var key = EXAM_MODULE_STORE[step], store = key ? v[key] : (v.clinic && v.clinic[step]);
    var any = Object.keys(store || {}).some(function (k) {
      if (key) return examField(key + "." + k, v).entered;
      var t = _ssText(store[k]); return !!t && t !== "false" && !_SS_NOT_DONE.test(t);
    });
    out.entered = any; out.cover = any ? "full" : "none";
    return out;
  }

  var groups = {}, carried = false, other = false;
  out.blocks = EXAM_BLOCKS[step].map(function (b) {
    var s = examBlockState(step, b, v);
    if (s.finding) out.finding = true;
    if (s.entered) out.entered = true;
    if (s.other) other = true;
    if (s.prefill) out.prefill = true;
    if (s.carried) carried = true;
    if (b.need) groups[b.need] = groups[b.need] || s.cover === "full";
    return s;
  });
  var some = out.blocks.some(function (s) { return s.cover !== "none"; });
  var complete = Object.keys(groups).every(function (g) { return groups[g]; }) && !out.prefill;
  var history = EXAM_HISTORY_STEPS.indexOf(step) >= 0;

  /* The mark alone settles a history step ("asked, nothing to report"). On an
     exam step it stands for the boxes it wrote, and those are read themselves. */
  var mark = _ssMark(v, step, "") && (!v.boxes_start_empty || history);
  if (mark || out.sim === true || (complete && some)) { out.cover = "full"; out.normal = !out.finding && !other; }
  else if (some) out.cover = "part";
  else if (sectionStatusRaw(v, step) === "not_done") { out.cover = "skipped"; out.reason = sectionStatusReason(v, step); }
  if (carried && (out.cover === "none" || (history && !_ssMark(v, step, "")))) { out.cover = "carried"; out.carried = true; }

  if (out.cover === "part") out.missing = _ssMissing(EXAM_BLOCKS[step], out.blocks, groups);
  return out;
}

/* Does this step hold anything a person entered today? */
function sectionHasEvidence(step, visit) { return examStepState(step, visit).entered; }

/* Which boxes of a mark belong to a part. A sentence in the notes speaks for
   the whole step, so it goes when any part of the step is undone. */
function _ssWroteFor(b, filled) {
  var own = b.od.concat(b.os, b.any);
  return (filled || []).filter(function (p) { return own.indexOf(p) >= 0 && !/\.notes$/.test(p); });
}

/* What a mark wrote into a box, now or in an earlier version. */
function _ssStill(v, path, step) {
  var t = _ssText(_ssGet(v, path));
  return !!t && (t === wnlValues(step)[path] || t === WNL_OLD_NUMBERS[path]);
}

/* Can this part's "normal" be taken back? */
function examCanUndo(step, id, visit) {
  var v = visit || V, b = (EXAM_BLOCKS[step] || []).filter(function (x) { return x.id === id; })[0];
  if (!b || _ssMark(v, step, id)) return !!b;
  if (!_ssMark(v, step, "")) return false;
  return examBlockState(step, b, v).normal ||
    _ssWroteFor(b, v.sectionStatus[step].filled).some(function (p) { return _ssStill(v, p, step); });
}

/* The clinician says: this step (or one part of it) was examined and normal.
   One part writes its normal words into its empty boxes. The whole step's words
   are written by "✓ Normal" (js/wnl-templates.js), which passes the boxes it
   wrote as `filled`. Undo empties exactly those boxes again. */
function sectionMarkNormal(step, block, off, filled) {
  if (typeof V === "undefined" || !V) return false;
  if (!V.sectionStatus) V.sectionStatus = {};
  var key = block ? step + "/" + block : step, defs = EXAM_BLOCKS[step] || [];
  var def = defs.filter(function (b) { return b.id === block; })[0];
  if (off) {
    var wrote = (V.sectionStatus[key] || {}).filled || [];
    if (block && _ssMark(V, step, "")) {          /* one part of a step marked whole: the others keep theirs */
      var m = V.sectionStatus[step], keep = defs.filter(function (b) {
        return b.id !== block && !_ssMark(V, step, b.id) && (_ssSpeaks(b, V) || _ssWroteFor(b, m.filled).length);
      });
      wrote = wrote.concat(m.filled || []);
      delete V.sectionStatus[step];
      keep.forEach(function (b) {
        V.sectionStatus[step + "/" + b.id] = { state: "normal", reason: "", by: m.by || "", at: m.at || "", filled: _ssWroteFor(b, m.filled) };
      });
    }
    delete V.sectionStatus[key];
    wrote.forEach(function (p) {
      if (def && !/\.notes$/.test(p) && _ssWroteFor(def, [p]).length === 0) return;
      var at = p.split("."), k = at.pop(), o = _ssGet(V, at.join("."));
      if (o && _ssStill(V, p, step)) o[k] = "";
    });
    /* The engine reads V.completed: an emptied step was not examined. */
    var i = (V.completed || []).indexOf(step);
    if (i >= 0 && typeof stepHasData === "function" && !stepHasData(step, V)) V.completed.splice(i, 1);
    return true;
  }
  if (sectionStatusRaw(V, step) === "not_done") delete V.sectionStatus[step];
  if (def && V.boxes_start_empty) filled = wnlFill(step, def.od.concat(def.os, def.any).filter(function (p) { return !!EXAM_NORMALS[p]; }));
  var was = V.sectionStatus[key] || {};                    /* pressed twice */
  if (was.filled) filled = was.filled.concat(filled || []);
  else if (was.state === "normal" && !V.boxes_start_empty) filled = null;   /* an older mark: what it wrote is not known */
  V.sectionStatus[key] = { state: "normal", reason: "",
    by: (typeof CU !== "undefined" && CU) ? (CU.name || CU.username || "") : "", at: new Date().toISOString() };
  if (filled) V.sectionStatus[key].filled = filled;
  /* The whole step was examined: the engine no longer suggests doing it. */
  if (!block && sectionStatusApplies(step) && V.completed && V.completed.indexOf(step) < 0) V.completed.push(step);
  return true;
}

/* A few words of what the step holds, so it need not be opened to see. */
function examStepBrief(step, visit, patient) {
  var v = visit || (typeof V !== "undefined" ? V : null);
  if (!v) return "";
  var st = examStepState(step, v, patient), g = function (p) { return _ssText(_ssGet(v, p)); };
  /* Named eyes: "6/9 / 6/18" is hard to read, and "– / 22" easy to misread. */
  var pair = function (a, b, unit) { return [a ? "OD " + a : "", b ? "OS " + b : ""].filter(Boolean).join(", ") + (unit && (a || b) ? " " + unit : ""); };
  var first = function () { for (var i = 0; i < arguments.length; i++) if (g(arguments[i])) return g(arguments[i]); return ""; };
  var finds = function (list) {
    if (!list || !list.length) return "";
    var t = (typeof recFindingTexts === "function") ? recFindingTexts(list) : [];
    return list.length + (list.length === 1 ? " finding" : " findings") + (t.length ? ": " + t.join(", ") : "");
  };
  var doneParts = function () {
    return st.blocks.filter(function (b) { return b.cover !== "none"; }).map(function (b) { return b.l; }).join(", ");
  };
  /* What is not normal, in the clinician's own words. */
  var typed = function () {
    var out = [];
    (EXAM_BLOCKS[step] || []).forEach(function (b) {
      b.od.concat(b.os, b.any).forEach(function (p) {
        if (!examField(p, v).finding) return;
        var k = p.split("."), eye = k.indexOf("od") >= 0 || /^od_/.test(k[k.length - 1]) ? "OD " : k.indexOf("os") >= 0 || /^os_/.test(k[k.length - 1]) ? "OS " : "";
        out.push(eye + ({ conj: "conjunctiva", ns: "lens NS", c: "lens C", psc: "lens PSC", nrr: "rim", mac: "macula", periph: "periphery", vit: "vitreous", hirsch: "Hirschberg", od_dir: "direct", os_dir: "direct", od_cons: "consensual", os_cons: "consensual" }[k[k.length - 1]] || k[k.length - 1]) + ": " + g(p));
      });
    });
    return out.join(", ");
  };
  var join = function () { return Array.prototype.filter.call(arguments, Boolean).join(" · "); };
  switch (step) {
    case "demographics": var p = patient || (typeof P !== "undefined" ? P : null) || {};
      return join(_ssText(p.age) ? _ssText(p.age) + " y" : "", _ssText(p.sex));
    case "chief_complaint": return g("cc").replace(/\s+/g, " ") || (v.symptoms && v.symptoms.length ? v.symptoms.length + (v.symptoms.length === 1 ? " symptom" : " symptoms") : "");
    case "hx_ocular": return first("hxO.conditions", "hxO.surgeries", "hxO.medications") || (v.hxO && v.hxO.flags && v.hxO.flags.length ? v.hxO.flags.length + " flagged" : "");
    case "hx_medical":
      var n = ["dm", "htn", "autoimmune", "thyroid", "asthma", "eczema", "ra", "sle", "ms", "migraine"].filter(function (k) { return v.hxM && v.hxM[k] === true; });
      return join((typeof MED_FLAGS !== "undefined" ? MED_FLAGS.filter(function (f) { return n.indexOf(f.key) >= 0; }).map(function (f) { return f.label; }).join(", ") : n.join(", ")),
        g("hxM.conditions"), g("hxM.allergies") ? "Allergies: " + g("hxM.allergies") : "");
    case "hx_family": return g("hxF.details") || (st.entered ? "Recorded" : "");
    case "va": return pair(first("va.od_bva", "va.od_aid", "va.od_un"), first("va.os_bva", "va.os_aid", "va.os_un"));
    case "refraction": return pair(first("rx.fin_od_sph", "rx.od_sph"), first("rx.fin_os_sph", "rx.os_sph")) || doneParts();
    case "dilation": return g("dil.drug");
    case "slit_lamp": return join(finds(v.sl && v.sl.findings), typed());
    case "iop": return pair(g("iop.od"), g("iop.os"), "mmHg");
    case "pupil": var r = examField("pupil.rapd", v);
      return join(r.entered ? "RAPD " + g("pupil.rapd") : st.blocks[1] && st.blocks[1].cover === "full" ? "No RAPD" : "", typed().replace(/(, )?rapd: O[DS]/, ""));
    case "gonioscopy": return pair(first("gon.od.s", "gon.od.i"), first("gon.os.s", "gon.os.i"));
    case "fundus": var cd = pair(g("fun.od.cd_v"), g("fun.os.cd_v")); return join(finds(v.fun && v.fun.findings), cd ? "C/D " + cd : "", typed());
    case "neuro": return join(first("neuro.cv.status", "neuro.color_od") ? "Colour " + first("neuro.cv.status", "neuro.color_od").toLowerCase() : "", typed().replace(/(, )?status: Defective/, ""));
    case "diagnosis": return ((typeof dxChosen === "function" && typeof dxItemText === "function") ? dxChosen(v).map(dxItemText).join("; ") : "") || g("final_dx").replace(/\s+/g, " ");
    case "coding": return (typeof dxChosen === "function") ? dxChosen(v).map(function (x) { return x.code; }).filter(Boolean).join(", ") : "";
    case "plan": return join(first("plan.mgmt", "plan.education").replace(/\s+/g, " "), g("plan.followup"), g("plan.ref_to") ? "Refer: " + g("plan.ref_to") : "");
    case "motility": return typed() || g("mot.notes");
    default: return doneParts();
  }
}

if (typeof module !== "undefined" && module.exports) {
  module.exports = {
    SECTION_STATES: SECTION_STATES,
    NOT_DONE_REASONS: NOT_DONE_REASONS,
    STATUS_SECTIONS: STATUS_SECTIONS,
    sectionStatusApplies: sectionStatusApplies,
    sectionStatus: sectionStatus,
    sectionStatusRaw: sectionStatusRaw,
    sectionStatusReason: sectionStatusReason,
    sectionStatusSet: sectionStatusSet,
    sectionStatusNotDone: sectionStatusNotDone,
    sectionStatusUntouched: sectionStatusUntouched,
    sectionStatusSummary: sectionStatusSummary,
    sectionLabel: sectionLabel,
    EXAM_BLOCKS: EXAM_BLOCKS, examField: examField, examBlockState: examBlockState, examStepState: examStepState,
    examStepBrief: examStepBrief, examFilledByNormal: examFilledByNormal, examNoCupDisc: examNoCupDisc, examCanUndo: examCanUndo, sectionMarkNormal: sectionMarkNormal, sectionHasEvidence: sectionHasEvidence
  };
}
