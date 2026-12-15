/* cloud-config.js — the built-in server, a practice's own project, and offline.
   (v1.11.0: Entopic's own server is built in so people only sign in.) */
"use strict";
const test = require("node:test");
const assert = require("node:assert");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");

const SRC = fs.readFileSync(path.join(__dirname, "..", "js", "cloud-config.js"), "utf8");

function fakeStorage(init) {
  const m = new Map(Object.entries(init || {}));
  return {
    getItem: (k) => (m.has(k) ? m.get(k) : null),
    setItem: (k, v) => { m.set(k, String(v)); },
    removeItem: (k) => { m.delete(k); },
    _map: m
  };
}
function load(storage) {
  const ctx = { localStorage: storage };
  vm.createContext(ctx);
  vm.runInContext(SRC + "\nthis.CLOUD_CONFIG = CLOUD_CONFIG; this.ENTOPIC_SERVER = ENTOPIC_SERVER;", ctx);
  return ctx;
}

test("a fresh device uses Entopic's built-in server", () => {
  const ctx = load(fakeStorage());
  assert.strictEqual(ctx.cloudConfigured(), true);
  assert.strictEqual(ctx.cloudIsBuiltIn(), true);
  assert.strictEqual(ctx.CLOUD_CONFIG.enabled, true);
  assert.match(ctx.CLOUD_CONFIG.url, /^https:\/\/[a-z0-9]+\.supabase\.co$/);
});

test("the built-in key is the public anon role, never service_role", () => {
  const ctx = load(fakeStorage());
  const payload = JSON.parse(Buffer.from(ctx.ENTOPIC_SERVER.anonKey.split(".")[1], "base64url").toString());
  assert.strictEqual(payload.role, "anon");
  assert.ok(ctx.ENTOPIC_SERVER.url.includes(payload.ref), "key belongs to the built-in project");
  assert.ok(!/service_role/.test(SRC.replace(/\/\*[\s\S]*?\*\//g, "")), "no service_role anywhere in code");
});

test("a practice's own project wins over the built-in server and survives a reload", () => {
  const st = fakeStorage();
  const ctx = load(st);
  assert.strictEqual(ctx.configureCloud("https://ownproject.supabase.co", "k".repeat(40)), true);
  assert.strictEqual(ctx.cloudIsBuiltIn(), false);
  const again = load(st);
  assert.strictEqual(again.CLOUD_CONFIG.url, "https://ownproject.supabase.co");
  assert.strictEqual(again.cloudIsBuiltIn(), false);
});

test("going offline sticks: the built-in server does not come back on reload", () => {
  const st = fakeStorage();
  const ctx = load(st);
  ctx.disconnectCloud();
  assert.strictEqual(ctx.cloudConfigured(), false);
  assert.strictEqual(ctx.CLOUD_CONFIG.enabled, false);
  const again = load(st);
  assert.strictEqual(again.cloudConfigured(), false);
});

test("cloudUseBuiltIn returns an offline or own-project device to the built-in server", () => {
  const st = fakeStorage();
  const ctx = load(st);
  ctx.configureCloud("https://ownproject.supabase.co", "k".repeat(40));
  ctx.disconnectCloud();
  ctx.cloudUseBuiltIn();
  assert.strictEqual(ctx.cloudIsBuiltIn(), true);
  assert.strictEqual(load(st).cloudIsBuiltIn(), true);
  assert.strictEqual(st.getItem("entopic_cloud_key"), null, "own project forgotten");
});

test("connecting an own project after going offline clears the offline choice", () => {
  const st = fakeStorage();
  const ctx = load(st);
  ctx.disconnectCloud();
  ctx.configureCloud("https://ownproject.supabase.co", "k".repeat(40));
  assert.strictEqual(load(st).CLOUD_CONFIG.url, "https://ownproject.supabase.co");
});

test("no storage at all still gets the built-in server", () => {
  const ctx = { };
  vm.createContext(ctx);
  vm.runInContext(SRC + "\nthis.CLOUD_CONFIG = CLOUD_CONFIG;", ctx);
  assert.strictEqual(ctx.cloudIsBuiltIn(), true);
});
