/* ═══════════════════════════════════════════════════════════════ */
/* START PAGE (js/start-page.js, #pgWelcome in index.html)          */
/*                                                                  */
/* The page's promise is that its demos are the app itself. These   */
/* tests hold it to that, and to what it must not say.              */
/* ═══════════════════════════════════════════════════════════════ */
"use strict";
const test = require("node:test");
const assert = require("node:assert");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");
const { createEngine } = require("../tools/lib/load-engine");

const read = (f) => fs.readFileSync(path.join(__dirname, "..", f), "utf8");
const html = read("index.html");
const page = html.slice(html.indexOf('<div class="page" id="pgWelcome">'), html.indexOf('id="pgLogin"'));

const ctx = createEngine().context;
vm.runInContext(read("js/dom-escape.js"), ctx, { filename: "js/dom-escape.js" });
vm.runInContext(read("js/start-page.js"), ctx, { filename: "js/start-page.js" });
const run = (code) => vm.runInContext(code, ctx);
run("var P = {}, V = {};");

test("light in either healthy eye makes both pupils small; a damaged left nerve lets them grow", () => {
  const t = (r, l, sick) => run("spPupilTarget(" + r + "," + l + "," + sick + ")");
  assert.ok(t(0, 0, false) > 5.5, "wide in the dark");
  assert.strictEqual(t(1, 0, false), t(0, 1, false));
  assert.strictEqual(t(1, 0, true), t(1, 0, false), "the right nerve is healthy in both cases");
  assert.ok(t(0, 1, true) > t(1, 0, true) + 1, "swinging to the damaged side dilates both");
  assert.match(run("spRapdAlert()"), /RAPD detected \(OS\)/, "the alert is the app's own");
});

test("every finding on the red eye reaches the engine and is named back", () => {
  const all = run("JSON.stringify(SP_FINDS.map(function (f) { return [f.id, (f.as || f.label).toLowerCase()]; }))");
  const seen = new Set();
  for (const on of [{ redness: 1, itch: 1, water: 1 }, { redness: 1, water: 1 }, { redness: 1, sticky: 1 }, { redness: 1, pain: 1, light: 1, cells: 1 },
    { redness: 1, pain: 1, light: 1, blur: 1 }, { redness: 1, pain: 1, light: 1, infil: 1 }, { redness: 1, pain: 1, light: 1, hypo: 1 }]) {
    run("spBenchRun(" + JSON.stringify(on) + ")").list.forEach((d) => d.from.forEach((x) => seen.add(x)));
  }
  for (const [id, label] of JSON.parse(all)) assert.ok(seen.has(label), id + " is matched by at least one condition");
});

test("a white spot on a painful red eye is urgent; a mild itchy eye is not", () => {
  const bad = run('spBenchRun({ redness: 1, pain: 1, light: 1, infil: 1 })');
  assert.ok(bad.alert && bad.list[0].urgent, "keratitis raises the alert and leads the list");
  const mild = run('spBenchRun({ redness: 1, itch: 1, water: 1 })');
  assert.strictEqual(mild.alert, "");
  assert.ok(mild.list.every((d) => !d.urgent));
  assert.ok(!/match|\d/.test(bad.alert), "the alert shows no score");
});

test("a demo never touches the open record", () => {
  run('P = { id: "real" }; V = { id: "visit", symptoms: ["mine"] };');
  run('spBenchRun({ redness: 1 }); spRapdAlert();');
  assert.strictEqual(run('P.id + V.id + V.symptoms.join()'), "realvisitmine");
  assert.throws(() => run('spWith({}, {}, function () { throw new Error("x"); })'));
  assert.strictEqual(run("P.id"), "real", "put back even when a demo fails");
});

test("each of the 22 steps has a real screen and one line about it", () => {
  const steps = run("JSON.stringify(STEPS.filter(function (s) { return !s.opt; }).map(function (s) { return s.id; }))");
  const pages = ["js/ui-pages.js", "js/ui-pages-2.js", "js/ui-report.js", "js/clinician-dx.js", "js/refraction-page.js", "js/ui-refraction.js"]
    .filter((f) => fs.existsSync(path.join(__dirname, "..", f))).map(read).join("\n");
  const all = fs.readdirSync(path.join(__dirname, "../js")).map((f) => read("js/" + f)).join("\n");
  for (const id of JSON.parse(steps).slice(0, 22)) {
    const fn = run("SP_STEP_FN[" + JSON.stringify(id) + "]");
    assert.ok(fn && (pages + all).includes("function " + fn + "("), id + " → " + fn);
    assert.ok(run("SP_STEP_SAYS[" + JSON.stringify(id) + "]").length > 20, id);
  }
});

test("the page keeps to what Entopic does for people", () => {
  /* Founder, 2026-12-21: do not overshare what would help someone copy the
     app or misuse it. Scores, rules, limits, admin and server words stay off
     the public page, in the markup and in what the script writes there. */
  const text = page.replace(/<!--[\s\S]*?-->/g, "").replace(/<[^>]+>/g, " ");
  const strings = run("JSON.stringify([SP_FINDS, SP_NEXT, SP_VOICE, SP_STEP_SAYS, SP_ROLES, SP_INSTALL])");
  for (const re of [/supabase/i, /\badmin/i, /threshold/i, /signed off/i, /\bscor(e|ing)\b/i, /probabilit/i, /algorithm/i, /API key/i, /local ?storage/i, /\d+ ?%/, /up to \d+ patient/i, /master password/i, /source code|github/i]) {
    assert.ok(!re.test(text), "page text: " + re);
    assert.ok(!re.test(strings), "script text: " + re);
  }
  assert.match(text, /advis/i, "and says it is advisory");
  assert.match(text, /Make the diagnosis\. That is yours\./);
});

test("the page loads first, waits for the app, and keeps a press made too early", () => {
  const order = [...html.matchAll(/<script src="([^"]+)"/g)].map((m) => m[1]);
  assert.deepStrictEqual(order.slice(0, 3), ["js/dom-escape.js", "js/build-info.js", "js/start-page.js"]);
  assert.match(html, /entopic_known[\s\S]{0,200}\[\?&\]\(code\|error\|voicedemo\)=/, "a return from Google keeps the sign-in page");
  assert.match(read("js/app.js"), /startPageBoot\(\);\s*\n\s*if \(typeof vaultUiBootGate/);
  const shown = [], store = {};
  const c = { showPage: (id) => shown.push(id), loadUsers: () => [], setTimeout: (f) => f(), guestStart: () => shown.push("guest"),
    localStorage: { getItem: (k) => store[k] || null, setItem: (k, v) => { store[k] = v; }, removeItem: (k) => { delete store[k]; } } };
  vm.createContext(c);
  vm.runInContext(read("js/start-page.js"), c);
  vm.runInContext("welcomeGo('guest')", c);
  assert.deepStrictEqual(shown, [], "nothing to open yet");
  vm.runInContext("startPageBoot()", c);
  assert.deepStrictEqual(shown, ["pgLogin", "guest"]);
  assert.ok(!store.entopic_known);
  c.loadUsers = () => [{ username: "a" }];
  vm.runInContext("startPageBoot()", c);
  assert.strictEqual(store.entopic_known, "1");
});

test("Google sign-in is offered on the first page, on sign-in and on Create account", () => {
  assert.strictEqual((page.match(/gsiStart\(false, this\)/g) || []).length, 2);
  const login = html.slice(html.indexOf('id="loginView"'), html.indexOf('id="setupView"'));
  const setup = html.slice(html.indexOf('id="setupView"'), html.indexOf('id="googleSetupView"'));
  assert.match(login, /gsiStart\(false, this\)/);
  assert.match(setup, /gsiStart\(false, this\)/);
});

test("a new screen opens at its top, and the password warning is not hidden in its box", () => {
  const app = read("js/app.js");
  for (const fn of ["showPage", "showView"]) {
    const body = app.slice(app.indexOf("function " + fn + "("));
    assert.match(body.slice(0, body.indexOf("\n}")), /_spTop\(\)/, fn + " goes to the top");
  }
  assert.match(html, /id="spwNote">Write it down\. It cannot be reset\.</);
  assert.doesNotMatch(html, /placeholder="[^"]*no reset/);
});

test("the closing button opens a practice patient, as the line above it says", () => {
  assert.match(page, /made-up patient\.[\s\S]{0,80}?<div[\s\S]{0,120}?onclick="startPractice\(\)"/);
  run("_spUp = true; var _log = []; guestStart = function () { _log.push('guest'); }; simSetTier = function (t) { _log.push(t); }; simLaunch = function (c) { _log.push(c); }; startPractice();");
  assert.strictEqual(run("_log.join(' ')"), "guest guided common");
});

test("a reader who scrolled while the app was loading keeps their place", async () => {
  const moves = [], cls = new Set(["active"]);
  const pg = { classList: { add: (x) => cls.add(x), remove: (x) => cls.delete(x), contains: (x) => cls.has(x) } };
  const win = { pageYOffset: 640, scrollTo: (x, y) => moves.push(y) };
  const c = { window: win, document: { getElementById: (id) => (id === "pgWelcome" ? pg : null) }, showPage: () => {}, loadUsers: () => [],
    setTimeout: (f) => f(), localStorage: { getItem: () => null, setItem: () => {}, removeItem: () => {} } };
  vm.createContext(c);
  vm.runInContext(read("js/start-page.js"), c);
  vm.runInContext("startPageBoot(); _spTop();", c);
  await new Promise((go) => setImmediate(go));
  assert.deepStrictEqual(moves, [0, 640]);
});
