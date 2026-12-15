/* ═══════════════════════════════════════════════════════════════ */
/* EXAM FINDINGS REACH THE CONDITIONS THAT LIST THEM (2026-12-15)   */
/*                                                                  */
/* A full sweep of the knowledge base found four conditions whose   */
/* objective test was spelled differently from the exam finding     */
/* that records it, so recording the sign changed nothing:          */
/*   Allergic Conjunctivitis   papillae_present  -> papillae        */
/*   Evaporative dry eye (MGD) thick_meibum      -> thick/paste meibum */
/*   Chalazion                 meibomian_blockage -> gland plugging */
/*   Bullous Keratopathy       epithelial_bullae -> bullae/blisters */
/* Each now rises when its exam finding is recorded.                */
/* ═══════════════════════════════════════════════════════════════ */
"use strict";

const test = require("node:test");
const assert = require("node:assert");
const { createEngine } = require("../tools/lib/load-engine");
const { loadKnowledgeBase } = require("../tools/lib/load-kb");

const kb = loadKnowledgeBase();
const FINDINGS = kb.FINDING_TOKEN_MAP || require("../knowledge/finding-token-map.js").FINDING_TOKEN_MAP;

const CASES = [
  { name: "Allergic Conjunctivitis", base: ["itching_dominant", "redness"], finding: "Papillae", token: "papillae" },
  { name: "Dry Eye Disease - Evaporative (MGD)", base: ["dryness", "burning"], finding: "Meibum quality poor — thick/paste", token: "meibum_quality_poor_thick_paste" },
  { name: "Chalazion", base: ["painless_lid_nodule"], finding: "Meibomian gland plugging", token: "meibomian_gland_plugging" },
  { name: "Bullous Keratopathy", base: ["corneal_edema", "pain"], finding: "Bullae / blisters", token: "bullae_blisters" }
];

for (const c of CASES) {
  test(c.name + ": its objective test is a token an exam finding emits", () => {
    const cond = kb.KNOWLEDGE_ALL.find((x) => x.name === c.name);
    assert.ok(cond, "condition exists");
    assert.ok(cond.tests.indexOf(c.token) >= 0, "tests lists " + c.token);
    assert.ok(FINDINGS[c.finding], "exam finding '" + c.finding + "' exists");
    assert.ok(FINDINGS[c.finding].indexOf(c.token) >= 0, "the finding emits " + c.token);
  });

  test(c.name + ": recording the finding raises the condition's score", () => {
    const e = createEngine();
    const before = e.runCase({ symptoms: c.base }, { age: 45 }).dxList.find((d) => d.n === c.name);
    const after = e.runCase({ symptoms: c.base.concat([c.token]) }, { age: 45 }).dxList.find((d) => d.n === c.name);
    assert.ok(before, c.name + " is in the differential without the finding");
    assert.ok(after, c.name + " is in the differential with the finding");
    assert.ok(after.prob > before.prob, `score rose (${before.prob} -> ${after.prob})`);
  });
}
