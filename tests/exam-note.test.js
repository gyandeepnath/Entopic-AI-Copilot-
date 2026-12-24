/* The whole exam in your own words (founder ask 2026-12-25). */
"use strict";
const test = require("node:test");
const assert = require("node:assert");
const fs = require("fs"), path = require("path"), vm = require("vm");
const { createEngine } = require("../tools/lib/load-engine");
const eng = createEngine();
const ctx = eng.context;
vm.runInContext(fs.readFileSync(path.join(__dirname, "..", "js/smart-intake.js"), "utf8"), ctx, { filename: "smart-intake.js" });
const run = (c) => vm.runInContext(c, ctx);
const NOTE = "Blurred distance vision for 2 months. VA RE 6/12 LE 6/9. BCVA RE 6/6 LE 6/6. Rx RE -1.50/-0.50x180 LE -1.25 DS. " +
  "IOP 16/18. AC quiet, clear lens OU. Angles open. CDR 0.3/0.3. Fundus normal.";

test("each finding goes to its box, eye by eye", () => {
  const f = JSON.parse(run("JSON.stringify(examNoteParse(" + JSON.stringify(NOTE) + "))"));
  const at = Object.fromEntries(f.fills.map((x) => [x.path, x.value]));
  assert.strictEqual(at["va.od_un"], "6/12"); assert.strictEqual(at["va.os_un"], "6/9");
  assert.strictEqual(at["va.od_bva"], "6/6");
  assert.strictEqual(at["rx.od_sph"], "-1.50"); assert.strictEqual(at["rx.od_cyl"], "-0.50"); assert.strictEqual(at["rx.od_ax"], "180");
  assert.strictEqual(at["rx.os_sph"], "-1.25"); assert.strictEqual(at["rx.os_cyl"], undefined);
  assert.strictEqual(at["iop.od"], "16"); assert.strictEqual(at["iop.os"], "18");
  assert.strictEqual(at["sl.os.ns"], "0"); assert.strictEqual(at["gon.od.s"], "Open (Grade 4)");
  assert.strictEqual(at["fun.os.cd_v"], "0.3"); assert.strictEqual(at["fun.od.mac"], "Normal foveal reflex");
  assert.match(f.rest, /Blurred distance vision/);
});

test("either order of eye and value, and a pair read right then left", () => {
  const p = (t) => Object.fromEntries(JSON.parse(run("JSON.stringify(examNoteParse(" + JSON.stringify(t) + "))")).fills.map((x) => [x.path, x.value]));
  assert.deepStrictEqual(p("Pressure 21 OD 19 OS"), { "iop.od": "21", "iop.os": "19" });
  assert.deepStrictEqual(p("IOP should be 18 RE and 20 LE"), { "iop.od": "18", "iop.os": "20" });
  assert.deepStrictEqual(p("IOP 16 mmHg OU"), { "iop.od": "16", "iop.os": "16" });
  assert.deepStrictEqual(p("Vision is fine"), {}, "no eye, no value: nothing guessed");
});

test("only empty boxes are filled, the rest becomes the complaint, and undo empties only its own", () => {
  run("V = blankVisit(); V.iop.od = '30';");
  const r = JSON.parse(run("JSON.stringify(examNoteApply(V, " + JSON.stringify(NOTE) + "))"));
  assert.strictEqual(run("V.iop.od"), "30", "an entered value is kept");
  assert.strictEqual(r.kept.length, 1);
  assert.strictEqual(run("V.iop.os"), "18");
  assert.match(run("V.cc"), /Blurred distance vision/);
  run("V.va.os_un = '6/18';");
  run("examNoteUndo(V)");
  assert.strictEqual(run("V.iop.os"), "");
  assert.strictEqual(run("V.va.os_un"), "6/18", "a box changed since is kept");
  assert.strictEqual(run("V.iop.od"), "30");
});

test("the engine reads what was sorted: myopia leads, open angles and a clear lens count", () => {
  run("V = blankVisit(); examNoteApply(V, " + JSON.stringify(NOTE) + ");");
  const out = eng.runCase(JSON.parse(run("JSON.stringify(V)")));
  const names = out.dxList.map((d) => d.n);
  assert.ok(names.slice(0, 3).some((n) => /Myopi|Astigmat/.test(n)), names.slice(0, 5).join(", "));
  assert.ok(!out.dxList.slice(0, 3).some((d) => /Angle Closure|Cataract/.test(d.n)));
});
