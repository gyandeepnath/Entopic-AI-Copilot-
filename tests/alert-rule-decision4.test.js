"use strict";
/* Founder decision 4 of the review list (2026-12-21): "Change the rule".
   The partial-match rule kept common urgent signs out of new conditions,
   because listing sudden vision loss or vitreous haemorrhage in a sixth
   condition stopped it counting as distinctive. The change: both signs raise
   their OWN urgent alert, so their early warning no longer depends on how many
   conditions list them, and both are listed again where they are clinically
   true. The count rule for condition-named banners stays at 5: looser rules
   were measured and put banners on benign pictures (choroidal naevus naming
   conjunctival melanoma, CRVO naming leukaemic retinopathy, nystagmus naming
   skew deviation). */
const test = require("node:test");
const assert = require("node:assert");
const vm = require("node:vm");
const { createEngine } = require("../tools/lib/load-engine");

const eng = createEngine();
const run = (symptoms, age) => eng.runCase({ symptoms }, { age: String(age || 60) });
const urgent = (r) => (r.alerts || []).filter((a) => a.l === "urgent").map((a) => a.m);
const listedBy = (t) => vm.runInContext("engineTokenDf().df", eng.context)[t] || 0;

test("vitreous haemorrhage raises its own urgent alert on the sign alone", () => {
  assert.ok(urgent(run(["vitreous_hemorrhage"])).some((m) => /^Vitreous haemorrhage — URGENT/.test(m)));
});

test("sudden vision loss still raises its own alert and names CRAO and AION", () => {
  const u = urgent(run(["sudden_vision_loss"], 72));
  assert.ok(/^Sudden vision loss/.test(u[0]));
  assert.ok(u.some((m) => /Central Retinal Artery Occlusion/.test(m)));
  assert.ok(u.some((m) => /Ischemic Optic Neuropathy \(AION\)/.test(m)));
  assert.ok(u.some((m) => /Giant Cell Arteritis/.test(m)), "over 50: GCA is named too");
});

test("Terson syndrome is still named on vitreous haemorrhage with headache", () => {
  assert.ok(urgent(run(["vitreous_hemorrhage", "headache"], 45)).some((m) => /Terson/.test(m)));
});

test("both signs are listed again where clinically true (more than the old limit of 5)", () => {
  assert.ok(listedBy("sudden_vision_loss") > 5, "sudden vision loss: " + listedBy("sudden_vision_loss"));
  assert.ok(listedBy("vitreous_hemorrhage") > 5, "vitreous haemorrhage: " + listedBy("vitreous_hemorrhage"));
});

test("the condition-named partial-match limit is unchanged, and common signs raise nothing", () => {
  assert.strictEqual(vm.runInContext('scoreThreshold("derived_alert_partial_df_max", -1)', eng.context), 5);
  for (const t of ["redness", "fever", "bilateral", "sudden_onset", "pain", "headache", "blur", "watering"]) {
    assert.strictEqual(urgent(run([t], 40)).length, 0, t + " alone must not raise an urgent alert");
  }
});
