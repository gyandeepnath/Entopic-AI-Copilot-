"use strict";
/* v1.19.103: measured exam boxes become findings through one table
   (js/engine-inputs.js). v1.19.104: the founder signed off the acuity
   cut-offs, so READINGS_AWAITING_ON is true in the app; an acuity reading
   never takes an urgent condition off the list. */
const test = require("node:test");
const assert = require("node:assert");
const vm = require("vm");
const { createEngine } = require("../tools/lib/load-engine");

const P = { age: 60, sex: "Female" };
function eng(on) { const e = createEngine(); vm.runInContext("READINGS_AWAITING_ON = " + !!on, e.context); return e; }
const toks = (e, o, p) => e.runCase(o, p || P).tokens;
const nudges = (e, o, p) => e.runCase(o, p || P).nudges.map((n) => n.m).join(" | ");

test("with the switch off, acuity gives nothing", () => {
  const e = eng(false);
  assert.ok(!toks(e, { va: { od_bva: "6/60", os_bva: "6/60" } }).includes("reduced_vision"));
});

test("reduced best-corrected or pinhole acuity gives reduced vision; unaided alone does not", () => {
  const e = eng(true);
  assert.ok(toks(e, { va: { od_bva: "6/18", os_bva: "6/6" } }).includes("reduced_vision"));
  assert.ok(toks(e, { va: { od_un: "6/60", od_ph: "6/24" } }).includes("reduced_vision"), "pinhole when no best-corrected");
  assert.ok(!toks(e, { va: { od_bva: "6/12", os_bva: "6/9" } }).includes("reduced_vision"), "6/12 is not worse than 6/12");
  assert.ok(!toks(e, { va: { od_un: "6/60", os_un: "6/60" } }).includes("reduced_vision"));
  assert.match(nudges(e, { va: { od_un: "6/60", os_un: "6/60" } }), /record the best-corrected or pinhole acuity/);
  assert.ok(toks(e, { va: { od_bva: "20/80", os_bva: "20/20" } }).includes("reduced_vision"), "20/x notation");
  assert.ok(toks(e, { va: { chart: "LogMAR/ETDRS", od_bva: "0.6", os_bva: "0.0" } }).includes("reduced_vision"), "logMAR chart");
  for (const low of ["CF", "HM", "PL", "NPL"]) assert.ok(toks(e, { va: { od_bva: low, os_bva: "6/6" } }).includes("reduced_vision"), low);
});

test("a child of 3 uses 20/50 as the cut-off; under 3 no letter cut-off", () => {
  const e = eng(true);
  assert.ok(!toks(e, { va: { od_bva: "20/40", os_bva: "20/40" } }, { age: 3 }).includes("reduced_vision"));
  assert.ok(toks(e, { va: { od_bva: "20/63", os_bva: "20/40" } }, { age: 3 }).includes("reduced_vision"));
  assert.ok(!toks(e, { va: { od_bva: "20/200", os_bva: "20/200" } }, { age: 2 }).includes("reduced_vision"));
});

test("two lines between the eyes gives unequal vision", () => {
  const e = eng(true);
  assert.ok(toks(e, { va: { od_bva: "6/9", os_bva: "6/15" } }).includes("unequal_vision"));
  assert.ok(!toks(e, { va: { od_bva: "6/6", os_bva: "6/7.5" } }).includes("unequal_vision"));
  assert.ok(toks(e, { va: { od_bva: "CF", os_bva: "6/6" } }).includes("unequal_vision"));
});

test("severe loss asks for its checks first; it is never an alert", () => {
  const e = eng(true), r = e.runCase({ va: { od_bva: "CF", os_bva: "6/6" } }, P);
  assert.match(r.nudges[0].m, /Severe loss of vision \(OD\)/);
  assert.ok(!r.alerts.some((a) => /severe loss/i.test(a.m)));
  assert.match(nudges(e, { va: { od_bva: "6/36", os_bva: "6/36" } }), /Best-corrected vision reduced \(OD, OS\)/);
});

test("a part marked not done gives nothing", () => {
  const e = eng(true);
  assert.ok(!toks(e, { va: { od_bva: "6/60" }, sectionStatus: { va: { state: "not_done", reason: "Patient declined" } } }).includes("reduced_vision"));
});

test("any written tropia gives a manifest squint, a vertical one a vertical drift; ortho gives nothing", () => {
  const e = eng(false);
  assert.ok(toks(e, { bv: { ct_d: "Hypertropia 6 PD" } }).includes("manifest_squint"));
  assert.ok(toks(e, { bv: { ct_d: "Hypertropia 6 PD" } }).includes("vertical_eye_drift"));
  assert.ok(toks(e, { bv: { ct_d: "10 XT" } }).includes("manifest_squint"));
  assert.ok(!toks(e, { bv: { ct_d: "10 XT" } }).includes("vertical_eye_drift"));
  assert.ok(!toks(e, { bv: { ct_d: "Ortho" } }).includes("manifest_squint"));
  assert.ok(!toks(e, { bv: { ct_d: "6 exo" } }).includes("manifest_squint"), "a phoria is not a squint");
});

test("pupils compared in the dark, and the checks unequal pupils need", () => {
  const e = eng(false);
  assert.ok(toks(e, { pupil: { od_l: "3.5", os_l: "3", od_dk: "7", os_dk: "4" } }).includes("anisocoria"), "a difference only in the dark counts");
  assert.ok(!toks(e, { pupil: { od_l: "3", os_l: "3", od_dk: "6", os_dk: "5.5" } }).includes("anisocoria"));
  assert.match(nudges(e, { pupil: { od_l: "7", os_l: "3" } }), /measure both in the dark too.*check both lids for ptosis/);
});

test("an eye operation in the history counts; none does not", () => {
  const e = eng(false);
  assert.ok(toks(e, { hxO: { surgeries: "Cataract surgery RE 2019" } }).includes("post_surgery"));
  for (const s of ["None", "nil", "No", "-"]) assert.ok(!toks(e, { hxO: { surgeries: s } }).includes("post_surgery"), s);
});

test("a blurred disc margin asks to look for disc swelling", () => {
  assert.match(nudges(eng(false), { fun: { od: { margin: "Blurred" } } }), /Blurred disc margin OD: look for disc swelling/);
});

test("the acuity cut-offs are switched on in the app", () => {
  assert.strictEqual(vm.runInContext("READINGS_AWAITING_ON", createEngine().context), true);
});

test("entering poor acuity keeps every urgent condition that was listed without it", () => {
  const { createUiPresenter } = require("../tools/lib/ui-presentation");
  const UP = createUiPresenter(), C = UP.eng.context;
  const c = UP.ALL.find((x) => x.name === "Partially Accommodative Esotropia");
  const list = (on) => { vm.runInContext("READINGS_AWAITING_ON = " + on, C); const b = UP.build(c); b.V.va.od_bva = "6/60"; b.V.va.os_bva = "6/6";
    const out = UP.eng.runCase(b.V, b.P); return { dx: Array.from(out.dxList).map((d) => d.n), alerts: Array.from(out.alerts).map((a) => a.l) }; };
  const off = list(false), on = list(true);
  assert.ok(off.dx.includes("Retinoblastoma"));
  assert.ok(on.dx.includes("Retinoblastoma"), "kept as an extra row");
  assert.deepStrictEqual(on.dx.slice(0, 8).filter((n) => n !== "Retinoblastoma").length >= 7, true);
  off.alerts.forEach((a) => assert.ok(on.alerts.includes(a), "alert kept: " + a));
});

test("an urgent condition that reduced vision argues against may still give way", () => {
  const { createUiPresenter } = require("../tools/lib/ui-presentation");
  const UP = createUiPresenter();
  const c = UP.ALL.find((x) => x.name === "Superior Orbital Fissure Syndrome");
  assert.ok((c.con || []).map(UP.canon).includes("reduced_vision"));
});

test("an urgent condition's banner shown before acuity is entered stays after it", () => {
  const { createUiPresenter } = require("../tools/lib/ui-presentation");
  const UP = createUiPresenter(), C = UP.eng.context;
  const c = UP.ALL.find((x) => x.name === "Subconjunctival Hemorrhage");
  const names = (on) => { vm.runInContext("READINGS_AWAITING_ON = " + on, C); const b = UP.build(c); b.V.va.od_bva = "6/60"; b.V.va.os_bva = "6/6";
    return Array.from(UP.eng.runCase(b.V, b.P).alerts).map((a) => String(a.m || "").split(" — ")[0]); };
  assert.ok(names(false).includes("Eyelid Basal Cell Carcinoma"));
  assert.ok(names(true).includes("Eyelid Basal Cell Carcinoma"));
});
