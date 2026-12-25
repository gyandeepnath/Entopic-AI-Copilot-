/* Search for a condition as you type (founder ask 2026-12-25, v1.19.86). */
"use strict";
const test = require("node:test");
const assert = require("node:assert");
const fs = require("fs"), path = require("path"), vm = require("vm");
const { createEngine } = require("../tools/lib/load-engine");
const ctx = createEngine().context;
["js/dom-escape.js", "js/clinician-dx.js", "js/ui-condition-builder.js"].forEach((f) => vm.runInContext(fs.readFileSync(path.join(__dirname, "..", f), "utf8"), ctx, { filename: f }));
const first = (q) => (vm.runInContext("dxKbSearch(" + JSON.stringify(q) + ", 3)", ctx)[0] || {}).n;
const names = (q, n) => vm.runInContext("dxKbSearch(" + JSON.stringify(q) + ", " + (n || 5) + ")", ctx).map((h) => h.n);

test("short forms find their condition first", () => {
  assert.strictEqual(first("POAG"), "Primary Open Angle Glaucoma (POAG)");
  assert.strictEqual(first("ntg"), "Normal Tension Glaucoma (NTG)");
  assert.strictEqual(first("CSR"), "Central Serous Chorioretinopathy");
  assert.strictEqual(first("brvo"), "Branch Retinal Vein Occlusion (BRVO)");
  assert.match(first("amd"), /^Age-related Macular Degeneration/);
});

test("other names and close spellings are found", () => {
  assert.ok(names("lazy eye").every((n) => /Amblyopia/.test(n)));
  assert.ok(names("squint").every((n) => /tropia|strabism/i.test(n)), names("squint").join(", "));
  assert.strictEqual(first("stye"), "Hordeolum (Stye)");
  assert.strictEqual(first("keratoconous"), "Keratoconus");
  assert.ok(names("glacoma", 8).every((n) => /Glaucoma/.test(n)));
  assert.ok(names("retinal vein").includes("Branch Retinal Vein Occlusion (BRVO)"));
});

test("a short query lists nothing, and an unknown name says so", () => {
  assert.strictEqual(names("a").length, 0);
  assert.match(vm.runInContext("dxSuggestHtml('zzzqq', 'x')", ctx), /Not in Entopic/);
});

test("the condition builder warns about a near duplicate", () => {
  assert.match(vm.runInContext("cbNameHintText('POAG')", ctx), /Primary Open Angle Glaucoma/);
  assert.match(vm.runInContext("cbNameHintText('keratoconous')", ctx), /Keratoconus/);
  assert.strictEqual(vm.runInContext("cbNameHintText('My evening dryness pattern zz')", ctx), "");
});

test("a misspelt word puts the common conditions first (v1.19.92)", () => {
  vm.runInContext(fs.readFileSync(path.join(__dirname, "..", "knowledge/common-conditions.js"), "utf8"), ctx);
  const top = names("glaucma", 4);
  assert.ok(top.includes("Primary Open Angle Glaucoma (POAG)"), top.join(", "));
  assert.ok(!top.includes("Ghost Cell Glaucoma"), top.join(", "));
});
