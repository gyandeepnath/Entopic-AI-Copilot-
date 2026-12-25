/* ═══════════════════════════════════════════════════════════════ */
/* THE BOXES START EMPTY, AND THE ENGINE SAYS THE SAME               */
/*                                                                  */
/* Slit lamp, pupils, motility, fundus and Amsler used to start with */
/* their normal words typed in; since v1.19.19 (founder, 2026-12-22) */
/* they start empty. The engine must not notice: an empty box, a     */
/* normal word an older visit was saved with argue for nothing. A    */
/* normal word entered on a new visit may only lower (v1.19.71).    */
/* ═══════════════════════════════════════════════════════════════ */
"use strict";

const test = require("node:test");
const assert = require("node:assert");
const { createEngine } = require("../tools/lib/load-engine");

const eng = createEngine();
const WORDS = eng.context.EXAM_NORMALS;
const CASES = [
  {},
  { cc: "Red painful eye", symptoms: ["redness", "pain", "photophobia"], sl: { od: { cells: "2+", flare: "1+" }, findings: ["Ciliary flush"] } },
  { symptoms: ["sudden_vision_loss"], pupil: { rapd: "OD" }, fun: { od: { disc: "Pale" } } },
  { iop: { od: "48", os: "16" }, sl: { od: { vh: "1", cornea: "Hazy, oedematous" } } },
  { symptoms: ["floaters", "flashes"], fun: { dilated: true, findings: ["Horseshoe tear"] } },
  { symptoms: ["diplopia"], mot: { versions: "Limited", nystagmus: "Present — vertical" } },
  { hxM: { dm: true }, fun: { od: { cd_v: "0.4" }, os: { cd_v: "0.4" } } },
  { iop: { od: "24", os: "26" }, fun: { od: { cd_v: "0.8", nrr: "Inferior notch" }, os: { cd_v: "0.5" } } },
  { sl: { od: { ns: "3", c: "2" }, os: { ns: "3", psc: "2" } }, va: { od_bva: "6/18", os_bva: "6/12" } },
  { neuro: { amsler: "Distortion" }, fun: { os: { mac: "Drusen" } } }
];

/* The same case with every box nobody typed in holding its normal word. */
function filled(given, older) {
  const v = JSON.parse(JSON.stringify(given));
  for (const p of Object.keys(WORDS)) {
    const k = p.split("."), last = k.pop();
    const o = k.reduce((x, n) => (x[n] = x[n] || {}), v);
    if (o[last] === undefined) o[last] = WORDS[p];
  }
  if (older) v.boxes_start_empty = false;
  return v;
}
const says = (o) => JSON.parse(JSON.stringify([o.tokens, o.routes, o.dxList.map((d) => [d.n, d.prob]), o.alerts, o.nudges]));

test("an empty box and its normal word give the same suggestions and alerts", () => {
  let spoke = 0;
  for (const c of CASES) {
    const empty = says(eng.runCase(c));
    /* Every score the empty case gave, listed or not: a condition below the
       eight can move up into a place another one was lowered out of (v1.19.107). */
    const all = Object.fromEntries(Array.from(eng.context.ENGINE_STATE.results || []).map((r) => [r.name, r.score]));
    if (empty[2].length) spoke++;
    assert.deepStrictEqual(says(eng.runCase(filled(c, true))), empty, "an older visit: " + JSON.stringify(c));
    /* A new visit: normal words the clinician entered may LOWER conditions
       they argue against (stage 8a, v1.19.71), and nothing else: the same
       findings, routes, alerts and nudges, no condition raised, no urgent
       condition lowered or lost. */
    const now = says(eng.runCase(filled(c, false)));
    assert.deepStrictEqual([now[0], now[1], now[3], now[4]], [empty[0], empty[1], empty[3], empty[4]], "a new one: " + JSON.stringify(c));
    const was = Object.fromEntries(empty[2]);
    for (const [n, p] of now[2]) assert.ok((was[n] !== undefined && p <= was[n] + 1e-9) || (was[n] === undefined && all[n] !== undefined && p <= all[n] + 1e-9), "raised or added: " + n);
    const urgent = eng.runCase(c).dxList.filter((d) => d.urgent).map((d) => [d.n, d.prob]);
    const after = Object.fromEntries(now[2]);
    for (const [n, p] of urgent) assert.strictEqual(after[n], p, "an urgent condition moved: " + n);
  }
  assert.ok(spoke >= 7, "the cases must be ones the engine has something to say about, " + spoke);
});

test("a visit that does not say how it started is taken as an older one", () => {
  const seen = eng.context.engineVisitView({ fun: { dilated: true } });
  assert.strictEqual(seen.boxes_start_empty, false);
  assert.strictEqual(eng.context.engineVisitView(eng.context.blankVisit()).boxes_start_empty, true);
});
