/* ═══════════════════════════════════════════════════════════════ */
/* VOICE TYPING THROUGH SARVAM (v1.14.0)                            */
/* Pins js/speech-record.js: it is used only when the server has it */
/* and the clinician agreed on the device; the recording is sent in */
/* pieces and the words join in the order said; Stop waits for the  */
/* last piece; a failing server hands over to the browser's voice   */
/* typing with the words kept; the privacy notice says so.          */
/* ═══════════════════════════════════════════════════════════════ */
"use strict";

const test = require("node:test");
const assert = require("node:assert");
const fs = require("fs");
const path = require("path");
const vm = require("vm");
const { createEngine } = require("../tools/lib/load-engine");

const rd = (f) => fs.readFileSync(path.resolve(__dirname, "..", f), "utf8");

function setup(o) {
  o = o || {};
  const eng = createEngine();
  const ctx = eng.context;
  const els = {}, made = [], recs = [], sent = [], store = Object.assign({}, o.store || {});
  function El(id) { this.id = id; this.value = ""; this.innerHTML = ""; this.className = ""; }
  El.prototype.insertAdjacentHTML = function (w, html) { const m = /id="([^"]+)"/.exec(html); if (m) els[m[1]] = new El(m[1]); };
  El.prototype.dispatchEvent = function () {};
  els.ccTA = new El("ccTA");
  function FakeRec() { made.push(this); }
  FakeRec.prototype.start = function () { this.started = true; };
  FakeRec.prototype.stop = function () { this.stopped = true; };
  FakeRec.prototype.abort = function () {};
  function MR(stream, opts) { this.mimeType = (opts && opts.mimeType) || "audio/webm"; recs.push(this); }
  MR.isTypeSupported = (m) => /webm/.test(m);
  MR.prototype.start = function () { this.state = "recording"; };
  MR.prototype.stop = function () { this.state = "inactive"; this.ondataavailable && this.ondataavailable({ data: new Blob(["x".repeat(2000)]) }); this.onstop && this.onstop(); };
  ctx.MediaRecorder = MR; ctx.Blob = Blob;
  ctx.window = { webkitSpeechRecognition: FakeRec, AudioContext: function () {
    return { createMediaStreamSource: () => ({ connect() {} }), createAnalyser: () => ({ fftSize: 1024, getFloatTimeDomainData() {} }), close() {} };
  } };
  ctx.navigator = { userAgent: "Mozilla/5.0 (Linux; Android 14) Chrome/131", language: "en-IN", onLine: true,
    mediaDevices: { getUserMedia: () => (o.denied ? Promise.reject({ name: "NotAllowedError" }) : Promise.resolve({ getTracks: () => [{ stop() { ctx.trackStopped = true; } }] })) } };
  ctx.location = { protocol: "https:", hostname: "example.org" };
  ctx.localStorage = { getItem: (k) => (k in store ? store[k] : null), setItem: (k, v) => { store[k] = String(v); }, removeItem: (k) => { delete store[k]; } };
  ctx.document = { getElementById: (id) => els[id] || null, querySelectorAll: () => [] };
  ctx.setTimeout = setTimeout; ctx.clearTimeout = clearTimeout; ctx.setInterval = () => 1; ctx.clearInterval = () => {};
  ctx.renderMain = () => {}; ctx.renderAdvisory = () => {}; ctx.renderSidebar = () => {};
  ctx.llmAvailable = () => false;
  ctx.CLOUD_CONFIG = { url: "https://p.supabase.co", anonKey: "anon", enabled: true };
  ctx.usageInstallId = () => "abcdefabcdefabcdef12";
  ctx.fetch = (url, opts) => {
    sent.push({ url, opts });
    if (!opts || opts.method !== "POST") return Promise.resolve({ json: () => Promise.resolve({ ok: true, ready: o.ready !== false }) });
    return new Promise((res) => {
      const i = sent.filter((x) => x.opts && x.opts.method === "POST").length - 1;
      const answer = (o.answers || [])[i] || { ok: true, text: "" };
      setTimeout(() => res({ json: () => Promise.resolve(answer) }), (o.delays || [])[i] || 5);
    });
  };
  vm.runInContext("V = blankVisit();", ctx);
  for (const f of ["js/speech.js", "js/visit-history.js", "js/smart-intake.js", "js/speech-words.js", "js/speech-record.js"]) vm.runInContext(rd(f), ctx, { filename: f });
  const run = (c) => vm.runInContext(c, ctx);
  return { ctx, els, made, recs, sent, store, run };
}
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
const posts = (b) => b.sent.filter((x) => x.opts && x.opts.method === "POST");

test("without the server's Sarvam key, Voice uses the phone's own voice typing", async () => {
  const b = setup({ ready: false });
  b.run("srecCheck()"); await wait(10);
  b.run('togVoice("ccTA")');
  assert.strictEqual(b.made.length, 1, "the browser recogniser started");
  assert.strictEqual(b.recs.length, 0);
});

test("the first time, the clinician is told the audio is sent and chooses", async () => {
  const b = setup();
  b.run("srecCheck()"); await wait(10);
  b.run('togVoice("ccTA")');
  assert.strictEqual(b.made.length + b.recs.length, 0, "nothing records before the choice");
  const card = b.els.vbLive_ccTA.innerHTML;
  assert.match(card, /sent to Sarvam AI, an Indian speech service/);
  assert.match(card, /Tell the patient their voice is sent for transcription/);
  b.run('srecSetConsent("off"); togVoice("ccTA")');
  assert.strictEqual(b.made.length, 1, "the phone's own was chosen");
  assert.strictEqual(b.store.entopic_voice_cloud, "off");
});

test("pieces are written out by the server and join in the order said, even when answered out of order", async () => {
  const b = setup({ store: { entopic_voice_cloud: "on" },
    answers: [{ ok: true, text: "my right eye is blurry" }, { ok: true, text: "for two days" }, { ok: true, text: "no pain" }],
    delays: [60, 5, 5] });
  b.run("srecCheck()"); await wait(10);
  b.run('togVoice("ccTA")'); await wait(5);
  assert.strictEqual(b.made.length, 0, "no browser recogniser, so no tone");
  assert.strictEqual(b.recs.length, 1);
  b.run("SREC.voiced = true; srecCut()");
  b.run("SREC.voiced = true; srecCut()");
  assert.strictEqual(posts(b).length, 2);
  const u = new URL(posts(b)[0].url);
  assert.strictEqual(u.pathname, "/functions/v1/transcribe-voice");
  assert.strictEqual(u.searchParams.get("lang"), "en-IN");
  assert.strictEqual(u.searchParams.get("dev"), "abcdefabcdefabcdef12");
  await wait(20);
  assert.strictEqual(b.els.ccTA.value, "", "the second piece waits for the first");
  await wait(60);
  assert.strictEqual(b.els.ccTA.value, "My right eye is blurry for two days");
  b.run("SREC.voiced = true; speechStop()");
  assert.match(b.els.vbLive_ccTA.innerHTML, /Writing out the last words/);
  await wait(30);
  assert.strictEqual(b.run("V.cc"), "My right eye is blurry for two days no pain");
  assert.ok(b.ctx.trackStopped, "the microphone is released");
  assert.strictEqual(b.run("_sttActive"), false);
});

test("a quiet piece is never sent", async () => {
  const b = setup({ store: { entopic_voice_cloud: "on" } });
  b.run("srecCheck()"); await wait(10);
  b.run('togVoice("ccTA")'); await wait(5);
  b.run("SREC.voiced = false; srecCut()");
  assert.strictEqual(posts(b).length, 0);
});

test("when the server cannot write it out, the phone's own voice typing takes over and the words stay", async () => {
  const b = setup({ store: { entopic_voice_cloud: "on" },
    answers: [{ ok: true, text: "itching in both eyes" }, { ok: false, reason: "no_credit" }] });
  b.run("srecCheck()"); await wait(10);
  b.run('togVoice("ccTA")'); await wait(5);
  b.run("SREC.voiced = true; srecCut()"); await wait(20);
  b.run("SREC.voiced = true; srecCut()"); await wait(30);
  assert.strictEqual(b.made.length, 1, "the browser recogniser carries on");
  assert.match(b.els.vbLive_ccTA.innerHTML, /needs topping up, so this phone&#39;s own voice typing has taken over|needs topping up/);
  b.made[0].onresult({ results: [Object.assign([{ transcript: "since morning" }], { isFinal: true })] });
  b.run("speechStop()"); b.made[0].onend();
  assert.strictEqual(b.run("V.cc"), "Itching in both eyes since morning");
});

test("a blocked microphone is said plainly", async () => {
  const b = setup({ store: { entopic_voice_cloud: "on" }, denied: true });
  b.run("srecCheck()"); await wait(10);
  b.run('togVoice("ccTA")'); await wait(10);
  assert.match(b.els.vbLive_ccTA.innerHTML, /microphone is blocked/i);
});

test("the voice service can be switched beside Voice, and the privacy notice names Sarvam when it is on", async () => {
  const b = setup({ store: { entopic_voice_cloud: "on" } });
  b.run("srecCheck()"); await wait(10);
  assert.match(b.run("speechLangPicker()"), /Sarvam voice<\/option>.*Phone's own voice/);
  const fn = rd("js/privacy.js");
  assert.match(fn, /sent through Entopic's server to Sarvam AI, a speech service in India/);
  assert.match(rd("server/supabase/functions/transcribe-voice/index.ts"), /Nothing is stored: not the audio, not the text/);
});

/* ── v1.14.1 integration audit ── */
test("the server is called with the public key, never a sign-in that may have run out", async () => {
  const b = setup({ store: { entopic_voice_cloud: "on" } });
  b.run('CLOUD = { session: { access_token: "expired-user-token" } }');
  b.run("srecCheck()"); await wait(10);
  b.run('togVoice("ccTA")'); await wait(5);
  b.run("SREC.voiced = true; srecCut()");
  for (const s of b.sent) assert.strictEqual(s.opts.headers.Authorization, "Bearer anon");
  assert.ok(posts(b).length >= 1);
  const ai = rd("js/claude.js");
  assert.match(ai, /Authorization: "Bearer " \+ CLOUD_CONFIG\.anonKey \}/, "organise-voice too");
});

test("the level meter is made inside the Voice tap, and a meter that hears only silence is set aside", async () => {
  const b = setup({ store: { entopic_voice_cloud: "on" } });
  b.run("srecCheck()"); await wait(10);
  let made = 0;
  const AC = b.ctx.window.AudioContext;
  b.ctx.window.AudioContext = function () { made++; return AC(); };
  b.run('togVoice("ccTA")');
  assert.strictEqual(made, 1, "made synchronously in the tap");
  await wait(5);
  assert.strictEqual(made, 1, "and reused for the meter");
  assert.ok(b.run("SREC.an !== null"));
  b.run("SREC.meterAt = Date.now() - 2500; SREC.loudest = 0; srecTick()");
  assert.strictEqual(b.run("SREC.an"), null, "cuts on time from now on");
  b.run("srecTick()");
  assert.strictEqual(b.run("SREC.voiced"), true, "so every piece is sent");
});

test("the on-device speech check never runs while the step is drawn, and only on Android", async () => {
  const b = setup({ ready: false });
  let asked = 0;
  b.ctx.window.webkitSpeechRecognition.available = () => { asked++; return Promise.resolve("available"); };
  b.run("speechLangPicker(); speechSetLang('hi-IN'); speechLangPicker()");
  assert.strictEqual(asked, 0, "drawing the complaint step asks nothing (it crashed desktop Chromium)");
  b.run('togVoice("ccTA")');
  assert.strictEqual(asked, 1, "Android: asked once when a dictation starts");
  const d = setup({ ready: false });
  let dAsked = 0;
  d.ctx.navigator.userAgent = "Mozilla/5.0 (X11; Linux x86_64) Chrome/141";
  d.ctx.window.webkitSpeechRecognition.available = () => { dAsked++; return Promise.resolve("available"); };
  d.run('togVoice("ccTA")');
  assert.strictEqual(dAsked, 0, "never on a desktop");
});
