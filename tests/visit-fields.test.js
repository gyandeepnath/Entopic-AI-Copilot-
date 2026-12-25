/* ═══════════════════════════════════════════════════════════════ */
/* EVERYTHING RECORDED IS SHOWN                                     */
/*                                                                  */
/* The chart promised "every visit, everything recorded" while the  */
/* history, corneal thickness, pupil sizes, gonioscopy, binocular   */
/* vision and the module pages were stored and never shown, and     */
/* while a visit without a slit lamp read "Cornea: Clear, AC cells: */
/* 0". So: a mark goes into EVERY field a visit has, one at a time, */
/* and has to come out; and an untouched visit must say nothing.    */
/* ═══════════════════════════════════════════════════════════════ */
"use strict";

const test = require("node:test");
const assert = require("node:assert");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");
const { createEngine } = require("../tools/lib/load-engine");

const read = (f) => fs.readFileSync(path.resolve(__dirname, "..", f), "utf8");
const eng = createEngine();
const ctx = eng.context;
ctx.document = { getElementById: () => null, body: { classList: { add() {}, remove() {} } } };
ctx.window = ctx;
vm.runInContext("function esc(s) { return escHtml(s); } function escH(s) { return escHtml(s); } var CU = null, CP = 'p1', CV = 'now'; function getPatientVisits() { return []; } function loadVisits() { return []; }", ctx);
["js/dom-escape.js", "js/wnl-templates.js", "js/section-status.js", "js/clinician-dx.js", "js/clinical-record.js", "js/visit-history.js", "js/clinics.js",
  "knowledge/clinical-scales.js", "js/clinical-scales.js", "js/ui-chart.js"]
  .forEach((f) => vm.runInContext(read(f), ctx, { filename: f }));
const run = (code) => vm.runInContext(code, ctx);
const show = (d) => { ctx.__d = d; return JSON.parse(run("JSON.stringify(visitFields(__d))")); };
const text = (d) => show(d).map((s) => s.title + "\n" + s.rows.map((r) => r.label + ": " + r.value).join("\n")).join("\n");
const blank = () => JSON.parse(run("JSON.stringify(blankVisit())"));

/* A visit saved before the boxes started empty (v1.19.19): the words were there from the start. */
const older = () => { const d = blank(); delete d.boxes_start_empty; const w = run("EXAM_NORMALS"); Object.keys(w).forEach((p) => put(d, p.split("."), w[p])); return d; };

const leaves = (o, pre) => Object.keys(o).reduce((a, k) => {
  const v = o[k], p = pre.concat(k);
  return v && typeof v === "object" && !Array.isArray(v) && Object.keys(v).length ? a.concat(leaves(v, p)) : a.concat([p]);
}, []);
const put = (d, p, v) => { let o = d; p.slice(0, -1).forEach((k) => { o = o[k]; }); o[p[p.length - 1]] = v; };

test("a visit nobody has touched shows nothing: a prefilled normal is not a finding", () => {
  assert.strictEqual(text(blank()), "");
  assert.strictEqual(text(older()), "");
});

test("every field of a visit comes out in the full record", () => {
  /* Written out, so adding to it is a decision: the screen's position, the
     engine's own working, and switches that hold no answer. */
  const apart = /^(step|boxes_start_empty|completed|dxList|problemFoci|alerts|nudges|sugTests|engineLog|encounter|modules|clinics|clinic|scales|dx_items|dx_removed|final_dx|exam_note_put|plan\.handover_done_ref|sectionReliability)(\.|$)/;
  /* sectionReliability is shown as its own row, read by step (tests/handover-note.test.js). */
  const lost = [];
  let n = 0;
  leaves(blank(), []).forEach((p) => {
    const name = p.join(".");
    if (apart.test(name)) return;
    n++;
    const d = blank(), was = p.reduce((o, k) => o[k], d);
    const listed = Array.isArray(was), yes = typeof was === "boolean";
    put(d, p, name === "hxO.flags" ? ["trauma"] : listed ? ["ZZQ"] : yes ? true : "ZZQ");
    const out = text(d);
    if (listed && /drawings|photos/.test(name) ? !/1 saved with the visit/.test(out) : yes || name === "hxO.flags" ? !out : !/zzq/i.test(out)) lost.push(name);
  });
  assert.ok(n > 300, "walked " + n + " fields");
  assert.deepStrictEqual(lost, [], "stored but not shown");
});

test("specialty pages, risk scales, deleted choices and older fields come out too", () => {
  const d = blank();
  d.clinic = { cl_dryeye: { sande: "ZQ1", tbut_od: "4", tbut_os: "6" } };
  d.scales = { areds_simplified: { od: { large_drusen: true, pigment_abnormality: false } } };
  d.dx_items = [{ id: "a", text: "Dry eye disease", role: "dx", eye: "OU", code: "H04.123" }];
  d.final_dx = "Dry eye disease (OU)";
  d.dx_removed = [{ id: "b", text: "Blepharitis", role: "dx", eye: "" }];
  d._legacy_values = { "va.od_aided": "6/7.5" };
  d.newer_field = "ZQ2";
  const out = text(d);
  [/Dry Eye Workup/, /SANDE \/ other symptom score: ZQ1/, /TBUT \(s\): OD 4 · OS 6/, /AREDS Simplified Severity Scale: large drusen: OD Yes · OS —/, /pigment abnormality: OD No/, /Dry eye disease \(OU\) \[H04\.123\]/,
    /Added, then deleted: Blepharitis/, /6\/7\.5/, /Newer field: ZQ2/].forEach((r) => assert.match(out, r));
});

test("both eyes on one line, in words, with settings only beside what they describe", () => {
  const d = blank();
  Object.assign(d.va, { od_bva: "6/9", os_bva: "6/12" });
  Object.assign(d.iop, { od: "24", os: "26", od_cct: "536", os_cct: "540" });
  d.fun.od.cd_v = "0.6"; d.fun.os.cd_v = "0.7";
  Object.assign(d.rx, { od_sph: "-1.00", od_cyl: "-0.50", od_ax: "90", od_add: "+2.00" });
  const out = text(d);
  [/Best corrected: OD 6\/9 · OS 6\/12/, /Chart: Snellen/, /IOP \(mmHg\): OD 24 · OS 26/, /Corneal thickness \(µm\): OD 536 · OS 540/, /Method: GAT \(Goldmann\)/,
    /Cup:disc, vertical: OD 0\.6 · OS 0\.7/, /Dilated: No/, /Subjective refraction: OD -1\.00 \/ -0\.50 x 90 add \+2\.00 · OS —/,
    /Not recorded: rest of OD, rest of OS/].forEach((r) => assert.match(out, r));
  [/Near chart/, /foveal/, /Cycloplegic|Waited/, /Slit lamp/, /undefined|null|NaN|\[object/].forEach((r) => assert.doesNotMatch(out, r));
});

test("a word somebody entered is printed; in an older visit, once the clinician confirmed it", () => {
  const n = blank();
  n.sl.od.cornea = "Clear"; n.mot.versions = "Full";
  assert.match(text(n), /Cornea: OD Clear · OS —/);
  assert.match(text(n), /Versions: Full/);

  const d = older();
  d.sectionStatus = { "slit_lamp/od": { state: "normal" }, fundus: { state: "normal" }, pupil: { state: "not_done", reason: "Patient declined" } };
  const out = text(d);
  assert.match(out, /Slit lamp[\s\S]*Cornea: OD Clear · OS —/);
  assert.match(out, /Fundus[\s\S]*Macula: OD Normal foveal reflex · OS Normal foveal reflex/);
  assert.match(out, /Marked by the clinician: normal/);
  assert.match(out, /Pupils\nNot assessed: Patient declined/);
});

test("the view of one past visit and the full record use it, and neither invents a finding", () => {
  const d = blank();
  d.cc = "Itching <b>";
  Object.assign(d.hxM, { dm: true });
  ctx.__v = { id: "v1", patient_id: "p1", status: "completed", date: "2026-12-01T09:00:00.000Z", data: d };
  const one = run("fullVisitHTML(__v)");
  assert.match(one, /Diabetes Mellitus/);
  assert.match(one, /Itching &lt;b&gt;/);
  assert.doesNotMatch(one, /Cornea|AC cells/, "no slit lamp was done");
  ctx.__vs = [ctx.__v];
  run("loadVisits = function () { return __vs; }");
  const all = run("recContinuousHtml('p1')");
  assert.match(all, /<details[^>]*><summary>Everything recorded at this visit<\/summary>[\s\S]*Diabetes Mellitus/);
  assert.doesNotMatch(all, /Cornea|AC cells/);
});

test("a follow-up holding only copied history says so, and shows no internal stamp", () => {
  const first = blank(), next = blank();
  Object.assign(first.hxM, { dm: true, meds: "Metformin" });
  ctx.__f = first; ctx.__n = next;
  run("carryForward(__n, __f)");
  next.carried_from = "v1"; next.carried_at = "2026-12-01T10:00:00.000Z";
  next.age_confirmed_at = "";
  ctx.__vs = [{ id: "v1", patient_id: "p1", status: "completed", date: "2026-12-01T09:00:00.000Z", data: first },
    { id: "v2", patient_id: "p1", status: "in_progress", date: "2026-12-01T10:00:00.000Z", data: next }];
  run("loadVisits = function () { return __vs; }");
  const all = run("recContinuousHtml('p1')");
  assert.match(all, /The same day/);
  assert.doesNotMatch(all, /0 days/);
  assert.match(all, /Diabetes Mellitus \(copied from the last visit, not confirmed\)/);
  assert.match(all, /No main points recorded\. The rest is below\./);
  assert.doesNotMatch(all, /Nothing recorded in this visit|Carried (at|from)|T10:00:00/);
});
