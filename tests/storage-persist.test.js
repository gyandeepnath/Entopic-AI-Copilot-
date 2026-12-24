"use strict";
/* Decision 40 (v1.19.63): ask the browser to keep records after sign-in. */
const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("fs");
const path = require("path");
const vm = require("vm");

function load(nav, extra) {
  const store = {};
  const ctx = Object.assign({
    navigator: nav,
    localStorage: { getItem: (k) => (k in store ? store[k] : null), setItem: (k, v) => { store[k] = String(v); } },
    JSON, Date, Promise
  }, extra || {});
  vm.createContext(ctx);
  const all = fs.readFileSync(path.join(__dirname, "..", "js", "storage-autobackup.js"), "utf8");
  vm.runInContext(all.slice(all.indexOf("\n", all.indexOf("(marker: storage-persist)"))), ctx);
  return ctx;
}
function nav(ua, grants) {
  let calls = 0, kept = false;
  return {
    userAgent: ua,
    get calls() { return calls; },
    storage: {
      persisted: () => Promise.resolve(kept),
      persist: () => { calls++; kept = grants(calls); return Promise.resolve(kept); }
    }
  };
}

test("a silent browser that says no is asked again at the next sign-in", async () => {
  const n = nav("Mozilla/5.0 Chrome/130", (c) => c >= 2);
  const c = load(n);
  assert.equal((await c.storagePersistAfterSignIn()).state, "not_agreed");
  assert.equal(c.persistRow().word, "Not agreed");
  assert.equal((await c.storagePersistAfterSignIn()).state, "kept");
  assert.equal(n.calls, 2);
  assert.equal(c.persistRow().word, "Kept");
  await c.storagePersistAfterSignIn();
  assert.equal(n.calls, 2, "already kept: not asked again");
});

test("Firefox, which shows a prompt, is not asked again by itself after a no", async () => {
  const n = nav("Mozilla/5.0 Firefox/130.0", () => false);
  const c = load(n);
  await c.storagePersistAfterSignIn();
  await c.storagePersistAfterSignIn();
  assert.equal(n.calls, 1);
  await c.persistAskNow();
  assert.equal(n.calls, 2, "the button asks again");
});

test("a browser without the request says so", async () => {
  const c = load({ userAgent: "x" });
  assert.equal((await c.storagePersistAfterSignIn()).state, "unavailable");
  assert.equal(c.persistRow().word, "Not offered");
});

test("the only-copy line shows when nothing else holds the records", async () => {
  const n = nav("Chrome/130", () => false);
  const c = load(n, { autobackupExportIsStale: () => true });
  await c.storagePersistAfterSignIn();
  assert.equal(c.persistRow().only, true);
  assert.match(c.persistRow().text, /only copy/);
  const d = load(nav("Chrome/130", () => false), { autobackupExportIsStale: () => false });
  await d.storagePersistAfterSignIn();
  assert.equal(d.persistRow().only, false, "a recent backup file is another copy");
  const e = load(nav("Chrome/130", () => false), { autobackupExportIsStale: () => true,
    cloudConfigured: () => true, cloudSignedIn: () => true, phiArmed: () => true, syncSwitchOn: () => true });
  await e.storagePersistAfterSignIn();
  assert.equal(e.persistRow().only, false, "records synced to the server");
});

test("sign-in asks for it", () => {
  const root = path.join(__dirname, "..");
  assert.match(fs.readFileSync(path.join(root, "js", "app.js"), "utf8"), /storagePersistAfterSignIn\(\)/);
});

test("Safari in a tab is told about the seven-day deletion; the Home Screen app is not", async () => {
  const ua = "Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.0 Mobile/15E148 Safari/604.1";
  const a = load(nav(ua, () => false));
  await a.storagePersistAfterSignIn();
  assert.match(a.persistRow().text, /Safari deletes/);
  const n = nav(ua, () => false); n.standalone = true;
  const b = load(n);
  await b.storagePersistAfterSignIn();
  assert.doesNotMatch(b.persistRow().text, /Safari deletes/);
  const c = load(nav("Mozilla/5.0 (Linux; Android 14) AppleWebKit/537.36 Chrome/130.0 Mobile Safari/537.36", () => false));
  await c.storagePersistAfterSignIn();
  assert.doesNotMatch(c.persistRow().text, /Safari deletes/);
});
