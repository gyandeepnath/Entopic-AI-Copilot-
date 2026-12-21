"use strict";
const path = require("path");
const { PW, CHROME } = require("../lib/browser");
const APP = "file://" + path.resolve(__dirname, "..", "..", "index.html");
(async () => {
  const { chromium } = require(PW);
  const browser = await chromium.launch({ executablePath: CHROME });
  const p = await browser.newPage({ viewport: { width: 1400, height: 950 } });
  p.on("pageerror", (e) => console.log("pageerror", String(e).slice(0, 200)));
  p.on("crash", () => console.log("CRASH EVENT"));
  await p.goto(APP);
  await p.waitForFunction(() => typeof window.renderHome === "function");
  await p.evaluate(() => { window.alert = () => {}; window.confirm = () => true; });
  await p.evaluate(() => window.showSignup && window.showSignup());
  await p.waitForTimeout(200);
  await p.evaluate(() => {
    const set = (id, v) => { const e = document.getElementById(id); if (e) e.value = v; };
    set("inp_sn", "Dr Test"); set("inp_scl", "Clinic"); set("inp_su", "dd_user"); set("inp_sp", "password123");
    [...document.querySelectorAll("button")].find((x) => /Create Account/i.test(x.textContent)).click();
  });
  await p.waitForTimeout(1200);
  const m = () => p.evaluate(() => ({ heap: performance.memory ? Math.round(performance.memory.usedJSHeapSize / 1e6) : -1, nodes: document.querySelectorAll("*").length, help: document.querySelectorAll(".help-i").length }));
  console.log("after signup", JSON.stringify(await m()));
  await p.evaluate(() => { window.newPatient(); });
  await p.waitForTimeout(300);
  console.log("after newPatient", JSON.stringify(await m()));
  const steps = await p.evaluate(() => (window.STEPS || []).map((s) => s.id));
  for (const step of steps) {
    console.log("nav", step);
    const t0 = Date.now();
    await p.evaluate((s) => { V._dupChecked = true; nav(s); }, step);
    await p.waitForTimeout(150);
    console.log("  ok", step, Date.now() - t0, "ms", JSON.stringify(await m()));
  }
  await browser.close();
})().catch((e) => { console.log("PROBE ERROR", String(e).slice(0, 300)); process.exit(1); });
