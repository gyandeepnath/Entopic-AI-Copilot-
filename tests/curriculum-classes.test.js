/* ═══════════════════════════════════════════════════════════════ */
/* CURRICULUM + CLASSES — teaching at the scale of a cohort          */
/*                                                                  */
/* What must hold:                                                   */
/*   1. The syllabus is DERIVED from the knowledge base and adds no  */
/*      clinical content: every condition in it is a KB condition,   */
/*      each appears once, and red flags are the KB's own urgent set. */
/*   2. A class file round-trips tutor → student → report → tutor,    */
/*      and the gradebook reflects what the student actually did.    */
/*   3. Every incoming file is untrusted: wrong formats, prototype    */
/*      pollution, oversized values and edited files are refused,    */
/*      clamped or flagged — never trusted.                          */
/*   4. CSV export cannot carry a spreadsheet formula, and the        */
/*      pseudonymised export carries no names or ids.                 */
/* ═══════════════════════════════════════════════════════════════ */
"use strict";

const test = require("node:test");
const assert = require("node:assert");
const fs = require("fs");
const path = require("path");
const vm = require("vm");
const { createEngine } = require("../tools/lib/load-engine");

const eng = createEngine();
vm.runInContext(`
  var __ls = {};
  globalThis.localStorage = {
    getItem: function (k) { return Object.prototype.hasOwnProperty.call(__ls, k) ? __ls[k] : null; },
    setItem: function (k, v) { __ls[k] = String(v); },
    removeItem: function (k) { delete __ls[k]; },
    clear: function () { __ls = {}; }
  };
  globalThis.CU = { username: "tutor1", name: "Dr Tutor", role: "faculty" };
  globalThis.toast = function () {};
  globalThis.logAudit = function () {};
  globalThis.V = blankVisit();
  globalThis.P = blankPatient();
`, eng.context);
[
  "knowledge/common-conditions.js",
  "knowledge/condition-info.js",
  "js/simulation-progress.js",
  "js/simulation.js",
  "js/osce.js",
  "js/assignments.js",
  "js/curriculum.js",
  "js/class-pack.js"
].forEach((f) => {
  vm.runInContext(fs.readFileSync(path.resolve(__dirname, "..", f), "utf8"), eng.context, { filename: f });
});
const run = (src) => vm.runInContext(src, eng.context);
const json = (expr) => JSON.parse(run("JSON.stringify(" + expr + ")"));
function reset() {
  run(`localStorage.clear(); _classMem = { classes: [], class_reports: [] };
       CU = { username: "tutor1", name: "Dr Tutor", role: "faculty" };`);
}

/* ── 1. The syllabus ─────────────────────────────────────────── */

test("syllabus: every condition with findings is placed once, and nothing else", () => {
  const r = json(`(function(){
    var c = curriculumBuild(KNOWLEDGE_ALL, KB_COMMON_SET, {});
    var names = {}, dup = [], foreign = [];
    var byName = {}; KNOWLEDGE_ALL.forEach(function(k){ byName[k.name] = k; });
    c.modules.forEach(function(m){ ["core","redflag","extended"].forEach(function(s){
      m.stages[s].forEach(function(n){ if (names[n]) dup.push(n); names[n] = 1; if (!byName[n]) foreign.push(n); });
    }); });
    var eligible = KNOWLEDGE_ALL.filter(function(k){ return k.req && k.req.length; }).length;
    return { placed: Object.keys(names).length, eligible: eligible, total: c.total, dup: dup, foreign: foreign,
             modules: c.modules.map(function(m){ return m.domain; }) };
  })()`);
  assert.deepStrictEqual(r.dup, [], "a condition sits in two places");
  assert.deepStrictEqual(r.foreign, [], "the syllabus invented a condition");
  assert.strictEqual(r.placed, r.eligible);
  assert.strictEqual(r.total, r.eligible);
  assert.strictEqual(r.modules[0], "Refractive", "teaching order starts with refraction");
});

test("syllabus: red flags are exactly the KB's urgent conditions; core is common and not urgent", () => {
  const r = json(`(function(){
    var c = curriculumBuild(KNOWLEDGE_ALL, KB_COMMON_SET, {});
    var byName = {}; KNOWLEDGE_ALL.forEach(function(k){ byName[k.name] = k; });
    var bad = [];
    c.modules.forEach(function(m){
      m.stages.redflag.forEach(function(n){ if (!byName[n].urgent) bad.push("redflag:" + n); });
      m.stages.core.forEach(function(n){ if (byName[n].urgent || !KB_COMMON_SET[n]) bad.push("core:" + n); });
      m.stages.extended.forEach(function(n){ if (byName[n].urgent || KB_COMMON_SET[n]) bad.push("ext:" + n); });
    });
    return bad;
  })()`);
  assert.deepStrictEqual(r, []);
});

test("syllabus: reviewed-only mode keeps only clinician-verified conditions", () => {
  const r = json(`(function(){
    var kb = KNOWLEDGE_ALL.slice(0, 40).map(function(k, i){
      var c = Object.assign({}, k); c.review_status = i < 5 ? "VERIFIED_BY_CLINICIAN" : "NEEDS_CLINICAL_REVIEW"; return c; });
    var all = curriculumBuild(kb, KB_COMMON_SET, {});
    var rev = curriculumBuild(kb, KB_COMMON_SET, { reviewedOnly: true });
    return { all: all.total, allReviewed: all.reviewed, rev: rev.total };
  })()`);
  assert.ok(r.all > r.rev);
  assert.ok(r.rev <= 5);
  assert.strictEqual(r.allReviewed, r.rev);
});

test("syllabus: progress counts mastery per stage and the next step starts with core", () => {
  reset();
  const r = json(`(function(){
    var c = curriculumBuild(KNOWLEDGE_ALL, KB_COMMON_SET, {});
    var empty = curriculumProgress(c, { conditions: {} });
    var first = curriculumNext(c, empty);
    var m = curriculumModule(c, first.module);
    var cond = {};
    m.stages.core.forEach(function(n){ cond[n] = { attempts: 3, correct: 3 }; });
    var p = curriculumProgress(c, { conditions: cond });
    var after = curriculumNext(c, p);
    var pm = p.modules.filter(function(x){ return x.id === first.module; })[0];
    var pick = curriculumPickCondition(c, first.module, "core", { conditions: {} }, function(){ return 0; });
    return { first: first, coreComplete: pm.stages.core.complete, corePct: pm.stages.core.pct,
             after: after, mastered: p.mastered, coreN: m.stages.core.length, pick: pick,
             inCore: m.stages.core.indexOf(pick) >= 0, emptyMastered: empty.mastered };
  })()`);
  assert.strictEqual(r.first.stage, "core");
  assert.strictEqual(r.emptyMastered, 0);
  assert.strictEqual(r.coreComplete, true);
  assert.strictEqual(r.corePct, 100);
  assert.strictEqual(r.mastered, r.coreN);
  assert.ok(r.inCore, "a case for the core stage must come from the core stage");
  assert.notDeepStrictEqual(r.after, r.first, "finishing a stage moves the next step on");
});

test("syllabus: hostile progress cannot pollute or crash it", () => {
  const r = json(`(function(){
    var c = curriculumBuild(KNOWLEDGE_ALL, KB_COMMON_SET, {});
    var cond = JSON.parse('{"__proto__": {"attempts": 99, "correct": 99}, "constructor": {"attempts": 5, "correct": 5}}');
    var p = curriculumProgress(c, { conditions: cond });
    return { mastered: p.mastered, polluted: ({}).attempts === 99 };
  })()`);
  assert.strictEqual(r.mastered, 0);
  assert.strictEqual(r.polluted, false);
});

/* ── 2. Class round trip ─────────────────────────────────────── */

function tutorMakesClass() {
  return json(`(function(){
    var cls = classCreate({ name: "Optometry Y2 Clinic", code: "OPT201", institution: "Test University", term: "Spring" });
    assignCreate({ title: "Common anterior", mode: "simulation", tier: "standard", scope: "common", count: 2, due: "2099-01-01", class_id: cls.id });
    assignCreate({ title: "Not for the class", mode: "simulation", count: 3 });
    return { cls: cls, file: classBuildFile(cls.id) };
  })()`);
}

test("class: the class file carries only the class's assignments, with a matching fingerprint", () => {
  reset();
  const { cls, file } = tutorMakesClass();
  assert.strictEqual(file.format, "entopic-class");
  assert.strictEqual(file.class.name, "Optometry Y2 Clinic");
  assert.strictEqual(file.assignments.length, 1);
  assert.strictEqual(file.assignments[0].title, "Common anterior");
  assert.strictEqual(file.checksum, json(`classChecksum(${JSON.stringify(file)})`));
  assert.ok(!("assignedTo" in file.assignments[0]), "a tutor's device usernames do not travel");
  assert.strictEqual(cls.kind, "taught");
});

test("class: tutor → student → report → tutor gradebook round trip", () => {
  reset();
  const { cls, file } = tutorMakesClass();
  /* Move to the "student's device": a fresh store. */
  run(`localStorage.clear(); _classMem = { classes: [], class_reports: [] }; CU = { username: "stu", role: "student" };`);
  const join = json(`classJoin(${JSON.stringify(file)}, { name: "Asha Rao", student_id: "S001" })`);
  assert.strictEqual(join.ok, true, join.error);
  assert.strictEqual(join.added, 1);
  assert.deepStrictEqual(join.warnings, []);
  const asg = json(`assignForUser("stu")`);
  assert.strictEqual(asg.length, 1);
  assert.strictEqual(asg[0].id, file.assignments[0].id, "the tutor's id is kept so the gradebook lines up");
  /* The student does the work. */
  run(`assignRecord(${JSON.stringify(file.assignments[0].id)}, { condition: "A", correct: true });
       assignRecord(${JSON.stringify(file.assignments[0].id)}, { condition: "B", correct: false });`);
  const rep = json(`classBuildReport(${JSON.stringify(cls.id)}, { conditions: {}, attempts: 2, correct: 1 })`);
  assert.strictEqual(rep.format, "entopic-class-report");
  assert.strictEqual(rep.simulated_only, true);
  assert.strictEqual(rep.student.name, "Asha Rao");
  assert.strictEqual(rep.assignments[0].attempts, 2);
  assert.ok(rep.syllabus && rep.syllabus.modules.length >= 9);

  /* Back to the tutor's device. */
  run(`localStorage.clear(); _classMem = { classes: [], class_reports: [] }; CU = { username: "tutor1", role: "faculty" };`);
  run(`(function(){ var l = classesLoad(); l.push(${JSON.stringify(cls)}); classesSave(l);
       var a = ${JSON.stringify(file.assignments[0])}; a.class_id = ${JSON.stringify(cls.id)}; a.active = true; assignSave([a]); })()`);
  const imp = json(`classImportReports([${JSON.stringify(rep)}])`);
  assert.strictEqual(imp.added, 1, JSON.stringify(imp));
  const gb = json(`classGradebook(${JSON.stringify(cls.id)})`);
  assert.strictEqual(gb.rows.length, 1);
  assert.strictEqual(gb.rows[0].name, "Asha Rao");
  assert.strictEqual(gb.rows[0].intact, true);
  assert.strictEqual(gb.rows[0].cells[0].attempts, 2);
  assert.strictEqual(gb.summary[0].reported, 1);
});

test("class: re-importing a newer class file updates work; withdrawn work is deactivated, not deleted", () => {
  reset();
  const { cls, file } = tutorMakesClass();
  run(`localStorage.clear(); _classMem = { classes: [], class_reports: [] }; CU = { username: "stu", role: "student" };`);
  json(`classJoin(${JSON.stringify(file)}, { name: "Asha", student_id: "S1" })`);
  const v2 = Object.assign({}, file, { revision: 2, assignments: [{ id: "asNEW1", title: "Retina", count: 3 }] });
  delete v2.checksum;
  const r = json(`classJoin(${JSON.stringify(v2)}, { name: "Asha", student_id: "S1" })`);
  assert.strictEqual(r.ok, true);
  assert.strictEqual(r.added, 1);
  assert.strictEqual(r.removed, 1);
  assert.ok(r.warnings.some((w) => /changed after/.test(w)), "an unfingerprinted file is flagged");
  const all = json(`assignLoad()`);
  assert.strictEqual(all.length, 2, "withdrawn work stays as a record");
  assert.strictEqual(json(`assignForUser("stu")`).length, 1);
  /* An older copy never rolls the class back. */
  const back = json(`classJoin(${JSON.stringify(file)}, { name: "Asha", student_id: "S1" })`);
  assert.strictEqual(back.ok, false);
  assert.match(back.error, /newer copy/);
  void cls;
});

test("class: a tutor cannot join their own class, and a name is required", () => {
  reset();
  const { file } = tutorMakesClass();
  assert.match(json(`classJoin(${JSON.stringify(file)}, { name: "Me" })`).error, /run this class/);
  run(`localStorage.clear(); _classMem = { classes: [], class_reports: [] };`);
  assert.match(json(`classJoin(${JSON.stringify(file)}, { name: "  " })`).error, /Enter your name/);
});

/* ── 3. Untrusted input ──────────────────────────────────────── */

test("files: wrong formats, bad JSON, oversized and newer-version files are refused", () => {
  reset();
  assert.strictEqual(json(`classParseText("not json")`).ok, false);
  assert.strictEqual(json(`classParseText("[1,2]")`).ok, false);
  assert.strictEqual(json(`classParseText(new Array(600 * 1024).join("x"))`).ok, false);
  assert.strictEqual(json(`classJoin({ format: "entopic-class-report" }, { name: "x" })`).ok, false);
  assert.match(json(`classJoin({ format: "entopic-class", format_version: 9, class: { id: "clx1" } }, { name: "x" })`).error, /newer Entopic/);
  const imp = json(`classImportReports([{ format: "entopic-class" }, { format: "entopic-class-report", class_id: "clnope", student: { name: "x" }, generated_at: "2026-01-01" }])`);
  assert.strictEqual(imp.rejected.length, 2);
  assert.strictEqual(imp.added, 0);
});

test("files: prototype pollution and hostile values in a class file go nowhere", () => {
  reset();
  const hostile = '{"format":"entopic-class","format_version":1,"__proto__":{"polluted":1},' +
    '"class":{"id":"clEVIL1","name":"<img src=x onerror=alert(1)>\\u0000","__proto__":{"polluted":2}},' +
    '"assignments":[{"id":"asX1","title":"T","mode":"rm -rf","tier":"god","scope":"x","count":1e9,"due":"tomorrow","constructor":{"x":1}},' +
    '{"id":"../../etc","title":"bad id"}, null, 5]}';
  const r = json(`(function(){ var f = JSON.parse(${JSON.stringify(hostile)});
    var res = classJoin(f, { name: "Stu" });
    return { res: res, polluted: ({}).polluted !== undefined, a: assignLoad() }; })()`);
  assert.strictEqual(r.polluted, false);
  assert.strictEqual(r.res.ok, true);
  assert.strictEqual(r.a.length, 1, "only the well-formed assignment survives");
  assert.strictEqual(r.a[0].mode, "simulation");
  assert.strictEqual(r.a[0].tier, "standard");
  assert.strictEqual(r.a[0].scope, "common");
  assert.strictEqual(r.a[0].count, 200);
  assert.strictEqual(r.a[0].due, "");
  assert.ok(!/\u0000/.test(r.res.cls.name), "control characters are stripped");
});

test("files: a report edited after export is flagged; an older report never replaces a newer one", () => {
  reset();
  const { cls } = tutorMakesClass();
  const base = { format: "entopic-class-report", format_version: 1, class_id: cls.id, class_name: cls.name,
    student: { name: "Ravi", student_id: "S9" }, generated_at: "2026-12-10T10:00:00.000Z",
    totals: { sim_attempts: 4, sim_correct: 2 }, assignments: [], syllabus: null };
  const signed = json(`(function(){ var r = ${JSON.stringify(base)}; r.checksum = classChecksum(r); return r; })()`);
  const tampered = Object.assign({}, signed, { totals: { sim_attempts: 400, sim_correct: 400 } });
  const older = json(`(function(){ var r = ${JSON.stringify(Object.assign({}, base, { generated_at: "2026-12-01T00:00:00.000Z" }))}; r.checksum = classChecksum(r); return r; })()`);
  json(`classImportReports([${JSON.stringify(signed)}])`);
  assert.strictEqual(json(`classGradebook(${JSON.stringify(cls.id)})`).rows[0].intact, true);
  const r2 = json(`classImportReports([${JSON.stringify(tampered)}, ${JSON.stringify(older)}])`);
  assert.strictEqual(r2.updated, 1);
  assert.strictEqual(r2.older, 1);
  const row = json(`classGradebook(${JSON.stringify(cls.id)})`).rows[0];
  assert.strictEqual(row.intact, false, "the edited report must show as edited");
  assert.strictEqual(row.attempts, 400);
});

test("files: report values are clamped (done cannot exceed target, percentages stay 0–100)", () => {
  reset();
  const { cls, file } = tutorMakesClass();
  const rep = { format: "entopic-class-report", format_version: 1, class_id: cls.id,
    student: { name: "X" }, generated_at: "2026-12-10T00:00:00Z",
    assignments: [{ id: file.assignments[0].id, done: 999, target: 2, accuracy: 5000, attempts: -4 }] };
  json(`classImportReports([${JSON.stringify(rep)}])`);
  const cell = json(`classGradebook(${JSON.stringify(cls.id)})`).rows[0].cells[0];
  assert.strictEqual(cell.done, 2);
  assert.strictEqual(cell.accuracy, 100);
  assert.strictEqual(cell.attempts, 0);
});

/* ── 4. CSV ──────────────────────────────────────────────────── */

test("csv: formula injection is neutralised and pseudonymised export drops names and ids", () => {
  reset();
  const { cls } = tutorMakesClass();
  const rep = { format: "entopic-class-report", format_version: 1, class_id: cls.id,
    student: { name: "=HYPERLINK(\"http://x\")", student_id: "+S77" }, generated_at: "2026-12-10T00:00:00Z", assignments: [] };
  json(`classImportReports([${JSON.stringify(rep)}])`);
  const csv = run(`classGradebookCsv(${JSON.stringify(cls.id)})`);
  assert.ok(!/(^|,)=HYPERLINK/m.test(csv), "a cell must not start with =");
  assert.ok(/'=HYPERLINK/.test(csv));
  assert.ok(/'\+S77/.test(csv));
  const anon = run(`classGradebookCsv(${JSON.stringify(cls.id)}, { pseudonymise: true })`);
  assert.ok(!/HYPERLINK|S77/.test(anon));
  assert.ok(/Student 1/.test(anon));
});

test("classes: the stores are declared, backed up and restored by merging", () => {
  const cls = require("../js/data-classification.js");
  for (const k of ["classes", "class_reports"]) {
    assert.ok(cls.DATA_STORES[k], k + " must be declared");
    assert.strictEqual(cls.DATA_STORES[k].backup, true);
    assert.strictEqual(cls.DATA_STORES[k].shape, "array");
  }
  const backup = fs.readFileSync(path.resolve(__dirname, "..", "js/storage-backup.js"), "utf8");
  assert.ok(/data\.classes/.test(backup) && /data\.class_reports/.test(backup));
});

test("classes: no code path reads patient or visit storage", () => {
  const src = fs.readFileSync(path.resolve(__dirname, "..", "js/class-pack.js"), "utf8")
    .replace(/\/\*[\s\S]*?\*\//g, "");
  assert.ok(!/loadStore\(\s*["'](patients|visits|visit_index|research_corpus)/.test(src));
  assert.ok(!/\b(PATIENTS|getPatients|visitLoad|loadVisits)\b/.test(src));
});
