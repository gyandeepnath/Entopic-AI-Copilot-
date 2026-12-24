/* Decision 37 (2026-12-24): only an administrator sets the AI connection,
   as for cloud sync. It decides whether de-identified clinical text leaves
   the device, and who is billed. */
"use strict";

const test = require("node:test");
const assert = require("node:assert");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");

const src = fs.readFileSync(path.join(__dirname, "..", "js", "app.js"), "utf8");
const i = src.indexOf("function saveApiKeyFromModal");
const body = src.slice(i, src.indexOf("\n}\n", i) + 2);

function harness(admin) {
  const store = {}, els = {}, saved = [], alerts = [];
  const el = (id) => (els[id] = els[id] || { value: "", textContent: "", style: {}, classList: { contains: () => false } });
  el("inp_apikey").value = "sk-test-key";
  const c = {
    API_KEY: "", localStorage: { getItem: (k) => store[k] || null, setItem: (k, v) => { store[k] = String(v); }, removeItem: (k) => { delete store[k]; } },
    document: { getElementById: el }, alert: (m) => alerts.push(m), window: { confirm: () => true },
    closeModal: () => {}, renderHome: () => {}, saveApiKey: (k) => saved.push(k), vaultSecretSet: () => {},
    isAdmin: () => admin
  };
  vm.createContext(c);
  vm.runInContext(body, c);
  vm.runInContext("saveApiKeyFromModal()", c);
  return { saved, alerts, store };
}

test("decision 37: a non-admin cannot save an AI key or proxy", () => {
  const h = harness(false);
  assert.deepStrictEqual(h.saved, []);
  assert.match(h.alerts[0], /Only an administrator/);
});

test("decision 37: an admin still can", () => {
  assert.deepStrictEqual(harness(true).saved, ["sk-test-key"]);
});

test("decision 37: the Account card shows the button only to an admin", () => {
  assert.match(src, /isAdmin\(\)\) \? '<button class="btn btn-s" onclick="openModal\(\\'modalApiKey\\'\)"/);
  assert.match(src, /Only an administrator can set up the AI connection\./);
});
