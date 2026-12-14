/* ═══════════════════════════════════════════════════════════════ */
/* AI REVIEW OF THE 17 CHANGED ENTRIES — Claude, 2026-12-14         */
/* Not a clinical sign-off. Entries stay NEEDS_CLINICAL_REVIEW.     */
/*                                                                  */
/*   1. Exam tokens in `tests` that no finding records are replaced */
/*      with the tokens the exam map really emits.                  */
/*   2. Unilateral disc edema now counts for arteritic and          */
/*      non-arteritic AION alike (via disc_edema since KB 1.14.0).  */
/*   3. Aniridia no longer counts older age or redness against it.  */
/*   4. Chronic CSC no longer requires a stress history.            */
/* ═══════════════════════════════════════════════════════════════ */
"use strict";

const test = require("node:test");
const assert = require("node:assert");
const { createEngine } = require("../tools/lib/load-engine");
const { loadKnowledgeBase } = require("../tools/lib/load-kb");

const eng = createEngine();
const kb = loadKnowledgeBase();
const list = (s, a) => Array.from(eng.runCase({ symptoms: s }, { age: String(a) }).dxList);
const rank = (s, a, n) => list(s, a).findIndex((d) => d.n === n);
const prob = (s, a, n) => { const d = list(s, a).find((x) => x.n === n); return d ? d.prob : 0; };
const cond = (n) => Array.from(kb.KNOWLEDGE_ALL).find((c) => c.name === n);

test("reviewed entries list only exam tokens that something records (known gaps aside)", () => {
  const knownGaps = new Set(); // stellate_KPs and fundal_lesion gained exam findings in KB 1.14.0
  for (const n of ["Herpes Zoster Ophthalmicus (Corneal)", "Lens-induced Uveitis", "Microbial Keratitis",
    "Corneal Ulcer", "Corneal Edema", "Giant Cell Arteritis (Arteritic AION)", "Diabetic Retinopathy",
    "Herpetic Anterior Uveitis", "Posterior Uveitis", "Central Serous Chorioretinopathy (Chronic)"]) {
    const dead = Array.from(cond(n).tests).filter((t) => !knownGaps.has(t) && !(kb.TOKEN_REGISTRY[t] && kb.TOKEN_REGISTRY[t].reachable));
    assert.deepStrictEqual(dead, [], n + ": " + dead.join(", "));
  }
});

test("recorded exam findings now raise the entries that name them", () => {
  assert.ok(prob(["corneal_edema", "bullae_blisters"], 70, "Corneal Edema") > prob(["corneal_edema"], 70, "Corneal Edema"));
  assert.ok(prob(["pain", "white_cataract", "morgagnian_cataract"], 72, "Lens-induced Uveitis") >
            prob(["pain", "white_cataract"], 72, "Lens-induced Uveitis"));
  assert.ok(prob(["diabetes_history", "blur", "hard_exudates"], 55, "Diabetic Retinopathy") >
            prob(["diabetes_history", "blur"], 55, "Diabetic Retinopathy"));
});

test("unilateral disc edema: NAION leads on its own, GCA leads with GCA symptoms, both stay listed", () => {
  const base = ["sudden_vision_loss"].concat(Array.from(kb.FINDING_TOKEN_MAP["Disc edema — unilateral"]));
  assert.strictEqual(rank(base, 60, "Ischemic Optic Neuropathy (AION)"), 0);
  assert.ok(rank(base, 60, "Giant Cell Arteritis (Arteritic AION)") >= 0, "GCA must stay listed after 50");
  assert.strictEqual(rank(base.concat(["headache", "jaw_claudication"]), 72, "Giant Cell Arteritis (Arteritic AION)"), 0);
});

test("Aniridia: an adult with redness is not marked down", () => {
  const c = cond("Aniridia");
  assert.ok(!Array.from(c.con).includes("older_age") && !Array.from(c.con).includes("redness"));
  assert.strictEqual(rank(["photophobia", "iris_hypoplasia", "redness", "reduced_vision"], 45, "Aniridia"), 0);
});

test("Chronic CSC: steroid use counts as much as stress; it does not take over other distortion pictures", () => {
  const n = "Central Serous Chorioretinopathy (Chronic)";
  assert.strictEqual(rank(["distortion", "steroid_history", "recurrent_episode", "central_blur"], 48, n), 0);
  assert.strictEqual(rank(["distortion", "stress_history", "recurrent_episode", "central_blur"], 42, n), 0);
  for (const [s, a] of [[["distortion", "central_blur", "gradual_blur", "older_age"], 76], [["distortion", "reduced_vision"], 65]]) {
    assert.ok(rank(s, a, n) !== 0, "chronic CSC should not lead " + s.join("+"));
  }
});

test("Punctal Stenosis lists each supportive token once", () => {
  const sup = Array.from(cond("Punctal Stenosis").sup);
  assert.strictEqual(new Set(sup).size, sup.length);
});
