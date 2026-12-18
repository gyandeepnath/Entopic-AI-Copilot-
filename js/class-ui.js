/* ═══════════════════════════════════════════════════════════════ */
/* ENTOPIC — CLASSES UI (tutor and student screens)                 */
/*                                                                  */
/* The screens for js/class-pack.js. The tutor sees "My classes":   */
/* make a class, set its work, send the class file, take in report  */
/* files, read the gradebook. The student sees "My class": join     */
/* from the tutor's file, see what is due, send a progress report.  */
/*                                                                  */
/* Every step is a file the department already knows how to move:   */
/* the LMS, email, a shared drive, a USB stick in a lab. No server, */
/* no accounts to create, nothing to buy, and it works offline.     */
/* A department with its own server can also put a class online     */
/* (js/class-cloud-ui.js adds that to these same cards).            */
/* ═══════════════════════════════════════════════════════════════ */
"use strict";

function _clsEsc(s) { return (typeof escH === "function") ? escH(s) : String(s == null ? "" : s); }
function _clsJs(s) { return (typeof escAttrJs === "function") ? escAttrJs(s) : String(s); }
function _clsRefresh() { if (typeof renderHome === "function") renderHome(); }
function _clsToast(m) { if (typeof toast === "function") toast(m); }
function _clsModal(html) {
  if (typeof simShowModal === "function") simShowModal(html);
}
function _clsClose() { if (typeof simCloseModal === "function") simCloseModal(); }
function _clsDate(iso) { return iso ? String(iso).slice(0, 10) : ""; }

/* ═══════════════════════════ TUTOR ═══════════════════════════ */

function classTeachingCard() {
  if (typeof classesTaught !== "function") return "";
  var list = classesTaught();
  var reports = classReportsLoad();
  var h = '<div class="home-settings" style="margin-top:8px">' +
    '<div class="home-settings-title">👥 My classes</div>' +
    '<div class="home-settings-desc">Run a whole cohort from this device, with no server and no student accounts to create. ' +
      '<b>1.</b> Make a class and set its work. <b>2.</b> Send the class file to your students the way you send any file ' +
      '(LMS, email, shared drive). <b>3.</b> They send back a progress report file; import them all at once for a gradebook ' +
      'you can export to your LMS. Only simulated-case progress travels, never patient data.</div>' +
    '<button class="btn btn-p" style="font-size:.62rem" onclick="classUiCreateForm()">New class</button> ' +
    '<button class="btn btn-s" style="font-size:.62rem" onclick="classUiImportReports()">Import student reports</button>' +
    '<input type="file" id="clsReportFiles" accept="application/json,.json" multiple style="display:none" onchange="classUiReportsPicked(this)">';

  if (!list.length) {
    return h + '<div style="font-size:.58rem;color:var(--sv);margin-top:8px">No classes yet. ' +
      'Assignments you set without a class still work for students who sign in on this device.</div></div>';
  }
  list.slice().reverse().forEach(function (c) {
    var asg = classAssignments(c.id);
    var reps = reports.filter(function (r) { return r.class_id === c.id; });
    var meta = [c.code, c.term, c.institution].filter(Boolean).join(" · ");
    h += '<div style="border-top:1px solid var(--fg);padding:7px 0">' +
      '<div style="display:flex;justify-content:space-between;gap:8px;flex-wrap:wrap;align-items:baseline">' +
        '<div style="font-size:.66rem;font-weight:600">' + _clsEsc(c.name) +
          (meta ? ' <span style="font-weight:400;color:var(--sv)">· ' + _clsEsc(meta) + '</span>' : '') + '</div>' +
        '<div style="font-size:.56rem;color:var(--sl)">' + asg.length + ' assignment' + (asg.length === 1 ? '' : 's') +
          ' · ' + reps.length + ' student report' + (reps.length === 1 ? '' : 's') +
          ' · class file update ' + (c.revision || 1) + '</div>' +
      '</div>' +
      '<div style="display:flex;gap:5px;flex-wrap:wrap;margin-top:5px">' +
        '<button class="btn btn-s" style="font-size:.56rem" onclick="assignOpenForm(\'' + _clsJs(c.id) + '\')">Set work</button>' +
        '<button class="btn btn-p" style="font-size:.56rem" onclick="classUiExportFile(\'' + _clsJs(c.id) + '\')">Download class file</button>' +
        '<button class="btn btn-s" style="font-size:.56rem" onclick="classUiGradebook(\'' + _clsJs(c.id) + '\')">Gradebook</button>' +
        '<button class="btn btn-s" style="font-size:.56rem" onclick="classUiCreateForm(\'' + _clsJs(c.id) + '\')">Edit</button>' +
        '<button class="btn btn-s" style="font-size:.56rem" onclick="classUiDelete(\'' + _clsJs(c.id) + '\')">Delete</button>' +
      '</div>' +
      (typeof eduTutorClassRow === "function" ? eduTutorClassRow(c) : "") +
    '</div>';
  });
  return h + '</div>';
}

function classUiCreateForm(id) {
  var c = id ? classFind(id) : null;
  var v = function (k) { return c ? _clsEsc(c[k] || "") : ""; };
  var reviewed = 0;
  if (typeof KNOWLEDGE_ALL !== "undefined") {
    reviewed = KNOWLEDGE_ALL.filter(function (k) { return k.review_status === "VERIFIED_BY_CLINICIAN"; }).length;
  }
  var h = '<div class="modal-title">' + (c ? "Edit class" : "New class") + '</div>' +
    '<div class="modal-desc" style="font-size:.64rem">Students see these details when they join, and on every report they send you.</div>' +
    '<div class="fg" style="margin-top:10px">' +
      '<div class="fi full"><label>Class name</label><input id="clsName" class="e-in" maxlength="120" value="' + v("name") + '" placeholder="e.g. Optometry Year 2 — Clinic"></div>' +
      '<div class="fi"><label>Course code (optional)</label><input id="clsCode" class="e-in" maxlength="40" value="' + v("code") + '" placeholder="e.g. OPT201"></div>' +
      '<div class="fi"><label>Term (optional)</label><input id="clsTerm" class="e-in" maxlength="60" value="' + v("term") + '" placeholder="e.g. Spring 2027"></div>' +
      '<div class="fi full"><label>Institution (optional)</label><input id="clsInst" class="e-in" maxlength="120" value="' + v("institution") + '"></div>' +
      '<div class="fi full"><label>Tutor name shown to students</label><input id="clsTutor" class="e-in" maxlength="120" value="' +
        (c ? v("tutor") : _clsEsc((typeof CU !== "undefined" && CU && !(typeof isGuest === "function" && isGuest())) ? (CU.name || CU.username || "") : "")) + '"></div>' +
    '</div>' +
    '<label style="display:block;font-size:.6rem;margin-top:8px"><input type="checkbox" id="clsReviewed"' +
      (c && c.reviewedOnly ? " checked" : "") + '> Limit the syllabus to conditions a clinician has reviewed</label>' +
    '<div style="font-size:.54rem;color:var(--sv);margin-top:2px">' +
      (reviewed
        ? reviewed + ' conditions are reviewed so far.'
        : 'No conditions have been reviewed yet, so ticking this would leave the syllabus empty for now.') +
      ' Assignments are not affected.</div>' +
    '<div class="btn-g" style="margin-top:10px">' +
      '<button class="btn btn-p" onclick="classUiSaveForm(\'' + _clsJs(id || "") + '\')">' + (c ? "Save" : "Create class") + '</button>' +
      '<button class="btn btn-s" onclick="simCloseModal()">Cancel</button>' +
    '</div>';
  _clsModal(h);
}

function classUiSaveForm(id) {
  var val = function (k) { var e = document.getElementById(k); return e ? String(e.value || "").trim() : ""; };
  var spec = {
    name: val("clsName"), code: val("clsCode"), term: val("clsTerm"),
    institution: val("clsInst"), tutor: val("clsTutor"),
    reviewedOnly: !!(document.getElementById("clsReviewed") || {}).checked
  };
  if (!spec.name) { _clsToast("Give the class a name."); return; }
  var ok = id ? classUpdate(id, spec) : classCreate(spec);
  if (!ok) { window.alert("The class could not be saved on this device."); return; }
  _clsClose();
  _clsToast(id ? "Class updated. Send students the new class file." : "Class created. Next, set its work.");
  _clsRefresh();
}

function classUiDelete(id) {
  var c = classFind(id);
  if (!c) return;
  var n = classReportsLoad().filter(function (r) { return r.class_id === id; }).length;
  if (!window.confirm('Delete the class "' + c.name + '"?\n\nIts assignments stay on this device as ordinary assignments.' +
      (n ? "\nThe " + n + " imported student report(s) are kept unless you choose to remove them next." : ""))) return;
  var alsoReports = n ? window.confirm("Also remove the " + n + " imported student report(s) for this class?") : false;
  if (c.online && typeof eduUnpublish === "function") {
    /* An online class is taken offline first, so it does not live on in the
       server with nobody on this device able to manage it. */
    eduUnpublish(id, function (err) {
      if (err && !window.confirm("The class could not be taken offline (" + err.message + "). Delete it on this device anyway? " +
          "It would stay on the server until you delete it there.")) return;
      classDelete(id, alsoReports);
      _clsRefresh();
    });
    return;
  }
  classDelete(id, alsoReports);
  _clsRefresh();
}

function classUiExportFile(id) {
  var c = classFind(id);
  if (!c) return;
  if (!classAssignments(id).length &&
      !window.confirm("This class has no assignments yet. Students who join will see the syllabus but no set work. Download anyway?")) return;
  /* Each download is a new update of the class, so students who import an
     older copy later cannot roll their work back. */
  var cur = classUpdate(id, {});
  var file = classBuildFile(id);
  if (!file || typeof dlSaveAs !== "function") return;
  dlSaveAs(classFileSlug(c.name) + ".entopic-class.json", JSON.stringify(file, null, 1), "application/json");
  if (typeof logAudit === "function") logAudit("class_file_exported", c.name, {});
  _clsToast("Class file (update " + ((cur && cur.revision) || 1) + ") downloaded. Send it to your students.");
}

function classUiImportReports() {
  var f = document.getElementById("clsReportFiles");
  if (f) { f.value = ""; f.click(); }
}

/* Reads every picked file, then imports them in one pass. */
function classUiReportsPicked(input) {
  var files = input && input.files ? Array.prototype.slice.call(input.files, 0, 500) : [];
  if (!files.length || typeof FileReader === "undefined") return;
  var parsed = [], unreadable = [], left = files.length;
  files.forEach(function (file, i) {
    var r = new FileReader();
    r.onload = function () {
      var p = classParseText(String(r.result || ""));
      if (p.ok) parsed[i] = p.value; else unreadable.push(file.name + ": " + p.error);
      if (--left === 0) classUiReportsDone(parsed.filter(Boolean), unreadable, files);
    };
    r.onerror = function () {
      unreadable.push(file.name + ": could not be read");
      if (--left === 0) classUiReportsDone(parsed.filter(Boolean), unreadable, files);
    };
    r.readAsText(file);
  });
}

function classUiReportsDone(parsed, unreadable, files) {
  var res = classImportReports(parsed);
  var lines = [];
  lines.push((res.added + res.updated) + " of " + files.length + " report(s) imported" +
    (res.added ? " (" + res.added + " new student" + (res.added === 1 ? "" : "s") + ")" : "") + ".");
  if (res.older) lines.push(res.older + " were older than a report you already have, so they were skipped.");
  var why = unreadable.concat(res.rejected.map(function (x) { return "A file is " + x.reason + "."; }));
  if (why.length) lines.push("\nNot imported:\n- " + why.slice(0, 12).join("\n- ") + (why.length > 12 ? "\n- …and " + (why.length - 12) + " more" : ""));
  window.alert(lines.join("\n"));
  _clsRefresh();
}

function classUiGradebook(id) {
  var gb = classGradebook(id);
  if (!gb) return;
  var c = gb.cls;
  var h = '<div class="modal-title">Gradebook — ' + _clsEsc(c.name) + '</div>' +
    '<div class="modal-desc" style="font-size:.6rem">What each student has reported doing. It records activity, not a mark: ' +
      'marking stays your judgement. Re-import reports at any time; the newest from each student is kept.</div>' +
    (typeof eduGradebookBanner === "function" ? eduGradebookBanner(id) : "");

  if (!gb.assignments.length) {
    h += '<div style="font-size:.6rem;color:var(--sv);margin:8px 0">No assignments are set for this class yet.</div>';
  } else {
    h += '<div style="font-size:.56rem;color:var(--sl);text-transform:uppercase;letter-spacing:.05em;margin:8px 0 3px">By assignment</div>';
    gb.summary.forEach(function (s) {
      h += '<div style="display:flex;justify-content:space-between;gap:8px;font-size:.6rem;padding:2px 0;border-top:1px solid var(--fg)">' +
        '<span>' + _clsEsc(s.title) + (s.due ? ' <span style="color:var(--sv)">· due ' + _clsEsc(s.due) + '</span>' : '') + '</span>' +
        '<span style="font-family:var(--mono)">' + s.complete + ' finished · ' + s.reported + ' reported' +
          (s.overdue ? ' · <span style="color:#c0392b">' + s.overdue + ' overdue</span>' : '') + '</span></div>';
    });
  }

  h += '<div style="font-size:.56rem;color:var(--sl);text-transform:uppercase;letter-spacing:.05em;margin:10px 0 3px">By student (' + gb.rows.length + ')</div>';
  if (!gb.rows.length) {
    h += '<div style="font-size:.6rem;color:var(--sv)">No reports yet. Students send one from "My class" on their Study tab.</div>';
  } else {
    h += '<div style="max-height:46vh;overflow:auto;border:1px solid var(--fg);border-radius:var(--r)">' +
      '<table style="width:100%;border-collapse:collapse;font-size:.56rem"><thead><tr style="text-align:left;background:var(--sn)">' +
      '<th style="padding:3px">Student</th><th>Report</th>' +
      gb.assignments.map(function (a) { return '<th title="' + _clsEsc(a.title) + '">' + _clsEsc(a.title.slice(0, 14)) + '</th>'; }).join("") +
      '<th>Syllabus</th><th></th></tr></thead><tbody>';
    gb.rows.forEach(function (r) {
      var flags = [];
      if (!r.intact) flags.push('<span style="color:#c0392b" title="The file was changed after the student exported it">edited</span>');
      if (r.stale_class) flags.push('<span style="color:#b26a00" title="The student has an older copy of the class file">old class file</span>');
      if (r.kb_differs) flags.push('<span style="color:#b26a00" title="The student\'s app has a different knowledge base version">other KB</span>');
      h += '<tr style="border-top:1px solid var(--fg)">' +
        '<td style="padding:3px">' + _clsEsc(r.name || "—") +
          (r.online ? ' <span style="color:var(--sl)" title="Sent from the student\'s own account on the class server">●</span>' : '') +
          (r.student_id ? '<div style="color:var(--sv)">' + _clsEsc(r.student_id) + '</div>' : '') + '</td>' +
        '<td>' + _clsEsc(_clsDate(r.generated_at)) + (flags.length ? '<div>' + flags.join(" ") + '</div>' : '') + '</td>' +
        r.cells.map(function (x) {
          if (!x) return '<td style="color:var(--sv)">—</td>';
          return '<td style="font-family:var(--mono)' + (x.complete ? ';color:#2e7d32' : (x.overdue ? ';color:#c0392b' : '')) + '">' +
            x.done + '/' + x.target + (x.attempts ? ' · ' + x.accuracy + '%' : '') + '</td>';
        }).join("") +
        '<td style="font-family:var(--mono)">' + (r.mastered === null ? '—' : r.mastered + '/' + r.syllabus_total) + '</td>' +
        '<td><a href="#" style="color:var(--md)" onclick="classUiRemoveReport(\'' + _clsJs(id) + '\',\'' + _clsJs(r.key) + '\');return false">remove</a></td>' +
      '</tr>';
    });
    h += '</tbody></table></div>' +
      '<div style="font-size:.52rem;color:var(--sv);margin-top:4px">"Edited" means the file changed after the student exported it. ' +
      'That catches accidents and casual edits; it is not proof against someone determined, so treat it as a prompt to ask.</div>';
  }

  h += '<div class="btn-g" style="margin-top:10px">' +
    (gb.rows.length
      ? '<button class="btn btn-p" onclick="classUiCsv(\'' + _clsJs(id) + '\',false)">Download CSV</button>' +
        '<button class="btn btn-s" onclick="classUiCsv(\'' + _clsJs(id) + '\',true)" title="Names and IDs replaced by Student 1, 2, 3…">CSV without names</button>'
      : '') +
    '<button class="btn btn-s" onclick="simCloseModal()">Close</button></div>';
  _clsModal(h);
}

function classUiRemoveReport(id, key) {
  if (!window.confirm("Remove this student's report from the gradebook? You can import it again later.")) return;
  classRemoveReport(id, key);
  classUiGradebook(id);
}

function classUiCsv(id, pseudonymise) {
  var c = classFind(id);
  if (!c || typeof dlSaveAs !== "function") return;
  var csv = classGradebookCsv(id, { pseudonymise: !!pseudonymise });
  dlSaveAs(classFileSlug(c.name) + (pseudonymise ? "-gradebook-no-names.csv" : "-gradebook.csv"), csv, "text/csv");
  if (typeof logAudit === "function") logAudit("class_gradebook_exported", c.name + (pseudonymise ? " (no names)" : ""), {});
  if (pseudonymise) {
    _clsToast("Names removed. In a small class the results can still point to a person, so share it with care.");
  }
}

/* ══════════════════════════ STUDENT ══════════════════════════ */

function classStudentCard() {
  if (typeof classesJoined !== "function") return "";
  var list = classesJoined();
  var u = (typeof CU !== "undefined" && CU) ? (CU.username || "") : "";
  var h = '<div class="home-settings" style="margin-top:8px">' +
    '<div class="home-settings-title">👥 My class</div>';
  if (!list.length) {
    return h + '<div class="home-settings-desc">If your tutor uses Entopic, they will send you a class file. ' +
      'Join with it to get your set work and your course syllabus here. When you have done the work, send ' +
      'your tutor a progress report file from this card. If your tutor runs the class online, join with their code instead.</div>' +
      '<button class="btn btn-s" style="font-size:.62rem" onclick="classUiJoinForm()">Join with a class file</button> ' +
      (typeof eduUiJoinCodeForm === "function"
        ? '<button class="btn btn-s" style="font-size:.62rem" onclick="eduUiJoinCodeForm()">Join with a code</button>' : '') +
      '</div>';
  }
  list.forEach(function (c) {
    var asg = classAssignments(c.id);
    var open = 0, overdue = 0;
    asg.forEach(function (a) {
      var p = (typeof assignProgress === "function") ? assignProgress(a, u) : null;
      if (p && !p.complete) { open++; if (p.overdue) overdue++; }
    });
    h += '<div style="border-top:1px solid var(--fg);padding:6px 0">' +
      '<div style="font-size:.66rem;font-weight:600">' + _clsEsc(c.name) +
        ' <span style="font-weight:400;color:var(--sv)">' + _clsEsc([c.code, c.tutor, c.institution].filter(Boolean).join(" · ")) + '</span></div>' +
      '<div style="font-size:.58rem;color:var(--sl)">' +
        (asg.length ? open + ' of ' + asg.length + ' assignment' + (asg.length === 1 ? '' : 's') + ' still to finish' : 'No work set yet') +
        (overdue ? ' · <span style="color:#c0392b">' + overdue + ' overdue</span>' : '') +
        ' · you joined as ' + _clsEsc((c.member && c.member.name) || "") + '</div>' +
      '<div style="display:flex;gap:5px;flex-wrap:wrap;margin-top:5px">' +
        '<button class="btn btn-p" style="font-size:.56rem" onclick="classUiExportReport(\'' + _clsJs(c.id) + '\')">Download my progress report</button>' +
        '<button class="btn btn-s" style="font-size:.56rem" onclick="classUiJoinForm(\'' + _clsJs(c.id) + '\')">Load an updated class file</button>' +
        '<button class="btn btn-s" style="font-size:.56rem" onclick="classUiLeave(\'' + _clsJs(c.id) + '\')">Leave</button>' +
      '</div>' +
      (typeof eduStudentClassRow === "function" ? eduStudentClassRow(c) : "") +
    '</div>';
  });
  return h + '<div style="font-size:.54rem;color:var(--sv);margin-top:4px">Your set work is listed under Practise. ' +
    'The report holds your name, your practice results and nothing about any patient.</div>' +
    '<a href="#" style="font-size:.56rem;color:var(--md)" onclick="classUiJoinForm();return false">Join another class with a file</a>' +
    (typeof eduUiJoinCodeForm === "function"
      ? ' · <a href="#" style="font-size:.56rem;color:var(--md)" onclick="eduUiJoinCodeForm();return false">with a code</a>' : '') +
    '</div>';
}

function classUiJoinForm(id) {
  var c = id ? classFind(id) : null;
  var m = (c && c.member) || {};
  var h = '<div class="modal-title">' + (c ? "Update " + _clsEsc(c.name) : "Join a class") + '</div>' +
    '<div class="modal-desc" style="font-size:.64rem">Choose the class file your tutor sent you (it ends in .entopic-class.json). ' +
      'Your name and student ID go on the progress reports you send back, so your tutor can find your row.</div>' +
    '<div class="fg" style="margin-top:10px">' +
      '<div class="fi"><label>Your name</label><input id="clsJoinName" class="e-in" maxlength="120" value="' +
        _clsEsc(m.name || ((typeof CU !== "undefined" && CU) ? (CU.name || "") : "")) + '"></div>' +
      '<div class="fi"><label>Student ID (if your course uses one)</label><input id="clsJoinId" class="e-in" maxlength="40" value="' + _clsEsc(m.student_id || "") + '"></div>' +
      '<div class="fi full"><label>Class file</label><input type="file" id="clsJoinFile" accept="application/json,.json"></div>' +
    '</div>' +
    '<div class="btn-g" style="margin-top:10px">' +
      '<button class="btn btn-p" onclick="classUiJoinSubmit()">' + (c ? "Update" : "Join") + '</button>' +
      '<button class="btn btn-s" onclick="simCloseModal()">Cancel</button></div>';
  _clsModal(h);
}

function classUiJoinSubmit() {
  var name = String((document.getElementById("clsJoinName") || {}).value || "").trim();
  var sid = String((document.getElementById("clsJoinId") || {}).value || "").trim();
  var input = document.getElementById("clsJoinFile");
  var file = input && input.files && input.files[0];
  if (!name) { _clsToast("Enter your name."); return; }
  if (!file) { _clsToast("Choose the class file your tutor sent."); return; }
  if (typeof FileReader === "undefined") return;
  var r = new FileReader();
  r.onload = function () {
    var p = classParseText(String(r.result || ""));
    if (!p.ok) { window.alert(p.error); return; }
    var res = classJoin(p.value, { name: name, student_id: sid });
    if (!res.ok) { window.alert(res.error); return; }
    _clsClose();
    var msg = "You're in " + res.cls.name + ". " +
      (res.added ? res.added + " new assignment(s). " : "") +
      (res.updated ? res.updated + " updated. " : "") +
      (res.removed ? res.removed + " withdrawn by your tutor. " : "");
    if (res.warnings.length) window.alert(msg + "\n\n" + res.warnings.join("\n\n"));
    else _clsToast(msg.trim());
    _clsRefresh();
  };
  r.readAsText(file);
}

function classUiExportReport(id) {
  var c = classFind(id);
  if (!c || typeof dlSaveAs !== "function") return;
  var rep = classBuildReport(id);
  if (!rep) return;
  var who = classFileSlug((c.member && (c.member.student_id || c.member.name)) || "student");
  dlSaveAs(classFileSlug(c.name) + "-" + who + ".entopic-report.json", JSON.stringify(rep, null, 1), "application/json");
  if (typeof logAudit === "function") logAudit("class_report_exported", c.name, {});
  _clsToast("Report downloaded. Send it to your tutor the way your course collects work.");
}

function classUiLeave(id) {
  var c = classFind(id);
  if (!c) return;
  if (!window.confirm('Leave "' + c.name + '"? Its set work disappears from your Study tab. ' +
      "Your practice history stays, so rejoining later restores your progress." +
      (c.online ? " You also leave the class online, and your report is removed from the server." : ""))) return;
  if (c.online && typeof eduLeave === "function") {
    eduLeave(id, function (err) {
      if (err) { window.alert("Could not leave the class online: " + err.message + "\nTry again when you are connected."); return; }
      _clsRefresh();
    });
    return;
  }
  classLeave(id);
  _clsRefresh();
}
