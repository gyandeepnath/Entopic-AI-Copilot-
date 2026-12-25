/* ═══════════════════════════════════════════════════════════════ */
/* ENTOPIC — REPORT & PRESCRIPTION RENDERERS                       */
/* pgRpt: Clinical examination report (print-ready)               */
/* pgRxP: Spectacle prescription (print-ready)                    */
/* Referral letter generator                                       */
/* ═══════════════════════════════════════════════════════════════ */
"use strict";


/* ═══════════════════════════════════════════════════════════════ */
/* PAGE 21: CLINICAL REPORT                                        */
/* ═══════════════════════════════════════════════════════════════ */

/* ── REPORT VALUE HELPERS ─────────────────────────────────────────
   Every recorded value on the report is escaped: the report is rendered as
   HTML, printed, and sent onward, and its values come from typed fields,
   restored backups and synced devices. It interpolated most of them raw. */
function rptVal(v) {
  var t = String(v === null || v === undefined ? "" : v).trim();
  return t ? escH(t) : "—";
}
/* Findings are {label, eye} objects since CL-2 (bare strings in older
   records). The report joined them directly and printed "[object Object]". */
function rptFindings(list) {
  if (!Array.isArray(list)) return "";
  return list.map(function (f) {
    if (typeof recFindingText === "function") return recFindingText(f);
    return (f && typeof f === "object") ? String(f.label || "") : String(f || "");
  }).filter(Boolean).join(", ");
}
/* The EXAMINATION date of the open visit, not today's. The prescription was
   fixed for this (RX-3); the report still stamped whatever day it was
   printed, so re-printing a year-old visit misdated a clinical document.
   The month is written as a word (dxDate): 05/06/2026 is read as May in one
   country and June in another, and a report travels. */
function rptExamDate() {
  try {
    var vs = (typeof loadVisits === "function") ? loadVisits() : [];
    for (var i = 0; i < vs.length; i++) if (vs[i].id === CV && vs[i].date) return dxDate(vs[i].date);
  } catch (e) {}
  return dxDate(new Date().toISOString());
}

/* The written-up history for the report and the letter. Its first line (HPI)
   is put together from the complaint; when the complaint box is its only
   source it says the same thing again in other words, so it is left out.
   Anything dictated, ticked, asked or edited keeps it. */
function rptHistoryNote() {
  /* The write-up kept with a dictation was made on the complaint step, so an
     allergy or a medicine entered on a later step was missing from print. It
     is written fresh here; an edited one stays as edited, and history it has
     no line for is added below it. An allergy is added whenever its own words
     are not in the note. */
  var own = V.cc_doc_edited && V.cc_doc, hist = typeof historyLines === "function" ? historyLines(V) : [];
  var note = own || (typeof speechDocNote === "function" ? speechDocNote() : V.cc_doc || "");
  if (own) {
    hist.forEach(function (x) {
      var has = new RegExp("^" + x.label + ":", "mi").test(own);
      if (x.label === "Allergies") has = own.toLowerCase().indexOf(x.text.toLowerCase()) >= 0;
      if (!has) note += "\n" + x.label + ": " + x.text + ".";
    });
  }
  var fq = V.foldarq || {}, tp = V.temporal || {};
  var more = V.cc_doc_edited || V.cc_doc_ai || V.cc_dictation || (V.symptoms || []).length ||
    (V.sym_yes || []).length || (V.sym_denied || []).length || tp.onset || tp.duration ||
    Object.keys(fq).some(function (k) { return rptAny(fq[k]); });
  if (more || !rptAny(V.cc)) return note;
  return String(note).split("\n").filter(function (l) { return !/^HPI:/.test(l); }).join("\n");
}
function rptAny() {
  for (var i = 0; i < arguments.length; i++) {
    var v = arguments[i];
    if (v !== null && v !== undefined && String(v).trim() !== "") return true;
  }
  return false;
}

/* One row of the findings table: a label, then the right and the left eye.
   Returns "" when neither eye has a value, so nothing unrecorded is printed. */
function rptEyes(label, od, os, unit) {
  if (!rptAny(od, os)) return "";
  var u = unit ? " " + unit : "";
  var cell = function (v) { return "<td>" + (rptAny(v) ? rptVal(v) + u : "—") + "</td>"; };
  return "<tr><th>" + label + "</th>" + cell(od) + cell(os) + "</tr>";
}
function rptLine(label, value) {
  return rptAny(value) ? '<div class="rpt-line"><b>' + label + ":</b> " + escH(value) + "</div>" : "";
}
function rptList(items) {
  return items.length === 1 ? "<div>" + escH(items[0]) + "</div>"
    : "<ol>" + items.map(function (t) { return "<li>" + escH(t) + "</li>"; }).join("") + "</ol>";
}

/* Diagnosis and plan, first on the page: what the next reader looks for.
   Only what the clinician chose or wrote (js/clinician-dx.js). The engine's
   list is never read here: a report says what the clinician concluded, or
   that no diagnosis is recorded. */
function rptSummaryBlock() {
  var dx = dxDiagnoses(V), ddx = dxDifferentials(V), plan = planItems(V), pl = V.plan || {};
  var name = function (it) { return dxItemText(it) + (it.code ? " [" + it.code + "]" : ""); };
  var edit = function (step) { return ' <button type="button" class="dxc-link no-print" onclick="nav(\'' + step + '\')">Edit</button>'; };
  var h = '<div class="rpt-sum"><div><div class="rpt-h">Diagnosis' + edit("diagnosis") + "</div>" +
    (dx.length ? '<div class="rpt-dx">' + rptList(dx.map(name)) + "</div>" : "<div>" + DX_NONE_TEXT + ".</div>") +
    (ddx.length ? '<div class="rpt-h">Differential diagnosis</div>' + rptList(ddx.map(name)) : "") +
    '</div><div><div class="rpt-h">Plan' + edit("plan") + "</div>" +
    (plan.length ? rptList(plan) : "<div>No plan recorded.</div>") +
    rptLine("Follow-up", pl.followup) +
    rptLine("Referral", pl.ref_to ? pl.ref_to + (pl.ref_urgency ? ", " + pl.ref_urgency : "") : "") +
    rptLine("Advice given", pl.education) + "</div></div>";
  return h;
}

function pgRpt() {
  var nm = ((P.first_name || "") + " " + (P.last_name || "")).trim();

  var h = '<div class="card">' +
    '<div class="card-t no-print">Clinical Report</div>' +
    '<div class="card-s no-print">What prints is below. It holds only what you recorded and chose. Everything else stays in the visit record.</div>' +
    dxUrgentStrip();

  h += '<div id="reportContent" class="rpt">';

  /* Letterhead */
  h += '<div class="rpt-head"><div><div class="rpt-clinic">' + (CU ? escH(CU.clinic) : "") + '</div>' +
    '<div>' + (CU ? escH(CU.name) + (CU.cred ? ", " + escH(CU.cred) : "") : "—") + '</div></div>' +
    '<div class="rpt-title">Examination report<div>Examined ' + escH(rptExamDate()) + '</div></div></div>';

  /* escH on age/sex too — see the note in updateHdr (js/app.js). A report is
     printed, exported and sent onward, so an unescaped field here travels. */
  h += '<div class="rpt-pt"><div><b>Name</b> ' + escH(nm || "—") + '</div>' +
    '<div><b>MRN</b> ' + escH(P.mrn || "—") + '</div>' +
    '<div><b>Age</b> ' + escH(P.age || "—") + '</div>' +
    '<div><b>Sex</b> ' + escH(P.sex || "—") + '</div>' +
    (P.occupation ? '<div><b>Occupation</b> ' + escH(P.occupation) + '</div>' : '') + '</div>';

  h += rptSummaryBlock();

  /* Complaint and history. The history as written up comes from
     js/smart-intake.js speechDocNote; absent when nothing was taken. */
  var _doc = rptHistoryNote();
  if (V.cc || _doc) h += '<div class="rpt-h">Complaint and history</div>';
  if (V.cc) h += '<div class="report-section"><b>Chief complaint:</b> ' + escH(V.cc).replace(/\n/g, "<br>") + '</div>';
  if (_doc) {
    h += '<div class="report-section"><b>History</b><br>' + _doc.split("\n").map(function (l) {
      var m = /^([^:]{2,30}):\s*(.*)$/.exec(l);
      return m ? '<div><b>' + escH(m[1]) + ':</b> ' + escH(m[2]) + '</div>' : '<div>' + escH(l) + '</div>';
    }).join("") + '</div>';
  }
  var tp = V.temporal || {}, temp = [];
  if (tp.onset) temp.push("Onset: " + tp.onset);
  if (tp.duration) temp.push("Duration: " + tp.duration);
  if (tp.course) temp.push("Course: " + tp.course);
  h += rptLine("Pattern", temp.join(" · "));

  /* Findings, one table for everything measured in each eye. Either eye alone
     is enough for a row (an OS-only acuity used to omit the section). */
  var va = V.va || {}, bv = V.bv || {}, fun = V.fun || {}, inv = V.inv || {}, neu = V.neuro || {}, gon = V.gon || {};
  var fOd = fun.od || {}, fOs = fun.os || {}, gOd = gon.od || {}, gOs = gon.os || {};
  var ang = function (g) {
    return ["s", "n", "i", "t"].filter(function (k) { return rptAny(g[k]); })
      .map(function (k) { return k.toUpperCase() + " " + g[k]; }).join(", ");
  };
  var rows = rptEyes("Vision, unaided", va.od_un, va.os_un) +
    rptEyes("Vision, own correction", va.od_aid, va.os_aid) +
    rptEyes("Pinhole", va.od_ph, va.os_ph) +
    rptEyes("Best corrected", va.od_bva, va.os_bva) +
    rptEyes("Near", va.od_near, va.os_near) +
    rptEyes("IOP" + (rptAny(V.iop.method) ? ", " + escH(V.iop.method) + (V.iop.time ? ", " + escH(V.iop.time) : "") : ""), V.iop.od, V.iop.os, "mmHg") +
    rptEyes("Gonioscopy", ang(gOd), ang(gOs)) +
    rptEyes("Cup:disc, vertical", fOd.cd_v, fOs.cd_v) +
    rptEyes("Accommodation", bv.acc_od, bv.acc_os, "D") +
    rptEyes("Confrontation field", neu.cvf_od, neu.cvf_os) +
    /* Entered on the IOP step or with the investigations; the latter wins. */
    rptEyes("Corneal thickness", typeof clinCornealThickness === "function" ? (clinCornealThickness(V, "od").value || (rptAny(inv.pachymetry_od) ? inv.pachymetry_od : V.iop.od_cct)) : rptAny(inv.pachymetry_od) ? inv.pachymetry_od : V.iop.od_cct,
      typeof clinCornealThickness === "function" ? (clinCornealThickness(V, "os").value || (rptAny(inv.pachymetry_os) ? inv.pachymetry_os : V.iop.os_cct)) : rptAny(inv.pachymetry_os) ? inv.pachymetry_os : V.iop.os_cct, "µm") +
    rptEyes("RNFL", inv.oct_rnfl_od, inv.oct_rnfl_os, "µm") +
    rptEyes("Visual field MD", inv.vf_md_od, inv.vf_md_os, "dB");
  var eyeHead = '<tr><th></th><th>Right (OD)</th><th>Left (OS)</th></tr>';

  /* Pupils — an empty RAPD value is not an RAPD */
  var _rapdOn = (typeof rapdPresent === "function") ? rapdPresent(V.pupil.rapd) : (V.pupil.rapd && V.pupil.rapd !== "None");
  var _bv = [];
  if (bv.ct_d) _bv.push("cover test distance " + bv.ct_d);
  if (bv.ct_n) _bv.push("near " + bv.ct_n);
  if (bv.npc_b) _bv.push("NPC " + bv.npc_b + " cm");
  if (bv.stereo) _bv.push("stereopsis " + bv.stereo);
  var _fuF = rptFindings(fun.findings);
  var _fuM = [fun.method, fun.dilated ? "dilated" : ""].filter(Boolean).join(", ");
  var _cv = (neu.cv && neu.cv.status) ? neu.cv.status + (neu.cv.test ? " (" + neu.cv.test + ")" : "") : "";
  var lines = rptLine("Pupils", _rapdOn ? "RAPD " + V.pupil.rapd + (V.pupil.rapd_grade ? ", grade " + V.pupil.rapd_grade : "") : "") +
    rptLine("Anterior segment", rptFindings(V.sl.findings)) +
    (_fuF ? rptLine("Fundus" + (_fuM ? " (" + escH(_fuM) + ")" : ""), _fuF) : "") +
    rptLine("Binocular vision", _bv.join(", ")) +
    rptLine("Motility", [V.mot && V.mot.versions !== "Full" ? V.mot.versions : "", V.mot && V.mot.notes].filter(Boolean).join(". ")) +
    rptLine("Colour vision", _cv) +
    rptLine("Investigations", inv.notes);
  if (rows || lines) {
    h += '<div class="rpt-h">Findings' + (rptAny(va.chart) && rptAny(va.od_un, va.os_un, va.od_bva, va.os_bva)
      ? '<span> vision: ' + escH(va.chart) + (va.dist ? " at " + escH(va.dist) : "") + '</span>' : '') + '</div>' +
      (rows ? '<table class="rpt-t">' + eyeHead + rows + '</table>' : '') + lines;
  }

  /* Refraction — the subjective, and the final prescription where one was
     written. Gated on ANY value (a pure astigmat has a blank sphere, and an
     OS-only refraction a blank OD), and every value escaped. */
  var _rxRows = function (pre) {
    return ["od", "os"].map(function (e) {
      return '<tr><th>' + (e === "od" ? "Right (OD)" : "Left (OS)") + '</th>' + ["sph", "cyl", "ax", "add", "prism"].map(function (k) {
        return '<td>' + rptVal(V.rx[pre + e + "_" + k]) + '</td>';
      }).join("") + '</tr>';
    }).join("");
  };
  var _rxHead = '<tr><th></th><th>Sph</th><th>Cyl</th><th>Axis</th><th>Add</th><th>Prism</th></tr>';
  var _hasSub = rxHasAnyRefraction(V.rx);
  var _hasFin = (typeof rxStageHasData === "function") && rxStageHasData("fin");
  if (_hasSub) {
    h += '<div class="rpt-h">Refraction' + (V.rx.method ? '<span> ' + escH(V.rx.method) + '</span>' : '') + '</div>' +
      '<table class="rpt-t">' + _rxHead + _rxRows("") + '</table>';
  }
  if (_hasFin) h += '<div class="rpt-h">Prescription issued</div><table class="rpt-t">' + _rxHead + _rxRows("fin_") + '</table>';
  if (_hasSub || _hasFin) {
    if (typeof rxAgeRemark === "function" && rxAgeRemark()) h += '<div class="rpt-line">' + escH(rxAgeRemark()) + '</div>';
    h += rptLine("PD", V.rx.pd_bi ? V.rx.pd_bi + " mm" : (V.rx.pd_od ? "OD " + V.rx.pd_od + " / OS " + (V.rx.pd_os || "—") + " mm" : ""));
  }

  /* What was, and was NOT, assessed. A report that lists only findings lets a
     reader assume everything unmentioned was examined and normal. This says
     what was declined and what has no record either way. */
  if (typeof sectionStatusReportBlock === "function") {
    h += sectionStatusReportBlock(V);
  }

  /* Active optional modules and specialty-clinic sections — ABOVE the
     signature. They used to print after it, i.e. outside what the clinician
     signs, so a screening outcome such as "Refer urgently" sat below the
     signed part of the document. */
  if (typeof mlReportSections === "function") h += mlReportSections();

  /* Signature (print only) */
  h += '<div class="print-only print-sign"><div>Clinician Signature</div><div>Date</div></div>';

  h += '<div class="rpt-foot">Prepared with Entopic, an advisory clinical decision support tool. The diagnosis and plan are the clinician\'s own. ' +
    'Clinical correlation is required.</div>';

  h += '</div>'; /* close reportContent */

  /* Buttons */
  h += '<div class="btn-g no-print">';
  h += '<button class="btn btn-s" onclick="nav(\'coding\')">← Back</button>';
  h += '<button class="btn btn-p" onclick="window.print()">🖨 Print Report</button>';
  h += '<button class="btn btn-s" onclick="showClinicalNote()">📝 SOAP Note</button>';
  h += '<button class="btn btn-s" onclick="generateReferralLetter()">📄 Referral Letter</button>';
  h += '<button class="btn btn-p" onclick="nav(\'prescription\')">Prescription →</button>';
  h += '</div>';
  /* Teaching / casebook row (diagnosis + education as one act) */
  h += '<div class="btn-g no-print" style="margin-top:6px">';
  h += '<button class="btn btn-s" id="saveCaseBtn" onclick="saveTeachingCase()">🎓 Save as teaching case</button>';
  h += '<button class="btn btn-s" onclick="showCasebook()">📚 Open casebook</button>';
  h += '</div>';

  /* Standard, editable certificates pre-filled from this exam — its own
     block, outside the button rows so it lays out full width. */
  if (typeof certBlock === "function") {
    h += '<div class="no-print" style="margin-top:14px">' + certBlock() + '</div>';
  }

  h += '</div>';

  return h;
}


/* ═══════════════════════════════════════════════════════════════ */
/* PAGE 22: SPECTACLE PRESCRIPTION                                 */
/* ═══════════════════════════════════════════════════════════════ */

/* Dispensing options (RX-2). Each list begins with a blank so "not specified"
   is a real, recordable state rather than an accidental default. */
var RX_LENS_TYPES = ["", "Single Vision", "Bifocal — Flat Top D28", "Bifocal — Round Segment",
  "Progressive — Standard", "Progressive — Digital/Freeform", "Occupational / Office"];
var RX_LENS_MATERIALS = ["", "CR-39 (1.50)", "Polycarbonate (1.59)", "Trivex (1.53)",
  "Hi-Index 1.60", "Hi-Index 1.67", "Hi-Index 1.74", "Glass"];
var RX_LENS_COATINGS = ["", "Anti-reflective (MAR)", "Blue Light Filter", "Photochromic / Transitions",
  "UV 400 Protection", "Scratch Resistant", "Hydrophobic + Oleophobic"];
var RX_LENS_TINTS = ["", "None / Clear", "Polarized Grey", "Polarized Brown",
  "Gradient Grey", "Fixed Grey 50%", "Fixed Brown 50%"];
/* Frame (v1.19.85, founder ask 2026-12-25): part of the dispensing order. */
var RX_FRAME_TYPES = ["", "Full rim", "Semi-rimless (supra)", "Rimless", "Children's, spring hinges", "Sports / safety"];
var RX_FRAME_SIZES = ["", "Small, round", "Small", "Medium", "Large", "Deep (for a reading zone)"];
var RX_VALIDITY_OPTIONS = [
  { v: "",   l: "— not specified —" },
  { v: "6",  l: "6 months (children / rapid change)" },
  { v: "12", l: "12 months (usual adult)" },
  { v: "24", l: "24 months (stable adult)" },
  { v: "3",  l: "3 months (post-op / unstable)" }
];

/* One bound dispensing dropdown. */
function rxSpecSelect(label, field, options) {
  var cur = String((V.rx && V.rx[field]) || "");
  /* The advisor's pick for an empty box, as a suggestion to take or leave (v1.19.85). */
  var sug = (!cur && typeof saPrescriptionPicks === "function") ? (saPrescriptionPicks()[field] || "") : "";
  return '<div class="fi"><label>' + escH(label) + '</label>' +
    '<select onchange="rxSetField(\'' + field + '\', this.value)">' +
    options.map(function (o) {
      return '<option value="' + escH(o) + '"' + (cur === o ? " selected" : "") + '>' +
        escH(o === "" ? "— not specified —" : o) + '</option>';
    }).join("") + '</select>' +
    (sug && options.indexOf(sug) >= 0 ? '<div style="font-size:.54rem;margin-top:2px">Suggested: ' + escH(sug) +
      ' <button type="button" class="btn btn-s" style="font-size:.5rem;padding:1px 5px" onclick="rxSetField(\'' + field + '\', \'' + escAttrJs(sug) + '\')">Use</button></div>'
      : (!cur && field === "frame_type" && typeof saHasRx === "function" && saHasRx() ? '<div style="font-size:.54rem;margin-top:2px;color:var(--sv)">Any frame type suits this prescription.</div>' : '')) + '</div>';
}

/* Persist a dispensing choice onto the visit. */
function rxSetField(field, value) {
  if (!V.rx) V.rx = {};
  V.rx[field] = value;
  if (typeof doSave === "function") doSave();
  if (typeof renderMain === "function") renderMain();
}

/* Render one prescription cell.

   PATIENT SAFETY (clinical review RX-1): an empty field must NEVER print as
   "plano". "Plano" is a positive clinical assertion — "no refractive
   correction needed" — and a dispensing optician acts on it by making
   zero-power lenses. An unmeasured eye printing plano therefore turns MISSING
   DATA into a clinical instruction, on a legal document carrying the patient's
   name. If that eye actually needed -3.00 the patient receives useless glasses.

   A genuine plano IS valid, so an explicitly entered 0 / 0.00 / "plano" still
   prints plano. Only ABSENCE prints as absence. */
function rxCell(value) {
  var v = String(value == null ? "" : value).trim();
  if (v === "") return '<span style="color:#8a2318">not recorded</span>';
  if (/^(plano|pl|0|0\.00|\+0\.00|-0\.00)$/i.test(v)) return "plano";
  return escH(v);
}

/* Has any refraction at all been recorded? */
function rxHasAnyRefraction(rx) {
  if (!rx) return false;
  var keys = ["od_sph","od_cyl","od_ax","od_add","os_sph","os_cyl","os_ax","os_add"];
  for (var i = 0; i < keys.length; i++) {
    if (String(rx[keys[i]] == null ? "" : rx[keys[i]]).trim() !== "") return true;
  }
  return false;
}

/* Which eyes are unfillable as written? A sphere is the minimum a lens can be
   made from; a cylinder without an axis (or an axis without a cylinder) cannot
   be ground either. */
function rxIncompleteEyes(rx) {
  var out = [];
  ["od","os"].forEach(function (e) {
    var sph = String((rx && rx[e + "_sph"]) || "").trim();
    var cyl = String((rx && rx[e + "_cyl"]) || "").trim();
    var ax  = String((rx && rx[e + "_ax"])  || "").trim();
    var problems = [];
    if (sph === "") problems.push("no sphere recorded");
    if (cyl !== "" && ax === "") problems.push("cylinder without an axis");
    if (ax !== "" && cyl === "") problems.push("axis without a cylinder");
    if (problems.length) out.push({ eye: e.toUpperCase(), problems: problems });
  });
  return out;
}

/* The prescription stage to ISSUE, as a flat {od_sph, …} object: ④ Final
   when anything is written there, otherwise ③ Subjective.

   The printed prescription used to read the subjective fields only, while
   the refraction page offers a separate "④ Final prescription issued" — and
   the spectacle advisor and certificates already used the final. A
   clinician who prescribed something different from the subjective (partial
   correction for a child; "keep current Rx unchanged") printed a sheet the
   optician would dispense WRONG powers from. Stages are never mixed eye by
   eye: a final written for one eye only prints the other as "not recorded". */
function rxIssuedStage() {
  var stage = (typeof rxEffectiveStage === "function") ? rxEffectiveStage() : "";
  var pre = stage ? stage + "_" : "";
  var out = { stage: stage };
  ["od", "os"].forEach(function (e) {
    ["sph", "cyl", "ax", "add", "prism", "base"].forEach(function (k) {
      out[e + "_" + k] = V.rx[pre + e + "_" + k];
    });
  });
  return out;
}

function pgRxP() {
  var nm = (P.first_name || "") + " " + (P.last_name || "");
  var R = rxIssuedStage();
  var incomplete = rxIncompleteEyes(R);

  var h = '<div class="card">' +
    '<div class="card-t">Prescription</div>' +
    '<div class="card-s">Spectacle prescription — print-ready</div>';

  /* No refraction at all: there is nothing to prescribe. Refuse to produce a
     print-ready document rather than emit an official-looking blank one. */
  if (!rxHasAnyRefraction(R)) {
    h += '<div style="background:#fdecea;border:1px solid #e6a49c;color:#8a2318;padding:10px 12px;border-radius:var(--r);font-size:.74rem;margin:10px 0">' +
      '<b>No refraction has been recorded for this visit.</b><br>' +
      'There is nothing to prescribe, so no prescription is produced. Record the refraction first, ' +
      'or if this visit genuinely needs no spectacle Rx, simply do not issue one.' +
      '</div>' +
      '<div class="btn-g no-print">' +
      '<button class="btn btn-p" onclick="nav(\'refraction\')">Go to Refraction</button>' +
      '<button class="btn btn-s" onclick="nav(\'report\')">← Back</button>' +
      /* An emergency or a pressure check has no refraction and is still a
         finished visit. Without this it could never be completed, so it had
         no summary next time and the chart kept reopening it. */
      '<button class="btn btn-p" onclick="completeVisit()" style="background:var(--ch)">Complete visit without a prescription ✓</button>' +
      '</div></div>';
    return h;
  }

  if (incomplete.length) {
    h += '<div class="no-print" style="background:#fff4e5;border:1px solid #f0c58a;color:#8a5200;padding:8px 10px;border-radius:var(--r);font-size:.7rem;margin:8px 0">' +
      '<b>⚠ This prescription is incomplete and cannot be dispensed as it stands:</b><br>' +
      incomplete.map(function (x) { return escH(x.eye) + " — " + escH(x.problems.join("; ")); }).join("<br>") +
      '<br>Missing values print as <b>“not recorded”</b>, never as plano, so absence cannot be read as a zero-power lens.' +
      '</div>';
  }

  /* Say which refraction this is, on screen only. */
  h += '<div class="no-print" style="font-size:.66rem;color:var(--sl);margin:6px 0">' +
    (R.stage === "fin"
      ? 'Printing the <b>④ Final prescription</b> from the Refraction page.'
      : 'No final prescription written — printing the <b>③ Subjective refraction</b>. ' +
        'If you are prescribing something different, write it in ④ Final prescription on the Refraction page.') +
    '</div>';

  h += '<div id="rxPrint">';

  /* Print header */
  h += '<div class="print-only print-header">';
  h += '<div class="clinic-name">' + (CU ? escH(CU.clinic) : "") + '</div>';
  h += '<div class="clinic-info">' + (CU ? escH(CU.name) + ", " + escH(CU.cred) : "") + '</div>';
  h += '</div>';

  /* Title */
  h += '<div style="text-align:center;font-weight:600;font-size:1rem;margin:12px 0 8px;padding-bottom:8px;border-bottom:2px solid var(--bk)">SPECTACLE PRESCRIPTION</div>';

  /* Patient info */
  h += '<table style="width:100%;margin-bottom:14px;font-size:.74rem"><tr>';
  h += '<td><b>Patient:</b> ' + escH(nm.trim()) + '</td>';
  h += '<td><b>Age/Sex:</b> ' + escH(P.age || "—") + '/' +
       escH(P.sex ? String(P.sex).charAt(0) : "—") + '</td>';
  /* The EXAM date, not the day this page happened to be rendered (RX-3).
     Re-printing a year-old refraction must not stamp it with today's date. */
  var _examDate = "";
  try {
    var _vs = (typeof loadVisits === "function") ? loadVisits() : [];
    for (var _i = 0; _i < _vs.length; _i++) if (_vs[_i].id === CV) { _examDate = _vs[_i].date || ""; break; }
  } catch (e) {}
  var _dateStr = dxDate(_examDate || new Date().toISOString());
  h += '<td><b>Examined:</b> ' + escH(_dateStr) + '</td>';
  h += '<td><b>MRN:</b> ' + escH(P.mrn) + '</td>';
  h += '</tr></table>';

  /* Rx table */
  h += '<table class="rx-table">';
  h += '<thead><tr>';
  h += '<th style="text-align:left;width:50px">Eye</th>';
  h += '<th>Sphere</th><th>Cylinder</th><th>Axis</th><th>Add</th><th>Prism</th><th>Base</th>';
  h += '</tr></thead><tbody>';

  /* OD / OS — from the issued stage, every value escaped */
  ["od", "os"].forEach(function (e) {
    var dash = function (v) { return String(v == null ? "" : v).trim() ? escH(v) : "—"; };
    h += '<tr>';
    h += '<td style="font-weight:700;text-align:left">' + e.toUpperCase() + '</td>';
    h += '<td>' + rxCell(R[e + "_sph"]) + '</td>';
    h += '<td>' + dash(R[e + "_cyl"]) + '</td>';
    h += '<td>' + (String(R[e + "_ax"] || "").trim() ? escH(R[e + "_ax"]) + "°" : "—") + '</td>';
    h += '<td>' + dash(R[e + "_add"]) + '</td>';
    h += '<td>' + dash(R[e + "_prism"]) + '</td>';
    h += '<td>' + dash(R[e + "_base"]) + '</td>';
    h += '</tr>';
  });
  h += '</tbody></table>';
  /* The age the clinician confirmed for the near add, for the record (v1.14.0). */
  var _ageRem = typeof rxAgeRemark === "function" ? rxAgeRemark() : "";
  if (_ageRem) h += '<div style="font-size:.78rem;margin:-6px 0 12px"><b>Remarks:</b> ' + escH(_ageRem) + '</div>';
  else if (["od", "os"].some(function (e) { return parseFloat(R[e + "_add"]) > 0; }))
    h += '<div class="no-print" style="font-size:.68rem;color:var(--md);margin:-6px 0 12px">The age for this near add has not been confirmed. Confirm it under ④ Final prescription on the Refraction page.</div>';

  /* PD */
  var pdText = V.rx.pd_bi
    ? (escH(V.rx.pd_bi) + " mm (binocular)")
    : (V.rx.pd_od ? ("OD: " + escH(V.rx.pd_od) + " mm / OS: " + escH(V.rx.pd_os || "—") + " mm") : "—");
  h += '<div style="font-size:.78rem;margin-bottom:14px"><b>Interpupillary Distance (PD):</b> ' + pdText + '</div>';

  /* The dispensing specification must PRINT — recording it but leaving it off
     the sheet means the optician never receives the clinical decision (RX-2).
     Only what was actually specified is printed; nothing is invented. */
  var _spec = [
    /* the refraction page's own "Lens type" (④) when none was chosen here */
    { l: "Lens type", v: V.rx.lens_type || V.rx.fin_lens_type },
    { l: "Wearing advice", v: V.rx.fin_advice },
    { l: "Material",  v: V.rx.lens_material },
    { l: "Coating",   v: V.rx.lens_coating },
    { l: "Tint",      v: V.rx.lens_tint },
    { l: "Frame",     v: [V.rx.frame_type, V.rx.frame_size].filter(Boolean).join(", ") },
    { l: "Frame notes", v: V.rx.frame_note }
  ].filter(function (x) { return String(x.v || "").trim() !== ""; });
  if (_spec.length) {
    h += '<div style="font-size:.78rem;margin-bottom:14px"><b>Dispensing specification:</b> ' +
      _spec.map(function (x) { return escH(x.l) + " — " + escH(x.v); }).join(" · ") + '</div>';
  } else {
    h += '<div class="no-print" style="font-size:.68rem;color:var(--md);margin-bottom:14px">' +
      'No dispensing specification recorded — the optician will choose lens type, material and coatings.</div>';
  }

  /* Lens specifications (screen only) */
  h += '<div class="no-print">';
  h += '<div class="dv"><span>Lens Specifications</span></div>';
  h += '<div class="fg">';

  /* RX-2: these are now BOUND to the record. Previously they were decorative —
     no id, no handler, no value read — so a clinician choosing polycarbonate
     for a child (impact safety) recorded nothing and printed nothing. A control
     that silently discards a clinical decision is worse than no control.
     Every option list starts with a blank "not specified", because leaving it
     to the dispensing optician is a legitimate choice and must not be
     misrepresented as a positive instruction. */
  h += rxSpecSelect("Lens Type", "lens_type", RX_LENS_TYPES);
  h += rxSpecSelect("Material", "lens_material", RX_LENS_MATERIALS);
  h += rxSpecSelect("Coating", "lens_coating", RX_LENS_COATINGS);
  h += rxSpecSelect("Tint", "lens_tint", RX_LENS_TINTS);
  h += rxSpecSelect("Frame type", "frame_type", RX_FRAME_TYPES);
  h += rxSpecSelect("Frame size", "frame_size", RX_FRAME_SIZES);
  h += '<div class="fi full"><label>Frame notes</label><input class="e-in" value="' + escH(V.rx.frame_note || "") + '" oninput="V.rx.frame_note=this.value" placeholder="' +
    escH((typeof recommendFrame === "function" ? recommendFrame()[0] : "") || "e.g. deep enough for the reading zone") + '"></div>';

  /* Validity is a clinical judgement (RX-4), not a constant. */
  h += '<div class="fi"><label>Prescription valid for</label>' +
    '<select onchange="rxSetField(\'validity_months\', this.value)">' +
    RX_VALIDITY_OPTIONS.map(function (o) {
      return '<option value="' + escH(o.v) + '"' +
        (String(V.rx.validity_months || "") === o.v ? " selected" : "") + '>' + escH(o.l) + '</option>';
    }).join("") + '</select></div>';

  h += '</div></div>'; /* close .fg + .no-print */

  /* Signature (print only) */
  h += '<div class="print-only" style="margin-top:48px">';
  h += '<div style="display:flex;justify-content:space-between;padding:0 20px">';
  h += '<div style="text-align:center"><div style="border-top:1px solid #000;width:200px;padding-top:6px;font-size:9pt">Prescriber Signature</div></div>';
  h += '<div style="text-align:center"><div style="border-top:1px solid #000;width:140px;padding-top:6px;font-size:9pt">Date</div></div>';
  h += '<div style="text-align:center"><div style="border-top:1px solid #000;width:120px;padding-top:6px;font-size:9pt">License / Reg. No.</div></div>';
  h += '</div>';
  /* Print the validity the CLINICIAN set. A hard-coded 12 months is wrong for a
     child in a progression year, for keratoconus, and after surgery (RX-4). */
  var _vm = String(V.rx.validity_months || "").trim();
  var _validTxt = _vm
    ? ("This prescription is valid for " + escH(_vm) + " month" + (_vm === "1" ? "" : "s") + " from the date of examination.")
    : "Validity not specified by the prescriber — confirm before dispensing.";
  h += '<div style="text-align:center;margin-top:20px;font-size:8pt;color:#666">' + _validTxt + '</div>';
  h += '</div>';

  h += '</div>'; /* close rxPrint */

  /* Buttons */
  h += '<div class="btn-g no-print">';
  h += '<button class="btn btn-s" onclick="nav(\'report\')">← Back</button>';
  h += '<button class="btn btn-p" onclick="window.print()">🖨 Print Prescription</button>';
  h += '<button class="btn btn-p" onclick="completeVisit()" style="background:var(--ch)">Complete Visit ✓</button>';
  h += '</div></div>';

  return h;
}


/* ═══════════════════════════════════════════════════════════════ */
/* REFERRAL LETTER GENERATOR                                       */
/* Auto-drafts a referral letter from visit data                   */
/* ═══════════════════════════════════════════════════════════════ */

function generateReferralLetter() {
  var nm = (P.first_name || "") + " " + (P.last_name || "");

  if (!V.plan.ref_to) {
    alert("No referral specified. Set a referral in the Plan section first.");
    return;
  }

  var letter = "";

  /* Header */
  letter += "REFERRAL LETTER\n";
  letter += "═".repeat(40) + "\n\n";

  /* From */
  letter += "From: " + (CU ? CU.name + ", " + CU.cred : "—") + "\n";
  letter += "Clinic: " + (CU ? CU.clinic : "—") + "\n";
  letter += "Date: " + dxDate(new Date().toISOString()) + "\n\n";

  /* To */
  letter += "To: " + V.plan.ref_to + "\n";
  /* It used to say "Routine" when nobody had chosen an urgency: a triage
     decision the clinician never made, in the line a triage desk reads first. */
  letter += "Urgency: " + (V.plan.ref_urgency || "not stated") + "\n\n";

  /* Patient */
  letter += "RE: " + nm.trim() + "\n";
  letter += "Age: " + (P.age || "—") + " | Sex: " + (P.sex || "—") + " | MRN: " + P.mrn + "\n\n";

  /* Body */
  letter += "Dear Colleague,\n\n";
  letter += "I am referring the above patient for your expert opinion and management.\n\n";

  /* CC */
  if (V.cc) letter += "Presenting Complaint: " + V.cc + "\n\n";
  var _ldoc = rptHistoryNote();
  if (_ldoc) letter += "History:\n" + _ldoc + "\n\n";

  /* Key findings. VA used to print "OD <bva or unaided> OS <bva or
     unaided>" with nothing to say which — one eye's corrected acuity beside
     the other's UNCORRECTED one reads as a large difference that is not
     there. Each measure now has its own labelled line. Findings are objects
     since CL-2 and printed as "[object Object]"; either eye's C/D now counts;
     an empty RAPD value is not an RAPD. */
  var _t = function (v) { var x = String(v === null || v === undefined ? "" : v).trim(); return x || "—"; };
  letter += "Key Clinical Findings:\n";
  if (rptAny(V.va.od_bva, V.va.os_bva)) letter += "  VA (best corrected): OD " + _t(V.va.od_bva) + "  OS " + _t(V.va.os_bva) + "\n";
  if (rptAny(V.va.od_un, V.va.os_un))   letter += "  VA (unaided): OD " + _t(V.va.od_un) + "  OS " + _t(V.va.os_un) + "\n";
  if (rptAny(V.iop.od, V.iop.os)) {
    letter += "  IOP: OD " + _t(V.iop.od) + "  OS " + _t(V.iop.os) + " mmHg" + (rptAny(V.iop.method) ? ", " + V.iop.method : "") + "\n";
  }
  var _slL = rptFindings(V.sl.findings);
  if (_slL) letter += "  Anterior: " + _slL + "\n";
  if (rptAny(V.fun.od.cd_v, V.fun.os.cd_v)) {
    letter += "  C/D: OD " + _t(V.fun.od.cd_v) + "  OS " + _t(V.fun.os.cd_v) + "\n";
  }
  var _fuL = rptFindings(V.fun.findings);
  if (_fuL) letter += "  Fundus: " + _fuL + "\n";
  if ((typeof rapdPresent === "function") ? rapdPresent(V.pupil.rapd) : (V.pupil.rapd && V.pupil.rapd !== "None")) {
    letter += "  RAPD: " + V.pupil.rapd + (V.pupil.rapd_grade ? " (grade " + V.pupil.rapd_grade + ")" : "") + "\n";
  }
  letter += "\n";

  /* The referring clinician's opinion and nothing else. The letter used to
     add the engine's top three; to the clinician receiving it, a condition
     named in a colleague's letter is that colleague's opinion. */
  var _own = dxDiagnoses(V).map(dxItemText), _ddx = dxDifferentials(V).map(dxItemText);
  letter += "Clinical impression: " + (_own.length ? _own.join("; ") : "no diagnosis recorded. Please see the findings above.") + "\n";
  if (_ddx.length) letter += "Differential diagnosis: " + _ddx.join("; ") + "\n";
  letter += "\n";

  /* Reason */
  var _plan = planItems(V);
  letter += _plan.length
    ? "Reason for referral and plan so far:\n" + _plan.map(function (t) { return "  - " + t; }).join("\n") + "\n\n"
    : "Reason for referral: Further evaluation and management\n\n";

  letter += (typeof handoverLetterLine === "function") ? handoverLetterLine(V) : "";

  /* Sign off */
  letter += "Thank you for seeing this patient.\n\n";
  letter += "Yours sincerely,\n\n\n";
  letter += (CU ? CU.name + "\n" + CU.cred : "—") + "\n";
  letter += "═".repeat(40) + "\n";

  /* Store in visit */
  V.plan.ref_letter = letter;

  /* Display */
  var content = document.getElementById("reportContent");
  if (content) {
    content.style.whiteSpace = "pre-wrap";
    content.textContent = letter;
  } else {
    /* Create a temporary display */
    var w = window.open("", "_blank", "width=700,height=900");
    /* A blocked pop-up returns null; the letter is still saved on the visit. */
    if (!w) { if (typeof toast === "function") toast("Letter saved to the visit — allow pop-ups to view it here."); return; }
    w.document.write("<pre style='font-family:monospace;padding:24px;line-height:1.6'>" + escH(letter) + "</pre>");
    w.document.title = "Referral Letter — " + nm.trim();
  }
}
