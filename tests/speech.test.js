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
  vm.runInContext(fs.readFileSync(path.resolve(__dirname, "..", "js", "smart-intake.js"), "utf8"), ctx, { filename: "smart-intake.js" });
  vm.runInContext(fs.readFileSync(path.resolve(__dirname, "..", "js", "visit-history.js"), "utf8"), ctx, { filename: "visit-history.js" });
  vm.runInContext(fs.readFileSync(path.resolve(__dirname, "..", "js", "speech-words.js"), "utf8"), ctx, { filename: "speech-words.js" });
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

test("on a phone, one recognizer runs through pauses and Android's repeats are merged away", () => {
  const b = setup({ android: true });
  b.run('togVoice("ccTA")');
  assert.strictEqual(b.last().continuous, true, "no restart, so no tone, after every phrase");
  assert.match(b.els.vbLive_ccTA.innerHTML, /after the tone/);
  /* Android sends a phrase again, and again with more words. */
  b.say([["blurred vision", true], ["blurred vision", true], ["blurred vision in the right eye", true], ["since two days", true]]);
  assert.strictEqual(b.els.ccTA.value, "Blurred vision in the right eye since two days");
  b.last().onend();
  assert.strictEqual(b.made.length, 2, "restarted after the phone ended the run");
  /* The next run repeats the end of the last one. */
  b.say([["since two days and it is painful", true]]);
  b.run("speechStop()"); b.last().onend();
  assert.strictEqual(b.run("V.cc"), "Blurred vision in the right eye since two days and it is painful");
});

test("words a phone never confirmed are kept when it ends the run", () => {
  const b = setup({ android: true });
  b.run('togVoice("ccTA")');
  b.say([["black spots floating", false]]);
  b.last().onend();
  assert.strictEqual(b.made.length, 2);
  b.say([["in front of the eye", true]]);
  b.run("speechStop()"); b.last().onend();
  assert.strictEqual(b.run("V.cc"), "Black spots floating in front of the eye");
});

test("a dropped connection is retried quietly before it is reported", async () => {
  const b = setup({ android: true });
  b.run('togVoice("ccTA")');
  b.say([["red eye", true]]);
  b.last().onerror({ error: "network" }); b.last().onend();
  assert.strictEqual(b.run("_sttActive"), true, "still listening");
  await new Promise((r) => setTimeout(r, 500));
  assert.strictEqual(b.made.length, 2, "restarted after a short wait");
  for (let i = 0; i < 3; i++) {
    const n = b.made.length;
    b.last().onerror({ error: "network" }); if (b.run("_sttActive")) { b.last().onend(); await new Promise((r) => setTimeout(r, 1300)); assert.strictEqual(b.made.length, n + 1); }
  }
  assert.strictEqual(b.run("_sttActive"), false, "gives up after three retries");
  assert.match(b.els.vbLive_ccTA.innerHTML, /could not reach its voice service, even after trying again/);
  assert.match(b.run("V.cc"), /Red eye/, "the words heard are kept");
});

test("a phone without Assamese carries on in Bengali", async () => {
  const b = setup({ android: true });
  b.run('localStorage = { getItem: () => "as-IN", setItem() {}, removeItem() {} }');
  b.run('togVoice("ccTA")');
  assert.strictEqual(b.last().lang, "as-IN");
  b.last().onerror({ error: "language-not-supported" }); b.last().onend();
  await new Promise((r) => setTimeout(r, 100));
  assert.strictEqual(b.last().lang, "bn-IN");
  assert.match(b.els.vbLive_ccTA.innerHTML, /cannot take Assamese, so it is listening in Bengali/);
});

test("an app's own browser is caught before the tap, and offline is said plainly", () => {
  const b = setup();
  b.run('navigator.userAgent = "Mozilla/5.0 (Linux; Android 14; wv) AppleWebKit/537.36 Chrome/131 Mobile Safari/537.36 WhatsApp"');
  b.run('togVoice("ccTA")');
  assert.strictEqual(b.made.length, 0);
  assert.match(b.els.vbLive_ccTA.innerHTML, /does not work inside another app&#39;s browser\. Open Entopic in Chrome/);
  const o = setup({ android: true });
  o.run("navigator.onLine = false");
  o.run('togVoice("ccTA")');
  assert.strictEqual(o.made.length, 0);
  assert.match(o.els.vbLive_ccTA.innerHTML, /You&#39;re offline/);
});

test("three quiet runs in a row end the dictation instead of chiming on", () => {
  const b = setup({ android: true });
  b.run('togVoice("ccTA")');
  b.say([["itching", true]]); b.last().onend();
  for (let i = 0; i < 3; i++) { b.last().onerror({ error: "no-speech" }); if (b.run("_sttActive")) b.last().onend(); }
  assert.strictEqual(b.run("_sttActive"), false);
  b.last().onend();
  assert.strictEqual(b.run("V.cc"), "Itching");
});

test("speechMergeFinal joins overlaps once and keeps real repeats apart", () => {
  const b = setup();
  assert.strictEqual(b.run('speechMergeFinal("pain in the right eye", "the right eye since morning")'), "pain in the right eye since morning");
  assert.strictEqual(b.run('speechMergeFinal("red eye", "red eye with pain")'), "red eye with pain");
  assert.strictEqual(b.run('speechMergeFinal("right eye red", "left eye red")'), "right eye red left eye red");
  assert.strictEqual(b.run('speechMergeFinal("आँख लाल है", "आँख लाल है")'), "आँख लाल है");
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
  b.run('V = blankVisit(); _sttBase = ""; _sttTarget = "ccTA"; _sttVisit = speechVisitNow();');
  b.ctx._w = words;
  b.run('finishSpeechInput("ccTA", _w)');
}

test("a dictated history is split into its sections and each goes to its own step", () => {
  const b = setup();
  dictate(b, "patient is a 58 year old man with blurred vision in the right eye for 3 months getting worse he is diabetic for 10 years and has high blood pressure taking metformin and amlodipine no known drug allergies mother had glaucoma he wears glasses for reading and had cataract surgery in the left eye two years ago works as a driver and smokes");
  assert.strictEqual(b.run("V.cc"), "Patient is a 58 year old man with blurred vision in the right eye for 3 months getting worse",
    "only the complaint stays in the complaint box, in the speaker's words");
  assert.match(b.run("V.hxM.conditions"), /^Diabetes mellitus for 10 years; hypertension/, "written up in clinical terms");
  assert.strictEqual(b.run("V.hxM.dm"), true);
  assert.strictEqual(b.run("V.hxM.htn"), true);
  assert.match(b.run("V.hxM.medications"), /^Metformin; Amlodipine/);
  assert.match(b.run("V.hxM.allergies"), /No known drug allergies/);
  assert.strictEqual(b.run("V.hxF.details"), "Glaucoma (in mother)");
  assert.strictEqual(b.run("V.hxF.glaucoma"), true);
  assert.match(b.run("V.hxO.surgeries"), /^Cataract surgery in the left eye \(OS\) 2 years ago/);
  assert.match(b.run("V.hxO.conditions"), /wears glasses for reading/);
  assert.strictEqual(b.run("V.hxS.occupation"), "Driver");
  assert.strictEqual(b.run("V.hxS.smoking"), "Current");
  assert.strictEqual(b.run("V.temporal.duration"), "months", "an age is not a duration");
  assert.strictEqual(b.run("V.foldarq.L"), "OD");
  assert.match(b.els.vbLive_ccTA.innerHTML, /Medical history: He is diabetic/);
  assert.match(b.run("V.cc_dictation"), /works as a driver and smokes/, "the whole dictation is kept as said");
});

test("a medicine said before \"no allergies\" is never filed as an allergy, in all four languages", () => {
  /* Found on the live app 2026-12-21: "taking metformin for sugar, no
     allergies" put metformin under Allergies, because the comma did not
     split the sentence and an allergy word anywhere claimed the whole piece. */
  for (const words of [
    "taking metformin for sugar, no allergies",
    "शुगर के लिए मेटफॉर्मिन ले रहे हैं, कोई एलर्जी नहीं",
    "সুগারের জন্য মেটফরমিন খাচ্ছেন, কোনো অ্যালার্জি নেই",
    "চুগাৰৰ বাবে মেটফৰমিন খাই আছে, কোনো এলাৰ্জি নাই"
  ]) {
    const b = setup();
    dictate(b, words);
    assert.strictEqual(b.run("V.hxM.allergies"), "No known allergies", words);
    assert.match(b.run("V.hxM.medications"), /metformin|মেটফ|मेटफ/i, words + ": the medicine goes to Medicines");
    assert.strictEqual(b.run("V.hxM.dm"), true, words + ": medicine for sugar says diabetes");
  }
  for (const [words, meds, allergy] of [
    ["he is taking metformin and has no allergy", "Metformin", "No known allergies"],
    ["on metformin, allergic to penicillin", "Metformin", "Allergic to penicillin"],
    ["taking timolol drops, allergy to sulfa drugs", "Timolol drops", "Allergy to sulfa drugs"]
  ]) {
    const b = setup();
    dictate(b, words);
    assert.strictEqual(b.run("V.hxM.medications"), meds, words);
    assert.strictEqual(b.run("V.hxM.allergies"), allergy, words);
  }
});

test("a conversation's questions are taken off and a bare no is kept as a no", () => {
  const b = setup();
  dictate(b, "what brings you here my left eye is paining since two days any history of diabetes yes I have sugar for five years are you on any medicines yes metformin any allergy no any family history of glaucoma no");
  assert.strictEqual(b.run("V.cc"), "My left eye is paining since two days");
  assert.strictEqual(b.run("V.hxM.dm"), true);
  assert.strictEqual(b.run("V.hxM.medications"), "Metformin");
  assert.strictEqual(b.run("V.hxM.allergies"), "No known allergies");
  assert.strictEqual(b.run("V.hxF.glaucoma"), false, "a family history denied is not ticked");
  assert.match(b.run("V.hxF.details"), /No family history of glaucoma/);
});

test("a denial is never ticked, and history already written is added to, not replaced", () => {
  const b = setup();
  b.run('V = blankVisit(); V.hxM.conditions = "Asthma since childhood"; _sttBase = ""; _sttTarget = "ccTA"; _sttVisit = speechVisitNow();');
  b.ctx._w = "she has itching and redness in both eyes for one week she is not diabetic and has no blood pressure her mother has cataract";
  b.run('finishSpeechInput("ccTA", _w)');
  assert.strictEqual(b.run("V.hxM.dm"), false);
  assert.strictEqual(b.run("V.hxM.htn"), false);
  assert.match(b.run("V.hxM.conditions"), /^Asthma since childhood; No diabetes mellitus; no hypertension/);
  b.run("speechUndoFill()");
  assert.strictEqual(b.run("V.hxM.conditions"), "Asthma since childhood", "Undo puts history back as it was");
  assert.match(b.run("V.cc"), /her mother has cataract/i, "and puts the whole dictation back in the box");
});

/* ── AI organiser (Entopic's server) ── */
const CLAUDE_SRC = fs.readFileSync(path.resolve(__dirname, "..", "js", "claude.js"), "utf8");
function aiSetup(answer) {
  const b = setup();
  vm.runInContext(CLAUDE_SRC, b.ctx, { filename: "claude.js" });
  const calls = [];
  b.ctx.CLOUD_CONFIG = { url: "https://srv.example.supabase.co", anonKey: "anon-key-public-value" };
  b.ctx.llmScrubPII = (t) => String(t).replace(/Priya/g, "[patient]");
  b.ctx.usageInstallId = () => "abcdefghijklmnop1234";
  b.ctx.fetch = (url, init) => {
    calls.push({ url, init, body: JSON.parse(init.body) });
    return Promise.resolve({ json: () => Promise.resolve(typeof answer === "function" ? answer() : answer) });
  };
  return { b, calls };
}
const tick = () => new Promise((r) => setTimeout(r, 0));
const AI_RESULT = {
  chief_complaint: "Blurred distance vision in the right eye for two months",
  sections: {
    complaint: ["Blurred distance vision in the right eye for two months"],
    ocular: ["Wears glasses for distance"],
    medical: ["Diabetes for ten years", "No high blood pressure"],
    medications: ["Metformin 500 mg twice daily"],
    allergies: ["No known drug allergies"],
    family: ["Mother has glaucoma"],
    social: ["Works as a driver", "Does not smoke"]
  },
  symptoms: ["blur_distance", "retinal_detachment_now", 5],
  foldarq: { F: "", O: "Gradual", L: "Right eye", D: "Two months", A: "", R: "", S: "", X: "no" }
};

test("the AI sorting goes to Entopic's server with names removed, and replaces the offline history", async () => {
  const { b, calls } = aiSetup({ ok: true, result: AI_RESULT });
  b.run('V = blankVisit(); _sttBase = ""; _sttTarget = "ccTA"; _sttVisit = speechVisitNow();');
  b.ctx._w = "Priya says her right eye is blurry for distance since two months she is a sugar patient for ten years on metformin no allergies mother has glaucoma she drives for a living";
  b.run('finishSpeechInput("ccTA", _w)');
  const ccBefore = b.run("V.cc");
  assert.strictEqual(calls.length, 1);
  assert.strictEqual(calls[0].url, "https://srv.example.supabase.co/functions/v1/organise-voice");
  assert.strictEqual(calls[0].body.text.indexOf("Priya"), -1, "a name went to the server");
  assert.ok(calls[0].body.symptoms.length > 20, "the real symptom list is sent");
  assert.strictEqual(calls[0].init.headers.apikey, "anon-key-public-value");
  await tick(); await tick();
  assert.strictEqual(b.run("V.cc"), ccBefore, "the complaint box keeps the patient's own words");
  assert.match(b.run("V.cc_ai"), /Blurred distance vision/);
  assert.strictEqual(b.run("V.hxM.dm"), true);
  assert.strictEqual(b.run("V.hxM.htn"), false, "a denial from the AI is not ticked");
  assert.strictEqual(b.run("V.hxM.medications"), "Metformin 500 mg twice daily (BD)", "the offline history was replaced, not doubled");
  assert.strictEqual(b.run("V.hxF.glaucoma"), true);
  assert.strictEqual(b.run("V.hxS.occupation"), "Driver");
  assert.strictEqual(b.run("V.hxS.smoking"), "Never");
  assert.strictEqual(b.run("V.symptoms.indexOf('retinal_detachment_now')"), -1, "an invented token entered the visit");
  assert.strictEqual(b.run("V.foldarq.X"), undefined);
  assert.match(b.els.vbLive_ccTA.innerHTML, /Sorted with AI/);
  assert.match(b.els.vbLive_ccTA.innerHTML, /Family history: Mother has glaucoma/);
  b.run("speechUndoFill()");
  assert.strictEqual(b.run("V.hxM.medications || ''"), "", "Undo takes the AI history out too");
  assert.strictEqual(b.run("V.hxM.dm"), false);
  assert.match(b.run("V.cc"), /mother has glaucoma/i, "and puts the whole dictation back");
});

test("without an AI key on the server, the offline sorting stays and nobody is told off", async () => {
  const { b, calls } = aiSetup({ ok: false, reason: "not_set_up" });
  b.run('V = blankVisit(); _sttBase = ""; _sttTarget = "ccTA"; _sttVisit = speechVisitNow();');
  b.ctx._w = "my left eye is red and itchy for three days I am diabetic";
  b.run('finishSpeechInput("ccTA", _w)');
  await tick(); await tick();
  assert.strictEqual(b.run("V.hxM.dm"), true, "the offline history stays");
  assert.doesNotMatch(b.els.vbLive_ccTA.innerHTML, /Sorting it more carefully/);
  b.run('V = blankVisit(); _sttBase = "";');
  b.run('finishSpeechInput("ccTA", _w)');
  assert.strictEqual(calls.length, 1, "the server is not asked again straight away");
});

test("a late AI answer never overwrites a newer dictation or an Undo", async () => {
  const { b } = aiSetup({ ok: true, result: AI_RESULT });
  b.run('V = blankVisit(); _sttBase = ""; _sttTarget = "ccTA"; _sttVisit = speechVisitNow();');
  b.ctx._w = "my right eye is blurry for two months I am diabetic for ten years";
  b.run('finishSpeechInput("ccTA", _w)');
  b.run("speechUndoFill()");
  await tick(); await tick();
  assert.strictEqual(b.run("V.hxM.medications || ''"), "", "the AI answer came after Undo and was ignored");
  assert.strictEqual(b.run("V.hxM.dm"), false);
});


/* ── Live sorting while recording, and questions to ask ── */
test("while recording, the steps fill and the engine re-runs; at Stop nothing is doubled", () => {
  const b = setup();
  b.run('togVoice("ccTA")');
  b.say([["my right eye has sudden floaters since yesterday I am diabetic for ten years taking metformin", true]]);
  assert.strictEqual(b.run("V.hxM.dm"), true, "history filled during the conversation");
  assert.match(b.els.vbLive_ccTA.innerHTML, /Written-up history/);
  assert.match(b.els.vbLive_ccTA.innerHTML, /class="cc-q"><span class="cc-qt">Has your eyesight gone down\?<small class="cc-qc">Reduced overall vision<\/small>/, "the engine's questions show while recording, in words a patient understands, with Yes and No");
  assert.ok(b.run("Array.isArray(V.dxList) && V.dxList.length > 0"), "the engine ran during recording");
  b.run("speechStop()");
  b.last().onend();
  assert.strictEqual(b.run("V.hxM.medications"), "Metformin", "the live fill was taken out before the final one");
  assert.match(b.els.vbLive_ccTA.innerHTML, /Ask next/, "questions stay after Stop");
});

test("a symptom the patient denied is not asked again and is listed as said", () => {
  const b = setup();
  b.run('V = blankVisit(); V.cc = "sudden floaters in the right eye but no flashes"; runDiagnosticEngine();');
  const text = b.run("speechAskText(V.cc)");
  assert.match(text, /Said no to: flashes of light/);
  assert.doesNotMatch(text.split("\n")[0], /flashes of light/, "a denied symptom is not asked");
});

test("while recording, the server is asked to re-sort what was said so far, with a fast model", async () => {
  const { b, calls } = aiSetup({ ok: true, result: AI_RESULT });
  b.run('togVoice("ccTA")');
  b.say([["Priya says her right eye is blurry for distance since two months she is a sugar patient for ten years", true]]);
  assert.strictEqual(calls.length, 1);
  assert.strictEqual(calls[0].body.mode, "live");
  assert.strictEqual(calls[0].body.text.indexOf("Priya"), -1);
  await tick(); await tick();
  assert.match(b.els.vbLive_ccTA.innerHTML, /Glaucoma \(in mother\)/);
  assert.strictEqual(b.run("V.hxM.medications"), "Metformin 500 mg twice daily (BD)");
  b.run("speechStop()");
  b.last().onend();
  assert.strictEqual(calls[calls.length - 1].body.mode, "final", "Stop asks for the careful final sorting");
  await tick(); await tick();
  assert.strictEqual(b.run("V.hxM.medications"), "Metformin 500 mg twice daily (BD)", "not doubled by live plus final");
});


test("a symptom the clinician only asked about is never ticked, and a no to it is kept as a no", () => {
  const b = setup();
  dictate(b, "my right eye is blurry since two days and I see black floaters any flashes of light no flashes any pain no pain");
  const sym = b.run("V.symptoms");
  assert.ok(sym.includes("floaters"));
  assert.ok(!sym.includes("flashes"), "a question about flashes, answered no, ticked flashes");
  assert.strictEqual(b.run("speechAnswered('any redness yes any discharge no')"), "redness. no discharge.");
  assert.strictEqual(b.run("speechAnswered('do you have sugar yes I have sugar for eight years')"), "I have sugar for eight years");
  assert.strictEqual(b.run("speechAnswered('I see floaters any flashes of light')"), "I see floaters", "an unanswered question is dropped");
});

/* ── The written-up history and the consultation card ── */
test("the history is written up in clinical language, never as the patient's first-person words", () => {
  const b = setup();
  assert.strictEqual(b.run('speechClinicalText("I am diabetic for eight years")'), "Diabetes mellitus for 8 years");
  assert.strictEqual(b.run('speechClinicalText("BP tablet amlodipine")'), "Amlodipine (antihypertensive)");
  assert.strictEqual(b.run('speechClinicalText("my father had glaucoma")'), "Glaucoma (in father)");
  assert.strictEqual(b.run('speechClinicalText("blurry vision in the right eye since two days")'), "Blurred vision in the right eye (OD) for 2 days");
  assert.strictEqual(b.run('speechClinicalText("no known drug allergies")'), "No known drug allergies (NKDA)");
  dictate(b, "what brings you here today my right eye vision became blurry suddenly two days back and I am seeing many black floaters any flashes of light no flashes any pain no pain do you have sugar yes I have sugar for eight years taking metformin 500 twice daily and BP tablet amlodipine any allergies no allergies anyone in the family with eye problems my father had glaucoma I work as a school teacher");
  const doc = b.run("V.cc_doc");
  assert.match(doc, /^HPI: Presents with blurred vision and floaters in the right eye \(OD\), sudden onset, for 2 days\. Denies eye pain and flashes of light \(photopsia\)\./);
  assert.match(doc, /\nMedical history: Diabetes mellitus for 8 years\./);
  assert.match(doc, /\nMedications: Metformin 500 twice daily \(BD\); Amlodipine \(antihypertensive\)\./);
  assert.match(doc, /\nAllergies: No known allergies\.\n/, "a question put to the patient is not written into the allergy line");
  assert.match(doc, /\nFamily history: Glaucoma \(in father\)\./);
  assert.match(doc, /\nOccupation: School teacher\./);
  assert.doesNotMatch(doc, /\b(I|my|I'm|am)\b/, "no first-person words in the record");
  assert.strictEqual(b.run("V.cc_dictation").indexOf("what brings you here"), 0, "what was said is still kept as said");
});

test("an edited write-up is the clinician's and is never rewritten", () => {
  const b = setup();
  dictate(b, "sudden floaters in the right eye for two days");
  b.run('V.cc_doc = "HPI: as examined by me."; V.cc_doc_edited = true; consultRefresh();');
  assert.strictEqual(b.run("speechDocNote()"), "HPI: as examined by me.");
  assert.strictEqual(b.run("V.cc_doc"), "HPI: as examined by me.");
});

test("the card asks the next questions with Yes and No, and an answer goes to the engine", () => {
  const b = setup();
  b.run('togVoice("ccTA")');
  b.say([["my right eye has sudden floaters since yesterday", true]]);
  const html = b.els.vbLive_ccTA.innerHTML;
  const m = /speechAskAnswer\('([a-z0-9_]+)',false\)/.exec(html);
  assert.ok(m, "each question has a No button");
  const tok = m[1];
  b.run(`speechAskAnswer("${tok}", false)`);
  assert.ok(b.run(`V.sym_denied.indexOf("${tok}") >= 0`), "No is kept as a denial");
  assert.ok(b.run(`V.symptoms.indexOf("${tok}") < 0`), "and never ticked");
  assert.doesNotMatch(b.els.vbLive_ccTA.innerHTML, new RegExp("speechAskAnswer\\('" + tok + "'"), "an answered question is not asked again");
  const m2 = /speechAskAnswer\('([a-z0-9_]+)',true\)/.exec(b.els.vbLive_ccTA.innerHTML);
  b.run(`speechAskAnswer("${m2[1]}", true)`);
  assert.ok(b.run(`V.symptoms.indexOf("${m2[1]}") >= 0`), "Yes ticks the symptom for the engine");
});

test("Discreet hides the condition names from a patient nearby, but never the urgent alert", () => {
  const b = setup();
  const store = {};
  b.ctx.localStorage = { getItem: (k) => (k in store ? store[k] : null), setItem: (k, v) => { store[k] = String(v); }, removeItem: (k) => { delete store[k]; } };
  b.run('togVoice("ccTA")');
  b.say([["my right eye has sudden floaters since yesterday I am diabetic for ten years", true]]);
  b.run("consultSetDiscreet(true)");
  const html = b.els.vbLive_ccTA.innerHTML;
  assert.match(html, /class="cc-dx cc-hide"/);
  assert.match(html, /Show names/);
  assert.ok(b.run("V.alerts.some(function (a) { return a.l === 'urgent'; })"), "this history raises an urgent alert");
  assert.match(html, /class="cc-urgent" role="alert">⚠ Urgent: see the Advisory panel\./, "the urgent alert stays, without the condition's name");
  const urgentHtml = html.slice(html.indexOf('class="cc-urgent"'), html.indexOf("</div>", html.indexOf('class="cc-urgent"')));
  b.run("V.alerts").filter((a) => a.l === "urgent" && a.condition).forEach((a) => assert.ok(urgentHtml.indexOf(a.condition) < 0, "the name is hidden"));
  b.run("consultSetDiscreet(false)");
  assert.match(b.els.vbLive_ccTA.innerHTML, /class="cc-urgent" role="alert">⚠ (?!Urgent: see)/, "names come back when Discreet is off");
});

test("the report and its History section use the written-up history", () => {
  const b = setup();
  b.run('P = { first_name: "T", age: 50, sex: "M", visits: [] }; CP = "x"; CU = { name: "Dr" }; escH = _cEsc;');
  for (const f of ["dom-escape.js", "clinician-dx.js", "ui-report.js"]) vm.runInContext(fs.readFileSync(path.resolve(__dirname, "..", "js", f), "utf8"), b.ctx, { filename: f });
  b.run('V = blankVisit(); V.cc = "sudden floaters"; V.cc_dictation = "sudden floaters, no allergies"; V.cc_doc = "HPI: Presents with floaters."; V.hxM.allergies = "No known allergies";');
  const h = b.run("pgRpt()");
  assert.match(h, /<b>History<\/b><br><div><b>HPI:<\/b> Presents with floaters\.<\/div><div><b>Allergies:<\/b> No known allergies\.<\/div>/);
});

/* ── Hindi, Bengali and Assamese ── */
test("the patient's language can be chosen beside Voice, and the recogniser is told it", () => {
  const b = setup();
  const store = {};
  b.ctx.localStorage = { getItem: (k) => (k in store ? store[k] : null), setItem: (k, v) => { store[k] = String(v); }, removeItem: (k) => { delete store[k]; } };
  assert.strictEqual(b.run("speechLang()"), "en-IN");
  assert.match(b.run("speechLangPicker()"), /<option value="as-IN">অসমীয়া Assamese<\/option>/);
  b.run('speechSetLang("bn-IN")');
  assert.strictEqual(b.run("speechLang()"), "bn-IN");
  b.run('togVoice("ccTA")');
  assert.strictEqual(b.last().lang, "bn-IN");
  b.run('speechSetLang("as-IN")');
  assert.match(b.run('speechErrorText("language-not-supported")'), /cannot take Assamese yet\. Choose another language beside Voice \(Bengali is closest to Assamese\)/);
  b.run('speechSetLang("en")');
  assert.strictEqual(b.run("speechLang()"), "en-IN");
});

const INDIC = [
  ["Hindi", "मेरी दाहिनी आँख में दो दिन से धुंधला दिख रहा है दर्द नहीं है मुझे आठ साल से शुगर है पिताजी को ग्लूकोमा था",
    /^HPI: Presents with blurred vision in the right eye \(OD\), for 2 days\. Denies eye pain\.\nMedical history: Diabetes mellitus for 8 years\.\nFamily history: Glaucoma \(in father\)\.$/, { dm: true, htn: false }],
  ["Bengali", "আমার বাঁ চোখে এক সপ্তাহ ধরে চুলকানি আর লাল হয়েছে পিঁচুটি নেই আমার প্রেশার আছে",
    /^HPI: Presents with itching and redness in the left eye \(OS\), for 1 week\. Denies thick yellow\/green discharge\.\nMedical history: Hypertension\.$/, { dm: false, htn: true }],
  ["Assamese", "মোৰ সোঁ চকুত তিনি দিনৰ পৰা বিষ আৰু ৰঙা হৈছে চকুপানী ওলাইছে চুগাৰ নাই",
    /^HPI: Presents with eye pain, redness and watering \(epiphora\) in the right eye \(OD\), for 3 days\.\nMedical history: No diabetes mellitus\.$/, { dm: false, htn: false }],
  ["Hindi in Roman letters", "meri dayi aankh mein do din se dard hai aur laal hai pani aa raha hai sugar nahi hai",
    /^HPI: Presents with eye pain, redness and watering \(epiphora\) in the right eye \(OD\), for 2 days\./, { dm: false, htn: false }]
];
for (const [lang, said, note, hx] of INDIC) {
  test("a history said in " + lang + " keeps the patient's words and is written up in English", () => {
    const b = setup();
    dictate(b, said);
    const cc = b.run("V.cc").split("\n");
    assert.strictEqual(cc[0], said.charAt(0).toUpperCase() + said.slice(1), "the complaint box keeps what was said");
    assert.match(cc[1], /^\(English\) [A-Z].* in the (right|left) eye \(O[DS]\)/, "and one line in English, which the engine reads");
    assert.match(b.run("V.cc_doc"), note);
    assert.strictEqual(b.run("V.hxM.dm"), hx.dm, "diabetes box");
    assert.strictEqual(b.run("V.hxM.htn"), hx.htn, "blood pressure box");
  });
}

test("a bare no in Hindi answers the question before it, and English is left as it was", () => {
  const b = setup();
  assert.strictEqual(b.run('speechGist("दर्द है? नहीं")'), "no pain");
  assert.strictEqual(b.run('speechIsForeign("my eye is red, no pain, father had glaucoma")'), false);
  assert.strictEqual(b.run('speechGist("my eye is red, no pain")'), "my eye is red, no pain");
});

test("said in Bengali, the engine reaches the same conditions as the same history said in English", () => {
  const en = setup(), bn = setup();
  dictate(en, "my right eye vision became blurry suddenly two days back and I am seeing black floaters no flashes no pain I have sugar for eight years");
  dictate(bn, "আমার ডান চোখে হঠাৎ দুই দিন ধরে ঝাপসা দেখছি আর মাছির মতো কিছু উড়ছে আলোর ঝলকানি নেই ব্যথা নেই আমার সুগার আছে আট বছর ধরে");
  const top = (b) => b.run("runDiagnosticEngine(); V.dxList.slice(0, 4).map(function (d) { return d.n; }).join('|')");
  assert.strictEqual(top(bn), top(en));
  assert.strictEqual(bn.run("V.cc_doc"), en.run("V.cc_doc"), "the same write-up");
  assert.match(bn.run("speechAskText(V.cc_dictation)"), /Said no to: eye pain \(general\), flashes of light\./, "and the same denials");
});

test("a second dictation adds to the first without a second English line", () => {
  const b = setup();
  dictate(b, "মোৰ সোঁ চকুত তিনি দিনৰ পৰা বিষ");
  b.els.ccTA.value = b.run("V.cc");
  b.run('togVoice("ccTA")');
  b.say([["চকুপানী ওলাইছে", true]]);
  b.run("speechStop()"); b.last().onend();
  const cc = b.run("V.cc");
  assert.strictEqual((cc.match(/\(English\)/g) || []).length, 1);
  assert.match(cc, /^মোৰ সোঁ চকুত তিনি দিনৰ পৰা বিষ, চকুপানী ওলাইছে\n\(English\) Eye pain and watering \(epiphora\) in the right eye \(OD\), for 3 days\.$/);
});

test("a name said aloud in any of the four languages is taken out before the words leave the device", () => {
  const b = setup();
  vm.runInContext(fs.readFileSync(path.resolve(__dirname, "..", "js", "claude.js"), "utf8"), b.ctx, { filename: "claude.js" });
  assert.strictEqual(b.run('llmScrubPII("my name is Rahul Sharma and my eye hurts")'), "my name is [patient] and my eye hurts");
  assert.strictEqual(b.run('llmScrubPII("मेरा नाम राहुल शर्मा है")'), "मेरा नाम [patient] है");
  assert.strictEqual(b.run('llmScrubPII("আমার নাম রহিম আর চোখে ব্যথা")'), "আমার নাম [patient] আর চোখে ব্যথা");
  assert.strictEqual(b.run('llmScrubPII("মোৰ নাম দীপক বৰা মোৰ চকু বিষ")'), "মোৰ নাম [patient] মোৰ চকু বিষ");
});

test("the AI's sorting of a Bengali history keeps the patient's words and writes the English line from the AI", async () => {
  const BN = { chief_complaint: "Blurred vision in the right eye for two days.", documented_hpi: "Sudden onset blurred vision OD for 2 days. Denies ocular pain.",
    sections: { complaint: ["Sudden onset blurred vision OD for 2 days"], ocular: [], medical: ["Diabetes mellitus for 8 years"], medications: [], allergies: [], family: [], social: [] },
    symptoms: [], foldarq: { F: "", O: "Sudden", L: "OD", D: "2 days", A: "", R: "", S: "" } };
  const { b } = aiSetup({ ok: true, result: BN });
  const said = "আমার ডান চোখে হঠাৎ দুই দিন ধরে ঝাপসা দেখছি ব্যথা নেই আমার সুগার আছে আট বছর ধরে";
  b.ctx._w = said; b.run('V = blankVisit(); _sttBase = ""; _sttVisit = speechVisitNow(); finishSpeechInput("ccTA", _w)');
  await tick(); await tick();
  assert.strictEqual(b.run("V.cc"), said.charAt(0).toUpperCase() + said.slice(1) + "\n(English) Sudden onset blurred vision OD for 2 days. Denies ocular pain.");
  assert.match(b.run("V.cc_doc"), /^HPI: Sudden onset blurred vision OD for 2 days\. Denies ocular pain\.\nMedical history: Diabetes mellitus for 8 years\./);
  assert.strictEqual(b.run("V.hxM.dm"), true);
});

/* ── Patients' own words, unplaced phrases, and the age for the near add ── */
const LAY = [
  ["doctor I see cobwebs and black threads moving in front of my right eye since three days", ["floaters"]],
  ["there is lightning in my left eye at night and then a curtain came down", ["flashes", "curtain_vision"]],
  ["everything looks smoky and foggy for six months and I cannot see the bus number", ["vision_hazy", "distance_blur"]],
  ["I have to hold the mobile far to read and I cannot read the newspaper", ["holding_far", "difficulty_reading"]],
  ["there are rainbow rings around the lights at night", ["halos"]],
  ["my eyes are burning and feel like sand inside, gum comes in the morning", ["burning", "grittiness", "discharge"]],
  ["straight lines look wavy in the right eye", ["distortion"]],
  ["my eyelid is drooping and I see everything double", ["ptosis", "diplopia"]],
  ["my son has a squint, his eye turns out when he is tired", ["manifest_squint"]],
  ["मुझे आँख में जाला दिखता है और रोशनी से चुभन होती है", ["floaters", "photophobia"]],
  ["रात को कम दिखता है और आँखों में जलन है", ["night_blindness", "burning"]],
  ["রাতে কম দেখি আর চোখে ধোঁয়া ধোঁয়া লাগে", ["night_blindness", "vision_hazy"]],
  ["মোৰ চকুত মকৰাৰ জাল যেন দেখোঁ আৰু পৰ্দা পৰা যেন লাগে", ["floaters", "curtain_vision"]]
];
for (const [said, want] of LAY) {
  test("a patient's own words are placed as symptoms: " + said.slice(0, 40), () => {
    const b = setup();
    dictate(b, said);
    const sym = JSON.parse(b.run("JSON.stringify(V.symptoms)"));
    for (const w of want) assert.ok(sym.indexOf(w) >= 0, w + " ticked (got " + sym.join(", ") + ")");
  });
}

test("a patient's own words said with a no are kept as a denial", () => {
  const b = setup();
  dictate(b, "the light hurts my eye and it is red and watering, no gum");
  assert.ok(b.run("V.symptoms.indexOf('discharge') < 0"));
  assert.ok(b.run("speechDenied(V.cc_dictation).discharge === true"));
  assert.match(b.run("V.cc_doc"), /Denies discharge\./);
});

test("words that match no symptom are shown with likely meanings, and a tap places them", () => {
  const b = setup();
  b.run('togVoice("ccTA")');
  b.say([["my eye feels funny and something is not right in the morning", true]]);
  b.run("speechStop()"); b.last().onend();
  const html = b.els.vbLive_ccTA.innerHTML;
  assert.match(html, /Not placed yet: what did they mean\?/);
  assert.match(html, /\u201cmy eye feels funny and something is not right in the morning\u201d/i);
  const m = /speechPlace\(0,'([a-z_]+)'\)/.exec(html);
  b.run(`speechPlace(0, "${m[1]}")`);
  assert.ok(b.run(`V.symptoms.indexOf("${m[1]}") >= 0`));
  assert.doesNotMatch(b.els.vbLive_ccTA.innerHTML, /Not placed yet/, "a placed phrase is not asked about again");
});

test("questions are worded for the patient, and in their language when one is chosen", () => {
  const b = setup();
  const store = {};
  b.ctx.localStorage = { getItem: (k) => (k in store ? store[k] : null), setItem: (k, v) => { store[k] = String(v); }, removeItem: (k) => { delete store[k]; } };
  assert.strictEqual(b.run('speechAskPlain("floaters").en'), "Do you see cobwebs, threads or spots floating?");
  assert.strictEqual(b.run('speechAskPlain("floaters").local'), "");
  b.run('speechSetLang("as-IN")');
  assert.strictEqual(b.run('speechAskPlain("photophobia").local'), "পোহৰত চকুত কষ্ট হয়নে?");
});

test("the age a patient says is caught in any language, and a different record is flagged", () => {
  const b = setup();
  assert.strictEqual(b.run('speechAgeSaid("I am 52 years old")'), 52);
  assert.strictEqual(b.run('speechAgeSaid("मेरी उम्र 47 साल है")'), 47);
  assert.strictEqual(b.run('speechAgeSaid("আমার বয়স ৬০ বছর")'), 60);
  assert.strictEqual(b.run('speechAgeSaid("মোৰ বয়স ৫২ বছৰ")'), 52);
  assert.strictEqual(b.run('speechAgeSaid("blurred for 3 years")'), null, "a duration is not an age");
  b.run('P = { age: "48" };');
  b.run('togVoice("ccTA")');
  b.say([["I cannot read the newspaper I am 52 years old", true]]);
  b.run("speechStop()"); b.last().onend();
  assert.strictEqual(b.run("V.age_said"), "52");
  assert.match(b.els.vbLive_ccTA.innerHTML, /Age: the patient said 52; the record says 48\./);
  assert.doesNotMatch(b.run("V.cc_doc"), /for 52 years/, "the age is not read as a duration");
  b.run("speechUseAge()");
  assert.strictEqual(b.run("P.age"), "52");
});

test("the clinician confirms the age for the near add, and it prints in the prescription's remarks", () => {
  const b = setup();
  vm.runInContext(fs.readFileSync(path.resolve(__dirname, "..", "js", "spectacle-advisor.js"), "utf8"), b.ctx, { filename: "spectacle-advisor.js" });
  b.run('P = { age: "48" }; V = blankVisit(); V.age_said = "52"; V.rx.od_sph = "+1.00"; V.rx.fin_od_sph = "+1.00"; V.rx.fin_od_add = "+3.00"; V.rx.fin_os_add = "+3.00"; CU = { name: "Dr Nath" };');
  let h = b.run("rxAgeConfirmHtml()");
  assert.match(h, /Confirm the patient's age for the near add/);
  assert.match(h, /value="52"/, "the age the patient said is offered");
  assert.match(h, /The record says 48\. The patient said 52 during the history\./);
  b.run('rxConfirmAge("52")');
  assert.strictEqual(b.run("V.rx.age_confirmed"), "52");
  assert.match(b.run("rxAgeRemark()"), /^Age confirmed by the clinician: 52 years \(\d{1,2} [A-Z][a-z]{2} \d{4}\)\.$/);
  h = b.run("rxAgeConfirmHtml()");
  assert.match(h, /Age confirmed for the near add: 52 years/);
  assert.match(h, /Usual add at 52: about \+1\.75 to \+2\.25/);
  assert.match(h, /An add of \+3\.00 is outside that range/);
  assert.match(h, /Update the record to 52/);
  b.run('P.first_name = "T"; P.visits = []; CP = "x"; escH = _cEsc;');
  for (const f of ["dom-escape.js", "clinician-dx.js", "ui-report.js"]) vm.runInContext(fs.readFileSync(path.resolve(__dirname, "..", "js", f), "utf8"), b.ctx, { filename: f });
  assert.match(b.run("pgRpt()"), /Age confirmed by the clinician: 52 years/, "and in the report");
});
