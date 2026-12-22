/* ═══════════════════════════════════════════════════════════════ */
/* "NORMAL (WNL)" QUICK-FILL TEMPLATES                              */
/*                                                                  */
/* The governing rule: a template may assert a normal RESULT; it     */
/* must not invent a MEASUREMENT. Writing "IOP 15 mmHg" into a       */
/* record where nobody measured the pressure puts a fabricated       */
/* number in a medical record — the same defect as the prescription  */
/* that printed "plano" for an unmeasured refraction.                */
/*                                                                  */
/* Three templates predated that rule and wrote 6/6, 15 mmHg and a    */
/* cup:disc of 0.3. The founder decided on 2026-12-22 (CS-01): "Stop */
/* writing them". These tests keep them stopped.                     */
/* ═══════════════════════════════════════════════════════════════ */
"use strict";

const test = require("node:test");
const assert = require("node:assert");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");

const ROOT = path.resolve(__dirname, "..");
const read = (f) => fs.readFileSync(path.join(ROOT, f), "utf8");

/* Templates allowed to write a number, with the value each writes.
   This list must only ever SHRINK. */
const GRANDFATHERED_NUMERIC = {
  /* No continuous measurement is left: you cannot know one without performing
     the test, so writing one asserts an examination happened.

     CATEGORICAL GRADES that happen to be written as numbers are a
     different thing and defensible. Anterior-chamber cells and flare are
     graded on an ordinal scale whose normal grade IS "0"; "0 cells" is the
     result of looking, not a substitute for looking, in the same way that
     "Orthophoria" is. Listed here so the ratchet still notices if the values
     change; they were never part of the CS-01 decision. */
  slit_lamp: ["0"]
};

function loadTemplates(visit) {
  const ctx = {
    console: { log() {}, warn() {}, error() {} },
    JSON, Math, String, Number, Array, Object,
    module: { exports: {} },
    V: visit
  };
  vm.createContext(ctx);
  vm.runInContext(read("js/data-model.js"), ctx, { filename: "data-model.js" });
  vm.runInContext(read("js/wnl-templates.js"), ctx, { filename: "wnl-templates.js" });
  return ctx;
}

const FUN = () => ({ cd_v: "", nrr: "", disc: "", margin: "", mac: "", vessels: "", periph: "", vit: "" });
const blank = () => ({
  va: { od_un: "", os_un: "" },
  iop: { od: "", os: "", method: "" },
  sl: { od: { lids: "", conj: "", cornea: "", cells: "", flare: "", iris: "", ns: "", c: "", psc: "" },
        os: { lids: "", conj: "", cornea: "", cells: "", flare: "", iris: "", ns: "", c: "", psc: "" } },
  pupil: { od_dir: "", os_dir: "", od_cons: "", os_cons: "", rapd: "", notes: "" },
  mot: { versions: "", ductions: "", saccades: "", pursuits: "", hirsch: "", nystagmus: "" },
  gon: { od: { s: "" }, os: { s: "" } },
  fun: { od: FUN(), os: FUN() },
  neuro: { color_od: "", amsler: "", notes: "" },
  bv: { ct_type_d: "", ct_type_n: "", comitancy: "", w4d: "", w4n: "",
        correspondence: "", stereo: "", npc_b: "", npc_r: "", bo_d_bl: "", acc_od: "" }
});

/* Every value a template writes, flattened. */
function valuesWritten(step) {
  const v = blank();
  const ctx = loadTemplates(v);
  const tpl = ctx.WNL_TEMPLATES[step];
  if (!tpl) return null;
  tpl.call(ctx);
  const out = [];
  (function walk(o) {
    for (const k in o) {
      const x = o[k];
      if (x && typeof x === "object") walk(x);
      else if (x !== "" && x !== undefined && x !== null) out.push(String(x));
    }
  })(v);
  return out;
}

const looksNumeric = (s) => /^[\d.]+$/.test(s) || /^\d+\/\d+$/.test(s);


test("NO NEW template invents a measurement", () => {
  /* The ratchet. Only the slit lamp may write a number: the grade 0. */
  const ctx = loadTemplates(blank());
  const offenders = [];

  for (const step of Object.keys(ctx.WNL_TEMPLATES)) {
    const written = valuesWritten(step);
    const numeric = written.filter(looksNumeric);
    if (!numeric.length) continue;

    const allowed = GRANDFATHERED_NUMERIC[step];
    if (!allowed) {
      offenders.push(step + " writes " + JSON.stringify(numeric) +
        " — a template may assert a normal RESULT, never invent a MEASUREMENT");
      continue;
    }
    const unexpected = numeric.filter((n) => !allowed.includes(n));
    if (unexpected.length) {
      offenders.push(step + " writes new numeric value(s) " + JSON.stringify(unexpected));
    }
  }

  assert.deepStrictEqual(offenders, [],
    "see js/wnl-templates.js and Safety Register CS-01:\n  " + offenders.join("\n  "));
});

test("the grandfathered list only shrinks", () => {
  /* If a template stops writing numbers, its entry must be removed here — so
     the list is an accurate statement of the remaining problem, not a
     permanent excuse. */
  const stale = [];
  for (const step of Object.keys(GRANDFATHERED_NUMERIC)) {
    const written = valuesWritten(step);
    if (written === null) { stale.push(step + " (template no longer exists)"); continue; }
    if (!written.some(looksNumeric)) stale.push(step + " (no longer writes a number — delete this entry)");
  }
  assert.deepStrictEqual(stale, [], "stale entries:\n  " + stale.join("\n  "));
});

test("the binocular-vision template writes categorical results only", () => {
  /* Added after the rule existed, so it is the worked example. Orthophoria and
     fusion are RESULTS of a test that was performed. A stereo threshold in
     seconds of arc or an NPC break in centimetres is a number somebody
     obtained. */
  const v = blank();
  const ctx = loadTemplates(v);
  ctx.WNL_TEMPLATES.bv.call(ctx);

  assert.strictEqual(v.bv.ct_type_d, "Orthophoria");
  assert.strictEqual(v.bv.comitancy, "Comitant");
  assert.strictEqual(v.bv.w4d, "Fusion (4 dots)");

  for (const numericField of ["stereo", "npc_b", "npc_r", "bo_d_bl", "acc_od"]) {
    assert.strictEqual(v.bv[numericField], "",
      "bv template must not invent " + numericField + " — that is a measurement");
  }
});

test("a template never overwrites something already recorded", () => {
  const v = blank();
  v.fun.od.cd_v = "0.8"; v.fun.od.mac = "Drusen";
  const ctx = loadTemplates(v);
  ctx.WNL_TEMPLATES.fundus.call(ctx);
  assert.ok(v.fun.od.cd_v === "0.8" && v.fun.od.mac === "Drusen", "a real finding must survive the quick-fill");
});

test("'✓ Normal' writes no acuity, no pressure and no cup:disc ratio", () => {
  /* CS-01, founder 2026-12-22: "Stop writing them". */
  const ctx = loadTemplates(null);
  const v = ctx.V = ctx.blankVisit();
  assert.ok(!ctx.WNL_TEMPLATES.va && !ctx.WNL_TEMPLATES.iop, "nothing else to write there, so no button");
  for (const step of Object.keys(ctx.WNL_TEMPLATES)) ctx.WNL_TEMPLATES[step]();
  const b = ctx.blankVisit();
  assert.deepStrictEqual(JSON.parse(JSON.stringify([v.va, v.iop])), JSON.parse(JSON.stringify([b.va, b.iop])));
  for (const e of ["od", "os"]) assert.strictEqual(v.fun[e].cd_v + v.fun[e].cd_h, "");
});

test("'✓ Normal' on an empty step writes every word the boxes used to start with", () => {
  /* The boxes start empty since v1.19.19; one press must still do all of it.
     Written out here, so changing a word in the table is a decision. */
  const ctx = loadTemplates(null);
  const v = ctx.V = ctx.blankVisit();
  for (const step of ["slit_lamp", "pupil", "motility", "fundus", "neuro"]) ctx.WNL_TEMPLATES[step]();
  const has = (o, want) => { for (const k in want) assert.strictEqual(o[k], want[k], k); };
  for (const e of ["od", "os"]) {
    has(v.sl[e], { lids: "WNL", conj: "White and quiet", cornea: "Clear", cells: "0", flare: "0", ns: "0", c: "0", psc: "0", vh: "", but: "", schirmer: "" });
    has(v.fun[e], { cd_v: "", cd_h: "", nrr: "ISNT preserved", disc: "Pink", margin: "Well-defined", mac: "Normal foveal reflex",
      vessels: "Normal A/V ratio", periph: "Flat, no breaks", vit: "Clear" });
    assert.ok(v.sl[e].iris === "" && v.fun[e].media === "", "no box on the page: nobody could see or correct it");
  }
  has(v.pupil, { od_dir: "Brisk", os_dir: "Brisk", od_cons: "Brisk", os_cons: "Brisk", rapd: "None", notes: "PERRL, no RAPD", od_l: "" });
  has(v.mot, { versions: "Full", ductions: "Full", saccades: "Normal", pursuits: "Normal", hirsch: "Ortho", nystagmus: "None", notes: "" });
  assert.strictEqual(v.neuro.amsler, "Normal");
});

/* The test above only ever tried IOP. The slit-lamp, pupil and motility
   templates assigned unconditionally, so pressing "✓ Normal" erased a recorded
   RAPD (and its red flag), corneal oedema or a restricted duction (second full
   audit, 2026-10-27). Every field of every template, now. */
test("no template overwrites ANY field that already holds a recorded value", () => {
  const v = blank();
  (function fill(o, at) {
    for (const k in o) {
      if (o[k] && typeof o[k] === "object") fill(o[k], at + k + ".");
      else o[k] = "RECORDED:" + at + k;
    }
  })(v, "");
  const ctx = loadTemplates(v);
  for (const step of Object.keys(ctx.WNL_TEMPLATES)) ctx.WNL_TEMPLATES[step].call(ctx);
  const lost = [];
  (function walk(o, at) {
    for (const k in o) {
      if (o[k] && typeof o[k] === "object") walk(o[k], at + k + ".");
      else if (o[k] !== "RECORDED:" + at + k) lost.push(at + k + " -> " + o[k]);
    }
  })(v, "");
  assert.deepStrictEqual(lost, [], "the quick-fill replaced recorded values:\n  " + lost.join("\n  "));
});

test("the rule is written where the next author will read it", () => {
  const src = read("js/wnl-templates.js");
  assert.ok(/MEASUREMENT/.test(src) && /RESULT/.test(src),
    "the measurement-versus-result rule must be stated in the file itself");
  assert.ok(/CS-01/.test(src), "the founder's decision must be referenced");
});
