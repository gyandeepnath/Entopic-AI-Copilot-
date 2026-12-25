/* Refraction analysis (founder ask 2026-12-25): naming the refractive
   error from the subjective powers, and whether it corrects to 6/6. */
"use strict";
const test = require("node:test");
const assert = require("node:assert");
const fs = require("fs"), path = require("path"), vm = require("vm");
const { createEngine } = require("../tools/lib/load-engine");
const eng = createEngine();
const ctx = eng.context;
vm.runInContext(fs.readFileSync(path.join(__dirname, "..", "js/spectacle-advisor.js"), "utf8"), ctx, { filename: "spectacle-advisor.js" });
const C = (s, c, a) => JSON.parse(JSON.stringify(ctx.rxClassify(s, c, a)));

test("sphere only", () => {
  assert.strictEqual(C("-2.00", "", "").type, "Myopia");
  assert.strictEqual(C("+1.50", "", "").type, "Hyperopia");
  assert.strictEqual(C("plano", "", "").type, "No significant refractive error");
  assert.strictEqual(C("", "", ""), null);
});

test("astigmatism by its principal meridians, in either cylinder form", () => {
  assert.strictEqual(C("plano", "-1.50", "180").type, "Simple myopic astigmatism");
  assert.strictEqual(C("-1.50", "+1.50", "90").type, "Simple myopic astigmatism");
  assert.strictEqual(C("+1.00", "-1.00", "90").type, "Simple hyperopic astigmatism");
  assert.strictEqual(C("-2.00", "-1.00", "180").type, "Compound myopic astigmatism");
  assert.strictEqual(C("+3.00", "-1.00", "90").type, "Compound hyperopic astigmatism");
  assert.strictEqual(C("+1.00", "-2.50", "180").type, "Mixed astigmatism");
});

test("axis: with-the-rule, against-the-rule and oblique, same in plus-cylinder form", () => {
  assert.strictEqual(C("-1.00", "-1.00", "180").axis, "with-the-rule");
  assert.strictEqual(C("-2.00", "+1.00", "90").axis, "with-the-rule");
  assert.strictEqual(C("-1.00", "-1.00", "90").axis, "against-the-rule");
  assert.strictEqual(C("-1.00", "-1.00", "45").axis, "oblique");
  assert.strictEqual(C("-1.00", "-1.00", "").axis, "");
});

test("spherical equivalent and correction to 6/6", () => {
  assert.strictEqual(C("-2.00", "-1.00", "180").se, -2.5);
  vm.runInContext("V = blankVisit(); V.rx.od_sph='-2.00'; V.rx.sub_va_od='6/6'; V.rx.os_sph='-2.00'; V.rx.sub_va_os='6/12';", ctx);
  const rows = JSON.parse(vm.runInContext("JSON.stringify(rxAnalysis())", ctx));
  assert.match(rows[0].correction, /full/);
  assert.match(rows[1].correction, /corrects only to 6\/12/);
});

test("lens advice fills the prescription's blank lens boxes only, and frame advice follows the power", () => {
  vm.runInContext(fs.readFileSync(path.join(__dirname, "..", "js/ui-report.js"), "utf8").match(/var RX_LENS_TYPES[\s\S]*?var RX_VALIDITY_OPTIONS/)[0].replace("var RX_VALIDITY_OPTIONS", "var _x"), ctx);
  vm.runInContext("V = blankVisit(); P = { age: '30' }; V.rx.od_sph='-7.00'; V.rx.os_sph='-6.50';", ctx);
  const picks = JSON.parse(vm.runInContext("JSON.stringify(saPrescriptionPicks())", ctx));
  assert.match(picks.lens_material, /^Hi-Index 1\.(67|74)$/);
  assert.strictEqual(picks.lens_type, "Single Vision");
  assert.strictEqual(picks.lens_coating, "Anti-reflective (MAR)");
  vm.runInContext("V.rx.lens_material='Glass'; saUsePicks();", ctx);
  assert.strictEqual(vm.runInContext("V.rx.lens_material", ctx), "Glass", "a choice already made is kept");
  assert.strictEqual(vm.runInContext("V.rx.lens_type", ctx), "Single Vision");
  const frame = JSON.parse(vm.runInContext("JSON.stringify(recommendFrame())", ctx));
  assert.ok(frame.some((x) => /minus/.test(x)));
  vm.runInContext("P = { age: '8' }; V = blankVisit(); V.rx.od_sph='+1.00'; V.rx.os_sph='+1.00';", ctx);
  assert.strictEqual(JSON.parse(vm.runInContext("JSON.stringify(saPrescriptionPicks())", ctx)).lens_material, "Polycarbonate (1.59)");
});

test("a frame is suggested, editable, and printed only when chosen (v1.19.85)", () => {
  vm.runInContext("P = { age: '40' }; V = blankVisit(); V.rx.od_sph='-7.00'; V.rx.os_sph='-6.50';", ctx);
  let pk = JSON.parse(vm.runInContext("JSON.stringify(saPrescriptionPicks())", ctx));
  assert.strictEqual(pk.frame_type, "Full rim"); assert.strictEqual(pk.frame_size, "Small, round");
  vm.runInContext("P = { age: '8' }; V = blankVisit(); V.rx.od_sph='+1.00'; V.rx.os_sph='+1.00';", ctx);
  assert.strictEqual(JSON.parse(vm.runInContext("JSON.stringify(saPrescriptionPicks())", ctx)).frame_type, "Children's, spring hinges");
  vm.runInContext("P = { age: '55' }; V = blankVisit(); V.rx.od_sph='+1.00'; V.rx.os_sph='+1.00'; V.rx.od_add='+2.00'; V.rx.os_add='+2.00';", ctx);
  pk = JSON.parse(vm.runInContext("JSON.stringify(saPrescriptionPicks())", ctx));
  assert.strictEqual(pk.frame_size, "Deep (for a reading zone)"); assert.strictEqual(pk.frame_type, "");
  vm.runInContext("V.rx.frame_type = 'Rimless'; saUsePicks();", ctx);
  assert.strictEqual(vm.runInContext("V.rx.frame_type", ctx), "Rimless", "a frame already chosen is kept");
  assert.strictEqual(vm.runInContext("V.rx.frame_size", ctx), "Deep (for a reading zone)");
});
