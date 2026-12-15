/* ═══════════════════════════════════════════════════════════════ */
/* ONLINE CLASSES — the client side of db/migrations/007            */
/*                                                                  */
/* The server's rules are tested against real Postgres by           */
/* tools/db/verify-migrations.js. These tests check what the app     */
/* SENDS and how it treats what comes BACK, with the network         */
/* replaced by a recorder:                                           */
/*   1. Publishing sends the class work and nothing else.            */
/*   2. Joining by code adopts the class and links it to the server. */
/*   3. Progress and claims leave the device without any visit id or */
/*      patient reference.                                          */
/*   4. Decisions only ever move a claim from pending to signed.     */
/*   5. Server reports are keyed to the student's account, and a     */
/*      report naming another class is refused.                     */
/*   6. A class file's server offer never changes a device that     */
/*      already uses another project.                               */
/* ═══════════════════════════════════════════════════════════════ */
"use strict";

const test = require("node:test");
const assert = require("node:assert");
const fs = require("fs");
const path = require("path");
const vm = require("vm");
const { createEngine } = require("../tools/lib/load-engine");

const URL_A = "https://abcdefghij.supabase.co";
const KEY = "anon-key-for-tests-0123456789";

const eng = createEngine();
vm.runInContext(`
  var __ls = {};
  globalThis.localStorage = {
    getItem: function (k) { return Object.prototype.hasOwnProperty.call(__ls, k) ? __ls[k] : null; },
    setItem: function (k, v) { __ls[k] = String(v); },
    removeItem: function (k) { delete __ls[k]; },
    clear: function () { __ls = {}; }
  };
  var __store = {};
  globalThis.loadStore = function (k, d) { return Object.prototype.hasOwnProperty.call(__store, k) ? JSON.parse(__store[k]) : d; };
  globalThis.saveStore = function (k, v) { __store[k] = JSON.stringify(v); return true; };
  globalThis.CU = { username: "tutor1", name: "Dr Tutor", role: "faculty" };
  globalThis.toast = function () {};
  globalThis.logAudit = function () {};
  globalThis.V = blankVisit();
  globalThis.P = blankPatient();
  /* The cloud layer, replaced by a recorder. */
  globalThis.CLOUD_CONFIG = { url: "", anonKey: "" };
  globalThis.CLOUD = { session: null };
  globalThis.cloudConfigured = function () { return !!CLOUD_CONFIG.url; };
  globalThis.cloudEnabled = function () { return !!CLOUD_CONFIG.url; };
  globalThis.configureCloud = function (u, k) { CLOUD_CONFIG.url = u; CLOUD_CONFIG.anonKey = k; return true; };
  var __calls = [], __replies = [];
  globalThis.cloudApi = function (p, o, cb) {
    __calls.push({ path: p, opts: JSON.parse(JSON.stringify(o || {})) });
    var r = __replies.shift() || [null, [], 200];
    cb(r[0] ? new Error(r[0]) : null, r[1], r[2] || 200);
  };
`, eng.context);
[
  "knowledge/common-conditions.js",
  "knowledge/condition-info.js",
  "js/simulation-progress.js",
  "js/simulation.js",
  "js/osce.js",
  "js/assignments.js",
  "js/curriculum.js",
  "js/class-pack.js",
  "js/competency.js",
  "js/class-cloud.js"
].forEach((f) => {
  vm.runInContext(fs.readFileSync(path.resolve(__dirname, "..", f), "utf8"), eng.context, { filename: f });
});
const run = (src) => vm.runInContext(src, eng.context);
const json = (expr) => JSON.parse(run("JSON.stringify(" + expr + ")"));
const calls = () => json("__calls");
function reset(opts) {
  opts = opts || {};
  run(`localStorage.clear(); __store = {}; __calls = []; __replies = [];
       _classMem = { classes: [], class_reports: [] };
       CU = { username: "tutor1", name: "Dr Tutor", role: "faculty" };
       EDU.autoAt = 0;
       CLOUD_CONFIG.url = ${JSON.stringify(opts.server === false ? "" : URL_A)};
       CLOUD_CONFIG.anonKey = ${JSON.stringify(opts.server === false ? "" : KEY)};
       CLOUD.session = ${opts.signedIn === false ? "null" : '{ access_token: "t", user_id: "11111111-1111-1111-1111-111111111111" }'};`);
}
function reply(err, data) { run("__replies.push(" + JSON.stringify([err, data, 200]) + ")"); }

function makeTaughtClass() {
  return json(`classCreate({ name: "Optometry Year 2" })`);
}

test("eduState tells no server, signed out and ready apart", () => {
  reset({ server: false, signedIn: false });
  assert.strictEqual(run("eduState()"), "noserver");
  reset({ signedIn: false });
  assert.strictEqual(run("eduState()"), "signedout");
  reset();
  assert.strictEqual(run("eduState()"), "ready");
  /* A class needs an account, not a clinic. */
  assert.strictEqual(run("eduReady()"), true);
});

test("publishing sends the class work, and records the server's code", () => {
  reset();
  const c = makeTaughtClass();
  reply(null, [{ id: "srv-1", join_code: "ABCDEFGHJKMN", revision: 2 }]);
  let out = null;
  run(`eduPublish(${JSON.stringify(c.id)}, function (e, on) { __out = [e && e.message, on]; })`);
  out = json("__out");
  assert.strictEqual(out[0], null);
  const k = calls();
  assert.strictEqual(k.length, 1);
  assert.match(k[0].path, /^\/rest\/v1\/edu_classes\?on_conflict=owner,local_id/);
  assert.strictEqual(k[0].opts.method, "POST");
  const row = k[0].opts.body[0];
  assert.deepStrictEqual(Object.keys(row).sort(), ["local_id", "name", "pack", "revision"]);
  assert.strictEqual(row.local_id, c.id);
  assert.strictEqual(row.pack.format, run("CLASS_FILE_FORMAT"));
  assert.ok(!("online" in row.pack), "the pack sent to members carries no server offer");
  const after = json(`classFind(${JSON.stringify(c.id)})`);
  assert.strictEqual(after.online.server_id, "srv-1");
  assert.strictEqual(after.online.code, "ABCDEFGHJKMN");
  assert.strictEqual(run(`eduIsOnline(classFind(${JSON.stringify(c.id)}))`), true);
  assert.strictEqual(run(`eduNeedsRepublish(classFind(${JSON.stringify(c.id)}))`), false);
  /* The class file now carries the offer so offline students can go live. */
  const file = json(`classBuildFile(${JSON.stringify(c.id)})`);
  assert.deepStrictEqual(file.online, { url: URL_A, anon_key: KEY, code: "ABCDEFGHJKMN" });
});

test("a class is only online on the server it was published to", () => {
  reset();
  const c = makeTaughtClass();
  reply(null, [{ id: "srv-1", join_code: "ABCDEFGHJKMN", revision: 2 }]);
  run(`eduPublish(${JSON.stringify(c.id)}, function () {})`);
  run(`CLOUD_CONFIG.url = "https://otherproject1.supabase.co"`);
  assert.strictEqual(run(`eduIsOnline(classFind(${JSON.stringify(c.id)}))`), false);
});

test("publishing refuses without a session, and sends nothing", () => {
  reset({ signedIn: false });
  const c = makeTaughtClass();
  run(`eduPublish(${JSON.stringify(c.id)}, function (e) { __out = e && e.message; })`);
  assert.match(json("__out"), /Sign in/);
  assert.strictEqual(calls().length, 0);
});

/* A class file as a tutor's device would build it. */
function classFileFromTutor() {
  reset();
  const c = makeTaughtClass();
  return { id: c.id, file: json(`classBuildFile(${JSON.stringify(c.id)})`) };
}

test("joining by code adopts the class and links it to the server", () => {
  const { id, file } = classFileFromTutor();
  reset();
  run(`CU = { username: "stud1", name: "Asha", role: "student" }`);
  reply(null, { class_id: "srv-9", name: "Optometry Year 2", revision: 1, pack: file });
  reply(null, null); /* the first progress push */
  run(`eduJoinByCode("abcd-efgh-jkmn", { name: "Asha", student_id: "S-12" }, function (e, c) { __out = [e && e.message, c && c.id]; })`);
  const out = json("__out");
  assert.strictEqual(out[0], null);
  assert.strictEqual(out[1], id);
  const k = calls();
  assert.strictEqual(k[0].path, "/rest/v1/rpc/edu_join_class");
  assert.deepStrictEqual(k[0].opts.body, { p_code: "ABCDEFGHJKMN", p_name: "Asha", p_student_id: "S-12" });
  const cls = json(`classFind(${JSON.stringify(id)})`);
  assert.strictEqual(cls.kind, "joined");
  assert.strictEqual(cls.online.server_id, "srv-9");
  /* The progress report goes to the class it belongs to. */
  assert.match(k[1].path, /^\/rest\/v1\/edu_progress\?on_conflict=class_id,user_id/);
  assert.strictEqual(k[1].opts.body[0].class_id, "srv-9");
  assert.strictEqual(k[1].opts.body[0].report.class_id, id);
});

test("a wrong code says so plainly, and a short code never reaches the server", () => {
  reset();
  run(`eduJoinByCode("ABC", { name: "Asha" }, function (e) { __out = e && e.message; })`);
  assert.match(json("__out"), /12 letters/);
  assert.strictEqual(calls().length, 0);
  reply(null, null);
  run(`eduJoinByCode("ABCD-EFGH-JKMN", { name: "Asha" }, function (e) { __out = e && e.message; })`);
  assert.match(json("__out"), /does not match any class/);
});

function joinedStudent() {
  const { id, file } = classFileFromTutor();
  reset();
  run(`CU = { username: "stud1", name: "Asha", role: "student" }`);
  reply(null, { class_id: "srv-9", name: "Optometry Year 2", revision: 1, pack: file });
  reply(null, null);
  run(`eduJoinByCode("ABCDEFGHJKMN", { name: "Asha" }, function () {})`);
  run("__calls = []");
  return id;
}

test("claims leave the device without visit or patient references", () => {
  const id = joinedStudent();
  run(`competencyFrameworkSet({ name: "Test", version: "1", items: [{ id: "C1", label: "Cover test", domain: "Examination", level: "does" }] })`);
  const compId = "C1";
  json(`competencyClaim(${JSON.stringify(compId)}, { visit_id: "v-123", patient_ref: "MRN-555", reflection: "Did a cover test", simulated: false })`);
  assert.strictEqual(json(`eduUnsentClaims(${JSON.stringify(id)})`).length, 1);
  reply(null, null);
  run(`eduSendClaims(${JSON.stringify(id)}, function (e, n) { __out = [e && e.message, n]; })`);
  assert.deepStrictEqual(json("__out"), [null, 1]);
  const sent = calls()[0];
  assert.match(sent.path, /^\/rest\/v1\/edu_logbook\?on_conflict=class_id,student,id/);
  const row = sent.opts.body[0];
  const text = JSON.stringify(row);
  assert.ok(!/visit_id|patient_ref|v-123|MRN-555/.test(text), "no visit or patient reference: " + text);
  for (const k of ["status", "signed_by", "signed_at", "level_agreed", "supervisor_comment", "student"]) {
    assert.ok(!(k in row), "a student never sends " + k);
  }
  assert.strictEqual(row.class_id, "srv-9");
  /* Sent once: the claim is marked as sent to this class. */
  assert.strictEqual(json(`eduUnsentClaims(${JSON.stringify(id)})`).length, 0);
});

test("decisions only move a claim from pending to signed, never re-sign it", () => {
  const id = joinedStudent();
  run(`competencyFrameworkSet({ name: "Test", version: "1", items: [{ id: "C1", label: "Cover test", domain: "Examination", level: "does" }] })`);
  const compId = "C1";
  const a = json(`competencyClaim(${JSON.stringify(compId)}, {})`);
  const b = json(`competencyClaim(${JSON.stringify(compId)}, {})`);
  /* b is already accepted on this device by a local supervisor. */
  run(`(function () { var l = competencyLog(); l.forEach(function (x) { if (x.id === ${JSON.stringify(b.id)}) { x.status = "accepted"; x.signed_by = "local"; } }); competencyLogSave(l); })()`);
  const rows = [
    { id: a.id, status: "accepted", level_agreed: "does", supervisor_comment: "Seen on ward", signed_by: "22222222-2222-2222-2222-222222222222", signed_by_name: "Dr Rao", signed_at: "2026-12-15T06:00:00Z" },
    { id: b.id, status: "declined", signed_by: "x", signed_by_name: "Someone else" },
    { id: "unknown", status: "accepted" }
  ];
  const n = run(`eduApplyDecisions(${JSON.stringify(rows)}, classFind(${JSON.stringify(id)}))`);
  assert.strictEqual(n, 1);
  const log = json("competencyLog()");
  const A = log.find((x) => x.id === a.id), B = log.find((x) => x.id === b.id);
  assert.strictEqual(A.status, "accepted");
  assert.strictEqual(A.signed_by, "account:22222222-2222-2222-2222-222222222222");
  assert.strictEqual(A.signed_by_name, "Dr Rao");
  assert.match(A.signed_via, /^online class: /);
  assert.strictEqual(B.status, "accepted", "an already-signed claim is never overwritten");
  assert.strictEqual(B.signed_by, "local");
});

test("server reports are keyed to the student's account, and another class's report is refused", () => {
  reset();
  const c = makeTaughtClass();
  /* A report as a student's device sends it. Two students who typed the
     same name must stay two rows. */
  const report = { format: run("CLASS_REPORT_FORMAT"), format_version: 1, class_id: c.id, class_name: c.name,
    student: { name: "Asha" }, generated_at: "2026-12-15T05:00:00.000Z", assignments: [], syllabus: {} };
  const other = Object.assign({}, report, { class_id: "cl-not-this-one" });
  const members = [
    { user_id: "u-1", display_name: "Asha", student_id: "S1" },
    { user_id: "u-2", display_name: "Asha", student_id: "S2" }
  ];
  const progress = [
    { user_id: "u-1", report: report },
    { user_id: "u-2", report: report },
    { user_id: "u-3", report: other }
  ];
  const res = json(`eduImportProgress(${JSON.stringify(c.id)}, ${JSON.stringify(members)}, ${JSON.stringify(progress)})`);
  assert.strictEqual(res.added, 2);
  const book = json(`classReportsLoad()`).filter((r) => r.class_id === c.id);
  assert.deepStrictEqual(book.map((r) => r.key).sort(), ["uid:u-1", "uid:u-2"]);
  assert.ok(book.every((r) => r.online === true));
  assert.deepStrictEqual(book.map((r) => r.student.student_id).sort(), ["S1", "S2"]);
});

test("a class file's server offer never changes a device that uses another project", () => {
  reset({ server: false, signedIn: false });
  const offer = { url: URL_A, anon_key: KEY, code: "ABCDEFGHJKMN" };
  assert.strictEqual(run(`eduConnectFromOffer(${JSON.stringify(offer)})`), "configured");
  assert.strictEqual(run("CLOUD_CONFIG.url"), URL_A);
  assert.strictEqual(run(`eduConnectFromOffer(${JSON.stringify(offer)})`), "connected");
  run(`CLOUD_CONFIG.url = "https://otherproject1.supabase.co"`);
  assert.strictEqual(run(`eduConnectFromOffer(${JSON.stringify(offer)})`), "different");
  assert.strictEqual(run("CLOUD_CONFIG.url"), "https://otherproject1.supabase.co");
});

test("a doctored offer is refused", () => {
  reset({ server: false, signedIn: false });
  for (const bad of [
    { url: "http://abcdefghij.supabase.co", anon_key: KEY, code: "ABCDEFGHJKMN" },
    { url: "https://evil.example.com", anon_key: KEY, code: "ABCDEFGHJKMN" },
    { url: "https://abcdefghij.supabase.co.evil.com", anon_key: KEY, code: "ABCDEFGHJKMN" },
    { url: URL_A, anon_key: "short", code: "ABCDEFGHJKMN" },
    { url: URL_A, anon_key: KEY, code: "ABCDEFGHJKM0" }
  ]) {
    assert.strictEqual(run(`eduConnectFromOffer(${JSON.stringify(bad)})`), "invalid", JSON.stringify(bad));
  }
  assert.strictEqual(run("CLOUD_CONFIG.url"), "");
});

test("a joined class keeps the offer from its file until it goes live", () => {
  reset();
  const c = makeTaughtClass();
  reply(null, [{ id: "srv-1", join_code: "ABCDEFGHJKMN", revision: 2 }]);
  run(`eduPublish(${JSON.stringify(c.id)}, function () {})`);
  const file = json(`classBuildFile(${JSON.stringify(c.id)})`);
  reset({ server: false, signedIn: false });
  run(`CU = { username: "stud1", name: "Asha", role: "student" }`);
  assert.ok(run(`classJoin(${JSON.stringify(file)}, { name: "Asha" }).ok`));
  const joined = json(`classFind(${JSON.stringify(c.id)})`);
  assert.deepStrictEqual(joined.online_offer, { url: URL_A, anon_key: KEY, code: "ABCDEFGHJKMN" });
  assert.ok(!joined.online, "joining from a file does not by itself go online");
});

test("the sign-off call names a valid level or none, and the server stamps the signer", () => {
  reset();
  const c = makeTaughtClass();
  reply(null, [{ id: "srv-1", join_code: "ABCDEFGHJKMN", revision: 2 }]);
  run(`eduPublish(${JSON.stringify(c.id)}, function () {})`);
  run("__calls = []");
  reply(null, true);
  run(`eduSignClaim(${JSON.stringify(c.id)}, { student: "u-1", id: "cl1", competency_id: "x" }, "accepted", { level: "<script>", comment: "ok" }, function (e) { __out = e && e.message; })`);
  assert.strictEqual(json("__out"), null);
  const b = calls()[0].opts.body;
  assert.strictEqual(calls()[0].path, "/rest/v1/rpc/edu_sign_claim");
  assert.strictEqual(b.p_level, "");
  assert.ok(!("signed_by" in b) && !("signed_at" in b), "who signed and when are set by the server");
  reply(null, false);
  run(`eduSignClaim(${JSON.stringify(c.id)}, { student: "u-1", id: "cl1" }, "accepted", {}, function (e) { __out = e && e.message; })`);
  assert.match(json("__out"), /already signed/);
});

test("the screens load after the client and before the error boundary", () => {
  const html = fs.readFileSync(path.resolve(__dirname, "..", "index.html"), "utf8");
  const a = html.indexOf('src="js/class-ui.js"'), b = html.indexOf('src="js/class-cloud.js"'),
    c = html.indexOf('src="js/class-cloud-ui.js"'), d = html.indexOf('src="js/error-boundary.js"');
  assert.ok(a > 0 && a < b && b < c && c < d);
});
