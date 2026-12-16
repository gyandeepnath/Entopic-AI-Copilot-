/* ═══════════════════════════════════════════════════════════════ */
/* ADMIN RECOVERY CODE (v1.11.3)                                    */
/*                                                                  */
/* A forgotten admin password used to mean erasing the device's     */
/* data. Each password the admin chooses now comes with a recovery  */
/* code, shown once; "Forgot admin password?" takes the code and a  */
/* new password. The code is kept only as a salted PBKDF2 hash.     */
/* ═══════════════════════════════════════════════════════════════ */
"use strict";

const test = require("node:test");
const assert = require("node:assert");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");

const ROOT = path.resolve(__dirname, "..");
const read = (f) => fs.readFileSync(path.join(ROOT, f), "utf8");

function harness() {
  const store = {};
  const els = {};
  const el = (id) => (els[id] = els[id] || { value: "", textContent: "", style: { display: "none" } });
  const audit = [];
  const c = {
    console: { log() {}, warn() {}, error() {} },
    JSON, Math, String, Number, Array, Object, Date, RegExp,
    parseInt, parseFloat, isNaN, isFinite, Promise, Error,
    Uint8Array, TextEncoder, TextDecoder, setTimeout,
    setInterval: () => 0, clearInterval() {}, clearTimeout() {},
    crypto: globalThis.crypto,
    module: { exports: {} },
    localStorage: {
      getItem: (k) => (Object.prototype.hasOwnProperty.call(store, k) ? store[k] : null),
      setItem: (k, v) => { store[k] = String(v); },
      removeItem: (k) => { delete store[k]; }
    },
    logAudit: (kind) => { audit.push(kind); },
    document: { getElementById: el, addEventListener() {} },
    addEventListener() {},
    openModal: (id) => { el(id).style.display = "flex"; },
    closeModal: (id) => { el(id).style.display = "none"; }
  };
  c.window = c;
  vm.createContext(c);
  for (const f of ["js/auth-crypto.js", "js/local-vault.js", "js/clinic-mode.js", "js/roles.js"]) {
    vm.runInContext(read(f), c, { filename: f });
  }
  c.run = (e) => vm.runInContext(e, c);
  return { c, el, store, audit };
}

async function choosePassword(h, pw) {
  assert.strictEqual(await h.c.run(`adminSetPassword(${JSON.stringify(pw)})`), true);
  const code = h.el("admRecCode").textContent;
  assert.match(code, /^[A-Z0-9]{5}(-[A-Z0-9]{5}){4}$/, "a code is shown");
  assert.strictEqual(h.el("modalAdminRecovery").style.display, "flex");
  return code;
}

test("choosing an admin password shows a recovery code once and stores only its hash", async () => {
  const h = harness();
  const code = await choosePassword(h, "my-own-admin-pass");
  const raw = h.store.entopic_admin_recovery;
  assert.ok(raw, "a recovery record is stored");
  assert.ok(!raw.includes(code) && !raw.includes(code.replace(/-/g, "")), "the code itself is never stored");
  assert.strictEqual(h.c.run("adminHasRecoveryCode()"), true);
  h.c.run("adminRecoveryDone()");
  assert.strictEqual(h.el("admRecCode").textContent, "", "the code leaves the screen");
});

test("the right code sets a new password, and the used code stops working", async () => {
  const h = harness();
  const code = await choosePassword(h, "my-own-admin-pass");
  /* typed loosely: lower case, spaces instead of dashes */
  const typed = code.toLowerCase().replace(/-/g, " ");
  assert.strictEqual(await h.c.run(`adminRecoverWithCode(${JSON.stringify(typed)}, "brand-new-pass")`), true);
  assert.strictEqual(await h.c.run('adminVerify("entopic-admin", "brand-new-pass")'), true);
  assert.strictEqual(await h.c.run('adminVerify("entopic-admin", "my-own-admin-pass")'), false);
  const fresh = h.el("admRecCode").textContent;
  assert.notStrictEqual(fresh, code, "a fresh code replaces the used one");
  await assert.rejects(h.c.run(`adminRecoverWithCode(${JSON.stringify(code)}, "another-pass-1")`), /not right/);
  assert.ok(h.audit.includes("admin_password_recovered"));
});

test("a wrong code changes nothing and repeated wrong codes are slowed down", async () => {
  const h = harness();
  await choosePassword(h, "my-own-admin-pass");
  let blocked = false;
  for (let i = 0; i < 12 && !blocked; i++) {
    try { await h.c.run('adminRecoverWithCode("AAAAA-AAAAA-AAAAA-AAAAA-AAAAA", "brand-new-pass")'); }
    catch (e) { if (/Too many wrong codes/.test(e.message)) blocked = true; else assert.match(e.message, /not right/); }
  }
  assert.ok(blocked, "wrong codes are throttled");
  assert.strictEqual(await h.c.run('adminVerify("entopic-admin", "my-own-admin-pass")'), true);
});

test("without a code on the device, the message says what the way back is", async () => {
  const h = harness();
  await assert.rejects(h.c.run('adminRecoverWithCode("X", "brand-new-pass")'), /No recovery code was set up/);
});

test("a short new password is refused before the code is used", async () => {
  const h = harness();
  const code = await choosePassword(h, "my-own-admin-pass");
  await assert.rejects(h.c.run(`adminRecoverWithCode(${JSON.stringify(code)}, "short")`), /at least 8/);
  assert.strictEqual(await h.c.run(`adminRecoverWithCode(${JSON.stringify(code)}, "brand-new-pass")`), true);
});

test("the Admin sign-in screen offers Forgot admin password, and the page has the code dialog", () => {
  const html = read("index.html");
  assert.match(html, /id="loginAdminForgotLink"[^>]*onclick="adminRecoverToggle\(\)"/);
  assert.match(html, /onclick="adminRecoverSubmit\(\)"/);
  assert.match(html, /id="modalAdminRecovery"/);
  assert.match(read("js/app.js"), /adminRecoveryButtonHtml\(\)/);
  const h = harness();
  h.c.run(`localStorage.setItem("entopic_admin_cred", JSON.stringify({ salt: "s", hash: "h", algo: "pbkdf2-sha256-v2" }))`);
  h.c.run("loginAdminMode(true)");
  assert.strictEqual(h.el("loginAdminForgotLink").style.display, "");
  h.c.run("loginAdminMode(false)");
  assert.strictEqual(h.el("loginAdminForgotLink").style.display, "none");
});

/* ── v1.11.4: first admin password on a fresh device ── */

test("on a fresh device the first Admin sign-in sets the password and shows a code", async () => {
  const h = harness();
  h.c.run("function loadUsers(){ return []; }");
  assert.strictEqual(h.c.run("adminCanClaim()"), true);
  h.c.run("loginAdminMode(true)");
  assert.match(h.el("loginAdminNote").textContent, /no admin password yet/);
  assert.strictEqual(h.el("loginAdminForgotLink").style.display, "none");
  assert.strictEqual(await h.c.run('adminVerify("entopic-admin", "short")'), false, "too short is refused");
  assert.strictEqual(h.c.run("adminCanClaim()"), true, "a refused attempt claims nothing");
  assert.strictEqual(await h.c.run('adminVerify("entopic-admin", "my-first-admin-pass")'), true);
  assert.match(h.el("admRecCode").textContent, /^[A-Z0-9]{5}(-[A-Z0-9]{5}){4}$/);
  assert.strictEqual(h.c.run("adminCanClaim()"), false, "once set, it is never claimable again");
  assert.strictEqual(h.c.run("adminUsingLegacyCredential()"), false);
  assert.strictEqual(await h.c.run('adminVerify("entopic-admin", "someone-elses-pass")'), false);
  assert.strictEqual(await h.c.run('adminVerify("entopic-admin", "my-first-admin-pass")'), true);
});

test("a device that already has accounts cannot be claimed", async () => {
  const h = harness();
  h.c.run('function loadUsers(){ return [{ username: "drtest" }]; }');
  assert.strictEqual(h.c.run("adminCanClaim()"), false);
  assert.strictEqual(await h.c.run('adminVerify("entopic-admin", "my-first-admin-pass")'), false);
});

test("a device with encrypted records cannot be claimed", () => {
  const h = harness();
  h.c.run("function loadUsers(){ return []; } vaultEnabled = function(){ return true; };");
  assert.strictEqual(h.c.run("adminCanClaim()"), false);
});

test("a device with accounts but no admin password says so, and offers no recovery", () => {
  const h = harness();
  h.c.run("function loadUsers(){ return [{ username: 'staff1' }]; }");
  assert.strictEqual(h.c.run("adminNotSetUp()"), true);
  h.c.run("loginAdminMode(true)");
  assert.match(h.el("loginAdminNote").textContent, /not set up on this device/);
  assert.strictEqual(h.el("loginAdminForgotLink").style.display, "none");
});
