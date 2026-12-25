/* ═══════════════════════════════════════════════════════════════ */
/* A PART NOT DONE OR NOT TRUSTED (v1.19.97)                        */
/* An IOP marked unreliable or not done is never a normal pressure, */
/* and a declined test is shown as declined, with another way where */
/* there is a sound one, not suggested again as if simply undone.   */
/* ═══════════════════════════════════════════════════════════════ */
"use strict";
const test = require("node:test");
const assert = require("node:assert");
const fs = require("fs");
const path = require("path");
const vm = require("vm");
const { createEngine } = require(path.join(__dirname, "..", "tools/lib/load-engine"));
const E = createEngine();
vm.runInContext(fs.readFileSync(path.join(__dirname, "..", "js/section-status.js"), "utf8"), E.context);
const clone = (o) => JSON.parse(JSON.stringify(o));
const IOP16 = { boxes_start_empty: true, iop: { od: "16", os: "16" } };
const GL = { iop: { od: "30", os: "28" }, fun: { od: { cd_v: "0.7" }, os: { cd_v: "0.6" } } };

test("a normal pressure counts only when the reading is trusted", () => {
  assert.ok(E.runCase(clone(IOP16)).tokens.includes("normal_iop"));
  assert.ok(!E.runCase(Object.assign(clone(IOP16), { sectionReliability: { iop: { reason: "Poor cooperation" } } })).tokens.includes("normal_iop"));
  assert.ok(!E.runCase(Object.assign(clone(IOP16), { sectionStatus: { iop: { state: "not_done", reason: "Patient declined" } } })).tokens.includes("normal_iop"));
});

test("a high pressure marked unreliable still counts as high: no warning is lost", () => {
  const r = E.runCase(Object.assign(clone(GL), { sectionReliability: { iop: { reason: "Poor cooperation" } } }));
  assert.ok(r.tokens.includes("high_iop"));
});

test("every normal result rule skips a part marked unreliable or not done", () => {
  const C = E.context;
  for (const step of Object.values(C.NORMAL_RESULT_STEP)) {
    assert.strictEqual(C.normalReadingTrusted({ sectionReliability: { [step]: { reason: "x" } } }, step), false, step);
    assert.strictEqual(C.normalReadingTrusted({ sectionStatus: { [step]: { state: "not_done" } } }, step), false, step);
    assert.strictEqual(C.normalReadingTrusted({}, step), true, step);
  }
});

test("a declined gonioscopy is shown as declined, with Van Herick or AS-OCT offered", () => {
  const before = E.runCase(clone(GL)).nudges;
  assert.ok(before.some((n) => n.m === "Perform gonioscopy"));
  const after = E.runCase(Object.assign(clone(GL), { sectionStatus: { gonioscopy: { state: "not_done", reason: "Patient declined" } } })).nudges;
  assert.ok(!after.some((n) => n.m === "Perform gonioscopy"));
  const d = after.find((n) => n.notDone);
  assert.ok(/^Gonioscopy not done \(Patient declined\)\. Instead: .*Van Herick.*anterior segment OCT/.test(d.m), d.m);
  assert.strictEqual(d.t, "slit_lamp");
  assert.strictEqual(after[after.length - 1], d, "a declined step comes after the steps still to do");
});

test("with Van Herick already recorded, only anterior segment OCT is offered", () => {
  const v = Object.assign(clone(GL), { sectionStatus: { gonioscopy: { state: "not_done", reason: "Patient declined" } },
    sl: { od: { vh: "3" }, os: { vh: "3" } } });
  const d = E.runCase(v).nudges.find((n) => n.notDone);
  assert.ok(/Van Herick is recorded; anterior segment OCT/.test(d.m), d.m);
});

test("a step judged not indicated is not suggested again; a deferred one is named", () => {
  const ni = E.runCase(Object.assign(clone(GL), { sectionStatus: { gonioscopy: { state: "not_done", reason: "Not clinically indicated" } } })).nudges;
  assert.ok(!ni.some((n) => n.t === "gonioscopy" || n.notDone));
  const d = E.runCase(Object.assign(clone(GL), { sectionStatus: { gonioscopy: { state: "not_done", reason: "Deferred to next visit" } } })).nudges.find((n) => n.notDone);
  assert.strictEqual(d.m, "Gonioscopy not done (Deferred to next visit)");
});

test("a finished step marked unreliable or declined is still named, not hidden as done", () => {
  const rep = E.runCase(Object.assign(clone(GL), { completed: ["gonioscopy"], sectionReliability: { gonioscopy: { reason: "Poor view" } } })).nudges;
  assert.ok(rep.some((n) => n.repeat && n.t === "gonioscopy"));
  const dec = E.runCase(Object.assign(clone(GL), { completed: ["gonioscopy"], sectionStatus: { gonioscopy: { state: "not_done", reason: "Patient declined" } } })).nudges;
  assert.ok(dec.some((n) => n.notDone && /Van Herick/.test(n.m)));
  assert.ok(!E.runCase(Object.assign(clone(GL), { completed: ["gonioscopy"] })).nudges.some((n) => n.t === "gonioscopy"));
});

test("a part marked unreliable is suggested again as a repeat", () => {
  const r = E.runCase(Object.assign(clone(GL), { sectionReliability: { gonioscopy: { reason: "Poor view" } } })).nudges;
  assert.ok(r.some((n) => n.repeat && /^Repeat: Perform gonioscopy \(last result marked unreliable: poor view\)$/.test(n.m)));
});

test("a central macular thickness of 320 µm or more is a thickened macula (v1.19.97)", () => {
  const tok = (od, os) => E.runCase({ inv: { oct_cst_od: od, oct_cst_os: os } }).tokens.includes("retinal_thickening");
  assert.ok(tok("350", "260"));
  assert.ok(tok("", "320"));
  assert.ok(!tok("300", "300"), "between the normal and the cut-off is neither");
  assert.ok(!tok("", ""));
  /* Nothing lists it against itself, so it can only raise a condition. */
  for (const c of Array.from(E.context.KNOWLEDGE_ALL)) assert.ok(!(c.con || []).includes("retinal_thickening"), c.name);
});

test("normal tension glaucoma drops off above 21 mmHg, in either eye, when the reading is trusted (v1.19.98)", () => {
  const run = (od, os, extra) => E.runCase(Object.assign({ boxes_start_empty: true, iop: { od, os }, inv: { vf_md_od: "-5", vf_md_os: "-2" } }, extra || {}), { age: "62" });
  const has = (r) => r.dxList.some((d) => /Normal Tension/.test(d.n));
  for (const [od, os] of [["30", "28"], ["38", "38"], ["22", "16"], ["16", "22"]]) assert.ok(!has(run(od, os)), od + "/" + os);
  for (const [od, os] of [["21", "21"], ["16", "16"]]) assert.ok(has(run(od, os)), od + "/" + os + ": 21 itself still lists it");
  assert.ok(has(run("30", "28", { sectionReliability: { iop: { reason: "Poor cooperation" } } })), "an unreliable reading rules nothing out");
  assert.ok(has(run("30", "28", { sectionStatus: { iop: { state: "not_done", reason: "Patient declined" } } })), "nor a part marked not done");
  /* Nothing else moves, and the pressure warning stays. */
  const C = E.context, saved = C.MEASURED_RULE_OUTS.splice(0);
  const before = run("30", "28"); C.MEASURED_RULE_OUTS.push.apply(C.MEASURED_RULE_OUTS, saved);
  const after = run("30", "28");
  for (const d of before.dxList.filter((x) => !/Normal Tension/.test(x.n))) {
    const a = after.dxList.find((x) => x.n === d.n);
    assert.ok(!a || a.prob === d.prob, d.n);
  }
  assert.deepStrictEqual(after.alerts.map((a) => a.m), before.alerts.map((a) => a.m));
});
