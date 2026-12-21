/* ═══════════════════════════════════════════════════════════════ */
/* ENTOPIC — ANALYTICS                                             */
/*                                                                  */
/* Aggregate views over the data already on the device: accounts,   */
/* visits (their engine output), the teaching casebook, quiz        */
/* progress and KB coverage. Each ROLE sees the analytics relevant   */
/* to it; the researcher view is strictly DE-IDENTIFIED aggregate    */
/* (counts and distributions — never a name, MRN or DOB).           */
/*                                                                  */
/* GUARDRAILS: read-only and display-only — nothing here feeds the  */
/* engine or changes data. No PII in any aggregate shown to a        */
/* researcher. Offline, no network, no LLM.                         */
/*                                                                  */
/* Pure core first (Node-testable); DOM rendering guarded at bottom. */
/* ═══════════════════════════════════════════════════════════════ */
"use strict";


/* ── small helpers ── */
function anCount(arr, pred) { var n = 0; for (var i = 0; i < arr.length; i++) if (pred(arr[i])) n++; return n; }
function anTop(map, n) {
  var out = [];
  for (var k in map) if (Object.prototype.hasOwnProperty.call(map, k)) out.push({ key: k, n: map[k] });
  out.sort(function (a, b) { return b.n - a.n || (a.key < b.key ? -1 : 1); });
  return (n ? out.slice(0, n) : out);
}

/* The engine's first suggestion on a stored visit. For counting what the
   engine suggested, and never to be shown as a patient's diagnosis: that is
   dxSummary() (js/clinician-dx.js). */
function anVisitLeadDx(v) {
  var d = v && v.data && v.data.dxList;
  if (d && d.length && d[0] && d[0].cat !== "system" && d[0].cat !== "error") return d[0];
  return null;
}
function anVisitDomain(v) {
  var d = anVisitLeadDx(v);
  return d ? (d.domain || "") : "";
}
function anVisitHadRedFlag(v) {
  var a = v && v.data && v.data.alerts;
  return !!(a && a.some(function (x) { return x.l === "urgent"; }));
}
function anVisitCompletion(v) {
  var c = v && v.data && v.data.completed;
  return c ? c.length : 0;
}


/* ── the one computation everything renders from ──
   data = { users, patients, visits, cases, quiz, kbTotal, kbProvisional } */
function analyticsCompute(data) {
  data = data || {};
  var users    = data.users || [];
  var patients = data.patients || [];
  var visits   = data.visits || [];
  var cases    = data.cases || [];
  var quiz     = data.quiz || { asked: 0, correct: 0, streak: 0, best: 0 };

  /* accounts by role (tolerate null / malformed user entries) */
  var roleCounts = { student: 0, clinician: 0, faculty: 0, other: 0 };
  for (var u = 0; u < users.length; u++) {
    var r = users[u] ? users[u].role : null;
    if (roleCounts[r] === undefined) roleCounts.other++; else roleCounts[r]++;
  }

  /* patients: real vs practice (tolerate nulls) */
  var realP     = anCount(patients, function (p) { return p && !p.practice; });
  var practiceP = patients.length - realP;

  /* visits: completion, red-flags, diagnosis + domain distributions */
  var dxMap = Object.create(null), domMap = Object.create(null), redFlagVisits = 0, completedVisits = 0, stepSum = 0;
  for (var i = 0; i < visits.length; i++) {
    var v = visits[i];
    if (!v) continue;
    if (v.status === "completed") completedVisits++;
    if (anVisitHadRedFlag(v)) redFlagVisits++;
    stepSum += anVisitCompletion(v);
    var lead = anVisitLeadDx(v);
    if (lead) { dxMap[lead.n] = (dxMap[lead.n] || 0) + 1; }
    var dom = anVisitDomain(v);
    if (dom) domMap[dom] = (domMap[dom] || 0) + 1;
  }

  /* casebook: by condition, by domain, reviewed */
  var caseCondMap = {}, caseDomMap = {}, reviewed = 0;
  for (var c = 0; c < cases.length; c++) {
    var e = cases[c];
    if (!e) continue;
    if (e.reviewed) reviewed++;
    if (e.title) caseCondMap[e.title] = (caseCondMap[e.title] || 0) + 1;
    var cdom = (e.state && e.state.assessment && e.state.assessment[0] && e.state.assessment[0].domain) || "";
    if (cdom) caseDomMap[cdom] = (caseDomMap[cdom] || 0) + 1;
  }

  return {
    accounts: { total: users.length, byRole: roleCounts },
    patients: { total: patients.length, real: realP, practice: practiceP },
    visits: {
      total: visits.length,
      completed: completedVisits,
      redFlagVisits: redFlagVisits,
      redFlagRate: visits.length ? redFlagVisits / visits.length : 0,
      avgSteps: visits.length ? stepSum / visits.length : 0,
      topDx: anTop(dxMap, 8),
      byDomain: anTop(domMap, 0)
    },
    casebook: {
      total: cases.length,
      reviewed: reviewed,
      pending: cases.length - reviewed,
      byCondition: anTop(caseCondMap, 8),
      byDomain: anTop(caseDomMap, 0)
    },
    quiz: {
      asked: quiz.asked || 0,
      correct: quiz.correct || 0,
      accuracy: quiz.asked ? (quiz.correct || 0) / quiz.asked : 0,
      streak: quiz.streak || 0,
      best: quiz.best || 0
    },
    kb: { total: data.kbTotal || 0, provisional: data.kbProvisional || 0,
          verified: (data.kbTotal || 0) - (data.kbProvisional || 0) }
  };
}


/* ═══════════════════════════════════════════════════════════════ */
/* DOM RENDERING (browser only)                                    */
/* ═══════════════════════════════════════════════════════════════ */
if (typeof document !== "undefined") {

  /* Canonical escaper (js/dom-escape.js), loaded before this module.
     Previously this captured a weaker inline fallback because escH is
     defined in app.js, which loads LAST — see dom-escape.js. */
  var _anEsc = escHtml;

  /* Gather live data and compute. */
  function _anData() {
    return analyticsCompute({
      users: (typeof loadUsers === "function") ? loadUsers() : [],
      patients: (typeof loadPatients === "function") ? loadPatients() : [],
      visits: (typeof loadVisits === "function") ? loadVisits() : [],
      cases: (typeof casebookLoad === "function") ? casebookLoad() : [],
      quiz: (typeof quizLoadStats === "function") ? quizLoadStats() : null,
      kbTotal: (typeof KNOWLEDGE_ALL !== "undefined" && KNOWLEDGE_ALL) ? KNOWLEDGE_ALL.length : 0,
      kbProvisional: (typeof kbReviewItems === "function") ? kbReviewItems().length : 0
    });
  }

  /* A horizontal bar-row list (no libraries). rows = [{key,n}] */
  function _anBars(rows, opts) {
    opts = opts || {};
    if (!rows || !rows.length) return '<div class="an-empty">No data yet.</div>';
    var max = 0; for (var i = 0; i < rows.length; i++) max = Math.max(max, rows[i].n);
    var h = '<div class="an-bars">';
    for (var j = 0; j < rows.length; j++) {
      var pct = max ? Math.round(rows[j].n / max * 100) : 0;
      h += '<div class="an-bar-row">' +
        '<div class="an-bar-label" title="' + _anEsc(rows[j].key) + '">' + _anEsc(opts.pretty ? opts.pretty(rows[j].key) : rows[j].key) + '</div>' +
        '<div class="an-bar-track"><div class="an-bar-fill" style="width:' + pct + '%"></div></div>' +
        '<div class="an-bar-n">' + rows[j].n + '</div>' +
      '</div>';
    }
    return h + '</div>';
  }

  function _anStat(v, l) { return '<div class="stat"><div class="v">' + v + '</div><div class="l">' + _anEsc(l) + '</div></div>'; }
  function _anPct(x) { return Math.round(x * 100) + "%"; }
  function _anSection(title, body) { return '<div class="an-sec"><div class="an-sec-t">' + _anEsc(title) + '</div>' + body + '</div>'; }

  /* ── Role-tailored analytics body ── */
  function _anBody(role) {
    var d = _anData();
    if (role === "student")   return _anStudent(d);
    if (role === "faculty")   return _anFaculty(d);
    if (role === "researcher") return _anResearcher(d);
    if (role === "admin")     return _anAdmin(d);
    return _anClinician(d);   /* clinician default */
  }

  function _anStudent(d) {
    return _anSection("My learning",
      '<div class="stats">' + _anStat(d.quiz.asked, "Quiz questions") + _anStat(_anPct(d.quiz.accuracy), "Accuracy") +
        _anStat(d.quiz.best, "Best streak") + '</div>') +
      _anSection("My practice exams",
        '<div class="stats">' + _anStat(d.patients.practice, "Practice exams") +
          _anStat(d.visits.completed, "Completed") + _anStat(d.visits.redFlagVisits, "Red-flag cases seen") + '</div>') +
      _anSection("Conditions I've practised (by area)", _anBars(d.visits.byDomain)) +
      _anSection("My casebook by condition", _anBars(d.casebook.byCondition));
  }

  function _anClinician(d) {
    return _anPractice() + _anSection("Caseload",
      '<div class="stats">' + _anStat(d.patients.real, "Patients") + _anStat(d.visits.total, "Visits") +
        _anStat(d.visits.completed, "Completed") + _anStat(_anPct(d.visits.redFlagRate), "Red-flag rate") + '</div>') +
      _anSection("What Entopic suggested first, most often", _anBars(d.visits.topDx)) +
      _anSection("Caseload by specialty area", _anBars(d.visits.byDomain));
  }

  /* The practice dashboard: who needs you, then how the weeks went. */
  function _anPractice() {
    var pd = practiceDashboard((typeof visiblePatients === "function") ? visiblePatients() : (typeof loadPatients === "function") ? loadPatients() : [],
                               (typeof loadVisits === "function") ? loadVisits() : []);
    var row = function (x, right) {
      return '<div class="an-list-row"><a href="#" onclick="anOpenChart(\'' + _anEsc(String(x.pid).replace(/[^A-Za-z0-9_-]/g, "")) +
        '\');return false">' + _anEsc(x.name) + '</a> <span>' + _anEsc(right) + '</span></div>';
    };
    var list = function (arr, fn, empty) { return arr.length ? arr.slice(0, 15).map(fn).join("") +
      (arr.length > 15 ? '<div class="an-empty">and ' + (arr.length - 15) + ' more (in the download)</div>' : "") : '<div class="an-empty">' + empty + '</div>'; };
    return _anSection("Due back in the next 2 weeks",
        list(pd.due, function (x) { return row(x, (x.overdue ? "overdue since " : "due ") + x.due + (x.lead ? " · " + x.lead : "")); },
          "Nobody, going by the follow-up written in each patient's last completed visit.") +
        (pd.dueNoDate ? '<div class="an-empty">' + pd.dueNoDate + ' follow-up plan(s) had no time Entopic could read, such as "PRN". Write "2 weeks" or "3 months" to have them listed.</div>' : "")) +
      _anSection("Exams left unfinished", list(pd.unfinished, function (x) { return row(x, "started " + x.started); }, "None.")) +
      _anSection("Urgent signs recorded in the last 30 days", list(pd.urgent, function (x) { return row(x, x.date + (x.lead ? " · " + x.lead : "")); }, "None.")) +
      _anSection("Referrals in the last 90 days",
        '<div class="stats">' + _anStat(pd.referrals.total, "Referrals") + '</div>' + _anBars(pd.referrals.byUrgency)) +
      _anSection("Visits per week (last 12 weeks)", _anBars(pd.weeks) +
        '<div class="an-empty">Last 30 days: ' + pd.last30 + ' visits. The 30 days before: ' + pd.prev30 + '.</div>') +
      '<div class="btn-g" style="margin:6px 0 10px"><button class="btn btn-s" style="font-size:.6rem" onclick="anDownloadPractice()">Download these lists (spreadsheet)</button>' +
      '<button class="btn btn-s" style="font-size:.6rem" onclick="window.print()">Print or save as PDF</button></div>';
  }
  window.anOpenChart = function (pid) {
    var m = document.getElementById("modalAnalytics"); if (m) m.style.display = "none";
    if (typeof openChart === "function") openChart(pid);
  };
  window.anDownloadPractice = function () {
    var pd = practiceDashboard((typeof visiblePatients === "function") ? visiblePatients() : (typeof loadPatients === "function") ? loadPatients() : [],
                               (typeof loadVisits === "function") ? loadVisits() : []);
    var name = "entopic-practice-lists-" + new Date().toISOString().slice(0, 10) + ".csv";
    if (typeof logAudit === "function") logAudit("practice_lists_exported", "Practice lists downloaded (patient names included)", {});
    if (typeof dlSaveAs === "function") dlSaveAs(name, practiceDashboardCsv(pd), "text/csv");
  };

  function _anFaculty(d) {
    return _anSection("Teaching casebook",
      '<div class="stats">' + _anStat(d.casebook.total, "Cases") + _anStat(d.casebook.reviewed, "Reviewed ✓") +
        _anStat(d.casebook.pending, "Awaiting review") + '</div>') +
      _anSection("Casebook coverage by area", _anBars(d.casebook.byDomain)) +
      _anSection("Cases by condition", _anBars(d.casebook.byCondition)) +
      _anSection("Knowledge base",
        '<div class="stats">' + _anStat(d.kb.total, "Conditions") + _anStat(d.kb.verified, "Verified") +
          _anStat(d.kb.provisional, "Provisional") + '</div>');
  }

  /* Researcher — de-identified aggregate ONLY (no PII anywhere). */
  function _anResearcher(d) {
    return '<div class="an-note">De-identified aggregate only — no patient identifiers. Counts and distributions across all encounters on this device.</div>' +
      _anSection("Encounter volume",
        '<div class="stats">' + _anStat(d.visits.total, "Encounters") + _anStat(d.visits.completed, "Completed") +
          _anStat(_anPct(d.visits.redFlagRate), "Red-flag rate") + _anStat((d.visits.avgSteps).toFixed(1), "Avg steps/exam") + '</div>') +
      _anSection("What Entopic suggested first", _anBars(d.visits.topDx)) +
      _anSection("Distribution by specialty area", _anBars(d.visits.byDomain)) +
      _anSection("De-identified teaching corpus",
        '<div class="stats">' + _anStat(d.casebook.total, "Cases") + _anStat(d.casebook.reviewed, "Peer-reviewed") + '</div>' +
        _anBars(d.casebook.byDomain));
  }

  function _anAdmin(d) {
    var roleRows = [
      { key: "Students", n: d.accounts.byRole.student },
      { key: "Clinicians", n: d.accounts.byRole.clinician },
      { key: "Faculty", n: d.accounts.byRole.faculty },
      { key: "Other", n: d.accounts.byRole.other }
    ].filter(function (r) { return r.n > 0; });
    return _anSection("Accounts by role", _anBars(roleRows)) +
      _anSection("Data on this device",
        '<div class="stats">' + _anStat(d.patients.real, "Real records") + _anStat(d.patients.practice, "Practice exams") +
          _anStat(d.visits.total, "Visits") + _anStat(d.casebook.total, "Teaching cases") + '</div>') +
      _anSection("Clinical safety",
        '<div class="stats">' + _anStat(d.visits.redFlagVisits, "Red-flag visits") + _anStat(_anPct(d.visits.redFlagRate), "Red-flag rate") + '</div>') +
      _anSection("What Entopic suggested first (all visits)", _anBars(d.visits.topDx)) +
      _anSection("Activity by specialty area", _anBars(d.visits.byDomain)) +
      _anSection("Knowledge base coverage",
        '<div class="stats">' + _anStat(d.kb.total, "Conditions") + _anStat(d.kb.verified, "Verified") +
          _anStat(d.kb.provisional, "Provisional") + '</div>');
  }

  /* Public: open the analytics modal for a role (defaults to current role;
     admin may pass an explicit role to inspect any cohort's view). */
  window.showAnalytics = function (role) {
    role = role || (typeof effectiveRole === "function" ? effectiveRole() : "clinician");
    if (typeof isAdmin === "function" && isAdmin() && !arguments.length) role = "admin";
    var box = document.getElementById("analyticsContent");
    if (box) {
      var switcher = "";
      if (typeof isAdmin === "function" && isAdmin()) {
        switcher = '<div class="an-switch">Viewing as: ' +
          ["admin", "clinician", "student", "faculty", "researcher"].map(function (r) {
            return '<button class="an-switch-btn' + (r === role ? ' an-switch-on' : '') + '" onclick="showAnalytics(\'' + r + '\')">' + r + '</button>';
          }).join("") + '</div>';
      }
      box.innerHTML = switcher + _anBody(role);
    }
    var m = document.getElementById("modalAnalytics");
    if (m) m.style.display = "flex";
  };

  /* Admin-tab card. */
  window.adminAnalyticsCard = function () {
    var d = _anData();
    return '<div class="home-settings" style="margin-top:8px">' +
      '<div class="home-settings-title">Analytics &amp; data</div>' +
      '<div class="home-settings-desc">' + d.visits.total + ' visits · ' + d.casebook.total + ' cases · ' +
        d.accounts.total + ' accounts. Diagnosis mix, red-flag rate, coverage, per-role views.</div>' +
      '<button class="btn btn-p" onclick="showAnalytics(\'admin\')" style="font-size:.62rem">Open analytics</button>' +
    '</div>';
  };

  /* Patients tab: one line on who needs attention, opening the dashboard. */
  window.practiceAttentionHtml = function () {
    /* Practice exams are never counted here, so to a visitor, who has nothing
       else, "no exams are left unfinished" would read as wrong. */
    if (typeof isGuest === "function" && isGuest()) return "";
    var pd = practiceDashboard((typeof visiblePatients === "function") ? visiblePatients() : (typeof loadPatients === "function") ? loadPatients() : [],
                               (typeof loadVisits === "function") ? loadVisits() : []);
    var over = anCount(pd.due, function (x) { return x.overdue; });
    var bits = [];
    if (pd.due.length) bits.push(pd.due.length + " due back within 2 weeks" + (over ? " (" + over + " overdue)" : ""));
    if (pd.unfinished.length) bits.push(pd.unfinished.length + " unfinished exam" + (pd.unfinished.length > 1 ? "s" : ""));
    if (pd.urgent.length) bits.push(pd.urgent.length + " with urgent signs this month");
    return '<div class="first-use" style="display:flex;justify-content:space-between;align-items:center;gap:8px">' +
      '<span>' + _anEsc(bits.length ? bits.join(" · ") : "Nobody is due back in the next 2 weeks, and no exams are left unfinished.") + '</span>' +
      '<button class="btn btn-s" style="font-size:.6rem;white-space:nowrap" onclick="showAnalytics(\'clinician\')">Practice dashboard</button></div>';
  };

  /* A compact analytics card any role can drop on its home tab. */
  window.analyticsRoleCard = function () {
    return '<div class="home-settings" style="margin-top:8px">' +
      '<div class="home-settings-title">My analytics</div>' +
      '<div class="home-settings-desc">Your progress and activity, visualised.</div>' +
      '<button class="btn btn-s" onclick="showAnalytics()" style="font-size:.62rem">Open analytics</button>' +
    '</div>';
  };
}


/* ═══════════════════════════════════════════════════════════════ */
/* PRACTICE DASHBOARD (v1.13.0)                                     */
/* What a clinician needs to see across patients, not inside one:   */
/* how busy the weeks were, who is due back, which exams were left  */
/* unfinished, which urgent cases came through and which referrals  */
/* went out. Counts and lists of what was RECORDED; it makes no     */
/* clinical claim. Follow-up dates come from the free-text plan     */
/* ("2 weeks", "3 months"); anything it cannot read is counted, not */
/* guessed. Pure and DOM-free; the modal draws it.                  */
/* ═══════════════════════════════════════════════════════════════ */
var DAY_MS = 864e5;
function anFollowupDays(text) {
  var t = String(text || "").toLowerCase();
  /* Clinic shorthand (v1.14.0): 3/7 days, 2/52 weeks, 6/12 months. A range
     such as "2-3 weeks" takes its earlier end, so nobody is recalled late. */
  /* A written unit wins, since "6/12" can also be a visual acuity. */
  var f = /(?:^|[^\d\/])(\d{1,2})\s*\/\s*(7|52|12)(?![\d\/])/.exec(t);
  f = f && +f[1] > 0 ? Math.round(+f[1] * (f[2] === "7" ? 1 : f[2] === "52" ? 7 : 30)) : null;
  var W = { one: 1, two: 2, three: 3, four: 4, five: 5, six: 6, eight: 8, nine: 9, ten: 10, twelve: 12, eighteen: 18 };
  t = t.replace(/\b(one|two|three|four|five|six|eight|nine|ten|twelve|eighteen)\b/g, function (w) { return W[w]; })
       .replace(/\bfortnight\b/g, "2 weeks").replace(/\bnext week\b/g, "1 week").replace(/(\d+)\s*(?:-|to)\s*\d+/g, "$1");
  var m = /(\d+(?:\.\d+)?)\s*(d|day|days|w|wk|wks|week|weeks|m|mo|mos|month|months|y|yr|yrs|year|years)\b/.exec(t);
  if (!m) {
    if (f) return f;
    if (/\b(a|one)\s+week\b/.test(t)) return 7;
    if (/\b(a|one)\s+month\b/.test(t)) return 30;
    if (/\b(a|one)\s+year\b|\bannual|\byearly\b/.test(t)) return 365;
    if (/\btomorrow\b/.test(t)) return 1;
    return null;
  }
  var n = parseFloat(m[1]), u = m[2].charAt(0);
  var days = u === "d" ? n : u === "w" ? n * 7 : u === "m" ? n * 30 : n * 365;
  return (days > 0 && days <= 3650) ? Math.round(days) : null;
}
function anVisitTime(v) {
  var t = Date.parse((v && (v.completed_at || v.date || v.created)) || "");
  return isNaN(t) ? null : t;
}
function practiceDashboard(patients, visits, nowMs) {
  var now = nowMs || Date.now();
  var real = {}, names = {};
  (patients || []).forEach(function (p) {
    if (p && !p.practice) {
      real[p.id] = true;
      names[p.id] = ((p.first_name || "") + " " + (p.last_name || "")).trim() || p.mrn || "Patient";
    }
  });
  var vs = (visits || []).filter(function (v) { return v && real[v.patient_id]; });

  /* Weekly volume, last 12 weeks, oldest first. */
  var weeks = [];
  for (var w = 11; w >= 0; w--) {
    var end = now - w * 7 * DAY_MS, start = end - 7 * DAY_MS;
    var label = new Date(start + DAY_MS).toISOString().slice(5, 10);
    weeks.push({ key: label, n: anCount(vs, function (v) { var t = anVisitTime(v); return t !== null && t > start && t <= end; }) });
  }
  var inDays = function (d) { return anCount(vs, function (v) { var t = anVisitTime(v); return t !== null && now - t <= d * DAY_MS; }); };
  var last30 = inDays(30), prev30 = inDays(60) - last30;

  /* Latest completed visit per patient decides who is due back. */
  var latest = {};
  vs.forEach(function (v) {
    if (v.status !== "completed") return;
    var t = anVisitTime(v);
    if (t !== null && (!latest[v.patient_id] || t > latest[v.patient_id].t)) latest[v.patient_id] = { v: v, t: t };
  });
  var due = [], noDate = 0;
  Object.keys(latest).forEach(function (pid) {
    var L = latest[pid], plan = (L.v.data && L.v.data.plan) || {};
    if (!plan.followup) return;
    var days = anFollowupDays(plan.followup);
    if (days === null) { noDate++; return; }
    var dueAt = L.t + days * DAY_MS;
    if (dueAt - now <= 14 * DAY_MS) {
      due.push({ pid: pid, name: names[pid], due: new Date(dueAt).toISOString().slice(0, 10),
                 overdue: dueAt < now, plan: String(plan.followup).slice(0, 60), lead: dxSummary(L.v.data) });
    }
  });
  due.sort(function (a, b) { return a.due < b.due ? -1 : 1; });

  var unfinished = vs.filter(function (v) {
    var t = anVisitTime(v);
    return v.status !== "completed" && t !== null && now - t > DAY_MS;
  }).map(function (v) {
    return { pid: v.patient_id, name: names[v.patient_id], started: new Date(anVisitTime(v)).toISOString().slice(0, 10) };
  });

  var urgent = vs.filter(function (v) {
    var t = anVisitTime(v);
    return t !== null && now - t <= 30 * DAY_MS && anVisitHadRedFlag(v);
  }).map(function (v) {
    return { pid: v.patient_id, name: names[v.patient_id], date: new Date(anVisitTime(v)).toISOString().slice(0, 10), lead: dxSummary(v.data) };
  });

  var refBy = {}, refs = [];
  vs.forEach(function (v) {
    var t = anVisitTime(v), plan = (v.data && v.data.plan) || {};
    if (t === null || now - t > 90 * DAY_MS || !plan.ref_to) return;
    var u = plan.ref_urgency || "Not stated";
    refBy[u] = (refBy[u] || 0) + 1;
    refs.push({ pid: v.patient_id, name: names[v.patient_id], date: new Date(t).toISOString().slice(0, 10),
                to: String(plan.ref_to).slice(0, 60), urgency: u });
  });
  refs.sort(function (a, b) { return a.date < b.date ? 1 : -1; });

  return { weeks: weeks, last30: last30, prev30: prev30, due: due, dueNoDate: noDate,
           unfinished: unfinished, urgent: urgent, referrals: { total: refs.length, byUrgency: anTop(refBy, 0), list: refs } };
}
function practiceDashboardCsv(d) {
  var rows = [["List", "Patient", "Date", "Detail"]];
  d.due.forEach(function (x) { rows.push([x.overdue ? "Follow-up overdue" : "Follow-up due", x.name, x.due, x.plan]); });
  d.unfinished.forEach(function (x) { rows.push(["Unfinished exam", x.name, x.started, ""]); });
  d.urgent.forEach(function (x) { rows.push(["Urgent sign recorded", x.name, x.date, x.lead]); });
  d.referrals.list.forEach(function (x) { rows.push(["Referral", x.name, x.date, x.to + " (" + x.urgency + ")"]); });
  return rows.map(function (r) {
    return r.map(function (c) {
      var v = String(c == null ? "" : c);
      if (/^[=+\-@]/.test(v)) v = "'" + v;
      return /[",\n]/.test(v) ? '"' + v.replace(/"/g, '""') + '"' : v;
    }).join(",");
  }).join("\n");
}

/* ═══════════════════════════════════════════════════════════════ */
/* TEAM CHANNEL (v1.13.0): problem reports, crash notes and         */
/* anonymous usage counts, sent to Entopic's own server so the      */
/* people who run Entopic can support users they never met.         */
/*                                                                  */
/* What is sent, and nothing else:                                  */
/*  · a report the user wrote (already scrubbed by feedback.js),    */
/*    plus an email only if they typed one for a reply;             */
/*  · a crash note: where it failed and the scrubbed message,       */
/*    at most 3 a day;                                              */
/*  · once a day: a random install id, version, role, phone or      */
/*    computer, and counts (exams started/completed, practice       */
/*    cases, minutes per exam). Never a name, a record or a result. */
/* Nothing is sent when the device was taken offline or connects    */
/* to a practice's own server. Usage counts and crash notes can be  */
/* switched off under Account. The server keeps them where the app  */
/* cannot read them back (db/migrations/008_reports_and_usage.sql). */
/* ═══════════════════════════════════════════════════════════════ */
var USAGE_KEYS = ["sessions", "exams_started", "exams_completed", "exam_minutes", "practice_cases",
                  "reports", "guest_sessions", "accounts_created", "classes_joined"];

function _usLs(k, v) {
  if (typeof localStorage === "undefined") return null;
  try { if (v === undefined) return localStorage.getItem(k); localStorage.setItem(k, v); } catch (e) {}
  return null;
}
function usageInstallId() {
  var id = _usLs("entopic_install_id");
  if (id && id.length >= 16) return id;
  var a = "abcdefghijklmnopqrstuvwxyz0123456789", out = "";
  var rnd = (typeof crypto !== "undefined" && crypto.getRandomValues)
    ? crypto.getRandomValues(new Uint8Array(24)) : null;
  for (var i = 0; i < 24; i++) out += a[(rnd ? rnd[i] : Math.floor(Math.random() * 256)) % 36];
  _usLs("entopic_install_id", out);
  return out;
}
/* Entopic's server, or null when nothing may be sent from this device. */
function teamServer() {
  if (typeof ENTOPIC_SERVER === "undefined" || !ENTOPIC_SERVER.url) return null;
  if (_usLs("entopic_cloud_off") === "1") return null;
  if (typeof cloudIsBuiltIn === "function" && !cloudIsBuiltIn()) return null;
  return ENTOPIC_SERVER;
}
function usageAllowed() { return !!teamServer() && _usLs("entopic_usage_off") !== "1"; }
function usageSetAllowed(on) {
  _usLs("entopic_usage_off", on ? "0" : "1");
  if (typeof renderHome === "function") renderHome();
}
function teamRpc(fn, payload, fetchFn) {
  var srv = teamServer(), f = fetchFn || (typeof fetch === "function" ? fetch : null);
  if (!srv || !f) return Promise.resolve("off");
  return f(srv.url + "/rest/v1/rpc/" + fn, {
    method: "POST",
    headers: { "apikey": srv.anonKey, "Authorization": "Bearer " + srv.anonKey, "Content-Type": "application/json" },
    body: JSON.stringify({ p: payload })
  }).then(function (r) { return r && r.ok ? r.json() : "error"; }).catch(function () { return "error"; });
}
function _usRole() {
  if (typeof isGuest === "function" && isGuest()) return "guest";
  return (typeof effectiveRole === "function") ? effectiveRole() : "";
}
function _usPlatform() {
  var ua = (typeof navigator !== "undefined" && navigator.userAgent) || "";
  return /Mobi|Android|iPhone|iPad/i.test(ua) ? "phone" : "computer";
}
function _usInstalled() {
  try { return typeof window !== "undefined" && !!window.matchMedia && window.matchMedia("(display-mode: standalone)").matches; } catch (e) { return false; }
}
function usageToday(now) {
  var day = (now || new Date()).toISOString().slice(0, 10), rec = null;
  try { rec = JSON.parse(_usLs("entopic_usage_day") || "null"); } catch (e) { rec = null; }
  if (!rec || rec.day !== day || typeof rec.counts !== "object") rec = { day: day, counts: {} };
  return rec;
}
var _usTimer = null;
function usageBump(key, n) {
  if (USAGE_KEYS.indexOf(key) < 0) return;
  var rec = usageToday();
  rec.counts[key] = Math.min(10000, (rec.counts[key] || 0) + (n === undefined ? 1 : n));
  _usLs("entopic_usage_day", JSON.stringify(rec));
  if (_usTimer) clearTimeout(_usTimer);
  if (typeof setTimeout === "function") _usTimer = setTimeout(usageFlush, 5000);
}
function usagePayload() {
  return { install_id: usageInstallId(), app_version: (typeof APP_VERSION !== "undefined") ? APP_VERSION : "",
           kb_version: (typeof KB_VERSION !== "undefined") ? KB_VERSION : "", role: _usRole(),
           platform: _usPlatform(), installed: _usInstalled(), source: _usLs("entopic_source") || "direct",
           counts: usageToday().counts };
}
function usageFlush(fetchFn) {
  if (!usageAllowed()) return Promise.resolve("off");
  return teamRpc("record_usage", usagePayload(), fetchFn);
}
function usageNoteCrash(where, message, fetchFn) {
  if (!usageAllowed()) return Promise.resolve("off");
  var rec = usageToday(), n = rec.counts._crashes || 0;
  if (n >= 3) return Promise.resolve("limit");
  rec.counts._crashes = n + 1;
  _usLs("entopic_usage_day", JSON.stringify(rec));
  return teamRpc("submit_report", {
    report_id: "cr" + Date.now().toString(36) + Math.floor(Math.random() * 1e6).toString(36),
    install_id: usageInstallId(), category: "crash", severity: "major",
    subject: String(where || "error").slice(0, 120), body: String(message || "error").slice(0, 2000),
    role: _usRole(), app_version: (typeof APP_VERSION !== "undefined") ? APP_VERSION : "",
    kb_version: (typeof KB_VERSION !== "undefined") ? KB_VERSION : "",
    browser: (typeof navigator !== "undefined" && navigator.userAgent) ? String(navigator.userAgent).slice(0, 160) : ""
  }, fetchFn);
}
/* Sends reports written on this device that the team has not received. */
function feedbackPushToServer(fetchFn) {
  if (!teamServer() || typeof feedbackUnsynced !== "function") return Promise.resolve(0);
  var list = feedbackUnsynced();
  var sent = [];
  return list.reduce(function (pr, r) {
    return pr.then(function () {
      return teamRpc("submit_report", {
        report_id: r.id, install_id: usageInstallId(), category: r.category, severity: r.severity,
        subject: r.subject, body: r.body, context: r.context, role: r.by_role || _usRole(),
        app_version: (r.build && r.build.app_version) || ((typeof APP_VERSION !== "undefined") ? APP_VERSION : ""),
        kb_version: (r.build && r.build.kb_version) || ((typeof KB_VERSION !== "undefined") ? KB_VERSION : ""),
        browser: (r.build && r.build.ua) || "", reply_email: r.reply_email || ""
      }, fetchFn).then(function (res) { if (res === "ok") sent.push(r.id); });
    });
  }, Promise.resolve()).then(function () {
    if (sent.length && typeof feedbackMarkSynced === "function") feedbackMarkSynced(sent);
    return sent.length;
  });
}
/* Account tab card: what is shared, with a switch. */
function usageAccountCardHtml() {
  if (!teamServer()) return "";
  var on = usageAllowed();
  return '<div class="home-settings" style="margin-top:8px">' +
    '<div class="home-settings-title">Help improve Entopic</div>' +
    '<div class="home-settings-desc">' + (on
      ? 'This device sends anonymous counts once a day (how many exams and practice cases, minutes per exam, phone or computer) and a short note when something crashes. Never names, records or results.'
      : 'Anonymous usage counts and crash notes are off on this device.') + '</div>' +
    '<button class="btn btn-s" style="font-size:.6rem" onclick="usageSetAllowed(' + (on ? 'false' : 'true') + ')">' +
    (on ? 'Turn off' : 'Turn on') + '</button></div>';
}
/* Counts come from wrapping the few global actions that mark them, so no
   other module has to know this exists. */
function usageInstallHooks(w) {
  w = w || (typeof window !== "undefined" ? window : null);
  if (!w || w._usageHooked) return false;
  w._usageHooked = true;
  var wrap = function (name, after) {
    var orig = w[name];
    if (typeof orig !== "function") return;
    w[name] = function () {
      var before = (name === "saveUsers" && typeof w.loadUsers === "function") ? w.loadUsers().length : 0;
      var res = orig.apply(this, arguments);
      try { after(res, arguments, before); } catch (e) {}
      return res;
    };
  };
  wrap("showHomePage", function () { usageBump("sessions"); inviteAfterHome(); });
  /* The class join form opens with the invited code typed in. */
  wrap("eduUiJoinCodeForm", function () {
    var inv = invitePending(), el = (typeof document !== "undefined") && document.getElementById("eduCode");
    if (inv && inv.join === "class" && el && !el.value) { el.value = inv.code; inviteClear(); }
  });
  wrap("cloudUiJoinClinic", function () { var inv = invitePending(); if (inv && inv.join === "clinic") inviteClear(); });
  wrap("newPatient", function () {
    var pr = typeof isGuest === "function" && isGuest() || (typeof effectiveRole === "function" && effectiveRole() === "student");
    usageBump(pr ? "practice_cases" : "exams_started");
    _usLs("entopic_usage_exam_start", String(Date.now()));
  });
  wrap("simLaunch", function () { usageBump("practice_cases"); });
  wrap("guestStart", function () { usageBump("guest_sessions"); });
  wrap("eduUiJoinCodeSubmit", function () { usageBump("classes_joined"); });
  wrap("saveUsers", function (res, args, before) {
    if (args[0] && args[0].length > before) usageBump("accounts_created");
  });
  wrap("completeVisit", function (res) {
    if (res && res.ok === false) return;
    usageBump("exams_completed");
    var t0 = parseInt(_usLs("entopic_usage_exam_start"), 10);
    var mins = t0 ? Math.round((Date.now() - t0) / 60000) : 0;
    if (mins > 0 && mins <= 180) usageBump("exam_minutes", mins);
  });
  wrap("feedbackSubmit", function (res) {
    if (res && !res.error) { usageBump("reports"); feedbackPushToServer(); }
  });
  return true;
}
/* ── Invite links: the three ways Entopic spreads (v1.13.0) ───────
   1. A colleague shares the link (WhatsApp or anything else):
        <link>?for=clinician&ref=invite
   2. A tutor brings in a class:   <link>?join=class&code=ABCDEFGHJKMN
   3. A clinic brings in its staff: <link>?join=clinic&code=ABCDEFGHJKMN
   Opening one remembers the invite on the device, removes it from the
   address bar, picks the right role on the sign-up form, and after sign-in
   opens the join form with the code already typed. The first way a device
   arrived is kept as its `source` in the usage counts, so the founder can
   see which route works. */
var ENTOPIC_PUBLIC_URL = "https://gyandeepnath.github.io/Entopic-AI-Copilot-/";
function inviteBaseUrl() {
  if (typeof location !== "undefined" && /^https:$/.test(location.protocol)) {
    return location.origin + location.pathname.replace(/index\.html$/, "");
  }
  return ENTOPIC_PUBLIC_URL;
}
function inviteLink(kind, code, role) {
  var q = [];
  if (kind === "class" || kind === "clinic") {
    q.push("join=" + kind, "code=" + encodeURIComponent(String(code || "").replace(/[^A-Za-z0-9]/g, "").toUpperCase()));
  } else {
    q.push("for=" + encodeURIComponent(role || "clinician"), "ref=invite");
  }
  return inviteBaseUrl() + "?" + q.join("&");
}
function inviteParse(search) {
  var out = {}, s = String(search || "").replace(/^\?/, "");
  if (!s) return null;
  s.split("&").forEach(function (kv) {
    var i = kv.indexOf("="), k = i < 0 ? kv : kv.slice(0, i), v = i < 0 ? "" : kv.slice(i + 1);
    try { out[decodeURIComponent(k)] = decodeURIComponent(v.replace(/\+/g, " ")); } catch (e) {}
  });
  var inv = {};
  if (out.join === "class" || out.join === "clinic") {
    inv.join = out.join;
    inv.code = String(out.code || "").replace(/[^A-Za-z0-9]/g, "").toUpperCase().slice(0, 20);
    if (!inv.code) return null;
    inv.role = out.join === "class" ? "student" : "clinician";
  }
  var roles = ["clinician", "student", "faculty", "researcher", "technician"];
  if (roles.indexOf(out["for"]) >= 0) inv.role = out["for"];
  if (!inv.join && !inv.role) return null;
  inv.source = inv.join === "class" ? "class_invite" : inv.join === "clinic" ? "clinic_invite" : "shared_link";
  return inv;
}
function invitePending() {
  try { return JSON.parse(_usLs("entopic_invite") || "null"); } catch (e) { return null; }
}
function inviteClear() { _usLs("entopic_invite", ""); }
function inviteCapture(loc, hist) {
  loc = loc || (typeof location !== "undefined" ? location : null);
  if (!loc) return null;
  var inv = inviteParse(loc.search);
  if (!_usLs("entopic_source")) _usLs("entopic_source", inv ? inv.source : "direct");
  if (!inv) return null;
  _usLs("entopic_invite", JSON.stringify(inv));
  hist = hist || (typeof history !== "undefined" ? history : null);
  try { if (hist && hist.replaceState) hist.replaceState(null, "", loc.pathname); } catch (e) {}
  return inv;
}
/* The sign-in screen: choose the invited role, and say what happens next. */
function inviteApplyToLogin() {
  var inv = invitePending();
  if (!inv || typeof document === "undefined") return;
  var sel = document.getElementById("inp_sr");
  if (sel && inv.role) sel.value = inv.role;
  var t = document.querySelector && document.querySelector(".login-intro-t");
  if (t && inv.join) {
    t.textContent = inv.join === "class"
      ? "You have been invited to a class. Create your account, then you will join it with the code already filled in."
      : "You have been invited to join a clinic on Entopic. Create your account, then join with the code already filled in.";
  }
}
/* After sign-in: open the right join form with the code typed in. */
function inviteAfterHome() {
  var inv = invitePending();
  if (!inv || !inv.join || (typeof isGuest === "function" && isGuest())) return;
  if (inv.join === "class" && typeof eduUiJoinCodeForm === "function") {
    setTimeout(function () { eduUiJoinCodeForm(); }, 300);
  } else if (inv.join === "clinic" && typeof setHomeTab === "function") {
    setHomeTab("account");
    setTimeout(function () {
      var el = document.getElementById("cloudJoinCode");
      if (el) { el.value = inv.code; if (el.scrollIntoView) el.scrollIntoView(); }
      if (typeof toast === "function") toast("Sign in to the server below, then press Join a clinic.", 5000);
    }, 300);
  }
}
function inviteShare(text, url) {
  var msg = text + " " + url;
  if (typeof navigator !== "undefined" && navigator.share) {
    navigator.share({ title: "Entopic", text: text, url: url }).catch(function () {});
    return "share";
  }
  if (typeof window !== "undefined" && window.open) {
    window.open("https://wa.me/?text=" + encodeURIComponent(msg), "_blank", "noopener");
    return "whatsapp";
  }
  return "none";
}
function inviteShareClass(code, className) {
  return inviteShare("Join " + (className || "our class") + " on Entopic. Open this link, create an account, and you will join with the code filled in.",
    inviteLink("class", code));
}
function inviteShareClinic(code) {
  return inviteShare("Join our clinic on Entopic. Open this link, create an account, and join with the code filled in.",
    inviteLink("clinic", code));
}
function inviteShareColleague() {
  var role = (typeof effectiveRole === "function") ? effectiveRole() : "clinician";
  var text = role === "student" ? "Practise eye exams on Entopic: made-up patients and 818 conditions to study. Free for learning."
    : role === "faculty" ? "Teach with Entopic: example cases, online classes with a join code, and 818 eye conditions."
    : "Try Entopic: a guided eye exam that suggests likely conditions and flags urgent signs. Advisory only.";
  return inviteShare(text, inviteLink("link", "", role === "faculty" ? "faculty" : role === "student" ? "student" : "clinician"));
}
function inviteCardHtml() {
  return '<div class="home-settings" style="margin-top:8px">' +
    '<div class="home-settings-title">Invite a colleague</div>' +
    '<div class="home-settings-desc">Send a link that opens Entopic ready for them. On a phone it opens your share options, such as WhatsApp.</div>' +
    '<button class="btn btn-s" style="font-size:.6rem" onclick="inviteShareColleague()">Share Entopic</button></div>';
}

if (typeof window !== "undefined" && window.addEventListener) {
  window.addEventListener("load", function () {
    try { inviteCapture(); inviteApplyToLogin(); } catch (e) {}
    usageInstallHooks();
    setTimeout(function () { feedbackPushToServer(); usageFlush(); }, 20000);
  });
}

if (typeof module !== "undefined" && module.exports) {
  module.exports = { analyticsCompute: analyticsCompute, anTop: anTop, anVisitLeadDx: anVisitLeadDx,
    usageInstallId: usageInstallId, teamServer: teamServer, usageAllowed: usageAllowed, usageBump: usageBump,
    usageToday: usageToday, usagePayload: usagePayload, usageFlush: usageFlush, usageNoteCrash: usageNoteCrash,
    feedbackPushToServer: feedbackPushToServer, usageInstallHooks: usageInstallHooks, teamRpc: teamRpc,
    inviteLink: inviteLink, inviteParse: inviteParse, inviteCapture: inviteCapture, invitePending: invitePending,
    anFollowupDays: anFollowupDays, practiceDashboard: practiceDashboard, practiceDashboardCsv: practiceDashboardCsv };
}
