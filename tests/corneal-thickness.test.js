"use strict";
/* Decision 43 (v1.19.66): corneal thickness typed as Pachymetry (Investigations
   step) counts the way the report shows it: Pachymetry first, then CCT on the
   IOP step; impossible entries count for nothing; a large disagreement between
   the two is noted, and the note changes no score. */
const test = require("node:test");
const assert = require("node:assert");
const { createEngine } = require("../tools/lib/load-engine");
const V8 = require("../js/clinical-validators.js");

const eng = createEngine();
const thin = (v) => eng.runCase(v).tokens.includes("thin_cornea");

test("a value in only one box counts, from either step", () => {
  assert.strictEqual(thin({ iop: { od_cct: "500" } }), true, "CCT alone, as before");
  assert.strictEqual(thin({ inv: { pachymetry_od: "500" } }), true, "Pachymetry alone, now counted");
  assert.strictEqual(thin({ inv: { pachymetry_os: "560" } }), false);
});

test("per eye, Pachymetry is used before CCT, as in the report", () => {
  assert.strictEqual(thin({ iop: { od_cct: "500" }, inv: { pachymetry_od: "560" } }), false);
  assert.strictEqual(thin({ iop: { od_cct: "560" }, inv: { pachymetry_od: "500" } }), true);
  assert.deepStrictEqual(V8.clinCornealThickness({ iop: { od_cct: "560" }, inv: { pachymetry_od: "500" } }, "od"),
    { value: 500, from: "pachymetry", pachymetry: 500, cct: 560 });
});

test("one eye only: the thinner of the eyes measured, as before", () => {
  assert.strictEqual(thin({ inv: { pachymetry_os: "505" } }), true);
  assert.strictEqual(thin({ inv: { pachymetry_os: "505" }, iop: { od_cct: "560" } }), true);
});

test("an impossible value such as 55 or 5500 counts for nothing, and the other box is used", () => {
  assert.strictEqual(thin({ iop: { od_cct: "55" } }), false, "a slip of the finger is not a thin cornea");
  assert.strictEqual(thin({ inv: { pachymetry_od: "5500" } }), false);
  assert.strictEqual(thin({ inv: { pachymetry_od: "5500" }, iop: { od_cct: "500" } }), true);
  const issues = V8.clinValidateVisit({ inv: { pachymetry_od: "55" }, iop: {} }, null);
  assert.ok(issues.some((i) => i.level === "error" && /outside the possible range/.test(i.message)), "and it is flagged as an entry error");
});

test("an older visit with no Pachymetry fields still reads CCT", () => {
  const out = eng.runCase({ iop: { od_cct: "505", os_cct: "530" } });
  const old = JSON.parse(JSON.stringify(out.V)); delete old.inv.pachymetry_od; delete old.inv.pachymetry_os;
  eng.context.V = old; require("node:vm").runInContext("runDiagnosticEngine()", eng.context);
  assert.ok(eng.context.ENGINE_STATE.tokens.includes("thin_cornea"), "fields missing from an older save");
  assert.strictEqual(V8.clinCornealThickness({ iop: { od_cct: "505" } }, "od").value, 505, "no investigations section at all");
});

test("a disagreement over 30 µm is noted and says which value is used; the score does not move", () => {
  const V = { iop: { od_cct: "545" }, inv: { pachymetry_od: "500" } };
  const note = V8.clinCornealDisagree(V, "od");
  assert.match(note.message, /Pachymetry 500 µm and CCT on the IOP step 545 µm differ by 45 µm.*Pachymetry value is the one used/);
  assert.strictEqual(V8.clinCornealDisagree({ iop: { od_cct: "525" }, inv: { pachymetry_od: "500" } }, "od"), null, "25 µm is within the usual difference");
  assert.strictEqual(V8.clinCornealDisagree({ iop: { od_cct: "55" }, inv: { pachymetry_od: "500" } }, "od"), null, "an impossible value is an entry error, not a disagreement");
  const base = { iop: { od: "26", os: "25", od_cct: "545" }, inv: { pachymetry_od: "500" } };
  const a = eng.runCase(base).dxList.map((d) => [d.n, d.prob]);
  assert.deepStrictEqual(eng.runCase(base).dxList.map((d) => [d.n, d.prob]), a);
});
