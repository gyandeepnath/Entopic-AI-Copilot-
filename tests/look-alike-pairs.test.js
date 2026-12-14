/* ═══════════════════════════════════════════════════════════════ */
/* LOOK-ALIKE PAIRS — founder decision 2026-12-14                   */
/* (Oct 27 review: three pairs the engine could not separate)       */
/*                                                                  */
/* "Add all three findings": each condition now requires a slit-    */
/* lamp finding that its look-alike does not need.                  */
/*   1. Punctal Stenosis needs "Punctal stenosis (narrowed /        */
/*      closed punctum)"; older age only supports it.               */
/*   2. Aniridia needs "Iris hypoplasia (aniridia)";               */
/*      transillumination defects only support it.                  */
/*   3. Anterior Polar Cataract needs "Anterior polar opacity";     */
/*      gradual blur and family history only support it.            */
/* ═══════════════════════════════════════════════════════════════ */
"use strict";

const test = require("node:test");
const assert = require("node:assert");
const { createEngine } = require("../tools/lib/load-engine");
const { loadKnowledgeBase } = require("../tools/lib/load-kb");

const eng = createEngine();
const FINDING_TOKEN_MAP = loadKnowledgeBase().FINDING_TOKEN_MAP;
const run = (symptoms, age) => eng.runCase({ symptoms }, { age: String(age) });
const names = (s, a) => Array.from(run(s, a).dxList).map((d) => d.n);

test("the three new exam findings map to their tokens", () => {
  assert.deepStrictEqual(Array.from(FINDING_TOKEN_MAP["Punctal stenosis (narrowed / closed punctum)"]), ["punctal_stenosis"]);
  assert.deepStrictEqual(Array.from(FINDING_TOKEN_MAP["Iris hypoplasia (aniridia)"]), ["iris_hypoplasia"]);
  assert.deepStrictEqual(Array.from(FINDING_TOKEN_MAP["Anterior polar opacity"]), ["anterior_polar_opacity"]);
});

test("watering in an older patient no longer lists Punctal Stenosis without the punctum finding", () => {
  assert.ok(!names(["watering"], 70).includes("Punctal Stenosis"));
});

test("a narrowed punctum puts Punctal Stenosis first", () => {
  assert.strictEqual(names(["watering", "punctal_stenosis"], 70)[0], "Punctal Stenosis");
});

test("the albinism picture no longer ties with Aniridia", () => {
  const n = names(["nystagmus_other_eye", "glare", "photophobia", "transillumination_defects"], 8);
  assert.strictEqual(n[0], "Ocular Albinism");
  assert.ok(!n.includes("Aniridia"), n.join(", "));
});

test("iris hypoplasia puts Aniridia first", () => {
  assert.strictEqual(names(["photophobia", "iris_hypoplasia", "nystagmus_other_eye"], 8)[0], "Aniridia");
});

test("gradual blur with a family history no longer lists Anterior Polar Cataract", () => {
  assert.ok(!names(["gradual_blur", "family_history"], 30).includes("Anterior Polar Cataract"));
  assert.ok(!names(["gradual_blur", "family_history"], 70).includes("Anterior Polar Cataract"));
});

test("an anterior polar opacity puts Anterior Polar Cataract first", () => {
  assert.strictEqual(names(["anterior_polar_opacity"], 5)[0], "Anterior Polar Cataract");
});
