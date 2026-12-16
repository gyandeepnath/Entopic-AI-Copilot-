/* ═══════════════════════════════════════════════════════════════ */
/* THE PUBLISHED DEFAULT ADMIN PASSWORD MUST BE REPLACED AT ONCE    */
/*                                                                  */
/* An admin sign-in with the published default used to show an      */
/* alert that could be dismissed, leaving the device on a password   */
/* anyone could look up. Since v1.7.7 a modal with no Cancel asks    */
/* for a new password; the only other way out is to sign out. The    */
/* password is always the person's own: nothing here picks one.      */
/*                                                                  */
/* The real default is never written in the repository. These tests */
/* swap in a test-only default by its hash.                          */
/* ═══════════════════════════════════════════════════════════════ */
"use strict";

const test = require("node:test");
const assert = require("node:assert");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");

const ROOT = path.resolve(__dirname, "..");
const read = (f) => fs.readFileSync(path.join(ROOT, f), "utf8");
const TEST_DEFAULT = "test-only-default-2";

function harness() {
  const store = {};
  const els = {};
  const el = (id) => (els[id] = els[id] || { value: "", textContent: "", style: { display: "none" } });
  const calls = { logout: 0, toast: [], home: 0 };
  const c = {
    console: { log() {}, warn() {}, error() {} },
    JSON, Math, String, Number, Array, Object, Date, RegExp,
    parseInt, parseFloat, isNaN, isFinite, Promise, Error,
    Uint8Array, TextEncoder, TextDecoder,
    crypto: globalThis.crypto,
    module: { exports: {} },
    localStorage: {
      getItem: (k) => (Object.prototype.hasOwnProperty.call(store, k) ? store[k] : null),
      setItem: (k, v) => { store[k] = String(v); },
      removeItem: (k) => { delete store[k]; }
    },
    logAudit: () => {},
    document: { getElementById: el },
    openModal: (id) => { el(id).style.display = "flex"; },
    closeModal: (id) => { el(id).style.display = "none"; },
    doLogout: () => { calls.logout++; },
    toast: (m) => { calls.toast.push(m); },
    renderHome: () => { calls.home++; }
  };
  vm.createContext(c);
  for (const f of ["js/auth-crypto.js", "js/roles.js"]) vm.runInContext(read(f), c, { filename: f });
  vm.runInContext(`ADMIN_PASS_HASH_DEFAULT = adminHash(${JSON.stringify(TEST_DEFAULT)});`, c);
  c.run = (e) => vm.runInContext(e, c);
  return { c, el, calls };
}

async function signedInOnDefault() {
  const h = harness();
  /* A device that already signed in with the default under an older version
     holds it as a PBKDF2 credential flagged is_default. Since v1.12.0 that is
     the only way the default can still open the panel, and it must be changed. */
  await h.c.run(`adminSetPassword(${JSON.stringify(TEST_DEFAULT)}, { isDefault: true, quiet: true })`);
  assert.strictEqual(await h.c.run(`adminVerify("entopic-admin", ${JSON.stringify(TEST_DEFAULT)})`), true);
  assert.strictEqual(h.c.run("adminUsingLegacyCredential()"), true);
  h.c.run("adminRequireNewPassword()");
  assert.strictEqual(h.el("modalAdminForcePw").style.display, "flex");
  return h;
}

test("sign-in on the default requires a change instead of a dismissable alert", () => {
  const roles = read("js/roles.js");
  for (const fn of ["adminRequireNewPassword", "adminForceChangeSubmit", "adminForceChangeSignOut"]) {
    assert.match(roles, new RegExp("function " + fn + "\\("), fn + " is defined in js/roles.js");
  }
  assert.ok(!/adminSetPassword\(\s*["'`]/.test(roles), "roles.js never sets a password it chose itself");
  const app = read("js/app.js");
  assert.match(app, /adminUsingLegacyCredential\(\)\) \{\s*adminRequireNewPassword\(\);/);
  assert.ok(!/alert\("You signed in with the PUBLISHED DEFAULT/.test(app), "the old dismissable alert is gone");
  assert.ok(!/adminSetPassword\(\s*["'`]/.test(app), "the app never sets a password it chose itself");
});

test("the modal has no Cancel: only Save or Sign out", () => {
  const html = read("index.html");
  const a = html.indexOf('id="modalAdminForcePw"');
  assert.ok(a > 0, "modal present");
  const box = html.slice(a, html.indexOf("</div>\n</div>", a));
  assert.match(box, /adminForceChangeSubmit\(\)/);
  assert.match(box, /adminForceChangeSignOut\(\)/);
  assert.ok(!/closeModal\(/.test(box), "no button simply closes it");
  assert.match(box, /type="password"[^>]*autocomplete="new-password"/);
});

test("mismatched entries are refused and the modal stays", async () => {
  const h = await signedInOnDefault();
  h.el("admForceNew").value = "my-own-pass-1";
  h.el("admForceNew2").value = "my-own-pass-2";
  assert.strictEqual(await h.c.run("adminForceChangeSubmit()"), false);
  assert.match(h.el("admForceMsg").textContent, /don't match/);
  assert.strictEqual(h.el("modalAdminForcePw").style.display, "flex");
  assert.strictEqual(h.c.run("adminUsingLegacyCredential()"), true);
});

test("the default itself and short passwords are refused", async () => {
  const h = await signedInOnDefault();
  h.el("admForceNew").value = h.el("admForceNew2").value = TEST_DEFAULT;
  assert.strictEqual(await h.c.run("adminForceChangeSubmit()"), false);
  assert.match(h.el("admForceMsg").textContent, /published default/);
  h.el("admForceNew").value = h.el("admForceNew2").value = "short";
  assert.strictEqual(await h.c.run("adminForceChangeSubmit()"), false);
  assert.match(h.el("admForceMsg").textContent, /at least 8/);
  assert.strictEqual(h.el("modalAdminForcePw").style.display, "flex");
  assert.strictEqual(h.c.run("adminUsingLegacyCredential()"), true);
});

test("a new password of the person's own clears the flag and closes the modal", async () => {
  const h = await signedInOnDefault();
  h.el("admForceNew").value = h.el("admForceNew2").value = "my-own-admin-pass";
  assert.strictEqual(await h.c.run("adminForceChangeSubmit()"), true);
  assert.strictEqual(h.el("modalAdminForcePw").style.display, "none");
  assert.strictEqual(h.el("admForceNew").value, "", "fields are cleared");
  assert.strictEqual(h.c.run("adminUsingLegacyCredential()"), false);
  assert.strictEqual(await h.c.run(`adminVerify("entopic-admin", "my-own-admin-pass")`), true);
  assert.strictEqual(await h.c.run(`adminVerify("entopic-admin", ${JSON.stringify(TEST_DEFAULT)})`), false);
});

test("signing out instead leaves the default in place and ends the session", async () => {
  const h = await signedInOnDefault();
  h.el("admForceNew").value = "half-typed";
  h.c.run("adminForceChangeSignOut()");
  assert.strictEqual(h.calls.logout, 1);
  assert.strictEqual(h.el("modalAdminForcePw").style.display, "none");
  assert.strictEqual(h.el("admForceNew").value, "");
  assert.strictEqual(h.c.run("adminUsingLegacyCredential()"), true);
});
