/* ═══════════════════════════════════════════════════════════════ */
/* THIN DEFINITIONS — founder decision 2026-12-14                   */
/* (Oct 27 review: one common symptom named a specific diagnosis)   */
/*                                                                  */
/* "All five fixes":                                                 */
/*   1. Traumatic Iritis needs recent eye trauma, not pain alone.    */
/*   2. Diabetic Retinopathy needs a diabetes history; blur only     */
/*      supports it (DR is often symptom-free).                     */
/*   3. HZO (Corneal) needs the zoster rash, which can now be        */
/*      recorded as a lid/adnexa finding.                            */
/*   4. Lens-induced Uveitis needs a white (mature/hypermature)      */
/*      cataract.                                                    */
/*   5. Microbial Keratitis and Corneal Ulcer count very high IOP    */
/*      and a narrow angle against them, so they stop riding on an   */
/*      angle-closure picture but are still listed early.            */
/* ═══════════════════════════════════════════════════════════════ */
"use strict";

const test = require("node:test");
const assert = require("node:assert");
const { createEngine } = require("../tools/lib/load-engine");

const eng = createEngine();
const run = (symptoms, age) => eng.runCase({ symptoms }, { age: String(age) });
const names = (s, a) => Array.from(run(s, a).dxList).map((d) => d.n);
const prob = (s, a, n) => { const d = Array.from(run(s, a).dxList).find((x) => x.n === n); return d ? d.prob : 0; };

test("pain alone no longer lists Traumatic Iritis or Lens-induced Uveitis", () => {
  const n = names(["pain"], 30);
  assert.ok(!n.includes("Traumatic Iritis"), n.join(", "));
  assert.ok(!n.includes("Lens-induced Uveitis"), n.join(", "));
});

test("pain after a blow to the eye leads with Traumatic Iritis", () => {
  assert.strictEqual(names(["pain", "recent_eye_trauma", "photophobia"], 30)[0], "Traumatic Iritis");
});

test("blur alone no longer lists Diabetic Retinopathy; diabetes with fundus signs does", () => {
  assert.ok(!names(["blur"], 50).includes("Diabetic Retinopathy"));
  assert.strictEqual(names(["diabetes_history", "microaneurysms", "hemorrhages"], 50)[0], "Diabetic Retinopathy");
});

test("HZO needs the rash, and the rash can be recorded as a finding", () => {
  assert.ok(!names(["pain_severe"], 40).includes("Herpes Zoster Ophthalmicus (Corneal)"));
  assert.strictEqual(names(["pain_severe", "dermatomal_rash", "photophobia", "redness"], 70)[0],
    "Herpes Zoster Ophthalmicus (Corneal)");
  const map = require("node:vm").runInContext("FINDING_TOKEN_MAP", eng.context);
  assert.ok(Object.values(map).some((t) => t.includes("dermatomal_rash")), "no finding records the zoster rash");
});

test("Lens-induced Uveitis leads on pain with a white cataract", () => {
  assert.strictEqual(names(["pain", "white_cataract", "redness"], 75)[0], "Lens-induced Uveitis");
});

test("on a textbook angle closure, keratitis and ulcer fall well behind", () => {
  const AC = ["pain_severe", "halos", "redness", "vomiting", "very_high_iop", "narrow_angle", "corneal_edema"];
  assert.strictEqual(names(AC, 62)[0], "Acute Angle Closure Crisis");
  for (const n of ["Microbial Keratitis", "Corneal Ulcer"]) assert.ok(prob(AC, 62, n) < 0.3, n + " still high");
});

test("severe pain in a contact lens wearer still lists keratitis first", () => {
  const n = names(["pain_severe", "photophobia", "redness", "contact_lens_use"], 25);
  assert.ok(["Microbial Keratitis", "Corneal Ulcer"].includes(n[0]), n.join(", "));
});

/* ── Second round, founder decision 2026-12-14: "All four, keep angle closure" ── */

test("pain alone no longer lists Herpetic Anterior Uveitis; its own picture leads", () => {
  assert.ok(!names(["pain"], 30).includes("Herpetic Anterior Uveitis"));
  assert.strictEqual(names(["pain", "photophobia", "cells_present", "high_iop", "reduced_corneal_sensation", "iris_atrophy", "recurrent_episode"], 45)[0], "Herpetic Anterior Uveitis");
});

test("blur alone no longer lists Posterior Uveitis, CRVO or Corneal Edema", () => {
  const n = names(["blur"], 50);
  for (const c of ["Posterior Uveitis", "Central Retinal Vein Occlusion (CRVO)", "Corneal Edema"]) assert.ok(!n.includes(c), c + " in " + n.join(", "));
});

test("CRVO leads on dilated tortuous veins with flame haemorrhages", () => {
  assert.strictEqual(names(["blur", "sudden_onset", "flame_hemorrhages", "dilated_tortuous_veins", "hypertension_history"], 68)[0], "Central Retinal Vein Occlusion (CRVO)");
});

test("Corneal Edema leads on the corneal oedema finding; Posterior Uveitis is listed with vitreous cells", () => {
  assert.strictEqual(names(["blur", "halos", "morning_blur", "corneal_edema"], 70)[0], "Corneal Edema");
  assert.ok(names(["blur", "floaters", "vitreous_cells"], 40).includes("Posterior Uveitis"));
});

test("Acute Angle Closure Crisis is still listed on severe pain alone (kept on purpose)", () => {
  assert.strictEqual(names(["pain_severe"], 60)[0], "Acute Angle Closure Crisis");
});


/* DR and CRVO listed the exam token "hemorrhages", which no finding produces,
   so recording the haemorrhages never counted. They now name the tokens the
   exam findings "Dot-blot hemorrhages" and "Flame hemorrhages" emit. */
test("DR and CRVO exam tokens are ones an exam finding can actually record", () => {
  const { loadKnowledgeBase } = require("../tools/lib/load-kb");
  const kb = loadKnowledgeBase();
  const emitted = new Set();
  for (const toks of Object.values(kb.FINDING_TOKEN_MAP)) for (const t of toks) emitted.add(t);
  for (const name of ["Diabetic Retinopathy", "Central Retinal Vein Occlusion (CRVO)"]) {
    const c = Array.from(kb.KNOWLEDGE_ALL).find((x) => x.name === name);
    const dead = Array.from(c.tests).filter((t) => !emitted.has(t));
    assert.deepStrictEqual(dead, [], name + " lists exam tokens nothing records: " + dead.join(", "));
  }
  const p = (s) => Array.from(run(s, 60).dxList).find((d) => d.n === "Diabetic Retinopathy").prob;
  assert.ok(p(["diabetes_history", "blur", "dot_blot_hemorrhages"]) > p(["diabetes_history", "blur"]),
    "recording dot-blot haemorrhages should raise Diabetic Retinopathy");
});


/* "Transillumination defects" also recorded a past episode. TIDs come from
   pigment dispersion and albinism too, and the extra token completed Sarcoid
   Uveitis (pain + past episode): pain with TIDs named it at 54%. */
test("transillumination defects no longer record a past episode", () => {
  const { loadKnowledgeBase } = require("../tools/lib/load-kb");
  const kb = loadKnowledgeBase();
  assert.deepStrictEqual(Array.from(kb.FINDING_TOKEN_MAP["Transillumination defects"]), ["transillumination_defects"]);
  assert.ok(names(["pain", "transillumination_defects"], 45).indexOf("Sarcoid Uveitis") < 0,
    "pain with TIDs should not name Sarcoid Uveitis");
  const red = names(["pain", "photophobia", "redness", "transillumination_defects"], 45);
  assert.ok(red.indexOf("Herpetic Anterior Uveitis") >= 0 && red.indexOf("Herpetic Anterior Uveitis") <= 1,
    "Herpetic AU stays in the top two on a painful red eye with TIDs");
});
