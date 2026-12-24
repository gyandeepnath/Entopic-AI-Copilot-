"use strict";
/* Decision 46 (v1.19.69): outer (temporal) field loss gets a warning about the
   chiasm; sudden onset, severe pain or double vision make it urgent with a
   same-day hospital referral; one eye only asks for a dilated retinal look. */
const test = require("node:test");
const assert = require("node:assert");
const { createUiPresenter } = require("../tools/lib/ui-presentation");
const P = createUiPresenter();
const run = (req, age) => { const b = P.build({ name: "x", req, sup: [], con: [], temporal: ["gradual"] }); b.P.age = String(age || 50); return Array.from(P.eng.runCase(b.V, b.P).alerts || []); };
const chiasm = (a) => a.filter((x) => /^Outer \(temporal\) field loss/.test(x.m));

test("in both eyes: a warning that names the chiasm and brain imaging within days", () => {
  for (const age of [8, 35, 65]) {
    const a = chiasm(run(["temporal_field_loss", "bilateral"], age));
    assert.strictEqual(a.length, 1, "age " + age);
    assert.strictEqual(a[0].l, "warn");
    assert.match(a[0].m, /optic chiasm.*brain imaging within days/);
    assert.doesNotMatch(a[0].m, /retinal detachment/);
  }
});

test("eye not stated: both the chiasm and a retinal cause, with a dilated look", () => {
  const a = chiasm(run(["temporal_field_loss"]));
  assert.strictEqual(a[0].l, "warn");
  assert.match(a[0].m, /one eye only, dilate and look for a retinal cause such as a nasal retinal detachment/);
  assert.match(a[0].m, /same day if it came on suddenly or with severe headache, double vision or falling vision/);
});

test("each same-day sign makes it urgent and sends the patient to hospital today", () => {
  for (const [sign, word] of [["sudden_onset", "sudden onset"], ["pain_severe", "severe pain"], ["diplopia", "double vision"], ["horizontal_diplopia", "double vision"], ["vertical_diplopia", "double vision"]]) {
    const a = chiasm(run(["temporal_field_loss", "bilateral", sign]));
    assert.strictEqual(a[0] && a[0].l, "urgent", sign);
    assert.match(a[0].m, new RegExp("with " + word + " — URGENT: send to hospital today"));
    assert.match(a[0].m, /cortisol deficiency/);
  }
});

test("no outer field loss, no chiasm warning", () => {
  assert.strictEqual(chiasm(run(["reduced_vision", "headache"])).length, 0);
});
