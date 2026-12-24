/* ═══════════════════════════════════════════════════════════════ */
/* E2E — BACKUP, RESTORE, SWITCHES AND SHARING, IN A REAL BROWSER   */
/*                                                                  */
/*   node tools/e2e/backups.js      (needs a local PostgreSQL)      */
/*                                                                  */
/* Two separate browser profiles, one server running the real       */
/* migrations. Everything is done with the buttons a person has.    */
/* The second profile starts with nothing and ends with every       */
/* record. Made-up patients only. tools/db/backup-restore.js makes  */
/* the field-by-field comparison; this shows the screens work.      */
/*                                                                  */
/* Pictures of each screen go to ENTOPIC_SHOTS when that is set.    */
/* ═══════════════════════════════════════════════════════════════ */
"use strict";

const path = require("path");
const fs = require("fs");
const { PW, CHROME } = require("../lib/browser");
const emu = require("../db/server-emulator");
const URL = "file://" + path.resolve(__dirname, "..", "..", "index.html");
const HOST = "wguxwhovwgpbvhbxrfyg.supabase.co";
const ALICE = "aaaaaaaa-0000-0000-0000-000000000001", BOB = "bbbbbbbb-0000-0000-0000-000000000002", OWNER = "cccccccc-0000-0000-0000-000000000003";
const PASS = "made-up clinic passphrase", OWNER_PASS = "made-up owner passphrase";
const SHOTS = process.env.ENTOPIC_SHOTS;
if (SHOTS) fs.mkdirSync(SHOTS, { recursive: true });
if (!emu.reachable()) { console.log("No reachable PostgreSQL (set PGHOST/PGPORT/PGUSER). Nothing was checked."); process.exit(2); }

let held = 0; const broke = [];
function ok(name, cond, detail) {
  if (cond) { held++; console.log("  held    " + name); }
  else { broke.push(name); console.log("  BROKE   " + name + (detail !== undefined ? "\n            " + String(detail).slice(0, 500) : "")); }
}

(async () => {
  const server = emu.start("entopic_backup_e2e");
  const sql = (s) => { const r = server.sql(s); if (!r.ok) throw new Error(r.out); return r.out; };
  sql(`insert into auth.identities (user_id, provider, identity_data) select '${OWNER}', 'google', jsonb_build_object('email', email, 'email_verified', true) from private.founders;`);
  const web = await server.listen();
  const { chromium } = require(PW);
  const browser = await chromium.launch({ executablePath: CHROME, args: [`--host-resolver-rules=MAP ${HOST}:443 127.0.0.1:${web.port}`] });
  const errors = [];

  /* One person's own browser. `who` is their account on the server. */
  async function person(who, opts) {
    const ctx = await browser.newContext({ ignoreHTTPSErrors: true, acceptDownloads: true, viewport: (opts && opts.viewport) || { width: 1280, height: 1000 } });
    const page = await ctx.newPage();
    page.said = [];
    page.on("pageerror", (e) => errors.push(who.slice(0, 4) + ": " + e));
    page.on("dialog", (d) => { page.said.push(d.message()); d.accept(); });
    page.enter = async (tries) => {
      /* The app can reload itself once while booting (a new build or service
         worker taking over); a navigation then destroys the page context mid-
         step. Wait for the new page and try again, as tools/stress/xss.js does. */
      try { await page.enterOnce(); }
      catch (e) {
        if ((tries || 0) >= 2 || !/context was destroyed|navigat/i.test(String(e))) throw e;
        await page.waitForLoadState("load").catch(() => {});
        return page.enter((tries || 0) + 1);
      }
    };
    page.enterOnce = async () => {
      await page.waitForFunction(() => typeof renderHome === "function" && typeof bkRows === "function" && !recordsNotReadyMessage());
      /* Signing in has its own tests; here the session a sign-in leaves is set. */
      await page.evaluate(([who, google]) => {
        CLOUD.session = { access_token: "user:" + who, refresh_token: "r", user_id: who, email: "person@example.test" };
        cloudSaveState();
        CU = adminSessionUser(); if (google) CU.google = true;
        if (typeof roleSessionReset === "function") roleSessionReset();
        return new Promise((done) => cloudResolveClinic(() => { cloudStart(); showHomePage(); done(); }));
      }, [who, !!(opts && opts.google)]);
    };
    page.tab = async (t) => { await page.evaluate((t) => setHomeTab(t), t); await page.waitForTimeout(700); };
    page.press = (label, root) => page.locator((root || "body") + " button", { hasText: label }).first().click();
    page.shot = async (name, sel) => {
      if (!SHOTS) return;
      const el = sel && page.locator(sel).first();
      try { if (el) await el.screenshot({ path: path.join(SHOTS, name + ".jpg"), type: "jpeg", quality: 55 }); else await page.screenshot({ path: path.join(SHOTS, name + ".jpg"), type: "jpeg", quality: 55 }); } catch (e) { console.log("  (no picture of " + name + ": " + String(e).slice(0, 80) + ")"); }
    };
    await page.goto(URL); await page.enter();
    return page;
  }

  console.log("\n── a clinic is made and backs up ──");
  const a = await person(ALICE);
  await a.evaluate(() => {
    const ps = [], vs = [];
    for (let i = 0; i < 25; i++) {
      const at = new Date(Date.now() - (60 - i) * 86400000).toISOString();
      ps.push(Object.assign(blankPatient("pt" + i, "MRN-T" + i), { first_name: ["Meera", "Ārjun", "Zoë"][i % 3], last_name: "Test" + i, age: String(30 + i), sex: i % 2 ? "Female" : "Male", phone: "+91 90000 100" + i, created: at, updated: at }));
      const v = blankVisit(); v.cc = "Gritty eyes"; v.iop.od = "15"; v.iop.os = "16"; v.final_dx = "Dry eye disease"; v.plan.mgmt = "Warm compresses"; v.plan.followup = "4 weeks";
      vs.push({ id: "vs" + i, patient_id: "pt" + i, date: at, visit_type: "initial", status: "completed", data: v, authored_by: "Dr Test", updated: at });
    }
    savePatients(ps); saveVisits(vs);
  });
  await a.tab("account");
  ok("before a clinic exists, the card says nothing from this device is on the server", /nothing from this device is there/.test(await a.locator("#bkCard").innerText()));
  await a.shot("1-account-before", "#bkCard");
  await a.fill("#cloudClinicName", "Test Clinic");
  await a.press("Create clinic");
  await a.waitForSelector("text=Turn on encrypted patient sync", { timeout: 15000 });
  ok("creating a clinic works from its button", sql("select count(*) from public.clinics") === "1");
  await a.press("Turn on encrypted patient sync");
  await a.fill("#cloudPhiPass", PASS);
  await a.press("Set key");
  await a.waitForFunction(() => cloudSignedIn() && phiArmed() && cloudPendingCount().total === 0, null, { timeout: 40000 });
  ok("25 patients and 25 visits reach the server, locked", sql("select (select count(*) from public.patients) || '/' || (select count(*) from public.visits)") === "25/25" && !/Meera|MRN-T|Gritty/.test(sql("select string_agg(data::text, ' ') from public.patients")));
  await a.tab("account");
  await a.press("Back up now", "#bkCard");
  await a.waitForFunction(() => /matches|No backup/.test((document.getElementById("bkMsg") || {}).textContent || ""), null, { timeout: 40000 });
  ok("Back up now: made, read back, said so", /Backed up 25 patients and 25 visits\. The copy on the server was opened again and matches/.test(await a.locator("#bkMsg").innerText()), await a.locator("#bkMsg").innerText());
  ok("no banner still says that no backup has left the device", (await a.locator("#backupStaleBanner").count()) === 0);
  await a.shot("2-account-backed-up", "#bkCard");

  console.log("\n── a clean browser restores it ──");
  const b = await person(BOB, { viewport: { width: 390, height: 844 } });       /* a phone */
  ok("the second browser starts with nothing", (await b.evaluate(() => loadPatients().length + loadVisits().length)) === 0);
  await b.tab("account");
  await b.fill("#cloudJoinCode", sql("select join_code from public.clinics"));
  await b.press("Join a clinic");
  await b.waitForSelector("text=Turn on encrypted patient sync", { timeout: 15000 });
  await b.press("Turn on encrypted patient sync");
  await b.fill("#cloudPhiPass", "a mistyped passphrase"); await b.press("Set key");
  await b.waitForFunction(() => /not the passphrase/.test((document.getElementById("cloudPhiMsg") || {}).textContent || ""), null, { timeout: 20000 });
  ok("a mistyped passphrase is refused on screen", true);
  /* The restore alone must bring everything: ordinary sync is held still. */
  await b.evaluate(() => { cloudStart = function () {}; cloudStop(); });
  await b.fill("#cloudPhiPass", PASS); await b.press("Set key");
  await b.waitForFunction(() => phiArmed(), null, { timeout: 20000 });
  await b.tab("account");
  ok("nothing has come by itself", (await b.evaluate(() => loadPatients().length)) === 0);
  await b.shot("3-phone-account", "#bkCard");
  await b.press("Restore a copy", "#bkCard");
  await b.waitForSelector("#bkServer button", { timeout: 15000 });
  ok("the list names the backup and what is in it", /25 patients, 25 visits/.test(await b.locator("#bkServer").innerText()), await b.locator("#bkServer").innerText());
  await b.shot("4-phone-restore-list");
  const reload = b.waitForNavigation({ timeout: 30000 });
  await b.locator("#bkServer button").first().click();
  await reload;
  await b.waitForFunction(() => typeof loadPatients === "function" && !recordsNotReadyMessage());
  const dump = (p) => p.evaluate(() => JSON.stringify([loadPatients(), loadVisits()].map((l) => l.map((r) => { const o = {}; Object.keys(r).sort().forEach((k) => { if (k.slice(0, 7) !== "_cloud_") o[k] = r[k]; }); return o; }).sort((x, y) => (x.id < y.id ? -1 : 1)))));
  const da = await dump(a), db = await dump(b);
  ok("after the restore every patient and visit is identical (" + da.length + " characters)", da === db && da.length > 10000, db.slice(0, 200));

  console.log("\n── the Admin switches ──");
  await a.tab("admin");
  await a.waitForSelector("#bkAdmin");
  ok("five switches, each with its state", (await a.locator("#bkAdmin button", { hasText: /^Turn (on|off)/ }).count()) === 5);
  ok("a clinic's administrator sees them and cannot flip them", (await a.locator("#bkAdmin button:enabled", { hasText: /^Turn (on|off)/ }).count()) === 0);
  await a.shot("5-admin-clinic", "#bkAdmin");
  const o = await person(OWNER, { google: true });
  await o.tab("admin");
  await o.waitForFunction(() => document.querySelectorAll("#bkAdmin button:not([disabled])").length > 4, null, { timeout: 15000 });
  await o.press("Turn off", "#bkAdmin >> css=div:has(> div > b:text-is(\"Backup files on the server\"))");
  await o.waitForFunction(() => /: off\./.test((document.getElementById("bkAdMsg") || {}).textContent || ""), null, { timeout: 15000 });
  ok("the owner turns backup files off", sql("select enabled from public.sync_switches where key = 'server_backups'") === "f", o.said.slice(-1)[0]);
  ok("…after being told what happens to the ones already made", /already made stay and can still be restored/.test(o.said.join(" ")));
  await a.evaluate(() => { return new Promise((d) => syncSwitchesRefresh(d, true)); });
  await a.tab("account");
  ok("the clinic's card says so, and its button stops", /Switched off by Entopic's administrator/.test(await a.locator("#bkCard").innerText()) && (await a.locator("#bkCard button", { hasText: "Back up now" }).isDisabled()));
  await o.evaluate(() => ownerSwitchSet("server_backups", true));

  console.log("\n── reports for the owner ──");
  await o.tab("study"); await o.tab("admin");
  await o.waitForSelector("#bkP1", { timeout: 15000 });
  await o.fill("#bkP1", OWNER_PASS); await o.fill("#bkP2", OWNER_PASS);
  await o.press("Set passphrase", "#bkAdmin");
  await o.waitForFunction(() => ownerUnlocked(), null, { timeout: 30000 });
  await o.evaluate(() => ownerSwitchSet("owner_copies", true));
  await a.evaluate(() => { return new Promise((d) => syncSwitchesRefresh(d, true)); });
  await a.tab("study"); await a.tab("account");
  await a.press("Read what sharing means", "#bkCard");
  await a.shot("6-agreement");
  await a.fill("#bkName", "Dr Alice Test");
  await a.press("Agree for this clinic", "#modalBackups");
  await a.waitForFunction(() => !!ownerShareAgreement(), null, { timeout: 15000 });
  const drain = (p) => p.evaluate(async () => { OWNER_SHARE_SETTLE_MS = -1; await new Promise((d) => cloudPull(d)); return ownerShareDrain(); });
  await drain(a);
  ok("agreeing sends nothing by itself: no patient has been told", sql("select count(*) from private.owner_copies") === "0");
  /* Two patients are told at the Registration step; the second says no. */
  await a.evaluate(() => { const v = loadVisits(); CP = "pt1"; CV = "vs1"; P = loadPatients().find((p) => p.id === "pt1"); V = v.find((x) => x.id === "vs1").data; privacyMarkGivenCurrent(); });
  const card = await a.evaluate(() => { CP = "pt2"; CV = "vs2"; P = loadPatients().find((p) => p.id === "pt2"); V = loadVisits().find((x) => x.id === "vs2").data; privacyMarkGivenCurrent(); const before = privacyRegistrationHtml(P); bkPatientSays(false); return [before, privacyRegistrationHtml(P)]; });
  ok("the Registration step says the report is shared, and takes a no", /Their report is shared, with their name/.test(card[0]) && /said no\. No copy is kept/.test(card[1]));
  await a.waitForFunction(() => cloudPendingCount().total === 0, null, { timeout: 15000 });
  await drain(a);
  ok("the one who agreed is sent, the one who said no is not", sql("select coalesce(string_agg(patient_id, ','), '') from private.owner_copies") === "pt1", sql("select coalesce(string_agg(patient_id, ','), '') from private.owner_copies"));
  await o.reload(); await o.enter(); await o.tab("admin");
  await o.waitForSelector("#bkP1", { timeout: 15000 });
  await o.fill("#bkP1", OWNER_PASS); await o.press("Unlock", "#bkAdmin");
  await o.waitForFunction(() => ownerUnlocked(), null, { timeout: 30000 });
  await o.waitForTimeout(500);
  await o.shot("7-admin-owner", "#bkAdmin");
  await o.locator("#bkAdmin button", { hasText: /^Open/ }).first().click();
  await o.waitForSelector("#bkRep button", { timeout: 15000 });
  await o.shot("8-reports");
  await o.locator("#bkRep button", { hasText: "Read" }).first().click();
  const report = await o.locator("#modalBackups").innerText();
  ok("the owner reads the organised report, with the name", /Test1/.test(report) && /MRN-T1/.test(report) && /Dry eye disease/.test(report) && /Warm compresses/.test(report), report.slice(0, 300));
  await o.shot("9-one-report");
  await a.tab("account");
  await a.locator("#bkCard button", { hasText: "When they opened them" }).click();
  await a.waitForSelector("#modalBackups >> text=1 report", { timeout: 15000 });
  ok("the clinic sees that they were opened", true);
  await a.evaluate(() => bkClose());
  await a.locator("#bkCard button", { hasText: "What was agreed" }).click();
  await a.press("Stop sharing and delete the copies", "#modalBackups");
  await a.waitForFunction(() => !ownerShareAgreement(), null, { timeout: 15000 });
  ok("Stop sharing deletes the copies", sql("select count(*) from private.owner_copies") === "0");

  ok("no script error on any screen", errors.length === 0, errors.slice(0, 4).join(" | "));
  await browser.close(); web.close(); server.stop();
  console.log("\nbackups e2e — held: " + held + "    BROKE: " + broke.length);
  process.exit(broke.length ? 1 : 0);
})().catch((e) => { console.log("STOPPED: " + (e && e.stack || e)); process.exit(1); });
