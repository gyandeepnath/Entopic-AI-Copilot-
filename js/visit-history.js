/* ═══════════════════════════════════════════════════════════════ */
/* ENTOPIC — VISIT HISTORY: CARRY-FORWARD AND TRENDS               */
/*                                                                  */
/* Entopic was excellent at one patient, one encounter, one moment, */
/* and weak across TIME.                                            */
/*                                                                  */
/* ── A CORRECTION TO THE PHASE 2 REVIEW ──                         */
/* That review recorded HF-01 as "a follow-up starts blank". That   */
/* was WRONG. startFollowUpVisit() in js/ui-chart.js already        */
/* carried history forward — it deep-copied hxO, hxM, hxF and hxS   */
/* wholesale from the last completed visit.                         */
/*                                                                  */
/* The real problem was worse than the one I reported, and the      */
/* opposite shape: the copy was INVISIBLE AND UNCONFIRMED. Last     */
/* visit's history appeared as this visit's record with nothing to  */
/* say it had been copied, so a year-old medication list read as    */
/* today's. That is a documentation hazard, not a missing feature.  */
/*                                                                  */
/* This module replaces the blanket copy with a marked, per-field   */
/* one, so the clinician can see what was carried and confirm it.   */
/*                                                                  */
/*   Nothing could be seen over time. No IOP trend, no refraction    */
/*   trend, no C:D trend. Glaucoma, myopia control and AMD are       */
/*   managed by comparing today with last year, and none of that     */
/*   was possible.                                                   */
/*                                                                  */
/* ── THE SAFETY RULE FOR CARRY-FORWARD ──                          */
/*                                                                  */
/* Copying last visit's data into this visit is a documentation      */
/* hazard if done silently: it manufactures a record of an           */
/* examination that did not happen. So:                              */
/*                                                                  */
/*   1. ONLY history-type fields carry — past ocular history,        */
/*      systemic history, family history, habitual spectacle Rx.     */
/*      These are statements about the patient that remain true      */
/*      until changed.                                               */
/*                                                                  */
/*   2. NO EXAMINATION FINDING EVER CARRIES. Not VA, not IOP, not    */
/*      slit lamp, not fundus, not fields. Those are measurements    */
/*      taken today or not taken at all. This is the same rule that  */
/*      governs the "Normal" templates.                              */
/*                                                                  */
/*   3. Everything carried is marked in `V.carried` and shown as     */
/*      carried in the UI, and it does NOT count as assessed until   */
/*      the clinician confirms it.                                   */
/*                                                                  */
/* Load order: after storage.js (needs getPatientVisits).           */
/* ═══════════════════════════════════════════════════════════════ */
"use strict";

/* Fields that describe the patient rather than today's examination.
   Each entry is [section, field]. Reviewed against the safety rule above:
   nothing here is a measurement of the eye taken at a visit. */
var CARRY_FIELDS = [
  ["hxO", "conditions"], ["hxO", "surgeries"], ["hxO", "glasses_rx"],
  ["hxO", "cl_type"], ["hxO", "medications"], ["hxO", "last_exam"],
  ["hxM", "conditions"], ["hxM", "medications"], ["hxM", "allergies"],
  ["hxF", "details"],
  ["hxS", "smoking"], ["hxS", "vdu"], ["hxS", "occupation"]
];

/* Boolean history flags. Same reasoning: a patient who had diabetes last year
   still has it. */
var CARRY_FLAGS = [
  ["hxM", "dm"], ["hxM", "htn"], ["hxM", "autoimmune"], ["hxM", "thyroid"],
  ["hxM", "asthma"], ["hxM", "eczema"], ["hxM", "ra"], ["hxM", "sle"],
  ["hxM", "ms"], ["hxM", "migraine"],
  ["hxF", "glaucoma"], ["hxF", "amd"], ["hxF", "rd"], ["hxF", "strabismus"],
  ["hxF", "dm"], ["hxF", "keratoconus"], ["hxF", "myopia_high"], ["hxF", "inherited"]
];

/* Array-valued history. */
var CARRY_ARRAYS = [["hxO", "flags"], ["hxM", "drug_list"]];

/* Seed a new visit from the patient's last one.
   Returns a count of what was carried, so the UI can say so. */
function carryForward(visit, prev) {
  if (!visit || !prev) return 0;
  var n = 0;
  visit.carried = visit.carried || {};

  function mark(sec, field) {
    visit.carried[sec + "." + field] = true;
    n++;
  }

  CARRY_FIELDS.forEach(function (pair) {
    var sec = pair[0], f = pair[1];
    if (!visit[sec] || !prev[sec]) return;
    if (visit[sec][f]) return;                  /* never overwrite today's entry */
    if (!prev[sec][f]) return;
    visit[sec][f] = prev[sec][f];
    mark(sec, f);
  });

  CARRY_FLAGS.forEach(function (pair) {
    var sec = pair[0], f = pair[1];
    if (!visit[sec] || !prev[sec]) return;
    if (visit[sec][f]) return;
    if (prev[sec][f] !== true) return;
    visit[sec][f] = true;
    mark(sec, f);
  });

  CARRY_ARRAYS.forEach(function (pair) {
    var sec = pair[0], f = pair[1];
    if (!visit[sec] || !prev[sec]) return;
    if (visit[sec][f] && visit[sec][f].length) return;
    if (!Array.isArray(prev[sec][f]) || !prev[sec][f].length) return;
    visit[sec][f] = prev[sec][f].slice();
    mark(sec, f);
  });

  if (n) {
    visit.carried_from = prev.id || null;
    visit.carried_at = new Date().toISOString();
  }
  return n;
}

function isCarried(visit, section, field) {
  var v = visit || (typeof V !== "undefined" ? V : null);
  return !!(v && v.carried && v.carried[section + "." + field]);
}

/* The clinician has looked at a carried value and accepted or changed it.
   Either way it stops being "carried" and becomes this visit's own record. */
function confirmCarried(section, field) {
  if (typeof V === "undefined" || !V || !V.carried) return;
  delete V.carried[section + "." + field];
}

function carriedCount(visit) {
  var v = visit || (typeof V !== "undefined" ? V : null);
  if (!v || !v.carried) return 0;
  return Object.keys(v.carried).length;
}


/* ═══════════════════════════════════════════════════════════════ */
/* TRENDS                                                          */
/*                                                                  */
/* Read-only derivation over stored visits. No clinical             */
/* interpretation whatsoever: this returns the numbers that were    */
/* recorded, in date order, and nothing else. It does NOT say       */
/* whether a trend is worsening, does not compute a rate of         */
/* progression, and does not raise an alert — every one of those    */
/* would be a clinical claim requiring evidence this product does   */
/* not yet have.                                                    */
/* ═══════════════════════════════════════════════════════════════ */

/* What can be plotted. `get` pulls the value out of a stored visit wrapper.
   NOTE the wrapper: the visit date lives on the stored record, not on the
   visit data object. */
var TREND_METRICS = {
  iop_od:  { label: "IOP — right", unit: "mmHg", get: function (d) { return num(d.iop && d.iop.od); } },
  iop_os:  { label: "IOP — left",  unit: "mmHg", get: function (d) { return num(d.iop && d.iop.os); } },
  cd_od:   { label: "C:D ratio — right", unit: "", get: function (d) { return num(d.fun && d.fun.od && d.fun.od.cd_v); } },
  cd_os:   { label: "C:D ratio — left",  unit: "", get: function (d) { return num(d.fun && d.fun.os && d.fun.os.cd_v); } },
  md_od:   { label: "Visual field MD — right", unit: "dB", get: function (d) { return num(d.inv && d.inv.vf_md_od); } },
  md_os:   { label: "Visual field MD — left",  unit: "dB", get: function (d) { return num(d.inv && d.inv.vf_md_os); } },
  rnfl_od: { label: "RNFL — right", unit: "µm", get: function (d) { return num(d.inv && d.inv.oct_rnfl_od); } },
  rnfl_os: { label: "RNFL — left",  unit: "µm", get: function (d) { return num(d.inv && d.inv.oct_rnfl_os); } }
};

function num(x) {
  if (x === undefined || x === null || x === "") return null;
  var n = parseFloat(x);
  return isFinite(n) ? n : null;
}

/* Points for one metric, oldest first. Visits with no value are skipped
   rather than plotted as zero — a missing measurement is not a measurement
   of zero, and drawing it as one would be a fabricated data point. */
function trendSeries(patientId, metric) {
  var spec = TREND_METRICS[metric];
  if (!spec || typeof getPatientVisits !== "function") return [];
  var visits = getPatientVisits(patientId) || [];
  var out = [];
  for (var i = 0; i < visits.length; i++) {
    var w = visits[i];
    var d = w.data || w;
    var val = spec.get(d);
    if (val === null) continue;
    out.push({ date: w.date || "", value: val, visit_id: w.id || null });
  }
  return out.sort(function (a, b) { return String(a.date).localeCompare(String(b.date)); });
}

/* Every metric that has at least two points — i.e. everything there is
   actually a trend for. Two is the minimum that means anything. */
function trendsAvailable(patientId) {
  var out = [];
  for (var k in TREND_METRICS) {
    if (!Object.prototype.hasOwnProperty.call(TREND_METRICS, k)) continue;
    var s = trendSeries(patientId, k);
    if (s.length >= 2) out.push({ metric: k, label: TREND_METRICS[k].label,
                                  unit: TREND_METRICS[k].unit, points: s });
  }
  return out;
}

/* ── THE HISTORY, AS LINES ─────────────────────────────────────────
   Everything recorded on the three history steps, ticked or typed. The
   report, the letter, the SOAP note, the chart and the next-visit summary
   each picked their own few fields, and none printed what was only TICKED:
   a patient ticked "Diabetes Mellitus" had a report and a referral letter
   that said nothing about it. All of them read these two functions now.

   A tick the typed text already says is not printed twice ("Diabetes for 8
   years" beside the Diabetes tick), unless that text also says no to
   something: then every tick is printed, because the tick may be it. */
var HISTORY_SAID = {
  dm: /diabet|\bsugar\b/i, htn: /hypertens|blood pressure|\bbp\b|\bhtn\b/i, autoimmune: /autoimmun/i,
  thyroid: /thyro/i, asthma: /asthma|atop/i, eczema: /eczema|dermatitis/i, ra: /rheumatoid/i,
  sle: /lupus|\bsle\b/i, ms: /multiple sclerosis/i, migraine: /migraine/i,
  glaucoma: /glaucoma/i, amd: /\bamd\b|\barmd\b|macular degeneration/i, rd: /retinal detachment/i,
  strabismus: /squint|strabism|lazy eye/i, keratoconus: /keratoconus/i, myopia_high: /high myop/i, inherited: /inherit|heredit|dystroph/i,
  cl_wear: /contact lens/i, trauma: /trauma|injur/i, surgery: /surg|operat|lasik/i,
  blepharitis: /blepharitis/i, uveitis: /uveitis|iritis/i, herpes: /herpe|zoster|\bhsv\b|\bhzv\b/i,
  amblyopia: /amblyop|lazy eye/i
};
function historyTicked(flags, isOn, said) {
  var text = String(said || ""), denies = /\b(?:no|not|nil|never|denies|without)\b/i.test(text);
  return (flags || []).filter(function (f) {
    return isOn(f.key) && (denies || !HISTORY_SAID[f.key] || !HISTORY_SAID[f.key].test(text));
  }).map(function (f) {
    return f.label.replace(/^History of /, "").replace(/ History$/, "").replace(/^CL — (.*)$/, "$1 contact lenses");
  });
}
/* The ticked and typed parts of one visit: { eye, medical, family }, each a
   list of short texts, ticks first. */
function historyParts(d) {
  var o = (d && d.hxO) || {}, m = (d && d.hxM) || {}, f = (d && d.hxF) || {};
  var t = function (x) { return String(x === null || x === undefined ? "" : x).trim().replace(/[.;,]+$/, ""); };
  var oc = Array.isArray(o.flags) ? o.flags : [];
  var saidEye = [t(o.conditions), t(o.surgeries) && "surgery", (t(o.cl_type) || oc.some(function (k) { return /^cl_(?!wear)/.test(k); })) && "contact lens"]
    .filter(Boolean).join("; ");
  var of = typeof OCULAR_HISTORY_FLAGS !== "undefined" ? OCULAR_HISTORY_FLAGS : [];
  var mf = typeof MED_FLAGS !== "undefined" ? MED_FLAGS : [];
  var ff = typeof FAMILY_FLAGS !== "undefined" ? FAMILY_FLAGS : [];
  return {
    eye: historyTicked(of, function (k) { return oc.indexOf(k) >= 0; }, saidEye).concat([t(o.conditions), t(o.surgeries)]).filter(Boolean),
    medical: historyTicked(mf, function (k) { return m[k] === true; }, t(m.conditions)).concat(t(m.conditions)).filter(Boolean),
    family: historyTicked(ff, function (k) { return f[k] === true; }, t(f.details)).concat(t(f.details)).filter(Boolean)
  };
}
/* [{ label, text }], only what was recorded. A line still holding something
   copied from the last visit that nobody confirmed says so. */
function historyLines(d) {
  if (!d) return [];
  var o = d.hxO || {}, m = d.hxM || {}, s = d.hxS || {}, p = historyParts(d), carried = Object.keys(d.carried || {});
  var out = [];
  var add = function (label, text, own) {
    var x = String(text === null || text === undefined ? "" : text).trim().replace(/[.;,]+$/, "");
    if (!x) return;
    var copied = carried.some(function (k) { return own.test(k); });
    out.push({ label: label, text: x + (copied ? " (copied from the last visit, not confirmed)" : "") });
  };
  add("Ocular history", p.eye.join("; "), /^hxO\.(?:conditions|surgeries|flags)$/);
  add("Eye medicines", o.medications, /^hxO\.medications$/);
  add("Contact lenses", o.cl_type, /^hxO\.cl_type$/);
  add("Current glasses", o.glasses_rx, /^hxO\.glasses_rx$/);
  add("Last eye exam", o.last_exam, /^hxO\.last_exam$/);
  add("Medical history", p.medical.join("; "), /^hxM\.(?!medications|allergies|drug_list)/);
  add("Medications", m.medications, /^hxM\.medications$/);
  add("Allergies", m.allergies, /^hxM\.allergies$/);
  add("Family history", p.family.join("; "), /^hxF\./);
  add("Occupation", s.occupation, /^hxS\.occupation$/);
  add("Smoking", s.smoking && String(s.smoking).toLowerCase(), /^hxS\.smoking$/);
  add("Screen use", s.vdu && s.vdu + " hours a day", /^hxS\.vdu$/);
  return out;
}

/* ═══════════════════════════════════════════════════════════════ */
/* NEXT-VISIT SUMMARY                                               */
/*                                                                  */
/* What a practitioner needs in front of them when a patient comes  */
/* back, picked out of the stored visits (founder request,          */
/* 2026-12-21). It selects; it never interprets and never adds. The */
/* complete record is untouched and one step away on the chart.     */
/*                                                                  */
/* A diagnosis here is the clinician's own (js/clinician-dx.js). The */
/* engine's list is not in the summary at all; an urgent ALERT that  */
/* was raised is, named as an alert.                                */
/*                                                                  */
/* WHICH ITEMS BELONG HERE is a clinical judgement, listed for the  */
/* founder in NEEDS_REVIEW.md ("Next-visit summary").               */
/* ═══════════════════════════════════════════════════════════════ */
var NV_NUMBER_VISITS = 3;             /* how many visits the numbers table compares */

/* Completed visits with their data, newest first. An archived visit is a
   stub without data and cannot be summarised. */
function _nvDone(visits, openId) {
  return (visits || []).filter(function (v) {
    return v && v.status === "completed" && !v.deleted && v.data && v.id !== openId;
  }).sort(function (a, b) { return String(b.date || "").localeCompare(String(a.date || "")); });
}
function _nvEyes(od, os) {
  var t = function (x) { return String(x === null || x === undefined ? "" : x).trim(); };
  return (t(od) || t(os)) ? { od: t(od) || "—", os: t(os) || "—" } : null;
}
function _nvRx(rx, eye) {
  if (!rx) return "";
  var read = function (pre) {
    var k = function (x) { return String(rx[pre + eye + "_" + x] || "").trim(); };
    var p = [k("sph"), k("cyl"), k("ax") ? "x " + k("ax") : ""].filter(Boolean).join(" ");
    return p + (k("add") ? (p ? ", " : "") + "add " + k("add") : "");
  };
  return read("fin_") || read("");
}

/* The measured values a clinician compares between visits. */
var NV_NUMBERS = [
  ["Best corrected vision", function (d) { return d.va && _nvEyes(d.va.od_bva, d.va.os_bva); }],
  ["Vision, unaided", function (d) { return d.va && _nvEyes(d.va.od_un, d.va.os_un); }],
  ["Prescription", function (d) { return _nvEyes(_nvRx(d.rx, "od"), _nvRx(d.rx, "os")); }],
  ["IOP (mmHg)", function (d) { return d.iop && _nvEyes(d.iop.od, d.iop.os); }],
  ["Cup:disc, vertical", function (d) { return d.fun && _nvEyes(d.fun.od && d.fun.od.cd_v, d.fun.os && d.fun.os.cd_v); }],
  ["Visual field MD (dB)", function (d) { return d.inv && _nvEyes(d.inv.vf_md_od, d.inv.vf_md_os); }],
  ["RNFL (µm)", function (d) { return d.inv && _nvEyes(d.inv.oct_rnfl_od, d.inv.oct_rnfl_os); }]
];

function nextVisitSummary(visits, patient, opts) {
  opts = opts || {};
  var done = _nvDone(visits, opts.openId);
  if (!done.length) return null;
  var now = opts.now || Date.now(), last = done[0], d = last.data, plan = d.plan || {}, hx = d.hxM || {};
  var t = function (x) { return String(x === null || x === undefined ? "" : x).trim(); };
  var seen = Date.parse(last.date);

  /* Diagnoses from earlier visits that the last one does not repeat. */
  var known = {}, earlier = [];
  dxDiagnoses(d).forEach(function (x) { known[x.text.toLowerCase()] = 1; });
  done.slice(1).forEach(function (v) {
    dxDiagnoses(v.data).forEach(function (x) {
      if (known[x.text.toLowerCase()]) return;
      known[x.text.toLowerCase()] = 1;
      earlier.push({ date: v.date || "", text: dxItemText(x) });
    });
  });

  var due = null, days = (t(plan.followup) && typeof anFollowupDays === "function") ? anFollowupDays(plan.followup) : null;
  if (days !== null && !isNaN(seen)) {
    due = { date: new Date(seen + days * 864e5).toISOString(), overdue: seen + days * 864e5 < now };
  }

  var cols = done.slice(0, NV_NUMBER_VISITS);
  var numbers = NV_NUMBERS.map(function (m) {
    return { label: m[0], cells: cols.map(function (v) { return m[1](v.data) || null; }) };
  }).filter(function (r) { return r.cells.some(Boolean); });

  var hist = historyParts(d);
  var drugs = [t(hx.medications), t(d.hxO && d.hxO.medications)].concat((Array.isArray(hx.drug_list) ? hx.drug_list : []).map(function (x) {
    return t(x && typeof x === "object" ? (x.name || x.n || x.drug || x.label) : x);
  })).filter(Boolean);
  var texts = function (f) { return typeof recFindingTexts === "function" ? recFindingTexts(f) : []; };

  return {
    id: last.id, date: last.date || "", by: last.authored_by || last.updated_by || "",
    days: isNaN(seen) ? null : Math.max(0, recDayGap(seen, now)),
    visits: done.length, amended: typeof recIsAmended === "function" && recIsAmended(last),
    diagnoses: dxDiagnoses(d).map(dxItemText), differentials: dxDifferentials(d).map(dxItemText),
    earlier: earlier.slice(0, 5),
    complaint: t(d.cc),
    plan: planItems(d), followup: t(plan.followup), due: due, advice: t(plan.education),
    referral: t(plan.ref_to) ? t(plan.ref_to) + (t(plan.ref_urgency) ? ", " + t(plan.ref_urgency) : "") : "",
    findings: texts(d.sl && d.sl.findings).concat(texts(d.fun && d.fun.findings))
      .concat(d.pupil && t(d.pupil.rapd) && d.pupil.rapd !== "None" ? ["RAPD " + d.pupil.rapd] : []),
    not_done: typeof sectionStatusNotDone === "function" ? sectionStatusNotDone(d) : [],
    unreliable: typeof sectionUnreliableList === "function" ? sectionUnreliableList(d) : [],
    tests: ((patient && Array.isArray(patient.orders)) ? patient.orders : []).filter(function (o) {
      return o && (o.status === "ordered" || o.status === "in_progress" || o.status === "completed");
    }),
    alerts: (d.alerts || []).filter(function (a) { return a && a.l === "urgent" && a.m; }).map(function (a) { return a.m; }),
    allergies: t(hx.allergies), conditions: hist.medical, eye_history: hist.eye,
    medicines: drugs.filter(function (x, i) { return drugs.indexOf(x) === i; }),
    dates: cols.map(function (v) { return v.date || ""; }), numbers: numbers
  };
}

/* ── A VISIT SAVED BY AN EARLIER BUILD ─────────────────────────────
   Opening a saved visit assigned its data straight to V. A visit saved
   before a section existed (orbit, modules, the expanded binocular block,
   …) — or one restored from an older backup, or synced from a device on
   an older version — has no such section, and every exam page that reads
   it threw. The render guard caught the throw, so the clinician saw a
   stale panel or a "something went wrong" banner on EVERY step: the visit
   could not be examined at all. Measured: a visit saved as { cc } alone
   failed on the VA, refraction, slit-lamp, pupil, BV and fundus pages.

   So a visit is brought up to the current SHAPE when it is opened:
     - a missing section or field is added from blankVisit();
     - a recorded value is never overwritten;
     - a section holding the wrong kind of value (a string where an object
       belongs) is replaced by the empty section, and the original is KEPT
       under _legacy_values so nothing a clinician wrote is ever discarded.
   A visit saved before the boxes started empty is marked as such, so the
   normal words it began with are still not taken for an examination
   (EXAM_NORMALS, js/data-model.js). Returns the visit (upgraded in place). */
function _vuIsObj(x) { return !!x && typeof x === "object" && !Array.isArray(x); }
function _vuClone(x) { return (x && typeof x === "object") ? JSON.parse(JSON.stringify(x)) : x; }

function visitUpgradeShape(v) {
  if (typeof blankVisit !== "function") return v;
  if (!_vuIsObj(v)) return blankVisit();
  var kept = null;
  if (typeof v.boxes_start_empty !== "boolean") {
    v.boxes_start_empty = !Object.keys(EXAM_NORMALS).some(function (p) { 
      return p.split(".").reduce(function (o, k) { return o && o[k]; }, v) === EXAM_NORMALS[p];
    });
  }
  (function fill(target, tpl, path) {
    for (var k in tpl) {
      if (!Object.prototype.hasOwnProperty.call(tpl, k)) continue;
      var t = tpl[k], cur = target[k];
      if (cur === undefined || cur === null) {
        if (t !== null) target[k] = _vuClone(t);
        continue;
      }
      var wantObj = _vuIsObj(t), wantArr = Array.isArray(t);
      if ((wantObj && !_vuIsObj(cur)) || (wantArr && !Array.isArray(cur))) {
        kept = kept || {};
        kept[path + k] = cur;
        target[k] = _vuClone(t);
        continue;
      }
      if (wantObj) fill(cur, t, path + k + ".");
    }
  })(v, blankVisit(), "");
  if (kept) {
    v._legacy_values = _vuIsObj(v._legacy_values) ? v._legacy_values : {};
    for (var p in kept) if (!Object.prototype.hasOwnProperty.call(v._legacy_values, p)) v._legacy_values[p] = kept[p];
  }
  return v;
}

/* ═══════════════════════════════════════════════════════════════ */
/* EVERYTHING RECORDED  (v1.19.7)                                   */
/*                                                                  */
/* The full record of one visit, field by field. It used to be a    */
/* hand-picked list: history, corneal thickness, gonioscopy, pupil  */
/* sizes, binocular vision and the module pages were stored and     */
/* never shown, while "Cornea: Clear, AC cells: 0" was shown for    */
/* visits where no slit lamp was done.                              */
/*                                                                  */
/* So nothing is picked here. It walks whatever the visit holds and */
/* prints each value that differs from what the visit started with. */
/* A normal word an older visit began with is printed only where    */
/* the clinician confirmed it (js/section-status.js). A field with  */
/* no name below still prints, under its stored name.               */
/* tests/visit-fields.test.js puts a mark in EVERY field a visit    */
/* has and fails if one does not come out.                          */
/* ═══════════════════════════════════════════════════════════════ */

/* [root, heading, exam step that marks it normal or not assessed]. */
var VF_GROUPS = [
  ["temporal", "Complaint", "chief_complaint"], ["foldarq", "Complaint", "chief_complaint"], ["osdi", "Dry-eye score (OSDI)", ""],
  ["va", "Visual acuity", "va"], ["rx", "Refraction and prescription", "refraction"], ["dil", "Dilation", "dilation"],
  ["sl", "Slit lamp", "slit_lamp"], ["iop", "Eye pressure", "iop"], ["pupil", "Pupils", "pupil"], ["mot", "Eye movements", "motility"],
  ["orbit", "Orbit", ""], ["bv", "Binocular vision", "bv"], ["gon", "Gonioscopy", "gonioscopy"], ["fun", "Fundus", "fundus"],
  ["scales", "Risk scales", ""], ["neuro", "Neuro-ophthalmology", "neuro"], ["inv", "Investigations", "investigations"],
  ["paed", "Paediatric assessment", ""], ["lv", "Low vision assessment", ""], ["cl", "Contact lens fitting", ""]
];
/* The names the exam pages use. "*" stands for the eye. */
var VF_NAMES = {
  temporal: "onset=Onset|duration=Duration|course=Course",
  foldarq: "F=Frequency|O=Onset|L=Location|D=Duration|A=Associated with|R=Relieved by|S=Severity",
  osdi: "total=Score|severity=Grade|scores=Answers, in order",
  va: "*_un=Unaided|*_aid=Habitual correction|*_ph=Pinhole|*_bva=Best corrected|*_near=Near|ph_improves=With pinhole|chart=Chart|dist=Distance|near_chart=Near chart|near_dist=Near distance",
  rx: "method=Method|pd_type=PD type|pd_bi=PD|pd_*=PD, one eye|lens_type=Lens type|lens_material=Lens material|lens_coating=Coating|lens_tint=Tint|validity_months=Valid for (months)|" +
    "hab_type=Wears|hab_age=Age of current correction|hab_va_*=Vision with current correction|cl_bc=Contact lens base curve|cl_dia=Contact lens diameter|cl_modality=Contact lens wear|cl_material=Contact lens material|" +
    "hab_notes=Current correction, notes|ar_*=Autorefraction, as typed|ret_*=Retinoscopy, as typed|ret_state=Retinoscopy done|ret_wd=Working distance|cyclo_agent=Cycloplegic|cyclo_drops=Cycloplegic drops|" +
    "cyclo_instilled=Cycloplegic given at|cyclo_wait=Waited (minutes)|cyclo_notes=Cycloplegic, notes|sub_va_*=Vision with subjective|sub_balance=Balance|fin_lens_type=Lens advised|fin_advice=Advice with glasses|fin_notes=Prescription notes|" +
    "age_confirmed=Age confirmed|age_confirmed_at=Age confirmed on|age_confirmed_by=Age confirmed by",
  dil: "drug=Drops|time=Time|eye=Eye|drops=Number of drops",
  sl: "*.conj=Conjunctiva|*.vh=Van Herick|*.cells=AC cells|*.flare=AC flare|*.ns=Lens, nuclear|*.c=Lens, cortical|*.psc=Lens, posterior subcapsular|*.but=Tear break-up (s)|*.schirmer=Schirmer (mm)",
  iop: "*=IOP (mmHg)|*_cct=Corneal thickness (µm)|*_corrected=IOP, corrected|diurnal=Pressure through the day",
  pupil: "*_l=Size in light|*_dk=Size in dark|*_dir=Direct reaction|*_cons=Consensual reaction|rapd=RAPD|rapd_grade=RAPD grade",
  mot: "hirsch=Hirschberg",
  orbit: "exoph_*=Exophthalmometry (mm)|lid_retraction=Lid retraction",
  bv: "correction=Tested with|target_d=Distance target|target_n=Near target|ct_d=Cover test, distance|ct_n=Cover test, near|ct_type_d=Deviation, distance|ct_type_n=Deviation, near|ct_lat=Laterality|hirsch=Hirschberg|krimsky=Krimsky (Δ)|" +
    "maddox_h=Maddox rod, horizontal|maddox_v=Maddox rod, vertical|vongraefe_d=von Graefe, distance horizontal|vongraefe_v_d=von Graefe, distance vertical|vongraefe_n=von Graefe, near horizontal|vongraefe_v_n=von Graefe, near vertical|" +
    "thorington_d=Thorington, distance|thorington_n=Thorington, near|four_bo=4Δ base-out test|gaze_notes=Positions of gaze|parks=Park's 3-step|w4d=Worth 4-dot, distance|w4n=Worth 4-dot, near|bagolini=Bagolini lenses|" +
    "stereo=Stereoacuity (sec arc)|stereo_test=Stereo test|correspondence=Retinal correspondence|fixation_*=Fixation|npc_b=NPC break (cm)|npc_r=NPC recovery (cm)|npc_target=NPC target|" +
    "bo_d_bl=Base out, distance, blur|bo_d_bk=Base out, distance, break|bo_d_r=Base out, distance, recovery|bi_d_bl=Base in, distance, blur|bi_d_bk=Base in, distance, break|bi_d_r=Base in, distance, recovery|" +
    "bo_n_bl=Base out, near, blur|bo_n_bk=Base out, near, break|bo_n_r=Base out, near, recovery|bi_n_bl=Base in, near, blur|bi_n_bk=Base in, near, break|bi_n_r=Base in, near, recovery|" +
    "vf_cpm=Vergence facility (cpm)|vf_fail=Vergence facility fails on|fd_d=Fixation disparity, distance|fd_n=Fixation disparity, near|assoc_phoria=Associated phoria|aca=AC/A (calculated)|aca_grad=AC/A (gradient)|cac=CA/C|" +
    "acc_*=Amplitude of accommodation (D)|amp_method=Amplitude method|maf_*=Monocular facility (cpm)|baf_od=Binocular facility (cpm)|facility_fail=Facility fails on|nra=NRA|pra=PRA|mem_*=Accommodative lag|lag_method=Lag method|" +
    "sheard=Sheard's criterion|percival=Percival's criterion",
  gon: "*.s=Superior|*.n=Nasal|*.i=Inferior|*.t=Temporal|*.pig=Pigment",
  fun: "method=Method|dilated=Dilated|*.cd_v=Cup:disc, vertical|*.cd_h=Cup:disc, horizontal|*.nrr=Neuroretinal rim|*.margin=Disc margin|*.mac=Macula|*.periph=Periphery|*.vit=Vitreous",
  neuro: "color_*=Colour vision, as typed|cv.status=Colour vision|cv.test=Colour test|cv.plates=Plates used|cv.*_score=Colour score|cv.nature=Colour defect, nature|cv.axis=Colour defect, axis|cv.severity=Colour defect, severity|" +
    "cv.d15_*=D-15|cv.notes=Colour vision, notes|cvf_*=Fields to confrontation|amsler=Amsler",
  inv: "oct_rnfl_*=OCT RNFL (µm)|oct_cst_*=OCT central thickness (µm)|oct_ganglion_*=OCT ganglion cells|vf_md_*=Visual field MD (dB)|vf_psd_*=Visual field PSD (dB)|vf_pattern=Visual field pattern|topo_*=Topography|pachymetry_*=Pachymetry (µm)",
  paed: "birth_hx=Birth history|ga=Gestational age|bw=Birth weight|milestones=Milestones|systemic=Systemic history|fix_*=Fix and follow|fix_ou=Objects to one eye being covered|csm_*=CSM|objective_test=Objective acuity test|objective_*=Objective acuity|" +
    "cycloplegic_done=Cycloplegic refraction|cyclo_agent=Cycloplegic|squint_present=Squint|amblyopia_suspected=Amblyopia|amblyopia_density=Difference between the eyes|occlusion_hx=Patching or atropine before|" +
    "screening_referral=Referred from|school_perf=School and near work",
  lv: "goals=Wants to be able to|onset=Onset and duration|diagnosis=Underlying diagnosis|va_dist_*=Distance acuity|va_near_*=Near acuity|va_best_binoc=Best acuity, both eyes|working_dist=Working distance|" +
    "contrast_test=Contrast test|contrast_score=Contrast score|field_status=Functional field|lighting_pref=Lighting preferred|tint_trialled=Tint tried|mag_required=Magnification that worked|mag_calc=How that was worked out|" +
    "aids_trialled=Aids tried|aid_issued=Aid issued|aid_outcome=Result with the aid|registration=Registration discussed|support_referral=Support services|driving_discussed=Driving discussed",
  cl: "wear_hx=Wearing history|previous_lens=Previous lens|wear_time=Wearing time|brand=Brand or design|modality=Replacement|*_bc=Base curve|*_dia=Diameter|*_power=Power|*_cyl=Cylinder|*_axis=Axis|*_add=Add|" +
    "k_*_1=K1|k_*_2=K2|hvid_*=HVID (mm)|tbut_*=Tear break-up (s)|over_ref_*=Over-refraction|va_*=Vision with the lens|solution=Care system|replacement=Replacement agreed|hygiene_advice=Hygiene advice given|aftercare=Aftercare"
};
/* A setting that starts filled in is worth printing only beside what it
   describes: "Goldmann" with a pressure, never on its own. */
var VF_SETTINGS = {
  "va.chart": /^va\.o[dsu]_(un|aid|ph|bva)$/, "va.dist": /^va\.o[dsu]_(un|aid|ph|bva)$/, "va.near_chart": /^va\.o[ds]_near$/, "va.near_dist": /^va\.o[ds]_near$/,
  "rx.method": /^rx\.o[ds]_/, "rx.pd_type": /^rx\.pd_(bi|o[ds])$/, "rx.ret_state": /^rx\.ret_o[ds]/, "rx.ret_wd": /^rx\.ret_o[ds]/, "rx.cyclo_wait": /^rx\.cyclo_(agent|drops|instilled)$/,
  "dil.eye": /^dil\.(drug|time)$/, "dil.drops": /^dil\.(drug|time)$/, "iop.method": /^iop\.o[ds]$/, "bv.correction": /^bv\.(?!correction$)/,
  "neuro.cv.test": /^neuro\.cv\.(status|o[ds]_score|plates)$/, "fun.method": /^fun\.(o[ds]\.|findings)/, "fun.dilated": /^fun\.(o[ds]\.|findings)/
};
var VF_RX = [["hab_", "Current correction"], ["ar_", "Autorefraction"], ["ret_", "Retinoscopy"], ["cyclo_", "Cycloplegic refraction"], ["", "Subjective refraction"], ["fin_", "Final prescription"]];
/* Not the clinician's record of the patient: the screen's position, the
   engine's working (shown apart, as suggestions), and copies of the above. */
var VF_NOT_SHOWN = /^(_(?!legacy_values)|step$|boxes_start_empty$|completed$|dxList$|problemFoci$|alerts$|nudges$|sugTests$|nextTests$|engine|kb_provenance$|encounter$|modules$|clinics$|sectionStatus$|sectionReliability$|carried(_at|_from)?$|cc_ai$|cc_doc|speech_placed$|sym_yes$|sim$|id$|date$|final_dx$|dx_items$|dx_removed$|plan$|cc$|symptoms$|sym_denied$|hx[OMFS]$|clinic$)/;

function _vfText(x) {
  if (x === null || x === undefined) return "";
  if (x === true) return "Yes";
  if (x === false) return "No";
  if (Array.isArray(x)) return x.map(function (y) { return _vfText(y) || "–"; }).join(", ").replace(/^(–, )*–$/, "");
  if (typeof x === "object") return Object.keys(x).map(function (k) { var t = _vfText(x[k]); return t ? _vfName(k) + " " + t : ""; }).filter(Boolean).join(", ");
  if (/^\d{4}-\d\d-\d\dT\d\d:/.test(x) && typeof recWhen === "function") return recWhen(x);
  return String(x).trim();
}
function _vfName(key) {
  var t = String(key).replace(/^\*\.|[._]?\*$/, "").replace(/[_.*]+/g, " ").trim();
  return t.charAt(0).toUpperCase() + t.slice(1);
}
function _vfLabel(root, key) {
  if (root === "scales" && typeof scaleById === "function") {
    var k = key.split("."), sc = scaleById(k[0]), inp = sc && scaleInputById(sc, k[k.length - 1]);
    if (sc) return (sc.name || _vfName(k[0])) + (inp ? ": " + _vfName(inp.id).toLowerCase() : "");
  }
  var hit = ("|" + (VF_NAMES[root] || "") + "|").split("|" + key + "=")[1];
  return hit ? hit.split("|")[0] : _vfName(key);
}

/* One group of the visit as rows. */
function _vfRows(d, root, step) {
  var blank = _ssBlank() || {}, rows = [], byKey = {}, shown = [], settings = [];
  var blocks = EXAM_BLOCKS[step] || [];
  var confirmed = function (path) {        /* a starting value the clinician said yes to */
    return blocks.some(function (b) {
      return b.od.concat(b.os, b.any).indexOf(path) >= 0 && (_ssMark(d, step, "") || _ssMark(d, step, b.id));
    });
  };
  var put = function (path, key, text) {
    var m = ("|" + (VF_NAMES[root] || "")).indexOf("|" + key + "=") >= 0 ? null : /(^|[._])(od|os|ou)(?=$|[._])/.exec(key), k = m ? key.replace(m[0], m[1] + "*") : key;
    if (d.carried && d.carried[path]) text += " (copied from the last visit, not confirmed)";
    shown.push(path);
    if (!byKey[k]) { byKey[k] = { label: _vfLabel(root, k), eyes: {} }; rows.push(byKey[k]); }
    if (m) byKey[k].eyes[m[2]] = text; else byKey[k].value = text;
  };

  if (root === "rx" && d.rx) VF_RX.forEach(function (s) {
    var eye = function (e) {
      var g = function (x) { return _vfText(d.rx[s[0] + e + "_" + x]); };
      var t = [g("sph"), g("cyl") && "/ " + g("cyl"), g("ax") && "x " + g("ax"), g("add") && "add " + g("add"), (g("prism") || g("base")) && "prism " + g("prism") + " " + g("base")];
      return t.filter(Boolean).join(" ").trim();
    };
    if (eye("od") || eye("os")) { shown.push("rx." + s[0] + "od_"); rows.push({ label: s[1], eyes: { od: eye("od"), os: eye("os") } }); }
  });

  (function walk(o, def, pre) {
    Object.keys(o || {}).forEach(function (k) {
      var key = pre + k, path = root + "." + key, val = o[k], was = visitStartWord(d, path) || (def ? def[k] : undefined);
      if (root === "rx" && /^(hab_|ar_|ret_|cyclo_|fin_)?o[ds]_(sph|cyl|ax|add|prism|base)$/.test(key)) return;
      if (k === "drawings" || k === "photos") { if (val && val.length) put(path, key, val.length + " saved with the visit"); return; }
      if (k === "findings") { if (val && val.length) put(path, key, recFindingTexts(val).join(", ")); return; }
      if (val && typeof val === "object" && !Array.isArray(val)) { walk(val, was, key + "."); return; }
      var t = _vfText(val), same = t.toLowerCase() === _vfText(was).toLowerCase();
      if (t && VF_SETTINGS[path] && same) { settings.push([path, key, t]); return; }
      if (!t || (same && !confirmed(path)) || (val === false && root !== "scales" && !VF_SETTINGS[path])) return;
      put(path, key, t);
    });
  })(d[root], blank[root], "");
  settings.forEach(function (s) {
    if (shown.some(function (p) { return VF_SETTINGS[s[0]].test(p); })) put(s[0], s[1], s[2]);
  });

  /* What the step list says about it: normal, left out on purpose, or partly done. */
  if (step && blocks.length && step !== "chief_complaint") {
    var st = examStepState(step, d);
    if (_ssMark(d, step, "")) rows.push({ label: "Marked by the clinician", value: "normal" });
    if (st.cover === "skipped") rows.push({ label: "Not assessed", value: st.reason || "no reason given" });
    else if (st.cover === "part" && st.missing.length) rows.push({ label: "Not recorded", value: st.missing.join(", ") });
  }
  return rows.map(function (r) {
    var e = r.eyes || {}, two = e.od || e.os;
    return { label: r.label, value: [two ? "OD " + (e.od || "—") + " · OS " + (e.os || "—") : "", e.ou ? "OU " + e.ou : "", r.value].filter(Boolean).join(" · ") };
  });
}

/* A page of a specialty clinic, under the names that page uses. */
function _vfClinic(stepId, store) {
  var def = (typeof clinicStepDef === "function") ? clinicStepDef(stepId) : null, names = {}, by = {}, rows = [];
  ((def && def.groups) || []).forEach(function (g) { (g.fields || []).forEach(function (f) { names[f.k] = f.l; }); });
  Object.keys(store || {}).forEach(function (k) {
    var t = _vfText(store[k]), m = /^(.*)_(od|os)$/.exec(k), key = m && !names[k] ? m[1] : k;
    if (!t) return;
    if (!by[key]) { by[key] = { label: names[key] || _vfName(key), value: "" }; rows.push(by[key]); }
    by[key].value += (by[key].value ? " · " : "") + (key !== k ? m[2].toUpperCase() + " " : "") + t;
  });
  return { title: (def && def.label) || _vfName(stepId), rows: rows };
}

/* [{ title, rows: [{ label, value }] }], the conclusion first. */
function visitFields(d) {
  var out = [], at = {};
  var sec = function (title, rows) {
    rows = (rows || []).filter(function (r) { return r && _vfText(r.value); });
    if (!rows.length) return;
    if (!at[title]) out.push(at[title] = { title: title, rows: [] });
    at[title].rows = at[title].rows.concat(rows);
  };
  if (!d) return out;
  var row = function (l, v) { return { label: l, value: _vfText(v) }; }, p = d.plan || {};
  var dxText = function (x) { return dxItemText(x) + (x.code ? " [" + x.code + "]" : ""); };
  var extra = Object.keys(p).filter(function (k) { return ["mgmt", "followup", "education", "ref_to", "ref_urgency", "ref_letter", "handover", "handover_for", "handover_to", "handover_done", "handover_done_ref"].indexOf(k) < 0; });
  sec("Diagnosis and plan", [row("Diagnosis", dxDiagnoses(d).map(dxText).join("; ")), row("Differential", dxDifferentials(d).map(dxText).join("; ")),
    row("Added, then deleted", (Array.isArray(d.dx_removed) ? d.dx_removed : []).map(function (x) { return x && x.text; }).filter(Boolean).join("; "))]
    .concat(planItems(d).map(function (t, i) { return row(i ? "" : "Plan", t); }),
      [row("Follow-up", p.followup), row("Advice given", p.education), row("Referred to", p.ref_to), row("Referral urgency", p.ref_urgency), row("Referral letter", p.ref_letter),
       row("Note for the next clinician", p.handover), row("Note for", p.handover_to), row("Note shown", p.handover_for),
       row("Earlier note dealt with", p.handover_done),
       row("Results marked unreliable", (typeof sectionUnreliableList === "function" ? sectionUnreliableList(d) : []).map(function (x) { return x.label + " (" + x.reason + ")"; }).join("; "))],
      extra.map(function (k) { return row(_vfName(k), p[k]); })));
  sec("Complaint", [row("Complaint", d.cc), row("Exam written as notes", d.exam_note), row("Dictated words", d.cc_dictation && d.cc_dictation !== d.cc ? d.cc_dictation : ""),
    row("Note, as edited", d.cc_doc_edited ? d.cc_doc : ""),
    row("Symptoms", (d.symptoms || []).map(function (s) { return String(s).replace(/_/g, " "); })),
    row("Denied", (d.sym_denied || []).map(function (s) { return String(s).replace(/_/g, " "); }))]);
  sec("Complaint", _vfRows(d, "temporal", "").concat(_vfRows(d, "foldarq", "")));
  sec("History", historyLines(d).map(function (x) { return row(x.label, x.text); }).concat(row("Medicines checked", d.hxM && d.hxM.drug_list)));
  VF_GROUPS.slice(2).forEach(function (g) { sec(g[1], _vfRows(d, g[0], g[2])); });
  Object.keys(d.clinic || {}).forEach(function (id) { var c = _vfClinic(id, d.clinic[id]); sec(c.title, c.rows); });
  /* Anything else the visit holds, such as a field only an older build had. */
  var known = VF_GROUPS.map(function (g) { return g[0]; });
  Object.keys(d).forEach(function (k) {
    if (known.indexOf(k) < 0 && !VF_NOT_SHOWN.test(k)) sec("Also stored", [row(k === "_legacy_values" ? "From an older version" : _vfName(k), d[k])]);
  });
  return out;
}
function visitFieldsHtml(d) {
  return visitFields(d).map(function (s) {
    return '<div class="vf"><div class="vf-t">' + escHtml(s.title) + '</div>' + s.rows.map(function (r) {
      return '<div class="vf-r"><span>' + escHtml(r.label) + '</span><span>' + escHtml(r.value) + '</span></div>';
    }).join("") + '</div>';
  }).join("");
}

if (typeof module !== "undefined" && module.exports) {
  module.exports = {
    visitUpgradeShape: visitUpgradeShape,
    CARRY_FIELDS: CARRY_FIELDS, CARRY_FLAGS: CARRY_FLAGS, CARRY_ARRAYS: CARRY_ARRAYS,
    TREND_METRICS: TREND_METRICS,
    carryForward: carryForward, isCarried: isCarried,
    confirmCarried: confirmCarried, carriedCount: carriedCount,
    trendSeries: trendSeries, trendsAvailable: trendsAvailable, nextVisitSummary: nextVisitSummary,
    historyLines: historyLines, historyParts: historyParts,
    visitFields: visitFields, visitFieldsHtml: visitFieldsHtml, VF_NOT_SHOWN: VF_NOT_SHOWN
  };
}
