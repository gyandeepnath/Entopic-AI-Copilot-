/* Decision 36 (2026-12-24): a child's headache with vomiting or limited
   abduction raises an urgent alert; with reduced vision, a check line.
   The exceptions are wording inside the alert, so nothing hides it. */
"use strict";

const test = require("node:test");
const assert = require("node:assert");
const { createEngine } = require("../tools/lib/load-engine");
const eng = createEngine();
const msgs = (sym, age) => (eng.runCase({ symptoms: sym }, { age: age }).alerts || []).map((a) => a.l + "|" + a.m);
const has = (list, s) => list.some((m) => m.indexOf(s) >= 0);

test("decision 36: vomiting or limited abduction in a child is urgent", () => {
  for (const age of ["5", "8", "12", "16", "17"]) {
    assert.ok(has(msgs(["headache", "vomiting"], age), "urgent|Headache in a child with vomiting"), age);
    assert.ok(has(msgs(["headache", "horizontal_diplopia", "limited_abduction"], age), "urgent|Headache in a child with limited abduction"), age);
  }
  assert.ok(has(msgs(["headache", "vomiting"], "8"), "usual attack of an already diagnosed migraine"));
});

test("decision 36: reduced vision with headache in a child gets the check line", () => {
  const m = msgs(["reduced_vision", "headache"], "8");
  assert.ok(has(m, "warn|Headache with reduced vision in a child"));
  assert.ok(!has(m, "Headache in a child with"));
});

test("decision 36: adults and swollen discs keep their own alerts only", () => {
  assert.ok(!has(msgs(["headache", "vomiting", "reduced_vision"], "18"), "in a child"));
  const d = msgs(["reduced_vision", "headache", "vomiting", "bilateral_disc_swelling"], "8");
  assert.ok(has(d, "urgent|Bilateral disc edema"));
  assert.ok(!has(d, "in a child"));
});
