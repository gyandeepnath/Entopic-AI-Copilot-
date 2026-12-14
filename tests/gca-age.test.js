/* ═══════════════════════════════════════════════════════════════ */
/* GCA AGE FLOOR — founder decision 2026-12-14                      */
/*                                                                  */
/* Giant cell arteritis (Arteritic AION) required `older_age`, which */
/* fires at 60. A 55-year-old with sudden vision loss, headache, jaw */
/* claudication and scalp tenderness ranked it 4th at ~20%.          */
/*                                                                  */
/* The founder chose a separate token, `age_over_50`, used ONLY by    */
/* the two GCA entries. `older_age` stays at 60 so nothing else       */
/* moves. These tests pin both halves of that decision.               */
/* ═══════════════════════════════════════════════════════════════ */
"use strict";

const test = require("node:test");
const assert = require("node:assert");
const { createEngine } = require("../tools/lib/load-engine");

const eng = createEngine();
const tokens = (age) => eng.runCase({}, { age: String(age) }).tokens;
const names = (symptoms, age) =>
  Array.from(eng.runCase({ symptoms }, { age: String(age) }).dxList).map((d) => d.n);
const ARTERITIC = "Giant Cell Arteritis (Arteritic AION)";
const OCCULT = "Giant Cell Arteritis (Occult / Systemic)";
const CLASSIC = ["sudden_vision_loss", "headache", "jaw_claudication", "scalp_tenderness"];

test("age_over_50 fires from 50, and older_age still fires only from 60", () => {
  assert.ok(!tokens(49).includes("age_over_50"));
  assert.ok(tokens(50).includes("age_over_50"));
  assert.ok(!tokens(55).includes("older_age"), "older_age must not move with the GCA floor");
  assert.ok(tokens(60).includes("older_age"));
});

test("a 55-year-old with the classic picture leads with arteritic GCA", () => {
  assert.strictEqual(names(CLASSIC, 55)[0], ARTERITIC);
});

test("sudden vision loss and headache at 55 put arteritic GCA first", () => {
  assert.strictEqual(names(["sudden_vision_loss", "headache"], 55)[0], ARTERITIC);
});

test("under 50, arteritic GCA does not lead (behaviour unchanged below the floor)", () => {
  const n = names(["sudden_vision_loss", "headache"], 45);
  assert.notStrictEqual(n[0], ARTERITIC, "GCA led at 45: " + n.join(", "));
  assert.ok(n.indexOf(ARTERITIC) > n.indexOf("Central Retinal Artery Occlusion (CRAO)"));
});

test("only the two GCA entries use age_over_50", () => {
  const kb = require("node:vm").runInContext("KNOWLEDGE_ALL", eng.context);
  const using = Array.from(kb).filter((c) =>
    ["req", "sup", "con", "tests"].some((k) => (c[k] || []).includes("age_over_50"))).map((c) => c.name);
  assert.deepStrictEqual(using.sort(), [ARTERITIC, OCCULT].sort());
});
