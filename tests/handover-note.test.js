/* A note for the next clinician (founder ask 2026-12-25). */
"use strict";
const test = require("node:test");
const assert = require("node:assert");
const fs = require("fs"), path = require("path"), vm = require("vm");
const { createEngine } = require("../tools/lib/load-engine");
const read = (f) => fs.readFileSync(path.resolve(__dirname, "..", f), "utf8");

function setup(visits) {
  const ctx = createEngine().context;
  ctx.__visits = visits;
  vm.runInContext("var CU = null, CP = 'p1', CV = 'now'; function getPatientVisits() { return __visits; } function renderMain() {}", ctx);
  ["js/dom-escape.js", "js/clinician-dx.js"].forEach((f) => vm.runInContext(read(f), ctx, { filename: f }));
  return (c) => vm.runInContext(c, ctx);
}
const visit = (id, plan, status) => ({ id, date: "2026-12-20", status: status || "completed", data: { plan } });

test("a note left for the next visit shows at the start of the next one", () => {
  const run = setup([visit("v1", { handover: "Uncooperative; repeat dilation with parent", handover_for: "Next visit" })]);
  assert.match(run("handoverBannerHtml()"), /Uncooperative; repeat dilation with parent/);
});

test("a note meant only for the referral does not show at the next visit, and goes in the letter", () => {
  const run = setup([visit("v1", { handover: "Needs an interpreter", handover_for: "The referral" })]);
  assert.strictEqual(run("handoverBannerHtml()"), "");
  assert.match(run("handoverLetterLine({ plan: { handover: 'Needs an interpreter', handover_for: 'The referral' } })"), /Please note: Needs an interpreter/);
  assert.strictEqual(run("handoverLetterLine({ plan: { handover: 'x', handover_for: 'Next visit' } })"), "");
});

test("an unfinished visit's note is not handed on, and the chips add words once", () => {
  const run = setup([visit("v1", { handover: "Anxious", handover_for: "Both" }, "in_progress")]);
  assert.strictEqual(run("handoverBannerHtml()"), "");
  run("V = blankVisit(); handoverAddChip('Anxious'); handoverAddChip('Anxious'); handoverAddChip('Hard of hearing');");
  assert.strictEqual(run("V.plan.handover"), "Anxious; Hard of hearing");
  assert.strictEqual(run("V.plan.handover_for"), "Next visit");
});

/* ── v1.19.83: for whom, closed when dealt with, and what could not be done ── */

function setupFull(visits) {
  const ctx = createEngine().context;
  ctx.__visits = visits;
  vm.runInContext("var CU = null, CP = 'p1', CV = 'now'; function getPatientVisits() { return __visits; } function renderMain() {}", ctx);
  ["js/dom-escape.js", "js/section-status.js", "js/clinician-dx.js"].forEach((f) => vm.runInContext(read(f), ctx, { filename: f }));
  return (c) => vm.runInContext(c, ctx);
}

test("a note is addressed to a department and stays until it is marked dealt with", () => {
  const run = setupFull([visit("v1", { handover: "Check fusion at near", handover_for: "Next visit", handover_to: "Orthoptics / binocular vision" })]);
  run("V = blankVisit(); window = { prompt: function () { return 'Cover test and NPC done'; } };");
  assert.match(run("handoverBannerHtml()"), /for Orthoptics \/ binocular vision:.*Check fusion at near/);
  assert.match(run("handoverBannerHtml()"), /Mark as dealt with/);
  run("handoverClose()");
  assert.match(run("V.plan.handover_done"), /dealt with on .*: Cover test and NPC done/);
  assert.match(run("handoverBannerHtml()"), /Dealt with:/);
  /* A later visit, after the one that closed it, shows nothing. */
  const later = setupFull([visit("v2", { handover_done_ref: "v1", handover_done: "done" }), visit("v1", { handover: "Check fusion at near", handover_for: "Next visit" })]);
  later("V = blankVisit();");
  assert.strictEqual(later("handoverBannerHtml()"), "");
});

test("a test not done, or marked unreliable, is handed on even with no note", () => {
  const v1 = visit("v1", {});
  v1.data.sectionStatus = { fundus: { state: "not_done", reason: "Unable to cooperate" } };
  v1.data.sectionReliability = { va: { reason: "Poor cooperation" } };
  const run = setupFull([v1]);
  run("V = blankVisit();");
  const b = run("handoverBannerHtml()");
  assert.match(b, /Not done then:.*Fundus \/ Posterior \(Unable to cooperate\)/);
  assert.match(b, /Results not trusted then:.*Visual Acuity \(Poor cooperation\)/);
});

test("results marked unreliable are never read as normal, and the step is still suggested", () => {
  const { createUiPresenter } = require(path.join(__dirname, "..", "tools/lib/ui-presentation"));
  const P = createUiPresenter();
  const fired = vm.runInContext("normalResultsFired", P.eng.context);
  const V = { boxes_start_empty: true, gon: { od: { s: "Open (Grade 4)" }, os: { s: "Open (Grade 4)" } } };
  assert.ok(fired(V).some((r) => r.id === "angle_open"));
  V.sectionReliability = { gonioscopy: { reason: "Poor view" } };
  assert.ok(!fired(V).some((r) => r.id === "angle_open"));
  vm.runInContext("V = { completed: ['gonioscopy'], sectionReliability: { gonioscopy: { reason: 'Poor view' } } }", P.eng.context);
  assert.strictEqual(vm.runInContext("nextTestStepDone('gonioscopy', 'narrow_angle', {})", P.eng.context), false);
  vm.runInContext("V = { completed: ['gonioscopy'] }", P.eng.context);
  assert.strictEqual(vm.runInContext("nextTestStepDone('gonioscopy', 'narrow_angle', {})", P.eng.context), true);
});

test("the letter names whom the note is for", () => {
  const run = setup([]);
  assert.match(run("handoverLetterLine({ plan: { handover: 'Needs an interpreter', handover_for: 'Both', handover_to: 'Retina' } })"), /Please note \(for Retina\): Needs an interpreter/);
});
