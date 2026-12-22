/* ═══════════════════════════════════════════════════════════════ */
/* SEPARATE ICD CODE CHECK (founder decision, 2026-12-22)           */
/*                                                                  */
/* A code from the provisional ICD map is confirmed separately from */
/* the clinician's sign-off on the condition:                      */
/*  - adding or correcting a mapped code keeps the sign-off;        */
/*  - the code itself stays provisional until it is confirmed;      */
/*  - a sign-off recorded with the code on screen still covers it;  */
/*  - a code written on the condition itself is still fingerprinted;*/
/*  - every other content change still makes the sign-off stale.    */
/* ═══════════════════════════════════════════════════════════════ */
"use strict";

const test = require("node:test");
const assert = require("node:assert");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");

const ROOT = path.resolve(__dirname, "..");
const read = (f) => fs.readFileSync(path.join(ROOT, f), "utf8");

function device(icdMap) {
  const ctx = {
    console: { log() {}, warn() {}, error() {} },
    JSON, Math, Date, String, Number, Array, Object, RegExp, isNaN,
    loadStore: (k, fb) => fb, saveStore: () => true, KB_VERSION: "1.0.0",
    ICD_MAP: icdMap || {}
  };
  ctx.window = ctx;
  vm.createContext(ctx);
  vm.runInContext(read("js/kb-signoffs.js"), ctx, { filename: "kb-signoffs.js" });
  return ctx;
}
const run = (ctx, expr) => vm.runInContext(expr, ctx);

function cond(icd) {
  return { name: "Test Condition", domain: "retina", route: "retina",
    req: ["a"], sup: ["b"], con: [], temporal: [], tests: [], exclusions: [],
    urgent: false, icd: icd, review_status: "NEEDS_CLINICAL_REVIEW" };
}
const entry = (code, status) => ({ "Test Condition": { icd10: code, label: "x",
  status: status || "NEEDS_CLINICAL_REVIEW", verified: "test" } });

function signedAt(icdAtSigning, mapAtSigning) {
  /* the fingerprint recorded on the day of signing, under the rule of that day */
  const d = device(mapAtSigning);
  d.c = cond(icdAtSigning);
  return run(d, "signoffHash(c)");
}
function boot(icdNow, mapNow, hash) {
  const d = device(mapNow);
  d.KNOWLEDGE_ALL = [cond(icdNow)];
  d.KB_VERIFIED = { "Test Condition": { on: "2026-12-16", by: "Dr", hash: hash } };
  const s = run(d, "signoffApplyAll(KNOWLEDGE_ALL)");
  return { s: s, c: d.KNOWLEDGE_ALL[0] };
}

test("adding a mapped code to a signed condition keeps the sign-off; the code stays provisional", () => {
  const h = signedAt("", {});                       /* signed when it had no code */
  const r = boot("H35.89", entry("H35.89"), h);
  assert.strictEqual(r.s.applied, 1);
  assert.strictEqual(r.c.review_status, "VERIFIED_BY_CLINICIAN");
  assert.strictEqual(r.c.icd_status, "NEEDS_CLINICAL_REVIEW");
});

test("a sign-off recorded with the code on screen still covers that code", () => {
  const d = device(entry("H35.89"));
  d.c = cond("H35.89");
  const legacy = run(d, "signoffLegacyHash(c)");     /* the fingerprint used before this change */
  const r = boot("H35.89", entry("H35.89"), legacy);
  assert.strictEqual(r.c.review_status, "VERIFIED_BY_CLINICIAN");
  assert.strictEqual(r.c.icd_status, "VERIFIED_BY_CLINICIAN");
});

test("a sign-off that names the code it was signed with covers that code only", () => {
  const d = device(entry("H43.811"));
  d.c = cond("H43.811");
  const h = run(d, "signoffHash(c)");
  const bootWith = (code) => {
    const b = device(entry(code));
    b.KNOWLEDGE_ALL = [cond(code)];
    b.KB_VERIFIED = { "Test Condition": { on: "2026-12-16", by: "Dr", hash: h, icd_signed: "H43.811" } };
    run(b, "signoffApplyAll(KNOWLEDGE_ALL)");
    return b.KNOWLEDGE_ALL[0];
  };
  assert.strictEqual(bootWith("H43.811").icd_status, "VERIFIED_BY_CLINICIAN");
  const corrected = bootWith("H43.819");
  assert.strictEqual(corrected.review_status, "VERIFIED_BY_CLINICIAN", "the content sign-off stays");
  assert.strictEqual(corrected.icd_status, "NEEDS_CLINICAL_REVIEW", "the corrected code waits for confirmation");
});

test("a code confirmed in the map shows as confirmed", () => {
  const h = signedAt("", {});
  const r = boot("H35.89", entry("H35.89", "VERIFIED_BY_CLINICIAN"), h);
  assert.strictEqual(r.c.icd_status, "VERIFIED_BY_CLINICIAN");
});

test("a code written on the condition itself is still part of the fingerprint", () => {
  const h = signedAt("H33.20", {});
  const r = boot("H33.21", {}, h);
  assert.strictEqual(r.s.stale, 1);
  assert.strictEqual(r.c.review_status, "NEEDS_CLINICAL_REVIEW");
});

test("any other content change still makes the sign-off stale", () => {
  const h = signedAt("", {});
  const d = device(entry("H35.89"));
  const c = cond("H35.89"); c.urgent = true;
  d.KNOWLEDGE_ALL = [c];
  d.KB_VERIFIED = { "Test Condition": { on: "2026-12-16", by: "Dr", hash: h } };
  assert.strictEqual(run(d, "signoffApplyAll(KNOWLEDGE_ALL)").stale, 1);
});

test("in the real knowledge base, every committed sign-off holds and no unconfirmed map code shows as confirmed", () => {
  const { loadKnowledgeBase } = require("../tools/lib/load-kb");
  const kb = loadKnowledgeBase();
  vm.runInContext(read("js/kb-signoffs.js"), kb, { filename: "kb-signoffs.js" });
  const s = vm.runInContext("signoffApplyAll(KNOWLEDGE_ALL)", kb);
  assert.strictEqual(s.stale, 0, "no committed sign-off went stale");
  const wrong = [];
  for (const c of Array.from(kb.KNOWLEDGE_ALL)) {
    const st = vm.runInContext("signoffState(findConditionX)", Object.assign(kb, { findConditionX: c }));
    if (c.icd_status === "VERIFIED_BY_CLINICIAN" && kb.ICD_MAP[c.name] && kb.ICD_MAP[c.name].icd10 === c.icd &&
        kb.ICD_MAP[c.name].status !== "VERIFIED_BY_CLINICIAN" && !(st.state === "verified" && st.codeSigned)) {
      wrong.push(c.name);
    }
  }
  assert.deepStrictEqual(wrong, []);
});
