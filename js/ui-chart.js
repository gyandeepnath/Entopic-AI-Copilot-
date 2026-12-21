/* ═══════════════════════════════════════════════════════════════ */
/* ENTOPIC — PATIENT CHART                                          */
/*                                                                  */
/* Opening a patient no longer jumps straight into a blank exam. It  */
/* lands on the CHART: prior visits summarised first (so the         */
/* clinician sees the whole story), then a button to continue an     */
/* in-progress visit or start a follow-up. A follow-up carries the   */
/* patient's history forward automatically. Every access/change is   */
/* recorded in the audit trail shown at the foot of the chart.       */
/*                                                                  */
/* Reads/writes via storage.js (loadVisits/saveVisits, logAudit).    */
/* ═══════════════════════════════════════════════════════════════ */
"use strict";

/* Open a patient's chart (called from the dashboard). */
function openChart(pid) {
  var patients = loadPatients();
  var pt = null;
  for (var i = 0; i < patients.length; i++) if (patients[i].id === pid) { pt = patients[i]; break; }
  if (!pt) return;
  P = pt; CP = pid;
  if (typeof logAudit === "function") logAudit("chart_opened", "Opened patient chart", { patient_id: pid, visit_id: null });
  showPage("pgChart");
  renderChart();
}

/* Most recent completed visit for the current patient (the "previous visit"). */
function _lastCompletedVisit() {
  var vs = getPatientVisits(CP).filter(function (v) { return v.status === "completed"; });
  return vs[0] || null;
}
function _inProgressVisit() {
  var vs = getPatientVisits(CP).filter(function (v) { return v.status === "in_progress"; });
  return vs[0] || null;
}

/* An exam from an EARLIER day that was never completed, with something in it.
   Until it is completed the chart can only "continue" it, so today's findings
   would be written into that day's exam, and it has no summary to show. */
function _leftOpenVisit(now) {
  var ip = _inProgressVisit();
  if (!ip || !ip.data || !ip.date) return null;
  if (new Date(ip.date).toDateString() === new Date(now || Date.now()).toDateString()) return null;
  var used = !!String(ip.data.cc || "").trim() || dxChosen(ip.data).length > 0 ||
    (typeof EXAM_BLOCKS !== "undefined" && Object.keys(EXAM_BLOCKS).some(function (k) {
      return k !== "demographics" && sectionHasEvidence(k, ip.data); }));
  return used ? ip : null;
}
function leftOpenCard(v) {
  return '<div class="nv nv-left"><div class="nv-t">The exam of ' + escH(dxDate(v.date)) + ' was not completed</div>' +
    '<div class="nv-sub">Complete it as it stands and its summary shows here, with today as a new visit. Continue it only if you are still adding to that day\'s findings.</div>' +
    '<div class="nv-act"><button class="btn btn-p" onclick="completeLeftOpen()">Complete that exam</button>' +
    '<button class="btn btn-s" onclick="continueInProgress()">Continue it</button></div></div>';
}
function completeLeftOpen() {
  var ip = _leftOpenVisit();
  if (!ip) return;
  var pid = CP;
  _takeUpVisit(ip);
  var res = completeVisit();
  if (res && res.ok) openChart(pid);
}

/* The diagnosis the CLINICIAN recorded at a visit, or a plain statement that
   there is none. What the engine suggested is never shown in its place. */
function _visitDx(visit) {
  if (visit && visit.archived) return "In the archive file";
  return dxSummary(visit && visit.data) || DX_NONE_TEXT;
}

/* Which exam areas hold data — a compact "what was done" summary. */
function _filledSections(v) {
  var d = v.data || {}, out = [];
  if (d.cc || (d.symptoms && d.symptoms.length)) out.push("complaint");
  if (d.va && (d.va.od_un || d.va.od_bva)) out.push("VA");
  if (d.rx && d.rx.od_sph) out.push("refraction");
  if (d.sl && d.sl.findings && d.sl.findings.length) out.push("slit-lamp");
  if (d.iop && d.iop.od) out.push("IOP");
  if (d.fun && ((d.fun.od && d.fun.od.cd_v) || (d.fun.findings && d.fun.findings.length))) out.push("fundus");
  if (dxChosen(d).length) out.push("diagnosis");
  if (d.plan && (d.plan.mgmt || d.plan.ref_to)) out.push("plan");
  return out;
}

/* Compact digest of one visit (used in the timeline + the "previous visit"
   highlight). `full` adds plan/Rx detail. */
function visitDigest(v, full) {
  var d = v.data || {};
  var when = (v.date || "").slice(0, 10);
  var kind = v.visit_type === "follow_up" ? "Follow-up" : (v.visit_type === "initial" ? "Initial" : "Visit");
  var statusBadge = v.status === "completed"
    ? '<span style="color:var(--sl);font-weight:600">✓ completed</span>'
    : '<span style="color:var(--md)">● in progress</span>';

  var h = '<div style="display:flex;align-items:baseline;gap:8px;margin-bottom:4px">' +
    '<b>' + kind + '</b>' +
    '<span style="font-family:var(--mono);font-size:.62rem;color:var(--sv)">' + esc(when) + '</span>' +
    statusBadge +
    (v._carried_from ? '<span style="font-size:.55rem;color:var(--sv)">· history carried forward</span>' : '') +
    '</div>';

  if (d.cc) h += '<div style="font-size:.68rem;margin-bottom:2px"><b>C/O:</b> ' + esc(d.cc) + '</div>';
  else if (d.symptoms && d.symptoms.length) h += '<div style="font-size:.68rem;margin-bottom:2px"><b>Symptoms:</b> ' + esc(d.symptoms.slice(0, 6).join(", ").replace(/_/g, " ")) + '</div>';

  h += '<div style="font-size:.68rem;margin-bottom:2px"><b>Diagnosis:</b> ' + escH(_visitDx(v)) + '</div>';

  var secs = _filledSections(v);
  if (secs.length) h += '<div style="font-size:.58rem;color:var(--sv)">Recorded: ' + esc(secs.join(" · ")) + '</div>';

  if (full) {
    if (d.rx && d.rx.od_sph) h += '<div style="font-size:.62rem;margin-top:3px"><b>Rx OD:</b> ' + esc(d.rx.od_sph) + '/' + esc(d.rx.od_cyl || "") + 'x' + esc(d.rx.od_ax || "") + (d.rx.od_add ? ' add ' + esc(d.rx.od_add) : '') + '</div>';
    if (d.plan && d.plan.mgmt) h += '<div style="font-size:.62rem"><b>Plan:</b> ' + esc(d.plan.mgmt) + '</div>';
    if (d.plan && d.plan.ref_to) h += '<div style="font-size:.62rem;color:var(--md)"><b>Referral:</b> ' + esc(d.plan.ref_to) + (d.plan.ref_urgency ? ', ' + esc(d.plan.ref_urgency) : '') + '</div>';
  }
  return h;
}

/* ── NEXT-VISIT SUMMARY ────────────────────────────────────────────
   Draws nextVisitSummary() (js/visit-history.js): what was concluded and
   planned, what is still open, what to know before starting, and the numbers
   side by side. `inExam` is the closed strip at the start of a follow-up. */
function _nvAgo(days) {
  if (days === null) return "";
  if (days < 1) return "today";
  if (days < 14) return days + " day" + (days === 1 ? "" : "s") + " ago";
  if (days < 60) return Math.round(days / 7) + " weeks ago";
  if (days < 730) return Math.round(days / 30.4) + " months ago";
  return Math.round(days / 365) + " years ago";
}
function _nvList(items) {
  return '<ul>' + items.map(function (t) { return '<li>' + escH(t) + '</li>'; }).join("") + '</ul>';
}
function _nvShort(t, n) { return t.length > n ? t.slice(0, n).replace(/\s+\S*$/, "") + "…" : t; }

function nextVisitBody(s) {
  var h = '<div class="nv-grid"><div><div class="rpt-h">Diagnosis</div>' +
    (s.diagnoses.length ? '<div class="rpt-dx">' + s.diagnoses.map(function (t) { return '<div>' + escH(t) + '</div>'; }).join("") + '</div>'
      : '<div>' + DX_NONE_TEXT + '</div>') +
    (s.differentials.length ? '<div class="nv-sub">Differential: ' + escH(s.differentials.join("; ")) + '</div>' : '') +
    (s.earlier.length ? '<div class="nv-sub">Earlier: ' + s.earlier.map(function (e) {
      return escH(e.text) + ' (' + escH(dxDate(e.date)) + ')'; }).join("; ") + '</div>' : '') + '</div>';

  h += '<div><div class="rpt-h">Plan last time</div>' +
    (s.plan.length ? _nvList(s.plan) : '<div>No plan recorded</div>') +
    (s.advice ? '<div class="nv-sub">Advice given: ' + escH(s.advice) + '</div>' : '') + '</div>';

  var open = [];
  if (s.followup) open.push("Review asked for: " + s.followup + (s.due ? " (" + (s.due.overdue ? "was due " : "due ") + dxDate(s.due.date) + ")" : ""));
  if (s.referral) open.push("Referred to " + s.referral);
  s.tests.forEach(function (o) {
    var names = (Array.isArray(o.items) ? o.items : []).map(function (it) {
      var t = typeof invTest === "function" ? invTest(it.code) : null; return t ? t.name : it.code; }).filter(Boolean).join(", ");
    open.push((o.status === "completed" ? "Results ready to review: " : "Tests ordered, no result yet: ") + (names || "investigation"));
  });
  s.not_done.forEach(function (x) { open.push("Not assessed: " + x.label + (x.reason ? " (" + x.reason.toLowerCase() + ")" : "")); });
  h += '<div' + (open.length ? ' class="nv-open"' : '') + '><div class="rpt-h">Still open</div>' + (open.length ? _nvList(open) : '<div>Nothing left open</div>') + '</div>';

  var know = [];
  if (s.allergies) know.push('<li><b>Allergies:</b> ' + escH(s.allergies) + '</li>');
  if (s.conditions.length) know.push('<li><b>Conditions:</b> ' + escH(s.conditions.join(", ")) + '</li>');
  if (s.medicines.length) know.push('<li><b>Medicines:</b> ' + escH(s.medicines.join(", ")) + '</li>');
  h += '<div><div class="rpt-h">Know before you start</div>' +
    (know.length ? '<ul>' + know.join("") + '</ul>' : '<div>No allergies, conditions or medicines recorded</div>') + '</div></div>';

  if (s.complaint) h += '<div class="nv-sub"><b>Came with:</b> ' + escH(_nvShort(s.complaint, 160)) + '</div>';
  if (s.findings.length) h += '<div class="nv-sub"><b>Findings:</b> ' + escH(s.findings.join(", ")) + '</div>';

  if (s.numbers.length) {
    h += '<div class="nv-scroll"><table class="rpt-t"><tr><th></th>' + s.dates.map(function (x, i) {
      return '<th>' + escH(dxDate(x)) + (i ? '' : ' (last)') + '</th>'; }).join("") + '</tr>' +
      s.numbers.map(function (r) {
        return '<tr><th>' + escH(r.label) + '</th>' + r.cells.map(function (c) {
          return '<td>' + (c ? '<span>OD ' + escH(c.od) + '</span> <span>OS ' + escH(c.os) + '</span>' : '—') + '</td>'; }).join("") + '</tr>';
      }).join("") + '</table></div>';
  }
  return h;
}

/* An urgent alert was the engine's, so it is named as an alert and stays on
   the screen. What prints is the clinician's record. */
function _nvAlerts(s) {
  return s.alerts.length ? '<div class="alert-box urgent no-print"><b>Urgent alert at that visit</b>' +
    s.alerts.map(function (m) { return '<div>' + escH(m) + '</div>'; }).join("") + '</div>' : '';
}

function nextVisitCard(s) {
  return '<div class="nv" id="nvCard">' +
    '<div class="print-only"><b>' + escH(((P.first_name || "") + " " + (P.last_name || "")).trim()) + '</b> · MRN ' + escH(P.mrn || "") +
      (P.age ? ' · ' + escH(String(P.age)) + 'y' : '') + (P.sex ? ' · ' + escH(P.sex) : '') + '</div>' +
    '<div class="nv-top"><div><div class="nv-t">For this visit</div>' +
      '<div class="nv-sub">Last seen ' + escH(dxDate(s.date)) + (s.days !== null ? ', ' + _nvAgo(s.days) : '') + (s.by ? ', by ' + escH(s.by) : '') +
        (s.amended ? '. Amended since.' : '') + '</div></div>' +
      '<div class="nv-act no-print"><button class="btn btn-s" onclick="viewPastVisit(\'' + escAttrJs(s.id) + '\')">Open that visit</button>' +
        '<button class="btn btn-s" onclick="openFullRecord()">Full record</button>' +
        '<button class="btn btn-s" onclick="printNextVisit()">Print summary</button></div></div>' +
    _nvAlerts(s) + nextVisitBody(s) + '</div>';
}

/* The same summary at the start of a follow-up, closed to one line. */
function nextVisitStrip(step) {
  if ((step !== "demographics" && step !== "chief_complaint") || typeof CP === "undefined" || !CP) return "";
  var s = null;
  try { s = nextVisitSummary(getPatientVisits(CP), P, { openId: CV }); } catch (e) { s = null; }
  if (!s) return "";
  return '<details class="nv nv-strip"><summary><b>Last visit, ' + escH(dxDate(s.date)) + '</b> ' +
    escH(s.diagnoses.join("; ") || DX_NONE_TEXT) + '</summary>' + _nvAlerts(s) + nextVisitBody(s) +
    '<div class="nv-act"><button class="btn btn-s" onclick="viewPastVisit(\'' + escAttrJs(s.id) + '\')">Open that visit</button></div></details>';
}

function openFullRecord() {
  var el = document.getElementById("fullRecord");
  if (!el) return;
  el.open = true;
  if (el.scrollIntoView) el.scrollIntoView({ behavior: "smooth", block: "start" });
}
/* Print the summary alone, not the whole chart. */
function printNextVisit() {
  document.body.classList.add("print-nv");
  try { window.print(); } finally { document.body.classList.remove("print-nv"); }
}

function renderChart() {
  var el = document.getElementById("chartContent");
  if (!el || !P) return;

  var nm = (P.first_name || "New") + " " + (P.last_name || "Patient");
  var visits = getPatientVisits(CP);
  var completed = visits.filter(function (v) { return v.status === "completed"; });
  var inProg = _inProgressVisit();
  var prev = _lastCompletedVisit();

  var h = '';

  /* — Patient header — */
  h += '<div class="home-hd"><h1>' + escH(nm) + '</h1>' +
    '<div style="display:flex;gap:6px">' +
    (inProg
      ? '<button class="btn btn-p" onclick="continueInProgress()">Continue visit →</button>'
      : '<button class="btn btn-p" onclick="startFollowUpVisit()">' + (completed.length ? 'Start follow-up visit +' : 'Start visit +') + '</button>') +
    '</div></div>';
  h += '<div style="font-size:.7rem;color:var(--sv);margin:-6px 0 14px">' +
    'MRN ' + escH(P.mrn || "") + (P.age ? ' · ' + escH(String(P.age)) + 'y' : '') + (P.sex ? ' · ' + escH(P.sex) : '') +
    ' · ' + completed.length + ' completed visit' + (completed.length === 1 ? '' : 's') + '</div>';

  /* — FOR THIS VISIT (shown first): the summary of what matters from last
     time. The complete visit and the full record are one step away. — */
  var left = _leftOpenVisit();
  if (left) h += leftOpenCard(left);
  if (prev) {
    var sum = nextVisitSummary(visits, P, { openId: inProg ? inProg.id : null });
    h += sum ? nextVisitCard(sum) : '<div class="nv">' + visitDigest(prev, true) + '</div>';
    if (!inProg && completed.length) {
      h += '<div style="font-size:.62rem;color:var(--sv);margin:-6px 0 14px">Starting a follow-up carries this patient\'s history (ocular, medical, family, social) forward automatically — you record only what\'s new.</div>';
    }
  }

  /* — TRENDS —
     Placed above the timeline because for a chronic patient the trajectory IS
     the clinical picture: a single IOP means little, six across two years is
     the reason they are here. Renders nothing until two visits share a
     measurement. */
  if (typeof trendsPanel === "function") {
    var _tr = trendsPanel(CP);
    if (_tr && !/trend-empty/.test(_tr)) {
      h += '<div class="adv-sec" style="font-size:.7rem">Trends <span style="color:var(--sv);font-weight:400">· recorded measurements over time</span></div>';
      h += '<div style="margin-bottom:16px">' + _tr + '</div>';
    }
  }

  /* — VISIT TIMELINE — */
  h += '<div class="adv-sec" style="font-size:.7rem">Visit history <span style="color:var(--sv);font-weight:400">· ' + visits.length + ' total</span></div>';
  if (!visits.length) {
    h += '<div style="font-size:.66rem;color:var(--sv);padding:8px">No visits yet.</div>';
  } else {
    h += '<div style="border:1px solid var(--fg);border-radius:var(--r);overflow:hidden;margin-bottom:16px">';
    for (var i = 0; i < visits.length; i++) {
      var v = visits[i];
      h += '<div style="padding:10px 12px;' + (i < visits.length - 1 ? 'border-bottom:1px solid var(--fg);' : '') + 'display:flex;gap:8px;align-items:flex-start">' +
        '<div style="flex:1">' + visitDigest(v, false) + '</div>' +
        '<button class="btn btn-s" style="font-size:.55rem;white-space:nowrap" onclick="' +
        (v.status === "in_progress" ? "continueInProgress()" : "viewPastVisit('" + escAttrJs(v.id) + "')") + '">' +
        (v.status === "in_progress" ? "Continue" : "View") + '</button>' +
        '</div>';
    }
    h += '</div>';
  }

  /* — PATIENT DOCUMENTS (digitised prior reports, kept across visits) — */
  h += '<div class="adv-sec" style="font-size:.7rem">Documents &amp; prior reports</div>';
  h += '<div style="margin-bottom:16px">' +
    (typeof attachBlock === "function" ? attachBlock("patient") : "") +
    '</div>';

  /* — CONTINUOUS CLINICAL RECORD (clinical review CL-3) — */
  h += renderContinuousRecord();

  /* — AUDIT / ACCESS LOG — */
  h += renderPatientAudit();

  el.innerHTML = h;
}

/* Access + change log for this patient (who did what, when). */
/* The continuous clinical record: one scrollable chronological narrative of
   every visit — normal AND abnormal findings — with the clinician, timestamp
   and interval between consecutive visits. This is what someone continuing a
   patient needs to read, rather than a set of separate visit cards. */
function renderContinuousRecord() {
  if (typeof recContinuousHtml !== "function" || !CP) return '';
  return '<details class="home-settings" id="fullRecord" style="margin-top:10px">' +
    '<summary class="home-settings-title" style="cursor:pointer">Full record: every visit, everything recorded</summary>' +
    '<div class="home-settings-desc">In order, as recorded. Entries amended after the day they were written are marked.</div>' +
    '<div style="max-height:60vh;overflow-y:auto;margin-top:6px">' + recContinuousHtml(CP) + '</div>' +
  '</details>';
}

function renderPatientAudit() {
  var events = (typeof getPatientAudit === "function") ? getPatientAudit(CP) : [];
  var h = '<details style="margin-bottom:20px"><summary style="cursor:pointer;font-size:.62rem;color:var(--sv);text-transform:uppercase;letter-spacing:.6px">Access &amp; change log (' + events.length + ')</summary>';
  if (!events.length) {
    h += '<div style="font-size:.62rem;color:var(--sv);padding:8px">No recorded activity.</div>';
  } else {
    h += '<div style="border:1px solid var(--fg);border-radius:var(--r);overflow:hidden;margin-top:6px">';
    for (var i = 0; i < Math.min(events.length, 200); i++) {
      var e = events[i];
      h += '<div style="padding:5px 10px;' + (i < events.length - 1 ? 'border-bottom:1px solid var(--fg);' : '') + 'display:flex;gap:8px;font-size:.58rem">' +
        '<span style="font-family:var(--mono);color:var(--sv);white-space:nowrap">' + esc((e.ts || "").replace("T", " ").slice(0, 16)) + '</span>' +
        '<span style="font-weight:600;white-space:nowrap">' + esc(e.user_name || e.user || "—") + '</span>' +
        '<span style="flex:1">' + esc(_auditLabel(e.action)) + (e.details ? ' — ' + esc(e.details) : '') + '</span>' +
        '</div>';
    }
    h += '</div>';
  }
  return h + '</details>';
}

function _auditLabel(action) {
  var map = {
    patient_created: "Patient created",
    chart_opened: "Opened chart",
    visit_started: "Started visit",
    visit_continued: "Continued visit",
    visit_viewed: "Viewed past visit",
    visit_completed: "Completed visit",
    data_exported: "Exported data"
  };
  return map[action] || action;
}

/* Start a new visit. If prior completed visits exist, carry the patient's
   relatively-static history forward so the clinician only records what's new. */
function startFollowUpVisit() {
  var visits = loadVisits();
  var prior = _lastCompletedVisit();
  var nv = blankVisit();
  var carried = 0;
  if (prior && prior.data) {
    /* Per-field and MARKED, rather than the blanket deep-copy this used to do.
       The old version copied hxO/hxM/hxF/hxS wholesale with nothing on screen
       to say so, which meant a year-old medication list was presented as
       today's record. carryForward() marks every field it touches so the UI
       can show it as carried and the clinician can confirm it. It also copies
       only history — never an examination finding. */
    carried = (typeof carryForward === "function") ? carryForward(nv, prior.data) : 0;
    if (carried) nv._carried_from = prior.id;
  }
  var vid = newRecordId("v");
  CV = vid; V = nv;
  visits.push({
    id: vid, patient_id: CP, data: V,
    status: "in_progress",
    visit_type: prior ? "follow_up" : "initial",
    date: new Date().toISOString(), updated: new Date().toISOString()
  });
  saveVisits(visits);
  if (typeof logAudit === "function") logAudit("visit_started",
    (prior ? "Follow-up visit started" : "Initial visit started") + (carried ? " (" + carried + " history field(s) carried forward, unconfirmed)" : ""),
    { patient_id: CP, visit_id: vid });
  openExam();
}

/* Resume the in-progress visit for this patient. */
function continueInProgress() {
  var ip = _inProgressVisit();
  if (!ip) { startFollowUpVisit(); return; }
  _takeUpVisit(ip);
  if (typeof logAudit === "function") logAudit("visit_continued", "Resumed in-progress visit", { patient_id: CP, visit_id: ip.id });
  openExam();
}
function _takeUpVisit(ip) {
  /* Brought up to the current shape: a visit saved by an earlier build
     lacks sections added since, and every page reading one threw
     (visitUpgradeShape, js/visit-history.js). */
  CV = ip.id; V = (typeof visitUpgradeShape === "function") ? visitUpgradeShape(ip.data) : (ip.data || blankVisit());
  ip.data = V;
  /* Remember the stamp this tab opened the visit at, so a save can notice
     another window having written it in between (see recDetectConflict). */
  if (typeof setVisitSeenStamp === "function") setVisitSeenStamp(ip.updated || ip.date);
}

/* View a completed visit read-only (as a printable-style summary modal). */
function viewPastVisit(vid) {
  var visits = loadVisits();
  var v = null;
  for (var i = 0; i < visits.length; i++) if (visits[i].id === vid) { v = visits[i]; break; }
  if (!v) return;
  if (typeof logAudit === "function") logAudit("visit_viewed", "Viewed past visit (read-only)", { patient_id: CP, visit_id: vid });

  var host = document.getElementById("pastVisitOverlay");
  if (!host) {
    host = document.createElement("div");
    host.id = "pastVisitOverlay";
    host.className = "engine-map-overlay";
    host.addEventListener("click", function (e) { if (e.target === host) host.style.display = "none"; });
    document.body.appendChild(host);
  }
  /* Competency evidence. Returns "" unless a framework has been imported, so a
     practitioner who will never use competencies never sees it. The simulated
     flag is resolved HERE, where both the visit and its patient are in hand —
     ui-competency must not have to guess. */
  var claim = "";
  if (typeof competencyClaimCard === "function") {
    var pt = null, pl = loadPatients();
    for (var q = 0; q < pl.length; q++) if (pl[q].id === v.patient_id) { pt = pl[q]; break; }
    claim = competencyClaimCard(v.id, competencyVisitIsSimulated(v, pt));
  }

  host.innerHTML = '<div class="engine-map-box" style="max-width:720px">' +
    '<div class="engine-map-head"><b>Past visit — read only</b>' +
    '<span style="font-size:.6rem;color:var(--sv);margin-left:8px">' + esc((v.date || "").slice(0, 10)) + ' · ' + (v.visit_type === "follow_up" ? "Follow-up" : "Initial") + '</span>' +
    '<span style="flex:1"></span>' +
    '<button class="engine-map-x" onclick="document.getElementById(\'pastVisitOverlay\').style.display=\'none\'">✕</button></div>' +
    '<div style="padding:16px;overflow:auto">' + fullVisitHTML(v) + claim + '</div></div>';
  host.style.display = "flex";
}

/* Full read-only clinical summary of a visit — every recorded section. */
function fullVisitHTML(v) {
  var d = v.data || {};
  var out = "";
  function sec(title, inner) { if (inner) out += '<div style="margin-bottom:10px"><div style="font-size:.56rem;text-transform:uppercase;letter-spacing:.6px;color:var(--sv);border-bottom:1px solid var(--fg);margin-bottom:3px">' + title + '</div>' + inner + '</div>'; }
  function row(label, val) { return val ? '<div style="font-size:.66rem">' + (label ? '<b>' + esc(label) + ':</b> ' : '&emsp;') + esc(String(val)) + '</div>' : ''; }
  function eyes(label, od, os) { return (od || os) ? '<div style="font-size:.66rem"><b>' + esc(label) + ':</b> OD ' + esc(od || "—") + ' · OS ' + esc(os || "—") + '</div>' : ''; }

  /* What was concluded, first: it is what the reader opened the visit for. */
  var asmt = row("Diagnosis", _visitDx(v)) + row("Differential", dxDifferentials(d).map(dxItemText).join("; "));
  if (d.plan) asmt += planItems(d).map(function (t, i) { return row(i ? "" : "Plan", t); }).join("") + row("Follow-up", d.plan.followup) +
    row("Referral", d.plan.ref_to ? d.plan.ref_to + (d.plan.ref_urgency ? ", " + d.plan.ref_urgency : "") : "") + row("Advice given", d.plan.education);
  sec("Diagnosis & plan", asmt);

  /* Complaint */
  var comp = row("Chief complaint", d.cc);
  if (d.symptoms && d.symptoms.length) comp += '<div style="font-size:.62rem;color:var(--sl)">Symptoms: ' + esc(d.symptoms.join(", ").replace(/_/g, " ")) + '</div>';
  if (d.temporal && (d.temporal.onset || d.temporal.duration || d.temporal.course)) comp += '<div style="font-size:.62rem;color:var(--sl)">Onset ' + esc(d.temporal.onset || "—") + ' · ' + esc(d.temporal.duration || "—") + ' · ' + esc(d.temporal.course || "—") + '</div>';
  sec("Presenting complaint", comp);

  /* History */
  var hx = "";
  if (d.hxO) hx += row("Ocular history", d.hxO.conditions) + row("Ocular surgery", d.hxO.surgeries) + row("CL wear", d.hxO.cl_type);
  if (d.hxM) { hx += row("Medical history", d.hxM.conditions) + row("Medications", d.hxM.medications) + row("Allergies", d.hxM.allergies);
    var flags = []; ["dm", "htn", "thyroid", "autoimmune", "asthma"].forEach(function (k) { if (d.hxM[k]) flags.push(k.toUpperCase()); });
    if (flags.length) hx += row("Systemic flags", flags.join(", ")); }
  if (d.hxF && d.hxF.details) hx += row("Family history", d.hxF.details);
  sec("History", hx);

  /* Vision & refraction */
  var vis = "";
  if (d.va) { vis += eyes("VA unaided", d.va.od_un, d.va.os_un) + eyes("VA aided", d.va.od_aid, d.va.os_aid) + eyes("Best VA", d.va.od_bva, d.va.os_bva) + eyes("Near", d.va.od_near, d.va.os_near); }
  if (d.rx && (d.rx.od_sph || d.rx.os_sph)) {
    vis += '<div style="font-size:.66rem"><b>Rx OD:</b> ' + esc(d.rx.od_sph || "") + ' / ' + esc(d.rx.od_cyl || "") + ' x ' + esc(d.rx.od_ax || "") + (d.rx.od_add ? ' add ' + esc(d.rx.od_add) : '') + '</div>';
    vis += '<div style="font-size:.66rem"><b>Rx OS:</b> ' + esc(d.rx.os_sph || "") + ' / ' + esc(d.rx.os_cyl || "") + ' x ' + esc(d.rx.os_ax || "") + (d.rx.os_add ? ' add ' + esc(d.rx.os_add) : '') + '</div>';
  }
  sec("Vision & refraction", vis);

  /* Anterior segment / IOP */
  var ant = "";
  if (d.iop && (d.iop.od || d.iop.os)) ant += eyes("IOP", d.iop.od, d.iop.os);
  if (d.sl && d.sl.od) ant += row("Cornea", (d.sl.od.cornea || "") + " / " + (d.sl.os ? d.sl.os.cornea || "" : "")) + row("AC cells", (d.sl.od.cells || "0"));
  if (d.sl && d.sl.findings && d.sl.findings.length) ant += '<div style="font-size:.62rem;color:var(--sl)">SL findings: ' + esc(recFindingTexts(d.sl.findings).join(", ")) + '</div>';
  if (d.gon && (d.gon.od && d.gon.od.s)) ant += row("Gonioscopy OD", d.gon.od.s);
  sec("Anterior segment & IOP", ant);

  /* Posterior / neuro */
  var post = "";
  if (d.fun && d.fun.od && d.fun.od.cd_v) post += eyes("C/D ratio", d.fun.od.cd_v, d.fun.os ? d.fun.os.cd_v : "");
  if (d.fun && d.fun.findings && d.fun.findings.length) post += '<div style="font-size:.62rem;color:var(--sl)">Fundus findings: ' + esc(recFindingTexts(d.fun.findings).join(", ")) + '</div>';
  if (d.pupil && d.pupil.rapd && d.pupil.rapd !== "None") post += row("RAPD", d.pupil.rapd);
  if (d.neuro && d.neuro.notes) post += row("Neuro", d.neuro.notes);
  if (d.inv && (d.inv.oct_rnfl_od || d.inv.vf_md_od || d.inv.notes)) post += row("Investigations", (d.inv.notes || "") + (d.inv.oct_rnfl_od ? " RNFL OD " + d.inv.oct_rnfl_od : ""));
  sec("Posterior segment & neuro", post);

  /* What the engine suggested, closed and named as such: kept with the visit,
     never read as what the clinician concluded. */
  if (d.dxList && d.dxList.length) {
    out += '<details class="dxc-more"><summary>What Entopic suggested (not the diagnosis)</summary>' +
      d.dxList.slice(0, 8).map(function (x) {
        return '<div class="dxc-line">' + escH(x.n) + (typeof x.prob === "number" ? ' <span>match ' + Math.round(x.prob * 100) + '</span>' : '') +
          (x.urgent ? ' <span>urgent</span>' : '') + (dxChoiceFor(d, x.n) ? ' <b>✓ chosen</b>' : '') + '</div>';
      }).join("") + '</details>';
  }

  if (!out) out = '<div style="color:var(--sv);font-size:.66rem">No recorded details for this visit.</div>';
  return out;
}
