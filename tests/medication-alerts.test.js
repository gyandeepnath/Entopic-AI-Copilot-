/* Founder decision 24 (2026-12-24, "Fix reading and advice"): the Advisory
   panel's Medication Alerts (js/ui-advisory.js, checkMedicationAlerts) read a
   mention the way the engine does, list high risk first, and carry a source.
   "No steroids" had shown three steroid alerts and "allergic to doxycycline" a
   doxycycline alert; `riskOrder[a.risk] || 3` had sorted high risk (0) last. */
"use strict";
const test = require("node:test");
const assert = require("node:assert");
const vm = require("vm");
const fs = require("fs");
const path = require("path");

function load() {
  const ctx = { console };
  vm.createContext(ctx);
  const root = path.join(__dirname, "..");
  for (const f of ["knowledge/medications.js", "js/medication-checker.js"]) vm.runInContext(fs.readFileSync(path.join(root, f), "utf8"), ctx);
  const src = fs.readFileSync(path.join(root, "js/ui-advisory.js"), "utf8");
  const i = src.indexOf("function checkMedicationAlerts");
  vm.runInContext(src.slice(i, src.indexOf("\n}\n", i) + 3), ctx);
  return ctx;
}
const ctx = load();
const alerts = (t) => Array.from(ctx.checkMedicationAlerts(t));

test("decision 24: negated and allergy mentions raise no medication alert", () => {
  assert.strictEqual(alerts("No steroids").length, 0);
  assert.strictEqual(alerts("Allergic to doxycycline").length, 0);
  assert.ok(alerts("Prednisolone 5mg").length > 0);
  assert.ok(alerts("Stopped prednisolone last year").length > 0, "past use still counts");
});

test("decision 24: high-risk effects come first", () => {
  const r = alerts("Prednisolone 5mg").map((a) => a.risk);
  assert.strictEqual(r[0], "high");
  assert.deepStrictEqual(r, r.slice().sort((a, b) => ({ high: 0, moderate: 1, low: 2 }[a] - { high: 0, moderate: 1, low: 2 }[b])));
});

test("decision 24: the four corrected drug notes", () => {
  const act = (t) => alerts(t).map((a) => a.action).join(" | ");
  assert.ok(/AAO 2016: baseline fundus exam/.test(act("hydroxychloroquine 200mg")) && /RCOphth 2020: no baseline test/.test(act("hydroxychloroquine 200mg")));
  assert.ok(/Asian patients test beyond the central macula/.test(act("hydroxychloroquine 200mg")));
  assert.ok(/yearly monitoring from 1 year of use \(RCOphth 2020\)/.test(act("chloroquine 250mg")));
  assert.ok(!/INR/.test(act("apixaban 5mg")) && !/INR/.test(act("rivaroxaban 20mg")));
  assert.ok(/INR/.test(act("warfarin 5mg")));
  assert.ok(/urgent referral, and same-day contact with the prescriber/.test(act("topiramate 50mg")) && /seizures/.test(act("topiramate 50mg")));
});

test("decision 24: every drug carries a source or is marked unsourced", () => {
  for (const m of vm.runInContext("MEDICATION_OCULAR_EFFECTS", ctx)) {
    assert.ok(typeof m.source === "string" && m.source.length > 10, m.drug);
  }
});

/* Founder decision 33 (2026-12-24, "Add the note"): when a child has only
   reduced vision and the list is empty, the empty state names refractive
   error and amblyopia, the first tests, and to look further if correction
   does not help. It ranks nothing. */
test("decision 33: the empty differential note for a child's reduced vision", () => {
  const vm2 = require("node:vm"), fs2 = require("node:fs"), p2 = require("node:path");
  const ctx2 = {}; vm2.createContext(ctx2);
  const src = fs2.readFileSync(p2.resolve(__dirname, "..", "js", "ui-advisory.js"), "utf8");
  const i = src.indexOf("function emptyDifferentialNote"), j = src.indexOf("\n}\n", i) + 3;
  vm2.runInContext(src.slice(i, j), ctx2);
  const child = ctx2.emptyDifferentialNote({ engine_tokens: ["reduced_vision", "paediatric_age"] });
  assert.ok(/refractive error or amblyopia/.test(child) && /cycloplegic refraction/.test(child) && /examine the fundus/.test(child));
  assert.ok(!/refractive/.test(ctx2.emptyDifferentialNote({ engine_tokens: ["reduced_vision", "age_over_40"] })));
});

/* Decision 37, fix 3: a typed hydroxychloroquine or chloroquine raises hcq_use,
   as its tick box does, and a negation, an allergy or a relative's does not. */
test("decision 37: typed hydroxychloroquine reaches HCQ retinopathy", () => {
  const { createEngine } = require("../tools/lib/load-engine");
  const e = createEngine();
  const tok = (m) => Array.from(e.runCase({ symptoms: ["bulls_eye_maculopathy"], hxM: { medications: m } }, { age: "55" }).tokens || []);
  for (const m of ["HCQS 200 mg daily", "Zy-Q 200", "chloroquine 250", "stopped HCQ last year"]) assert.ok(tok(m).includes("hcq_use"), m);
  for (const m of ["allergic to hydroxychloroquine", "no hydroxychloroquine", "mother takes hydroxychloroquine", "hydroquinone cream"]) assert.ok(!tok(m).includes("hcq_use"), m);
  const c = e.context.KNOWLEDGE_ALL.find((x) => x.name === "Hydroxychloroquine (Plaquenil) Retinopathy");
  assert.ok(c.sup.includes("hcq_use"));
});
