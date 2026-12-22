"use strict";
/* Proposed for the founder's decision (2026-12-22), not live: Chorioretinal
   Coloboma required only a field defect (its other required finding, young_age,
   was replaced by "any age"), so every glaucoma picture with a field defect
   listed it second. It now requires the coloboma itself, a new Choroid finding. */
const test = require("node:test");
const assert = require("node:assert");
const { createEngine } = require("../tools/lib/load-engine");
const eng = createEngine();
const top = (s, age) => eng.runCase({ symptoms: s }, { age: String(age) }).dxList.map((d) => d.n);

test("ordinary glaucoma findings no longer list chorioretinal coloboma", () => {
  for (const age of [35, 45, 62]) {
    assert.ok(top(["field_defect", "high_iop", "increased_cd"], age).indexOf("Chorioretinal Coloboma") < 0, "age " + age);
  }
});

test("a recorded chorioretinal coloboma leads its own picture", () => {
  assert.strictEqual(top(["chorioretinal_coloboma"], 8)[0], "Chorioretinal Coloboma");
  assert.strictEqual(top(["chorioretinal_coloboma", "field_defect", "iris_coloboma"], 20)[0], "Chorioretinal Coloboma");
});
