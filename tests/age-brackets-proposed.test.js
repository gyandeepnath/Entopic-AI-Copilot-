/* ═══════════════════════════════════════════════════════════════ */
/* AGE BRACKETS PROPOSED ON EPIDEMIOLOGY (2026-12-15)                */
/*                                                                  */
/* 17 conditions had `young_age` (under 18) as a REQUIRED finding.   */
/* The founder asked for an age group for each. Claude proposed one  */
/* per condition in KB_AGE_BRACKET_PROPOSED; every one stays         */
/* NEEDS_CLINICAL_REVIEW until the founder confirms it. These tests  */
/* pin the mechanism, not the clinical choice: the founder can       */
/* change any bracket in the Age Brackets screen.                    */
/* ═══════════════════════════════════════════════════════════════ */
"use strict";

const test = require("node:test");
const assert = require("node:assert");
const { createEngine } = require("../tools/lib/load-engine");
const AC = require("../knowledge/age-classification.js");

const eng = createEngine();
const ALL = eng.context.KNOWLEDGE_ALL;
const AGE = new Set(["young_age", "older_age", "paediatric_age", "young_adult_age",
  "under_40_age", "age_over_40", "age_over_50", "age_related"]);
const cond = (n) => ALL.find((c) => c.name === n);
const picture = (c) => [...c.req, ...(c.sup || []), ...(c.tests || [])].filter((t) => !AGE.has(t));
const rank = (name, age) => {
  const r = eng.runCase({ symptoms: picture(cond(name)) }, { age });
  return r.dxList.findIndex((d) => d.n === name);
};

const SEVENTEEN = [
  "Eyelid Capillary Hemangioma", "Peters Anomaly", "Retinoblastoma", "Spasmus Nutans",
  "Orbital Rhabdomyosarcoma", "Pseudostrabismus", "Coats Disease", "Stargardt Disease",
  "Pars Planitis", "Ocular Toxocariasis", "Multiple Evanescent White Dot Syndrome (MEWDS)",
  "Papillophlebitis", "Corneal Dermoid", "Chorioretinal Coloboma", "Duane Retraction Syndrome",
  "Ectopia Lentis (Marfan)", "Microspherophakia"
];

test("every one of the 17 has a proposed bracket, and nothing else does", () => {
  assert.deepStrictEqual(Object.keys(AC.KB_AGE_BRACKET_PROPOSED).sort(), SEVENTEEN.slice().sort());
});

test("no proposed bracket overlaps the name-based table", () => {
  const both = Object.keys(AC.KB_AGE_BRACKET_PROPOSED).filter((n) => n in AC.KB_AGE_BRACKET);
  assert.deepStrictEqual(both, []);
});

test("every proposed bracket is applied and stays provisional", () => {
  const bad = [];
  for (const n of SEVENTEEN) {
    const c = cond(n);
    if (!c) { bad.push(n + ": not in the KB"); continue; }
    if (c.age_bracket !== AC.KB_AGE_BRACKET_PROPOSED[n]) bad.push(n + ": bracket not applied");
    if (c.age_bracket_status !== "NEEDS_CLINICAL_REVIEW") bad.push(n + ": not marked for review");
    if ([...c.req, ...(c.sup || []), ...(c.tests || [])].includes("young_age")) bad.push(n + ": still young_age");
  }
  assert.deepStrictEqual(bad, []);
});

test("the review screen lists every suggested condition so the founder can confirm it", () => {
  const pending = eng.context.ageBracketPending().map((p) => p.name);
  const missing = [...SEVENTEEN, ...Object.keys(AC.KB_AGE_BRACKET)].filter((n) => !pending.includes(n));
  assert.deepStrictEqual(missing, []);
  const s = eng.context.ageBracketPending().find((p) => p.name === "Stargardt Disease");
  assert.strictEqual(s.suggested, "under_40_age");
});

test("under_40_age fires below 40 only", () => {
  const toks = (age) => eng.runCase({}, { age: String(age) }).tokens;
  assert.ok(toks(5).includes("under_40_age"));
  assert.ok(toks(39).includes("under_40_age"));
  assert.ok(!toks(40).includes("under_40_age"));
  assert.ok(!toks(70).includes("under_40_age"));
});

test("young-adult and child-or-young-adult conditions now lead their own picture in a 25-year-old", () => {
  for (const n of ["Stargardt Disease", "Pars Planitis", "Ocular Toxocariasis",
    "Multiple Evanescent White Dot Syndrome (MEWDS)", "Papillophlebitis"]) {
    assert.strictEqual(rank(n, 25), 0, n + " should rank first at 25");
  }
});

test("any-age conditions lead their own picture at 5, 25 and 45", () => {
  for (const n of ["Corneal Dermoid", "Chorioretinal Coloboma", "Duane Retraction Syndrome",
    "Ectopia Lentis (Marfan)", "Microspherophakia"]) {
    const c = cond(n);
    assert.ok(!c.req.some((t) => AGE.has(t)), n + " must have no age requirement");
    for (const age of [5, 25, 45]) assert.strictEqual(rank(n, age), 0, `${n} at ${age}`);
  }
});

test("paediatric conditions still need the child's age to lead", () => {
  for (const n of ["Retinoblastoma", "Peters Anomaly", "Spasmus Nutans"]) {
    assert.strictEqual(rank(n, 5), 0, n + " at 5");
    assert.notStrictEqual(rank(n, 30), 0, n + " must not lead at 30");
  }
});

test("the newer age tokens are demographics, not clinical findings", () => {
  for (const t of ["paediatric_age", "young_adult_age", "under_40_age"]) {
    assert.ok(eng.context.isContextOnlyToken(t), t);
  }
});

test("a founder override can move an any-age condition back onto an age bracket", () => {
  const c = { name: "Corneal Dermoid", req: ["limbal_nodule", "young_age"], sup: [], tests: [] };
  AC.applyAgeBracket(c, {});
  assert.deepStrictEqual(c.req, ["limbal_nodule"], "suggestion removes the age token");
  AC.applyAgeBracket(c, { "Corneal Dermoid": "paediatric_age" });
  assert.deepStrictEqual(c.req, ["limbal_nodule", "paediatric_age"]);
  assert.strictEqual(c.age_bracket_status, "VERIFIED_BY_CLINICIAN");
  AC.applyAgeBracket(c, { "Corneal Dermoid": "paediatric_age" });
  assert.strictEqual(c.req.filter((t) => t === "paediatric_age").length, 1, "no duplicate");
  AC.applyAgeBracket(c, { "Corneal Dermoid": "any_age" });
  assert.deepStrictEqual(c.req, ["limbal_nodule"], "and back to any age");
});

test("applying a bracket replaces the array, so the engine's evidence cache cannot go stale", () => {
  const c = { name: "Stargardt Disease", req: ["central_scotoma", "young_age"], sup: [], tests: [] };
  const before = c.req;
  AC.applyAgeBracket(c, {});
  assert.notStrictEqual(c.req, before);
  assert.deepStrictEqual(before, ["central_scotoma", "young_age"], "old array untouched");
});

test("the review screen offers the two new brackets", () => {
  const src = require("node:fs").readFileSync(require("node:path").join(__dirname, "..", "js", "ui-age-brackets.js"), "utf8");
  assert.ok(/id: "under_40_age"/.test(src));
  assert.ok(/id: "any_age"/.test(src));
});
