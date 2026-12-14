/* ═══════════════════════════════════════════════════════════════ */
/* THREE OPEN QUESTIONS FROM THE AI REVIEW — Claude, 2026-12-14     */
/* Founder's go-ahead: "Do all three". Not a clinical sign-off.     */
/*                                                                  */
/*   1. Keratic precipitates can be recorded (fine, stellate,       */
/*      mutton-fat). Stellate KPs count for Fuchs uveitis syndrome  */
/*      (SUN 2021) and no longer for Herpetic AU.                   */
/*   2. Active focal retinochoroiditis and a chorioretinal scar     */
/*      can be recorded; both count for Toxoplasma (SUN 2021).      */
/*   3. Disc edema, one- or two-sided, also records `disc_edema`,   */
/*      so every condition that names disc edema sees it.           */
/* ═══════════════════════════════════════════════════════════════ */
"use strict";

const test = require("node:test");
const assert = require("node:assert");
const { createEngine } = require("../tools/lib/load-engine");
const { loadKnowledgeBase } = require("../tools/lib/load-kb");

const eng = createEngine();
const kb = loadKnowledgeBase();
const f = (n) => { assert.ok(kb.FINDING_TOKEN_MAP[n], "missing finding: " + n); return Array.from(kb.FINDING_TOKEN_MAP[n]); };
const list = (s, a) => Array.from(eng.runCase({ symptoms: s }, { age: String(a) }).dxList);
const rank = (s, a, n) => list(s, a).findIndex((d) => d.n === n);
const prob = (s, a, n) => { const d = list(s, a).find((x) => x.n === n); return d ? d.prob : 0; };
const cond = (n) => Array.from(kb.KNOWLEDGE_ALL).find((c) => c.name === n);

test("the new findings are offered in the exam lists and mapped", () => {
  const src = require("fs").readFileSync(require("path").join(__dirname, "..", "js", "data-model.js"), "utf8");
  for (const n of ["Keratic precipitates — fine (non-granulomatous)", "Keratic precipitates — stellate (diffuse)",
    "Keratic precipitates — mutton-fat (granulomatous)", "Focal retinochoroiditis (active white lesion)",
    "Chorioretinal scar (pigmented / atrophic)"]) {
    assert.ok(src.includes('"' + n + '"'), "not offered in the exam: " + n);
    assert.ok(f(n).length > 0);
  }
  for (const n of ["Keratic precipitates — fine (non-granulomatous)", "Keratic precipitates — stellate (diffuse)",
    "Keratic precipitates — mutton-fat (granulomatous)"]) assert.ok(f(n).includes("keratic_precipitates"));
});

test("stellate KPs count for Fuchs uveitis syndrome, not Herpetic AU", () => {
  assert.ok(Array.from(cond("Fuchs Heterochromic Uveitis").tests).includes("stellate_KPs"));
  assert.ok(!Array.from(cond("Herpetic Anterior Uveitis").tests).includes("stellate_KPs"));
  const base = ["blur", "chronic_irritation", "cells_present", "heterochromia"];
  assert.ok(prob(base.concat(f("Keratic precipitates — stellate (diffuse)")), 30, "Fuchs Heterochromic Uveitis") >
            prob(base, 30, "Fuchs Heterochromic Uveitis") - 0.05, "stellate KPs should not mark Fuchs down");
});

test("KPs on a painful red eye support acute anterior uveitis", () => {
  const base = ["pain", "photophobia", "redness", "cells_present"];
  assert.ok(prob(base.concat(f("Keratic precipitates — fine (non-granulomatous)")), 35, "Anterior Uveitis (Acute)") >
            prob(base, 35, "Anterior Uveitis (Chronic / Recurrent)"));
  assert.strictEqual(rank(base.concat(f("Keratic precipitates — fine (non-granulomatous)")), 35, "Anterior Uveitis (Acute)"), 0);
});

test("a retinochoroiditis lesion beside a scar raises Toxoplasma", () => {
  const base = ["floaters", "recurrent_episode"].concat(f("Vitreous cells"));
  const withLesion = base.concat(f("Focal retinochoroiditis (active white lesion)"), f("Chorioretinal scar (pigmented / atrophic)"));
  assert.ok(prob(withLesion, 25, "Toxoplasma Retinochoroiditis") > prob(base, 25, "Toxoplasma Retinochoroiditis"));
  assert.ok(rank(withLesion, 25, "Toxoplasma Retinochoroiditis") <= 1);
  assert.ok(prob(f("Vitreous cells").concat(f("Focal retinochoroiditis (active white lesion)")), 40, "Posterior Uveitis") >
            prob(f("Vitreous cells"), 40, "Posterior Uveitis"));
});

test("disc edema findings record disc_edema, so conditions that require it can be named", () => {
  assert.ok(f("Disc edema — unilateral").includes("disc_edema"));
  assert.ok(f("Disc edema — bilateral").includes("disc_edema"));
  assert.ok(rank(["reduced_vision"].concat(f("Disc edema — unilateral")), 30, "Neuroretinitis") >= 0,
    "unilateral disc edema with reduced vision should name neuroretinitis");
  const aion = ["sudden_vision_loss"].concat(f("Disc edema — unilateral"));
  assert.ok(rank(aion, 60, "Giant Cell Arteritis (Arteritic AION)") >= 0 && rank(aion, 60, "Giant Cell Arteritis (Arteritic AION)") <= 1);
});


/* Follow-up the same day (founder: "No need to ask me"). Fuchs required blur +
   chronic irritation, so a quiet eye with cells and heterochromia ranked it 7th
   at 18%. SUN 2021: unilateral anterior uveitis with heterochromia, or diffuse
   iris atrophy with stellate KPs. "Iris atrophy" and "Posterior synechiae" also
   recorded a past episode, which completed Sarcoid Uveitis (pain + past episode)
   on any eye with cells. */
test("Fuchs: cells with heterochromia, or iris atrophy with stellate KPs, name it near the top", () => {
  const n = "Fuchs Heterochromic Uveitis";
  assert.ok(rank(["blur"].concat(f("Cells — 0.5+"), f("Heterochromia")), 30, n) <= 1);
  assert.strictEqual(rank(["blur", "floaters"].concat(f("Cells — 0.5+"), f("Iris atrophy"),
    f("Keratic precipitates — stellate (diffuse)")), 32, n), 0);
  assert.ok(rank(["redness"].concat(f("Cells — 2+"), f("Flare — 1+")), 35, n) !== 0, "a red acute picture is not Fuchs");
});

test("iris atrophy and posterior synechiae no longer record a past episode", () => {
  assert.ok(!f("Iris atrophy").includes("recurrent_episode"));
  assert.ok(!f("Posterior synechiae").includes("recurrent_episode"));
  const herp = ["redness", "high_iop"].concat(f("Cells — 1+"), f("Iris atrophy"), f("Transillumination defects"));
  assert.strictEqual(rank(herp, 45, "Herpetic Anterior Uveitis"), 0);
  assert.ok(rank(herp, 45, "Sarcoid Uveitis") < 0, "iris atrophy alone should not complete Sarcoid Uveitis");
});

test("Panuveitis counts a recorded retinochoroiditis lesion", () => {
  assert.ok(Array.from(cond("Panuveitis").tests).includes("fundal_lesion"));
});
