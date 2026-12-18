/* ═══════════════════════════════════════════════════════════════ */
/* SIGN-IN AND CREATE-ACCOUNT SHOW THAT THEY ARE WORKING (v1.11.1)  */
/*                                                                  */
/* A password check runs PBKDF2-SHA-256 at 600,000 rounds on the     */
/* device. The buttons used to show nothing while it ran, so the     */
/* screen looked frozen and a second tap started the check again.    */
/* These tests run the real doLogin / doSetup against the real       */
/* credential code with a stand-in page.                             */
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

test("both buttons have ids the busy state can find", () => {
  const html = read("index.html");
  assert.match(html, /<button id="btnLogin"[^>]*onclick="doLogin\(\)"/);
  assert.match(html, /<button id="btnSetup"[^>]*onclick="doSetup\(\)"/);
});

test("Create Account says so at once, ignores a second tap, then signs in", async () => {
  const h = harness();
  h.el("inp_sn").value = "Dr Test"; h.el("inp_su").value = "drtest"; h.el("inp_sp").value = "secret-pass";
  h.el("btnSetup").innerHTML = "Create Account";
  h.c.run("doSetup()");
  assert.strictEqual(h.el("btnSetup").textContent, "Creating account…");
  assert.strictEqual(h.el("btnSetup").disabled, true);
  h.c.run("doSetup()");                         /* impatient second tap */
  await until(() => h.calls.home === 1);
  assert.strictEqual(h.c.run("MAKE_CALLS"), 1, "the password was hashed once, not twice");
  assert.strictEqual(h.c.run("users.length"), 1);
  assert.strictEqual(h.el("btnSetup").disabled, false);
  assert.strictEqual(h.el("btnSetup").innerHTML, "Create Account");
});

test("Sign In says so at once, ignores a second tap, and restores the button", async () => {
  const h = harness();
  const cred = await h.c.run('authMakeCredentials("secret-pass")');
  h.c.users = [Object.assign({ id: "u1", username: "drtest", name: "Dr Test", cred: "", clinic: "C" }, cred)];
  h.el("inp_lu").value = "drtest"; h.el("inp_lp").value = "secret-pass";
  h.el("btnLogin").innerHTML = "Sign In";
  h.c.run("doLogin()");
  assert.strictEqual(h.el("btnLogin").textContent, "Signing in…");
  assert.strictEqual(h.el("btnLogin").disabled, true);
  assert.strictEqual(h.c.run("VERIFY_CALLS"), 0, "the check waits for the message to be drawn");
  h.c.run("doLogin()");
  await until(() => h.calls.home === 1);
  assert.strictEqual(h.c.run("VERIFY_CALLS"), 1, "one check, not two");
  assert.strictEqual(h.el("btnLogin").disabled, false);
  assert.strictEqual(h.el("btnLogin").innerHTML, "Sign In");
});

test("a wrong password restores the button and shows the error", async () => {
  const h = harness();
  const cred = await h.c.run('authMakeCredentials("secret-pass")');
  h.c.users = [Object.assign({ id: "u1", username: "drtest", name: "Dr Test" }, cred)];
  h.el("inp_lu").value = "drtest"; h.el("inp_lp").value = "wrong-pass";
  h.el("btnLogin").innerHTML = "Sign In";
  h.c.run("doLogin()");
  await until(() => h.el("loginErr").style.display === "block");
  assert.strictEqual(h.el("loginErr").textContent, "Invalid credentials");
  assert.strictEqual(h.el("btnLogin").disabled, false);
  assert.strictEqual(h.c.run("AUTH_BUSY"), false, "the next attempt is not ignored");
  assert.strictEqual(h.calls.home, 0);
});

/* ── v1.11.2: a separate Admin sign-in, and the version on screen ── */

test("the start screen has its own Admin sign-in button and a version line", () => {
  const html = read("index.html");
  assert.match(html, /<button id="btnAdminMode"[^>]*onclick="loginAdminMode\(true\)"/);
  assert.match(html, /id="loginStaffLink"[^>]*onclick="loginAdminMode\(false\)"/);
  assert.match(html, /id="loginUserField"/);
  assert.match(html, /id="loginVersion"/);
  assert.match(html, /id="homeVersion"/);
});

test("the version line shows the build the page is running", () => {
  const h = harness();
  h.c.run("buildShowVersion()");
  const v = h.c.run("APP_VERSION"), kb = h.c.run("KB_VERSION");
  assert.strictEqual(h.el("loginVersion").textContent, "Version " + v + " \u00b7 Knowledge base " + kb);
  assert.strictEqual(h.el("homeVersion").textContent, "v" + v);
});

test("Admin sign-in hides the username box and signs in as the admin", async () => {
  const h = harness();
  await h.c.run('adminSetPassword("my-own-admin-pass")');
  h.el("inp_lu").value = "someone-else";          /* left over in the box */
  h.el("btnLogin").innerHTML = "Sign In";
  h.c.run("loginAdminMode(true)");
  assert.strictEqual(h.el("loginUserField").style.display, "none");
  assert.strictEqual(h.el("btnAdminMode").style.display, "none");
  assert.strictEqual(h.el("loginAdminNote").style.display, "");
  assert.strictEqual(h.el("btnLogin").textContent, "Sign in as admin");
  assert.strictEqual(h.c.run("loginUsername()"), "entopic-admin");
  h.el("inp_lp").value = "my-own-admin-pass";
  h.el("btnLogin").innerHTML = "Sign in as admin";
  h.c.run("doLogin()");
  await until(() => h.calls.home === 1);
  assert.strictEqual(h.c.run("isAdmin()"), true);
});

test("a wrong admin password is refused and normal sign-in comes back", async () => {
  const h = harness();
  /* A device with staff accounts: with none, the first-use intro (v1.13.0)
     stands in for the sign-in fields. */
  h.c.run('saveUsers([{ id: "u1", username: "drtest", name: "Dr Test" }])');
  await h.c.run('adminSetPassword("my-own-admin-pass")');
  h.c.run("loginAdminMode(true)");
  h.el("inp_lp").value = "not-it";
  h.c.run("doLogin()");
  await until(() => h.el("loginErr").style.display === "block");
  assert.strictEqual(h.calls.home, 0);
  h.c.run("loginAdminMode(false)");
  assert.strictEqual(h.el("loginUserField").style.display, "");
  assert.strictEqual(h.el("btnLogin").textContent, "Sign In");
  assert.strictEqual(h.el("inp_lp").value, "", "the typed password is cleared");
  h.el("inp_lu").value = "  drtest ";
  assert.strictEqual(h.c.run("loginUsername()"), "drtest");
});
