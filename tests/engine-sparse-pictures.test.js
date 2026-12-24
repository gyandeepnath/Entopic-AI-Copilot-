/* ═══════════════════════════════════════════════════════════════ */
/* COMMON SPARSE PICTURES HOLD STILL                                */
/*                                                                  */
/* A scoring change is checked against every condition's own cases, */
/* but those are built from each definition and miss the visits a   */
/* clinic sees most: one or two findings, often reduced vision with */
/* one other sign. The first decision-19 fix passed the 818-condition */
/* check and still halved gradual blur + reduced vision (cataract    */
/* 76 -> 38), wet AMD on distortion, a retinal detachment on field   */
/* loss, and dropped giant cell arteritis from headache + reduced    */
/* vision. This snapshot catches that class of change: the top three */
/* (name and %) and every alert for 57 such pictures.               */
/*                                                                  */
/* A deliberate change re-records it:                               */
/*   RECORD_SPARSE=1 node --test tests/engine-sparse-pictures.test.js */
/* and the diff of tests/support/sparse-pictures.snapshot.json then */
/* shows, in review, exactly which everyday pictures moved.         */
/* ═══════════════════════════════════════════════════════════════ */
"use strict";

const test = require("node:test");
const assert = require("node:assert");
const fs = require("fs");
const path = require("path");
const { createEngine } = require("../tools/lib/load-engine");
const PICTURES = require("./support/sparse-pictures");

const SNAP = path.join(__dirname, "support", "sparse-pictures.snapshot.json");
const eng = createEngine();

function snapshot() {
  const out = {};
  for (const p of PICTURES) {
    const o = eng.runCase(p.visit, p.patient);
    out[p.label] = {
      top3: Array.from(o.dxList).slice(0, 3).map((d) => d.n + " " + Math.round(d.prob * 100)),
      alerts: (o.alerts || []).map((a) => String(a.m))
    };
  }
  return out;
}

test("common sparse pictures match the recorded snapshot", () => {
  const now = snapshot();
  if (process.env.RECORD_SPARSE) fs.writeFileSync(SNAP, JSON.stringify(now, null, 2) + "\n");
  const was = JSON.parse(fs.readFileSync(SNAP, "utf8"));
  const moved = Object.keys(now).filter((k) => JSON.stringify(now[k]) !== JSON.stringify(was[k]));
  assert.deepStrictEqual(moved, [], "these everyday pictures changed; re-record only if intended:\n" +
    moved.map((k) => k + ": " + JSON.stringify(was[k]) + " -> " + JSON.stringify(now[k])).join("\n"));
  assert.strictEqual(Object.keys(was).length, PICTURES.length);
});

test("the set covers the pictures it is meant to", () => {
  const labels = PICTURES.map((p) => p.label).join(" | ");
  for (const w of ["Gradual blur", "Sudden vision loss", "Painless", "headache alone", "floaters alone",
                   "redness alone", "distortion alone", "Reduced vision + diabetes history", "curtain"]) {
    assert.ok(labels.includes(w), "missing: " + w);
  }
  assert.ok(PICTURES.length >= 50);
});
