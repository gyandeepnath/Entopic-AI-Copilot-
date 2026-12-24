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
