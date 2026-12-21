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
   printed, so re-printing a year-old visit misdated a clinical document. */
function rptExamDate() {
  try {
    var vs = (typeof loadVisits === "function") ? loadVisits() : [];
    for (var i = 0; i < vs.length; i++) if (vs[i].id === CV && vs[i].date) return new Date(vs[i].date).toLocaleDateString();
  } catch (e) {}
  return new Date().toLocaleDateString();
}
function rptAny() {
  for (var i = 0; i < arguments.length; i++) {
    var v = arguments[i];
    if (v !== null && v !== undefined && String(v).trim() !== "") return true;
  }
  return false;
}

function pgRpt() {
  var nm = (P.first_name || "") + " " + (P.last_name || "");
  var dx = V.dxList || [];

  var h = '<div class="card">' +
    '<div class="card-t">Clinical Report</div>' +
    '<div class="card-s">Formatted for print — all entered data summarized</div>';

  /* Report content */
  h += '<div id="reportContent" style="font-family:var(--mono);font-size:.7rem;line-height:1.65;background:var(--wh);border:1px solid var(--ms);padding:24px;border-radius:var(--r);max-height:500px;overflow-y:auto">';

  /* Print header (hidden on screen, visible in print) */
  h += '<div class="print-only print-header">';
  h += '<div class="clinic-name">' + (CU ? escH(CU.clinic) : "") + '</div>';
  h += '<div class="clinic-info">' + (CU ? escH(CU.name) + ", " + escH(CU.cred) : "") + '</div>';
  h += '</div>';

  /* Report title */
  h += '<div style="text-align:center;font-weight:600;font-size:.85rem;margin-bottom:12px;padding-bottom:6px;border-bottom:2px solid var(--bk)">CLINICAL EXAMINATION REPORT</div>';

  /* Clinician + Date */
  h += '<div style="display:flex;justify-content:space-between;margin-bottom:10px;font-size:.68rem">';
  h += '<span>Clinician: ' + (CU ? escH(CU.name) + ", " + escH(CU.cred) : "—") + '</span>';
  h += '<span>Examined: ' + escH(rptExamDate()) + '</span>';
  h += '</div>';

  /* Patient info box */
  h += '<div style="border:1px solid var(--ms);padding:8px;border-radius:var(--r);margin-bottom:12px">';
  h += '<div style="display:grid;grid-template-columns:1fr 1fr;gap:4px;font-size:.68rem">';
  h += '<div><b>Name:</b> ' + escH(nm.trim()) + '</div>';
  h += '<div><b>MRN:</b> ' + escH(P.mrn) + '</div>';
  /* escH on age/sex too — see the note in updateHdr (js/app.js). A report is
     printed, exported and sent onward, so an unescaped field here travels. */
  h += '<div><b>Age:</b> ' + escH(P.age || "—") + '</div>';
  h += '<div><b>Sex:</b> ' + escH(P.sex || "—") + '</div>';
  if (P.occupation) h += '<div><b>Occupation:</b> ' + escH(P.occupation) + '</div>';
  h += '</div></div>';

  /* Chief Complaint */
  if (V.cc) {
    h += '<div class="report-section"><b>Chief Complaint:</b> ' + escH(V.cc).replace(/\n/g, "<br>") + '</div>';
  }
  /* The history as written up (js/smart-intake.js speechDocNote): HPI in
     clinical language, then the history steps. Absent when nothing was taken. */
  var _doc = V.cc_doc || (typeof speechDocNote === "function" ? speechDocNote() : "");
  if (_doc) {
    h += '<div class="report-section"><b>History</b><br>' + _doc.split("\n").map(function (l) {
      var m = /^([^:]{2,30}):\s*(.*)$/.exec(l);
      return m ? '<div><b>' + escH(m[1]) + ':</b> ' + escH(m[2]) + '</div>' : '<div>' + escH(l) + '</div>';
    }).join("") + '</div>';
  }

  /* Temporal */
  if (V.temporal && (V.temporal.onset || V.temporal.duration || V.temporal.course)) {
    var temp = [];
    if (V.temporal.onset) temp.push("Onset: " + V.temporal.onset);
    if (V.temporal.duration) temp.push("Duration: " + V.temporal.duration);
    if (V.temporal.course) temp.push("Course: " + V.temporal.course);
    h += '<div class="report-section"><b>Pattern:</b> ' + escH(temp.join(" · ")) + '</div>';
  }

  /* Visual Acuity — either eye (an OS-only acuity used to omit the section) */
  if (rptAny(V.va.od_un, V.va.os_un, V.va.od_bva, V.va.os_bva, V.va.od_ph, V.va.os_ph, V.va.od_near, V.va.os_near)) {
    h += '<div class="report-section"><b>Visual Acuity</b> (' + escH(V.va.chart || "") + ' @ ' + escH(V.va.dist || "") + ')<br>';
    h += '<table style="border-collapse:collapse;width:100%;margin-top:4px">';
    h += '<tr style="border-bottom:1px solid var(--ms)"><th style="text-align:left;padding:3px 8px;width:100px"></th><th style="padding:3px 8px">OD</th><th style="padding:3px 8px">OS</th></tr>';
    [["Unaided", "un"], ["Pinhole", "ph"], ["BVA", "bva"], ["Near", "near"]].forEach(function (row) {
      var od = V.va["od_" + row[1]], os = V.va["os_" + row[1]];
      if (!rptAny(od, os)) return;
      h += '<tr><td style="padding:3px 8px">' + row[0] + '</td><td style="text-align:center;padding:3px 8px">' + rptVal(od) +
        '</td><td style="text-align:center;padding:3px 8px">' + rptVal(os) + '</td></tr>';
    });
    h += '</table></div>';
  }

  /* Refraction — the subjective, and the final prescription where one was
     written. Gated on ANY value (a pure astigmat has a blank sphere, and an
     OS-only refraction a blank OD — both used to omit the section), and
     every value escaped. */
  var _rxRows = function (pre) {
    var cell = function (v) { return '<td style="text-align:center">' + (String(v == null ? "" : v).trim() ? escH(v) : "—") + '</td>'; };
    return ["od", "os"].map(function (e) {
      return '<tr><td style="padding:3px 6px">' + e.toUpperCase() + '</td>' +
        cell(V.rx[pre + e + "_sph"]) + cell(V.rx[pre + e + "_cyl"]) + cell(V.rx[pre + e + "_ax"]) +
        cell(V.rx[pre + e + "_add"]) + cell(V.rx[pre + e + "_prism"]) + '</tr>';
    }).join("");
  };
  var _rxHead = '<tr style="border-bottom:1px solid var(--ms)"><th style="text-align:left;padding:3px 6px">Eye</th><th style="padding:3px 6px">Sph</th><th style="padding:3px 6px">Cyl</th><th style="padding:3px 6px">Axis</th><th style="padding:3px 6px">Add</th><th style="padding:3px 6px">Prism</th></tr>';
  var _hasSub = rxHasAnyRefraction(V.rx);
  var _hasFin = (typeof rxStageHasData === "function") && rxStageHasData("fin");
  if (_hasSub || _hasFin) {
    h += '<div class="report-section"><b>Refraction</b> (' + escH(V.rx.method || "") + ')<br>';
    h += '<table style="border-collapse:collapse;width:100%;margin-top:4px">' + _rxHead + _rxRows("") + '</table>';
    if (_hasFin) {
      h += '<div style="margin-top:6px"><b>Prescription issued</b></div>' +
        '<table style="border-collapse:collapse;width:100%;margin-top:2px">' + _rxHead + _rxRows("fin_") + '</table>';
    }
    if (typeof rxAgeRemark === "function" && rxAgeRemark()) h += '<div style="margin-top:4px">' + escH(rxAgeRemark()) + '</div>';
    var pd = V.rx.pd_bi ? ("PD: " + escH(V.rx.pd_bi) + " mm") : (V.rx.pd_od ? ("PD: OD " + escH(V.rx.pd_od) + " / OS " + escH(V.rx.pd_os || "—") + " mm") : "");
    if (pd) h += '<div style="margin-top:4px">' + pd + '</div>';
    h += '</div>';
  }

  /* IOP */
  if (rptAny(V.iop.od, V.iop.os)) {
    h += '<div class="report-section"><b>IOP</b> (' + escH(V.iop.method || "") + '): OD ' + rptVal(V.iop.od) + ' mmHg · OS ' + rptVal(V.iop.os) + ' mmHg';
    if (V.iop.time) h += ' @ ' + escH(V.iop.time);
    h += '</div>';
  }

  /* Pupils — an empty RAPD value is not an RAPD */
  var _rapdOn = (typeof rapdPresent === "function") ? rapdPresent(V.pupil.rapd) : (V.pupil.rapd && V.pupil.rapd !== "None");
  if (_rapdOn) {
    h += '<div class="report-section"><b>Pupils:</b> RAPD ' + escH(V.pupil.rapd);
    if (V.pupil.rapd_grade) h += ' Grade ' + escH(V.pupil.rapd_grade);
    h += '</div>';
  }

  /* Slit Lamp */
  var _slF = rptFindings(V.sl.findings);
  if (_slF) {
    h += '<div class="report-section"><b>Anterior Segment:</b> ' + escH(_slF) + '</div>';
  }

  /* BV Summary */
  if (rptAny(V.bv.npc_b, V.bv.ct_n, V.bv.ct_d, V.bv.acc_od, V.bv.acc_os)) {
    var bvSummary = [];
    if (V.bv.ct_d) bvSummary.push("CT Dist: " + V.bv.ct_d);
    if (V.bv.ct_n) bvSummary.push("CT Near: " + V.bv.ct_n);
    if (V.bv.npc_b) bvSummary.push("NPC: " + V.bv.npc_b + " cm");
    if (V.bv.acc_od) bvSummary.push("Acc OD: " + V.bv.acc_od + " D");
    if (V.bv.acc_os) bvSummary.push("Acc OS: " + V.bv.acc_os + " D");
    h += '<div class="report-section"><b>Binocular Vision:</b> ' + escH(bvSummary.join(" · ")) + '</div>';
  }

  /* Fundus */
  var _fuF = rptFindings(V.fun.findings);
  if (rptAny(V.fun.od.cd_v, V.fun.os.cd_v) || _fuF) {
    h += '<div class="report-section"><b>Fundus</b> (' + escH(V.fun.method || "") + (V.fun.dilated ? ', dilated' : '') + '):<br>';
    if (rptAny(V.fun.od.cd_v, V.fun.os.cd_v)) h += 'C/D: OD ' + rptVal(V.fun.od.cd_v) + ' · OS ' + rptVal(V.fun.os.cd_v) + '<br>';
    if (_fuF) h += 'Findings: ' + escH(_fuF);
    h += '</div>';
  }

  /* Assessment */
  h += '<div style="margin-top:12px;border-top:1px solid var(--ms);padding-top:8px">';
  /* The clinician's diagnosis first, then the engine's differential under a
     label that says what it is. This used to print the engine's top five as
     "Assessment" — decision-support output presented as the visit's
     conclusion — and the names were not escaped. */
  h += '<b>Assessment:</b><br>';
  var _own = String(V.final_dx || "").trim();
  h += '<div style="margin:2px 0 6px"><b>Clinician\'s diagnosis:</b> ' +
    (_own ? escH(_own) : '<span style="color:var(--sv)">not recorded</span>') + '</div>';
  if (dx.length > 0 && dx[0].cat !== "system" && dx[0].cat !== "error") {
    h += '<div style="font-size:.9em;color:var(--sl)">Decision-support differential (advisory — not a diagnosis):</div>';
    for (var di = 0; di < Math.min(dx.length, 5); di++) {
      h += (di + 1) + '. ' + escH(dx[di].n) + (dx[di].icd ? ' (' + escH(dx[di].icd) + ')' : '');
      if (dx[di].evidence && dx[di].evidence.confidence) {
        h += ' — ' + escH(dx[di].evidence.confidence);
      }
      h += '<br>';
    }
  } else if (!_own) {
    h += 'Pending further evaluation<br>';
  }
  h += '</div>';

  /* Plan */
  h += '<div class="report-section"><b>Plan:</b><br>' + escH(V.plan.mgmt || "—") + '<br>';
  if (V.plan.followup) h += 'Follow-up: ' + escH(V.plan.followup) + '<br>';
  if (V.plan.ref_to) h += 'Referral: ' + escH(V.plan.ref_to) + ' (' + escH(V.plan.ref_urgency) + ')';
  h += '</div>';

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

  /* Footer */

  h += '<div style="margin-top:12px;border-top:1px solid var(--ms);padding-top:6px;font-size:.54rem;color:var(--sv);text-align:center">';
  h += 'Generated by Entopic — Advisory clinical decision support. All diagnoses require clinical correlation.';
  h += '</div>';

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
  return '<div class="fi"><label>' + escH(label) + '</label>' +
    '<select onchange="rxSetField(\'' + field + '\', this.value)">' +
    options.map(function (o) {
      return '<option value="' + escH(o) + '"' + (cur === o ? " selected" : "") + '>' +
        escH(o === "" ? "— not specified —" : o) + '</option>';
    }).join("") + '</select></div>';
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
  var _dateStr = _examDate ? new Date(_examDate).toLocaleDateString() : new Date().toLocaleDateString();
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
    { l: "Tint",      v: V.rx.lens_tint }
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
  var dx = V.dxList || [];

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
  letter += "Date: " + new Date().toLocaleDateString() + "\n\n";

  /* To */
  letter += "To: " + V.plan.ref_to + "\n";
  letter += "Urgency: " + (V.plan.ref_urgency || "Routine") + "\n\n";

  /* Patient */
  letter += "RE: " + nm.trim() + "\n";
  letter += "Age: " + (P.age || "—") + " | Sex: " + (P.sex || "—") + " | MRN: " + P.mrn + "\n\n";

  /* Body */
  letter += "Dear Colleague,\n\n";
  letter += "I am referring the above patient for your expert opinion and management.\n\n";

  /* CC */
  if (V.cc) {
    letter += "Presenting Complaint: " + V.cc + "\n\n";
    var _ldoc = V.cc_doc || (typeof speechDocNote === "function" ? speechDocNote() : "");
    if (_ldoc) letter += "History:\n" + _ldoc + "\n\n";
  }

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
    letter += "  IOP: OD " + _t(V.iop.od) + "  OS " + _t(V.iop.os) + " mmHg (" + _t(V.iop.method) + ")\n";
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

  /* The referring clinician's impression, then — clearly labelled — the
     decision-support differential. The letter used to send the engine's top
     three as the "Provisional Assessment", with no advisory wording anywhere
     in it: to the receiving clinician that reads as the referrer's own
     opinion. */
  var ownDx = String(V.final_dx || "").trim();
  letter += "Clinical impression: " + (ownDx || "not recorded — please see findings above") + "\n\n";
  if (dx.length > 0 && dx[0].cat !== "system") {
    letter += "Decision-support differential (advisory, generated by Entopic — clinical correlation required):\n";
    for (var di = 0; di < Math.min(dx.length, 3); di++) {
      letter += "  " + (di + 1) + ". " + dx[di].n + (dx[di].icd ? " (" + dx[di].icd + ")" : "") + "\n";
    }
    letter += "\n";
  }

  /* Reason */
  letter += "Reason for Referral: " + (V.plan.mgmt || "Further evaluation and management") + "\n\n";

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
