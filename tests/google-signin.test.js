/* ═══════════════════════════════════════════════════════════════ */
/* GOOGLE SIGN-IN (v1.14.0)                                         */
/* Pins js/google-signin.js: the button only when the server has    */
/* Google on, a PKCE round trip that only the starting tab can      */
/* finish, one short form on the first sign-in anywhere, no form on */
/* a second device, the Admin panel only for the server's founder,  */
/* and sign-out ending the server session.                          */
/* ═══════════════════════════════════════════════════════════════ */
"use strict";

const test = require("node:test");
const assert = require("node:assert");
const fs = require("fs");
const path = require("path");
const vm = require("vm");
const { webcrypto } = require("crypto");

const SRC = fs.readFileSync(path.resolve(__dirname, "..", "js", "google-signin.js"), "utf8");

function setup(o) {
  o = o || {};
  const els = {}, calls = [], api = [], store = {}, users = [];
  const el = (id) => (els[id] = els[id] || { id, style: {}, value: "", textContent: "", className: "" });
  ["loginGoogle", "loginGoogleAdmin", "loginErr", "inp_gn", "inp_gr", "inp_gc", "inp_gcl", "gsiSetupWho", "googleSetupView", "loginView", "setupView"].forEach(el);
  const ctx = {
    console, setTimeout, URLSearchParams, TextEncoder, btoa: (s) => Buffer.from(s, "binary").toString("base64"),
    crypto: webcrypto, Uint8Array, JSON, String, encodeURIComponent, Promise,
    document: { getElementById: (id) => els[id] || null },
    window: {},
    location: { origin: "https://x.github.io", pathname: "/Entopic-AI-Copilot-/", search: o.search || "", hash: "", assign: (u) => { ctx.went = u; } },
    history: { replaceState: (a, b, u) => { ctx.replaced = u; } },
    sessionStorage: { getItem: (k) => (k in store ? store[k] : null), setItem: (k, v) => { store[k] = String(v); }, removeItem: (k) => { delete store[k]; } },
    CLOUD_CONFIG: { enabled: true, url: "https://p.supabase.co", anonKey: "anon" },
    CLOUD: { session: null },
    cloudEnabled: () => true,
    cloudSaveState: () => { ctx.saved = (ctx.saved || 0) + 1; },
    cloudSignOut: () => { ctx.CLOUD.session = null; ctx.signedOut = true; },
    cloudResolveClinic: (cb) => cb(), cloudSyncProfile: (cb) => cb(), cloudSignedIn: () => false, cloudStart: () => {},
    cloudApi: (p, opts, cb) => { api.push(p); (o.api || (() => [null, null]))(p, opts, (a, b) => cb(a, b)); },
    fetch: (url, opts) => { calls.push({ url, opts }); return Promise.resolve(o.fetch(url, opts)); },
    loadUsers: () => users.slice(), saveUsers: (u) => { users.length = 0; u.forEach((x) => users.push(x)); },
    newRecordId: () => "u_1", recordsNotReadyMessage: () => "",
    showHomePage: () => { ctx.home = true; },
    showPage: (id) => { ctx.page = id; },
    showView: (a, b) => { els[a].style.display = "block"; els[b].style.display = "none"; },
    adminSessionUser: () => ({ id: "admin", username: "entopic-admin", name: "Administrator", admin: true }),
    roleSessionReset: () => {}, setActiveRole: () => {}, clinicIdleReset: () => {},
    LOGIN_ADMIN_MODE: false,
    CU: null
  };
  if (o.store) Object.assign(store, o.store);
  if (o.users) o.users.forEach((u) => users.push(u));
  vm.createContext(ctx);
  vm.runInContext(SRC.replace(/\nif \(typeof window !== "undefined" && typeof document !== "undefined"\) \{[\s\S]*$/, "\n"), ctx);
  return { ctx, els, calls, api, store, users, run: (c) => vm.runInContext(c, ctx) };
}
const tick = () => new Promise((r) => setTimeout(r, 20));
const res = (body, ok) => ({ ok: ok !== false, json: () => Promise.resolve(body) });

test("the Google button is always there; a press says so plainly when Google is off or unreachable", async () => {
  const html = fs.readFileSync(path.resolve(__dirname, "..", "index.html"), "utf8");
  assert.match(html, /<div id="loginGoogle">/, "not hidden in the page itself");
  const off = setup({ fetch: () => res({ external: { google: false } }) });
  off.run("gsiCheck()"); await tick();
  assert.strictEqual(off.els.loginGoogle.style.display, "", "still shown");
  off.run("gsiStart(false)"); await tick();
  assert.strictEqual(off.ctx.went, undefined, "nobody is sent to a sign-in that cannot work");
  assert.match(off.els.loginErr.textContent, /isn't switched on yet\. You can make an account on this device/);
  /* The answer goes on the line under the button that was pressed. */
  const line = { textContent: "", style: {} };
  off.ctx.btn = { parentNode: { querySelector: () => line } };
  off.run("gsiStart(false, btn)");
  assert.match(line.textContent, /isn't switched on yet/);
  const cut = setup({ fetch: () => Promise.reject(new Error("offline")) });
  cut.run("gsiStart(false)"); await tick();
  assert.match(cut.els.loginErr.textContent, /No connection to Entopic's server/);
  assert.strictEqual(cut.ctx.went, undefined);
  /* Pressed before the first check came back: it asks, then goes. */
  const early = setup({ fetch: () => res({ external: { google: true } }) });
  early.run("gsiStart(false)");
  for (let i = 0; i < 100 && !early.ctx.went; i++) await tick();
  assert.match(String(early.ctx.went), /\/auth\/v1\/authorize\?provider=google/);
  const on = setup({ fetch: () => res({ external: { google: true } }) });
  on.run("gsiCheck()"); await tick();
  assert.match(on.calls[0].url, /\/auth\/v1\/settings$/);
  assert.strictEqual(on.els.loginGoogle.style.display, "");
  assert.strictEqual(on.els.loginGoogleAdmin.style.display, "none");
});

test("the button sends the person to Google with a one-time PKCE challenge", async () => {
  const b = setup({ fetch: () => res({ external: { google: true } }) });
  b.run("gsiCheck()"); await tick();
  b.run("gsiStart(false)"); await tick();
  const u = new URL(b.ctx.went);
  assert.strictEqual(u.origin + u.pathname, "https://p.supabase.co/auth/v1/authorize");
  assert.strictEqual(u.searchParams.get("provider"), "google");
  assert.strictEqual(u.searchParams.get("redirect_to"), "https://x.github.io/Entopic-AI-Copilot-/");
  assert.strictEqual(u.searchParams.get("code_challenge_method"), "s256");
  const v = b.store.entopic_gsi_verifier;
  assert.ok(v && v.length >= 43, "a verifier is kept in this tab only");
  const h = Buffer.from(await webcrypto.subtle.digest("SHA-256", new TextEncoder().encode(v))).toString("base64url");
  assert.strictEqual(u.searchParams.get("code_challenge"), h);
});

const token = { access_token: "at", refresh_token: "rt", user: { id: "g-1", email: "Asha@Example.org", user_metadata: { full_name: "Asha Das" } } };

test("the first Google sign-in asks two things, then makes a passwordless account here", async () => {
  const b = setup({ search: "?code=abc", store: { entopic_gsi_verifier: "ver" }, fetch: () => res(token), api: (p, o, cb) => cb(null, p.indexOf("am_i_founder") >= 0 ? false : []) });
  assert.strictEqual(b.run("gsiHandleReturn()"), true);
  await tick();
  assert.match(b.calls[0].url, /\/auth\/v1\/token\?grant_type=pkce$/);
  assert.deepStrictEqual(JSON.parse(b.calls[0].opts.body), { auth_code: "abc", code_verifier: "ver" });
  assert.strictEqual(b.ctx.replaced, "https://x.github.io/Entopic-AI-Copilot-/", "the code leaves the address bar");
  assert.strictEqual(b.store.entopic_gsi_verifier, undefined, "the verifier is used once");
  assert.strictEqual(b.ctx.CLOUD.session.user_id, "g-1");
  assert.strictEqual(b.ctx.page, "pgLogin", "a new device opens on the first page; the two questions are on the sign-in screen");
  assert.strictEqual(b.els.googleSetupView.style.display, "block");
  assert.strictEqual(b.els.inp_gn.value, "Asha Das");
  b.els.inp_gr.value = "student";
  b.run("gsiFinishSetup()");
  assert.strictEqual(b.users.length, 1);
  const u = b.users[0];
  assert.strictEqual(u.username, "asha@example.org");
  assert.strictEqual(u.role, "student");
  assert.strictEqual(u.google, true);
  assert.ok(!u.pw_hash && !u.password, "no password is stored, so the password form cannot open it");
  assert.strictEqual(b.run("CU.cloud_user_id"), "g-1");
  assert.ok(b.ctx.home);
});

test("on a second device the role comes from the server and nothing is asked", async () => {
  const b = setup({ search: "?code=abc", store: { entopic_gsi_verifier: "ver" }, fetch: () => res(token),
    api: (p, o, cb) => cb(null, p.indexOf("am_i_founder") >= 0 ? false : [{ app_role: "faculty", display_name: "Dr Asha Das" }]) });
  b.run("gsiHandleReturn()"); await tick();
  assert.strictEqual(b.els.googleSetupView.style.display, undefined, "no form");
  assert.strictEqual(b.run("CU.role"), "faculty");
  assert.strictEqual(b.run("CU.name"), "Dr Asha Das");
});

test("the same Google account signs straight back in on this device", async () => {
  const mine = { id: "u_9", username: "asha@example.org", google: true, cloud_user_id: "g-1", role: "clinician" };
  const b = setup({ search: "?code=abc", store: { entopic_gsi_verifier: "ver" }, fetch: () => res(token), users: [mine], api: (p, o, cb) => cb(null, p.indexOf("am_i_founder") >= 0 ? false : []) });
  b.run("gsiHandleReturn()"); await tick();
  assert.strictEqual(b.run("CU.id"), "u_9");
  assert.strictEqual(b.users.length, 1);
});

test("the Admin panel opens only when the server names the account as the founder", async () => {
  const yes = setup({ search: "?code=abc", store: { entopic_gsi_verifier: "ver", entopic_gsi_admin: "1" }, fetch: () => res(token), api: (p, o, cb) => cb(null, p.indexOf("am_i_founder") >= 0 ? true : []) });
  yes.run("gsiHandleReturn()"); await tick();
  assert.strictEqual(yes.run("CU.admin"), true);
  assert.strictEqual(yes.users.length, 0, "the admin is never stored as an account");
  const no = setup({ search: "?code=abc", store: { entopic_gsi_verifier: "ver", entopic_gsi_admin: "1" }, fetch: () => res(token), api: (p, o, cb) => cb(null, p.indexOf("am_i_founder") >= 0 ? false : []) });
  no.run("gsiHandleReturn()"); await tick();
  assert.ok(!no.run("CU && CU.admin"));
  assert.match(no.els.loginErr.textContent, /not Entopic's administrator/);
});

test("a code without this tab's verifier, or Google's refusal, is said plainly", async () => {
  const b = setup({ search: "?code=abc", fetch: () => res(token) });
  b.run("gsiHandleReturn()"); await tick();
  assert.strictEqual(b.calls.length, 0, "nothing is traded without the verifier");
  assert.match(b.els.loginErr.textContent, /another tab or browser/);
  const d = setup({ search: "?error=access_denied&error_description=User+cancelled", fetch: () => res({}) });
  d.run("gsiHandleReturn()");
  assert.match(d.els.loginErr.textContent, /did not finish: User cancelled/);
  const none = setup({ fetch: () => res({}) });
  assert.strictEqual(none.run("gsiHandleReturn()"), false);
});

test("signing out ends the server session", () => {
  const b = setup({ fetch: () => res({}) });
  b.run('CLOUD.session = { access_token: "at" }');
  b.run("gsiSignOut()");
  assert.deepStrictEqual(b.api, ["/auth/v1/logout"]);
  assert.ok(b.ctx.signedOut);
  const app = fs.readFileSync(path.resolve(__dirname, "..", "js", "app.js"), "utf8");
  assert.match(app, /function doLogout\(\) \{\n  if \(CU && CU\.google === true && typeof gsiSignOut === "function"\) gsiSignOut\(\);/);
});

test("the founder check needs a verified Google identity, not just the address", () => {
  const sql = fs.readFileSync(path.resolve(__dirname, "..", "db", "migrations", "011_google_signin_founder.sql"), "utf8");
  assert.match(sql, /i\.provider = 'google'/);
  assert.match(sql, /email_verified/);
  assert.match(sql, /revoke all on private\.founders from public, anon, authenticated/);
});

test("the admin password boxes are in order: the password, then the same again", () => {
  const html = fs.readFileSync(path.resolve(__dirname, "..", "index.html"), "utf8");
  assert.ok(html.indexOf('id="inp_lp"') < html.indexOf('id="inp_lp2"'));
});

/* ── v1.14.1 integration audit ── */
test("a class or clinic invite link is not mistaken for a return from Google", async () => {
  const b = setup({ search: "?join=class&code=ABCDEFGHJKMN", fetch: () => res(token) });
  assert.strictEqual(b.run("gsiHandleReturn()"), false, "left to inviteCapture");
  assert.strictEqual(b.ctx.replaced, undefined, "the invite stays in the address bar");
  assert.strictEqual(b.els.loginErr.textContent, "", "no sign-in message");
  assert.strictEqual(b.calls.length, 0);
});

test("the founder's ordinary Google sign-in is an ordinary account; only the admin button opens the panel", async () => {
  const b = setup({ search: "?code=abc", store: { entopic_gsi_verifier: "ver" }, fetch: () => res(token),
    api: (p, o, cb) => cb(null, p.indexOf("am_i_founder") >= 0 ? true : []) });
  b.run("gsiHandleReturn()"); await tick();
  assert.ok(!b.run("CU && CU.admin"), "no Admin panel from Continue with Google");
  assert.ok(b.api.every((p) => p.indexOf("am_i_founder") < 0), "the founder check runs only for the admin button");
  assert.strictEqual(b.els.googleSetupView.style.display, "block");
});

test("Google sends the person back to the app's folder, with or without index.html in the address", async () => {
  const b = setup({ fetch: () => res({ external: { google: true } }) });
  b.ctx.location.pathname = "/Entopic-AI-Copilot-/index.html";
  b.run("gsiCheck()"); await tick();
  b.run("gsiStart(false)"); await tick();
  assert.strictEqual(new URL(b.ctx.went).searchParams.get("redirect_to"), "https://x.github.io/Entopic-AI-Copilot-/");
});

/* ── Founder decision 7: a new account on a device with patient records
   needs approval, by Google too (Google simulated here; not set up yet). ── */
function withApproval(b, patients) {
  const ls = {};
  b.ctx.localStorage = { getItem: (k) => (k in ls ? ls[k] : null), setItem: (k, v) => { ls[k] = String(v); }, removeItem: (k) => { delete ls[k]; } };
  b.ctx.Uint8Array = Uint8Array; b.ctx.TextDecoder = TextDecoder; b.ctx.Number = Number; b.ctx.Math = Math; b.ctx.Date = Date; b.ctx.Object = Object; b.ctx.Array = Array; b.ctx.RegExp = RegExp; b.ctx.parseInt = parseInt; b.ctx.isNaN = isNaN; b.ctx.Error = Error;
  b.ctx.patients = patients; b.ctx.alerts = [];
  b.run("function loadPatients(){ return patients; } function alert(m){ alerts.push(m); } function logAudit(){}");
  ["gsiApproveBox", "gsiApproveUserField", "gsiApproveNote", "gsiApprovePassLabel", "inp_gau", "inp_gap"].forEach((id) => { b.els[id] = { id, style: { display: "none" }, value: "", textContent: "" }; });
  const read = (f) => fs.readFileSync(path.resolve(__dirname, "..", f), "utf8");
  vm.runInContext(read("js/auth-crypto.js"), b.ctx);
  const cm = read("js/clinic-mode.js");
  vm.runInContext(cm.slice(0, cm.indexOf('if (typeof document !== "undefined") {')), b.ctx);
  return ls;
}
async function ownerAccount(b) {
  const cred = await b.run('authMakeCredentials("owner-pass")');
  b.users.push(Object.assign({ id: "u0", username: "drowner", name: "Dr Owner", role: "clinician" }, cred));
}

test("decision 7: a new Google account on a device with patient records waits for an existing user's approval", async () => {
  const b = setup({ search: "?code=abc", store: { entopic_gsi_verifier: "ver" }, fetch: () => res(token),
    api: (p, o, cb) => cb(null, p.indexOf("am_i_founder") >= 0 ? false : [{ app_role: "faculty", display_name: "Dr Asha Das" }]) });
  withApproval(b, [{ id: "p1", name: "Real Patient" }]);
  await ownerAccount(b);
  b.run("gsiHandleReturn()"); await tick();
  assert.strictEqual(b.users.length, 1, "the server's role alone does not make an account here");
  assert.strictEqual(b.els.googleSetupView.style.display, "block", "the form is shown, with the approval fields");
  assert.strictEqual(b.els.gsiApproveBox.style.display, "");
  assert.strictEqual(b.els.inp_gr.value, "faculty", "the server's role is filled in");
  b.run("gsiFinishSetup()");
  assert.match(b.ctx.alerts[0], /approves the new one/);
  assert.strictEqual(b.users.length, 1);
  b.els.inp_gau.value = "drowner"; b.els.inp_gap.value = "wrong";
  b.run("gsiFinishSetup()");
  for (let i = 0; i < 200 && b.ctx.alerts.length < 2; i++) await tick();
  assert.match(b.ctx.alerts[1], /do not match an account/);
  assert.strictEqual(b.users.length, 1);
  b.els.inp_gap.value = "owner-pass";
  b.run("gsiFinishSetup()");
  for (let i = 0; i < 200 && b.users.length < 2; i++) await tick();
  assert.strictEqual(b.users.length, 2);
  assert.strictEqual(b.users[1].google, true);
  assert.strictEqual(b.run("CU.cloud_user_id"), "g-1");
});

test("decision 7: a Google account that already exists on the device signs straight in, with no approval", async () => {
  const b = setup({ search: "?code=abc", store: { entopic_gsi_verifier: "ver" }, fetch: () => res(token),
    api: (p, o, cb) => cb(null, p.indexOf("am_i_founder") >= 0 ? false : []),
    users: [{ id: "u9", username: "asha@example.org", google: true, cloud_user_id: "g-1", role: "clinician" }] });
  withApproval(b, [{ id: "p1", name: "Real Patient" }]);
  b.run("gsiHandleReturn()"); await tick();
  assert.strictEqual(b.run("CU.id"), "u9");
  assert.ok(b.ctx.home);
  assert.strictEqual(b.users.length, 1);
});

test("decision 7: with no patient records the server's role still makes the account at once", async () => {
  const b = setup({ search: "?code=abc", store: { entopic_gsi_verifier: "ver" }, fetch: () => res(token),
    api: (p, o, cb) => cb(null, p.indexOf("am_i_founder") >= 0 ? false : [{ app_role: "faculty", display_name: "Dr Asha Das" }]) });
  withApproval(b, []);
  await ownerAccount(b);
  b.run("gsiHandleReturn()"); await tick();
  assert.strictEqual(b.users.length, 2);
  assert.strictEqual(b.run("CU.role"), "faculty");
});
