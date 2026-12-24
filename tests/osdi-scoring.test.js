/* ═══════════════════════════════════════════════════════════════ */
/* OSDI — A PUBLISHED QUESTIONNAIRE MUST NOT INVENT A SEVERITY      */
/*                                                                  */
/* Promoted from tools/stress/clinical.js.                          */
/*                                                                  */
/* js/smart-intake.js had NO test coverage at all (tools/audit.js    */
/* had been reporting it as unreferenced), and it computes a dry-eye */
/* severity that a clinician reads as a finding.                     */
/*                                                                  */
/* THE DANGEROUS SHAPE. The only check on a stored answer was "not   */
/* null and not undefined", so whatever a restored backup or a       */
/* synced record carried went into the arithmetic:                   */
/*                                                                  */
/*   string "4","3","2" -> 0 + "4" concatenates -> score 3600        */
/*   a NaN anywhere     -> score NaN            -> "Severe Dry Eye"  */
/*   an object          -> score NaN            -> "Severe Dry Eye"  */
/*   1e9 in one item    -> score 2,083,333,333  -> "Severe Dry Eye"  */
/*   -100 in one item   -> score -208.3         -> "Normal"          */
/*                                                                  */
/* Every `<=` comparison against NaN is false, so a NaN fell through */
/* the whole severity ladder to its final `else` and was handed back */
/* as SEVERE DRY EYE. Garbage in, confident diagnosis out. The       */
/* negative case is the mirror image and worse in direction: it      */
/* understated, which is what sends a patient home.                  */
/*                                                                  */
/* Half of what follows is positive control, because a validator     */
/* that rejects everything also leaks nothing and is also useless.   */
/* ═══════════════════════════════════════════════════════════════ */
"use strict";

const test = require("node:test");
const assert = require("node:assert");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");

const ROOT = path.resolve(__dirname, "..");
const read = (f) => fs.readFileSync(path.join(ROOT, f), "utf8");

/* `expr` lets a case use values JSON cannot carry (NaN, objects). */
function score(scoresExpr) {
  const ctx = {
    console: { log() {}, warn() {}, error() {} },
    module: { exports: {} }, V: {},
    renderMain: () => {}
  };
  vm.createContext(ctx);
  vm.runInContext(read("js/smart-intake.js"), ctx, { filename: "smart-intake.js" });
  vm.runInContext(`V = { osdi: { scores: ${scoresExpr} } };`, ctx);
  return JSON.parse(vm.runInContext("JSON.stringify(calculateOSDI())", ctx));
}
const J = (a) => JSON.stringify(a);


/* ═══ The published formula, applied correctly ═══ */

test("all twelve at maximum scores 100 and reads Severe", () => {
  const r = score(J([4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4]));
  assert.strictEqual(r.score, 100, "the defined OSDI maximum is 100");
  assert.strictEqual(r.severity, "Severe Dry Eye");
  assert.strictEqual(r.complete, true);
});

test("all twelve at zero scores 0 and reads Normal", () => {
  const r = score(J([0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0]));
  assert.strictEqual(r.score, 0);
  assert.strictEqual(r.severity, "Normal");
});

test("the score is normalised by ANSWERED items, not by twelve", () => {
  /* The point of the published formula: a partly completed questionnaire is
     scaled, not deflated by counting blanks as zero. */
  const r = score(J([4, 4, 4, null, null, null, null, null, null, null, null, null]));
  assert.strictEqual(r.answered, 3);
  assert.strictEqual(r.score, 100,
    "three maximal answers must scale to 100, not be diluted to 25 by nine blanks");
  assert.strictEqual(r.complete, false, "a partial questionnaire must not claim completeness");
});

test("each published severity band is reachable", () => {
  /* 0-12 normal, 13-22 mild, 23-32 moderate, 33-100 severe. Driven from real
     answer patterns rather than by calling the ladder directly. */
  const bandOf = (per) => score(J(new Array(12).fill(per))).severity;
  assert.strictEqual(bandOf(0), "Normal");
  assert.strictEqual(bandOf(4), "Severe Dry Eye");
  /* One item at 4, eleven at 0 -> (4*25)/12 = 8.3 -> Normal. */
  assert.strictEqual(score(J([4, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0])).severity, "Normal");
  /* Three at 4 -> (12*25)/12 = 25 -> Moderate. */
  assert.strictEqual(score(J([4, 4, 4, 0, 0, 0, 0, 0, 0, 0, 0, 0])).severity, "Moderate Dry Eye");
});


/* ═══ Nothing unusable may reach the arithmetic ═══ */

test("a NaN never produces a severity", () => {
  const r = score("[0,0,0,0,0,0,0,0,0,0,0,NaN]");
  assert.notStrictEqual(r.severity, "Severe Dry Eye",
    "a NaN in the answers produced a severe dry-eye result");
  assert.ok(isFinite(r.score), "the score is not finite: " + r.score);
  assert.strictEqual(r.rejected, 1);
});

test("string answers are not concatenated into a nonsense score", () => {
  const r = score(J(["4", "3", "2", null, null, null, null, null, null, null, null, null]));
  assert.ok(r.score <= 100, "a string answer produced " + r.score);
  assert.strictEqual(r.answered, 0, "no valid answer was present, so nothing may be scored");
  assert.strictEqual(r.rejected, 3, "string answers must be rejected, not coerced");
});

test("an answer outside the 0-4 scale is refused", () => {
  for (const bad of [[1e9], [-100], [5], [2.5], [-0.5]]) {
    const arr = bad.concat(new Array(11).fill(0));
    const r = score(J(arr));
    assert.ok(r.score >= 0 && r.score <= 100,
      "out-of-range OSDI score " + r.score + " from " + J(arr.slice(0, 1)));
    assert.strictEqual(r.rejected, 1, "the out-of-range value must be rejected: " + J(bad));
  }
});

test("a non-numeric answer cannot reach the arithmetic", () => {
  for (const expr of ["[{},0,0,0,0,0,0,0,0,0,0,0]",
                      "[true,false,0,0,0,0,0,0,0,0,0,0]",
                      "[[],0,0,0,0,0,0,0,0,0,0,0]"]) {
    const r = score(expr);
    assert.ok(isFinite(r.score) && r.score >= 0 && r.score <= 100,
      "produced " + r.score + " from " + expr);
  }
});

test("no answers means no score and no severity", () => {
  for (const expr of ["[]", "[null,null,null]", "null", '"notanarray"', "undefined"]) {
    const r = score(expr);
    assert.strictEqual(r.answered, 0, "something was counted as answered for " + expr);
    assert.strictEqual(r.severity, "", "a severity was stated with nothing to score: " + expr);
  }
});

test("the count of rejected values is reported, not hidden", () => {
  /* A questionnaire scored from 3 of 12 is a different statement from one
     scored from 12, and a clinician has to be able to see which. */
  const r = score(J([4, "x", 3, null, 999, 2, null, null, null, null, null, null]));
  assert.strictEqual(r.answered, 3);
  assert.strictEqual(r.rejected, 2);
});

/* ═══ N/A, and no severity from a half-finished form (2026-10-27) ═══ */

test("N/A on items 6-12 is left out of the count and still completes the form", () => {
  /* A non-driver: items 1-5 answered 2, item 7 (night driving) N/A, rest 2. */
  const r = score(J([2, 2, 2, 2, 2, 2, "na", 2, 2, 2, 2, 2]));
  assert.strictEqual(r.answered, 11);
  assert.strictEqual(r.na, 1);
  assert.strictEqual(r.complete, true, "a form with an N/A item can be finished");
  assert.strictEqual(r.score, 50, "(22 x 25) / 11 answered = 50, not diluted by the N/A item");
});

test("N/A is not an option on the symptom items 1-5", () => {
  const r = score(J(["na", 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2]));
  assert.strictEqual(r.na, 0);
  assert.strictEqual(r.rejected, 1, "an N/A on a symptom item is not a valid answer");
  assert.strictEqual(r.complete, false);
});

test("decision 52: a saved OSDI is shown read only; no form is offered", () => {
  const ctx = { console: { log() {}, warn() {}, error() {} }, module: { exports: {} }, renderMain: () => {} };
  vm.createContext(ctx);
  vm.runInContext(read("js/smart-intake.js"), ctx, { filename: "smart-intake.js" });
  vm.runInContext("V = { symptoms: [] };", ctx);
  assert.strictEqual(vm.runInContext("osdiTool()", ctx), "", "a new visit shows no questionnaire");
  vm.runInContext("V = { osdi: { scores: [4,null,null,null,null,null,null,null,null,null,null,null] } };", ctx);
  assert.ok(/1\/12 answered, not scored/.test(vm.runInContext("osdiTool()", ctx)));
  vm.runInContext("V = { osdi: { scores: [4,4,4,4,4,4,4,4,4,4,4,4] } };", ctx);
  const h = vm.runInContext("osdiTool()", ctx);
  assert.ok(/score 100 \(Severe Dry Eye\)/.test(h), "an earlier finished score stays readable");
  assert.strictEqual(vm.runInContext("typeof setOSDIScore", ctx), "undefined", "answers can no longer be entered");
});

test("decision 52: no OSDI or SPEED question text ships in the app", () => {
  /* Fingerprints (SHA-256, first 16 hex, of the lower-cased item) of the 12
     OSDI items, its 5 answer labels and the 4 SPEED items, so this guard does
     not itself carry the copyrighted wording. Every quoted string in the
     shipped and test files is checked against them. */
  const crypto = require("crypto"), fs2 = require("fs"), path2 = require("path");
  const BANNED = new Set(["ba0a4f5e8cd9bc76","4653c40cdc49dae4","3a78b0e412d66d70","1dfb0e8ea0575f47","be5873acf686d117","f1a86d66069975b6","86685c4efb496651","9276f9e0b569d18e","cfbd4b63dc53a3c6","d6c18aa509a8322f","a9a444e7fd2db61d","e1c0c5cb4bea8dc8","124403597f080deb","0947a5c992a95fd7","6ed33e429db9aa99","379a627297551c2e","7c9175150e66ea8a","3a793842663f2988","132d512a98dd7695","92e2dcb3a3857de1","da72e9d8002e8f7d"]);
  const fp = (x) => crypto.createHash("sha256").update(x.toLowerCase().replace(/\s+/g, " ").trim()).digest("hex").slice(0, 16);
  const files = ["index.html"];
  for (const d of ["js", "knowledge", "tests", "tools", "docs"]) {
    const walk = (dir) => { for (const e of fs2.readdirSync(path2.join(ROOT, dir), { withFileTypes: true })) {
      const rel = dir + "/" + e.name;
      if (e.isDirectory()) { if (e.name !== "node_modules") walk(rel); }
      else if (/\.(js|html|md|json)$/.test(e.name)) files.push(rel);
    } };
    if (fs2.existsSync(path2.join(ROOT, d))) walk(d);
  }
  const hits = [];
  for (const f of files) {
    const t = fs2.readFileSync(path2.join(ROOT, f), "utf8");
    for (const m of t.matchAll(/["'`>]([^"'`<>\n]{4,120})["'`<]/g)) if (BANNED.has(fp(m[1]))) hits.push(f);
  }
  assert.deepStrictEqual([...new Set(hits)], []);
  /* The guard works: an old item, quoted, is caught. */
  assert.ok(BANNED.has(fp(Buffer.from("RXllcyB0aGF0IGZlZWwgZ3JpdHR5Pw==", "base64").toString())));
});

test("the dry-eye clinic does not carry in a severity from a half-finished form", () => {
  const ctx = { console: { log() {}, warn() {}, error() {} }, module: { exports: {} }, renderMain: () => {},
                esc: (s) => String(s) };
  vm.createContext(ctx);
  vm.runInContext(read("js/smart-intake.js"), ctx, { filename: "smart-intake.js" });
  vm.runInContext(read("js/module-links.js"), ctx, { filename: "module-links.js" });
  /* A visit saved before the fix: a running figure stored from one answer. */
  vm.runInContext("V = { osdi: { scores: [4,null,null,null,null,null,null,null,null,null,null,null], total: 100, severity: 'Severe Dry Eye' } };", ctx);
  const html = vm.runInContext("mlCarryIn(ML_CARRY_IN.cl_dryeye)", ctx);
  assert.ok(!/Severe/.test(html), "a stale partial severity was carried into the dry-eye clinic");
});

test("the module no longer treats 'not null' as 'is an answer'", () => {
  /* The root cause, pinned in source: the old guard was a null check, which
     admitted strings, NaN, objects and out-of-range numbers alike. */
  const src = read("js/smart-intake.js");
  assert.match(src, /function osdiIsAnswer/,
    "there must be an explicit validator for what counts as an OSDI answer");
  assert.ok(!/if \(V\.osdi\.scores\[i\] !== null && V\.osdi\.scores\[i\] !== undefined\) \{\s*sum \+=/.test(src),
    "the null-only guard is back, and with it every coercion bug above");
});
