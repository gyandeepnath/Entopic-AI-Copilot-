/* ═══════════════════════════════════════════════════════════════ */
/* ENTOPIC — VOICE TYPING THROUGH SARVAM (v1.14.0)                 */
/*                                                                  */
/* The browser's own voice typing is free but, on phones, weak at   */
/* Assamese and at speech that mixes languages. When Entopic's      */
/* server has a Sarvam key (transcribe-voice), and this device has  */
/* agreed once to send the audio, Voice records with the phone's    */
/* microphone instead: the recording is cut at the speaker's pauses */
/* (or at 25 seconds), each piece is written out by Sarvam on the   */
/* server, and the words join the box in order, a few seconds after */
/* each pause. There is no tone and nothing stops at a pause.       */
/*                                                                  */
/* Everything after the words arrive is the same as before          */
/* (_sttShow, the live helper, finishSpeechInput in js/speech.js).  */
/* If the server stops answering, the browser's voice typing takes  */
/* over for the rest of the dictation, and the words so far stay.   */
/* ═══════════════════════════════════════════════════════════════ */
"use strict";

var SREC = {
  ready: null, checkedAt: 0, checking: false,
  active: false, stopping: false, target: null,
  stream: null, rec: null, ctx: null, an: null, timer: null, buf: null,
  pieceAt: 0, voiced: false, lastVoice: 0, quietSince: 0, noise: 0.01,
  seq: 0, next: 0, texts: {}, inFlight: 0, failures: 0, mime: ""
};
var SREC_CONSENT = "entopic_voice_cloud";      /* "on" | "off" */
var SREC_MAX_PIECE_MS = 25000, SREC_MIN_PIECE_MS = 2500, SREC_PAUSE_MS = 800;

function srecEndpoint() {
  if (typeof CLOUD_CONFIG === "undefined" || !CLOUD_CONFIG.url || !CLOUD_CONFIG.anonKey) return "";
  return CLOUD_CONFIG.url.replace(/\/+$/, "") + "/functions/v1/transcribe-voice";
}
function srecConsent() { try { return localStorage.getItem(SREC_CONSENT) || ""; } catch (e) { return ""; } }
function srecSetConsent(v) { try { localStorage.setItem(SREC_CONSENT, v === "on" ? "on" : "off"); } catch (e) {} }
function srecCanRecord() {
  return typeof navigator !== "undefined" && !!(navigator.mediaDevices && navigator.mediaDevices.getUserMedia) &&
    typeof MediaRecorder !== "undefined" && navigator.onLine !== false;
}
/* The public key, never the person's sign-in: transcribe-voice needs no
   identity, and a sign-in token that has run out (after an hour) would be
   refused by the server and send every dictation to the fallback. */
function srecHeaders(type) {
  var h = { apikey: CLOUD_CONFIG.anonKey, Authorization: "Bearer " + CLOUD_CONFIG.anonKey };
  if (type) h["Content-Type"] = type;
  return h;
}

/* Does the server have Sarvam? Asked at load and again every 10 minutes. */
function srecCheck(cb) {
  var url = srecEndpoint();
  if (!url || typeof fetch !== "function") { SREC.ready = false; cb && cb(false); return; }
  if (SREC.checking || (SREC.ready !== null && Date.now() - SREC.checkedAt < 600000)) { cb && cb(SREC.ready === true); return; }
  SREC.checking = true;
  fetch(url, { headers: srecHeaders() }).then(function (r) { return r.json(); }).then(function (d) {
    SREC.checking = false; SREC.checkedAt = Date.now(); SREC.ready = !!(d && d.ready); cb && cb(SREC.ready);
  }, function () { SREC.checking = false; SREC.checkedAt = Date.now(); SREC.ready = false; cb && cb(false); });
}

/* Called from the Voice tap (togVoice). True when this file took the tap. */
function srecRoute(targetId) {
  if (SREC.ready !== true || !srecCanRecord() || srecConsent() === "off") return false;
  if (!srecConsent()) { srecAsk(targetId); return true; }
  srecStart(targetId);
  return true;
}
/* Once per device: the audio leaves the device, so the clinician agrees first. */
function srecAsk(targetId) {
  speechSetStatus(targetId, "", "info");
  var box = document.getElementById("vbLive_" + targetId);
  if (!box) return;
  box.className = "vb-live vb-live-info";
  box.innerHTML = '<div class="srec-ask"><b>Better voice typing is available.</b> It understands Assamese, Bengali, Hindi, English and speech that mixes them, and does not stop at pauses. ' +
    "To do that, the recording is sent to Sarvam AI, an Indian speech service, through Entopic's server, and only the words come back. Nothing is kept on Entopic's server. Tell the patient their voice is sent for transcription." +
    '<div class="srec-ask-b"><button type="button" class="btn btn-p" onclick="srecSetConsent(\'on\');srecStart(\'' + targetId + '\')">Use it</button>' +
    '<button type="button" class="btn btn-s" onclick="srecSetConsent(\'off\');speechSetStatus(\'' + targetId + '\',\'\');togVoice(\'' + targetId + '\')">Use the phone\'s own</button></div>' +
    '<div class="srec-ask-n">You can change this later in the list beside Voice.</div></div>';
}

function srecStart(targetId) {
  if (_sttActive) return;
  SREC.target = targetId; SREC.active = true; SREC.stopping = false; SREC.gen = (SREC.gen || 0) + 1;
  SREC.seq = 0; SREC.next = 0; SREC.texts = {}; SREC.inFlight = 0; SREC.failures = 0;
  _sttBegin(targetId, "Listening. Speak normally; the words appear after each pause.");
  srecAudioCtx();
  navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: true } })
    .then(function (stream) {
      if (!SREC.active) { stream.getTracks().forEach(function (t) { t.stop(); }); return; }
      SREC.stream = stream;
      SREC.mime = ["audio/webm;codecs=opus", "audio/webm", "audio/mp4", "audio/ogg;codecs=opus"].filter(function (m) {
        try { return MediaRecorder.isTypeSupported(m); } catch (e) { return false; }
      })[0] || "";
      srecListen(stream);
      srecPiece();
    }, function (e) {
      SREC.active = false;
      _sttFail(targetId, e && /NotAllowed|Security/.test(String(e.name)) ? "not-allowed" : "audio-capture");
    });
}

/* The level meter's audio context is made inside the Voice tap: Safari, and
   Chrome without an earlier tap, leave one made later silent, and a silent
   meter would hear no speech, so no piece would ever be sent. */
function srecAudioCtx() {
  try {
    if (!SREC.ctx) { var AC = window.AudioContext || window.webkitAudioContext; SREC.ctx = new AC(); }
    if (SREC.ctx.resume && SREC.ctx.state === "suspended") SREC.ctx.resume();
  } catch (e) { SREC.ctx = null; }
}
/* How loud the room is now, ten times a second, to find the pauses. */
function srecListen(stream) {
  SREC.loudest = 0; SREC.meterAt = Date.now();
  try {
    srecAudioCtx();
    var src = SREC.ctx.createMediaStreamSource(stream);
    SREC.an = SREC.ctx.createAnalyser(); SREC.an.fftSize = 1024;
    src.connect(SREC.an);
    SREC.buf = new Float32Array(SREC.an.fftSize);
  } catch (e) { SREC.an = null; }
  SREC.timer = setInterval(srecTick, 100);
}
function srecLevel() {
  if (!SREC.an) return 0;
  SREC.an.getFloatTimeDomainData(SREC.buf);
  var sum = 0; for (var i = 0; i < SREC.buf.length; i++) sum += SREC.buf[i] * SREC.buf[i];
  return Math.sqrt(sum / SREC.buf.length);
}
function srecTick() {
  if (!SREC.active || !SREC.rec) return;
  var now = Date.now(), lvl = srecLevel();
  /* A meter that reads exact silence for 2 seconds is not working: cut on
     time instead (every 25 seconds) and send every piece. */
  if (lvl > SREC.loudest) SREC.loudest = lvl;
  if (SREC.an && !SREC.loudest && now - SREC.meterAt > 2000) SREC.an = null;
  /* The quiet level follows the room slowly; speech is well above it. */
  if (lvl < SREC.noise * 2.5) SREC.noise = SREC.noise * 0.95 + lvl * 0.05;
  var speaking = !SREC.an || lvl > Math.max(SREC.noise * 3, 0.012);
  if (speaking) { SREC.voiced = true; SREC.lastVoice = now; }
  var len = now - SREC.pieceAt, quiet = now - SREC.lastVoice;
  if ((SREC.voiced && len > SREC_MIN_PIECE_MS && quiet > SREC_PAUSE_MS) || len > SREC_MAX_PIECE_MS) srecCut();
  if (now - _sttStarted > STT_MAX_MS) speechStop();
}

/* One piece of recording: a recorder of its own, so each is a whole file. */
function srecPiece() {
  var chunks = [], rec;
  try { rec = SREC.mime ? new MediaRecorder(SREC.stream, { mimeType: SREC.mime }) : new MediaRecorder(SREC.stream); }
  catch (e) { srecFallback(); return; }
  var n = SREC.seq++, voiced = false;
  rec.ondataavailable = function (ev) { if (ev.data && ev.data.size) chunks.push(ev.data); };
  rec.onstop = function () {
    var blob = new Blob(chunks, { type: (rec.mimeType || SREC.mime || "audio/webm").split(";")[0] });
    if (voiced && blob.size > 800) srecSend(n, blob, 0); else { SREC.texts[n] = ""; srecFlush(); }
  };
  SREC.rec = rec; SREC.pieceAt = Date.now(); SREC.voiced = false; SREC.lastVoice = Date.now();
  rec._voiced = function () { voiced = true; };
  rec.start();
}
function srecCut() {
  var rec = SREC.rec; if (!rec) return;
  if (SREC.voiced && rec._voiced) rec._voiced();
  SREC.rec = null;
  try { rec.stop(); } catch (e) {}
  if (SREC.active && !SREC.stopping) srecPiece();
}

function srecLangParam() {
  var l = typeof speechLang === "function" ? speechLang(SREC.target) : "en-IN";
  return /^en/i.test(l) ? "en-IN" : l;
}
function srecSend(n, blob, attempt) {
  var gen = SREC.gen;   /* a piece of an earlier dictation never joins a later one */
  SREC.inFlight++;
  var dev = typeof usageInstallId === "function" ? usageInstallId() : "";
  var url = srecEndpoint() + "?lang=" + encodeURIComponent(srecLangParam()) + "&dev=" + encodeURIComponent(dev);
  fetch(url, { method: "POST", headers: srecHeaders(blob.type || "audio/webm"), body: blob })
    .then(function (r) { return r.json(); })
    .then(function (d) {
      if (gen !== SREC.gen) return;
      SREC.inFlight--;
      if (d && d.ok) { SREC.failures = 0; SREC.texts[n] = String(d.text || ""); srecFlush(); return; }
      srecFailed(n, blob, attempt, d && d.reason);
    }, function () { if (gen !== SREC.gen) return; SREC.inFlight--; srecFailed(n, blob, attempt, "network"); });
}
var SREC_REASON = { daily_limit: "The voice service is used up for today", no_credit: "The voice service needs topping up",
  key_rejected: "The voice service is not working on the server", not_set_up: "The voice service is not set up on the server" };
function srecFailed(n, blob, attempt, reason) {
  if (attempt < 1 && (reason === "network" || reason === "busy" || reason === "stt_error" || reason === "server")) {
    setTimeout(function () { srecSend(n, blob, attempt + 1); }, 1200);
    return;
  }
  SREC.texts[n] = ""; srecFlush();
  if (SREC_REASON[reason]) SREC.ready = false;
  if (!SREC.active) return;
  srecFallback((SREC_REASON[reason] || "The voice service is not answering") + ", so this phone's own voice typing has taken over.");
}

/* Pieces come back in any order; the words join the box in the order said. */
function srecFlush() {
  while (Object.prototype.hasOwnProperty.call(SREC.texts, SREC.next)) {
    var t = SREC.texts[SREC.next]; delete SREC.texts[SREC.next]; SREC.next++;
    if (t) { _sttRawBuffer = (_sttRawBuffer ? _sttRawBuffer + " " : "") + t.trim(); }
  }
  if (SREC.target && SREC.active) _sttShow(SREC.target, "");
  if (SREC.stopping && SREC.inFlight <= 0 && SREC.next >= SREC.seq) srecDone();
}

function srecRelease() {
  if (SREC.timer) { clearInterval(SREC.timer); SREC.timer = null; }
  try { if (SREC.stream) SREC.stream.getTracks().forEach(function (t) { t.stop(); }); } catch (e) {}
  try { if (SREC.ctx && SREC.ctx.close) SREC.ctx.close(); } catch (e) {}
  SREC.stream = null; SREC.ctx = null; SREC.an = null;
}
/* Beside Voice, once the server has Sarvam: which service hears the dictation. */
function srecPickerHtml() {
  if (SREC.ready !== true) return "";
  var on = srecConsent() === "on";
  return '<select class="vb-lang" aria-label="Voice service" onchange="srecSetConsent(this.value)">' +
    '<option value="on"' + (on ? " selected" : "") + ">Sarvam voice</option>" +
    '<option value="off"' + (on ? "" : " selected") + ">Phone's own voice</option></select>";
}

/* Stop: the last piece is sent, and the dictation ends when every piece is back. */
function srecStop() {
  if (!SREC.active) return;
  SREC.active = false; SREC.stopping = true;
  _sttActive = false;
  updateVoiceBtn(SREC.target, false);
  speechSetStatus(SREC.target, "Writing out the last words…", "live");
  srecCut();
  srecRelease();
  setTimeout(function () { if (SREC.stopping) srecDone(); }, 20000);
  srecFlush();
}
function srecDone() {
  if (!SREC.stopping) return;
  SREC.stopping = false;
  var t = SREC.target; SREC.target = null;
  _sttTarget = null; _sttActive = false;
  finishSpeechInput(t, _sttRawBuffer);
}
/* The server failed: the browser's own recogniser carries on, words kept. */
function srecFallback(note) {
  var t = SREC.target, rec = SREC.rec;
  SREC.active = false; SREC.rec = null;
  try { if (rec) { rec.onstop = null; rec.stop(); } } catch (e) {}
  srecRelease();
  var Ctor = typeof speechRecognitionCtor === "function" ? speechRecognitionCtor() : null;
  if (!t) return;
  if (!Ctor) { _sttFail(t, "unsupported"); return; }
  _sttActive = true; _sttTarget = t; _sttLangNow = speechLang(t);
  speechSetStatus(t, note || "This phone's own voice typing has taken over.", "live");
  _sttRun(Ctor, t);
}

if (typeof window !== "undefined") setTimeout(function () { srecCheck(); }, 1500);
