/* ═══════════════════════════════════════════════════════════════ */
/* ONE PATIENT'S DICTATION NEVER REACHES THE NEXT (after v1.19.111)  */
/*                                                                  */
/* After the voice demo, New Patient's step 2 showed the last       */
/* patient's words, and "Undo filling" wrote that patient's whole   */
/* complaint into the new record. Dictation state was page-wide.    */
/* Each test below fails on v1.19.111 (7912f84).                    */
/* ═══════════════════════════════════════════════════════════════ */
"use strict";
const test = require("node:test");
const assert = require("node:assert");
const fs = require("fs");
const path = require("path");
const vm = require("vm");
const { createEngine } = require("../tools/lib/load-engine");
const ROOT = path.resolve(__dirname, "..");
const src = (f) => fs.readFileSync(path.join(ROOT, f), "utf8");
/* The voice demo's own consultation (js/ui-a11y.js). */
const A = "what brings you here today my right eye vision became blurry suddenly two days back and I am seeing black threads and cobwebs moving in front I am 52 years old " +
  "any flashes of light no flashes any pain no pain do you have sugar yes I have sugar for eight years taking metformin 500 twice daily and BP tablet amlodipine " +
  "any allergies no allergies anyone in the family with eye problems my father had glaucoma I work as a school teacher";

function setup() {
  const eng = createEngine(), ctx = eng.context, els = {}, made = [];
  function El(id) { this.id = id; this.value = ""; this.innerHTML = ""; this.className = ""; }
  El.prototype.insertAdjacentHTML = function (w, html) { const m = /id="([^"]+)"/.exec(html); if (m) els[m[1]] = new El(m[1]); };
  El.prototype.dispatchEvent = function () { this.dispatched = (this.dispatched || 0) + 1; };
  els.ccTA = new El("ccTA"); els.hxNotes = new El("hxNotes"); els.examNoteTA = new El("examNoteTA");
  function FakeRec() { made.push(this); }
  FakeRec.prototype.start = function () {}; FakeRec.prototype.stop = function () { const me = this; if (me.onend) me.onend(); }; FakeRec.prototype.abort = function () {};
  ctx.window = { webkitSpeechRecognition: FakeRec, Event: function (t) { this.type = t; } };
  ctx.navigator = { userAgent: "Mozilla/5.0 (X11) Chrome/131", language: "en-IN", onLine: true };
  ctx.location = { protocol: "https:", hostname: "example.org" };
  ctx.document = { getElementById: (id) => els[id] || null, querySelectorAll: () => [] };
  ctx.setTimeout = setTimeout; ctx.clearTimeout = clearTimeout;
  ctx.renderMain = () => {}; ctx.renderAdvisory = () => {}; ctx.renderSidebar = () => {}; ctx.doSave = () => {}; ctx.toast = () => {};
  ctx.llmAvailable = () => false;
  vm.runInContext("V = blankVisit(); CV = 'visit-A';", ctx);
  for (const f of ["js/speech.js", "js/smart-intake.js", "js/speech-words.js", "js/speech-record.js", "js/claude.js", "js/exam-note.js"])
    vm.runInContext(src(f), ctx, { filename: f });
  const run = (c) => vm.runInContext(c, ctx);
  /* A dictation for the open visit, through the Voice button, as in the demo. */
  const dictate = (words, box) => {
    run('togVoice(' + JSON.stringify(box || "ccTA") + ')');
    const rec = made[made.length - 1], r = [{ transcript: words }]; r.isFinal = true;
    rec.onresult({ resultIndex: 0, results: [r] });
    return rec;
  };
  /* Another patient or visit opens, the way each path leaves V and CV. */
  const otherVisit = (how) => run({
    newPatient: "V = blankVisit(); CV = 'visit-B';", openPatient: "V = blankVisit(); CV = 'visit-C';",
    followUp: "V = blankVisit(); CV = 'visit-D';", continueVisit: "V = JSON.parse(JSON.stringify(blankVisit())); CV = 'visit-E';",
    signOut: "V = {}; CV = null;", lock: "V = {}; CV = null;", guestToAccount: "V = {}; CV = null;"
  }[how]);
  return { ctx, els, made, run, dictate, otherVisit };
}
const PATHS = ["newPatient", "openPatient", "followUp", "continueVisit", "signOut", "lock", "guestToAccount"];

test("the last patient's words do not show under the next patient's complaint box", () => {
  for (const how of PATHS) {
    const b = setup();
    b.dictate(A); b.run("speechStop()");
    assert.match(b.run('speechStatusHtml("ccTA")'), /threads|Filled|Sorted/i, "shown for its own visit");
    assert.ok(b.run("!!_sttLastFill"), "there is something to undo");
    b.otherVisit(how);
    assert.doesNotMatch(b.run('speechStatusHtml("ccTA")'), /threads|sugar|Filled|Sorted|Undo filling/i, how);
  }
});
test("Undo filling does nothing to another patient's record", () => {
  for (const how of PATHS) {
    const b = setup();
    b.dictate(A); b.run("speechStop()");
    b.otherVisit(how);
    b.run("V.cc = V.cc || ''; V.symptoms = V.symptoms || ['redness']; speechUndoFill();");
    assert.doesNotMatch(String(b.run("V.cc")), /threads|sugar|blurry/i, how);
  }
});
test("a recording still running when the patient changes is not written into the next record", () => {
  for (const how of ["newPatient", "openPatient", "followUp"]) {
    const b = setup();
    const rec = b.dictate(A);
    b.otherVisit(how);
    try { b.run("if (typeof speechForgetVisit === 'function') speechForgetVisit();"); } catch (e) {}
    b.run("speechStop()");
    if (rec.onend) rec.onend();
    assert.doesNotMatch(String(b.run("V.cc")), /threads|sugar|blurry/i, how);
    assert.ok(!(b.run("V.symptoms") || []).length, how);
  }
});
test("dictation into any other box is not written into the next patient's box", () => {
  const b = setup();
  const rec = b.dictate("both eyes itchy for a week", "hxNotes");
  b.otherVisit("newPatient");
  b.els.hxNotes.value = "";
  b.run("speechStop()");
  assert.strictEqual(b.els.hxNotes.value, "");
  assert.ok(!b.els.hxNotes.dispatched);
});
test("a late AI sorting reply never writes into another patient's record", async () => {
  const b = setup();
  let resolve;
  b.run("CLOUD_CONFIG = { url: 'https://x.example', anonKey: 'k' };");
  b.ctx.fetch = () => new Promise(() => {});
  b.ctx.speechAIFetch = () => new Promise((r) => { resolve = r; });
  b.dictate(A); b.run("speechStop()");
  assert.ok(resolve, "the AI sorting was asked");
  b.otherVisit("newPatient");
  resolve({ ok: true, result: { sections: { complaint: ["blurry right eye"], medical: ["diabetic eight years"] }, symptoms: ["floaters", "redness"],
    foldarq: { L: "OD" }, chief_complaint: "Blurred right eye", documented_hpi: "Sudden blur OD", age_said: 52 } });
  await new Promise((r) => setTimeout(r, 20));
  assert.deepStrictEqual(Array.from(b.run("V.symptoms") || []), []);
  assert.strictEqual(String(b.run("V.cc_doc_ai || ''")), "");
  assert.strictEqual(String(b.run("(V.foldarq && V.foldarq.L) || ''")), "");
  assert.doesNotMatch(b.run('speechStatusHtml("ccTA")'), /Sorted with AI/);
});
test("a Sarvam piece written out late never joins the next dictation", async () => {
  const b = setup();
  let resolve;
  b.run("CLOUD_CONFIG = { url: 'https://x.example', anonKey: 'k' }; SREC.ready = true;");
  b.ctx.fetch = () => new Promise((r) => { resolve = r; });
  b.ctx.Blob = function () { this.size = 2000; this.type = "audio/webm"; };
  b.run("SREC.active = true; SREC.target = 'ccTA'; SREC.seq = 1; SREC.next = 0; SREC.texts = {}; SREC.inFlight = 0; srecSend(0, new Blob(), 0);");
  b.otherVisit("newPatient");
  b.run("if (typeof speechForgetVisit === 'function') speechForgetVisit();");
  /* The next patient's dictation starts afresh, as srecStart does. */
  b.run("_sttRawBuffer = ''; SREC.active = true; SREC.target = 'ccTA'; SREC.seq = 1; SREC.next = 0; SREC.texts = {}; SREC.inFlight = 0; if (SREC.gen !== undefined) SREC.gen++;");
  resolve({ json: () => ({ ok: true, text: "the last patient's words" }) });
  await new Promise((r) => setTimeout(r, 20));
  assert.doesNotMatch(String(b.run("_sttRawBuffer")), /last patient/);
});
test("the exam-notes box never shows or writes another patient's notes", () => {
  const b = setup();
  b.run("EXAM_NOTE_OPEN = true;");
  b.els.examNoteTA.value = "IOP 34/16. Disc cupped 0.8 RE.";
  b.run("examNoteRun();");
  b.otherVisit("newPatient");
  assert.doesNotMatch(b.run("examNoteToolHtml()"), /IOP 34/);
  b.run("examNoteConfirm(false);");
  assert.ok(!/34/.test(JSON.stringify(b.run("V.iop || {}"))));
  assert.ok(!(b.run("V.exam_note_put") || []).length);
});
test("every way the patient or visit changes clears what was dictated", () => {
  const app = src("js/app.js"), chart = src("js/ui-chart.js"), store = src("js/storage.js");
  const body = (s, name) => (new RegExp("function " + name + "\\([^)]*\\) \\{[^]*?\\n\\}").exec(s) || [""])[0];
  for (const [s, name] of [[app, "openExam"], [app, "showHomePage"], [app, "doLogout"], [chart, "openChart"], [store, "_deletePatientNow"]])
    assert.match(body(s, name), /speechForgetVisit\(\)/, name);
});
