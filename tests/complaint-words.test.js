/* ═══════════════════════════════════════════════════════════════ */
/* TYPED COMPLAINT WORDS (v1.14.1)                                  */
/* Gaps found in the 2026-12-21 audit: "reduced vision", "haloes",  */
/* nausea and vomiting emitted nothing from a typed complaint, and  */
/* "stringy discharge" was read as pus. Voice already mapped these  */
/* (js/speech-words.js); the typed path now agrees.                 */
/* ═══════════════════════════════════════════════════════════════ */
"use strict";
const test = require("node:test");
const assert = require("node:assert");
const vm = require("vm");
const { createEngine } = require("../tools/lib/load-engine");
const ctx = createEngine().context;
const p = (s) => JSON.parse(JSON.stringify(vm.runInContext("parseComplaintText(" + JSON.stringify(s) + ")", ctx)));

test("reduced vision in plain words", () => {
  for (const s of ["reduced vision in right eye", "my vision is reduced", "decreased vision", "poor eyesight", "can't see properly"]) {
    assert.ok(p(s).includes("reduced_vision"), s);
  }
  assert.ok(!p("blurred vision").includes("reduced_vision"));
  assert.ok(!p("no reduced vision").includes("reduced_vision"), "a denial stays a denial");
});

test("haloes, either spelling", () => {
  assert.ok(p("seeing haloes around lights").includes("halos"));
  assert.ok(p("halos at night").includes("halos"));
});

test("nausea and vomiting", () => {
  assert.ok(p("severe eye pain and vomiting").includes("vomiting"));
  assert.ok(p("feels nauseous").includes("vomiting"));
  assert.ok(!p("no vomiting").includes("vomiting"));
});

test("stringy discharge is mucus, not pus; pus is still pus", () => {
  assert.deepStrictEqual(p("stringy discharge"), ["stringy_mucus"]);
  assert.deepStrictEqual(p("thick yellow discharge"), ["purulent_discharge"]);
  assert.ok(p("sticky discharge").includes("purulent_discharge"), "unqualified discharge unchanged");
  assert.ok(p("stringy and thick yellow discharge").includes("purulent_discharge"));
  assert.deepStrictEqual(p("seeing green"), []);
});
