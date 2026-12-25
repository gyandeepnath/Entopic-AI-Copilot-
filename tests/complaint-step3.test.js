/* ═══════════════════════════════════════════════════════════════ */
/* STEP 3: COMMON CONDITIONS FROM THE COMPLAINT (v1.19.108)         */
/*                                                                  */
/* 34 of 102 common conditions never reached the list from what a   */
/* patient says. Those found from the story now can: through words  */
/* the engine already had a finding for (gradual blur, blur after   */
/* cataract surgery, a red patch, a rash, an eye that will not      */
/* close) and, once signed, through low-starting routes from the    */
/* complaint alone. Those found by looking are not listed from a    */
/* vague symptom; the complaint brings up the test that finds them. */
/* ═══════════════════════════════════════════════════════════════ */
"use strict";
const test = require("node:test");
const assert = require("node:assert");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");
const { createEngine } = require("../tools/lib/load-engine");
const eng = createEngine();
const C = eng.context;
const run = (V, age) => eng.runCase(Object.assign({ boxes_start_empty: true }, V), { age: String(age) });
const names = (o) => Array.from(o.dxList, (d) => d.n);
const next = (o) => Array.from(o.nudges, (n) => n.m).join(" || ");

test("gradual blur and blur after cataract surgery are read from what was entered", () => {
  assert.strictEqual(names(run({ symptoms: ["reduced_vision"], temporal: { onset: "gradual" } }, 70))[0], "Nuclear Sclerotic Cataract");
  assert.strictEqual(names(run({ cc: "vision slowly getting blurry for a year" }, 70))[0], "Nuclear Sclerotic Cataract");
  assert.strictEqual(names(run({ symptoms: ["glare", "reduced_vision"], hxO: { surgeries: "Cataract surgery both eyes 2019", flags: [] } }, 70))[0], "Posterior Capsular Opacification (PCO)");
  /* sudden blur is not gradual blur */
  assert.ok(!names(run({ symptoms: ["reduced_vision", "sudden_vision_loss"], temporal: { onset: "acute" } }, 70)).includes("Nuclear Sclerotic Cataract"));
});

test("a word reading is a token, not a fact: it does not move a picture it does not bear on", () => {
  const V = { symptoms: ["distortion", "reduced_vision"], temporal: { onset: "gradual" } };
  const with_ = names(run(V, 75)).slice(0, 3);
  const save = C.engineWordTokens; C.engineWordTokens = function () {};
  try { assert.deepStrictEqual(with_, names(run(V, 75)).slice(0, 3)); } finally { C.engineWordTokens = save; }
});

test("everyday words reach the finding they name", () => {
  const p = (x) => Array.from(C.parseComplaintText(x));
  assert.ok(p("blood spot in my eye since morning").includes("red_patch"));
  assert.ok(!p("red patch on the white of my eye").includes("redness"), "a red patch is not a red eye");
  const face = p("cannot close my right eye, face drooping");
  assert.ok(face.includes("lagophthalmos") && face.includes("facial_weakness"));
  assert.ok(!face.includes("near_blur") && !face.includes("ptosis"), "not near work, not a drooping lid");
  assert.ok(p("droopy eyelids").includes("ptosis"));
  assert.ok(p("headache and vomiting with vision blacking out").includes("transient_vision_loss"));
  assert.ok(!p("i had a blackout yesterday").includes("transient_vision_loss"), "fainting is not loss of sight");
  assert.ok(p("rash on my forehead and eye pain").includes("dermatomal_rash"));
  assert.ok(p("my number keeps changing").includes("progressive_blur"));
  assert.ok(p("side vision getting less").includes("peripheral_field_loss") && !p("side vision getting less").includes("reduced_vision"));
  assert.ok(p("injury with a cricket ball, eye painful").includes("recent_eye_trauma"));
  assert.ok(p("old injury years ago").includes("trauma_history"));
  assert.ok(p("chemical fell in my eye").includes("chemical_splash") && !p("lime juice in my eye").includes("chemical_splash"));
});

test("the three new chips exist and reach their conditions", () => {
  const all = {}; for (const g in C.SYM_CATS) Object.assign(all, C.SYM_CATS[g]);
  for (const k of ["red_patch", "lagophthalmos", "dermatomal_rash"]) assert.ok(all[k], k);
  assert.strictEqual(names(run({ symptoms: ["red_patch"] }, 60))[0], "Subconjunctival Hemorrhage");
  assert.strictEqual(names(run({ symptoms: ["lagophthalmos"], temporal: { onset: "acute" } }, 45))[0], "Facial Nerve Palsy (Bell's) — Ocular");
  assert.strictEqual(names(run({ symptoms: ["dermatomal_rash", "pain_severe"] }, 65))[0], "Herpes Zoster Ophthalmicus (Corneal)");
});

test("conditions found by looking bring up the test that finds them, not a row", () => {
  const fb = run({ symptoms: ["foreign_body_sensation", "irritation", "watering"] }, 65);
  assert.match(next(fb), /lash direction.*lid turns in or out.*evert the upper lid.*pterygium/);
  assert.ok(!names(fb).some((n) => /Pterygium|Entropion|Trichiasis/.test(n)));
  assert.match(next(run({ symptoms: ["halos"] }, 55)), /angle.*gonioscopy/);
  assert.match(next(run({ symptoms: [] }, 45)), /Age 40 or over: measure the eye pressure/);
  assert.doesNotMatch(next(run({ symptoms: [] }, 30)), /Age 40 or over/);
  assert.match(next(run({ symptoms: ["reduced_vision"] }, 70)), /dilated fundus/);
  assert.match(next(run({ cc: "growth on my eye" }, 50)), /pinguecula, pterygium/);
  /* same-day lines come first */
  assert.match(next(run({ symptoms: ["headache", "vomiting", "transient_vision_loss"] }, 30)).split(" || ")[0], /optic discs today/);
  assert.match(next(run({ cc: "face drooping since this morning" }, 50)).split(" || ")[0], /forehead moves.*stroke/);
  assert.match(next(run({ symptoms: ["recent_eye_trauma", "pain"] }, 25)).split(" || ")[0], /open wound before pressing/);
});

test("a recorded step stops its next-test line, and a specific line already there stays", () => {
  assert.doesNotMatch(next(run({ symptoms: ["halos"], completed: ["gonioscopy"] }, 55)), /angle/);
  /* the steroid line asks for the pressure itself; the age line does not replace it */
  const steroid = next(run({ symptoms: ["steroid_history"] }, 58));
  assert.match(steroid, /Corticosteroid use recorded/);
  assert.doesNotMatch(steroid, /Age 40 or over/);
});

test("a route from the complaint alone starts low, and says what would confirm it", () => {
  const dry = C.KNOWLEDGE_ALL.find((c) => c.name === "Dry Eye Disease - Evaporative (MGD)");
  const had = dry.complaint_req;
  dry.complaint_req = [["burning", "grittiness"]];
  C.rebuildKbIndexes();
  try {
    const o = run({ symptoms: ["burning", "grittiness"] }, 45);
    const d = Array.from(o.dxList).find((x) => x.n === dry.name);
    assert.ok(d, "listed from burning and grittiness");
    const own = Array.from(run({ symptoms: ["dryness", "burning", "grittiness"] }, 45).dxList).find((x) => x.n === dry.name);
    assert.ok(d.prob < own.prob, "starts below the same condition met by its own required finding");
    assert.ok(Array.from(d.fromComplaint).includes("dryness") && Array.from(d.fromComplaint).includes("TBUT_reduced"));
    vm.runInContext(fs.readFileSync(path.join(__dirname, "..", "js", "kb-signoffs.js"), "utf8"), C, { filename: "kb-signoffs.js" });
    assert.ok(C.signoffCanonical(dry, false).includes("complaint_req="), "the route is part of what is signed");
    const plain = Object.assign({}, dry, { complaint_req: undefined });
    assert.ok(!C.signoffCanonical(plain, false).includes("complaint_req"), "conditions without one keep their fingerprint");
  } finally { dry.complaint_req = had; C.rebuildKbIndexes(); }
});
