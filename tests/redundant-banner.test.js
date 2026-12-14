/* ═══════════════════════════════════════════════════════════════ */
/* REDUNDANT DERIVED BANNERS — founder decision 2026-12-14          */
/* (Oct 27 review follow-up: keratitis banners on angle closure)    */
/*                                                                  */
/* A condition with a recorded finding against it adds no second    */
/* automatic urgent banner when a higher-scoring urgent condition   */
/* already has one. It is still listed. Alone, it still raises its  */
/* own banner.                                                      */
/* ═══════════════════════════════════════════════════════════════ */
"use strict";

const test = require("node:test");
const assert = require("node:assert");
const { createEngine } = require("../tools/lib/load-engine");

const eng = createEngine();
const derivedBannerRedundant = eng.sandbox.derivedBannerRedundant;
const run = (symptoms, age) => eng.runCase({ symptoms }, { age: String(age) });
const banners = (s, a) => Array.from(run(s, a).alerts || []).filter((x) => x.derived).map((x) => x.condition);
const names = (s, a) => Array.from(run(s, a).dxList).map((d) => d.n);

const ANGLE_CLOSURE = ["pain_severe", "halos", "redness", "vomiting", "very_high_iop", "narrow_angle", "corneal_edema"];

test("angle closure keeps its own banner and drops the keratitis banners", () => {
  const b = banners(ANGLE_CLOSURE, 62);
  assert.ok(b.includes("Acute Angle Closure Crisis"), b.join(", "));
  assert.ok(!b.includes("Microbial Keratitis"), b.join(", "));
  assert.ok(!b.includes("Corneal Ulcer"), b.join(", "));
});

test("the keratitis entries are still listed on the angle-closure picture", () => {
  const n = names(ANGLE_CLOSURE, 62);
  assert.ok(n.includes("Microbial Keratitis") && n.includes("Corneal Ulcer"), n.join(", "));
});

test("without gonioscopy, high IOP alone still stops the keratitis banners", () => {
  const b = banners(["pain_severe", "halos", "redness", "vomiting", "very_high_iop", "corneal_edema"], 62);
  assert.ok(b.includes("Acute Angle Closure Crisis"), b.join(", "));
  assert.ok(!b.includes("Microbial Keratitis"), b.join(", "));
});

test("contact lens keratitis keeps its keratitis banners", () => {
  const b = banners(["pain_severe", "photophobia", "redness", "reduced_vision", "contact_lens_use"], 25);
  assert.ok(b.includes("Microbial Keratitis"), b.join(", "));
  assert.ok(b.includes("Corneal Ulcer"), b.join(", "));
});

test("a contradicted condition with no higher banner still raises its own", () => {
  assert.strictEqual(derivedBannerRedundant({ score: 0.3, _evidence: { contradicted: ["x"] } }, []), false);
  assert.strictEqual(derivedBannerRedundant({ score: 0.3, _evidence: { contradicted: ["x"] } }, [{ score: 0.9 }]), true);
  assert.strictEqual(derivedBannerRedundant({ score: 0.3, _evidence: { contradicted: [] } }, [{ score: 0.9 }]), false);
});
