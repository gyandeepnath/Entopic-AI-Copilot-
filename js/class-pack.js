/* ═══════════════════════════════════════════════════════════════ */
/* ENTOPIC — CLASSES: one tutor, many students, no server          */
/*                                                                  */
/* THE PROBLEM THIS SOLVES                                          */
/* Assignments, progress and sign-off all lived in one browser's    */
/* local storage. That works for a tutor and a student sharing one  */
/* clinic PC, and for nothing else. A department handing Entopic to */
/* a cohort of 120 students, each on their own phone, could not set */
/* them work or see what they had done. "Backend Phase 2" was the   */
/* stated fix — but a cohort does not need a server to exchange two */
/* small files, and the founder has not chosen (or paid for) one.   */
/*                                                                  */
/* THE MODEL — two files, both plain JSON, both validated on entry: */
/*                                                                  */
/*   CLASS FILE    tutor → students. The class (name, course code,  */
/*                 institution, term), its assignments and the      */
/*                 syllabus setting. Sent however the department    */
/*                 already sends files: LMS, email, a shared drive. */
/*                 Importing it joins the class; importing a newer  */
/*                 copy updates the work in place.                  */
/*                                                                  */
/*   REPORT FILE   student → tutor. What the student has done:      */
/*                 assignment progress and syllabus mastery. The    */
/*                 tutor imports any number at once and gets a      */
/*                 gradebook, exportable to CSV for the LMS.        */
/*                                                                  */
/* WHAT NEVER TRAVELS: patient data. A report is built only from    */
/* simulated-case telemetry and the assignment rules — there is no  */
/* code path from patient or visit storage into either file.        */
/*                                                                  */
/* HONESTY ABOUT THE CHECKSUM: each file carries a fingerprint of   */
/* its contents. It detects a file edited after export (by accident */
/* or otherwise) and says so in the gradebook. It is NOT a          */
/* signature: anyone with the source can recompute it. Real         */
/* tamper-proofing needs keys held by a server.                     */
/*                                                                  */
/* ONLINE OPTION: a class put online (js/class-cloud.js) keeps an   */
/* "online" link here, and its class file then carries the server's */
/* address, public key and join code ("online" offer) so a student  */
/* device can go live. Online reports are keyed to the student's    */
/* account by the server, not by the name typed in the file.        */
/*                                                                  */
/* Storage: "classes" (classes this device runs or has joined) and  */
/* "class_reports" (reports a tutor has imported). Both classified  */
/* in js/data-classification.js as assessment records, like the       */
/* competency logbook: mirrored and backed up, never patient data.  */
/* DOM-free: runs under Node tests with an in-memory store.         */
/* ═══════════════════════════════════════════════════════════════ */
"use strict";

var CLASS_FILE_FORMAT = "entopic-class";
var CLASS_REPORT_FORMAT = "entopic-class-report";
var CLASS_FORMAT_VERSION = 1;

/* Hard caps. A file is untrusted input from another device. */
var CLASS_LIMITS = {
  text: 120, note: 600, assignments: 60, conditions: 200,
  modules: 40, reportAssignments: 60, reportsPerClass: 2000, fileBytes: 512 * 1024
};

/* ── Storage (loadStore/saveStore in the app; memory under Node) ── */

var _classMem = { classes: [], class_reports: [] };

function classStoreLoad(key) {
  if (typeof loadStore === "function") {
    var v = loadStore(key, []);
    return Array.isArray(v) ? v : [];
  }
  return _classMem[key].slice();
}
function classStoreSave(key, list) {
  if (typeof saveStore === "function") return saveStore(key, list) !== false;
  _classMem[key] = list.slice();
  return true;
}

function classesLoad() { return classStoreLoad("classes"); }
function classesSave(list) { return classStoreSave("classes", list); }
function classReportsLoad() { return classStoreLoad("class_reports"); }
function classReportsSave(list) { return classStoreSave("class_reports", list); }

function classFind(id) {
  var list = classesLoad();
  for (var i = 0; i < list.length; i++) if (list[i].id === id) return list[i];
  return null;
}

/* Classes this device RUNS (tutor) vs has JOINED (student). */
function classesTaught() { return classesLoad().filter(function (c) { return c.kind === "taught"; }); }
function classesJoined() { return classesLoad().filter(function (c) { return c.kind === "joined"; }); }

/* ── Sanitising untrusted values ──────────────────────────────── */

function classText(v, max) {
  if (v === null || v === undefined) return "";
  if (typeof v !== "string" && typeof v !== "number") return "";
  /* Control characters out; length capped. Escaping for HTML is the
     renderer's job (escHtml) — this only bounds what is stored. */
  return String(v).replace(/[\u0000-\u001f\u007f]/g, " ").trim().slice(0, max || CLASS_LIMITS.text);
}
function classInt(v, lo, hi) {
  var n = Number(v);
  if (!isFinite(n)) return lo;
  n = Math.round(n);
  return Math.max(lo, Math.min(hi, n));
}
function classOwn(o, k) { return !!o && typeof o === "object" && Object.prototype.hasOwnProperty.call(o, k); }
function classGet(o, k) { return classOwn(o, k) ? o[k] : undefined; }
function classId(v) {
  var s = classText(v, 64);
  return /^[A-Za-z0-9_-]{2,64}$/.test(s) ? s : "";
}
function classIsoDate(v) {
  var s = classText(v, 40);
  return (s && !isNaN(Date.parse(s))) ? s : "";
}

function classNewId(prefix) {
  return prefix + Date.now().toString(36) + Math.floor(Math.random() * 1e6).toString(36);
}

/* Fingerprint over a canonical JSON form (keys sorted). FNV-style, the same
   family as js/kb-signoffs.js. A change detector, not a signature. */
function classCanonical(v) {
  if (v === null || typeof v !== "object") return JSON.stringify(v === undefined ? null : v);
  if (Array.isArray(v)) return "[" + v.map(classCanonical).join(",") + "]";
  var keys = Object.keys(v).filter(function (k) { return k !== "checksum"; }).sort();
  return "{" + keys.map(function (k) { return JSON.stringify(k) + ":" + classCanonical(v[k]); }).join(",") + "}";
}
function classChecksum(obj) {
  var s = classCanonical(obj);
  var h = 0x811c9dc5;
  for (var i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = (h + ((h << 1) + (h << 4) + (h << 7) + (h << 8) + (h << 24))) >>> 0;
  }
  return "c1-" + ("0000000" + h.toString(16)).slice(-8);
}

var CLASS_MODES = { simulation: 1, osce: 1 };
var CLASS_TIERS = { guided: 1, standard: 1, challenge: 1, osce: 1 };
var CLASS_SCOPES = { common: 1, all: 1, urgent: 1, domain: 1, list: 1 };

/* One assignment rule, cleaned. Only known fields survive. */
function classCleanAssignment(a) {
  if (!a || typeof a !== "object") return null;
  var id = classId(classGet(a, "id"));
  if (!id) return null;
  var mode = classText(classGet(a, "mode"), 20);
  var tier = classText(classGet(a, "tier"), 20);
  var scope = classText(classGet(a, "scope"), 20);
  var conds = classGet(a, "conditions");
  var due = classText(classGet(a, "due"), 10);
  return {
    id: id,
    title: classText(classGet(a, "title")) || "Untitled assignment",
    mode: CLASS_MODES[mode] ? mode : "simulation",
    tier: CLASS_TIERS[tier] ? tier : "standard",
    scope: CLASS_SCOPES[scope] ? scope : "common",
    domain: classText(classGet(a, "domain"), 60),
    conditions: Array.isArray(conds)
      ? conds.slice(0, CLASS_LIMITS.conditions).map(function (c) { return classText(c, 120); }).filter(Boolean)
      : [],
    count: classInt(classGet(a, "count"), 1, 200),
    due: /^\d{4}-\d{2}-\d{2}$/.test(due) ? due : "",
    note: classText(classGet(a, "note"), CLASS_LIMITS.note)
  };
}

function classCleanMeta(c) {
  return {
    id: classId(classGet(c, "id")),
    name: classText(classGet(c, "name")) || "Untitled class",
    code: classText(classGet(c, "code"), 40),
    institution: classText(classGet(c, "institution")),
    term: classText(classGet(c, "term"), 60),
    tutor: classText(classGet(c, "tutor"))
  };
}

/* ── Online classes (js/class-cloud.js) ──────────────────────────
   A class put online carries, in its class file, where to find it: the
   department's Supabase address, its public (anon) key and the class code.
   The anon key is a public client credential by design (access is enforced
   by row-level security), so it may travel in a file. Untrusted on entry:
   only a *.supabase.co https address and a code of the server's alphabet
   are accepted. */
function classCleanOnlineOffer(o) {
  if (!o || typeof o !== "object") return null;
  var url = classText(classGet(o, "url"), 200).replace(/\/+$/, "");
  var key = classText(classGet(o, "anon_key"), 2000);
  var code = classText(classGet(o, "code"), 20).toUpperCase().replace(/[^A-Z0-9]/g, "");
  if (!/^https:\/\/[a-z0-9-]{3,63}\.supabase\.co$/.test(url)) return null;
  if (!/^[A-Za-z0-9._-]{20,2000}$/.test(key)) return null;
  if (!/^[A-HJKMNP-Z2-9]{12}$/.test(code)) return null;
  return { url: url, anon_key: key, code: code };
}

/* Record (or clear, with null) a class's online link on this device. */
function classSetOnline(id, online) {
  var list = classesLoad();
  for (var i = 0; i < list.length; i++) {
    if (list[i].id !== id) continue;
    if (online) list[i].online = online; else delete list[i].online;
    if (online && list[i].online_offer) delete list[i].online_offer;
    return classesSave(list) ? list[i] : null;
  }
  return null;
}

/* ── Tutor side: create and maintain a class ──────────────────── */

function classCreate(spec) {
  spec = spec || {};
  var meta = classCleanMeta({
    id: classNewId("cl"), name: spec.name, code: spec.code,
    institution: spec.institution, term: spec.term,
    tutor: spec.tutor || ((typeof CU !== "undefined" && CU) ? (CU.name || CU.username || "") : "")
  });
  var c = {
    id: meta.id, kind: "taught", name: meta.name, code: meta.code,
    institution: meta.institution, term: meta.term, tutor: meta.tutor,
    reviewedOnly: !!spec.reviewedOnly,
    created_at: new Date().toISOString(), revision: 1
  };
  var list = classesLoad();
  list.push(c);
  if (!classesSave(list)) return null;
  if (typeof logAudit === "function") logAudit("class_created", c.name, {});
  return c;
}

function classUpdate(id, patch) {
  var list = classesLoad();
  for (var i = 0; i < list.length; i++) {
    if (list[i].id !== id || list[i].kind !== "taught") continue;
    var m = classCleanMeta(Object.assign({}, list[i], patch || {}, { id: id }));
    list[i].name = m.name; list[i].code = m.code; list[i].institution = m.institution;
    list[i].term = m.term; list[i].tutor = m.tutor;
    if (patch && typeof patch.reviewedOnly === "boolean") list[i].reviewedOnly = patch.reviewedOnly;
    list[i].revision = (list[i].revision || 1) + 1;
    return classesSave(list) ? list[i] : null;
  }
  return null;
}

/* Removing a class keeps its imported reports unless asked: grades are
   evidence, and deleting a class by mistake should not destroy them. */
function classDelete(id, alsoReports) {
  var c = classFind(id);
  if (!c) return false;
  classesSave(classesLoad().filter(function (x) { return x.id !== id; }));
  if (typeof assignLoad === "function" && typeof assignSave === "function") {
    if (c.kind === "joined") {
      assignSave(assignLoad().filter(function (a) { return a.class_id !== id; }));
    } else {
      /* A tutor's assignments survive as ordinary on-device assignments. */
      assignSave(assignLoad().map(function (a) {
        if (a.class_id === id) { var b = Object.assign({}, a); delete b.class_id; return b; }
        return a;
      }));
    }
  }
  if (alsoReports) classReportsSave(classReportsLoad().filter(function (r) { return r.class_id !== id; }));
  return true;
}

/* The assignments that belong to a class (on this device). */
function classAssignments(id) {
  if (typeof assignLoad !== "function") return [];
  return assignLoad().filter(function (a) { return a.class_id === id && a.active !== false; });
}

/* Build the class file a tutor sends out. */
function classBuildFile(id) {
  var c = classFind(id);
  if (!c || c.kind !== "taught") return null;
  var file = {
    format: CLASS_FILE_FORMAT,
    format_version: CLASS_FORMAT_VERSION,
    class: classCleanMeta(c),
    syllabus: { reviewedOnly: !!c.reviewedOnly },
    assignments: classAssignments(id).map(classCleanAssignment).filter(Boolean),
    revision: c.revision || 1,
    issued_at: new Date().toISOString(),
    app_version: (typeof APP_VERSION !== "undefined") ? APP_VERSION : "",
    kb_version: (typeof KB_VERSION !== "undefined") ? KB_VERSION : ""
  };
  var on = c.online ? classCleanOnlineOffer(c.online) : null;
  if (on) file.online = on;
  file.checksum = classChecksum(file);
  return file;
}

/* ── Reading any incoming file ────────────────────────────────── */

/* Parse text from a file. Returns { ok, value, error }. */
function classParseText(text) {
  if (typeof text !== "string") return { ok: false, error: "That file could not be read." };
  if (text.length > CLASS_LIMITS.fileBytes) return { ok: false, error: "That file is too large to be an Entopic class or report file." };
  try {
    var v = JSON.parse(text);
    if (!v || typeof v !== "object" || Array.isArray(v)) return { ok: false, error: "That is not an Entopic class or report file." };
    return { ok: true, value: v };
  } catch (e) {
    return { ok: false, error: "That file is not valid JSON." };
  }
}

/* Which kind of file is it? "class" | "report" | "". */
function classFileKind(v) {
  var f = classGet(v, "format");
  if (f === CLASS_FILE_FORMAT) return "class";
  if (f === CLASS_REPORT_FORMAT) return "report";
  return "";
}

/* ── Student side: join a class ───────────────────────────────── */

/* member: { name, student_id } typed by the student. Returns
   { ok, cls, added, updated, removed, warnings, error }. */
function classJoin(file, member) {
  if (classFileKind(file) !== "class") return { ok: false, error: "That is not a class file. Ask your tutor for the class file (it ends in .entopic-class.json)." };
  var ver = classInt(classGet(file, "format_version"), 0, 999);
  if (ver > CLASS_FORMAT_VERSION) return { ok: false, error: "This class file was made by a newer Entopic. Update the app, then import it again." };
  var meta = classCleanMeta(classGet(file, "class"));
  if (!meta.id) return { ok: false, error: "This class file has no valid class id." };
  var name = classText(member && member.name);
  if (!name) return { ok: false, error: "Enter your name as your tutor knows it, so your reports reach the right row." };
  var sid = classText(member && member.student_id, 40);

  var existing = classFind(meta.id);
  if (existing && existing.kind === "taught") {
    return { ok: false, error: "You run this class on this device, so you can't also join it here." };
  }

  var warnings = [];
  if (classGet(file, "checksum") !== classChecksum(file)) {
    warnings.push("This class file was changed after your tutor exported it. Check with your tutor that it is the right one.");
  }
  var kbv = classText(classGet(file, "kb_version"), 20);
  if (kbv && typeof KB_VERSION !== "undefined" && kbv !== KB_VERSION) {
    warnings.push("Your tutor set this work on knowledge base " + kbv + "; this app has " + KB_VERSION +
      ". The work still runs, but some conditions may differ.");
  }

  var rawList = classGet(file, "assignments");
  var incoming = (Array.isArray(rawList) ? rawList.slice(0, CLASS_LIMITS.assignments) : [])
    .map(classCleanAssignment).filter(Boolean);
  var syl = classGet(file, "syllabus");
  var revision = classInt(classGet(file, "revision"), 1, 1e6);

  if (existing && (existing.revision || 1) > revision) {
    return { ok: false, error: "You already have a newer copy of this class (update " + existing.revision +
      "). This file is update " + revision + ", so nothing was changed." };
  }

  var u = (typeof CU !== "undefined" && CU) ? (CU.username || "") : "";
  var cls = {
    id: meta.id, kind: "joined", name: meta.name, code: meta.code,
    institution: meta.institution, term: meta.term, tutor: meta.tutor,
    reviewedOnly: !!classGet(syl, "reviewedOnly"),
    revision: revision,
    member: { name: name, student_id: sid, username: u },
    joined_at: existing ? (existing.joined_at || new Date().toISOString()) : new Date().toISOString(),
    updated_at: new Date().toISOString(),
    kb_version: kbv
  };
  /* Keep this device's online link across updates; remember an online offer
     from the file until the student chooses to use it. */
  if (existing && existing.online) cls.online = existing.online;
  var offer = classCleanOnlineOffer(classGet(file, "online"));
  if (offer && !cls.online) cls.online_offer = offer;

  var list = classesLoad().filter(function (x) { return x.id !== meta.id; });
  list.push(cls);
  if (!classesSave(list)) return { ok: false, error: "This device could not save the class (storage is full or locked)." };

  /* Merge the work into the device's assignments, keeping the tutor's ids so
     progress lines up with the tutor's gradebook. */
  var added = 0, updated = 0, removed = 0;
  if (typeof assignLoad === "function" && typeof assignSave === "function") {
    var all = assignLoad();
    var byId = Object.create(null);
    all.forEach(function (a, i) { byId[a.id] = i; });
    var keep = Object.create(null);
    incoming.forEach(function (a) {
      keep[a.id] = true;
      var rec = Object.assign({}, a, {
        class_id: meta.id, assignedTo: u ? [u] : [], active: true,
        created_by: meta.tutor || "", created_at: classIsoDate(classGet(file, "issued_at")) || new Date().toISOString()
      });
      if (byId[a.id] !== undefined) {
        if (all[byId[a.id]].class_id && all[byId[a.id]].class_id !== meta.id) return;   /* id clash with another class */
        all[byId[a.id]] = rec; updated++;
      } else { all.push(rec); added++; }
    });
    /* Work the tutor has withdrawn is deactivated, not deleted: the student's
       attempts against it are still their record. */
    all.forEach(function (a) {
      if (a.class_id === meta.id && !keep[a.id] && a.active !== false) { a.active = false; removed++; }
    });
    assignSave(all);
  }
  if (typeof logAudit === "function") logAudit("class_joined", cls.name, {});
  return { ok: true, cls: cls, added: added, updated: updated, removed: removed, warnings: warnings };
}

function classLeave(id) {
  var c = classFind(id);
  if (!c || c.kind !== "joined") return false;
  return classDelete(id, false);
}

/* ── Student side: the progress report ────────────────────────── */

function classCurriculumFor(cls) {
  if (typeof curriculumBuild !== "function" || typeof KNOWLEDGE_ALL === "undefined") return null;
  return curriculumBuild(KNOWLEDGE_ALL, (typeof KB_COMMON_SET !== "undefined") ? KB_COMMON_SET : {},
    { reviewedOnly: !!(cls && cls.reviewedOnly) });
}

/* `progress` and `curr` are injectable for tests. */
function classBuildReport(id, progress, curr) {
  var c = classFind(id);
  if (!c || c.kind !== "joined") return null;
  var u = (c.member && c.member.username) || ((typeof CU !== "undefined" && CU) ? (CU.username || "") : "");
  progress = progress || ((typeof simLoadProgress === "function") ? simLoadProgress() : { conditions: {} });
  curr = curr || classCurriculumFor(c);

  var assignments = classAssignments(id).map(function (a) {
    var p = (typeof assignProgress === "function") ? assignProgress(a, u)
      : { done: 0, target: a.count, attempts: 0, correct: 0, accuracy: 0, complete: false, overdue: false };
    var subs = (typeof assignSubmissions === "function") ? assignSubmissions(a.id, u) : [];
    var last = subs.reduce(function (m, s) { return (s.at && s.at > m) ? s.at : m; }, "");
    return {
      id: a.id, title: a.title, mode: a.mode, due: a.due || "",
      done: p.done, target: p.target, attempts: p.attempts, correct: p.correct,
      accuracy: p.accuracy, complete: !!p.complete, overdue: !!p.overdue, last_at: last
    };
  });

  var syllabus = null;
  if (curr && typeof curriculumProgress === "function") {
    var cp = curriculumProgress(curr, progress);
    syllabus = {
      reviewedOnly: !!curr.reviewedOnly,
      mastered: cp.mastered, seen: cp.seen, total: cp.total,
      stages_complete: cp.stagesComplete, stages_with_target: cp.stagesWithTarget,
      modules: cp.modules.map(function (m) {
        return {
          domain: m.domain, mastered: m.mastered, seen: m.seen, total: m.total,
          core: [m.stages.core.mastered, m.stages.core.total, m.stages.core.complete ? 1 : 0],
          redflag: [m.stages.redflag.mastered, m.stages.redflag.total, m.stages.redflag.complete ? 1 : 0],
          extended: [m.stages.extended.mastered, m.stages.extended.total]
        };
      })
    };
  }

  var rep = {
    format: CLASS_REPORT_FORMAT,
    format_version: CLASS_FORMAT_VERSION,
    class_id: c.id, class_name: c.name, class_revision: c.revision || 1,
    student: { name: (c.member && c.member.name) || "", student_id: (c.member && c.member.student_id) || "" },
    generated_at: new Date().toISOString(),
    app_version: (typeof APP_VERSION !== "undefined") ? APP_VERSION : "",
    kb_version: (typeof KB_VERSION !== "undefined") ? KB_VERSION : "",
    simulated_only: true,
    totals: {
      sim_attempts: classInt(progress && progress.attempts, 0, 1e7),
      sim_correct: classInt(progress && progress.correct, 0, 1e7)
    },
    assignments: assignments,
    syllabus: syllabus
  };
  rep.checksum = classChecksum(rep);
  return rep;
}

/* ── Tutor side: import reports, gradebook ────────────────────── */

function classCleanReport(r) {
  var st = classGet(r, "student");
  var syl = classGet(r, "syllabus");
  var tot = classGet(r, "totals");
  var asg = classGet(r, "assignments");
  function trio(v, n) {
    var arr = Array.isArray(v) ? v : [];
    var out = [];
    for (var i = 0; i < n; i++) out.push(classInt(arr[i], 0, 100000));
    return out;
  }
  var clean = {
    class_id: classId(classGet(r, "class_id")),
    class_name: classText(classGet(r, "class_name")),
    class_revision: classInt(classGet(r, "class_revision"), 1, 1e6),
    student: { name: classText(classGet(st, "name")), student_id: classText(classGet(st, "student_id"), 40) },
    generated_at: classIsoDate(classGet(r, "generated_at")),
    app_version: classText(classGet(r, "app_version"), 20),
    kb_version: classText(classGet(r, "kb_version"), 20),
    totals: { sim_attempts: classInt(classGet(tot, "sim_attempts"), 0, 1e7), sim_correct: classInt(classGet(tot, "sim_correct"), 0, 1e7) },
    assignments: (Array.isArray(asg) ? asg.slice(0, CLASS_LIMITS.reportAssignments) : []).map(function (a) {
      var target = classInt(classGet(a, "target"), 0, 1000);
      return {
        id: classId(classGet(a, "id")), title: classText(classGet(a, "title")),
        done: Math.min(classInt(classGet(a, "done"), 0, 1000), target), target: target,
        attempts: classInt(classGet(a, "attempts"), 0, 100000),
        correct: classInt(classGet(a, "correct"), 0, 100000),
        accuracy: classInt(classGet(a, "accuracy"), 0, 100),
        complete: classGet(a, "complete") === true, overdue: classGet(a, "overdue") === true,
        last_at: classIsoDate(classGet(a, "last_at"))
      };
    }).filter(function (a) { return a.id; }),
    syllabus: null
  };
  if (syl && typeof syl === "object") {
    var mods = classGet(syl, "modules");
    clean.syllabus = {
      reviewedOnly: classGet(syl, "reviewedOnly") === true,
      mastered: classInt(classGet(syl, "mastered"), 0, 100000),
      seen: classInt(classGet(syl, "seen"), 0, 100000),
      total: classInt(classGet(syl, "total"), 0, 100000),
      stages_complete: classInt(classGet(syl, "stages_complete"), 0, 1000),
      stages_with_target: classInt(classGet(syl, "stages_with_target"), 0, 1000),
      modules: (Array.isArray(mods) ? mods.slice(0, CLASS_LIMITS.modules) : []).map(function (m) {
        return {
          domain: classText(classGet(m, "domain"), 60),
          mastered: classInt(classGet(m, "mastered"), 0, 100000),
          seen: classInt(classGet(m, "seen"), 0, 100000),
          total: classInt(classGet(m, "total"), 0, 100000),
          core: trio(classGet(m, "core"), 3), redflag: trio(classGet(m, "redflag"), 3),
          extended: trio(classGet(m, "extended"), 2)
        };
      }).filter(function (m) { return m.domain; })
    };
  }
  return clean;
}

/* Who a report belongs to: student id when given, else the name. */
function classStudentKey(rep) {
  var sid = (rep.student.student_id || "").toLowerCase();
  return sid ? "id:" + sid : "name:" + (rep.student.name || "").toLowerCase().replace(/\s+/g, " ");
}

/* Import any number of parsed report files. Returns
   { added, updated, older, rejected: [{ index, reason }] }. */
function classImportReports(files, opts) {
  opts = opts || {};
  var out = { added: 0, updated: 0, older: 0, rejected: [] };
  var reports = classReportsLoad();
  var taught = Object.create(null);
  classesTaught().forEach(function (c) { taught[c.id] = c; });

  (files || []).forEach(function (f, idx) {
    if (classFileKind(f) !== "report") { out.rejected.push({ index: idx, reason: "not a student report file" }); return; }
    if (classInt(classGet(f, "format_version"), 0, 999) > CLASS_FORMAT_VERSION) {
      out.rejected.push({ index: idx, reason: "made by a newer Entopic" }); return;
    }
    var rep = classCleanReport(f);
    /* From an online class the server, not the file, says who sent it: the
       row is keyed to the student's account, so two students who type the
       same name cannot overwrite each other. */
    var who = Array.isArray(opts.identity) ? opts.identity[idx] : null;
    if (who && who.key) {
      rep.student = { name: classText(who.name) || rep.student.name, student_id: classText(who.student_id, 40) };
      rep.online = true;
    }
    if (!rep.class_id || !taught[rep.class_id]) {
      out.rejected.push({ index: idx, reason: "for a class you don't run on this device" + (rep.class_name ? " (" + rep.class_name + ")" : "") });
      return;
    }
    if (!rep.student.name && !rep.student.student_id) { out.rejected.push({ index: idx, reason: "has no student name" }); return; }
    if (!rep.generated_at) { out.rejected.push({ index: idx, reason: "has no date" }); return; }
    rep.intact = classGet(f, "checksum") === classChecksum(f);
    rep.imported_at = new Date().toISOString();
    rep.key = (who && who.key) ? classText(who.key, 80) : classStudentKey(rep);

    var at = -1;
    for (var i = 0; i < reports.length; i++) {
      if (reports[i].class_id === rep.class_id && reports[i].key === rep.key) { at = i; break; }
    }
    if (at < 0) {
      if (reports.filter(function (r) { return r.class_id === rep.class_id; }).length >= CLASS_LIMITS.reportsPerClass) {
        out.rejected.push({ index: idx, reason: "the class already holds the maximum number of students" }); return;
      }
      reports.push(rep); out.added++;
    } else if (rep.generated_at >= reports[at].generated_at) {
      reports[at] = rep; out.updated++;
    } else {
      out.older++;   /* an older report never overwrites a newer one */
    }
  });
  if (out.added || out.updated) classReportsSave(reports);
  if (typeof logAudit === "function" && (out.added || out.updated)) {
    logAudit("class_reports_imported", (out.added + out.updated) + " student report(s)", {});
  }
  return out;
}

function classRemoveReport(classId0, key) {
  classReportsSave(classReportsLoad().filter(function (r) { return !(r.class_id === classId0 && r.key === key); }));
}

/* The gradebook for one class: one row per student, one column per
   assignment, plus syllabus mastery. Descriptive, not a grade: it reports
   what was done, and leaves marking to the tutor. */
function classGradebook(id) {
  var c = classFind(id);
  if (!c) return null;
  var asg = classAssignments(id);
  var reps = classReportsLoad().filter(function (r) { return r.class_id === id; });
  reps.sort(function (a, b) { return (a.student.name || "").localeCompare(b.student.name || ""); });
  var kbv = (typeof KB_VERSION !== "undefined") ? KB_VERSION : "";
  var rows = reps.map(function (r) {
    var byId = Object.create(null);
    r.assignments.forEach(function (a) { byId[a.id] = a; });
    var cells = asg.map(function (a) {
      var x = byId[a.id];
      return x ? { done: x.done, target: x.target, accuracy: x.accuracy, attempts: x.attempts,
        complete: x.complete, overdue: x.overdue } : null;
    });
    var completeCount = cells.filter(function (x) { return x && x.complete; }).length;
    return {
      key: r.key, name: r.student.name, student_id: r.student.student_id, online: !!r.online,
      generated_at: r.generated_at, intact: !!r.intact,
      kb_differs: !!(r.kb_version && kbv && r.kb_version !== kbv),
      stale_class: (r.class_revision || 1) < (c.revision || 1),
      cells: cells, complete: completeCount,
      mastered: r.syllabus ? r.syllabus.mastered : null,
      syllabus_total: r.syllabus ? r.syllabus.total : null,
      stages: r.syllabus ? [r.syllabus.stages_complete, r.syllabus.stages_with_target] : null,
      attempts: r.totals.sim_attempts
    };
  });
  /* Class-level summary per assignment. */
  var summary = asg.map(function (a, j) {
    var withRow = rows.filter(function (r) { return r.cells[j]; });
    return {
      id: a.id, title: a.title, due: a.due || "",
      reported: withRow.length,
      complete: withRow.filter(function (r) { return r.cells[j].complete; }).length,
      overdue: withRow.filter(function (r) { return r.cells[j].overdue; }).length
    };
  });
  return { cls: c, assignments: asg, rows: rows, summary: summary };
}

/* CSV cell, with spreadsheet-formula neutralising: a cell beginning with
   = + - @ (or a tab/CR) is executed by Excel and Sheets. Student names come
   from files students wrote, so this matters. */
function classCsvCell(v) {
  var s = (v === null || v === undefined) ? "" : String(v);
  if (/^[=+\-@\t\r]/.test(s)) s = "'" + s;
  return /[",\r\n]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s;
}

/* opts.pseudonymise: replace names and ids with "Student 1…n", for sharing
   with a colleague or for education research. Pseudonymised, NOT anonymous:
   in a small class the pattern of results can still point to a person. */
function classGradebookCsv(id, opts) {
  opts = opts || {};
  var gb = classGradebook(id);
  if (!gb) return "";
  var head = opts.pseudonymise ? ["Student"] : ["Student", "Student ID"];
  head = head.concat(["Report date", "File intact"]);
  gb.assignments.forEach(function (a) {
    head.push(a.title + " (done/target)");
    head.push(a.title + " (% correct)");
  });
  head = head.concat(["Assignments complete", "Syllabus mastered", "Syllabus total", "Stages complete"]);
  var lines = [head.map(classCsvCell).join(",")];
  gb.rows.forEach(function (r, i) {
    var row = opts.pseudonymise ? ["Student " + (i + 1)] : [r.name, r.student_id];
    row = row.concat([String(r.generated_at).slice(0, 10), r.intact ? "yes" : "EDITED"]);
    r.cells.forEach(function (x) {
      row.push(x ? (x.done + "/" + x.target) : "no report");
      row.push(x && x.attempts ? x.accuracy : "");
    });
    row = row.concat([r.complete + "/" + gb.assignments.length,
      r.mastered === null ? "" : r.mastered, r.syllabus_total === null ? "" : r.syllabus_total,
      r.stages ? r.stages[0] + "/" + r.stages[1] : ""]);
    lines.push(row.map(classCsvCell).join(","));
  });
  return lines.join("\r\n");
}

/* Safe file name piece. */
function classFileSlug(s) {
  return String(s || "class").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 40) || "class";
}

if (typeof module !== "undefined" && module.exports) {
  module.exports = {
    CLASS_FILE_FORMAT: CLASS_FILE_FORMAT, CLASS_REPORT_FORMAT: CLASS_REPORT_FORMAT, CLASS_LIMITS: CLASS_LIMITS,
    classCreate: classCreate, classUpdate: classUpdate, classDelete: classDelete, classFind: classFind,
    classesLoad: classesLoad, classesTaught: classesTaught, classesJoined: classesJoined,
    classAssignments: classAssignments, classBuildFile: classBuildFile, classParseText: classParseText,
    classFileKind: classFileKind, classJoin: classJoin, classLeave: classLeave,
    classBuildReport: classBuildReport, classImportReports: classImportReports,
    classRemoveReport: classRemoveReport, classGradebook: classGradebook,
    classGradebookCsv: classGradebookCsv, classChecksum: classChecksum, classCsvCell: classCsvCell,
    classCleanAssignment: classCleanAssignment, classFileSlug: classFileSlug,
    classReportsLoad: classReportsLoad, classSetOnline: classSetOnline,
    classCleanOnlineOffer: classCleanOnlineOffer,
    _reset: function () { _classMem = { classes: [], class_reports: [] }; }
  };
}
