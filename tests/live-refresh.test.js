"use strict";
/* v1.19.101: every exam box refreshes the list, alerts and next tests while
   typing, not only when the step is left. */
const test = require("node:test");
const assert = require("node:assert");
const fs = require("fs");
const vm = require("vm");
const path = require("path");

function load() {
  const listeners = {}, timers = [];
  const calls = { engine: 0, advisory: 0, sidebar: 0 };
  const ctx = {
    console, V: { step: "iop" },
    document: { addEventListener: (t, fn) => { (listeners[t] = listeners[t] || []).push(fn); }, getElementById: () => null },
    setTimeout: (fn) => { timers.push(fn); return timers.length; }, clearTimeout: () => {},
    runDiagnosticEngine: () => { calls.engine++; }, renderAdvisory: () => { calls.advisory++; }, renderSidebar: () => { calls.sidebar++; }
  };
  vm.createContext(ctx);
  for (const f of ["js/dom-escape.js", "js/section-status.js", "js/ui-section-status.js"]) vm.runInContext(fs.readFileSync(path.join(__dirname, "..", f), "utf8"), ctx);
  ctx.sectionUiRefresh = () => {};
  ctx.ssPathOf = () => "";
  return { listeners, timers, calls, ctx };
}
const inMain = { closest: (s) => s === "#mainEl" ? {} : null };
const outside = { closest: () => null };

test("typing in any exam box re-runs the diagnosis and redraws the advisory and sidebar", () => {
  const L = load();
  assert.ok(L.listeners.input && L.listeners.change, "listens to input and change");
  L.listeners.input.forEach((fn) => fn({ target: inMain }));
  assert.strictEqual(L.calls.engine, 0, "waits for typing to pause");
  L.timers.forEach((fn) => fn());
  assert.deepStrictEqual(L.calls, { engine: 1, advisory: 1, sidebar: 1 });
  L.listeners.change.forEach((fn) => fn({ target: inMain }));
  L.timers.slice(1).forEach((fn) => fn());
  assert.strictEqual(L.calls.engine, 2, "a dropdown change refreshes too");
});

test("boxes outside the exam page do not re-run the diagnosis", () => {
  const L = load();
  L.listeners.input.forEach((fn) => fn({ target: outside }));
  L.listeners.change.forEach((fn) => fn({ target: outside }));
  L.timers.forEach((fn) => fn());
  assert.strictEqual(L.calls.engine, 0);
});
