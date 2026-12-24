/* ═══════════════════════════════════════════════════════════════ */
/* CLINIC EXPANSION GATE (KB 1.19.0, 2026-12-15)                    */
/* The founder asked for at least double the 394 conditions, so the */
/* KB covers what a hospital or clinic sees. 424 entries were added */
/* across 13 subspecialty batches. Each one must carry a PubMed     */
/* source that was checked when it was written, must stay flagged   */
/* for clinical review, and must not duplicate a condition that     */
/* already exists. The general expansion gate (kb-expansion.test.js)*/
/* still applies to every one of them as well.                      */
/* ═══════════════════════════════════════════════════════════════ */
"use strict";

const test = require("node:test");
const assert = require("node:assert");
const path = require("node:path");
const fs = require("node:fs");
const vm = require("node:vm");
const { loadKnowledgeBase, signoffStateOf } = require("../tools/lib/load-kb");

const kb = loadKnowledgeBase();
const ALL = kb.KNOWLEDGE_ALL;

function loadExpansionArray() {
  const src = fs.readFileSync(path.resolve(__dirname, "..", "knowledge", "expansion.js"), "utf8");
  const sandbox = {};
  vm.createContext(sandbox);
  vm.runInContext(src + "\nthis.__x = KB_EXPANSION;", sandbox);
  /* Sources live in their own file, which the app does not load (2026-12-24). */
  const srcs = require(path.resolve(__dirname, "..", "knowledge", "expansion-sources.js")).KB_EXPANSION_SOURCES;
  return Array.from(sandbox.__x).map((c) => Object.assign({}, c, srcs[c.name] || {}));
}
/* The clinic expansion is the set of entries that carry a `src` field. */
const SOURCED = Array.from(loadExpansionArray()).filter((c) => c.src);
const SOURCED_NAMES = new Set(SOURCED.map((c) => c.name));

test("the knowledge base holds at least double the 394 conditions it had before", () => {
  assert.ok(ALL.length >= 788, "only " + ALL.length + " conditions");
  assert.ok(SOURCED.length >= 400, "only " + SOURCED.length + " clinic-expansion entries");
});

test("every clinic-expansion entry names a PubMed source (PMID and citation)", () => {
  const bad = SOURCED.filter((c) => !/^\d{6,9}$/.test(String(c.src.pmid || "")) || !(c.src.cite || "").trim());
  assert.deepStrictEqual(bad.map((c) => c.name), [], "entries without a checked source");
});

test("every clinic-expansion entry stays flagged for clinical review until the founder signs it off", () => {
  /* A sign-off counts only when knowledge/verified.js holds it AND its content
     fingerprint still matches the entry; anything else must stay flagged. */
  const loaded = Array.from(ALL).filter((c) => SOURCED_NAMES.has(c.name));
  assert.strictEqual(loaded.length, SOURCED.length, "some sourced entries did not load");
  const unflagged = loaded.filter((c) => c.review_status !== "NEEDS_CLINICAL_REVIEW" &&
    signoffStateOf(kb, c) !== "verified");
  assert.deepStrictEqual(unflagged.map((c) => c.name), []);
});

test("no condition name appears twice in the whole knowledge base", () => {
  const seen = new Map(), dup = [];
  for (const c of ALL) {
    const k = c.name.trim().toLowerCase();
    if (seen.has(k)) dup.push(c.name); else seen.set(k, true);
  }
  assert.deepStrictEqual(dup, []);
});

test("clinic-expansion entries use the current age tokens, never the deprecated young_age", () => {
  const bad = SOURCED.filter((c) => ["req", "sup", "con", "temporal"].some((k) => (c[k] || []).indexOf("young_age") >= 0));
  assert.deepStrictEqual(bad.map((c) => c.name), []);
});

test("every subspecialty domain gained conditions in the clinic expansion", () => {
  const byDomain = {};
  for (const c of SOURCED) byDomain[c.domain] = (byDomain[c.domain] || 0) + 1;
  for (const d of Object.keys(kb.KNOWLEDGE_DOMAINS || {})) {
    assert.ok((byDomain[d] || 0) > 0, "no new conditions in " + d);
  }
});

test("every added source (src_also) names a PubMed source, a DOI and what was read", () => {
  const bad = [];
  for (const c of SOURCED) {
    if (c.src_also === undefined) continue;
    if (!Array.isArray(c.src_also) || !c.src_also.length) { bad.push(c.name + ": src_also is not a list"); continue; }
    for (const s of [c.src].concat(c.src_also)) {
      if (s === c.src && !s.read) continue; /* older primary sources carry no doi/read yet */
      if (!/^\d{6,9}$/.test(String(s.pmid || "")) || !(s.cite || "").trim() || !/^10\.\d{4,}\//.test(String(s.doi || "")) || !/^(full text|abstract)$/.test(String(s.read || "")))
        bad.push(c.name + ": " + JSON.stringify(s));
    }
    if (c.src_also.some((s) => s.pmid === c.src.pmid)) bad.push(c.name + ": added source repeats the main one");
  }
  assert.deepStrictEqual(bad, []);
});

test("founder decision 5: 4 single-case sources replaced, 8 backed by an added source", () => {
  const by = Object.fromEntries(SOURCED.map((c) => [c.name, c]));
  const swapped = { "Kaposi Sarcoma of the Eyelid": "36325272", "Conjunctival Kaposi Sarcoma": "36325272",
    "Thiel-Behnke Corneal Dystrophy": "38359414", "Anterior Scleral Staphyloma": "35918955" };
  for (const [n, pmid] of Object.entries(swapped)) {
    assert.strictEqual(by[n].src.pmid, pmid, n);
    assert.strictEqual(by[n].src.read, "full text", n);
  }
  const added = ["Capsular Block Syndrome", "Epithelial Downgrowth", "Retained Contact Lens (Lost in Fornix)",
    "Ophthalmomyiasis Interna", "Scleromalacia Perforans", "Choroidal Tubercles (Disseminated Tuberculosis)",
    "Intraocular Gnathostomiasis (Live Worm in the Eye)", "Bilateral Diffuse Uveal Melanocytic Proliferation (BDUMP)"];
  for (const n of added) assert.ok(Array.isArray(by[n].src_also) && by[n].src_also.length >= 1, n);
});

test("founder decision 5 (second batch, 2026-12-24): swap 5 case reports, add 4 sources", () => {
  const by = Object.fromEntries(SOURCED.map((c) => [c.name, c]));
  const swapped = { "Pressure-Induced Stromal Keratitis (after LASIK)": "22869235", "Brown-McLean Syndrome": "27143844",
    "Anterior Capsule Contraction (Phimosis)": "40936232", "LASIK Flap Striae / Dislocation": "34146007", "Cyclic Esotropia": "41905511" };
  for (const [n, pmid] of Object.entries(swapped)) {
    assert.strictEqual(by[n].src.pmid, pmid, n);
    assert.ok(/^(full text|abstract)$/.test(by[n].src.read), n);
  }
  const added = { "Quinine Retinal Toxicity": 2, "Cortical Blindness (Bilateral Occipital)": 1,
    "Parinaud Oculoglandular Syndrome": 1, "Oguchi Disease": 1 };
  for (const [n, k] of Object.entries(added)) assert.strictEqual((by[n].src_also || []).length, k, n);
  /* Single-case sources are labelled as such. */
  assert.strictEqual(by["Parinaud Oculoglandular Syndrome"].src_also[0].note, "one case plus a literature review");
  assert.strictEqual(by["Quinine Retinal Toxicity"].src_also[1].note, "one case plus a literature review");
});

test("sources sit in their own file, outside the app's boot bundle", () => {
  const srcs = require(path.resolve(__dirname, "..", "knowledge", "expansion-sources.js")).KB_EXPANSION_SOURCES;
  const exp = fs.readFileSync(path.resolve(__dirname, "..", "knowledge", "expansion.js"), "utf8");
  assert.ok(!/"src(_also)?":/.test(exp), "expansion.js carries no sources");
  const names = new Set(Array.from(loadExpansionArray()).map((c) => c.name));
  assert.deepStrictEqual(Object.keys(srcs).filter((n) => !names.has(n)), [], "every source names a known condition");
  assert.strictEqual(Object.keys(srcs).length, 424);
  const html = fs.readFileSync(path.resolve(__dirname, "..", "index.html"), "utf8");
  assert.ok(!/expansion-sources\.js/.test(html), "the app does not load the sources");
});

test("founder decision 5 (older sources, 2026-12-24): swap 5, add 10", () => {
  const by = Object.fromEntries(SOURCED.map((c) => [c.name, c]));
  const swapped = { "Posterior Lenticonus": "34084033", "Syringoma (Periorbital)": "26850654",
    "Chorioretinitis Sclopetaria": "30834355", "Megalopapilla": "25178150", "Congenital Ocular Motor Apraxia": "25783597" };
  for (const [n, pmid] of Object.entries(swapped)) assert.strictEqual(by[n].src.pmid, pmid, n);
  const added = { "Orbital Metastatic Neuroblastoma": "26599346", "Thioridazine Retinopathy": "36971705",
    "Congenital Dacryocele": "27260576", "Brow Ptosis": "29466811", "Avellino Corneal Dystrophy (Granular Type 2)": "38359414",
    "Posterior Crocodile Shagreen (incl. Central Cloudy Dystrophy)": "38359414", "Tight Lens Syndrome": "33775382",
    "Leukaemic Anterior Segment Infiltration (Pseudohypopyon)": "41401403", "Voluntary Nystagmus": "27719854",
    "Latent Hyperopia": "26686513" };
  for (const [n, pmid] of Object.entries(added)) assert.ok((by[n].src_also || []).some((s) => s.pmid === pmid), n);
});
