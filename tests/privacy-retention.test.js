/* ═══════════════════════════════════════════════════════════════ */
/* PRIVACY NOTICE AND RECORD RETENTION  (DPDP Act 2023 draft work)  */
/*                                                                  */
/* js/privacy.js decides which patient records are past the clinic's */
/* retention period and lets an administrator erase them. Erasing   */
/* clinical records is the most dangerous thing this codebase does, */
/* so the tests that matter are the refusals:                       */
/*                                                                  */
/*   • nothing inside the period, on hold, still in progress, a     */
/*     practice exam, or without a usable date is ever "due";       */
/*   • a child's record is kept until N years after they turn 18;   */
/*   • erase refuses anything not due, and a mistyped name;         */
/*   • the notice never claims a cloud copy or an AI service the    */
/*     clinic has not turned on, and escapes everything it shows.   */
/* ═══════════════════════════════════════════════════════════════ */
"use strict";

const test = require("node:test");
const assert = require("node:assert");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");

const ROOT = path.resolve(__dirname, "..");
const read = (f) => fs.readFileSync(path.join(ROOT, f), "utf8");
/* Arrays made inside the vm belong to another realm; compare plain copies. */
const plain = (x) => JSON.parse(JSON.stringify(x));

const YEAR = 365.25 * 86400000;
const NOW = Date.parse("2026-12-15T00:00:00Z");
const yearsAgo = (y) => new Date(NOW - y * YEAR).toISOString();

function sandbox(state) {
  state = state || {};
  const stores = Object.assign({}, state.stores || {});
  const settings = Object.assign({}, state.settings || {});
  const ctx = {
    console: { log() {}, warn() {}, info() {}, error() {} },
    JSON, Math, String, Number, Array, Object, Date, RegExp, Error,
    parseInt, parseFloat, isNaN, isFinite, Boolean,
    module: { exports: {} },
    _audits: [], _deleted: [],
    CU: { name: "Dr Test", clinic: "Test Eye Clinic" },
    loadStore: (k, d) => (Object.prototype.hasOwnProperty.call(stores, k) ? JSON.parse(JSON.stringify(stores[k])) : d),
    saveStore: (k, v) => { stores[k] = JSON.parse(JSON.stringify(v)); return true; },
    loadSettings: () => JSON.parse(JSON.stringify(settings)),
    saveSettings: (s) => { Object.keys(settings).forEach((k) => delete settings[k]); Object.assign(settings, s); return true; },
    loadPatients: () => state.patients || [],
    loadVisits: () => state.visits || [],
    isAdmin: () => state.admin !== false,
    cloudConfigured: () => !!state.cloud,
    phiConsentGiven: () => !!state.cloud,
    llmAvailable: () => !!state.ai
  };
  ctx.logAudit = (a, d) => ctx._audits.push({ a, d });
  ctx._deletePatientNow = (id, label, note) => { ctx._deleted.push({ id, label, note }); return { ok: true, visits_deleted: 1 }; };
  ctx._stores = stores;
  ctx._settings = settings;
  vm.createContext(ctx);
  vm.runInContext(read("js/privacy.js"), ctx, { filename: "privacy.js" });
  return ctx;
}

const pt = (id, extra) => Object.assign({ id, mrn: "MRN-" + id, first_name: "Asha", last_name: id, created: yearsAgo(10) }, extra || {});
const visit = (pid, when, extra) => Object.assign({ id: "v-" + pid + "-" + when, patient_id: pid, date: when, status: "completed" }, extra || {});

/* ── Which records are due ── */

test("a record is due only once the period has passed since the LAST visit", () => {
  const c = sandbox();
  const patients = [pt("old"), pt("recent"), pt("revisited")];
  const visits = [
    visit("old", yearsAgo(5)),
    visit("recent", yearsAgo(1)),
    visit("revisited", yearsAgo(6)), visit("revisited", yearsAgo(0.5))
  ];
  const r = c.retentionReview({ years: 3, now: new Date(NOW).toISOString(), patients, visits, holds: {}, disposals: [] });
  assert.deepStrictEqual(plain(r.due.map((x) => x.patient_id)), ["old"]);
  assert.strictEqual(r.notYet, 2);
});

test("a child's record is kept until the period has run from their 18th birthday", () => {
  const c = sandbox();
  /* Born 12 years ago, last seen 5 years ago: adult in 6 years, so due in 9. */
  const patients = [pt("child", { dob: yearsAgo(12).slice(0, 10) })];
  const visits = [visit("child", yearsAgo(5))];
  const r = c.retentionReview({ years: 3, now: new Date(NOW).toISOString(), patients, visits, holds: {}, disposals: [] });
  assert.strictEqual(r.due.length, 0);
  assert.strictEqual(r.notYet, 1);

  /* Same child, looked at 10 years from now: due, and marked as the child rule. */
  const later = new Date(NOW + 10 * YEAR).toISOString();
  const r2 = c.retentionReview({ years: 3, now: later, patients, visits, holds: {}, disposals: [] });
  assert.strictEqual(r2.due.length, 1);
  assert.strictEqual(r2.due[0].minor_rule, true);
});

test("an age recorded at registration stands in for a missing date of birth", () => {
  const c = sandbox();
  const p = pt("kid", { age: "10", created: yearsAgo(6) });
  const adult = c.retentionAdulthoodAt(p);
  assert.ok(Math.abs(adult - (NOW + 2 * YEAR)) < 2 * 86400000, "turns 18 about two years from now");
});

test("records on hold, still in progress, practice exams and undated records are never due", () => {
  const c = sandbox();
  const patients = [
    pt("held"), pt("open"), pt("practice", { practice: true }), pt("nodate", { created: "" }), pt("due")
  ];
  const visits = [
    visit("held", yearsAgo(8)),
    visit("open", yearsAgo(8), { status: "in_progress" }),
    visit("practice", yearsAgo(8)),
    visit("due", yearsAgo(8))
  ];
  const holds = { held: { reason: "complaint open", by: "Dr Test", at: yearsAgo(0) } };
  const r = c.retentionReview({ years: 3, now: new Date(NOW).toISOString(), patients, visits, holds, disposals: [] });
  assert.deepStrictEqual(plain(r.due.map((x) => x.patient_id)), ["due"]);
  assert.deepStrictEqual(plain(r.held.map((x) => x.patient_id)), ["held"]);
  assert.strictEqual(r.inProgress, 1);
  assert.strictEqual(r.practice, 1);
  assert.deepStrictEqual(plain(r.unknown.map((x) => x.patient_id)), ["nodate"]);
});

test("the oldest due records come first", () => {
  const c = sandbox();
  const patients = [pt("b"), pt("a"), pt("c")];
  const visits = [visit("b", yearsAgo(5)), visit("a", yearsAgo(9)), visit("c", yearsAgo(4))];
  const r = c.retentionReview({ years: 3, now: new Date(NOW).toISOString(), patients, visits, holds: {}, disposals: [] });
  assert.deepStrictEqual(plain(r.due.map((x) => x.patient_id)), ["a", "b", "c"]);
});

test("a record erased earlier and brought back by a restore is flagged", () => {
  const c = sandbox();
  const patients = [pt("back")];
  const visits = [visit("back", yearsAgo(6))];
  const disposals = [{ patient_id: "back", disposed_at: yearsAgo(0.2) }];
  const r = c.retentionReview({ years: 3, now: new Date(NOW).toISOString(), patients, visits, holds: {}, disposals });
  assert.deepStrictEqual(plain(r.returned.map((x) => x.patient_id)), ["back"]);
});

/* ── The period itself ── */

test("the retention period refuses anything under 3 or over 30 whole years", () => {
  const c = sandbox();
  assert.strictEqual(c.retentionYears(), 3);
  assert.strictEqual(c.retentionSetYears(2), false);
  assert.strictEqual(c.retentionSetYears(3.5), false);
  assert.strictEqual(c.retentionSetYears(31), false);
  assert.strictEqual(c.retentionSetYears("abc"), false);
  assert.strictEqual(c.retentionSetYears(7), true);
  assert.strictEqual(c.retentionYears(), 7);
  assert.ok(c._audits.some((x) => x.a === "retention_period_changed"));
});

/* ── Erasing ── */

function dueState() {
  return {
    patients: [pt("due1"), pt("fresh")],
    visits: [visit("due1", yearsAgo(6)), visit("fresh", yearsAgo(1))]
  };
}

test("erase refuses a record that is not due", () => {
  const c = sandbox(dueState());
  const res = c.retentionErase("fresh", { typed: "Asha fresh", now: new Date(NOW).toISOString() });
  assert.strictEqual(res.ok, false);
  assert.strictEqual(c._deleted.length, 0);
});

test("erase refuses a mistyped name and does nothing", () => {
  const c = sandbox(dueState());
  const res = c.retentionErase("due1", { typed: "someone else", now: new Date(NOW).toISOString() });
  assert.strictEqual(res.ok, false);
  assert.strictEqual(c._deleted.length, 0);
  assert.strictEqual(c.retentionLoad().disposals.length, 0);
});

test("erase is for administrators only", () => {
  const c = sandbox(Object.assign(dueState(), { admin: false }));
  const res = c.retentionErase("due1", { typed: "Asha due1", now: new Date(NOW).toISOString() });
  assert.strictEqual(res.ok, false);
  assert.strictEqual(c._deleted.length, 0);
});

test("erase of a due record deletes it, says no snapshot was kept, and records the disposal without the name", () => {
  const c = sandbox(dueState());
  const res = c.retentionErase("due1", { typed: "asha due1", now: new Date(NOW).toISOString() });
  assert.strictEqual(res.ok, true);
  assert.strictEqual(c._deleted.length, 1);
  assert.match(c._deleted[0].note, /retention schedule/);
  assert.match(c._deleted[0].note, /no snapshot/);
  const d = c.retentionLoad().disposals;
  assert.strictEqual(d.length, 1);
  assert.strictEqual(d[0].patient_id, "due1");
  assert.strictEqual(d[0].mrn, "MRN-due1");
  assert.ok(!JSON.stringify(d).includes("Asha"), "the disposal record holds no name");
  assert.ok(c._audits.some((x) => x.a === "record_disposed"));
});

test("a hold takes a record off the due list until it is released", () => {
  const c = sandbox(dueState());
  const now = new Date(NOW).toISOString();
  assert.strictEqual(c.retentionHold("due1", ""), false, "a hold needs a reason");
  assert.strictEqual(c.retentionHold("due1", "claim pending"), true);
  assert.strictEqual(c.retentionReview({ now }).due.length, 0);
  assert.strictEqual(c.retentionErase("due1", { typed: "Asha due1", now }).ok, false);
  assert.strictEqual(c.retentionRelease("due1"), true);
  assert.strictEqual(c.retentionReview({ now }).due.length, 1);
});

/* ── The notice ── */

test("the notice mentions the cloud copy and the AI service only when they are on", () => {
  const off = sandbox();
  const textOff = JSON.stringify(off.privacyNoticeSections(off.privacyContext()));
  assert.ok(!/Supabase/.test(textOff));
  assert.ok(!/Anthropic/.test(textOff));
  assert.ok(/Google/.test(textOff), "voice dictation in Chrome is always disclosed");

  const on = sandbox({ cloud: true, ai: true });
  const textOn = JSON.stringify(on.privacyNoticeSections(on.privacyContext()));
  assert.ok(/Supabase/.test(textOn));
  assert.ok(/Anthropic/.test(textOn));
});

test("records synced to Entopic's own server name who runs it and how to reach them", () => {
  const c = sandbox({ cloud: true });
  c.cloudIsBuiltIn = () => true;
  c.ENTOPIC_OPERATOR = { name: "Gyandeep", email: "gyandeepnath46@gmail.com" };
  const text = JSON.stringify(c.privacyNoticeSections(c.privacyContext()));
  assert.ok(/Entopic's online server/.test(text));
  assert.ok(/run by Gyandeep \(gyandeepnath46@gmail\.com\)/.test(text));
  assert.ok(!/its online storage service \(Supabase\)/.test(text), "not described as the clinic's own storage");
  const staff = JSON.stringify(c.privacyStaffSection());
  assert.ok(/run by Gyandeep \(gyandeepnath46@gmail\.com\)/.test(staff));
  const own = sandbox({ cloud: true });
  own.cloudIsBuiltIn = () => false;
  assert.ok(/its online storage service \(Supabase\)/.test(JSON.stringify(own.privacyNoticeSections(own.privacyContext()))));
});

test("the operator line never comes out empty", () => {
  const c = sandbox();
  assert.strictEqual(c.privacyOperatorLine(), "the Entopic team");
});

test("the notice states the clinic's own retention period", () => {
  const c = sandbox({ settings: { privacy: { retention_years: 8 } } });
  const text = JSON.stringify(c.privacyNoticeSections(c.privacyContext()));
  assert.ok(/at least 8 years after your last visit/.test(text));
});

test("the notice escapes what the clinic typed", () => {
  const c = sandbox({ settings: { privacy: { clinic: "<img src=x onerror=alert(1)>", contact_name: "A&B" } } });
  const html = c.privacyNoticeHtml(c.privacyContext());
  assert.ok(!html.includes("<img"));
  assert.ok(html.includes("&lt;img"));
  assert.ok(html.includes("A&amp;B"));
  const doc = c.privacyNoticeDocument(c.privacyContext());
  assert.ok(!/<script/i.test(doc), "the printable page carries no script");
});

test("the notice is marked as a draft, and missing contact details are named", () => {
  const c = sandbox({ settings: {} });
  c.CU = null;
  assert.deepStrictEqual(plain(c.privacyContactMissing()), ["clinic name", "contact person", "email or phone"]);
  assert.ok(/not legal advice/.test(c.privacyNoticeHtml(c.privacyContext())));
  assert.ok(c.privacySaveContact({ clinic: "Eye Care", contact_name: "R. Das", phone: "+91 0000000000" }));
  assert.deepStrictEqual(plain(c.privacyContactMissing()), []);
});

test("a patient's notice stamp is current only for this version", () => {
  const c = sandbox();
  const p = {};
  assert.strictEqual(c.privacyNoticeIsCurrent(p), false);
  c.privacyMarkNoticeGiven(p);
  assert.strictEqual(c.privacyNoticeIsCurrent(p), true);
  p.privacy_notice.version = "older";
  assert.strictEqual(c.privacyNoticeIsCurrent(p), false);
});

/* ── Decision 42 (v1.19.65): a duplicate, or a record made by mistake ── */

function dupState(extra) {
  return Object.assign({
    patients: [pt("dupA"), pt("dupB"), pt("same1", { mrn: "MRN-X" }), pt("same2", { mrn: "MRN-X" })],
    visits: [visit("dupA", yearsAgo(0.1), { status: "in_progress" }), visit("dupB", yearsAgo(0.2), { visit_type: "follow_up" })]
  }, extra || {});
}
function withDelete(c) {
  c._dp = [];
  c.deletePatient = (id, o) => { c._dp.push({ id, o: JSON.parse(JSON.stringify(o)) }); return Promise.resolve({ ok: true, visits_deleted: 1 }); };
  return c;
}

test("decision 42: a record inside the period with no completed visit is deleted as a duplicate, and recorded", async () => {
  const c = withDelete(sandbox(dupState()));
  const res = await c.recordDeleteMistake("mrn-dupa", "duplicate", { typed: "Asha dupA" });
  assert.strictEqual(res.ok, true);
  assert.deepStrictEqual(plain(c._dp), [{ id: "dupA", o: { typed: "Asha dupA", why: "deleted as a duplicate of another record" } }]);
  const d = plain(c.retentionLoad().disposals);
  assert.deepStrictEqual([d.length, d[0].patient_id, d[0].kind, d[0].mrn, "name" in d[0]], [1, "dupA", "duplicate", "MRN-dupA", false]);
  const back = c.retentionReview({ years: 3, now: new Date(NOW).toISOString() });
  assert.deepStrictEqual(plain(back.returned.map((x) => x.patient_id)), ["dupA"], "if it comes back, it is listed");
});

test("decision 42: refused for a completed visit (named), a hold, two records with one number, another reason, a mistyped name, or a non-administrator", async () => {
  const c = withDelete(sandbox(dupState()));
  let r = await c.recordDeleteMistake("MRN-dupB", "mistake", { typed: "Asha dupB" });
  assert.match(r.reason, /1 completed visit\(s\), so it is not deleted: \d{4}-\d\d-\d\d \(follow up\)/);
  r = await c.recordDeleteMistake("MRN-X", "mistake", { typed: "Asha same1" });
  assert.match(r.reason, /more than one record/);
  r = await c.recordDeleteMistake("MRN-dupA", "patient asked", { typed: "Asha dupA" });
  assert.match(r.reason, /choose why/);
  r = await c.recordDeleteMistake("MRN-dupA", "duplicate", { typed: "someone else" });
  assert.match(r.reason, /did not match/);
  c.retentionHold("dupA", "complaint open");
  r = await c.recordDeleteMistake("MRN-dupA", "duplicate", { typed: "Asha dupA" });
  assert.match(r.reason, /on hold/);
  const n = withDelete(sandbox(dupState({ admin: false })));
  r = await n.recordDeleteMistake("MRN-dupA", "duplicate", { typed: "Asha dupA" });
  assert.match(r.reason, /administrator only/);
  assert.strictEqual(c._dp.length + n._dp.length, 0, "nothing was deleted");
});
