/* ═══════════════════════════════════════════════════════════════ */
/* OLDER AGE NO LONGER COUNTS AGAINST CHRONIC CSC OR HYDROPS        */
/* Founder decision 2026-12-14 (Oct 27 review, age item, part 2).   */
/*                                                                  */
/* Both listed `older_age` (60+) as a contradiction. At 60 the       */
/* textbook chronic CSC picture fell from 1st (75%) to 8th (41%),    */
/* and acute hydrops on its own picture left the list entirely.      */
/* Older age is now neutral for both: it neither counts for nor      */
/* against them.                                                     */
/* ═══════════════════════════════════════════════════════════════ */
"use strict";

const test = require("node:test");
const assert = require("node:assert");
const vm = require("node:vm");
const { createEngine } = require("../tools/lib/load-engine");

const eng = createEngine();
const names = (symptoms, age) =>
  Array.from(eng.runCase({ symptoms }, { age: String(age) }).dxList).map((d) => d.n);
const CSC = "Central Serous Chorioretinopathy (Chronic)";
const HYDROPS = "Corneal Hydrops (Acute)";
const CSC_PICTURE = ["distortion", "stress_history", "central_blur", "micropsia", "recurrent_episode"];
const HYDROPS_PICTURE = ["corneal_edema", "irregular_astigmatism", "pain", "photophobia", "reduced_vision", "watering"];

test("neither entry lists older_age as a contradiction", () => {
  const kb = vm.runInContext("KNOWLEDGE_ALL", eng.context);
  for (const n of [CSC, HYDROPS]) {
    const c = Array.from(kb).find((x) => x.name === n);
    assert.ok(c, n + " missing from the KB");
    assert.ok(!(c.con || []).includes("older_age"), n + " still lists older_age against it");
  }
});

for (const age of [45, 60, 75]) {
  test("chronic CSC leads on its own picture at " + age, () => {
    assert.strictEqual(names(CSC_PICTURE, age)[0], CSC);
  });
}

for (const age of [30, 65]) {
  test("acute hydrops leads on its own picture at " + age, () => {
    assert.strictEqual(names(HYDROPS_PICTURE, age)[0], HYDROPS);
  });
}
