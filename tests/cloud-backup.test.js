/* ═══════════════════════════════════════════════════════════════ */
/* BACKUP FILES, SWITCHES AND THE SYNC FAULTS FOUND ON 2026-12-21   */
/*                                                                  */
/* The whole journey (a real PostgreSQL, a restore onto a clean     */
/* device, every record compared) is tools/db/backup-restore.js.    */
/* These are the parts that can be checked with no database.        */
/* ═══════════════════════════════════════════════════════════════ */
"use strict";

const test = require("node:test");
const assert = require("node:assert");
const { Device } = require("../tools/lib/node-device");

/* A device signed in to clinic `k`, talking to `answer(method, path, body)`. */
async function device(answer, k) {
  const calls = [];
  const d = new Device({ fetch: async (url, init) => {
    init = init || {};
    const p = String(url).replace(/^https:\/\/[^/]+/, "");
    const body = typeof init.body === "string" ? JSON.parse(init.body) : init.body;
    calls.push({ method: init.method || "GET", path: p, body, headers: init.headers });
    const a = answer ? answer(init.method || "GET", p, body) : null;
    if (a === "offline") throw new TypeError("offline");
    const r = a || { status: 200, json: [] };
    return new Response(r.status === 204 || r.empty ? (r.status === 204 ? null : "") : JSON.stringify(r.json), { status: r.status, headers: { "content-type": "application/json" } });
  } });
  await d.boot();
  d.calls = calls;
  d.run(`CLOUD.session = { access_token: "t", refresh_token: "r", user_id: "u" }; CLOUD.clinicId = "${k || "k1"}";`);
  d.call = (js) => d.run("(async function () { " + js + " })()");
  return d;
}
const armed = async (d, pass) => { d.run("phiSetConsent(true)"); await d.call(`return phiSetPassphrase("${pass || "clinic passphrase"}", CLOUD.clinicId);`); };

test("before the server has answered, four copies are on and the owner's readable reports are off", async () => {
  const d = await device();
  assert.deepStrictEqual(JSON.parse(d.run("JSON.stringify(SYNC_SWITCHES.map(function (s) { return [s.key, syncSwitchOn(s.key)]; }))")),
    [["record_sync", true], ["server_backups", true], ["scan_copies", true], ["device_backups", true], ["owner_copies", false]]);
});

test("a switch's last known state is kept when the server cannot be reached", async () => {
  let up = true;
  const d = await device((m, p) => /sync_switches/.test(p) ? (up ? { status: 200, json: [{ key: "server_backups", enabled: false, updated_at: "2026-12-21T00:00:00Z" }] } : "offline") : null);
  await d.call("return new Promise(function (ok) { syncSwitchesRefresh(ok, true); });");
  assert.strictEqual(d.run('syncSwitchOn("server_backups")'), false);
  up = false;
  await d.boot(); d.run('CLOUD.session = { access_token: "t" }; CLOUD.clinicId = "k1"; CLOUD_MAX_RETRIES = 0;');
  await d.call("return new Promise(function (ok) { syncSwitchesRefresh(ok, true); });");
  assert.strictEqual(d.run('syncSwitchOn("server_backups")'), false, "off must not turn itself on because the internet went");
});

test("a practice's own server without the new tables: records still sync, and there is nowhere to send files", async () => {
  const d = await device((m, p) => /sync_switches/.test(p) ? { status: 404, json: { message: "no such table" } } : null);
  await d.call("return new Promise(function (ok) { syncSwitchesRefresh(ok, true); });");
  assert.deepStrictEqual([d.run('syncSwitchOn("record_sync")'), d.run('syncSwitchOn("server_backups")'), d.run('syncSwitchOn("scan_copies")')], [true, false, false]);
  await armed(d);
  const rows = JSON.parse(d.run("JSON.stringify(bkRows())"));
  ["Backup files", "Scans and photos"].forEach((n) => assert.match(rows.find((r) => r.name === n).text, /Not set up on the server yet/, n));
  assert.match(d.run("cloudBackupBlocked()"), /not set up on the server yet/, "nobody switched it off, so the app does not say so");
});

test("a backup file opens with its own passphrase, and not when altered or with another", async () => {
  const d = await device(); await armed(d);
  const back = await d.call('_b = await cloudBackupPack({ patients: [{ id: "p1", first_name: "Zoë-Test" }], n: "x".repeat(5000) }); return cloudBackupUnpack(_b);');
  assert.strictEqual(back.patients[0].first_name, "Zoë-Test");
  assert.ok(d.run("_b.length") < 1000, "compressed before it is locked");
  assert.ok(!Buffer.from(d.run("_b")).includes("Zo"), "nothing readable in the file");
  await assert.rejects(d.call("var c = _b.slice(); c[40] ^= 1; return cloudBackupUnpack(c);"), /different clinic passphrase, or the file is damaged/);
  await assert.rejects(d.call('await phiSetPassphrase("another passphrase", CLOUD.clinicId); return cloudBackupUnpack(_b);'), /different clinic passphrase/);
});

test("a copy on the server that does not match what was sent is not called a backup", async () => {
  const d = await device((m, p) => /object\/authenticated/.test(p) ? { status: 200, json: { not: "the file" } } : null);
  await armed(d);
  d.run('savePatients([{ id: "p1", first_name: "A", created: "2026-01-01T00:00:00Z" }])');
  const r = await d.call("return cloudBackupNow({ manual: true });");
  assert.strictEqual(r.ok, false);
  assert.match(r.reason, /does not match/);
  assert.ok(!d.calls.some((c) => /clinic_backups/.test(c.path) && c.method === "POST"), "and it is not put on the list");
  assert.ok(d.calls.some((c) => c.method === "DELETE" && /clinic-backups/.test(c.path)), "the bad file is removed");
});

test("why no backup can be made is said, whichever step is missing", async () => {
  const d = await device();
  const why = async () => (await d.call("return cloudBackupNow({ manual: true });")).reason;
  assert.match(await why(), /turn on patient-data sync/);
  await armed(d);
  d.run('_syncSwitchKeep({ server_backups: false })');
  assert.match(await why(), /switched off by Entopic's administrator/);
  d.run("CLOUD.session = null");
  assert.match(await why(), /sign in/);
});

test("consent and key belong to one clinic: another clinic starts from nothing", async () => {
  const d = await device(); await armed(d);
  assert.strictEqual(d.run("phiArmed()"), true);
  d.run('CLOUD.clinicId = "k2"');
  assert.strictEqual(d.run("phiArmed()"), false, "consent for one clinic is not consent for the next");
  d.run("phiSetConsent(false); phiSetConsent(true)");
  assert.strictEqual(d.run("phiKeyReady()"), false, "off and on again must not bring the first clinic's key into the second");
});

test("creating a clinic does not ask for a row nobody may read yet", async () => {
  const d = await device((m, p) => ({ status: 201, empty: true }));
  d.run("CLOUD.clinicId = null");
  const id = await d.call('return new Promise(function (ok, no) { cloudCreateClinic("Test", function (e, id) { e ? no(e) : ok(id); }); });');
  assert.match(id, /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/);
  const [clinic, member] = d.calls.filter((c) => /\/clinic/.test(c.path));
  assert.deepStrictEqual([clinic.body.id, clinic.headers.Prefer, member.body.clinic_id], [id, "return=minimal", id]);
});

test("a write answered with an empty body is a success, not silence", async () => {
  const d = await device((m) => (m === "DELETE" ? { status: 204 } : { status: 201, empty: true }));
  assert.strictEqual(await d.call('return cloudCall("/rest/v1/x", { method: "DELETE" });'), null);
  assert.strictEqual(await d.call('return cloudCall("/rest/v1/x", { method: "POST", body: {} });'), null);
});

test("an archived visit's stub never replaces the whole visit on the server, and is not filled back in by a sync", async () => {
  const d = await device();
  d.run('saveVisits([{ id: "v1", patient_id: "p1", date: "2020-01-01T00:00:00Z", archived: true, archived_at: "2026-06-01T00:00:00Z" }])');
  assert.strictEqual(d.run("cloudIsDirtyRecord(loadVisits()[0])"), false);
  const row = (at) => `[{ id: "v1", updated_at: "${at}", deleted: false, data: { id: "v1", patient_id: "p1", date: "2020-01-01T00:00:00Z", updated: "${at}", data: { cc: "whole" } } }]`;
  d.run(`cloudMergeRows("visits", ${row("2020-01-02T00:00:00Z")})`);
  assert.strictEqual(d.run("loadVisits()[0].archived"), true, "archiving freed the room on this device; a sync must not take it back");
  d.run(`cloudMergeRows("visits", ${row("2026-07-01T00:00:00Z")})`);
  assert.strictEqual(d.run("loadVisits()[0].data.cc"), "whole", "edited elsewhere since: the newer version is wanted");
});

test("one record the server refuses does not hold back the others", async () => {
  const d = await device((m, p, b) => (m === "POST" && /rest\/v1\/patients/.test(p) && b.some((r) => r.id === "bad") ? { status: 400, json: { message: "too long" } } : null));
  await armed(d);
  d.run('savePatients(["a", "bad", "c", "d"].map(function (i) { return { id: i, first_name: i, created: "2026-01-01T00:00:00Z" }; })); CLOUD.dirty.patients = true; CLOUD.dirty.visits = false; cloudDrain();');
  await new Promise((r) => setTimeout(r, 300));
  assert.deepStrictEqual(JSON.parse(d.run("JSON.stringify(loadPatients().filter(function (p) { return p._cloud_updated; }).map(function (p) { return p.id; }))")), ["a", "c", "d"]);
  assert.match(d.run("cloudStatus().label"), /1 refused by the server/);
});

test("a checked backup on the server counts as a copy off this device, for this clinic only", async () => {
  const d = await device();
  d.run('savePatients([{ id: "p1", first_name: "A", created: "2026-01-01T00:00:00Z" }])');
  assert.strictEqual(d.run("autobackupExportIsStale()"), true);
  await armed(d);
  const days = (n) => new Date(Date.now() - n * 86400000).toISOString();
  d.run(`_cbStateSet({ clinic: CLOUD.clinicId, at: "${days(10)}" })`);
  assert.deepStrictEqual([d.run("autobackupExportAgeDays()"), d.run("autobackupExportIsStale()")], [10, true]);
  d.run(`_cbStateSet({ same: "${days(1)}" })`);
  assert.deepStrictEqual([d.run("autobackupExportAgeDays()"), d.run("autobackupExportIsStale()")], [1, false], "nothing changed since: the last file still holds everything");
  d.run('CLOUD.clinicId = "another"');
  assert.strictEqual(d.run("autobackupExportIsStale()"), true);
});

/* The exam saves one visit under its own key. That key was ignored, so a
   finished exam was not sent until the app was next opened. */
test("an exam saved now is sent now, not when the app is next opened", async () => {
  const sent = [];
  const d = await device((m, p, b) => { if (m === "POST" && /rest\/v1\/visits/.test(p)) sent.push(b.map((r) => r.id)); return null; });
  await armed(d);
  assert.strictEqual(d.run("visitStoreSplit()"), true, "this device keeps one record per visit, as the live app does");
  d.run('savePatients([{ id: "p1", first_name: "A", created: "2026-01-01T00:00:00Z" }]); saveVisits(["v1", "v2", "v3"].map(function (i) { var v = blankVisit(); return { id: i, patient_id: "p1", date: "2026-01-01T00:00:00Z", status: "in_progress", data: v }; }));');
  await new Promise((r) => setTimeout(r, 300));
  assert.strictEqual(d.run("cloudPendingCount().total"), 0);
  sent.length = 0;
  d.run('CP = "p1"; CV = "v2"; P = loadPatients()[0]; V = visitRecordLoad("v2").data; V.cc = "Gritty eyes"; doSave();');
  await new Promise((r) => setTimeout(r, 300));
  assert.deepStrictEqual([sent, d.run("cloudPendingCount().total")], [[["v2"]], 0], "that visit alone, and nothing is left waiting");
});

test("a save made while the last one is still being sent is sent too", async () => {
  for (const lock of [false, true]) {
    let go = null; const got = [];
    const d = await device((m, p, b) => { if (m === "POST" && /rest\/v1\/patients/.test(p)) got.push(b[0].updated_at); return null; });
    await armed(d);
    if (lock) d.run("var real = _vaultOnFor; var held = {}; _vaultOnFor = function (k) { return k === \"patients\"; }; vaultUnlocked = function () { return true; }; vaultCacheGet = function (k) { return held[k]; }; vaultCacheSet = function (k, v) { held[k] = v; };");
    const real = d.c.cloudEncryptRows;
    d.c.cloudEncryptRows = (r, m) => { const out = real(r, m); return go ? out : new Promise((ok) => { go = () => ok(out); }); };
    d.run('savePatients([{ id: "p1", first_name: "A", created: "2026-01-01T00:00:00Z", updated: "2026-01-01T00:00:00Z" }])');
    await new Promise((r) => setTimeout(r, 60));
    d.run('var ps = loadPatients(); ps[0].first_name = "B"; ps[0].updated = "2026-01-02T00:00:00Z"; savePatients(ps);');
    await new Promise((r) => setTimeout(r, 60));
    go();
    await new Promise((r) => setTimeout(r, 200));
    d.run("cloudDrain()");                       /* the app's own 12-second tick */
    await new Promise((r) => setTimeout(r, 200));
    assert.deepStrictEqual([got, d.run("cloudPendingCount().total")], [["2026-01-01T00:00:00Z", "2026-01-02T00:00:00Z"], 0], lock ? "with the device lock on" : "with it off");
  }
});

test("restoring is the administrator's on a shared clinic terminal, and anyone's on their own device", async () => {
  const d = await device();
  d.run("isAdmin = function () { return false; }");
  assert.strictEqual(d.run("cloudRestoreAllowed()"), true);
  d.run("isGuest = function () { return true; }");
  assert.strictEqual(d.run("cloudRestoreAllowed()"), false, "a visitor never replaces the records on somebody's device");
  d.run("isGuest = function () { return false; }; clinicModeSet(true)");
  assert.strictEqual(d.run("cloudRestoreAllowed()"), false);
});

test("the Backups card says in words what is copied, whether it is on, and who can open it", async () => {
  const d = await device();
  const rows = () => JSON.parse(d.run("JSON.stringify(bkRows())"));
  assert.match(rows().find((r) => r.name === "Copies on the server").text, /nothing from this device is there/);
  await armed(d);
  const names = rows().map((r) => r.name);
  assert.deepStrictEqual(names, ["This browser's storage", "Automatic copies on this device", "Patient records and reports", "Backup files", "Scans and photos", "Readable reports for Entopic's owner"]);
  assert.match(rows()[3].text, /Only your clinic can open them, with its passphrase/);
  assert.deepStrictEqual([rows()[5].word, /Nobody outside your clinic can read your records/.test(rows()[5].text)], ["Not shared", true]);
  d.run("_syncSwitchKeep({ record_sync: false, server_backups: false, scan_copies: false, device_backups: false })");
  assert.deepStrictEqual(rows().slice(1, 5).map((r) => r.word), ["Off", "Paused", "Off", "Off"]);
  rows().slice(1, 5).forEach((r) => assert.match(r.text, /Switched off by Entopic's administrator/, r.name));
});

test("every switch says what turning it off does to the copies already made", async () => {
  const d = await device();
  JSON.parse(d.run("JSON.stringify(SYNC_SWITCHES)")).forEach((s) => assert.match(s.off, /already|earlier|received/i, s.key));
});

test("decision 37: a new clinic's passphrase needs 12 characters; joining an older clinic does not", async () => {
  const empty = await device((m, p) => /\/rest\/v1\/patients/.test(p) ? { status: 200, json: [] } : null);
  empty.run("phiSetConsent(true)");
  await assert.rejects(empty.call('return cloudSetPassphrase("eight-ch", CLOUD.clinicId);'), /at least 12 characters/);
  assert.strictEqual(empty.run("phiKeyReady()"), false, "the short key is not kept");
  await empty.call('return cloudSetPassphrase("twelve-chars", CLOUD.clinicId);');
  assert.strictEqual(empty.run("phiKeyReady()"), true);
});

test("decision 41: practice exams stay on this device, out of sync, the server's backup file and its scans", async () => {
  const sent = [];
  const d = await device((m, p, b) => { if (m === "POST" && /rest\/v1\/(patients|visits)/.test(p)) sent.push(...b.map((r) => r.id)); return null; });
  await armed(d);
  d.run('savePatients([{ id: "real", first_name: "A", created: "2026-01-01T00:00:00Z" }, { id: "prac", first_name: "B", practice: true, created: "2026-01-01T00:00:00Z" }]);' +
    'saveVisits([{ id: "rv", patient_id: "real", date: "2026-01-02T00:00:00Z", data: {} }, { id: "pv", patient_id: "prac", date: "2026-01-02T00:00:00Z", data: {} }]);' +
    'CLOUD.dirty.patients = true; CLOUD.dirty.visits = true; cloudDrain();');
  await new Promise((r) => setTimeout(r, 300));
  assert.deepStrictEqual(sent.sort(), ["real", "rv"]);
  assert.strictEqual(d.run("cloudPendingCount().total"), 0, "practice exams are not counted as waiting");
  const pay = JSON.parse(d.run("JSON.stringify(cloudBackupPayload())"));
  assert.deepStrictEqual([pay.patients.map((p) => p.id), pay.visits.map((v) => v.id)], [["real"], ["rv"]]);
  const kept = JSON.parse(d.run('JSON.stringify(cloudKeepPractice({ patients: [{ id: "real" }], visits: [{ id: "rv", patient_id: "real" }] }))'));
  assert.deepStrictEqual([kept.patients.map((p) => p.id), kept.visits.map((v) => v.id)], [["real", "prac"], ["rv", "pv"]], "a restore from the server keeps this device's practice exams");
  assert.strictEqual(JSON.parse(d.run("JSON.stringify(buildBackupPayload())")).patients.length, 2, "a downloaded backup file still holds them");
});
