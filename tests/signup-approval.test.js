/* ═══════════════════════════════════════════════════════════════ */
/* Founder decision 7 (2026-12-22): "Existing user approves".        */
/* On a device that holds patient records, a new account needs       */
/* someone who already has an account there to approve it with      */
/* their own password (the administrator's in clinic mode). These    */
/* run the real doSetup against the real credential code.            */
/* ═══════════════════════════════════════════════════════════════ */
"use strict";

const test = require("node:test");
const assert = require("node:assert");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");

const ROOT = path.resolve(__dirname, "..");
const read = (f) => fs.readFileSync(path.join(ROOT, f), "utf8");

/* Pull one top-level function (or var line) out of js/app.js by name. */
function extract(src, name) {
  const start = src.indexOf("function " + name + "(");
  assert.ok(start >= 0, name + " is defined");
  let i = src.indexOf("{", start), depth = 0;
  for (; i < src.length; i++) {
    if (src[i] === "{") depth++;
    else if (src[i] === "}") { depth--; if (depth === 0) break; }
  }
  return src.slice(start, i + 1);
}

function harness() {
  const app = read("js/app.js");
  const store = {};
  const els = {};
  const el = (id) => (els[id] = els[id] || {
    id, value: "", textContent: "", innerHTML: "", disabled: false, attrs: {},
    style: { display: "none" },
    setAttribute(k, v) { this.attrs[k] = v; }, removeAttribute(k) { delete this.attrs[k]; }
  });
  const calls = { home: 0, alerts: [] };
  const c = {
    console: { log() {}, warn() {}, error() {} },
    JSON, Math, String, Number, Array, Object, Date, RegExp,
    parseInt, parseFloat, isNaN, isFinite, Promise, Error,
    Uint8Array, TextEncoder, TextDecoder, setTimeout,
    crypto: globalThis.crypto,
    module: { exports: {} },
    localStorage: {
      getItem: (k) => (Object.prototype.hasOwnProperty.call(store, k) ? store[k] : null),
      setItem: (k, v) => { store[k] = String(v); },
      removeItem: (k) => { delete store[k]; }
    },
    document: { getElementById: el },
    alert: (m) => { calls.alerts.push(m); },
    showHomePage: () => { calls.home++; },
    newRecordId: (p) => p + Math.random().toString(36).slice(2),
    logAudit: () => {}
  };
  vm.createContext(c);
  vm.runInContext(read("js/auth-crypto.js"), c, { filename: "js/auth-crypto.js" });
  vm.runInContext(read("js/roles.js"), c, { filename: "js/roles.js" });
  vm.runInContext(read("js/build-info.js"), c, { filename: "js/build-info.js" });
  c.users = [];
  vm.runInContext(
    "function loadUsers(){ return JSON.parse(JSON.stringify(users)); }" +
    "function saveUsers(u){ users = JSON.parse(JSON.stringify(u)); }", c);
  vm.runInContext(read("js/ui-a11y.js"), c, { filename: "js/ui-a11y.js" });
  /* The pure part of clinic-mode.js: the DOM and idle-timer wiring is left out. */
  { const cm = read("js/clinic-mode.js"); vm.runInContext(cm.slice(0, cm.indexOf("if (typeof document !== \"undefined\") {")), c, { filename: "js/clinic-mode.js" }); }
  c.patients = [];
  vm.runInContext("function loadPatients(){ return patients; }", c);
  for (const fn of ["recordsNotReadyMessage", "doLogin", "doSetup"]) {
    vm.runInContext(extract(app, fn), c, { filename: "js/app.js#" + fn });
  }
  /* Count how many password checks actually start. */
  vm.runInContext(
    "var VERIFY_CALLS = 0, MAKE_CALLS = 0;" +
    "var _v = authVerifyUser; authVerifyUser = function(u,p){ VERIFY_CALLS++; return _v(u,p); };" +
    "var _m = authMakeCredentials; authMakeCredentials = function(p){ MAKE_CALLS++; return _m(p); };", c);
  c.run = (e) => vm.runInContext(e, c);
  return { c, el, calls };
}

const settle = () => new Promise((r) => setTimeout(r, 0)).then(() => new Promise((r) => setTimeout(r, 50)));
async function until(fn, ms = 20000) {
  const t0 = Date.now();
  while (!fn()) { if (Date.now() - t0 > ms) throw new Error("timed out"); await settle(); }
}


async function withExisting(h, pass) {
  const cred = await h.c.run('authMakeCredentials(' + JSON.stringify(pass) + ')');
  h.c.users = [Object.assign({ id: "u1", username: "drowner", name: "Dr Owner", role: "clinician" }, cred)];
  h.c.patients = [{ id: "p1", name: "Real Patient" }];
}
function fillNew(h) {
  h.el("inp_sn").value = "Dr New"; h.el("inp_su").value = "drnew"; h.el("inp_sp").value = "new-secret";
}

test("on a fresh device the first account needs no approval", async () => {
  const h = harness();
  fillNew(h);
  h.c.run("doSetup()");
  await until(() => h.calls.home === 1);
  assert.strictEqual(h.c.users.length, 1);
  assert.strictEqual(h.el("setupApproveBox").style.display, "none");
});

test("a device with accounts but no patient records keeps open sign-up", async () => {
  const h = harness();
  await withExisting(h, "owner-pass");
  h.c.patients = [{ id: "pp", practice: true }];
  fillNew(h);
  h.c.run("doSetup()");
  await until(() => h.calls.home === 1);
  assert.strictEqual(h.c.users.length, 2);
});

test("with patient records, no approval means no account", async () => {
  const h = harness();
  await withExisting(h, "owner-pass");
  fillNew(h);
  h.c.run("doSetup()");
  assert.strictEqual(h.el("setupApproveBox").style.display, "", "the approval fields appear");
  assert.strictEqual(h.el("setupApproveUserField").style.display, "");
  assert.match(h.calls.alerts[0], /approves the new one/);
  await settle();
  assert.strictEqual(h.c.users.length, 1);
  assert.strictEqual(h.c.run("MAKE_CALLS"), 1, "only the existing account's own hash");
});

test("a wrong approving password creates nothing and counts as a failed sign-in", async () => {
  const h = harness();
  await withExisting(h, "owner-pass");
  fillNew(h);
  h.el("inp_sau").value = "drowner"; h.el("inp_sap").value = "guess";
  h.c.run("doSetup()");
  await until(() => h.calls.alerts.length === 1);
  assert.match(h.calls.alerts[0], /do not match an account/);
  assert.strictEqual(h.c.users.length, 1);
  assert.strictEqual(h.c.run("MAKE_CALLS"), 1, "the new password is never hashed");
  const rec = JSON.parse(h.c.localStorage.getItem("entopic_login_attempts") || "{}");
  assert.strictEqual(rec.drowner.n, 1);
});

test("an unknown approving username creates nothing", async () => {
  const h = harness();
  await withExisting(h, "owner-pass");
  fillNew(h);
  h.el("inp_sau").value = "nobody"; h.el("inp_sap").value = "owner-pass";
  h.c.run("doSetup()");
  await until(() => h.calls.alerts.length === 1);
  assert.strictEqual(h.c.users.length, 1);
});

test("an existing user's right password approves, and the new account signs in", async () => {
  const h = harness();
  await withExisting(h, "owner-pass");
  fillNew(h);
  h.el("inp_sau").value = "drowner"; h.el("inp_sap").value = "owner-pass";
  h.c.run("doSetup()");
  await until(() => h.calls.home === 1);
  assert.strictEqual(h.c.users.length, 2);
  assert.strictEqual(h.c.run("CU.username"), "drnew");
  assert.strictEqual(h.el("inp_sap").value, "", "the approver's password is cleared");
});

test("clinic mode with an admin password: only the admin password approves", async () => {
  const h = harness();
  await withExisting(h, "owner-pass");
  await h.c.run('adminSetPassword("admin-pass-123")');
  h.c.run("clinicModeSet(true)");
  fillNew(h);
  h.el("inp_sau").value = "drowner"; h.el("inp_sap").value = "owner-pass";
  h.c.run("doSetup()");
  assert.strictEqual(h.el("setupApproveUserField").style.display, "none", "no username field: it is the admin");
  await until(() => h.calls.alerts.length === 1);
  assert.match(h.calls.alerts[0], /not the administrator password/);
  assert.strictEqual(h.c.users.length, 1);
  h.el("inp_sap").value = "admin-pass-123";
  h.c.run("doSetup()");
  await until(() => h.calls.home === 1);
  assert.strictEqual(h.c.users.length, 2);
});

test("clinic mode with no admin password set: an existing user approves, so staff are never locked out", async () => {
  const h = harness();
  await withExisting(h, "owner-pass");
  h.c.patients = [];
  h.c.run("clinicModeSet(true)");
  fillNew(h);
  h.el("inp_sau").value = "drowner"; h.el("inp_sap").value = "owner-pass";
  h.c.run("doSetup()");
  await until(() => h.calls.home === 1);
  assert.strictEqual(h.c.users.length, 2);
});

test("existing accounts still sign in as before on such a device", async () => {
  const h = harness();
  await withExisting(h, "owner-pass");
  h.el("inp_lu").value = "drowner"; h.el("inp_lp").value = "owner-pass";
  h.c.run("doLogin()");
  await until(() => h.calls.home === 1);
  assert.strictEqual(h.c.run("CU.username"), "drowner");
});
