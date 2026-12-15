/* ═══════════════════════════════════════════════════════════════ */
/* THE STUDENT'S STUDY TAB                                          */
/*                                                                  */
/* Split out of app.js so that file keeps one job. The Study tab    */
/* had grown to nine cards of equal visual weight — a wall a        */
/* student stops reading. This groups them into three named         */
/* sections (Practise / My progress / Learn & reference) and shows  */
/* one clear "start here" to a brand-new student that disappears    */
/* the moment they have any history.                                */
/*                                                                  */
/* 2026-12 rebuild, for cohorts rather than one student on one PC:  */
/* "My class" (join from a tutor's file, send a progress report)    */
/* and "My syllabus" (the KB arranged as modules and stages, with   */
/* one next step) sit above Practise, and the tab says plainly that */
/* the clinical content is still awaiting clinical review.           */
/*                                                                  */
/* Renders whatever the other modules provide (simLauncherCard,     */
/* competencyStudyCard, analyticsRoleCard, homeCardKB, …); it owns  */
/* the LAYOUT of the Study tab, not the cards themselves. All its   */
/* dependencies are globals resolved at call time, so load order    */
/* only requires this to sit before app.js (which calls it).        */
/* ═══════════════════════════════════════════════════════════════ */
"use strict";

function homeSecStudy() {
  /* Online classes: new work, sign-offs and progress sync in the background. */
  if (typeof eduAutoSync === "function") setTimeout(function () { eduAutoSync(false); }, 0);
  /* My practice exams — resumable, uncapped, manageable (learning is free). */
  var practice = practicePatients().reverse();
  var pvisits = loadVisits();
  function pStatus(pid) {
    var v = pvisits.filter(function (x) { return x.patient_id === pid; })
      .sort(function (a, b) { return (b.date || "").localeCompare(a.date || ""); })[0];
    return v && v.status === "completed" ? "completed" : "in progress";
  }
  var practiceHtml = "";
  if (practice.length) {
    practiceHtml = '<div class="p-list" style="margin-top:8px">' +
      '<div class="p-list-h"><span>My practice exams</span>' +
      '<span style="font-size:.58rem;color:var(--sv)">' + practice.length + ' · uncounted · <a href="#" onclick="clearPracticeExams();return false" style="color:var(--md)">clear all</a></span></div>';
    for (var i = 0; i < Math.min(practice.length, 12); i++) {
      var pt = practice[i];
      practiceHtml += '<div class="p-row" onclick="openPatient(\'' + escAttrJs(pt.id) + '\')">' +
        '<div><b>' + escH((pt.first_name || "Practice") + " " + (pt.last_name || "case")) + '</b> ' +
          '<span class="practice-chip">' + pStatus(pt.id) + '</span></div>' +
        '<span style="font-family:var(--mono);color:var(--sv);font-size:.6rem">' + escH(pt.mrn || "") + '</span>' +
      '</div>';
    }
    practiceHtml += '</div>';
  }

  var quizLine = (typeof quizStatsSummary === "function") ? quizStatsSummary()
    : "Guess-the-diagnosis practice drawn from the knowledge base and your casebook.";

  var caseCount = (typeof casebookLoad === "function") ? casebookLoad().length : 0;

  /* ── Where to start ──
     The Study tab is nine cards. Grouped (below) it is scannable, but a student
     opening it for the first time still needs one clear first move rather than
     a menu. This detects "brand new" — nothing practised, no sim attempts — and
     shows a single prominent starting point. It disappears the moment they have
     any history, so it never nags a returning student. */
  var simPr = (typeof simProgressSummary === "function") ? simProgressSummary() : null;
  var brandNew = practice.length === 0 && (!simPr || simPr.attempts === 0);
  var startHere = brandNew
    ? '<div class="study-hero" style="border-color:var(--ink);background:var(--sn)">' +
        '<div style="font-weight:700;font-size:.8rem;margin-bottom:2px">New here? Start with a guided simulation.</div>' +
        'You work a virtual patient through a real exam, the findings stay hidden until you examine — ' +
        'so you practise <i>deciding what to do next</i>, not just naming an answer. Nothing you do here ' +
        'is a real patient record, and nothing counts against you.' +
        '<div style="margin-top:8px"><button class="btn btn-p" style="font-size:.64rem" ' +
          'onclick="simSetTier(\'guided\');simLaunch(\'common\')">▶ Start my first guided case</button></div>' +
      '</div>'
    : '';

  return '<div class="home-hd"><h1>Study</h1></div>' +
    '<div class="study-hero">Learn by reasoning. The full diagnostic engine, glass-box "why", knowledge base and casebook are open and free — no restrictions on learning.</div>' +
    studyProvisionalNotice() +
    startHere +

    /* ── MY COURSE ── the class (if any) and the syllabus: what to do, in order. */
    studySectionHead("My course", "Your class's set work and the syllabus, in teaching order") +
    ((typeof classStudentCard === "function") ? classStudentCard() : "") +
    studySyllabusCard() +

    /* ── GROUP 1: PRACTISE ── the "do" cards, together and first. */
    studySectionHead("Practise", "Work through cases and get instant feedback") +
    /* Simulation: work a virtual patient with findings hidden until examined.
       (This card also carries the OSCE circuit and any set assignments.) */
    ((typeof simLauncherCard === "function") ? simLauncherCard() : "") +
    '<div class="home-settings" style="margin-top:8px">' +
      '<div class="home-settings-title">🧠 Quiz — guess the diagnosis</div>' +
      '<div class="home-settings-desc">' + escH(quizLine) + ' A continuous session — answer with 1–4, Enter for the next.</div>' +
      '<button class="btn btn-p" onclick="startQuiz()" style="font-size:.62rem">Start quiz session</button>' +
    '</div>' +
    '<div class="home-settings" style="margin-top:8px">' +
      '<div class="home-settings-title">🩺 Full practice exam</div>' +
      '<div class="home-settings-desc">Run a whole mock exam through the live engine and watch the reasoning build, step by step. Practice records are clearly labelled and never count against a save limit.</div>' +
      '<button class="btn btn-s" onclick="newPatient()" style="font-size:.62rem">Start a practice exam</button>' +
    '</div>' +
    practiceHtml +

    /* ── GROUP 2: MY PROGRESS ── everything that tracks the student over time. */
    studySectionHead("My progress", "What you have done, and what to work on next") +
    /* Competency logbook: progress, longitudinal feedback, logbook export. */
    ((typeof competencyStudyCard === "function") ? competencyStudyCard() : "") +
    (typeof analyticsRoleCard === "function" ? analyticsRoleCard() : "") +

    /* ── GROUP 3: LEARN & REFERENCE ── read-and-study material, not drills. */
    studySectionHead("Learn & reference", "Worked cases and the full condition library") +
    '<div class="home-settings" style="margin-top:8px">' +
      '<div class="home-settings-title">📚 Study casebook</div>' +
      '<div class="home-settings-desc">' + (caseCount ? caseCount + ' worked cases to study — grouped by condition, filterable by sign.' : 'Load a ready-made library of example cases (one per common condition) to study, or save your own.') + '</div>' +
      '<button class="btn btn-p" onclick="seedExampleCases()" style="font-size:.62rem">Load example cases</button> ' +
      '<button class="btn btn-s" onclick="showCasebook()" style="font-size:.62rem">Open casebook</button>' +
    '</div>' +
    homeCardKB();
}

/* One honest line about the content. Every condition in the knowledge base
   is still awaiting a clinician's review; a student revising for an exam must
   know that before treating a case as the textbook answer. Counts are read
   live, so the line changes by itself as review progresses. */
function studyProvisionalNotice() {
  if (typeof KNOWLEDGE_ALL === "undefined" || !KNOWLEDGE_ALL.length) return "";
  var reviewed = KNOWLEDGE_ALL.filter(function (k) { return k.review_status === "VERIFIED_BY_CLINICIAN"; }).length;
  var total = KNOWLEDGE_ALL.length;
  if (reviewed >= total) return "";
  return '<div style="font-size:.58rem;color:var(--sl);border-left:3px solid #b26a00;padding:4px 8px;margin:6px 0">' +
    (reviewed
      ? reviewed + ' of ' + total + ' conditions have been reviewed by a clinician. The rest are provisional'
      : 'All ' + total + ' conditions are still awaiting clinical review, so treat them as provisional') +
    ': check anything you will rely on in an exam or a clinic against your course texts and your tutor.</div>';
}

/* ── My syllabus ─────────────────────────────────────────────────
   The knowledge base arranged as nine modules in teaching order, each in
   three stages (Core, Red flags, Extended), built by js/curriculum.js. The
   card leads with ONE next step, because a list of 800 conditions is not a
   plan. A class the student has joined can limit it to reviewed conditions. */
var STUDY_CURR_CACHE = null;

function studyCurriculum() {
  if (typeof curriculumBuild !== "function" || typeof KNOWLEDGE_ALL === "undefined") return null;
  var reviewedOnly = false;
  if (typeof classesJoined === "function") {
    classesJoined().forEach(function (c) { if (c.reviewedOnly) reviewedOnly = true; });
  }
  var key = KNOWLEDGE_ALL.length + "|" + reviewedOnly + "|" + (typeof KB_VERSION !== "undefined" ? KB_VERSION : "");
  if (!STUDY_CURR_CACHE || STUDY_CURR_CACHE.key !== key) {
    STUDY_CURR_CACHE = { key: key, curr: curriculumBuild(KNOWLEDGE_ALL,
      (typeof KB_COMMON_SET !== "undefined") ? KB_COMMON_SET : {}, { reviewedOnly: reviewedOnly }) };
  }
  return STUDY_CURR_CACHE.curr;
}

function studyBar(pct, colour) {
  return '<div style="flex:1;min-width:40px;height:5px;background:var(--gr);border-radius:3px;overflow:hidden">' +
    '<div style="width:' + Math.max(0, Math.min(100, pct)) + '%;height:100%;background:' + (colour || "var(--ink)") + '"></div></div>';
}

function studySyllabusCard() {
  var curr = studyCurriculum();
  if (!curr) return "";
  var h = '<div class="home-settings" style="margin-top:8px">' +
    '<div class="home-settings-title">🗺 My syllabus</div>';
  if (!curr.total) {
    return h + '<div class="home-settings-desc">Your class is limited to clinician-reviewed conditions, and none ' +
      'have been reviewed yet. Your set work and free practice still work as normal.</div></div>';
  }
  var progress = (typeof simLoadProgress === "function") ? simLoadProgress() : { conditions: {} };
  var prog = curriculumProgress(curr, progress);
  var next = curriculumNext(curr, prog);
  h += '<div class="home-settings-desc">' + curr.modules.length + ' modules in teaching order, each in three stages: ' +
    '<b>Core</b> (the common presentations), <b>Red flags</b> (where a miss matters most) and <b>Extended</b>. ' +
    'A stage is done when you have mastered ' + Math.round(100 * CURRICULUM_COMPLETE_AT.core) + '% of it; mastering a ' +
    'condition means getting it right at least twice, mostly right.</div>' +
    '<div style="display:flex;gap:14px;flex-wrap:wrap;font-size:.62rem;margin:6px 0">' +
      '<div><b>' + prog.mastered + '</b> of ' + prog.total + ' conditions mastered</div>' +
      '<div><b>' + prog.stagesComplete + '</b> of ' + prog.stagesWithTarget + ' stages done</div>' +
    '</div>';
  if (next) {
    var sd = curriculumStageDef(next.stage);
    h += '<div style="border:1px solid var(--ink);border-radius:var(--r);padding:6px 8px;margin:6px 0">' +
      '<div style="font-size:.56rem;color:var(--sl);text-transform:uppercase;letter-spacing:.05em">Next step</div>' +
      '<div style="font-size:.64rem;margin:2px 0 5px">' + escH(next.reason) + '</div>' +
      '<button class="btn btn-p" style="font-size:.6rem" onclick="studyStartStage(\'' + escAttrJs(next.module) +
        '\',\'' + escAttrJs(next.stage) + '\')">▶ ' + escH(next.domain) + ' · ' + escH(sd ? sd.label : next.stage) + ' case</button>' +
    '</div>';
  } else {
    h += '<div style="font-size:.62rem;margin:6px 0">Every condition in the syllabus is mastered. Keep them fresh with the OSCE circuit.</div>';
  }
  h += '<details style="margin-top:4px"><summary style="font-size:.6rem;cursor:pointer">All modules</summary>';
  prog.modules.forEach(function (mp) {
    h += '<div style="border-top:1px solid var(--fg);padding:5px 0">' +
      '<div style="display:flex;justify-content:space-between;font-size:.6rem"><b>' + escH(mp.domain) + '</b>' +
        '<span style="font-family:var(--mono);color:var(--sv)">' + mp.mastered + '/' + mp.total + '</span></div>';
    CURRICULUM_STAGES.forEach(function (s) {
      var sp = mp.stages[s.id];
      if (!sp.total) return;
      h += '<div style="display:flex;align-items:center;gap:8px;font-size:.56rem;margin:2px 0">' +
        '<div style="width:70px">' + escH(s.label) + (sp.complete ? ' ✓' : '') + '</div>' +
        studyBar(sp.pct, sp.complete ? "#2e7d32" : null) +
        '<div style="width:52px;text-align:right;font-family:var(--mono)">' + sp.mastered + '/' + sp.total + '</div>' +
        '<a href="#" style="color:var(--md)" onclick="studyStartStage(\'' + escAttrJs(mp.id) + '\',\'' + escAttrJs(s.id) + '\');return false">practise</a>' +
      '</div>';
    });
    h += '</div>';
  });
  return h + '</details></div>';
}

/* Start a simulated case from one stage of one module: an unseen condition
   first, then one not yet mastered. Free practice, so it is never credited to
   an assignment the student had open earlier. */
function studyStartStage(moduleId, stageId) {
  var curr = studyCurriculum();
  if (!curr || typeof simBuildRealisticCase !== "function" || typeof simStart !== "function") return;
  var progress = (typeof simLoadProgress === "function") ? simLoadProgress() : { conditions: {} };
  var name = curriculumPickCondition(curr, moduleId, stageId, progress);
  var tier = (typeof SIM !== "undefined" && SIM.tier) ? SIM.tier : "standard";
  var c = name ? simBuildRealisticCase(name, tier) : null;
  if (!c) { if (typeof toast === "function") toast("No case available for that stage."); return; }
  if (typeof ASSIGN_ACTIVE !== "undefined") ASSIGN_ACTIVE = null;
  simStart(c, tier);
}

/* A lightweight section divider for the Study tab. The tab grew to nine cards
   of equal visual weight — scannable only if they fall into a few named groups.
   Deliberately plain: a heading and a one-line "what this group is for", so a
   student can find the right shelf without reading every card. */
function studySectionHead(title, sub) {
  return '<div style="margin:20px 0 2px;padding-bottom:3px;border-bottom:2px solid var(--ink)">' +
    '<span style="font-size:.82rem;font-weight:700">' + escH(title) + '</span>' +
    (sub ? '<span style="font-size:.6rem;color:var(--sv);margin-left:8px">' + escH(sub) + '</span>' : '') +
  '</div>';
}

/* Delete all practice records + their visits (student housekeeping). */
function clearPracticeExams() {
  var practice = practicePatients();
  if (!practice.length) return;
  if (!confirm("Delete all " + practice.length + " practice exams? (Your real records and casebook are untouched.)")) return;
  var ids = Object.create(null);
  for (var i = 0; i < practice.length; i++) ids[practice[i].id] = true;
  /* Same discipline as deletePatient: visits first, every write checked, all
     or nothing — and the deletes sent to the clinic's other devices as
     tombstones. Practice records sync like any other; without tombstones
     they came back on the next cloud pull. */
  var visits = loadVisits();
  var goneVisits = visits.filter(function (v) { return ids[v.patient_id]; }).map(function (v) { return v.id; });
  if (saveVisits(visits.filter(function (v) { return !ids[v.patient_id]; })) === false) {
    alert("The practice visits could not be removed, so nothing was deleted.");
    return;
  }
  if (savePatients(loadPatients().filter(function (p) { return !ids[p.id]; })) === false) {
    saveVisits(visits);
    alert("The practice records could not be removed, so nothing was deleted.");
    return;
  }
  if (typeof cloudEnqueueDelete === "function") {
    Object.keys(ids).forEach(function (pid) { cloudEnqueueDelete("patients", pid); });
    goneVisits.forEach(function (vid) { cloudEnqueueDelete("visits", vid); });
  }
  if (typeof logAudit === "function") {
    logAudit("practice_cleared", practice.length + " practice exam(s) and " + goneVisits.length + " visit(s) deleted", {});
  }
  renderHome();
}
