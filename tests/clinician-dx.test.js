/* ═══════════════════════════════════════════════════════════════ */
/* WHAT THE CLINICIAN CHOSE IS WHAT GOES OUT                        */
/*                                                                  */
/* Founder report, 2026-12-21: conditions Entopic had only          */
/* suggested, and nobody had chosen, were printed on the            */
/* Examination Report. These pin the rule from both sides: nothing  */
/* unchosen reaches a document, and nothing the clinician wrote is  */
/* lost, on new visits and on ones saved by older builds.           */
/*                                                                  */
/* The REAL engine runs, so the suggestions are real ones.          */
/* ═══════════════════════════════════════════════════════════════ */
"use strict";

const test = require("node:test");
const assert = require("node:assert");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");
const { createEngine } = require("../tools/lib/load-engine");

const FILES = ["js/dom-escape.js", "js/section-status.js", "js/ui-section-status.js", "js/clinician-dx.js",
  "js/clinical-record.js", "js/visit-history.js", "js/analytics.js", "js/ui-pages-2.js", "js/ui-report.js", "js/ui-chart.js"];

function setup() {
  const eng = createEngine();
  const ctx = eng.context;
  const els = {};
  ctx.document = { getElementById: (id) => els[id] || null, body: { classList: { add() {}, remove() {} } } };
  ctx.window = ctx;
  ctx.alert = () => {};
  ctx.renderMain = () => {}; ctx.renderSidebar = () => {}; ctx.nav = () => {}; ctx.markDone = () => {};
  ctx.__visits = [];
  vm.runInContext("function getPatientVisits(p) { return __visits; } function loadVisits() { return __visits; }" +
    "var CU = { name: 'Dr Test', cred: 'B.Optom', clinic: 'Test Clinic' }, CP = 'p1', CV = 'now';", ctx);
  FILES.forEach((f) => vm.runInContext(fs.readFileSync(path.resolve(__dirname, "..", f), "utf8"), ctx, { filename: f }));
  vm.runInContext("function esc(s) { return escHtml(s); } function escH(s) { return escHtml(s); }", ctx);
  const run = (code) => vm.runInContext(code, ctx);
  return { eng, ctx, els, run };
}
/* An angle-closure picture: eight suggestions, seven of them urgent. */
function angleClosure(b) {
  b.eng.runCase({ cc: "severe eye pain", symptoms: ["pain_severe", "halos", "vomiting", "reduced_vision"], iop: { od: "48", os: "16" } },
    { first_name: "Asha", last_name: "Rao", age: "61", sex: "Female" });
  return b.run("V.dxList.map(function (d) { return d.n; })");
}
/* What is printed: the screen-only parts taken out. */
const text = (h) => h.replace(/<button[\s\S]*?<\/button>/g, "").replace(/<[^>]+>/g, " ").replace(/\s+/g, " ");
const printed = (b) => { const h = b.run("pgRpt()"); return text(h.slice(h.indexOf('id="reportContent"'), h.indexOf('class="btn-g no-print"'))); };
const letter = (b) => {
  b.els.reportContent = { style: {} };
  b.run('V.plan.ref_to = REFERRAL_TARGETS[0]; V.plan.ref_urgency = REFERRAL_URGENCIES[0]; generateReferralLetter();');
  return b.run("V.plan.ref_letter");
};

test("nothing chosen: no suggestion is printed on the report or in the letter, and both say so", () => {
  const b = setup();
  const names = angleClosure(b);
  assert.ok(names.length >= 5, "the engine did suggest conditions");
  const rpt = printed(b), let_ = letter(b);
  names.forEach((n) => {
    assert.ok(rpt.indexOf(n) < 0, n + " was only suggested but is on the report");
    assert.ok(let_.indexOf(n) < 0, n + " was only suggested but is in the letter");
  });
  assert.match(rpt, /No diagnosis recorded/);
  assert.match(let_, /Clinical impression: no diagnosis recorded/);
  assert.strictEqual(b.run("V.dxList.length"), names.length, "the suggestions stay stored with the visit");
  assert.ok(b.run("V.engine_provenance.shown_top.length") > 0, "and so does what was shown, for research");
});

test("some chosen: only those are printed, each under its own heading", () => {
  const b = setup();
  const names = angleClosure(b);
  b.run('dxChoose(V.dxList[0].n, "dx"); dxChoose(V.dxList[2].n, "ddx");');
  const rpt = printed(b), let_ = letter(b);
  for (const t of [rpt, let_]) {
    assert.ok(t.indexOf(names[0]) >= 0 && t.indexOf(names[2]) >= 0, "both choices are there");
    names.filter((n, i) => i !== 0 && i !== 2).forEach((n) => assert.ok(t.indexOf(n) < 0, n + " was not chosen"));
    assert.ok(t.indexOf(names[0]) < t.indexOf("Differential diagnosis") && t.indexOf("Differential diagnosis") < t.lastIndexOf(names[2]),
      "the differential is not presented as the diagnosis");
  }
  assert.strictEqual(b.run("V.final_dx"), names[0], "the one-line field holds the diagnosis only");
});

test("edited wording is what prints, with the eye, and stays linked to the suggestion", () => {
  const b = setup();
  const names = angleClosure(b);
  b.run('dxChoose(V.dxList[0].n, "dx"); var _id = dxChosen(V)[0].id; dxField(_id, "text", "Acute primary angle closure"); dxField(_id, "eye", "OD", true);');
  const rpt = printed(b);
  assert.match(rpt, /Acute primary angle closure \(OD\)/);
  assert.ok(rpt.indexOf(names[0]) < 0, "the suggestion's own wording is gone");
  assert.strictEqual(b.run("V.final_dx"), "Acute primary angle closure (OD)");
  assert.strictEqual(b.run("dxUrgentLeftOut(V).some(function (d) { return d.n === V.dxList[0].n; })"), false,
    "a reworded choice still counts as in the report");
  b.run("runDiagnosticEngine()");
  assert.match(printed(b), /Acute primary angle closure \(OD\)/, "running the engine again changes nothing the clinician wrote");
});

test("a deleted choice leaves every document, is kept on the visit, and can be put back", () => {
  const b = setup();
  const names = angleClosure(b);
  b.run('dxChoose(V.dxList[0].n, "dx"); dxPut(V, "dx", "Cataract, both eyes", null); dxRemove(dxChosen(V)[0].id);');
  assert.ok(printed(b).indexOf(names[0]) < 0);
  assert.match(printed(b), /Cataract, both eyes/);
  assert.ok(letter(b).indexOf(names[0]) < 0);
  assert.strictEqual(b.run("V.dx_removed.length"), 1);
  assert.match(b.run("dxChoiceCard()"), /Deleted: .*Put back/);
  b.run("dxRestore(V.dx_removed[0].id)");
  assert.ok(printed(b).indexOf(names[0]) >= 0);
  assert.strictEqual(b.run("V.dx_removed.length"), 0);
});

test("a visit saved before this: suggestions stay suggestions, and a typed diagnosis is kept word for word", () => {
  const b = setup();
  const names = angleClosure(b);
  b.run("delete V.dx_items; delete V.dx_removed; V.final_dx = '';");
  names.forEach((n) => assert.ok(printed(b).indexOf(n) < 0, "opening an old visit must not choose " + n));
  assert.match(printed(b), /No diagnosis recorded/);

  b.run("V.final_dx = 'APACG OD; refer today'; visitUpgradeShape(V);");
  assert.match(printed(b), /APACG OD; refer today/);
  assert.match(letter(b), /Clinical impression: APACG OD; refer today/);
  b.run('dxChoose(V.dxList[1].n, "ddx")');
  assert.match(printed(b), /APACG OD; refer today/, "adding to an old visit does not lose what was typed");
  assert.strictEqual(b.run("V.final_dx"), "APACG OD; refer today");
});

test("an older build that edits the diagnosis is believed over the list", () => {
  const b = setup();
  angleClosure(b);
  b.run('dxChoose(V.dxList[0].n, "dx"); V.final_dx = "Changed on the other device";');
  assert.deepStrictEqual([...b.run("dxDiagnoses(V).map(dxItemText)")], ["Changed on the other device"]);
  b.run('V.final_dx = "";');
  assert.strictEqual(b.run("dxDiagnoses(V).length"), 0);
});

test("damaged or hostile stored choices neither crash nor reach the page as markup", () => {
  const b = setup();
  b.eng.runCase({ symptoms: ["dryness"] }, { first_name: "X" });
  b.run('V.dx_items = [null, 7, "x", [], { text: "" }, { text: "<img src=x onerror=alert(1)>", role: "zzz", eye: "<b>", id: "a\');alert(1)//" }]; V.final_dx = "<img src=x onerror=alert(1)>";');
  assert.strictEqual(b.run("dxChosen(V).length"), 1);
  for (const page of ["pgRpt()", "pgDx()", "pgCode()", "pgPlan()"]) {
    const h = b.run(page);
    assert.ok(!/<img src=x/.test(h), page + " let markup through");
    assert.ok(!/\('a'\);alert/.test(h), page + " let an id break out of its handler");
  }
});

/* ── Urgent signs ── */

test("an urgent suggestion left out of the report stays on the screen, with no way to dismiss it", () => {
  const b = setup();
  const names = angleClosure(b);
  const strip = () => b.run("dxUrgentStrip()");
  assert.match(strip(), /no-print/, "on the screen, not on paper");
  assert.ok(strip().indexOf(names[0]) >= 0 && strip().indexOf("IOP critically elevated") >= 0);
  assert.ok(b.run("pgRpt()").indexOf(strip()) >= 0, "the Report step carries it");
  b.run('dxChoose(V.dxList[0].n, "dx")');
  assert.ok(strip().indexOf("not in this report: " + names[0]) < 0, "a chosen one is no longer listed as left out");
  assert.ok(strip().indexOf("IOP critically elevated") >= 0, "the alert itself still shows whatever is chosen");
  assert.match(b.run("pgDx()"), /alert-box urgent/, "and on the Diagnosis step");
});

test("typed text counts as a suggestion only when it names it as the diagnosis", () => {
  const b = setup();
  const n = angleClosure(b)[0];
  b.ctx.__n = n;
  const covers = (t) => { b.ctx.__t = t; b.run("V.dx_items = []; V.final_dx = __t"); return !!b.run("dxChoiceFor(V, __n)"); };
  assert.ok(covers(n + " OD") && covers("Dry eye; " + n.toLowerCase()));
  assert.ok(!covers("No " + n) && !covers("Rule out " + n), "ruling a condition out is not diagnosing it");
});

/* ── Plan items ── */

test("plan items can be added, edited, deleted and put back, and an old free-text plan is kept", () => {
  const b = setup();
  b.eng.runCase({}, { first_name: "X" });
  b.run('V.plan.mgmt = "Start lubricants four times a day\\n• Warm compress + lid hygiene"');
  assert.deepStrictEqual([...b.run("planItems(V)")], ["Start lubricants four times a day", "Warm compress + lid hygiene"]);
  assert.ok(/^Start lubricants/.test(b.run("V.plan.mgmt")), "reading an old plan does not rewrite it");
  b.run('planToggle("UV protection"); planEdit(0, "Lubricants six times a day"); planRemove(1);');
  assert.deepStrictEqual([...b.run("planItems(V)")], ["Lubricants six times a day", "UV protection"]);
  b.run("planUndo()");
  assert.deepStrictEqual([...b.run("planItems(V)")], ["Lubricants six times a day", "Warm compress + lid hygiene", "UV protection"]);
  b.run('planToggle("UV protection")');
  assert.ok(!/UV protection/.test(printed(b)), "tapping a chosen item again takes it out");
  assert.match(printed(b), /Lubricants six times a day/);
});

/* ── Codes ── */

test("a code prints only when the clinician puts it on a chosen diagnosis", () => {
  const b = setup();
  angleClosure(b);
  b.run('dxChoose(V.dxList[0].n, "dx")');
  const code = b.run("V.dxList[0].icd");
  assert.ok(code, "the suggestion has a code");
  assert.ok(printed(b).indexOf(code) < 0, "a suggested code is not the clinician's");
  b.run("dxUseCode(dxChosen(V)[0].id)");
  assert.ok(printed(b).indexOf("[" + code + "]") >= 0);
});

/* ── The chart and the next visit ── */

function threeVisits(b) {
  const visit = (id, date, over) => {
    b.eng.runCase(over, { first_name: "Asha", last_name: "Rao", age: "61" });
    b.ctx.__visits.unshift({ id, patient_id: "p1", status: "completed", date, authored_by: "Dr Test", data: b.ctx.V });
  };
  visit("v1", "2025-06-10T09:00:00Z", { final_dx: "Ocular hypertension", iop: { od: "24", os: "23" }, va: { od_bva: "6/6", os_bva: "6/6" } });
  visit("v2", "2026-05-02T09:00:00Z", { iop: { od: "22", os: "21" } });
  visit("v3", "2026-11-03T09:00:00Z", {
    cc: "pain and haloes", symptoms: ["pain_severe", "halos", "vomiting"], iop: { od: "48", os: "16" }, va: { od_bva: "6/18", os_bva: "6/6" },
    hxM: { allergies: "Sulfa drugs", htn: true, medications: "Amlodipine" },
    dx_items: [{ id: "a", text: "Acute primary angle closure", role: "dx", eye: "OD", src: "own" }], final_dx: "Acute primary angle closure (OD)",
    plan: { mgmt: "• Same-day referral", followup: "1 week", ref_to: "Glaucoma specialist", ref_urgency: "Emergency (same day)" },
    sectionStatus: { gonioscopy: { state: "not_done", reason: "Deferred to next visit" } }
  });
  b.run("V = blankVisit(); P = { id: 'p1', first_name: 'Asha', last_name: 'Rao', age: '61', orders: [{ id: 'o1', status: 'ordered', items: [{ code: 'OTHER' }] }] };");
}

test("the next-visit summary picks what matters, compares the numbers, and holds no suggestion", () => {
  const b = setup();
  threeVisits(b);
  const s = b.run("nextVisitSummary(__visits, P, { now: Date.parse('2026-12-21T09:00:00Z') })");
  assert.deepStrictEqual([...s.diagnoses], ["Acute primary angle closure (OD)"]);
  assert.deepStrictEqual([...s.earlier.map((e) => e.text)], ["Ocular hypertension"], "earlier diagnoses, and nothing for the visit without one");
  assert.strictEqual(s.days, 48);
  assert.strictEqual(s.due.overdue, true);
  assert.strictEqual(s.allergies, "Sulfa drugs");
  assert.deepStrictEqual([...s.conditions], ["Hypertension"]);
  assert.strictEqual(s.not_done[0].reason, "Deferred to next visit");
  const iop = s.numbers.find((r) => /IOP/.test(r.label));
  assert.deepStrictEqual([...iop.cells.map((c) => c && c.od)], ["48", "22", "24"], "newest first");
  const va = s.numbers.find((r) => /Best corrected/.test(r.label));
  assert.strictEqual(va.cells[1], null, "a value not measured is a gap, never a zero or a guess");

  const card = b.run("nextVisitCard(nextVisitSummary(__visits, P))");
  b.ctx.__late = new Date(2026, 10, 4, 7, 0).getTime();
  b.ctx.__visits[0].date = new Date(2026, 10, 3, 22, 0).toISOString();
  assert.match(b.run("nextVisitCard(nextVisitSummary(__visits, P, { now: __late }))"), /, yesterday/, "a visit last night, seen this morning");
  const paper = text(card.replace(/<div class="alert-box urgent no-print">[\s\S]*?<\/div><\/div>/, ""));
  b.run("__visits[0].data.dxList.map(function (d) { return d.n; })").forEach((n) =>
    assert.ok(paper.indexOf(n) < 0, n + " was only suggested but prints on the summary"));
  assert.match(card, /Urgent alert at that visit/, "that an urgent alert was raised is shown on the screen");
  assert.match(card, /Open that visit/);
});

test("with no earlier visit there is no summary, and the open visit is never summarised as the last", () => {
  const b = setup();
  assert.strictEqual(b.run("nextVisitSummary([], {})"), null);
  threeVisits(b);
  assert.strictEqual(b.run("nextVisitSummary(__visits, P, { openId: 'v3' }).id"), "v2");
  assert.strictEqual(b.run("nextVisitSummary([{ id: 'x', status: 'completed', archived: true, date: '2020-01-01' }], P)"), null,
    "an archived visit has no data to summarise");
});

test("the chart, the past visit and the full record name the clinician's diagnosis and keep suggestions apart", () => {
  const b = setup();
  threeVisits(b);
  const v2 = "__visits[1]", v3 = "__visits[0]";
  assert.match(text(b.run("visitDigest(" + v2 + ")")), /Diagnosis: No diagnosis recorded/);
  assert.match(text(b.run("visitDigest(" + v3 + ")")), /Diagnosis: Acute primary angle closure \(OD\)/);
  assert.match(text(b.run("visitDigest({ archived: true, date: '2020-01-01' })")), /In the archive file/);
  b.run("var __g = JSON.parse(JSON.stringify(" + v2 + ")); __g.data.gon.od.s = 'Open (SS)'; __g.data.gon.os.s = 'Open (SS)';");
  assert.match(text(b.run("visitDigest(__g)")), /Recorded: [^\n]*gonioscopy/, "an examined gonioscopy is listed (v1.19.92)");
  b.run("__g.data.sl.od.ns = '0'; __g.data.sl.os.ns = '0'; __g.data.sl.od.cells = '0'; __g.data.sl.os.cells = '0';");
  assert.match(text(b.run("visitDigest(__g)")), /Recorded: [^\n]*slit-lamp/, "a slit lamp with grades only is listed (v1.19.94)");
  const full = b.run("fullVisitHTML(" + v3 + ")");
  assert.ok(full.indexOf("What Entopic suggested (not the diagnosis)") > full.indexOf("Acute primary angle closure"),
    "everything is still there, closed and named for what it is");
  const S = b.run("recVisitSections(" + v3 + ")");
  assert.strictEqual(S.find((x) => /Suggested by Entopic/.test(x.label)).flag, "engine");
  assert.strictEqual(S.find((x) => /Clinician's diagnosis/.test(x.label)).value, "Acute primary angle closure (OD)");
});

test("the last visit's diagnosis is offered at the next one, and never carried in by itself", () => {
  const b = setup();
  threeVisits(b);
  assert.strictEqual(b.run("dxChosen(V).length"), 0);
  assert.match(b.run("dxChoiceCard()"), /＋ Acute primary angle closure \(OD\)/);
  b.run("dxReuse('Acute primary angle closure', 'OD')");
  assert.strictEqual(b.run("V.final_dx"), "Acute primary angle closure (OD)");
});

test("a diagnosis or plan item typed but never added is kept when the step is left", () => {
  const b = setup();
  angleClosure(b);
  /* The box redraws with the words still in it, and they are not in the report yet. */
  b.run("dxTyped('dx', 'Dry eye disease <OU>'); dxTyped('plan', 'Lubricant four times a day')");
  assert.match(b.run("dxChoiceCard()"), /id="dxOwn"[^>]*value="Dry eye disease &lt;OU&gt;"/);
  assert.match(b.run("planItemsCard()"), /id="planOwn"[^>]*value="Lubricant four times a day"/);
  assert.strictEqual(b.run("dxChosen(V).length"), 0);
  /* Leaving the step adds them, once, as Enter would. */
  b.run("dxKeepTyped(); dxKeepTyped()");
  assert.deepStrictEqual(JSON.parse(b.run("JSON.stringify([dxDiagnoses(V).map(dxItemText), planItems(V)])")),
    [["Dry eye disease <OU>"], ["Lubricant four times a day"]]);
  assert.doesNotMatch(b.run("dxChoiceCard()"), /id="dxOwn"[^>]*value="Dry/);
  /* Words already chosen as a differential do not turn into a diagnosis. */
  b.run("dxPut(V, 'ddx', 'Episcleritis', null); dxTyped('dx', 'episcleritis'); dxKeepTyped()");
  assert.strictEqual(b.run("dxDifferentials(V).length"), 1);
  /* Never carried to another patient. */
  b.run("dxTyped('dx', 'Left behind'); CV = 'other'; V = { plan: {} }; dxKeepTyped()");
  assert.strictEqual(b.run("dxChosen(V).length"), 0);
  const app = fs.readFileSync(path.resolve(__dirname, "../js/app.js"), "utf8");
  assert.match(app.slice(app.indexOf("function nav(stepId)")), /dxKeepTyped\(\);[^\n]*\n\s*markDone\(V\.step\)/, "going to another step");
  assert.match(app.slice(app.indexOf("function goHome()")), /^[^}]*dxKeepTyped\(\);\s*\n\s*doSave\(\)/, "going home, before the save");
});

test("no document reads the engine's list", () => {
  /* The fault was one line in js/ui-report.js. A document that reads dxList
     again brings it back, so the file may not mention it in code. */
  const src = fs.readFileSync(path.resolve(__dirname, "..", "js/ui-report.js"), "utf8").replace(/\/\*[\s\S]*?\*\//g, "");
  assert.ok(!/dxList/.test(src));
});

test("corneal thickness is printed wherever it was entered", () => {
  const b = setup();
  angleClosure(b);
  assert.ok(!/Corneal thickness/.test(printed(b)), "no row when it was not measured");
  b.run('V.iop.od_cct = "542"; V.iop.os_cct = "538";');
  assert.match(printed(b), /Corneal thickness 542 µm 538 µm/, "from the IOP step");
  b.run('V.inv.pachymetry_od = "550";');
  assert.match(printed(b), /Corneal thickness 550 µm 538 µm/, "an investigation's own value wins");
});

test("the letter never states an urgency nobody chose", () => {
  const b = setup();
  angleClosure(b);
  b.els.reportContent = { style: {} };
  b.run('V.plan.ref_to = REFERRAL_TARGETS[0]; V.plan.ref_urgency = ""; generateReferralLetter();');
  assert.match(b.run("V.plan.ref_letter"), /Urgency: not stated/);
  assert.ok(!/Routine/.test(b.run("V.plan.ref_letter")), "it used to say Routine beside a pressure of 48");
  assert.match(letter(b), new RegExp("Urgency: " + b.run("REFERRAL_URGENCIES[0]").replace(/[()]/g, "\\$&")));
});

test("the complaint is not printed twice, and an asked or ticked history still is", () => {
  const b = setup();
  angleClosure(b);
  const NOTE = "HPI: Presents with eye pain.\nAllergies: Sulfa.";
  b.ctx.speechDocNote = () => NOTE;
  b.run('V.cc = "Pain in the right eye"; V.symptoms = []; V.sym_yes = []; V.sym_denied = [];');
  assert.ok(!/HPI:/.test(printed(b)), "only the complaint box behind it: the same sentence again");
  assert.match(printed(b), /Allergies: Sulfa/, "the rest of the history stays");
  b.run('V.symptoms = ["halos"];');
  assert.match(printed(b), /HPI: Presents with eye pain/);
  b.run('V.symptoms = []; V.cc_doc = "HPI: My own words."; V.cc_doc_edited = true;');
  assert.match(printed(b), /My own words/, "what the clinician edited is never dropped");
});

/* ── Ticked and typed history (2026-12-22) ── */

function history(b) {
  ["js/smart-intake.js", "js/reasoning-views.js"].forEach((f) =>
    vm.runInContext(fs.readFileSync(path.resolve(__dirname, "..", f), "utf8"), b.ctx, { filename: f }));
  angleClosure(b);
  b.run('V.hxM.dm = true; V.hxM.eczema = true; V.hxO.flags = ["uveitis", "cl_soft", "cl_wear"]; V.hxF.glaucoma = true; V.hxM.allergies = "Sulfa drugs"; V.hxO.medications = "Timolol";');
}

test("a condition that was only ticked is printed on the report, the letter, the note, the chart and the summary", () => {
  const b = setup();
  history(b);
  const want = [/Medical history: Diabetes Mellitus; Eczema/, /Ocular history: Soft contact lenses; Uveitis/, /Family history: Glaucoma/, /Allergies: Sulfa drugs/, /Eye medicines: Timolol/];
  want.forEach((re) => assert.match(printed(b), re, "report"));
  want.forEach((re) => assert.match(letter(b), re, "letter"));
  b.run('V.cc = "";');
  want.forEach((re) => assert.match(letter(b), re, "a letter with no complaint typed"));
  want.forEach((re) => assert.match(b.run("stateToNoteText(buildExamState())"), re, "SOAP note"));
  b.run("__visits = [{ id: 'v9', patient_id: 'p1', status: 'completed', date: '2026-12-01T09:00:00Z', data: V }];");
  want.forEach((re) => assert.match(text(b.run("fullVisitHTML(__visits[0])")), re, "chart"));
  const s = b.run("nextVisitSummary(__visits, P)");
  assert.deepStrictEqual([...s.conditions], ["Diabetes Mellitus", "Eczema / Dermatitis"]);
  assert.match(text(b.run("nextVisitCard(nextVisitSummary(__visits, P))")), /Eye history: Soft contact lenses, Uveitis/);
  assert.deepStrictEqual([...s.medicines], ["Timolol"]);
});

test("a tick the typed history already says is printed once, unless that text also says no to something", () => {
  const b = setup();
  const med = (t) => b.run("V = blankVisit(); V.hxM.dm = true; V.hxM.htn = true; V.hxM.conditions = " + JSON.stringify(t) + "; historyParts(V).medical");
  assert.deepStrictEqual([...med("Type 2 diabetes for 8 years.")], ["Hypertension", "Type 2 diabetes for 8 years"]);
  assert.deepStrictEqual([...med("No diabetes")], ["Diabetes Mellitus", "Hypertension", "No diabetes"], "a contradiction is shown, not hidden");
  assert.deepStrictEqual([...b.run("historyLines(blankVisit())")], [], "nothing recorded, nothing printed");
});

test("an allergy entered after the write-up was made is printed, and an edited write-up keeps its words", () => {
  const b = setup();
  history(b);
  b.run('V.cc_dictation = "eye pain"; V.cc_doc = "HPI: Presents with eye pain.";');
  assert.match(printed(b), /Allergies: Sulfa drugs/, "the write-up was kept from the complaint step");
  b.run('V.cc_doc = "HPI: My own words.\\nAllergies: Penicillin.\\nMedical history: known diabetic."; V.cc_doc_edited = true;');
  const p = printed(b);
  assert.match(p, /My own words/);
  assert.match(p, /Allergies: Penicillin\.[\s\S]*Allergies: Sulfa drugs/, "an allergy is never left out for a line that names another");
  assert.ok(!/Diabetes Mellitus/.test(p), "the clinician's own line stands");
  assert.match(p, /Family history: Glaucoma/, "a line the write-up has not got is added");
});

test("history copied from the last visit says so until it is confirmed; a teaching case holds none", () => {
  const b = setup();
  history(b);
  b.run('V.carried = { "hxM.dm": true, "hxM.allergies": true };');
  assert.match(printed(b), /Medical history: Diabetes Mellitus; Eczema \/ Dermatitis \(copied from the last visit, not confirmed\)/);
  assert.match(printed(b), /Family history: Glaucoma\./);
  b.run('confirmCarried("hxM", "dm"); confirmCarried("hxM", "allergies");');
  assert.ok(!/copied from the last visit/.test(printed(b)));
  assert.ok(b.run("buildExamState().subjective.history").length > 0);
  assert.strictEqual(b.run("deidentifyState(buildExamState()).subjective.history"), undefined, "typed history can name people");
});

test("report dates name the month, so no reader can swap day and month", () => {
  const b = setup();
  b.ctx.__visits = [{ id: "now", date: "2026-06-05T09:00:00Z", data: {} }];
  assert.match(b.run("rptExamDate()"), /Jun/);
  assert.match(b.run("rptExamDate()"), /2026/);
});

test("a visit with no refraction can be completed", () => {
  const b = setup();
  angleClosure(b);
  assert.match(b.run("pgRxP()"), /No refraction has been recorded[\s\S]*onclick="completeVisit\(\)"/);
});

test("an exam left open on an earlier day can be completed from the chart; today's and an empty one are left alone", () => {
  const b = setup();
  const now = "Date.parse('2026-12-21T09:00:00Z')";
  b.run("__visits = [{ id: 'a', status: 'in_progress', date: '2026-12-01T09:00:00Z', data: Object.assign(blankVisit(), { cc: 'Red eye' }) }]");
  assert.strictEqual(b.run("_leftOpenVisit(" + now + ").id"), "a");
  assert.match(b.run("leftOpenCard(_leftOpenVisit(" + now + "))"), /was not completed[\s\S]*completeLeftOpen\(\)[\s\S]*continueInProgress\(\)/);
  b.run("__visits[0].date = '2026-12-21T08:00:00Z'");
  assert.strictEqual(b.run("_leftOpenVisit(" + now + ")"), null, "today's exam is simply the one in progress");
  b.run("__visits = [{ id: 'a', status: 'in_progress', date: '2026-12-01T09:00:00Z', data: blankVisit() }]");
  assert.strictEqual(b.run("_leftOpenVisit(" + now + ")"), null, "an exam with nothing in it");
});

test("founder ask 2026-12-25: the add box offers the conditions Entopic knows, and a pick carries its code", () => {
  const { run } = setup();
  run("V = blankVisit();");
  const list = run("dxKbListHtml()");
  assert.match(list, /<datalist id="dxKbList">/);
  assert.ok((list.match(/<option /g) || []).length >= 800, "every condition is offered");
  const m = run("JSON.stringify(dxKbMatch('primary open angle glaucoma (poag)'))");
  assert.ok(JSON.parse(m).icd, "a picked name carries the condition's code");
  assert.strictEqual(run("dxKbMatch('my own words')"), null);
  run("dxPut(V, 'dx', 'Primary Open Angle Glaucoma (POAG)', dxKbMatch('Primary Open Angle Glaucoma (POAG)'))");
  const it = JSON.parse(run("JSON.stringify(dxChosen(V)[0])"));
  assert.strictEqual(it.src, "own");
  assert.ok(it.icd);
});
