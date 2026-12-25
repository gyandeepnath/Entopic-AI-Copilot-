/* Diagnoses from the refraction, with codes, and what to do when it does
   not correct to 6/6 (founder ask 2026-12-25, v1.19.84). */
"use strict";
const test = require("node:test");
const assert = require("node:assert");
const fs = require("fs"), path = require("path"), vm = require("vm");
const { createEngine } = require("../tools/lib/load-engine");
const ctx = createEngine().context;
vm.runInContext("function renderMain() {} function toast() {}", ctx);
["js/dom-escape.js", "js/clinician-dx.js", "js/spectacle-advisor.js"].forEach((f) => vm.runInContext(fs.readFileSync(path.join(__dirname, "..", f), "utf8"), ctx, { filename: f }));
const R = (c) => vm.runInContext(c, ctx);
const set = (rx, va, age) => R("V = blankVisit(); P = blankPatient('t','m'); P.age = " + JSON.stringify(String(age || 30)) + "; Object.assign(V.rx, " + JSON.stringify(rx) + "); Object.assign(V.va, " + JSON.stringify(va || {}) + ");");
const sug = () => JSON.parse(R("JSON.stringify(rxDxSuggestions())"));

test("compound myopic astigmatism in both eyes is one diagnosis with both codes", () => {
  set({ od_sph: "-2.00", od_cyl: "-1.00", od_ax: "180", os_sph: "-2.25", os_cyl: "-0.75", os_ax: "175" });
  assert.deepStrictEqual(sug(), [{ name: "Compound myopic astigmatism, with-the-rule (both eyes)", eye: "OU", codes: ["H52.13", "H52.223"] }]);
});

test("each eye, anisometropia and presbyopia are named and coded", () => {
  set({ od_sph: "+1.00", od_cyl: "-2.00", od_ax: "90", os_sph: "-3.50", od_add: "+2.00" }, {}, 52);
  const s = sug();
  assert.deepStrictEqual(s.map((x) => x.codes.join("+")), ["H52.221", "H52.12", "H52.31", "H52.4"]);
  assert.match(s[0].name, /^Mixed astigmatism, against-the-rule \(right eye\)/);
  assert.match(s[2].name, /Anisometropia \(3\.50 D/);
});

test("simple hyperopic astigmatism takes hyperopia and astigmatism codes", () => {
  set({ od_sph: "plano", od_cyl: "+1.50", od_ax: "90" });
  assert.deepStrictEqual(sug()[0].codes, ["H52.01", "H52.221"]);
});

test("added with its eye and code, once", () => {
  set({ od_sph: "-2.00", od_cyl: "-1.00", od_ax: "180", os_sph: "-2.25", os_cyl: "-0.75", os_ax: "175" });
  R("rxAddSuggestion(0)");
  const d = JSON.parse(R("JSON.stringify(dxChosen(V))"));
  assert.strictEqual(d.length, 1);
  assert.strictEqual(d[0].code, "H52.13, H52.223"); assert.strictEqual(d[0].eye, "OU");
  assert.match(R("rxDxSuggestHtml(false)"), /· added/);
});

test("partial correction leads to the next step", () => {
  set({ od_sph: "-2.00" }, { od_bva: "6/12" });
  assert.match(R("rxNextSteps()[0].text"), /Check pinhole acuity next/);
  R("V.va.od_ph = '6/6'");
  assert.match(R("rxNextSteps()[0].text"), /irregular astigmatism/);
  R("V.va.od_ph = '6/12'");
  assert.match(R("rxNextSteps()[0].text"), /another cause/);
  set({ od_sph: "+4.00", os_sph: "+1.00" }, { od_bva: "6/18" }, 6);
  assert.ok(JSON.parse(R("JSON.stringify(rxNextSteps())")).some((n) => /amblyopia/.test(n.text)));
  set({ od_sph: "-2.00" }, { od_bva: "6/6" });
  assert.strictEqual(R("rxNextSteps().length"), 0);
});

test("the side panel shows the prescription's diagnoses, and no opposite refraction is offered next (live check, v1.19.90)", () => {
  const src = require("fs").readFileSync(require("path").join(__dirname, "..", "js/ui-advisory.js"), "utf8");
  assert.match(src, /rxDxSuggestHtml\(false\)/);
  const { createUiPresenter } = require("../tools/lib/ui-presentation");
  const vm = require("vm"), P2 = createUiPresenter();
  const next = JSON.parse(vm.runInContext(`(function(){P=blankPatient();P.age='32';V=blankVisit();V.boxes_start_empty=true;V.cc='blurred vision both eyes';
    V.rx.od_sph='-2.00';V.rx.od_cyl='-1.00';V.rx.od_ax='180';V.rx.os_sph='-1.75';V.rx.os_cyl='-0.75';V.rx.os_ax='170';V.va.od_bva='6/6';V.va.os_bva='6/6';V.completed=['refraction'];
    runDiagnosticEngine();return JSON.stringify((V.nextTests||[]).map(function(t){return t.label}))})()`, P2.eng.context));
  assert.ok(!next.some((l) => /Hyperopia/.test(l)), next.join(" | "));
});
