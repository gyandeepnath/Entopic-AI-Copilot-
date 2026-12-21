/* ═══════════════════════════════════════════════════════════════ */
/* WHAT THE CLINICIAN DECIDED IS WHAT GOES OUT  (full audit, 2026-09-24) */
/*                                                                  */
/*   node tools/e2e/clinician-decision.js                           */
/*                                                                  */
/* Two defects, one theme — the paperwork did not say what the       */
/* clinician decided:                                                */
/*                                                                  */
/*  1. The printed spectacle prescription read the SUBJECTIVE fields */
/*     and ignored "④ Final prescription issued". Prescribe anything */
/*     different from the subjective and the optician got the wrong  */
/*     powers.                                                       */
/*  2. There was nowhere to record the clinician's own diagnosis.    */
/*     The report printed the engine's top five as "Assessment"; the */
/*     referral letter sent its top three as the "Provisional        */
/*     Assessment", with no advisory wording at all.                 */
/* ═══════════════════════════════════════════════════════════════ */
"use strict";

const path = require("path");
const { PW, CHROME } = require("../lib/browser");
const APP = "file://" + path.resolve(__dirname, "..", "..", "index.html");

let held = 0;
const broke = [];
function check(name, cond, detail) {
  if (cond) { held++; console.log("  ok    " + name); }
  else { broke.push(name); console.log("  FAIL  " + name + (detail ? "\n          " + String(detail).slice(0, 300) : "")); }
}

(async () => {
  const { chromium } = require(PW);
  const browser = await chromium.launch({ executablePath: CHROME });
  const p = await browser.newPage({ viewport: { width: 1400, height: 950 } });
  const errs = [];
  p.on("pageerror", (e) => errs.push(String(e)));
  await p.goto(APP);
  await p.waitForFunction(() => typeof window.renderHome === "function");
  await p.evaluate(() => { window.alert = () => {}; window.confirm = () => true; window.open = () => null; });
  await p.evaluate(() => {
    const set = (id, v) => { const e = document.getElementById(id); if (e) e.value = v; };
    set("inp_sn", "Dr Test"); set("inp_scl", "Clinic"); set("inp_su", "cd_user"); set("inp_sp", "password123");
    [...document.querySelectorAll("button")].find((x) => /Create Account/i.test(x.textContent)).click();
  });
  await p.waitForTimeout(1200);

  const r = await p.evaluate(() => {
    newPatient();
    P.first_name = "Test"; P.last_name = "Child"; P.age = "9";
    V._dupChecked = true;
    V.symptoms = ["dryness", "burning", "grittiness"];
    /* subjective full correction; final = partial correction */
    V.rx.od_sph = "-3.00"; V.rx.os_sph = "-3.25";
    V.rx.fin_od_sph = "-2.50"; V.rx.fin_os_sph = "-2.75";
    nav("prescription");
    const rxSheet = document.getElementById("rxPrint") ? document.getElementById("rxPrint").textContent : "";
    const rxNote = document.getElementById("mainEl").textContent;

    /* The report before anything is chosen */
    V.plan.ref_to = REFERRAL_TARGETS[0]; V.plan.ref_urgency = REFERRAL_URGENCIES[0];
    const names = V.dxList.map((d) => d.n);
    const doc = () => { nav("report"); return document.getElementById("reportContent").innerText; };
    const letterNow = () => { nav("report"); generateReferralLetter(); return V.plan.ref_letter || ""; };
    const reportNone = doc(), letterNone = letterNow();

    /* Choose with the real buttons */
    nav("diagnosis");
    const main = document.getElementById("mainEl");
    const press = (re, n) => { const x = [...main.querySelectorAll(".dxs-act button")].filter((e) => re.test(e.textContent))[n || 0]; if (x) x.click(); return !!x; };
    const pressed = press(/Diagnosis/) && press(/Differential/);
    const chosen = dxChosen(V).map((x) => [x.role, x.text]);
    const box = main.querySelector(".dxc input.dxc-text");
    box.value = "Evaporative dry eye"; box.dispatchEvent(new Event("input", { bubbles: true }));
    const eye = main.querySelector(".dxc select.dxc-eye");
    eye.value = "OU"; eye.dispatchEvent(new Event("change", { bubbles: true }));
    const report = doc(), letter = letterNow();

    /* Delete the differential, then put it back */
    nav("diagnosis");
    [...main.querySelectorAll(".dxc .dxc-x")].pop().click();
    const afterDelete = doc();
    nav("diagnosis");
    [...main.querySelectorAll(".dxc .dxc-link")].filter((e) => /Put back/.test(e.textContent))[0].click();
    const afterRestore = doc();

    const before = V.final_dx;
    runDiagnosticEngine();
    return { rxSheet, rxNote, names, reportNone, letterNone, pressed, chosen, report, letter, afterDelete, afterRestore,
             final_dx: V.final_dx, engineKept: V.final_dx === before && V.dxList.length > 0 };
  });

  const has = (t, n) => t.indexOf(n) >= 0;
  check("the printed prescription carries the FINAL powers (-2.50 / -2.75)", /-2\.50/.test(r.rxSheet) && /-2\.75/.test(r.rxSheet), r.rxSheet);
  check("…and not the subjective (-3.00 / -3.25)", !/-3\.00|-3\.25/.test(r.rxSheet), r.rxSheet);
  check("the screen says which refraction is being printed", /Printing the ④ Final prescription/.test(r.rxNote));
  check("the engine made suggestions to leave out", r.names.length >= 3, r.names.join(", "));
  check("with nothing chosen, no suggestion is on the report", !r.names.some((n) => has(r.reportNone, n)), r.reportNone.slice(0, 500));
  check("…nor in the letter", !r.names.some((n) => has(r.letterNone, n)), r.letterNone);
  check("…and both say no diagnosis is recorded", /No diagnosis recorded/.test(r.reportNone) && /no diagnosis recorded/.test(r.letterNone));
  check("a suggestion can be chosen as the diagnosis or as a differential", r.pressed && r.chosen.length === 2 && r.chosen[0][0] === "dx" && r.chosen[1][0] === "ddx", JSON.stringify(r.chosen));
  check("the report gives the edited wording with the eye", /Evaporative dry eye \(OU\)/.test(r.report), r.report.slice(0, 500));
  check("the letter gives the same", /Clinical impression: Evaporative dry eye \(OU\)/.test(r.letter), r.letter.slice(0, 700));
  check("suggestions not chosen are on neither", !r.names.filter((n) => n !== r.chosen[1][1]).some((n) => has(r.report, n) || has(r.letter, n)));
  check("a deleted differential leaves the report", !has(r.afterDelete, r.chosen[1][1]), r.afterDelete.slice(0, 400));
  check("…and can be put back", has(r.afterRestore, r.chosen[1][1]));
  check("re-running the engine never overwrites the clinician's diagnosis", r.engineKept);
  check("no page errors", errs.length === 0, errs.slice(0, 3).join(" | "));
  await browser.close();

  console.log("\n══════════════════════════════════════════════════════════════════");
  console.log("clinician-decision — held: " + held + "    BROKE: " + broke.length);
  console.log("══════════════════════════════════════════════════════════════════");
  process.exit(broke.length ? 1 : 0);
})();
