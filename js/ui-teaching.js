/* ═══════════════════════════════════════════════════════════════ */
/* THE TUTOR'S TEACHING TAB                                         */
/*                                                                  */
/* Split out of app.js (2026-12), the same way the Study tab was,   */
/* and rebuilt around what a department actually does with a       */
/* cohort: run classes, set and collect work, follow a syllabus,    */
/* supervise and sign off, and curate the teaching material.        */
/*                                                                  */
/* It owns the LAYOUT of the tab. The cards come from the modules   */
/* that own them (class-ui.js, assignments-ui.js, ui-competency.js, */
/* analytics.js, casebook). All dependencies are globals resolved   */
/* at call time; this file must load before app.js, which calls it. */
/* ═══════════════════════════════════════════════════════════════ */
"use strict";

function homeSecTeaching() {
  var cases = (typeof casebookLoad === "function") ? casebookLoad() : [];
  var reviewed = cases.filter(function (e) { return e.reviewed; }).length;
  var conds = (typeof casebookGroupByCondition === "function") ? casebookGroupByCondition(cases).length : 0;
  var classes = (typeof classesTaught === "function") ? classesTaught().length : 0;
  var reports = (typeof classReportsLoad === "function") ? classReportsLoad().length : 0;
  var head = (typeof studySectionHead === "function") ? studySectionHead : function (t) { return '<h3>' + escH(t) + '</h3>'; };
  /* Online classes refresh quietly in the background (throttled). */
  if (typeof eduAutoSync === "function") setTimeout(function () { eduAutoSync(false); }, 0);

  return '<div class="home-hd"><h1>Teaching</h1></div>' +
    '<div class="study-hero">Your teaching workspace: run classes and collect their work, follow the syllabus, ' +
      'supervise and sign off, and curate the cases and conditions your students learn from.</div>' +

    '<div class="stats">' +
      '<div class="stat"><div class="v">' + classes + '</div><div class="l">Classes</div></div>' +
      '<div class="stat"><div class="v">' + reports + '</div><div class="l">Student reports</div></div>' +
      '<div class="stat"><div class="v">' + cases.length + '</div><div class="l">Teaching cases</div></div>' +
      '<div class="stat"><div class="v">' + reviewed + '</div><div class="l">Reviewed ✓</div></div>' +
    '</div>' +

    /* ── 1. CLASSES & SET WORK ── the cohort-scale part. */
    head("Classes & set work", "Set work for a whole cohort and collect their progress") +
    ((typeof classTeachingCard === "function") ? classTeachingCard() : "") +
    ((typeof assignFacultyCard === "function") ? assignFacultyCard() : "") +

    /* ── 2. SYLLABUS ── what the students' "My syllabus" is built from. */
    head("Syllabus", "What your students work through, and how much of it is reviewed") +
    teachingCurriculumCard() +

    /* ── 3. SUPERVISION & ASSESSMENT ── */
    head("Supervision & assessment", "Competency sign-off, case review and teaching analytics") +
    ((typeof competencyTeachingCard === "function") ? competencyTeachingCard() : "") +
    reviewQueueCard() +
    (typeof analyticsRoleCard === "function" ? analyticsRoleCard() : "") +

    /* ── 4. TEACHING MATERIAL ── */
    head("Teaching material", "Build the casebook and refine the knowledge base") +
    '<div class="home-settings" style="margin-top:8px">' +
      '<div class="home-settings-title">📚 Build the casebook</div>' +
      '<div class="home-settings-desc">' + cases.length + ' teaching case' + (cases.length === 1 ? '' : 's') +
        ' covering ' + conds + ' condition' + (conds === 1 ? '' : 's') + '. Run an exemplar exam through the engine and ' +
        'save it as a de-identified teaching case with its learning point, or curate what is there.</div>' +
      '<button class="btn btn-p" onclick="newTeachingExam()" style="font-size:.62rem">New exemplar case</button> ' +
      '<button class="btn btn-s" onclick="showCasebook()" style="font-size:.62rem">Open &amp; curate casebook</button>' +
    '</div>' +
    '<div class="home-settings" style="margin-top:8px">' +
      '<div class="home-settings-title">✎ Knowledge base</div>' +
      '<div class="home-settings-desc">Browse the conditions students study; editors can refine evidence and About notes, and publish updates to all devices.</div>' +
      '<button class="btn btn-s" onclick="showKBInfo()" style="font-size:.62rem">Browse conditions</button>' +
      '<span id="kbEditorCardSlot"></span>' +
    '</div>' +

    /* Online classes: what they add over files, and what they need. */
    '<div class="home-settings" style="margin-top:8px">' +
      '<div class="home-settings-title">🎓 Online classes</div>' +
      '<div class="home-settings-desc">With your department\'s server connected (Account › Cloud Sync), put a class online from ' +
        'My classes: students join with a code, new work reaches them without a new file, their progress fills your gradebook ' +
        'live, and logbook claims are signed off by you or a co-tutor at another site, recorded on the server with the ' +
        'signer\'s account. Class files keep working for anyone offline.</div>' +
      ((typeof eduState === "function" && eduState() === "noserver")
        ? '<div class="home-settings-status" style="color:var(--md)">No server connected on this device yet.</div>' : '') +
    '</div>';
}

/* The syllabus from the tutor's side: per module, how many conditions sit in
   each stage and how many of those a clinician has reviewed. The order and the
   80% thresholds are teaching defaults chosen in software, and the card says so,
   because a department may want to change them. */
function teachingCurriculumCard() {
  if (typeof curriculumBuild !== "function" || typeof KNOWLEDGE_ALL === "undefined") return "";
  var curr = curriculumBuild(KNOWLEDGE_ALL, (typeof KB_COMMON_SET !== "undefined") ? KB_COMMON_SET : {}, {});
  var verified = Object.create(null);
  KNOWLEDGE_ALL.forEach(function (k) { if (k.review_status === "VERIFIED_BY_CLINICIAN") verified[k.name] = true; });
  function rev(list) { return list.filter(function (n) { return verified[n]; }).length; }

  var h = '<div class="home-settings" style="margin-top:8px">' +
    '<div class="home-settings-title">🗺 Syllabus coverage</div>' +
    '<div class="home-settings-desc">Students see the knowledge base as ' + curr.modules.length + ' modules in teaching order, ' +
      'each in three stages: Core (common presentations), Red flags (conditions the knowledge base marks urgent) and Extended. ' +
      '<b>' + curr.reviewed + ' of ' + curr.total + '</b> conditions are clinician-reviewed; students are told the rest are provisional. ' +
      'The module order and the 80% "stage done" mark are teaching defaults, not a published standard.</div>' +
    '<div style="overflow:auto"><table style="width:100%;border-collapse:collapse;font-size:.56rem;margin-top:4px">' +
    '<thead><tr style="text-align:left;background:var(--sn)"><th style="padding:3px">Module</th>' +
      '<th>Core</th><th>Red flags</th><th>Extended</th><th>Reviewed</th></tr></thead><tbody>';
  curr.modules.forEach(function (m) {
    var all = m.stages.core.concat(m.stages.redflag, m.stages.extended);
    h += '<tr style="border-top:1px solid var(--fg)"><td style="padding:3px">' + escH(m.domain) + '</td>' +
      '<td style="font-family:var(--mono)">' + m.stages.core.length + '</td>' +
      '<td style="font-family:var(--mono)">' + m.stages.redflag.length + '</td>' +
      '<td style="font-family:var(--mono)">' + m.stages.extended.length + '</td>' +
      '<td style="font-family:var(--mono)">' + rev(all) + '/' + all.length + '</td></tr>';
  });
  return h + '</tbody></table></div>' +
    '<div style="font-size:.54rem;color:var(--sv);margin-top:4px">To set work from one module, use Set work on a class and choose ' +
    '"One domain". To keep a class to reviewed conditions only, tick that option when you edit the class.</div></div>';
}

/* Faculty: start an exemplar exam intended for the casebook (a normal exam;
   the faculty saves it as a teaching case from the report). Not a practice
   record — faculty build real reasoned exemplars. */
function newTeachingExam() { newPatient(); }

/* Faculty review queue: how many saved cases still lack a reviewed sign-off. */
function reviewQueueCard() {
  var list = (typeof casebookLoad === "function") ? casebookLoad() : [];
  var pending = list.filter(function (e) { return !e.reviewed; }).length;
  var desc = list.length === 0
    ? "No cases saved yet. Cases you or trainees save appear here for annotation and sign-off."
    : (pending === 0
        ? "All " + list.length + " cases reviewed ✓"
        : pending + " of " + list.length + " case" + (list.length === 1 ? "" : "s") + " awaiting your review — open the casebook to annotate and sign off.");
  return '<div class="home-settings" style="margin-top:8px">' +
    '<div class="home-settings-title">🗂 Case review</div>' +
    '<div class="home-settings-desc">' + escH(desc) + '</div>' +
    '<button class="btn btn-s" onclick="showCasebook()" style="font-size:.62rem">Review cases</button>' +
  '</div>';
}
