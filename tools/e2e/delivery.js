/* ═══════════════════════════════════════════════════════════════ */
/* THE WHOLE APP ARRIVES, AND WHAT WAS SAVED STAYS (2026-12-21)      */
/*                                                                  */
/*   node tools/e2e/delivery.js                                     */
/*                                                                  */
/* Found by opening the live link, not by a test:                    */
/*   1. minutes after a release the host served the OLD page beside  */
/*      the NEW scripts, and the Diagnosis step did not open;        */
/*   2. one load came up without knowledge/retina.js, so 22 retinal  */
/*      conditions were missing from every suggestion and alert, and */
/*      nothing on the screen said so.                               */
/* And by a browser check that failed one run in four: a visit       */
/* completed an instant before a reload came back unsaved.           */
/*                                                                  */
/* Serves the repository on localhost and breaks it on purpose.      */
/* Needs Chromium (Playwright).                                      */
/* ═══════════════════════════════════════════════════════════════ */
"use strict";

const fs = require("fs");
const http = require("http");
const path = require("path");
const { PW, CHROME } = require("../lib/browser");
const ROOT = path.resolve(__dirname, "..", "..");
const TYPES = { ".html": "text/html", ".js": "text/javascript", ".css": "text/css", ".png": "image/png", ".webmanifest": "application/json" };

let held = 0;
const broke = [];
function check(name, cond, detail) {
  if (cond) { held++; console.log("  ok    " + name); }
  else { broke.push(name); console.log("  FAIL  " + name + (detail !== undefined ? "\n          " + detail : "")); }
}

(async () => {
  let answer = null;                       /* (pathname, search) -> { status, body } | null */
  const server = http.createServer((req, res) => {
    const u = new URL(req.url, "http://x");
    const file = u.pathname === "/" ? "/index.html" : decodeURIComponent(u.pathname);
    const special = answer && answer(file, u.search);
    const full = path.join(ROOT, path.normalize(file));
    if (special) { res.writeHead(special.status || 200, { "Content-Type": "text/html" }); res.end(special.body || ""); return; }
    if (!full.startsWith(ROOT) || !fs.existsSync(full) || fs.statSync(full).isDirectory()) { res.writeHead(404); res.end(); return; }
    res.writeHead(200, { "Content-Type": TYPES[path.extname(full)] || "application/octet-stream" });
    fs.createReadStream(full).pipe(res);
  });
  await new Promise((r) => server.listen(0, "127.0.0.1", r));
  const APP = "http://127.0.0.1:" + server.address().port + "/";

  const { chromium } = require(PW);
  const browser = await chromium.launch({ executablePath: CHROME });
  const fresh = async () => {
    const ctx = await browser.newContext({ serviceWorkers: "block" });
    return ctx.newPage();
  };
  const whole = () => typeof KNOWLEDGE_ALL !== "undefined" && typeof renderHome === "function" && document.readyState === "complete";

  console.log("── a part that does not arrive ──");
  let p = await fresh();
  await p.goto(APP); await p.waitForFunction(whole);
  const all = await p.evaluate(() => KNOWLEDGE_ALL.length);
  check("a whole load shows no warning", (await p.locator("#partMissing").count()) === 0);
  await p.context().close();

  let failures = 1;
  answer = (f) => (f === "/knowledge/retina.js" && failures-- > 0 ? { status: 503 } : null);
  p = await fresh();
  await p.goto(APP);
  await p.waitForFunction((n) => typeof KNOWLEDGE_ALL !== "undefined" && KNOWLEDGE_ALL.length === n, all, { timeout: 20000 })
    .then(() => check("one failed file: the page loads itself again and every condition is there", true))
    .catch(async () => check("one failed file: the page loads itself again and every condition is there", false,
      await p.evaluate(() => KNOWLEDGE_ALL.length)));
  check("and then says nothing", (await p.locator("#partMissing").count()) === 0);
  await p.context().close();

  answer = (f) => (f === "/knowledge/retina.js" ? { status: 503 } : null);
  p = await fresh();
  let loads = 0;
  p.on("load", () => loads++);
  await p.goto(APP);
  await p.locator("#partMissing").waitFor({ timeout: 20000 }).catch(() => {});
  check("a file that stays missing is said in words on the screen",
    /may be missing conditions/.test(await p.locator("#partMissing").textContent({ timeout: 1000 }).catch(() => "")));
  await p.waitForTimeout(2500);
  check("and the page does not reload for ever", loads === 3, "loads: " + loads);
  await p.context().close();

  console.log("── an old page beside new scripts ──");
  const old = fs.readFileSync(path.join(ROOT, "index.html"), "utf8")
    .replace(/(name="entopic-version" content=")[^"]*/, "$10.0.1").replace(/<script src="js\/clinician-dx\.js"><\/script>/, "");
  answer = (f, q) => (f === "/index.html" && !/release=/.test(q) ? { body: old } : null);
  p = await fresh();
  await p.goto(APP + "?class=AB12#top");
  await p.waitForFunction(() => typeof dxChoiceCard === "function" && document.readyState === "complete", null, { timeout: 20000 })
    .then(() => check("the page is fetched again and has the new files", true))
    .catch(() => check("the page is fetched again and has the new files", false));
  check("the rest of the address is kept and the extra part tidied away",
    p.url() === APP + "?class=AB12#top", p.url());
  await p.context().close();
  answer = (f) => (f === "/index.html" ? { body: old } : null);
  p = await fresh();
  loads = 0; p.on("load", () => loads++);
  await p.goto(APP); await p.waitForTimeout(3000);
  check("a host that keeps serving the old page is asked once, not in a loop", loads <= 2, "loads: " + loads);
  await p.context().close();
  answer = null;

  console.log("── saved, then closed at once ──");
  p = await fresh();
  await p.goto(APP); await p.waitForFunction(whole);
  const open = () => p.waitForFunction(() => typeof recordStoreState === "function" && recordStoreState() === "open", null, { timeout: 20000 });
  await open();
  let lost = [], lostSecond = [];
  for (let i = 0; i < 12; i++) {
    await p.evaluate((n) => { storeRawSet("patients", JSON.stringify([{ id: "p1", n, pad: "x".repeat(400000) }])); }, i);
    await p.reload(); await p.waitForFunction(whole); await open();
    if ((await p.evaluate(() => JSON.parse(storeRawGet("patients"))[0].n)) !== i) lost.push(i);
  }
  check("one save and an immediate reload, 12 times: nothing lost", lost.length === 0, "lost: " + lost.join(", "));
  for (let i = 0; i < 12; i++) {
    await p.evaluate((n) => new Promise((go) => {
      storeRawSet("patients", JSON.stringify([{ id: "p1", n: "first", pad: "x".repeat(400000) }]));
      setTimeout(() => { storeRawSet("patients", JSON.stringify([{ id: "p1", n, pad: "y".repeat(400000) }])); go(); }, 0);
    }), i);
    await p.reload(); await p.waitForFunction(whole); await open();
    if ((await p.evaluate(() => JSON.parse(storeRawGet("patients"))[0].n)) !== i) lostSecond.push(i);
  }
  check("a second save while the first is still being written, 12 times: the last one is kept", lostSecond.length === 0, "lost: " + lostSecond.join(", "));

  await browser.close();
  server.close();
  console.log("\ndelivery — held: " + held + "    BROKE: " + broke.length);
  process.exit(broke.length ? 1 : 0);
})().catch((e) => { console.error(e); process.exit(1); });
