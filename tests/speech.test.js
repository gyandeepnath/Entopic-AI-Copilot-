/* ═══════════════════════════════════════════════════════════════ */
/* VOICE TYPING AND AUTO-FILL (v1.14.0)                             */
/*                                                                  */
/* Pins what the rebuilt js/speech.js promises: recognition starts  */
/* inside the tap, words are never doubled on a phone, the box only */
/* ever holds real words (added after what was typed), the last     */
/* words are kept when Stop is tapped mid-sentence, every failure   */
/* is said in plain words, and the words fill only the boxes that   */
/* are still empty, with an exact Undo.                             */
/* ═══════════════════════════════════════════════════════════════ */
"use strict";

const test = require("node:test");
const assert = require("node:assert");
const fs = require("fs");
const path = require("path");
const vm = require("vm");
const { createEngine } = require("../tools/lib/load-engine");

const SRC = fs.readFileSync(path.resolve(__dirname, "..", "js", "speech.js"), "utf8");
const plain = (x) => JSON.parse(JSON.stringify(x));

/* A fake browser: one text box, a status line, and a recognizer we drive. */
function setup(opts) {
  opts = opts || {};
  const eng = createEngine();
  const ctx = eng.context;
  const els = {};
  const made = [];
  function El(id) { this.id = id; this.value = ""; this.innerHTML = ""; this.className = ""; }
  El.prototype.insertAdjacentHTML = function (where, html) {
    const m = /id="([^"]+)"/.exec(html); if (m) els[m[1]] = new El(m[1]);
  };
  El.prototype.dispatchEvent = function () { this.dispatched = true; };
  els.ccTA = new El("ccTA");
  els.ccTA.value = opts.typed || "";
  function FakeRec() { this.started = false; made.push(this); }
  FakeRec.prototype.start = function () { if (opts.startThrows) throw new Error(opts.startThrows); this.started = true; };
  FakeRec.prototype.stop = function () { this.stopped = true; };
  FakeRec.prototype.abort = function () { this.aborted = true; };
  ctx.window = opts.noSpeech ? {} : { webkitSpeechRecognition: FakeRec };
  ctx.navigator = { userAgent: opts.android ? "Mozilla/5.0 (Linux; Android 14) Chrome/131" : "Mozilla/5.0 (X11) Chrome/131", language: "en-IN" };
  ctx.location = { protocol: "https:", hostname: "example.org" };
  ctx.document = { getElementById: (id) => els[id] || null, querySelectorAll: () => [] };
  ctx.setTimeout = setTimeout; ctx.clearTimeout = clearTimeout;
  ctx.renderMain = () => {}; ctx.renderAdvisory = () => {}; ctx.renderSidebar = () => {};
  ctx.llmAvailable = () => false;
  vm.runInContext("V = blankVisit();", ctx);
  vm.runInContext(SRC, ctx, { filename: "speech.js" });
  const run = (code) => vm.runInContext(code, ctx);
  /* Deliver a result list to the newest recognizer: [["words", final?], …] */
  const say = (list) => {
    const rec = made[made.length - 1];
    const results = list.map(([t, fin]) => { const r = [{ transcript: t }]; r.isFinal = !!fin; return r; });
    rec.onresult({ resultIndex: 0, results });
  };
  return { ctx, els, made, run, say, last: () => made[made.length - 1] };
}

test("recognition starts inside the tap, with no microphone prompt first", () => {
  const b = setup();
  b.run('togVoice("ccTA")');
  assert.strictEqual(b.made.length, 1);
  assert.ok(b.last().started, "started synchronously in the click");
  assert.strictEqual(b.last().lang, "en-IN");
  assert.ok(!/getUserMedia/.test(SRC.replace(/\/\*[\s\S]*?\*\//g, "")), "no separate microphone request before recognition");
});

test("the box never holds a placeholder, and typed words are kept", () => {
  const b = setup({ typed: "Red eye" });
  b.run('V.cc = "Red eye"; togVoice("ccTA")');
  assert.strictEqual(b.els.ccTA.value, "Red eye", "nothing like [Recording] is written into the box");
  b.say([["painful for two days", true]]);
  assert.strictEqual(b.els.ccTA.value, "Red eye, painful for two days");
});

test("on a phone, each phrase is taken once and the recognizer restarts after it", () => {
  const b = setup({ android: true });
  b.run('togVoice("ccTA")');
  assert.strictEqual(b.last().continuous, false);
  b.say([["blurred vision", true]]);
  b.last().onend();
  assert.strictEqual(b.made.length, 2, "restarted for the next phrase");
  b.say([["in the right eye", true]]);
  b.last().onend();
  b.run("speechStop()");
  return new Promise((r) => setTimeout(r, 1600)).then(() => {
    assert.strictEqual(b.run("V.cc"), "Blurred vision in the right eye");
  });
});

test("words still being heard when Stop is tapped are kept", () => {
  const b = setup();
  b.run('togVoice("ccTA")');
  b.say([["flashes and floaters", false]]);
  b.run("speechStop()");
  b.last().onend();
  assert.strictEqual(b.run("V.cc"), "Flashes and floaters");
  assert.ok(b.run("V.symptoms").includes("photopsia") || b.run("V.symptoms").includes("floaters"));
});

test("speaking fills the empty boxes the words describe", () => {
  const b = setup();
  const x = plain(b.run('speechExtract("My right eye suddenly became red and painful two days ago and it is getting worse, no itching")'));
  assert.ok(x.symptoms.includes("redness"));
  assert.ok(x.symptoms.includes("pain"));
  assert.ok(!x.symptoms.includes("itching_dominant"), "a denied symptom is not ticked");
  assert.strictEqual(x.onset, "acute");
  assert.strictEqual(x.duration, "days");
  assert.strictEqual(x.course, "worsening");
  assert.strictEqual(x.side, "OD");
  assert.strictEqual(plain(b.run('speechExtract("both eyes gradually blurry for 3 months")')).side, "OU");
  assert.strictEqual(plain(b.run('speechExtract("since yesterday")')).duration, "days");
});

test("what a clinician already chose is never changed, and Undo takes back only what was filled", () => {
  const b = setup();
  b.run('V.temporal = { onset: "gradual", duration: "", course: "" }; V.symptoms = ["blur"]; V.foldarq.L = "OS";');
  b.run('togVoice("ccTA")');
  b.say([["sudden pain in the right eye for 3 days", true]]);
  b.run("speechStop()"); b.last().onend();
  assert.strictEqual(b.run("V.temporal.onset"), "gradual", "the clinician's onset stays");
  assert.strictEqual(b.run("V.temporal.duration"), "days");
  assert.strictEqual(b.run("V.foldarq.L"), "OS", "the clinician's eye stays");
  assert.ok(b.run("V.symptoms").includes("pain"));
  assert.match(b.els.vbLive_ccTA.innerHTML, /Filled from your words/);
  assert.match(b.els.vbLive_ccTA.innerHTML, /Undo filling/);
  b.run("speechUndoFill()");
  assert.deepStrictEqual(plain(b.run("V.symptoms")), ["blur"]);
  assert.strictEqual(b.run("V.temporal.duration"), "");
  assert.strictEqual(b.run("V.temporal.onset"), "gradual");
  assert.match(b.run("V.cc"), /sudden pain/i, "the words stay in the box");
});

test("every failure is said in plain words under the box", () => {
  const blocked = setup();
  blocked.run('togVoice("ccTA")');
  blocked.last().onerror({ error: "not-allowed" });
  assert.match(blocked.els.vbLive_ccTA.innerHTML, /microphone is blocked/i);
  assert.strictEqual(blocked.run("_sttActive"), false);

  const none = setup({ noSpeech: true });
  none.run('togVoice("ccTA")');
  assert.match(none.els.vbLive_ccTA.innerHTML, /not available in this browser/i);
  assert.match(none.els.vbLive_ccTA.innerHTML, /keyboard/);

  const silent = setup();
  silent.run('togVoice("ccTA")');
  silent.run("speechStop()"); silent.last().onend();
  assert.match(silent.els.vbLive_ccTA.innerHTML, /Nothing was heard/);
  assert.strictEqual(silent.run("V.cc"), "", "an empty dictation leaves the box as it was");
});

test("the complaint page keeps the status line through a repaint", () => {
  const src = fs.readFileSync(path.resolve(__dirname, "..", "js", "ui-pages.js"), "utf8");
  assert.ok(/speechStatusHtml\("ccTA"\)/.test(src));
});

/* ── Organising a spoken history (offline) ── */

function dictate(b, words) {
  b.run('V = blankVisit(); _sttBase = ""; _sttTarget = "ccTA";');
  b.ctx._w = words;
  b.run('finishSpeechInput("ccTA", _w)');
}

test("a dictated history is split into its sections and each goes to its own step", () => {
  const b = setup();
  dictate(b, "patient is a 58 year old man with blurred vision in the right eye for 3 months getting worse he is diabetic for 10 years and has high blood pressure taking metformin and amlodipine no known drug allergies mother had glaucoma he wears glasses for reading and had cataract surgery in the left eye two years ago works as a driver and smokes");
  assert.strictEqual(b.run("V.cc"), "Patient is a 58 year old man with blurred vision in the right eye for 3 months getting worse",
    "only the complaint stays in the complaint box, in the speaker's words");
  assert.match(b.run("V.hxM.conditions"), /diabetic for 10 years and has high blood pressure/);
  assert.strictEqual(b.run("V.hxM.dm"), true);
  assert.strictEqual(b.run("V.hxM.htn"), true);
  assert.match(b.run("V.hxM.medications"), /metformin and amlodipine/);
  assert.match(b.run("V.hxM.allergies"), /No known drug allergies/);
  assert.match(b.run("V.hxF.details"), /Mother had glaucoma/);
  assert.strictEqual(b.run("V.hxF.glaucoma"), true);
  assert.match(b.run("V.hxO.surgeries"), /cataract surgery in the left eye/);
  assert.match(b.run("V.hxO.conditions"), /wears glasses for reading/);
  assert.strictEqual(b.run("V.hxS.occupation"), "Driver");
  assert.strictEqual(b.run("V.hxS.smoking"), "Current");
  assert.strictEqual(b.run("V.temporal.duration"), "months", "an age is not a duration");
  assert.strictEqual(b.run("V.foldarq.L"), "OD");
  assert.match(b.els.vbLive_ccTA.innerHTML, /Medical history: He is diabetic/);
  assert.match(b.run("V.cc_dictation"), /works as a driver and smokes/, "the whole dictation is kept as said");
});

test("a conversation's questions are taken off and a bare no is kept as a no", () => {
  const b = setup();
  dictate(b, "what brings you here my left eye is paining since two days any history of diabetes yes I have sugar for five years are you on any medicines yes metformin any allergy no any family history of glaucoma no");
  assert.strictEqual(b.run("V.cc"), "My left eye is paining since two days");
  assert.strictEqual(b.run("V.hxM.dm"), true);
  assert.strictEqual(b.run("V.hxM.medications"), "Metformin");
  assert.strictEqual(b.run("V.hxM.allergies"), "No allergy");
  assert.strictEqual(b.run("V.hxF.glaucoma"), false, "a family history denied is not ticked");
  assert.match(b.run("V.hxF.details"), /No family history of glaucoma/);
});

test("a denial is never ticked, and history already written is added to, not replaced", () => {
  const b = setup();
  b.run('V = blankVisit(); V.hxM.conditions = "Asthma since childhood"; _sttBase = ""; _sttTarget = "ccTA";');
  b.ctx._w = "she has itching and redness in both eyes for one week she is not diabetic and has no blood pressure her mother has cataract";
  b.run('finishSpeechInput("ccTA", _w)');
  assert.strictEqual(b.run("V.hxM.dm"), false);
  assert.strictEqual(b.run("V.hxM.htn"), false);
  assert.match(b.run("V.hxM.conditions"), /^Asthma since childhood; She is not diabetic/);
  b.run("speechUndoFill()");
  assert.strictEqual(b.run("V.hxM.conditions"), "Asthma since childhood", "Undo puts history back as it was");
  assert.match(b.run("V.cc"), /her mother has cataract/i, "and puts the whole dictation back in the box");
});
