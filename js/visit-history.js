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
  ["hxF", "dm"], ["hxF", "keratoconus"], ["hxF", "myopia_high"]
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
  strabismus: /squint|strabism|lazy eye/i, keratoconus: /keratoconus/i, myopia_high: /high myop/i,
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
    days: isNaN(seen) ? null : Math.max(0, Math.floor((now - seen) / 864e5)),
    visits: done.length, amended: typeof recIsAmended === "function" && recIsAmended(last),
    diagnoses: dxDiagnoses(d).map(dxItemText), differentials: dxDifferentials(d).map(dxItemText),
    earlier: earlier.slice(0, 5),
    complaint: t(d.cc),
    plan: planItems(d), followup: t(plan.followup), due: due, advice: t(plan.education),
    referral: t(plan.ref_to) ? t(plan.ref_to) + (t(plan.ref_urgency) ? ", " + t(plan.ref_urgency) : "") : "",
    findings: texts(d.sl && d.sl.findings).concat(texts(d.fun && d.fun.findings))
      .concat(d.pupil && t(d.pupil.rapd) && d.pupil.rapd !== "None" ? ["RAPD " + d.pupil.rapd] : []),
    not_done: typeof sectionStatusNotDone === "function" ? sectionStatusNotDone(d) : [],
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
   Defaults added this way are the same ones a brand-new visit starts with,
   so a legacy visit behaves exactly like a new one on every untouched
   section. Returns the visit (upgraded in place). */
function _vuIsObj(x) { return !!x && typeof x === "object" && !Array.isArray(x); }
function _vuClone(x) { return (x && typeof x === "object") ? JSON.parse(JSON.stringify(x)) : x; }

function visitUpgradeShape(v) {
  if (typeof blankVisit !== "function") return v;
  if (!_vuIsObj(v)) return blankVisit();
  var kept = null;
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

if (typeof module !== "undefined" && module.exports) {
  module.exports = {
    visitUpgradeShape: visitUpgradeShape,
    CARRY_FIELDS: CARRY_FIELDS, CARRY_FLAGS: CARRY_FLAGS, CARRY_ARRAYS: CARRY_ARRAYS,
    TREND_METRICS: TREND_METRICS,
    carryForward: carryForward, isCarried: isCarried,
    confirmCarried: confirmCarried, carriedCount: carriedCount,
    trendSeries: trendSeries, trendsAvailable: trendsAvailable, nextVisitSummary: nextVisitSummary,
    historyLines: historyLines, historyParts: historyParts
  };
}
