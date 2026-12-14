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
