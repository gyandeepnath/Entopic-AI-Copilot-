/* ═══════════════════════════════════════════════════════════════ */
/* THE DIABETIC REMINDER STAYS UNTIL THE RETINA HAS BEEN SEEN       */
/*                                                                  */
/* "Diabetic patient — dilated fundus examination indicated" went    */
/* away after any entry on the Fundus step, even with Dilated set to */
/* No. The founder decided (2026-12-22) that it stays until a        */
/* dilated look, a retinal photograph or a macular OCT is recorded.  */
/* ═══════════════════════════════════════════════════════════════ */
"use strict";

const test = require("node:test");
const assert = require("node:assert");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");
const { createEngine } = require("../tools/lib/load-engine");

const ROOT = path.resolve(__dirname, "..");
const read = (f) => fs.readFileSync(path.join(ROOT, f), "utf8");
const TEXT = "Diabetic patient — dilated fundus examination indicated";

const eng = createEngine();
eng.context.CV = "v1";

const dm = (o) => Object.assign({ hxM: { dm: true } }, o || {});
const shows = (visit, patient) => Array.from(eng.runCase(visit, patient).alerts).some((a) => a.m === TEXT);
const order = (code, eye, more) => ({ orders: [Object.assign({ id: "o1", visit_id: "v1", status: "completed",
  items: [{ code: code, eye: eye, status: "completed", result: {}, files: [] }] }, more || {})] });

test("it shows for a diabetic patient, and for nobody else", () => {
  assert.ok(shows(dm()));
  assert.ok(!shows({}));
});

test("an undilated look does not clear it, however much is entered", () => {
  assert.ok(shows(dm({ fun: { od: { cd_v: "0.4" }, os: { cd_v: "0.4" } }, completed: ["fundus"] })));
  assert.ok(shows(dm({ fun: { findings: ["Cotton wool spots"] }, completed: ["fundus"] })));
});

test("a dilated look clears it", () => {
  assert.ok(!shows(dm({ fun: { dilated: true, od: { cd_v: "0.4" }, os: { cd_v: "0.4" } } })));
  assert.ok(!shows(dm({ fun: { dilated: true, os: { mac: "Drusen" } } })), "a changed field is an examination");
  assert.ok(!shows(dm({ fun: { dilated: true, findings: ["Dot haemorrhages"] } })));
  /* "✓ Normal" on the step writes what it stands for (js/wnl-templates.js). */
  const ctx = eng.context;
  ctx.V = vm.runInContext("blankVisit()", ctx);
  vm.runInContext(read("js/wnl-templates.js") + "; WNL_TEMPLATES.fundus();", ctx);
  assert.ok(!shows(dm({ fun: { dilated: true, od: ctx.V.fun.od, os: ctx.V.fun.os } })), "a normal fundus counts too");
  assert.ok(!shows(dm({ fun: { dilated: true, od: { mac: "Normal foveal reflex" } } })), "so does a normal word somebody entered");
});

test("Dilated set to Yes with no fundus recorded is not an examination", () => {
  assert.ok(shows(dm({ fun: { dilated: true } })));
  assert.ok(shows(dm({ fun: { dilated: true }, sectionStatus: { fundus: { state: "not_done", reason: "Patient declined" } } })));
  assert.ok(shows(dm({ dil: { drug: "Tropicamide 1%" } })), "drops alone are not a look at the retina");
});

test("the normal words an older visit was saved with are not a look at the retina", () => {
  /* Those visits began with the words in the boxes, and say so by not carrying the mark. */
  const eye = () => ({ media: "Clear", nrr: "ISNT preserved", disc: "Pink", margin: "Well-defined", mac: "Normal foveal reflex",
    vessels: "Normal A/V ratio", periph: "Flat, no breaks", vit: "Clear" });
  const old = (more) => dm({ boxes_start_empty: undefined, fun: Object.assign({ dilated: true, od: eye(), os: eye() }, more) });
  assert.ok(shows(old()));
  assert.ok(!shows(old({ os: Object.assign(eye(), { mac: "Drusen" }) })));
});

test("a photograph or macular OCT of both eyes clears it", () => {
  assert.ok(!shows(dm(), order("FUNDUS_PHOTO", "OU")));
  assert.ok(!shows(dm(), order("WIDEFIELD", "OU")));
  assert.ok(!shows(dm(), order("OCT_MAC", "OU", { status: "reviewed" })));
  assert.ok(!shows(dm({ inv: { oct_cst_od: "260", oct_cst_os: "255" } })));
});

test("one eye, a test not yet done, another visit or a nerve scan do not", () => {
  assert.ok(shows(dm(), order("FUNDUS_PHOTO", "OD")));
  assert.ok(shows(dm({ inv: { oct_cst_od: "260" } })));
  assert.ok(shows(dm(), order("FUNDUS_PHOTO", "OU", { items: [{ code: "FUNDUS_PHOTO", eye: "OU", status: "ordered" }] })));
  assert.ok(shows(dm(), order("FUNDUS_PHOTO", "OU", { visit_id: "v0" })));
  assert.ok(shows(dm(), order("FUNDUS_PHOTO", "OU", { status: "cancelled" })));
  assert.ok(shows(dm(), order("OCT_RNFL", "OU")));
  assert.ok(shows(dm({ inv: { oct_rnfl_od: "90", oct_rnfl_os: "88" } })));
});

test("a damaged record never silences it or the red flags", () => {
  const out = eng.runCase(dm({ sectionStatus: 7, completed: null, pupil: { rapd: "OD" } }), { orders: [null, { visit_id: "v1", items: [null] }] });
  const all = Array.from(out.alerts).map((a) => a.m);
  assert.ok(all.includes(TEXT));
  assert.ok(all.some((m) => /RAPD detected/.test(m)));
});

test("the tests it reads exist, and the page updates as they are entered", () => {
  const codes = vm.runInContext("ENGINE_RETINA_IMAGES", eng.context);
  const catalogue = read("js/investigations.js"), page = read("js/ui-pages-2.js");
  for (const c of codes) assert.ok(catalogue.includes('code: "' + c + '"'), c + " is not a test that can be ordered");
  assert.match(page, /V\.fun\.dilated=this\.value===\\'Yes\\';runDiagnosticEngine\(\);renderAdvisory\(\)/);
  assert.match(page, /V\.inv\.oct_cst_os=this\.value;runDiagnosticEngine\(\);renderAdvisory\(\)/);
});
