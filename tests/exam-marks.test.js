/* ═══════════════════════════════════════════════════════════════ */
/* EXAM MARKS — a part shows as examined only on something the      */
/* clinician did                                                    */
/*                                                                  */
/* The danger is a false "examined". Visits saved before v1.19.19   */
/* began with "WNL", "Brisk", "Full", "Clear" in the boxes before   */
/* anyone had looked; new ones begin empty. These tests run the     */
/* real data model, so a default added tomorrow is covered without  */
/* editing them.                                                    */
/* ═══════════════════════════════════════════════════════════════ */
"use strict";

const test = require("node:test");
const assert = require("node:assert");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");

const ROOT = path.resolve(__dirname, "..");
const read = (f) => fs.readFileSync(path.join(ROOT, f), "utf8");

function load() {
  const els = {};
  const ctx = {
    console: { log() {}, warn() {}, error() {} },
    JSON, Math, String, Number, Array, Object, Date, RegExp, parseInt, parseFloat, isFinite, setTimeout, clearTimeout,
    localStorage: { getItem: () => null, setItem() {} },
    CU: { name: "Dr Test" }, P: {}, SIM: { active: false }, els,
    logAudit() {}
  };
  ctx.document = { getElementById: (id) => (els[id] = els[id] || { innerHTML: "", style: {}, classList: { add() {}, remove() {} } }), body: null };
  ctx.window = ctx;
  vm.createContext(ctx);
  for (const f of ["js/dom-escape.js", "js/data-model.js", "js/wnl-templates.js", "js/section-status.js", "js/ui-section-status.js",
                   "js/clinical-record.js", "js/visit-history.js", "js/clinician-dx.js", "js/ui-sidebar.js"]) {
    const doc = ctx.document;
    if (f === "js/clinical-record.js") ctx.document = undefined;   /* its model half only */
    vm.runInContext(read(f), ctx, { filename: f });
    ctx.document = doc;
  }
  ctx.V = ctx.blankVisit();
  return ctx;
}
const at = (o, p) => p.split(".").reduce((x, k) => (x == null ? undefined : x[k]), o);
const put = (o, p, x) => { const k = p.split("."), last = k.pop(); at(o, k.join("."))[last] = x; };
/* A visit as saved before the boxes started empty, opened today. */
function older(c, more) {
  const v = c.blankVisit();
  delete v.boxes_start_empty;
  for (const p of Object.keys(c.EXAM_NORMALS)) put(v, p, c.EXAM_NORMALS[p]);
  return c.visitUpgradeShape(Object.assign(v, more));
}
const EXAM = ["va", "refraction", "dilation", "slit_lamp", "iop", "pupil", "motility", "bv", "gonioscopy", "fundus", "neuro", "investigations"];
const cover = (c, s) => c.examStepState(s).cover;


/* ── Before anyone has looked ──────────────────────────────────── */

test("a new visit starts with every box for a normal word empty", () => {
  const c = load();
  assert.strictEqual(c.EXAM_NORMALS["sl.od.cornea"], "Clear");
  for (const p of Object.keys(c.EXAM_NORMALS)) assert.strictEqual(at(c.V, p), "", p);
});

test("a visit nobody examined shows nothing as examined, whatever its boxes say", () => {
  for (const age of ["new", "older"]) {
    const c = load();
    if (age === "older") c.V = older(c);
    assert.strictEqual(c.V.sl.od.cornea, age === "older" ? "Clear" : "");
    for (const s of c.STEPS) {
      const st = c.examStepState(s.id);
      assert.ok(st.cover === "none" || st.cover === "view", s.id + " reads '" + st.cover + "' on a blank visit");
      assert.ok(!st.finding && !st.normal, s.id + " claims a result on a blank visit");
      for (const b of st.blocks) assert.strictEqual(b.cover, "none", s.id + "/" + b.id);
    }
    for (const step of Object.keys(c.EXAM_BLOCKS)) for (const b of c.EXAM_BLOCKS[step]) {
      for (const p of [...b.od, ...b.os, ...b.any]) assert.ok(!c.examField(p, c.V).entered, p);
    }
  }
});

test("typing in one box does not vouch for the ones beside it", () => {
  for (const age of ["new", "older"]) {
    const c = load();
    if (age === "older") c.V = older(c);
    c.V.sl.od.but = "8";
    let st = c.examStepState("slit_lamp");
    assert.strictEqual(st.cover, "part");
    assert.deepStrictEqual([...st.missing], ["rest of OD", "OS"]);
    c.V.pupil.od_l = "4"; c.V.pupil.os_l = "4";
    st = c.examStepState("pupil");
    assert.strictEqual(st.cover, "part", "sizes alone must not say RAPD was checked");
    assert.ok(st.missing.includes("RAPD"));
  }
});

test("clearing a prefilled box in an older visit is not an examination", () => {
  const c = load();
  c.V = older(c);
  c.V.sl.od.lids = "";
  assert.strictEqual(cover(c, "slit_lamp"), "none");
});

test("in a new visit a normal word somebody entered is an examination", () => {
  const c = load();
  c.V.sl.od.cornea = "Clear";
  let st = c.examStepState("slit_lamp");
  assert.ok(st.cover === "part" && !st.finding);
  assert.deepStrictEqual([...st.missing], ["rest of OD", "OS"]);
  assert.ok(c.sectionHasEvidence("slit_lamp"), "so it cannot be marked not assessed");
  c.V.mot.versions = "Limited";
  assert.ok(c.examStepState("motility").finding);
  assert.match(c.examStepBrief("motility"), /versions: Limited/);
  for (const p of ["sl.od.lids", "sl.od.conj", "sl.od.cells", "sl.od.flare", "sl.od.ns", "sl.od.c", "sl.od.psc"]) put(c.V, p, c.EXAM_NORMALS[p]);
  assert.deepStrictEqual([...c.examStepState("slit_lamp").missing], ["OS"], "all of them, one by one, is the whole eye");
});

test("confirming one eye normal says so for that eye only, and can be undone", () => {
  const c = load();
  c.sectionMarkNormal("slit_lamp", "od");
  let st = c.examStepState("slit_lamp");
  assert.strictEqual(st.cover, "part");
  assert.deepStrictEqual([...st.missing], ["OS"]);
  c.sectionMarkNormal("slit_lamp", "os");
  st = c.examStepState("slit_lamp");
  assert.ok(st.cover === "full" && st.normal);
  assert.strictEqual(c.sectionStatus(c.V, "slit_lamp"), "normal");
  c.sectionMarkNormal("slit_lamp", "os", true);
  assert.strictEqual(cover(c, "slit_lamp"), "part");
  assert.ok(c.V.sl.od.cornea === "Clear" && c.V.sl.os.cornea === "", "the words are in the boxes of the eye marked normal, and only there");
});

test("one part marked normal writes words only, never a number", () => {
  const c = load();
  c.sectionMarkNormal("fundus", "od");
  assert.ok(c.V.fun.od.mac === "Normal foveal reflex" && c.V.fun.od.cd_v === "", "a cup:disc is measured, not assumed");
});

test("confirming an older visit's words writes nothing into it", () => {
  const c = load();
  c.V = older(c);
  c.V.sl.od.lids = "";
  c.sectionMarkNormal("slit_lamp", "od");
  assert.strictEqual(c.V.sl.od.lids, "");
  c.sectionMarkNormal("slit_lamp", "od", true);
  assert.strictEqual(c.V.sl.od.cornea, "Clear");
  assert.strictEqual(cover(c, "slit_lamp"), "none");
});

test("undo empties what the press wrote and nothing else", () => {
  const c = load();
  c.V.completed = ["fundus"];
  c.stepHasData = (s, v) => s === "fundus" && !!v.fun.od.cd_v;
  c.V.fun.od.disc = "Pink"; c.V.fun.od.mac = "Drusen";
  const press = (s) => c.sectionMarkNormal(s, "", false, c.WNL_TEMPLATES[s]());
  press("fundus"); press("fundus");
  assert.strictEqual(cover(c, "fundus"), "full");
  assert.ok(c.examCanUndo("fundus", "od") && c.examCanUndo("fundus", "os"));
  assert.deepStrictEqual([...c.V.completed], ["fundus"], "listed once");
  c.sectionMarkNormal("fundus", "od", true);
  assert.deepStrictEqual([c.V.fun.od.disc, c.V.fun.od.mac, c.V.fun.od.vessels, c.V.fun.od.cd_v], ["Pink", "Drusen", "", ""], "typed words stay");
  assert.strictEqual(c.V.fun.os.vessels, "Normal A/V ratio", "the other eye keeps its own");
  assert.deepStrictEqual([...c.V.completed], [], "the engine no longer counts the step as done");
  c.sectionMarkNormal("fundus", "os", true);
  assert.deepStrictEqual([c.V.fun.os.vessels, c.V.fun.os.cd_v], ["", ""]);
  assert.deepStrictEqual([...c.examStepState("fundus").missing], ["rest of OD", "OS"]);

  press("pupil");
  c.sectionMarkNormal("pupil", "rapd", true);
  assert.deepStrictEqual([c.V.pupil.rapd, c.V.pupil.notes, c.V.pupil.od_dir], ["", "", "Brisk"], "a note saying 'no RAPD' cannot outlive the RAPD entry");
  c.sectionMarkNormal("pupil", "react", true);
  assert.strictEqual(cover(c, "pupil"), "none");
  assert.deepStrictEqual(Object.keys(c.V.sectionStatus).filter((k) => /^pupil/.test(k)), []);

  press("bv");
  c.sectionMarkNormal("bv", "align", true);
  const by = Object.fromEntries(c.examStepState("bv").blocks.map((b) => [b.id, b.cover]));
  assert.deepStrictEqual([by.align, by.sens, by.verg], ["none", "full", "none"]);
});

test("a box emptied after '✓ Normal' is no longer spoken for", () => {
  const c = load();
  c.sectionMarkNormal("slit_lamp", "", false, c.WNL_TEMPLATES.slit_lamp());
  assert.ok(c.examStepState("slit_lamp").normal);
  c.V.sl.od.cornea = "";
  assert.deepStrictEqual([...c.examStepState("slit_lamp").missing], ["rest of OD"]);
  c.sectionMarkNormal("gonioscopy", "", false, c.WNL_TEMPLATES.gonioscopy());
  c.V.gon.od.s = c.V.gon.os.s = "";
  assert.strictEqual(cover(c, "gonioscopy"), "none");
  assert.strictEqual(c.sectionStatus(c.V, "gonioscopy"), "", "the report must not call it normal");
});

test("'✓ Normal' leaves a trace on every step it is offered for", () => {
  /* It used to leave none on the slit lamp or motility: both read as "no
     record either way" on the report after being marked normal. */
  for (const step of Object.keys(load().WNL_TEMPLATES)) {
    const c = load();
    c.sectionMarkNormal(step, "", false, c.WNL_TEMPLATES[step]());
    assert.strictEqual(cover(c, step), "full", step);
    if (/slit_lamp|motility/.test(step)) assert.strictEqual(c.sectionStatus(c.V, step), "normal", step);
    assert.ok(!c.examStepState(step).finding, step);
    assert.notStrictEqual(c.sectionStatus(c.V, step), "", step);
  }
});

test("'✓ Normal' speaks only for the parts it filled", () => {
  const c = load();
  c.WNL_TEMPLATES.bv(); c.sectionMarkNormal("bv");
  const by = Object.fromEntries(c.examStepState("bv").blocks.map((b) => [b.id, b.cover]));
  assert.strictEqual(by.align, "full");
  assert.strictEqual(by.verg, "none", "nobody measured vergence");
});

test("'✓ Normal' on the fundus leaves the cup:disc ratio to be measured, and says so", () => {
  const c = load();
  c.V.step = "fundus"; c.V.fun.od.cd_v = "0.3";
  c.sectionMarkNormal("fundus", "", false, c.WNL_TEMPLATES.fundus());
  assert.strictEqual(cover(c, "fundus"), "full");
  assert.deepStrictEqual([c.V.fun.od.cd_v, c.V.fun.os.cd_v], ["0.3", ""]);
  assert.match(c.ssBarHtml("fundus"), /C\/D not entered for OS\./);
  assert.ok(!c.examFilledByNormal("fundus"), "a 0.3 somebody typed is a measurement");
  c.V.fun.os.cd_v = "0.4";
  assert.doesNotMatch(c.ssBarHtml("fundus"), /C\/D not entered/);
  assert.ok(c.V.completed.includes("fundus"), "the engine stops suggesting the step");
});

test("a visit saved while '✓ Normal' still wrote numbers says they were not measured", () => {
  const mark = (filled) => Object.assign({ state: "normal", reason: "" }, filled ? { filled } : {});
  /* v1.19.19: the mark lists what it wrote. */
  let c = load();
  c.V = c.visitUpgradeShape(Object.assign(c.blankVisit(), { step: "va", sectionStatus: { va: mark(["va.od_un", "va.os_un"]) } }));
  c.V.va.od_un = c.V.va.os_un = "6/6";
  assert.match(c.ssBarHtml("va"), /not measured/);
  assert.strictEqual(cover(c, "va"), "full");
  assert.ok(c.examCanUndo("va", "dist"));
  c.sectionMarkNormal("va", "dist", true);
  assert.strictEqual(c.V.va.od_un + c.V.va.os_un, "", "and Undo still empties them");
  assert.strictEqual(cover(c, "va"), "none");

  /* Before that: the mark alone. */
  for (const [step, set, over] of [["iop", (v, n) => { v.iop.od = v.iop.os = n; }, "17"], ["fundus", (v, n) => { v.fun.od.cd_v = v.fun.os.cd_v = n; }, "0.4"]]) {
    c = load();
    c.V = older(c, { sectionStatus: { [step]: mark() } });
    set(c.V, step === "iop" ? "15" : "0.3");
    assert.ok(c.examFilledByNormal(step), step);
    assert.strictEqual(cover(c, step), "full", step);
    if (step === "fundus") { c.sectionMarkNormal(step, "", false, c.WNL_TEMPLATES[step]()); assert.ok(c.examFilledByNormal(step), "pressing again does not make it a measurement"); }
    set(c.V, over);
    assert.ok(!c.examFilledByNormal(step), step + ": typed over");
  }
});


/* ── A reopened past visit ─────────────────────────────────────── */

test("a visit from an older build, reopened, shows only what it really held", () => {
  const c = load();
  c.V = c.visitUpgradeShape({ cc: "Blurred vision", iop: { od: "16", os: "17" }, completed: ["iop", "slit_lamp", "fundus"] });
  assert.strictEqual(c.V.sl.od.cornea, "", "opening the visit adds the missing section, with nothing in it");
  assert.strictEqual(cover(c, "chief_complaint"), "full");
  assert.strictEqual(cover(c, "iop"), "full");
  for (const s of EXAM.filter((x) => x !== "iop")) assert.strictEqual(cover(c, s), "none", s + ": the old tick list is not evidence");
});

test("opening an older visit changes no word in it, and marks it as one that began filled", () => {
  const c = load();
  const v = older(c, { cc: "Follow-up" });
  assert.strictEqual(v.boxes_start_empty, false);
  for (const p of Object.keys(c.EXAM_NORMALS)) assert.strictEqual(at(v, p), c.EXAM_NORMALS[p], p);
  assert.strictEqual(c.visitUpgradeShape(c.blankVisit()).boxes_start_empty, true);
});

test("a reopened visit with findings saved as plain text still shows them", () => {
  const c = load();
  c.V = c.visitUpgradeShape({ sl: { findings: ["Hypopyon"] } });
  const st = c.examStepState("slit_lamp");
  assert.ok(st.finding);
  assert.strictEqual(st.cover, "part", "a finding with no eye does not say which eye was examined");
});

test("a damaged or partial visit never throws", () => {
  const c = load();
  for (const v of [{}, { sl: null, fun: null }, { sectionStatus: null }, { carried: null, hxM: null }, { rx: "x", bv: [] }]) {
    c.V = v;
    for (const s of c.STEPS) { c.examStepState(s.id); c.examStepBrief(s.id); }
  }
});


/* ── The other two ways a step used to look done ───────────────── */

test("history copied from the last visit reads as copied until confirmed", () => {
  const c = load();
  const prev = c.blankVisit();
  prev.hxM.dm = true; prev.hxM.medications = "Metformin";
  c.carryForward(c.V, prev);
  assert.strictEqual(cover(c, "hx_medical"), "carried");
  assert.match(c.ssLine(c.examStepState("hx_medical"), "hx_medical"), /^[^\n]+\nFrom last visit, not confirmed$/,
    "the list says what was copied as well as that it was");
  c.confirmCarried("hxM", "dm"); c.confirmCarried("hxM", "medications");
  assert.strictEqual(cover(c, "hx_medical"), "full");
});

test("the engine's suggestions are not a diagnosis anyone made", () => {
  const c = load();
  c.V.dxList = [{ n: "Dry eye disease", prob: 0.6 }];
  assert.strictEqual(cover(c, "diagnosis"), "none");
  c.V.final_dx = "Dry eye disease";
  assert.strictEqual(cover(c, "diagnosis"), "full");
});

test("coding follows the diagnoses that were chosen", () => {
  const c = load();
  c.V.dxList = [{ n: "Dry eye disease", prob: 0.6, icd: "H04.123" }];
  assert.strictEqual(cover(c, "coding"), "view", "nothing chosen, nothing to code");
  c.V.dx_items = [{ id: "a", text: "Dry eye disease", role: "dx", icd: "H04.123" }, { id: "b", text: "Blepharitis", role: "ddx" }];
  c.V.final_dx = "Dry eye disease";
  assert.strictEqual(cover(c, "coding"), "none", "a suggested code is not an accepted one");
  c.V.dx_items[0].code = "H04.123";
  assert.strictEqual(cover(c, "coding"), "part");
  c.V.dx_items[1].code = "H01.00";
  assert.strictEqual(cover(c, "coding"), "full");
});

test("a history step can say it was asked and there was nothing", () => {
  const c = load();
  c.sectionMarkNormal("hx_ocular");
  const st = c.examStepState("hx_ocular");
  assert.ok(st.cover === "full" && st.normal);
  assert.strictEqual(c.ssWords(st, "hx_ocular"), "Asked, nothing to report");
});


/* ── What was recorded ─────────────────────────────────────────── */

test("one eye is part of an examination, and the missing eye is named", () => {
  for (const [step, set] of [["iop", (v) => { v.iop.od = "16"; }], ["va", (v) => { v.va.od_un = "6/9"; }], ["gonioscopy", (v) => { v.gon.od.s = "3"; }]]) {
    const c = load();
    set(c.V);
    const st = c.examStepState(step);
    assert.strictEqual(st.cover, "part", step);
    assert.deepStrictEqual([...st.missing], ["OS"], step);
  }
});

test("findings are told apart from an ordinary entry, with no new cut-offs", () => {
  const c = load();
  c.V.iop.od = "42"; c.V.iop.os = "16";
  assert.ok(!c.examStepState("iop").finding, "judging a number is the engine's job, not the mark's");
  c.V.pupil.rapd = "OD";
  assert.ok(c.examStepState("pupil").finding);
  c.V.fun.od.mac = "Full thickness hole";
  assert.ok(c.examStepState("fundus").finding);
  c.V.sl.od.cornea = "Clear, compact";
  assert.ok(!c.examStepState("slit_lamp").finding, "other normal words are not a finding");
});

test("'Not tested' chosen from a list is not an examination", () => {
  const c = load();
  c.V.neuro.cv.status = "Not tested";
  c.V.bv.bagolini = "Not done";
  assert.strictEqual(cover(c, "neuro"), "none");
  assert.strictEqual(cover(c, "bv"), "none");
});

test("any entry outranks a 'not assessed' flag, not only the fields stepHasData knows", () => {
  const c = load();
  c.sectionStatusSet("slit_lamp", "not_done", "Patient declined");
  assert.strictEqual(cover(c, "slit_lamp"), "skipped");
  c.V.sl.od.cornea = "Ulcer 2 mm";
  assert.strictEqual(cover(c, "slit_lamp"), "part");
  assert.strictEqual(c.sectionStatus(c.V, "slit_lamp"), "abnormal");
});

test("the report says which sections were only partly assessed", () => {
  const c = load();
  c.V.iop.od = "16";
  const h = c.sectionStatusReportBlock(c.V);
  assert.ok(/1 of 12 sections assessed \(1 in part\)/.test(h), h);
  assert.ok(/IOP[^<]*not recorded: OS/.test(h), h);
});

test("in a practice case nothing shows until the student examines", () => {
  const c = load();
  c.SIM = { active: true, theCase: {}, revealed: {} };
  assert.strictEqual(cover(c, "slit_lamp"), "none");
  assert.ok(!/Confirm normal/.test(c.ssBadgeHtml(c.examStepState("slit_lamp").blocks[0], "slit_lamp")));
  c.SIM.revealed.slit_lamp = true;
  assert.strictEqual(cover(c, "slit_lamp"), "full");
});


/* ── On screen ─────────────────────────────────────────────────── */

test("every state has its own words and its own shape, not only a colour", () => {
  const c = load();
  const covers = ["full", "part", "skipped", "carried", "none"];
  const words = covers.map((x) => c.ssWords({ cover: x }, "iop"));
  assert.strictEqual(new Set(words).size, covers.length, words.join(" | "));
  const css = read("css/entopic.css");
  for (const x of covers) assert.ok(new RegExp("\\.ss-m-" + x + "(::after)?\\s*\\{").test(css), "no shape for " + x);
});

test("the step list shows each state in words, and escapes what was typed", () => {
  const c = load();
  c.V.step = "iop"; c.V.iop.od = "16"; c.V.iop.os = "18";
  c.V.final_dx = '<img src=x onerror="alert(1)">';
  c.renderSidebar();
  const h = c.els.sidebarEl.innerHTML;
  assert.ok(/OD 16, OS 18 mmHg/.test(h), "the reading itself, so the step need not be opened");
  assert.ok(/aria-current="step"/.test(h));
  assert.ok(!/<img/.test(h) && !/<img/.test(c.els.mstepEl.innerHTML));
});

test("an alert stays on its step after the step is finished", () => {
  const c = load();
  c.V.iop.od = "44"; c.V.iop.os = "16";
  c.V.alerts = [{ m: "IOP 44 OD", l: "urgent" }];
  c.renderSidebar();
  assert.strictEqual(cover(c, "iop"), "full");
  assert.ok(/class="sb-alert"/.test(c.els.sidebarEl.innerHTML));
  assert.ok(/has an urgent alert/.test(c.els.sidebarEl.innerHTML));
});

test("only an urgent alert is solid red in the step list; a reminder is an outline", () => {
  const c = load();
  c.V.alerts = [{ m: "Diabetic patient — dilated fundus examination indicated", l: "warn" }];
  c.renderSidebar();
  assert.ok(/class="sb-alert soft"/.test(c.els.sidebarEl.innerHTML));
  assert.ok(!/class="sb-alert"/.test(c.els.sidebarEl.innerHTML));
  c.V.alerts.push({ m: "Swollen optic disc", l: "urgent" });
  c.renderSidebar();
  assert.ok(/class="sb-alert"/.test(c.els.sidebarEl.innerHTML), "the urgent one wins on the same step");
});

test("a change that only redraws the step list also updates the open page's marks", () => {
  /* Voice typing fills the complaint and calls renderSidebar() alone. The list
     said "recorded" while the page's own bar still said "Not recorded". */
  const c = load();
  let drawn = 0;
  c.sectionUiDecorate = () => { drawn++; };
  c.V.step = "chief_complaint";
  c.els.mainEl = { _ssStep: "chief_complaint" };
  c.renderSidebar();
  assert.strictEqual(drawn, 1);
  /* nav() draws the list first: the old page must not get the new step's marks. */
  c.V.step = "iop";
  c.renderSidebar();
  assert.strictEqual(drawn, 1);
});

test("a suggested step that was examined is shown as examined, never hidden", () => {
  const c = load();
  c.V.nudges = [{ m: "Slit lamp exam", t: "slit_lamp" }];
  const row = () => /<div class="nudge".*?<\/div>/.exec((c.renderSidebar(), c.els.sidebarEl.innerHTML))[0];
  assert.ok(!/already examined/.test(row()));
  c.sectionMarkNormal("slit_lamp", "od");
  assert.ok(!/already examined/.test(row()), "one eye is not the step");
  c.sectionMarkNormal("slit_lamp", "os");
  assert.ok(/Slit lamp exam.*already examined/.test(row()));
});

test("every part points at a heading that is really on its page", () => {
  /* Renaming a heading would silently drop its mark. */
  const c = load();
  const src = read("js/ui-pages.js") + read("js/ui-pages-2.js") + read("js/smart-intake.js");
  const heads = [...src.matchAll(/<div class="dv"><span>([^<]*)/g)].map((m) => m[1].replace(/&amp;/g, "&").trim());
  for (const step of Object.keys(c.EXAM_BLOCKS)) {
    for (const b of c.EXAM_BLOCKS[step]) {
      if (!b.at || /^O[DS]$/.test(b.at)) continue;
      const ok = b.at[0] === "#" ? src.includes('"' + b.at.slice(1) + '"') : heads.some((x) => x.startsWith(b.at));
      assert.ok(ok, step + "/" + b.id + ": no heading '" + b.at + "'");
    }
  }
});

test("every field a mark reads exists in the visit", () => {
  const c = load();
  const missing = [];
  for (const step of Object.keys(c.EXAM_BLOCKS)) for (const b of c.EXAM_BLOCKS[step]) {
    for (const p of [...b.od, ...b.os, ...b.any, ...(b.list ? [b.list] : [])]) {
      if (p !== "dx_items" && p.split(".").reduce((o, k) => (o == null ? undefined : o[k]), c.V) === undefined) missing.push(p);
    }
  }
  assert.deepStrictEqual(missing, []);
});

test("the diagnostic engine never reads the marks", () => {
  for (const f of ["js/engine.js", "js/engine-inputs.js", "js/engine-evidence.js"]) {
    assert.ok(!/examStepState|examField|sectionMarkNormal/.test(read(f)), f);
  }
});
