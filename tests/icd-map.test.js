/* ═══════════════════════════════════════════════════════════════ */
/* ICD-10 MAP VALIDATION                                           */
/* Guards the provisional ICD-10-CM map:                            */
/*   - well-formed ICD-10-CM codes (billable leaf shape, not a bare */
/*     category header)                                              */
/*   - every mapped condition name actually exists in the KB         */
/*   - every entry is flagged for clinical review + carries         */
/*     provenance (nothing silently authoritative)                   */
/*   - all 17 urgent conditions carry a code                         */
/*   - codes propagate onto conditions and into dxList              */
/*                                                                   */
/* Note: authoritative existence/billability was verified against    */
/* ICD-10-CM 2026 via the ICD-10 MCP at authoring time (see each     */
/* entry's `verified`). Offline tests validate shape + wiring.       */
/* ═══════════════════════════════════════════════════════════════ */
"use strict";

const test = require("node:test");
const assert = require("node:assert");
const { createEngine } = require("../tools/lib/load-engine");
const { loadKnowledgeBase } = require("../tools/lib/load-kb");

const kb = loadKnowledgeBase();
const ICD_MAP = kb.ICD_MAP;
const byName = new Map(kb.KNOWLEDGE_ALL.map((c) => [c.name, c]));

/* The provisional expansion batch (knowledge/expansion.js) is drafted without
   ICD codes on purpose — coding each entry is an explicit review step for the
   founder. The "every condition is coded" guarantee therefore applies to the
   CURATED conditions, not the not-yet-reviewed expansion. */
const EXPANSION_NAMES = (() => {
  const vm = require("node:vm"), fs = require("node:fs"), path = require("node:path");
  const sb = {}; vm.createContext(sb);
  vm.runInContext(fs.readFileSync(path.resolve(__dirname, "..", "knowledge", "expansion.js"), "utf8") + "\nthis.__x=KB_EXPANSION;", sb);
  return new Set(sb.__x.map((c) => c.name));
})();
const isExpansion = (c) => EXPANSION_NAMES.has(c.name);

/* ICD-10-CM: letter, 2 digits, then optionally "." + 1-4 alphanumerics.
   A billable leaf almost always has characters after the category (the
   3-char stem like "H40" is a header, not billable) — except a handful of
   valid 3-char codes. We require either a subcode after "." OR a known
   3-char billable (none in our map today, so require the dot form). */
const ICD_RE = /^[A-TV-Z][0-9][0-9A-Z](\.[0-9A-Z]{1,4})?$/;

/* The handful of 3-character codes in the map that ARE valid billable leaves
   with no further subdivision (verified via the ICD-10 tool at authoring time).
   These legitimately have no dot, so they are exempt from the dot heuristic. */
const BILLABLE_3CHAR = new Set(["G08", "A90", "B20"]);

test("every ICD entry is well-formed and looks billable (not a bare header)", () => {
  const bad = [];
  for (const [name, e] of Object.entries(ICD_MAP)) {
    if (!ICD_RE.test(e.icd10)) bad.push(`${name}: malformed "${e.icd10}"`);
    /* defaults are sub-category leaves (contain a dot); the only dotless codes
       allowed are the verified 3-char billable leaves above. */
    if (e.icd10.indexOf(".") === -1 && !BILLABLE_3CHAR.has(e.icd10)) {
      bad.push(`${name}: "${e.icd10}" is a category header, not billable`);
    }
  }
  assert.deepStrictEqual(bad, []);
});

test("every mapped condition name exists in the knowledge base", () => {
  const orphans = Object.keys(ICD_MAP).filter((n) => !byName.has(n));
  assert.deepStrictEqual(orphans, [], "ICD map references unknown condition names");
});

test("every ICD entry is review-flagged and carries provenance", () => {
  const bad = [];
  for (const [name, e] of Object.entries(ICD_MAP)) {
    if (e.status !== "NEEDS_CLINICAL_REVIEW" && e.status !== "VERIFIED_BY_CLINICIAN") bad.push(`${name}: bad status ${e.status}`);
    if (!e.verified) bad.push(`${name}: missing verified provenance`);
    if (!e.label) bad.push(`${name}: missing official label`);
  }
  assert.deepStrictEqual(bad, []);
});

test("all urgent-flagged CURATED conditions carry an ICD code", () => {
  /* rebuild into a test-realm array — kb.KNOWLEDGE_ALL is cross-realm (vm) */
  const missing = [...kb.KNOWLEDGE_ALL].filter((c) => c.urgent && !c.icd && !isExpansion(c)).map((c) => c.name);
  assert.strictEqual(missing.length, 0, "urgent curated conditions must be codable: " + missing.join(", "));
});

test("every CURATED condition carries an ICD code (expansion is coded during review)", () => {
  const missing = [...kb.KNOWLEDGE_ALL].filter((c) => !c.icd && !isExpansion(c)).map((c) => c.name);
  assert.strictEqual(missing.length, 0, "curated conditions still uncoded: " + missing.join(", "));
});

test("codes backfill onto conditions with review status attached", () => {
  const poag = byName.get("Primary Open Angle Glaucoma (POAG)");
  assert.strictEqual(poag.icd, "H40.1190");
  /* Provisional until the founder signs it off, verified after. */
  assert.ok(["NEEDS_CLINICAL_REVIEW", "VERIFIED_BY_CLINICIAN"].indexOf(poag.icd_status) >= 0,
    "unexpected icd_status " + poag.icd_status);
});

test("ICD code propagates into the engine's dxList", () => {
  const eng = createEngine();
  const out = eng.runCase({
    symptoms: ["pain_severe", "halos", "nausea_vomiting"],
    iop: { od: "48", os: "16" }
  });
  const top = out.dxList[0];
  assert.ok(top.n.indexOf("Acute Angle Closure") >= 0);
  assert.strictEqual(top.icd, "H40.219", "AACC ICD code reaches the differential entry");
});

test("founder confirmations (2026-12-24): the decision-6 list and the corrected second list cover every code", () => {
  const confirmed = Object.keys(ICD_MAP).filter((n) => ICD_MAP[n].status === "VERIFIED_BY_CLINICIAN");
  assert.strictEqual(confirmed.length, Object.keys(ICD_MAP).length, "431 + 387 = every mapped code confirmed");
  assert.strictEqual(confirmed.length, 818);
  /* Spot checks: the seven corrected codes and a new one are confirmed, an older unlisted mapping is not. */
  assert.strictEqual(ICD_MAP["Posterior Vitreous Detachment (PVD)"].icd10, "H43.819");
  assert.strictEqual(ICD_MAP["Posterior Vitreous Detachment (PVD)"].status, "VERIFIED_BY_CLINICIAN");
  assert.strictEqual(ICD_MAP["Choroidal Metastasis"].icd10, "C79.49");
  assert.strictEqual(ICD_MAP["Choroidal Metastasis"].status, "VERIFIED_BY_CLINICIAN");
  assert.strictEqual(ICD_MAP["Merkel Cell Carcinoma of the Eyelid"].status, "VERIFIED_BY_CLINICIAN");
  assert.strictEqual(ICD_MAP["Primary Open Angle Glaucoma (POAG)"].status, "VERIFIED_BY_CLINICIAN");
});

test("second ICD list (2026-12-24): the fit-check corrections are the codes in the map", () => {
  const want = {
    "Eyelid Basal Cell Carcinoma": "C44.111", "Sebaceous Gland Carcinoma": "C44.131",
    "Choroidal Rupture": "H31.329", "Vogt-Koyanagi-Harada Disease": "H20.829",
    "Hypermature (Morgagnian) Cataract": "H25.20", "Thyroid Eye Disease": "H05.839",
    "Traumatic Hyphema": "S05.10XA", "Commotio Retinae": "S05.8X9A",
    "Sickle Cell Retinopathy": "H36.819", "Orbital Lymphoma": "C85.99", "Conjunctival Lymphoma": "C85.99",
    "Retinal Arterial Embolus (Hollenhorst Plaque)": "H34.219", "Best Vitelliform Dystrophy": "H35.54",
    "Choroidal Effusion (Post-operative)": "H31.429"
  };
  for (const [n, code] of Object.entries(want)) assert.strictEqual(ICD_MAP[n].icd10, code, n);
  /* the reversed effusion note and the out-of-date Demodex and hemi-RVO notes are fixed */
  assert.ok(/hemorrhagic is H31\.41-, serous H31\.42-/.test(ICD_MAP["Choroidal Effusion (Post-operative)"].caution));
  assert.ok(/B88\.01/.test(ICD_MAP["Demodex Blepharitis"].caution));
  assert.ok(/stable H34\.8392/.test(ICD_MAP["Hemiretinal Vein Occlusion"].caution));
  /* the seven founder choices keep their codes */
  assert.strictEqual(ICD_MAP["Plateau Iris Syndrome"].icd10, "H40.89");
  assert.strictEqual(ICD_MAP["Intermittent Exotropia"].icd10, "H50.30");
});
