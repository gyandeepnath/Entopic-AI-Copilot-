/* The loop over several rounds (founder ask 2026-12-25): each result entered
   changes the list and the next suggestion, a finished step is not suggested
   again, and one-eye disease is never read as normal. */
"use strict";
const test = require("node:test");
const assert = require("node:assert");
const path = require("path");
const { createUiPresenter } = require(path.join(__dirname, "..", "tools/lib/ui-presentation"));
const P = createUiPresenter();
const start = (age) => { const b = P.build({ name: "x", req: [], sup: [], con: [], temporal: [] }); b.P.age = String(age); b.V.completed = []; return b; };
const runOf = (b) => P.eng.runCase(b.V, b.P);
const names = (r) => Array.from(r.dxList).map((d) => d.n);
const nudges = (r) => (r.nudges || []).map((n) => n.t);

test("glaucoma: pressure, then angles, then disc, then fields, each round moving on", () => {
  const b = start(62);
  b.V.iop.od = "28"; b.V.iop.os = "16"; b.V.completed.push("iop");
  let r = runOf(b);
  assert.ok(nudges(r).includes("gonioscopy"));
  b.V.gon = { od: { s: "4", n: "4", i: "3", t: "4", notes: "", pig: "" }, os: { s: "4", n: "4", i: "4", t: "4", notes: "", pig: "" } };
  b.V.completed.push("gonioscopy");
  r = runOf(b);
  assert.ok(!nudges(r).includes("gonioscopy"), "a finished step is not suggested again");
  assert.ok(!names(r).slice(0, 3).some((n) => /Angle Closure|Plateau/.test(n)));
  b.V.fun.od.cd_v = "0.7"; b.V.fun.os.cd_v = "0.3"; b.V.completed.push("fundus");
  r = runOf(b);
  assert.ok(nudges(r).includes("investigations"), "after the disc, fields and OCT are suggested: " + nudges(r));
  b.V.inv = Object.assign(b.V.inv || {}, { vf_md_od: "-6.5", vf_md_os: "-0.5" }); b.V.completed.push("investigations");
  r = runOf(b);
  assert.strictEqual(names(r)[0], "Primary Open Angle Glaucoma (POAG)");
  assert.ok(!Array.from(r.dxList).some((d) => /visual field/.test(d.lowerGivenNormal || "")), "a field defect in one eye is not a normal field");
});

test("one eye with cataract, the other clear: the clear lens rule does not fire", () => {
  const b = start(66);
  b.V.cc = "Gradual blurred vision"; b.V.symptoms = ["gradual_blur", "reduced_vision"];
  Object.assign(b.V.sl.od, { ns: "3", c: "0", psc: "0" }); Object.assign(b.V.sl.os, { ns: "0", c: "0", psc: "0" });
  const r = runOf(b);
  assert.strictEqual(names(r)[0], "Nuclear Sclerotic Cataract");
  assert.ok(!(r.dxList[0].lowerGivenNormal || ""));
});

test("open angles need all four quadrants, or one summary word", () => {
  const fired = require("vm").runInContext("normalResultsFired", P.eng.context);
  const g = (o) => ({ boxes_start_empty: true, gon: { od: Object.assign({ s: "", n: "", i: "", t: "" }, o), os: Object.assign({ s: "", n: "", i: "", t: "" }, o) } });
  const ids = (o) => fired(g(o)).map((x) => x.id);
  assert.ok(ids({ s: "Open (Grade 4)" }).includes("angle_open"));
  assert.ok(!ids({ s: "4" }).includes("angle_open"));
  assert.ok(!ids({ s: "4", i: "3" }).includes("angle_open"));
  assert.ok(ids({ s: "4", n: "4", i: "3", t: "4" }).includes("angle_open"));
  assert.ok(!ids({ s: "4", n: "4", i: "2", t: "4" }).includes("angle_open"));
});

test("the other tests: a normal result lowers, an abnormal one does not", () => {
  const fired = require("vm").runInContext("normalResultsFired", P.eng.context);
  const v = (o) => Object.assign({ boxes_start_empty: true }, o);
  const ids = (o) => fired(v(o)).map((x) => x.id);
  assert.ok(ids({ inv: { vf_md_od: "-1", vf_md_os: "-0.5" } }).includes("field_normal"));
  assert.ok(!ids({ inv: { vf_md_od: "-6", vf_md_os: "-0.5" } }).includes("field_normal"));
  assert.ok(!ids({ inv: { vf_md_od: "", vf_md_os: "-0.5" } }).includes("field_normal"));
  assert.ok(ids({ inv: { oct_rnfl_od: "95", oct_rnfl_os: "92" } }).includes("rnfl_normal"));
  assert.ok(!ids({ inv: { oct_rnfl_od: "70", oct_rnfl_os: "92" } }).includes("rnfl_normal"));
  assert.ok(ids({ pupil: { rapd: "None" } }).includes("no_rapd"));
  assert.ok(!ids({ pupil: { rapd: "OD" } }).includes("no_rapd"));
  assert.ok(ids({ mot: { versions: "Full", ductions: "Full" } }).includes("motility_full"));
  assert.ok(!ids({ mot: { versions: "Limited", ductions: "Full" } }).includes("motility_full"));
  assert.ok(ids({ bv: { ct_type_d: "Orthophoria", ct_type_n: "Orthophoria" } }).includes("cover_ortho"));
  assert.ok(ids({ sl: { od: { but: "12", schirmer: "15" }, os: { but: "11", schirmer: "12" } } }).includes("tear_normal"));
  assert.ok(!ids({ sl: { od: { but: "5" }, os: { but: "11" } } }).includes("tear_normal"));
  assert.ok(ids({ neuro: { cv: { status: "Normal" }, amsler: "Normal" } }).includes("colour_normal"));
  assert.strictEqual(ids({ boxes_start_empty: false, neuro: { amsler: "Normal" } }).length, 0, "older visits are never read this way");
});

/* ── v1.19.82: the next-test list and "what changed" ── */

test("next tests go to the step that records them, never to a step already done", () => {
  const b = start(60);
  b.V.iop.od = "30"; b.V.iop.os = "29"; b.V.completed.push("iop");
  const r = runOf(b), labels = (r.nextTests || []).map((t) => t.label + "@" + t.target);
  assert.ok(!labels.some((l) => /Giant papillae|@iop$|Normal Iop|Older Age/.test(l)), labels.join(" | "));
  assert.ok(labels.some((l) => /Cup:disc ratio@fundus/.test(l)), labels.join(" | "));
  b.V.fun.od.cd_v = "0.3"; b.V.fun.os.cd_v = "0.3"; b.V.completed.push("fundus");
  const after = (runOf(b).nextTests || []).map((t) => t.target);
  assert.ok(!after.includes("fundus") && !after.includes("iop"), after.join(","));
});

test("a condition a normal result argues against is not worked up further", () => {
  const b = start(45);
  b.V.symptoms = ["gradual_blur", "reduced_vision"];
  ["od", "os"].forEach((e) => Object.assign(b.V.sl[e], { ns: "0", c: "0", psc: "0" }));
  b.V.boxes_start_empty = true; b.V.completed.push("slit_lamp");
  const labels = (runOf(b).nextTests || []).map((t) => t.label);
  assert.ok(!labels.some((l) => /Glare|Ghosting/.test(l)), labels.join(" | "));
});

test("the panel says what changed with the last entry, and why", () => {
  const fs = require("fs"), vm = require("vm"), ctx = P.eng.context;
  for (const f of ["js/dom-escape.js", "js/ui-advisory.js"]) vm.runInContext(fs.readFileSync(path.join(__dirname, "..", f), "utf8"), ctx, { filename: f });
  const b = P.build({ name: "x", req: ["high_iop", "increased_cd", "field_defect", "shallow_ac"], sup: [], con: [], temporal: [] });
  b.P.age = "55"; b.V.visit_id = "loop-1"; b.V.completed = ["iop", "fundus"];
  ctx.dxChangeLines(P.eng.runCase(b.V, b.P).V);
  b.V.gon = { od: { s: "Open (Grade 4)", n: "", i: "", t: "" }, os: { s: "Open (Grade 4)", n: "", i: "", t: "" } };
  const lines = ctx.dxChangeLines(P.eng.runCase(b.V, b.P).V).map((l) => l.t + ": " + l.r).join(" | ");
  assert.match(lines, /Now leading: Primary Open Angle Glaucoma/);
  assert.match(lines, /Down: Primary Angle Closure Glaucoma \(PACG\) \(80 to \d+\): you recorded open angles/);
  /* Live bug found on v1.19.87: "Now leading: undefined" when the leader had not changed or there was no list. */
  ctx.dxChangeLines({ visit_id: "empty-1", engine_tokens: [], dxList: [] });
  const none = ctx.dxChangeLines({ visit_id: "empty-1", engine_tokens: ["itching"], dxList: [] }).map((l) => l.t).join(" | ");
  assert.doesNotMatch(none, /undefined|Now leading/);
  ctx.dxChangeLines({ visit_id: "same-1", engine_tokens: ["a"], dxList: [{ n: "X", prob: 0.5 }, { n: "Y", prob: 0.3 }] });
  const same = ctx.dxChangeLines({ visit_id: "same-1", engine_tokens: ["a", "b"], dxList: [{ n: "X", prob: 0.6 }, { n: "Y", prob: 0.2 }] }).map((l) => l.t).join(" | ");
  assert.doesNotMatch(same, /undefined|Now leading/);
  /* v1.19.100, found live: a new patient's visit has no id of its own, and was compared with the last patient's. */
  ctx.CP = "p-1"; ctx.CV = "v-1";
  ctx.dxChangeLines({ engine_tokens: ["a"], dxList: [{ n: "X", prob: 0.5 }] });
  ctx.CP = "p-2"; ctx.CV = "v-2";
  assert.deepStrictEqual(Array.from(ctx.dxChangeLines({ engine_tokens: [], dxList: [] })), [], "a new patient starts with nothing changed");
});

test("accommodation, convergence and macular OCT now count when normal", () => {
  const fired = require("vm").runInContext("normalResultsFired", P.eng.context);
  const ids = (o) => fired(Object.assign({ boxes_start_empty: true }, o)).map((x) => x.id);
  require("vm").runInContext("P = { age: '20' }", P.eng.context);
  assert.ok(ids({ bv: { acc_od: "12", acc_os: "11" } }).includes("accommodation_normal"));
  assert.ok(!ids({ bv: { acc_od: "6", acc_os: "11" } }).includes("accommodation_normal"));
  assert.ok(ids({ bv: { npc_b: "4" } }).includes("npc_normal"));
  assert.ok(!ids({ bv: { npc_b: "9" } }).includes("npc_normal"));
  assert.ok(ids({ inv: { oct_cst_od: "260", oct_cst_os: "270" } }).includes("cst_normal"));
  assert.ok(!ids({ inv: { oct_cst_od: "340", oct_cst_os: "270" } }).includes("cst_normal"));
});

test("one 'What changed': with the panel above, only the normal-result reasons are added", () => {
  const ctx = P.eng.context;
  ctx.dxChangeLines({ visit_id: "dup-1", engine_tokens: ["a"], dxList: [{ n: "X", prob: 0.8 }, { n: "Y", prob: 0.3 }] });
  const v2 = { visit_id: "dup-1", engine_tokens: ["a", "b"], dxList: [{ n: "Y", prob: 0.5 }, { n: "X", prob: 0.2, lowerGivenNormal: "open angles" }] };
  const both = ctx.dxChangeHtml(v2, true);
  assert.match(both, /you recorded open angles/); assert.doesNotMatch(both, /Now leading|What changed with your last entry/);
  const alone = ctx.dxChangeHtml(v2, false);
  assert.match(alone, /What changed with your last entry/);
});
