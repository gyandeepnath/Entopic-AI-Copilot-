/* ═══════════════════════════════════════════════════════════════ */
/* FIRST USE, INVITES, PRACTICE DASHBOARD AND THE TEAM CHANNEL      */
/* (v1.13.0)                                                        */
/*                                                                  */
/* Entopic has to be tried, understood and supported with nobody    */
/* showing anyone how. These tests pin: invite links survive the    */
/* round trip; follow-up text becomes a due date only when it can   */
/* be read; the practice dashboard leaves practice records out; the */
/* guest session is never an account; and what is sent to Entopic's */
/* server carries no names and no records.                          */
/* ═══════════════════════════════════════════════════════════════ */
"use strict";

const test = require("node:test");
const assert = require("node:assert");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");

const ROOT = path.resolve(__dirname, "..");
const read = (f) => fs.readFileSync(path.join(ROOT, f), "utf8");
Object.assign(globalThis, require("../js/clinician-dx.js"));
const an = require("../js/analytics.js");
const bi = require("../js/build-info.js");

function store() {
  const m = {};
  return { getItem: (k) => (k in m ? m[k] : null), setItem: (k, v) => { m[k] = String(v); }, _m: m };
}

test("invite links round-trip for colleagues, classes and clinics", () => {
  const cls = an.inviteLink("class", "abcd-efgh-jkmn");
  assert.match(cls, /\?join=class&code=ABCDEFGHJKMN$/);
  assert.deepStrictEqual(an.inviteParse(cls.slice(cls.indexOf("?"))),
    { join: "class", code: "ABCDEFGHJKMN", role: "student", source: "class_invite" });
  const cli = an.inviteParse("?join=clinic&code=WXYZ-1234");
  assert.strictEqual(cli.role, "clinician");
  assert.strictEqual(cli.source, "clinic_invite");
  assert.deepStrictEqual(an.inviteParse("?for=faculty&ref=invite"), { role: "faculty", source: "shared_link" });
  assert.strictEqual(an.inviteParse("?for=admin"), null, "no invite can ask for an admin role");
  assert.deepStrictEqual(an.inviteParse("?join=class&code=<script>"), an.inviteParse("?join=class&code=SCRIPT"),
    "a code is letters and digits only");
  assert.strictEqual(an.inviteParse(""), null);
});

test("opening an invite remembers it, records the route once, and cleans the address bar", () => {
  const ls = store();
  const ctx = { localStorage: ls, history: { replaceState: (a, b, url) => { ctx.replaced = url; } } };
  vm.createContext(ctx);
  vm.runInContext(read("js/analytics.js"), ctx);
  const inv = vm.runInContext('inviteCapture({ search: "?join=class&code=ABCDEFGHJKMN", pathname: "/Entopic-AI-Copilot-/" }, history)', ctx);
  assert.strictEqual(inv.code, "ABCDEFGHJKMN");
  assert.strictEqual(ctx.replaced, "/Entopic-AI-Copilot-/");
  assert.strictEqual(ls.getItem("entopic_source"), "class_invite");
  vm.runInContext('inviteCapture({ search: "?for=student", pathname: "/" }, history)', ctx);
  assert.strictEqual(ls.getItem("entopic_source"), "class_invite", "the FIRST route a device arrived by is kept");
});

test("follow-up text becomes a due date only when it can be read", () => {
  assert.strictEqual(an.anFollowupDays("2 weeks"), 14);
  assert.strictEqual(an.anFollowupDays("Review in 3 months"), 90);
  assert.strictEqual(an.anFollowupDays("annual review"), 365);
  assert.strictEqual(an.anFollowupDays("PRN"), null);
  assert.strictEqual(an.anFollowupDays("as needed"), null);
  assert.strictEqual(an.anFollowupDays("0 days"), null);
  /* Clinic shorthand and plain words (v1.14.0). */
  assert.strictEqual(an.anFollowupDays("review 6/12"), 180);
  assert.strictEqual(an.anFollowupDays("2/52"), 14);
  assert.strictEqual(an.anFollowupDays("3/7"), 3);
  assert.strictEqual(an.anFollowupDays("VA 6/12, review 3 months"), 90, "a written unit wins over an acuity");
  assert.strictEqual(an.anFollowupDays("6/9"), null, "an acuity alone is not a follow-up");
  assert.strictEqual(an.anFollowupDays("2-3 weeks"), 14, "a range takes its earlier end");
  assert.strictEqual(an.anFollowupDays("in a fortnight"), 14);
  assert.strictEqual(an.anFollowupDays("six months"), 180);
});

test("the practice dashboard lists who is due, unfinished exams, urgent cases and referrals, and leaves practice out", () => {
  const now = Date.parse("2026-12-18T12:00:00Z");
  const P = [{ id: "p1", first_name: "Asha", last_name: "Rao" }, { id: "p2", first_name: "Ben" },
             { id: "p3", first_name: "Practice", practice: true }];
  const V = [
    { id: "v1", patient_id: "p1", status: "completed", completed_at: "2026-11-01T10:00:00Z",
      data: { plan: { followup: "4 weeks", ref_to: "Retina clinic", ref_urgency: "Soon (within 2 weeks)" },
              alerts: [{ l: "urgent" }], dxList: [{ n: "Retinal Detachment" }] } },
    { id: "v2", patient_id: "p2", status: "in_progress", date: "2026-12-10T10:00:00Z", data: {} },
    { id: "v3", patient_id: "p3", status: "in_progress", date: "2026-12-01T10:00:00Z", data: { alerts: [{ l: "urgent" }] } },
    { id: "v4", patient_id: "p2", status: "completed", completed_at: "2026-12-15T10:00:00Z", data: { plan: { followup: "PRN" } } }
  ];
  const d = an.practiceDashboard(P, V, now);
  assert.strictEqual(d.due.length, 1);
  assert.strictEqual(d.due[0].name, "Asha Rao");
  assert.strictEqual(d.due[0].overdue, true);
  assert.strictEqual(d.due[0].lead, "", "a suggestion nobody chose is not listed as the patient's diagnosis");
  assert.strictEqual(d.dueNoDate, 1, "an unreadable plan is counted, not guessed");
  assert.deepStrictEqual(d.unfinished.map((x) => x.pid), ["p2"], "practice records are not the clinician's caseload");
  assert.strictEqual(d.urgent.length, 0, "an urgent case older than 30 days drops off that list");
  assert.strictEqual(d.referrals.total, 1);
  assert.strictEqual(d.weeks.length, 12);
  const csv = an.practiceDashboardCsv(d);
  assert.match(csv, /^List,Patient,Date,Detail/);
  assert.ok(!/Practice/.test(csv));
});

test("a spreadsheet cell can never start a formula", () => {
  const csv = an.practiceDashboardCsv({ due: [{ name: "=HYPERLINK(\"x\")", due: "2026-12-20", plan: "+1", overdue: false }],
    unfinished: [], urgent: [], referrals: { list: [] } });
  assert.ok(csv.includes("'=HYPERLINK"));
  assert.ok(csv.includes(",'+1"));
});

test("a newer published version is recognised, an older or equal one is not", () => {
  assert.strictEqual(bi.buildVersionNewer("1.13.1", "1.13.0"), true);
  assert.strictEqual(bi.buildVersionNewer("1.10.0", "1.9.9"), true);
  assert.strictEqual(bi.buildVersionNewer("1.13.0", "1.13.0"), false);
  assert.strictEqual(bi.buildVersionNewer("1.9.0", "1.13.0"), false);
  const fake = (body) => () => Promise.resolve({ ok: true, text: () => Promise.resolve(body) });
  return Promise.all([
    bi.buildCheckForUpdate(fake('var APP_VERSION = "99.0.0";')).then((v) => assert.strictEqual(v, "99.0.0")),
    bi.buildCheckForUpdate(fake('var APP_VERSION = "' + bi.APP_VERSION + '";')).then((v) => assert.strictEqual(v, null)),
    bi.buildCheckForUpdate(() => Promise.reject(new Error("offline"))).then((v) => assert.strictEqual(v, null))
  ]);
});

test("an old page beside new scripts is fetched again once, keeping the rest of the address", () => {
  const url = "https://example.org/app/";
  const v = "release=" + bi.APP_VERSION;
  assert.strictEqual(bi.buildFreshPageUrl("1.0.0", url, null), url + "?" + v);
  assert.strictEqual(bi.buildFreshPageUrl("", url, null), url + "?" + v, "a page from before the line existed");
  assert.strictEqual(bi.buildFreshPageUrl("1.0.0", url + "?class=AB12&release=1.0.0#join", null),
    url + "?class=AB12&" + v + "#join");
  assert.strictEqual(bi.buildFreshPageUrl(bi.APP_VERSION, url, null), null, "the right page is left alone");
  assert.strictEqual(bi.buildFreshPageUrl("1.0.0", url, bi.APP_VERSION), null, "never in a loop");
  assert.strictEqual(bi.buildFreshPageUrl("1.0.0", "file:///C:/entopic/index.html", null), null);
});

/* The team channel, in a sandbox with a recording fetch. */
function channel(opts) {
  opts = opts || {};
  const ls = store();
  if (opts.off) ls.setItem("entopic_usage_off", "1");
  if (opts.cloudOff) ls.setItem("entopic_cloud_off", "1");
  const sent = [];
  const ctx = {
    localStorage: ls, navigator: { userAgent: "Mozilla/5.0 (Linux; Android 14)" },
    ENTOPIC_SERVER: { url: "https://example.supabase.co", anonKey: "anon" },
    APP_VERSION: "1.13.0", KB_VERSION: "1.19.2",
    cloudIsBuiltIn: () => opts.ownServer ? false : true,
    effectiveRole: () => "clinician",
    setTimeout: () => 0, clearTimeout: () => {},
    fetch: (url, init) => { sent.push({ url, body: JSON.parse(init.body) }); return Promise.resolve({ ok: true, json: () => Promise.resolve("ok") }); }
  };
  vm.createContext(ctx);
  vm.runInContext(read("js/analytics.js"), ctx);
  return { ctx, ls, sent, run: (c) => vm.runInContext(c, ctx) };
}

test("daily usage counts carry a random id, the role and counts, and nothing that names anyone", async () => {
  const h = channel();
  h.run('usageBump("exams_completed"); usageBump("exam_minutes", 12); usageBump("not_a_counter")');
  await h.run("usageFlush()");
  assert.strictEqual(h.sent.length, 1);
  assert.match(h.sent[0].url, /\/rest\/v1\/rpc\/record_usage$/);
  const p = h.sent[0].body.p;
  assert.strictEqual(JSON.stringify(Object.keys(p).sort()),
    JSON.stringify(["app_version", "counts", "install_id", "installed", "kb_version", "platform", "role", "source"]));
  assert.match(p.install_id, /^[a-z0-9]{24}$/);
  assert.strictEqual(JSON.stringify(p.counts), JSON.stringify({ exams_completed: 1, exam_minutes: 12 }));
  assert.strictEqual(p.platform, "phone");
});

test("nothing is sent when switched off, when the device is offline, or on a practice's own server", async () => {
  for (const o of [{ off: true }, { cloudOff: true }, { ownServer: true }]) {
    const h = channel(o);
    h.run('usageBump("sessions")');
    assert.strictEqual(await h.run("usageFlush()"), "off");
    assert.strictEqual(await h.run('usageNoteCrash("render", "boom")'), "off");
  }
  /* A report the user wrote still goes when only usage counts are off. */
  const h = channel({ off: true });
  h.ctx.feedbackUnsynced = () => [{ id: "fb1", category: "bug", severity: "minor", subject: "s", body: "it broke here", by: "Dr Name" }];
  let marked = null; h.ctx.feedbackMarkSynced = (ids) => { marked = ids; };
  assert.strictEqual(await h.run("feedbackPushToServer()"), 1);
  assert.strictEqual(JSON.stringify(marked), '["fb1"]');
  assert.ok(!JSON.stringify(h.sent[0].body).includes("Dr Name"), "the reporter's name is not sent");
});

test("crash notes stop at three a day", async () => {
  const h = channel();
  const r = [];
  for (let i = 0; i < 5; i++) r.push(await h.run('usageNoteCrash("render", "boom")'));
  assert.deepStrictEqual(r, ["ok", "ok", "ok", "limit", "limit"]);
  assert.strictEqual(h.sent[0].body.p.category, "crash");
});

test("the guest session is never an account, and its exams are practice", () => {
  const roles = require("../js/ui-a11y.js");
  const g = roles.guestSessionUser();
  assert.strictEqual(g.guest, true);
  assert.ok(!("admin" in g), "a guest is never an administrator");
  assert.ok(!g.pw_hash && !g.pw_salt, "no credential: it cannot be signed into again");
  assert.match(read("js/app.js"), /isPractice = [^\n]*isGuest\(\)/, "newPatient makes a guest's exam a practice record");
  assert.match(read("js/ui-a11y.js"), /function guestStart\(\) \{\s*CU = guestSessionUser\(\);/,
    "starting a guest session never calls saveUsers");
});

test("the welcome steps call functions that exist, and every role has some", () => {
  const roles = require("../js/ui-a11y.js");
  const all = fs.readdirSync(path.join(ROOT, "js")).map((f) => read("js/" + f)).join("\n");
  for (const r of ["clinician", "student", "faculty", "researcher", "technician"]) {
    const steps = roles.WELCOME_STEPS[r];
    assert.ok(steps && steps.length >= 2, r);
    for (const s of steps) {
      for (const fn of s[1].match(/[A-Za-z_]+(?=\()/g)) {
        assert.ok(new RegExp("function " + fn + "\\b|window\\." + fn + " = ").test(all), r + ": " + fn + " exists");
      }
    }
  }
});

test("the server keeps reports and counts where the app cannot read them back", () => {
  const sql = read("db/migrations/008_reports_and_usage.sql");
  assert.match(sql, /create table if not exists private\.app_reports/);
  assert.match(sql, /create table if not exists private\.app_usage/);
  assert.match(sql, /revoke all on private\.app_reports, private\.app_usage from public, anon, authenticated/);
  assert.match(sql, /grant execute on function public\.submit_report\(jsonb\) to anon, authenticated/);
  assert.ok(!/grant select/i.test(sql), "nothing grants read access");
});

/* ── v1.14.0: introduction page, help "i" buttons, text size ── */
test("every help topic a screen asks for exists, and every related link leads somewhere", () => {
  const h = require("../js/ui-a11y.js");
  const html = read("index.html");
  const used = [...html.matchAll(/data-help="([a-z_]+)"/g)].map((m) => m[1]);
  assert.ok(used.length >= 4, "the sign-in and sign-up fields carry help");
  for (const k of used) assert.ok(h.HELP_TOPICS[k], "data-help=" + k + " has a topic");
  for (const [k, t] of Object.entries(h.HELP_TOPICS)) {
    assert.ok(t.t && t.s, k + " has a title and a short answer");
    for (const s of t.see || []) assert.ok(h.HELP_TOPICS[s], k + " → " + s);
  }
});

test("card titles and page headings find their help topic by name", () => {
  const h = require("../js/ui-a11y.js");
  assert.strictEqual(h.helpTopicFor("📊 My analytics"), "dashboard");
  assert.strictEqual(h.helpTopicFor("Study casebook"), "casebook");
  assert.strictEqual(h.helpTopicFor("🔒 Privacy notice"), "privacy");
  assert.strictEqual(h.helpTopicFor("Patients"), "patients");
  assert.strictEqual(h.helpTopicFor("Switch mode ▾"), "roles");
  assert.strictEqual(h.helpTopicFor("Something unrelated"), null);
});

test("a help panel shows its text escaped and links only to real topics", () => {
  const h = require("../js/ui-a11y.js");
  const html = h.helpPanelHtml("dashboard");
  assert.match(html, /Practice dashboard/);
  assert.match(html, /helpOpen\('patients'\)/);
  assert.strictEqual(h.helpPanelHtml("nope"), "");
  assert.ok(!/<script/i.test(Object.values(h.HELP_TOPICS).map((t) => JSON.stringify(t)).join("")));
});

test("a device with no accounts opens on the introduction, not on the sign-up form", () => {
  const html = read("index.html");
  assert.match(html, /<div class="page" id="pgWelcome">/);
  for (const w of ["create", "guest", "signin"]) assert.ok(html.includes("welcomeGo('" + w + "')"), w);
  assert.match(read("js/app.js"), /welcomeBoot\(\)\) showView\("loginView", "setupView"\)/);
  const ctx = { loadUsers: () => [], shown: null, showPage: (id) => { ctx.shown = id; } };
  vm.createContext(ctx);
  vm.runInContext(read("js/start-page.js"), ctx);
  assert.strictEqual(vm.runInContext("welcomeBoot()", ctx), true);
  assert.strictEqual(ctx.shown, "pgWelcome");
  ctx.loadUsers = () => [{ username: "a" }];
  ctx.shown = null;
  assert.strictEqual(vm.runInContext("welcomeBoot()", ctx), false, "a device with accounts opens on sign-in");
  assert.strictEqual(ctx.shown, null);
});

test("the first admin password is asked for twice", () => {
  const roles = require("../js/roles.js");
  const vals = { inp_lp: "abc", inp_lp2: "abc" };
  const err = { textContent: "", style: {} };
  global.document = { getElementById: (id) => id === "loginErr" ? err : (id in vals ? { value: vals[id] } : null) };
  try {
    assert.strictEqual(roles.adminClaimSubmit(), false);
    assert.match(err.textContent, /8 characters/);
    vals.inp_lp = "longenough1"; vals.inp_lp2 = "longenough2";
    assert.strictEqual(roles.adminClaimSubmit(), false);
    assert.match(err.textContent, /different/);
  } finally { delete global.document; }
  assert.match(read("index.html"), /id="inp_lp2"/);
});

test("text size scales the whole page from one setting", () => {
  const h = require("../js/ui-a11y.js");
  assert.deepStrictEqual(h.TEXT_SIZES.map((t) => t.id), ["s", "m", "l", "xl"]);
  assert.strictEqual(h.textSizeApply("xl"), 1.3);
  assert.strictEqual(h.textSizeApply("bogus"), 1);
  assert.match(read("css/entopic.css"), /font-size: calc\(15px \* var\(--ts, 1\)\)/);
});

test("the backup warning waits until there are real records to lose", () => {
  assert.match(read("js/ui-storage-banners.js"), /Nothing to lose yet[\s\S]{0,300}if \(!real\.length\) return;/);
});

test("index.html opens and closes every <div> it uses (one stray close broke the sign-in layout)", () => {
  const html = read("index.html").replace(/<!--[\s\S]*?-->/g, "");
  const open = (html.match(/<div\b/g) || []).length;
  const close = (html.match(/<\/div>/g) || []).length;
  assert.strictEqual(open, close);
  /* And the sign-in form's parts stay inside the sign-in box. */
  const box = html.slice(html.indexOf('<div class="login-box">'));
  let depth = 0, end = -1;
  const re = /<div\b|<\/div>/g; let m;
  while ((m = re.exec(box))) { depth += m[0] === "</div>" ? -1 : 1; if (depth === 0) { end = m.index; break; } }
  const inside = box.slice(0, end);
  for (const id of ["loginView", "setupView", "btnAdminMode", "loginVersion"]) assert.ok(inside.includes('id="' + id + '"'), id + " is inside the sign-in box");
});

test("the service worker revalidates every file, so a release never mixes old and new code", () => {
  assert.match(read("sw.js"), /fetch\(req, \{ cache: "no-cache" \}\)/);
});

test("every exam step a module points to is a step the exam has (practice-case history findings were unreachable)", () => {
  /* simulation-presentation.js sent diabetes, thyroid, contact-lens and family
     history findings to "medical_history", "ocular_history" and
     "family_social". The exam's steps are hx_medical, hx_ocular and
     hx_family, so those findings could never be uncovered in a practice
     case, and the hint named a step that does not exist. */
  const steps = new Set([...read("js/data-model.js").matchAll(/\{ id: "([a-z_]+)",\s+l:/g)].map((m) => m[1]));
  assert.ok(steps.has("hx_medical") && steps.size >= 22);
  const bad = [];
  for (const f of fs.readdirSync(path.join(ROOT, "js"))) {
    const src = read("js/" + f);
    for (const m of src.matchAll(/\bstep:\s*"([a-z_]+)"/g)) if (!steps.has(m[1])) bad.push(f + ": " + m[1]);
    for (const m of src.matchAll(/nav\('([a-z_]+)'\)/g)) if (!steps.has(m[1])) bad.push(f + ": nav " + m[1]);
  }
  assert.deepStrictEqual(bad, []);
});

test("the introduction's privacy contact matches who the app says runs Entopic", () => {
  const m = /ENTOPIC_OPERATOR = \{ name: "([^"]+)", email: "([^"]+)" \}/.exec(read("js/cloud-config.js"));
  assert.ok(m, "ENTOPIC_OPERATOR is set");
  assert.ok(read("index.html").includes('href="mailto:' + m[2] + '"'), "footer mail link uses the same address");
});
