/* ═══════════════════════════════════════════════════════════════ */
/* NORMAL RESULTS LOWER WHAT THEY ARGUE AGAINST (stage 8a, v1.19.71) */
/* Founder ask 2026-12-25: open angles left angle-closure glaucoma    */
/* at 80%, a clear lens left nuclear cataract at 68%.                */
/* ═══════════════════════════════════════════════════════════════ */
"use strict";
const test = require("node:test");
const assert = require("node:assert");
const path = require("path");
const { createUiPresenter } = require(path.join(__dirname, "..", "tools/lib/ui-presentation"));
const P = createUiPresenter();

function run(tokens, mut, age) {
  const b = P.build({ name: "x", req: tokens, sup: [], con: [], temporal: [] });
  b.P.age = String(age || 55);
  if (mut) mut(b.V);
  return Array.from(P.eng.runCase(b.V, b.P).dxList);
}
const pct = (dx, n) => { const d = dx.find((x) => x.n === n); return d ? d.prob : 0; };
const gon = (g) => (V) => { V.gon = { od: { s: g, n: "", i: "", t: "", notes: "", pig: "" }, os: { s: g, n: "", i: "", t: "", notes: "", pig: "" } }; };
const lens0 = (V) => { ["od", "os"].forEach((e) => Object.assign(V.sl[e], { ns: "0", c: "0", psc: "0" })); };
const GL = ["high_iop", "increased_cd", "field_defect", "shallow_ac"];

test("open angles on gonioscopy lower angle-closure glaucoma below open-angle glaucoma", () => {
  const before = run(GL), after = run(GL, gon("Open (Grade 4)"));
  assert.strictEqual(before[0].n, "Primary Angle Closure Glaucoma (PACG)");
  assert.strictEqual(after[0].n, "Primary Open Angle Glaucoma (POAG)");
  assert.ok(pct(after, "Primary Angle Closure Glaucoma (PACG)") < pct(before, "Primary Angle Closure Glaucoma (PACG)") / 2);
  assert.ok(/open angles/.test(after.find((d) => d.n === "Primary Angle Closure Glaucoma (PACG)").lowerGivenNormal));
});

test("narrow angles still raise angle closure, and nothing is lowered", () => {
  const after = run(GL, gon("1"));
  assert.strictEqual(after[0].n, "Primary Angle Closure Glaucoma (PACG)");
  assert.ok(!after.some((d) => d.lowerGivenNormal));
});

test("a clear lens in both eyes lowers cataract; one eye alone does not", () => {
  const T = ["reduced_vision", "gradual_blur"];
  const before = pct(run(T, null, 50), "Nuclear Sclerotic Cataract");
  assert.ok(pct(run(T, lens0, 50), "Nuclear Sclerotic Cataract") < before / 2);
  const oneEye = run(T, (V) => Object.assign(V.sl.od, { ns: "0", c: "0", psc: "0" }), 50);
  assert.strictEqual(pct(oneEye, "Nuclear Sclerotic Cataract"), before);
});

test("an empty box and an older visit's pre-filled words are never normal", () => {
  const T = ["reduced_vision", "gradual_blur"];
  const before = pct(run(T, null, 50), "Nuclear Sclerotic Cataract");
  assert.strictEqual(pct(run(T, (V) => { lens0(V); V.boxes_start_empty = false; }, 50), "Nuclear Sclerotic Cataract"), before);
});

test("an urgent condition is labelled but never lowered", () => {
  const T = ["reduced_vision", "gradual_blur"];
  const kids = (V) => lens0(V);
  const before = run(T, null, 3), after = run(T, kids, 3);
  for (const d of before.filter((x) => x.urgent)) assert.strictEqual(pct(after, d.n), d.prob, d.n);
});

test("a vision complaint with a normal eye suggests the next tests", () => {
  const ctx = P.eng.context;
  const b = P.build({ name: "x", req: ["gradual_blur"], sup: [], con: [], temporal: [] });
  ["od", "os"].forEach((e) => {
    Object.assign(b.V.sl[e], { cornea: "Clear", ns: "0", c: "0", psc: "0" });
    b.V.fun = b.V.fun || {}; b.V.fun[e] = Object.assign(b.V.fun[e] || {}, { mac: "Normal foveal reflex", periph: "Flat, no breaks" });
  });
  b.V.engine_tokens = ["gradual_blur"];
  const fs = require("fs"), vm = require("vm");
  for (const f of ["js/dom-escape.js", "js/ui-advisory.js"]) vm.runInContext(fs.readFileSync(path.join(__dirname, "..", f), "utf8"), ctx, { filename: f });
  const note = ctx.normalExamNote(b.V);
  assert.match(note, /not explained yet/);
  assert.match(note, /Next: pinhole and refraction/);
  /* Each step done moves the next one on (v1.19.82). */
  const w = () => ctx.blurWorkup(b.V);
  assert.ok(w().steps.some((s) => /OCT of the macula/.test(s.label)));
  b.V.va.od_bva = "6/6"; b.V.va.os_bva = "6/6";
  ctx.P = { age: "28" };
  assert.match(w().next.label, /^Cycloplegic/, "under 40 a cycloplegic refraction comes next");
  ctx.P = { age: "52" };
  assert.match(w().next.label, /^Pupils/);
  b.V.pupil = Object.assign(b.V.pupil || {}, { rapd: "None" });
  b.V.neuro = Object.assign(b.V.neuro || {}, { amsler: "Normal" });
  assert.match(w().next.label, /^Visual field/);
  Object.assign(b.V.inv, { vf_md_od: "-1", vf_md_os: "-1", oct_cst_od: "270", oct_cst_os: "268" });
  assert.strictEqual(w().next, null, "every step done");
  assert.match(ctx.blurWorkupHtml(b.V), /electrodiagnostic/);
  b.V.fun.os.periph = "";
  assert.strictEqual(ctx.normalExamNote(b.V), "", "only when every part was entered");
  assert.strictEqual(ctx.blurWorkupHtml(b.V), "");
  /* v1.19.92: a cornea not recorded starts the work-up with recording it; a cornea finding stops it. */
  b.V.fun.os.periph = "Flat, no breaks"; b.V.sl.od.cornea = ""; b.V.sl.os.cornea = "";
  assert.match(w().next.label, /^Cornea/);
  assert.match(ctx.normalExamNote(b.V), /^The lens, macula and retina/);
  b.V.sl.od.cornea = "Central scar";
  assert.strictEqual(w(), null, "a corneal scar may explain the blur");
});

test("the blur work-up redoes an untrusted part and skips a declined one (v1.19.97)", () => {
  const ctx = P.eng.context, fs = require("fs"), vm = require("vm");
  for (const f of ["js/dom-escape.js", "js/section-status.js", "js/ui-advisory.js"]) vm.runInContext(fs.readFileSync(path.join(__dirname, "..", f), "utf8"), ctx, { filename: f });
  const b = P.build({ name: "x", req: ["gradual_blur"], sup: [], con: [], temporal: [] });
  ["od", "os"].forEach((e) => {
    Object.assign(b.V.sl[e], { cornea: "Clear", ns: "0", c: "0", psc: "0" });
    b.V.fun = b.V.fun || {}; b.V.fun[e] = Object.assign(b.V.fun[e] || {}, { mac: "Normal foveal reflex", periph: "Flat, no breaks" });
  });
  b.V.engine_tokens = ["gradual_blur"];
  ctx.P = { age: "52" };
  b.V.va.od_bva = "6/6"; b.V.va.os_bva = "6/6";
  b.V.pupil = Object.assign(b.V.pupil || {}, { rapd: "None" });
  b.V.neuro = Object.assign(b.V.neuro || {}, { amsler: "Normal" });
  Object.assign(b.V.inv, { vf_md_od: "-1", vf_md_os: "-1", oct_cst_od: "270", oct_cst_os: "268" });
  b.V.bv = Object.assign(b.V.bv || {}, { npc_b: "6" }); b.V.sl.od.but = "12"; b.V.sl.os.but = "12";
  const w = () => ctx.blurWorkup(b.V);
  assert.strictEqual(w().next, null);
  b.V.sectionReliability = { investigations: { reason: "Fixation losses or false responses" } };
  assert.match(w().next.label, /^Visual field/, "a field marked unreliable is not done");
  assert.match(w().next.note, /marked unreliable .*repeat it/);
  b.V.sectionReliability = {};
  b.V.pupil.rapd = ""; b.V.sectionStatus = { pupil: { state: "not_done", reason: "Unable to cooperate" } };
  assert.strictEqual(w().next, null, "a declined part is not offered as next");
  assert.match(ctx.blurWorkupHtml(b.V), /Not finished:.*Pupils/);
  assert.doesNotMatch(ctx.blurWorkupHtml(b.V), /All done and normal/);
});

test("the way clinicians in India write reduced vision is read (live check, v1.19.89)", () => {
  const vm = require("vm"), c = P.eng.context;
  for (const s of ["diminution of vision", "diminishion of vision both eyes", "cannot see clearly", "decrease in vision"]) {
    const t = vm.runInContext("(function(){V=blankVisit();V.cc=" + JSON.stringify(s) + ";runDiagnosticEngine();return V.engine_tokens.join(',')})()", c);
    assert.match(t, /reduced_vision/, s);
  }
});
