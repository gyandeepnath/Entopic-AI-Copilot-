/* Every condition can be suggested from what a clinician can actually record.
   tools/lib/ui-presentation.js enters each condition's findings through the
   app's own inputs (chips, exam findings, age, history, measurements, onset)
   and runs the real engine. Added 2026-12-15 after a check of all 818 found
   that choosing "Recurrent" as onset counted for none of the 62 conditions
   that read a recurrent history, and that two conditions could only record a
   supporting sign through a finding that also records their own
   contraindication. */
"use strict";
const test = require("node:test");
const assert = require("node:assert");
const { createUiPresenter } = require("../tools/lib/ui-presentation");

const P = createUiPresenter();

test("every condition's required findings can be recorded in the app", () => {
  const bad = [];
  for (const c of P.ALL) {
    const r = P.run(c);
    const miss = r.missing.filter((t) => (c.req || []).indexOf(t) >= 0);
    if (miss.length) bad.push(c.name + ": " + miss.join(", "));
  }
  assert.deepStrictEqual(bad, []);
});

test("every condition is in the top 3 from its required findings, three supporting ones and a fitting age", () => {
  const bad = [];
  for (const c of P.ALL) {
    const r = P.run(c, { supN: 3 });
    if (!r.rank || r.rank > 3) bad.push(c.name + " rank " + r.rank + " behind " + r.top.join(" / "));
  }
  assert.deepStrictEqual(bad, []);
});

test("every condition is suggested, in the top 3, from its full recorded presentation", () => {
  const bad = [];
  for (const c of P.ALL) {
    const r = P.run(c);
    if (!r.rank || r.rank > 3) bad.push(c.name + " rank " + r.rank + " behind " + r.top.join(" / "));
  }
  assert.deepStrictEqual(bad, []);
});

test("choosing Recurrent as onset records a recurrent history", () => {
  const V = P.eng.context.blankVisit();
  V.temporal.onset = "recurrent";
  const out = P.eng.runCase(V, { age: "40" });
  const toks = Array.from(out.tokens);
  assert.ok(toks.indexOf("recurrent_episode") >= 0, toks.join(","));
  assert.ok(toks.indexOf("recurrent") >= 0, toks.join(","));
});

test("no supporting sign can only be recorded through a finding that records the condition's own contraindication", () => {
  const C = P.eng.context, FTM = C.FINDING_TOKEN_MAP, canon = P.canon;
  const chips = new Set();
  for (const g in C.SYM_CATS) for (const k in C.SYM_CATS[g]) chips.add(canon(k));
  const labels = [];
  for (const o of [C.SL_FINDINGS, C.FUN_FINDINGS]) for (const k in o) (o[k] || []).forEach((l) => labels.push(l));
  const bad = [];
  for (const c of P.ALL) {
    const con = new Set((c.con || []).map(canon));
    for (const t of [...(c.req || []), ...(c.sup || [])].map(canon)) {
      const src = (C.TOKEN_REGISTRY[t] && C.TOKEN_REGISTRY[t].sources) || [];
      /* a history tick or a measurement records it without any finding */
      if (chips.has(t) || src.indexOf("engine_derived") >= 0 || src.indexOf("temporal") >= 0) continue;
      const via = labels.filter((l) => (FTM[l] || []).map(canon).indexOf(t) >= 0);
      if (!via.length) continue;
      if (via.every((l) => (FTM[l] || []).map(canon).some((x) => con.has(x)))) bad.push(c.name + ": " + t);
    }
  }
  assert.deepStrictEqual(bad, []);
});

test("Conjunctival Lymphoma and Sclerochoroidal Calcification have findings of their own", () => {
  const FTM = P.eng.context.FINDING_TOKEN_MAP;
  assert.deepStrictEqual(Array.from(FTM["Salmon-pink conjunctival mass"]), ["localized_conjunctival_elevation", "salmon_patch_conjunctival"]);
  assert.deepStrictEqual(Array.from(FTM["Yellow-white plaques along vascular arcades"]), ["choroidal_lesion_elevated", "yellow_white_arcade_plaques"]);
});
