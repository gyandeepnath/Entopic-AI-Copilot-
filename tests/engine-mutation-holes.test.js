/* ═══════════════════════════════════════════════════════════════ */
/* FOUR ENGINE BEHAVIOURS NO TEST PINNED (mutation run, 2026-12-15) */
/*                                                                  */
/*   node tools/mutation-test.js --target engine                    */
/*                                                                  */
/* found four changes to the engine that alter clinical output and  */
/* still left the suite green. Each test below fails on the         */
/* matching mutant:                                                 */
/*   1. engine.js accommodation: "&&" -> "||" reads a blank          */
/*      amplitude as 0 D and flags reduced accommodation in anyone   */
/*      whose age is known.                                          */
/*   2. engine.js sparse-evidence penalty removed: a one-symptom     */
/*      differential doubles in confidence.                          */
/*   3. engine.js Van Herick OS: "&&" -> "||" fires "gonioscopy      */
/*      before dilation" for the left eye on every exam.             */
/*   4. engine-evidence.js de-duplication removed: a token listed    */
/*      twice in a condition counts twice.                           */
/* ═══════════════════════════════════════════════════════════════ */
"use strict";

const test = require("node:test");
const assert = require("node:assert");
const vm = require("node:vm");
const { createEngine } = require("../tools/lib/load-engine");

test("a blank accommodation amplitude is not read as reduced accommodation", () => {
  const e = createEngine();
  for (const age of [8, 30, 50, 70]) {
    const out = e.runCase({ bv: { acc_od: "", acc_os: "" }, symptoms: ["eye_strain"] }, { age });
    assert.deepStrictEqual([...out.tokens].filter((t) => /amplitude/.test(t)), [],
      "no amplitude token at age " + age + " when nothing was measured");
  }
});

test("a measured low amplitude still flags reduced accommodation", () => {
  const e = createEngine();
  const out = e.runCase({ bv: { acc_od: "2", acc_os: "2" }, symptoms: ["eye_strain"] }, { age: 20 });
  assert.ok(out.tokens.indexOf("reduced_amplitude") >= 0, "2 D at age 20 is below Hofstetter's minimum");
});

test("a one-symptom differential is held at half confidence", () => {
  const e = createEngine();
  const weight = vm.runInContext("SCORE_WEIGHTS.sparse_evidence", e.context);
  assert.ok(weight > 0 && weight < 1, "the sparse-evidence weight is a real penalty");
  const sparse = e.runCase({ symptoms: ["flashes"] }, { age: 55 }).dxList[0];
  vm.runInContext("SCORE_WEIGHTS.sparse_evidence = 1", e.context);
  const unpenalised = e.runCase({ symptoms: ["flashes"] }, { age: 55 }).dxList[0];
  assert.strictEqual(sparse.n, unpenalised.n, "same leading condition");
  assert.ok(Math.abs(sparse.prob - unpenalised.prob * weight) < 1e-9,
    `flashes alone scores ${sparse.prob}, expected ${unpenalised.prob} x ${weight}`);
  assert.ok(sparse.prob <= 0.35, "a single symptom never reads as a confident call");
});

test("Van Herick warns only for the eye that was graded narrow", () => {
  const e = createEngine();
  const vh = (out) => [...out.alerts].filter((a) => /Van Herick/.test(a.m)).map((a) => a.m);
  const none = e.runCase({ symptoms: ["dryness"] }, { age: 50 });
  assert.deepStrictEqual(vh(none), [], "no angle graded, no angle warning");
  const odOnly = e.runCase({ sl: { od: { vh: "2" }, os: { vh: "" } }, symptoms: ["dryness"] }, { age: 50 });
  assert.strictEqual(vh(odOnly).length, 1, "one warning");
  assert.ok(/ OD /.test(vh(odOnly)[0]), "and it names the right eye");
  const osOnly = e.runCase({ sl: { od: { vh: "" }, os: { vh: "1" } }, symptoms: ["dryness"] }, { age: 50 });
  assert.strictEqual(vh(osOnly).length, 1, "one warning");
  assert.ok(/ OS /.test(vh(osOnly)[0]), "and it names the left eye");
});

test("a token listed twice in a condition counts once", () => {
  const e = createEngine();
  const cls = vm.runInContext(
    'engineEvidenceClasses({ req: ["a", "a"], sup: ["b", "c", "b"], tests: ["c", "d", "d"] })', e.context);
  assert.deepStrictEqual(Array.from(cls.req), ["a"]);
  assert.deepStrictEqual(Array.from(cls.tests), ["c", "d"], "an objective test is not also supportive");
  assert.deepStrictEqual(Array.from(cls.sup), ["b"]);
});
