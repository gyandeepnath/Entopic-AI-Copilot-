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
