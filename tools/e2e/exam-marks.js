/* ═══════════════════════════════════════════════════════════════ */
/* EXAM MARKS IN A REAL BROWSER                                     */
/*                                                                  */
/*   node tools/e2e/exam-marks.js                                  */
/*                                                                  */
/* Which parts were examined is shown on all 22 steps, at phone and */
/* laptop width. tests/exam-marks.test.js proves the logic; this    */
/* proves the marks are on the page, fit the screen, can be read,   */
/* and follow what the clinician types and taps. Practice data only.*/
/* ═══════════════════════════════════════════════════════════════ */
"use strict";

const path = require("path");
const { PW, CHROME } = require("../lib/browser");
const APP = "file://" + path.resolve(__dirname, "..", "..", "index.html");

let held = 0;
const broke = [];
function check(name, cond, detail) {
  if (cond) { held++; console.log("  ok    " + name); }
  else { broke.push(name); console.log("  FAIL  " + name + (detail ? "\n          " + detail : "")); }
}

const SIZES = [{ name: "phone", width: 390, height: 844 }, { name: "laptop", width: 1366, height: 768 }];

(async () => {
  const { chromium } = require(PW);
  const browser = await chromium.launch({ executablePath: CHROME });
  for (const size of SIZES) {
    console.log("── " + size.name + " " + size.width + "×" + size.height + " ──");
    const context = await browser.newContext({ viewport: { width: size.width, height: size.height } });
    const page = await context.newPage();
    const errors = [];
    page.on("pageerror", (e) => errors.push(e.message));
    page.on("console", (m) => { if (m.type() === "error" && /section marks failed/.test(m.text())) errors.push(m.text()); });
    await context.setOffline(true);
    await page.goto(APP, { waitUntil: "load" });
    await page.waitForTimeout(400);

    await page.evaluate(() => {
      window.alert = () => {}; window.confirm = () => true;
      CU = adminSessionUser();
      if (typeof roleSessionReset === "function") roleSessionReset();
      newPatient();
      P.practice = true; P.first_name = "Practice"; P.last_name = "Patient"; P.age = "58"; P.sex = "Female";
      V._dupChecked = true;
      renderSidebar(); updateHdr();
    });

    /* A new visit: the boxes say "Clear"; the marks must not say examined. */
    await page.evaluate(() => nav("slit_lamp"));
    await page.waitForTimeout(250);
    const fresh = await page.evaluate(() => ({
      state: document.querySelector("#ssBar .ss-state").textContent,
      dashed: [...document.querySelectorAll("#mainEl .is-prefilled")].filter((e) => getComputedStyle(e).borderTopStyle === "dashed").length,
      full: document.querySelectorAll("#sidebarEl .sb-item .ss-m-full").length
    }));
    check("a new slit lamp page reads as not examined", fresh.state === "Not examined", fresh.state);
    check("its prefilled boxes are drawn dashed", fresh.dashed === 16, String(fresh.dashed));
    check("only Demographics is marked done on a new visit", fresh.full === 1, String(fresh.full));

    /* A real sequence: confirm one eye, type a finding in the other. */
    await page.click("#ssh_od .ss-btn");
    const oneEye = await page.textContent("#ssBar");
    check("confirming the right eye leaves the left eye to do", /Part done.*Not yet: OS/.test(oneEye), oneEye);
    await page.locator('#mainEl input[oninput*="V.sl.os.cornea="]').fill("Ulcer 2 mm, inferior");
    await page.waitForTimeout(400);
    const typed = await page.evaluate(() => ({ bar: document.getElementById("ssBar").textContent,
      focus: /V\.sl\.os\.cornea/.test(document.activeElement.getAttribute("oninput") || ""),
      row: document.querySelector(".sb-item.act").getAttribute("aria-label") }));
    check("typing a finding updates the marks and keeps the cursor", /findings/.test(typed.bar) && typed.focus, JSON.stringify(typed));
    check("the step list shows the finding in words", /OS cornea: Ulcer 2 mm/.test(typed.row), typed.row);

    /* The patient's name and both whole-step buttons must be in reach. */
    const head = await page.evaluate(() => {
      nav("slit_lamp");
      const on = (e) => { const r = e.getBoundingClientRect(); return r.width > 0 && r.left >= 0 && r.right <= innerWidth + 1; };
      const pat = document.getElementById("hdrPat"), b = [...document.querySelectorAll("button")].filter((e) => on(e) && /^(✓ Normal|⊘ Not assessed)$/.test(e.textContent));
      return { name: pat.getBoundingClientRect().width, home: on(document.querySelector("#pgExam .hdr-home")),
        advisory: on(document.querySelector("#pgExam .hdr-badge")), buttons: b.length };
    });
    check("the header fits: name, advisory label, way home, Normal and Not assessed", head.name >= 90 && head.home && head.advisory && head.buttons === 2, JSON.stringify(head));

    /* Voice typing writes the complaint and redraws only the step list. */
    const spoken = await page.evaluate(() => {
      nav("chief_complaint");
      const before = document.querySelector("#ssBar .ss-state").textContent;
      V.cc = "Blurred vision, right eye, two days"; V.temporal.onset = "Sudden";
      renderSidebar();
      const bar = document.querySelector("#ssBar .ss-state").textContent;
      V.cc = ""; V.temporal.onset = ""; renderSidebar();
      return { before, bar };
    });
    check("the page's marks follow voice typing", /Not recorded/.test(spoken.before) && !/Not recorded/.test(spoken.bar), JSON.stringify(spoken));

    /* Fill enough of a visit to show every state. */
    await page.evaluate(() => {
      V.cc = "Redness and pain in the left eye for 3 days"; V.symptoms = ["redness", "pain", "photophobia"];
      sectionMarkNormal("hx_family");
      V.hxM.dm = true; V.hxM.medications = "Metformin"; V.carried = { "hxM.dm": true, "hxM.medications": true };
      V.va.od_un = "6/6"; V.va.os_un = "6/24"; V.va.od_bva = "6/6"; V.va.os_bva = "6/18";
      V.rx.od_sph = "-0.50"; V.rx.os_sph = "-0.75";
      V.iop.od = "15"; V.iop.os = "17";
      V.pupil.rapd = "OS";
      sectionStatusSet("gonioscopy", "not_done", "Patient declined");
      runDiagnosticEngine();
    });
    const ids = await page.evaluate(() => STEPS.slice(0, 22).map((s) => s.id));
    const wide = [], unnamed = [], small = [];
    for (const id of ids) {
      await page.evaluate((x) => nav(x), id);
      await page.waitForTimeout(220);
      const r = await page.evaluate(() => {
        const m = document.getElementById("mainEl"), t = m.querySelector(".card-t");
        const px = (e) => parseFloat(getComputedStyle(e).fontSize);
        return { over: Math.max(m.scrollWidth - m.clientWidth, document.documentElement.scrollWidth - window.innerWidth),
          num: t && t.getAttribute("data-n"), title: t ? px(t) : 0,
          heads: [...m.querySelectorAll(".dv > span:first-child")].map(px),
          bar: !!document.getElementById("ssBar") };
      });
      if (r.over > 1) wide.push(id + " +" + r.over + "px");
      if (!r.num || (!r.bar && !["coding", "report", "prescription"].includes(id))) unnamed.push(id);
      if (r.title < 19 || r.heads.some((x) => x < 14)) small.push(id + " " + r.title + "/" + Math.min(...r.heads));
    }
    check("every step has its number, title and state", unnamed.length === 0, unnamed.join(", "));
    check("titles and headings are large enough to find", small.length === 0, small.join(", "));
    check("no step is wider than the screen", wide.length === 0, wide.join(", "));

    /* The step list: every state present, and on a phone it opens as a drawer. */
    await page.evaluate(() => nav("iop"));
    if (size.name === "phone") { await page.click(".mstep-all"); await page.waitForTimeout(200); }
    const list = await page.evaluate(() => {
      const el = document.getElementById("sidebarEl");
      return { shown: el.getBoundingClientRect().width > 100 && getComputedStyle(el).display !== "none",
        states: ["full", "part", "skipped", "carried", "none"].map((c) => el.querySelectorAll(".sb-item.ss-" + c).length),
        alert: !!el.querySelector('.sb-item[onclick*="pupil"] .sb-alert'), text: el.innerText };
    });
    check("the step list is on screen", list.shown);
    check("it shows done, part done, not assessed, last visit and not yet", list.states.every((n) => n > 0), list.states.join("/"));
    check("the reading and the reason can be read without opening the step", /OD 15, OS 17 mmHg/.test(list.text) && /Patient declined/.test(list.text));
    check("the RAPD alert shows on the Pupils row", list.alert);
    /* The list follows the exam: the current step is never scrolled away. */
    const seen = await page.evaluate(() => ["prescription", "demographics", "fundus", "chief_complaint"].filter((id) => {
      nav(id);
      const el = document.getElementById("sidebarEl"), a = el.querySelector(".sb-item.act").getBoundingClientRect(), b = el.getBoundingClientRect();
      return a.top < b.top - 1 || a.bottom > b.bottom - parseFloat(getComputedStyle(el).paddingBottom) + 1;
    }));
    check("the current step stays in view in the step list", seen.length === 0, seen.join(", "));
    if (size.name === "phone") {
      await page.click('.sb-item[onclick*="pupil"]');
      await page.waitForTimeout(200);
      check("choosing a step on a phone closes the list",
        await page.evaluate(() => V.step === "pupil" && !document.body.classList.contains("steps-open")));
    }

    /* "✓ Normal" on a step whose values are all defaults used to leave no trace. */
    await page.evaluate(() => { nav("motility"); markStepWNL(); });
    await page.waitForTimeout(250);
    const mot = await page.textContent("#ssBar .ss-state");
    check("✓ Normal on motility is remembered", mot === "Examined, normal", mot);
    check("no page error", errors.length === 0, errors.slice(0, 3).join(" | "));
    await context.close();
  }
  await browser.close();
  console.log("\nheld: " + held + "    FAILED: " + broke.length);
  process.exit(broke.length ? 1 : 0);
})().catch((e) => { console.error("exam-marks harness crashed:", e); process.exit(2); });
