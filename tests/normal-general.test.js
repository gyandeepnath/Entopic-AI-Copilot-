"use strict";
/* Step 2 (built 2026-12-25, off until the founder approves): one general
   rule from each plainly normal slit-lamp and fundus box to the findings its
   structure can produce (js/engine-exclusions.js). */
const test = require("node:test");
const assert = require("node:assert");
const vm = require("vm");
const { createUiPresenter } = require("../tools/lib/ui-presentation");

const UP = createUiPresenter(), C = UP.eng.context;
vm.runInContext("_nrBuildGeneral()", C);
const RULES = vm.runInContext("NORMAL_RESULT_RULES", C);

test("the general rule is switched on in the app (founder, 2026-12-25)", () => {
  assert.strictEqual(vm.runInContext("NORMAL_GENERAL_ON", C), true);
});

test("only plain normal words count as a normal box", () => {
  const n = (t) => vm.runInContext("_nrPlainNormal(" + JSON.stringify(t) + ")", C);
  for (const t of ["WNL", "White and quiet", "Clear", "Normal A/V ratio", "Flat, no breaks", "Well-defined", "Pink", "No abnormality detected", "NAD", "Attached, no retinal breaks"]) assert.ok(n(t), t);
  for (const t of ["no drusen", "mild ptosis", "", "Clear?", "pale", "not seen", "0.3", "No normal reflex", "No clear foveal reflex",
    "Normal, no foveal reflex", "Well defined no", "no", "Flat no", "Clear, not seen", "breaks"]) assert.ok(!n(t), t);
});

test("a structure's rule names only findings no other structure gives, and no normal finding", () => {
  const gen = RULES.filter((r) => r.general);
  assert.ok(gen.length >= 8);
  const seen = new Map();
  gen.forEach((r) => r.against.forEach((t) => { assert.ok(!seen.has(t), t + " in " + seen.get(t) + " and " + r.id); seen.set(t, r.id);
    assert.ok(!/normal|brisk|healthy/.test(t), t); }));
});

test("a clear vitreous in both eyes lowers conditions that need a vitreous finding, only when switched on", () => {
  const vit = RULES.find((r) => r.id === "vitreous_normal");
  const cands = UP.ALL.filter((x) => !x.urgent && (x.req || []).some((t) => vit.against.includes(t)));
  assert.ok(cands.length, "conditions defined by a vitreous finding");
  const score = (c, on) => { vm.runInContext("NORMAL_GENERAL_ON = " + on, C);
    const b = UP.build(c); b.V.sl.findings = []; b.V.fun.findings = []; b.V.boxes_start_empty = true;
    b.V.fun.od.vit = "Clear"; b.V.fun.os.vit = "Clear"; UP.eng.runCase(b.V, b.P);
    const r = vm.runInContext("ENGINE_STATE.results", C).find((x) => x.name === c.name); return r ? r.score : 0; };
  let lowered = 0;
  for (const c of cands) { const off = score(c, false), on = score(c, true); assert.ok(on <= off, c.name); if (on < off) lowered++; }
  vm.runInContext("NORMAL_GENERAL_ON = true", C);
  assert.ok(lowered > 0);
});

test("one eye normal, or a finding tapped for that structure, gives no normal result", () => {
  vm.runInContext("NORMAL_GENERAL_ON = true", C);
  const vit = RULES.find((r) => r.id === "vitreous_normal");
  const V = { fun: { od: { vit: "Clear" }, os: { vit: "" }, findings: [] } };
  assert.ok(!vit.test(V));
  V.fun.os.vit = "Clear"; assert.ok(vit.test(V));
  const lab = vm.runInContext("FUN_FINDINGS", C)["Vitreous"][0];
  V.fun.findings = [{ label: lab, eye: "OS" }]; assert.ok(!vit.test(V));
});
