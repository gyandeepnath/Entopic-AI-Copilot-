/* ═══════════════════════════════════════════════════════════════ */
/* ENTOPIC — SPEECH ENGINE                                         */
/* Voice-to-text using Web Speech API (Chrome)                     */
/* Live transcription preview during recording                     */
/* AI parsing of spoken complaints into structured tokens          */
/* ═══════════════════════════════════════════════════════════════ */
"use strict";


/* ═══════════════════════════════════════════════════════════════ */
/* STATE                                                           */
/* Rebuilt in v1.14.0. What the old version got wrong, on phones:  */
/*  - it asked getUserMedia for the microphone first and started    */
/*    recognition in the promise, outside the tap, and while the    */
/*    stream was still closing: Android refused or heard nothing;   */
/*  - continuous mode on Android repeats earlier results, so words  */
/*    came back doubled;                                            */
/*  - "[Recording — speak now...]" was written INTO the box and     */
/*    could be saved as the complaint; anything typed before was    */
/*    wiped;                                                        */
/*  - errors went to the console, so a blocked microphone looked    */
/*    like nothing happening.                                       */
/* Now: recognition starts inside the tap; on Android it runs one   */
/* phrase at a time and restarts; the box only ever holds real      */
/* words, added after what was there; what it is hearing and every  */
/* problem is shown in plain words under the box; and when you stop,*/
/* the words fill the boxes they describe (see speechAutoFill).     */
/* ═══════════════════════════════════════════════════════════════ */

var _sttRecognizer = null;
var _sttActive = false;
var _sttRawBuffer = "";        /* every final phrase of this dictation */
var _sttSession = "";          /* final words of the current recognizer run */
var _sttBase = "";             /* what the box held before dictation */
var _sttTarget = null;
var _sttStarted = 0;
var _sttStatus = {};           /* targetId -> { text, kind } shown under the box */
var _sttLastFill = null;       /* what the last dictation filled, for Undo */
var _sttInterim = "";          /* words still being heard */
var _sttStopping = false;      /* Stop tapped; waiting for the last words */
var _sttEmptyRuns = 0;         /* runs in a row that heard nothing (phones) */
var _sttStopTimer = null;
var STT_MAX_MS = 3 * 60 * 1000;

function speechRecognitionCtor() {
  if (typeof window === "undefined") return null;
  return window.SpeechRecognition || window.webkitSpeechRecognition || null;
}
function speechSupported() { return !!speechRecognitionCtor(); }
function speechIsAndroid() {
  try { return /Android/i.test(navigator.userAgent || ""); } catch (e) { return false; }
}
/* English as spoken here: the device's own English variant, else Indian
   English (most users), never a fixed en-US. */
function speechLang() {
  var l = "";
  try { l = String((navigator.languages && navigator.languages[0]) || navigator.language || ""); } catch (e) {}
  return /^en(-|$)/i.test(l) ? l : "en-IN";
}

/* The plain-words message for each recognition error. */
function speechErrorText(code) {
  switch (code) {
    case "not-allowed":
    case "service-not-allowed":
      return "The microphone is blocked for this site. Allow it in the browser: tap the lock or settings icon beside the address, then Microphone, then Allow. In the installed app, allow it under the phone's Settings, Apps, Chrome, Permissions.";
    case "audio-capture":
      return "No microphone was found, or another app is using it. Close the other app and try again.";
    case "network":
      return "Voice typing needs an internet connection in this browser. You can still type, or use the microphone key on your phone's keyboard.";
    case "no-speech":
      return "Nothing was heard. Tap Voice and speak a little closer to the phone.";
    case "language-not-supported":
      return "This browser cannot take dictation in English here. Use the microphone key on your phone's keyboard instead.";
    case "unsupported":
      return "Voice typing is not available in this browser. Use Chrome or Safari, or tap the microphone key on your phone's keyboard to dictate into the box.";
    default:
      return "Voice typing stopped (" + String(code || "unknown") + "). Tap Voice to try again.";
  }
}

function _sttEsc(s) {
  if (typeof esc === "function") return esc(s);
  return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) {
    return { "&": "&amp;", "<": "&lt;", ">": "&gt;", "\"": "&quot;", "'": "&#39;" }[c];
  });
}

/* The line under the box: what it is hearing, what it filled, or what went
   wrong. pgCC() draws it too (speechStatusHtml), so a repaint keeps it. */
function speechSetStatus(targetId, text, kind) {
  if (text) _sttStatus[targetId] = { text: String(text), kind: kind || "info" };
  else delete _sttStatus[targetId];
  if (typeof document === "undefined") return;
  var box = document.getElementById("vbLive_" + targetId);
  if (!box) {
    var el = document.getElementById(targetId);
    if (!el || !el.insertAdjacentHTML) return;
    el.insertAdjacentHTML("afterend", '<div class="vb-live" id="vbLive_' + _sttEsc(targetId) + '" aria-live="polite"></div>');
    box = document.getElementById("vbLive_" + targetId);
    if (!box) return;
  }
  box.innerHTML = speechStatusInner(targetId);
  box.className = "vb-live" + (_sttStatus[targetId] ? " vb-live-" + _sttStatus[targetId].kind : "");
}
function speechStatusInner(targetId) {
  var st = _sttStatus[targetId];
  if (!st) return "";
  var h = _sttEsc(st.text).replace(/\n/g, "<br>");
  if (st.kind === "filled" && _sttLastFill && _sttLastFill.target === targetId) {
    h += ' <button type="button" class="vb-undo" onclick="speechUndoFill()">Undo filling</button>';
  }
  return h;
}
function speechStatusHtml(targetId) {
  var st = _sttStatus[targetId];
  return '<div class="vb-live' + (st ? " vb-live-" + st.kind : "") + '" id="vbLive_' + _sttEsc(targetId) +
    '" aria-live="polite">' + speechStatusInner(targetId) + '</div>';
}


/* ═══════════════════════════════════════════════════════════════ */
/* TOGGLE VOICE INPUT — the Voice button                           */
/* ═══════════════════════════════════════════════════════════════ */

function togVoice(targetId) {
  if (_sttActive) { speechStop(); return; }
  var Ctor = speechRecognitionCtor();
  if (!Ctor) { speechSetStatus(targetId, speechErrorText("unsupported"), "error"); return; }
  if (typeof location !== "undefined" && location.protocol === "http:" &&
      !/^(localhost|127\.0\.0\.1)$/.test(location.hostname || "")) {
    speechSetStatus(targetId, "Voice typing needs the secure (https) address of Entopic.", "error");
    return;
  }
  /* Started here, inside the tap: a browser only opens the microphone for
     a recognizer started by the person's own gesture. */
  startSpeechRecognition(targetId);
}

function startSpeechRecognition(targetId) {
  var Ctor = speechRecognitionCtor();
  if (!Ctor) { speechSetStatus(targetId, speechErrorText("unsupported"), "error"); return; }
  var el = (typeof document !== "undefined") ? document.getElementById(targetId) : null;
  _sttTarget = targetId;
  _sttRawBuffer = "";
  _sttSession = "";
  _sttBase = el ? String(el.value || "") : "";
  _sttStarted = Date.now();
  _sttInterim = "";
  _sttEmptyRuns = 0;
  _sttStopping = false;
  _sttActive = true;
  updateVoiceBtn(targetId, true);
  speechSetStatus(targetId, "Listening. Speak, then tap Stop.", "live");
  _sttRun(Ctor, targetId);
}

function _sttRun(Ctor, targetId) {
  var rec;
  try { rec = new Ctor(); } catch (e) { _sttFail(targetId, "unsupported"); return; }
  var android = speechIsAndroid();
  /* Android Chrome repeats earlier results in continuous mode; one phrase
     per run, restarted on end, gives each phrase once. */
  rec.continuous = !android;
  rec.interimResults = true;
  rec.lang = speechLang();
  rec.maxAlternatives = 1;
  _sttSession = "";

  rec.onresult = function (event) {
    if (!(_sttActive || _sttStopping) || rec !== _sttRecognizer) return;
    var fin = "", interim = "";
    /* Rebuilt from the whole list each time, so nothing is added twice. */
    for (var i = 0; i < event.results.length; i++) {
      var r = event.results[i];
      var t = (r && r[0] && r[0].transcript) ? String(r[0].transcript) : "";
      if (r.isFinal) fin += (fin && !/^\s/.test(t) ? " " : "") + t;
      else interim += t;
    }
    _sttSession = fin.trim();
    _sttInterim = interim.trim();
    if (_sttSession || _sttInterim) _sttEmptyRuns = 0;
    _sttShow(targetId, _sttInterim);
  };

  rec.onerror = function (event) {
    if (rec !== _sttRecognizer) return;
    var code = event && event.error;
    if (code === "aborted") return;
    if (_sttStopping) { _sttFinishNow(); return; }
    /* Silence on a phone ends a run; keep listening until Stop. */
    if (code === "no-speech" && _sttActive && (_sttRawBuffer || android)) return;
    _sttCommitSession();
    _sttFail(targetId, code);
  };

  rec.onend = function () {
    if (rec !== _sttRecognizer) return;
    if (_sttStopping) { _sttFinishNow(); return; }
    var heard = !!_sttSession;
    _sttCommitSession();
    /* A phone restarts after each phrase; two silent runs in a row means
       the person has finished. */
    if (android && !heard) _sttEmptyRuns++;
    if (android && _sttEmptyRuns >= 2 && _sttRawBuffer) { speechStop(); return; }
    if (_sttActive && Date.now() - _sttStarted < STT_MAX_MS) {
      try { _sttRun(Ctor, targetId); return; } catch (e) { /* fall through */ }
    }
    if (_sttActive) speechStop();
  };

  _sttRecognizer = rec;
  try { rec.start(); }
  catch (e) { _sttFail(targetId, (e && /not-allowed|NotAllowed/i.test(String(e.name || e.message))) ? "not-allowed" : "start"); }
}

/* A run's final words join the dictation once, when the run ends. */
function _sttCommitSession() {
  if (_sttSession) {
    _sttRawBuffer = (_sttRawBuffer ? _sttRawBuffer + " " : "") + _sttSession;
    _sttSession = "";
  }
}

/* The box shows only real words: what was there, plus what was dictated. */
function speechJoin(base, added) {
  base = String(base || "").replace(/\s+$/, "");
  added = String(added || "").trim();
  if (!added) return base;
  if (!base) return added.charAt(0).toUpperCase() + added.slice(1);
  return base + (/[.!?]$/.test(base) ? " " : ", ") + added;
}
function _sttShow(targetId, interim) {
  var words = (_sttRawBuffer + " " + _sttSession).trim();
  var el = (typeof document !== "undefined") ? document.getElementById(targetId) : null;
  if (el) el.value = speechJoin(_sttBase, words);
  speechSetStatus(targetId, interim ? "Hearing: " + interim : "Listening. Speak, then tap Stop.", "live");
}

function _sttFail(targetId, code) {
  var had = _sttRawBuffer;
  _sttActive = false;
  _sttStopping = false;
  _sttTarget = null;
  try { if (_sttRecognizer) _sttRecognizer.abort(); } catch (e) {}
  _sttRecognizer = null;
  updateVoiceBtn(targetId, false);
  if (had) finishSpeechInput(targetId, had);
  speechSetStatus(targetId, speechErrorText(code), "error");
}

/* Stop asks the recognizer for its last words, which arrive after stop();
   the dictation finishes when they do, or after 1.5 s at the most. */
function speechStop() {
  var rec = _sttRecognizer;
  _sttActive = false;
  if (!rec) { _sttFinishNow(); return; }
  _sttStopping = true;
  updateVoiceBtn(_sttTarget, false);
  speechSetStatus(_sttTarget, "Finishing…", "live");
  if (_sttStopTimer) clearTimeout(_sttStopTimer);
  _sttStopTimer = setTimeout(_sttFinishNow, 1500);
  try { rec.stop(); } catch (e) { _sttFinishNow(); }
}
function _sttFinishNow() {
  if (_sttStopTimer) { clearTimeout(_sttStopTimer); _sttStopTimer = null; }
  var targetId = _sttTarget;
  if (!targetId) return;
  _sttStopping = false;
  _sttActive = false;
  try { if (_sttRecognizer) _sttRecognizer.abort(); } catch (e) {}
  _sttRecognizer = null;
  /* Words still being heard when Stop was tapped are kept, not lost. */
  if (!_sttSession && _sttInterim) _sttSession = _sttInterim;
  _sttInterim = "";
  _sttCommitSession();
  _sttTarget = null;
  updateVoiceBtn(targetId, false);
  finishSpeechInput(targetId, _sttRawBuffer);
}


/* ═══════════════════════════════════════════════════════════════ */
/* AUTO-FILL — the boxes the words describe                         */
/* Offline, no AI. Reads the same words the engine reads and fills  */
/* only what is still empty: symptom chips (through the engine's    */
/* own complaint reader, which already skips "no pain" and the      */
/* like), onset, duration and course, and FOLDARS onset, location   */
/* and duration. Nothing a clinician chose is changed, and "Undo    */
/* filling" takes back exactly what was added.                      */
/* ═══════════════════════════════════════════════════════════════ */

var _STT_NUM = "(\\d+|a|an|one|two|three|four|five|six|seven|eight|nine|ten|eleven|twelve|few|couple of|several)";

function speechExtract(text) {
  var t = " " + String(text || "").toLowerCase().replace(/[\u2019']/g, "'")
    .replace(/\b\d{1,3}[\s-]*(?:years?|yrs?)[\s-]*old\b|\baged?\s+\d{1,3}\b/g, " ") + " ";
  var out = { symptoms: [], onset: "", duration: "", durationText: "", course: "", side: "" };

  /* Symptoms: only real chips. */
  var valid = {};
  if (typeof SYM_CATS !== "undefined") {
    for (var cat in SYM_CATS) {
      if (!Object.prototype.hasOwnProperty.call(SYM_CATS, cat)) continue;
      for (var k in SYM_CATS[cat]) if (Object.prototype.hasOwnProperty.call(SYM_CATS[cat], k)) valid[k] = true;
    }
  }
  /* The reader's words and the chips' names can differ ("blur" against
     "blurred_vision"); both are put in the engine's canonical form. */
  var canon = function (x) { try { return (typeof canonicalToken === "function" && canonicalToken(x)) || x; } catch (e) { return x; } };
  var byCanon = {};
  Object.keys(valid).forEach(function (k) { var c = canon(k); if (!byCanon[c]) byCanon[c] = k; });
  if (typeof parseComplaintText === "function") {
    var toks = [];
    try { toks = parseComplaintText(t) || []; } catch (e) { toks = []; }
    toks.forEach(function (x) {
      var key = valid[x] ? x : byCanon[canon(x)];
      if (key && out.symptoms.indexOf(key) < 0) out.symptoms.push(key);
    });
  }

  var neg = function (re) { return new RegExp("\\b(?:not|no|never)\\s+(?:\\w+\\s+)?" + re.source, "i").test(t); };

  /* Duration: "for 3 days", "since two weeks", "past few months". */
  var dm = new RegExp("\\b(?:for|since|past|last|about|almost|nearly|over)?\\s*(?:the\\s+)?(?:past\\s+|last\\s+)?" + _STT_NUM + "\\s+(hour|hr|day|week|wk|month|year|yr)s?\\b", "i").exec(t);
  if (dm) {
    var u = dm[2].toLowerCase();
    out.duration = /^h/.test(u) ? "hours" : /^d/.test(u) ? "days" : /^w/.test(u) ? "weeks" : /^m/.test(u) ? "months" : "years";
    out.durationText = (dm[1] + " " + dm[2] + "s").replace(/^(a|an|one) (\w+)s$/, "$1 $2");
  } else if (/\b(?:since|from)\s+(?:this\s+)?(?:morning|afternoon|evening)\b|\btoday\b|\bfew hours\b|\ban hour\b/.test(t)) {
    out.duration = "hours"; out.durationText = "since today";
  } else if (/\b(?:since|from)\s+(?:yesterday|last night)\b|\byesterday\b|\blast night\b/.test(t)) {
    out.duration = "days"; out.durationText = "since yesterday";
  }

  /* Onset. */
  if (/\bsudden(?:ly)?\b|\ball of a sudden\b|\babrupt(?:ly)?\b|\bout of nowhere\b/.test(t) && !neg(/sudden/)) out.onset = "acute";
  else if (/\bgradual(?:ly)?\b|\bslowly\b|\bover time\b|\blittle by little\b/.test(t) && !neg(/gradual/)) out.onset = "gradual";
  else if (/\bcomes? and goes?\b|\bon and off\b|\boff and on\b|\bintermittent(?:ly)?\b|\bnow and then\b/.test(t)) out.onset = "intermittent";
  else if (/\bkeeps? coming back\b|\brecurr(?:ent|ing|s)?\b|\bhappened before\b|\bagain\b/.test(t)) out.onset = "recurrent";
  else if (/\bevery (?:spring|summer|winter|monsoon|season|year at)\b|\bseasonal\b/.test(t)) out.onset = "seasonal";
  else if (/\bprogressive(?:ly)?\b/.test(t)) out.onset = "progressive";

  /* Course. */
  if (/\b(?:getting|got|becoming|became|is|it's)\s+(?:a lot |much |a bit |slightly )?worse\b|\bworsening\b|\bworse and worse\b/.test(t)) out.course = "worsening";
  else if (/\b(?:getting|got)\s+(?:a bit |slightly |much )?better\b|\bimproving\b|\bimproved\b/.test(t)) out.course = "improving";
  else if (/\bno change\b|\bunchanged\b|\bsame as before\b|\bstayed the same\b|\bstable\b/.test(t)) out.course = "stable";
  else if (/\bcomes? and goes?\b|\bfluctuat|\bup and down\b/.test(t)) out.course = "variable";

  /* Which eye. */
  var right = /\bright (?:eye|side)\b|\bin the right\b/.test(t), left = /\bleft (?:eye|side)\b|\bin the left\b/.test(t);
  if (/\bboth (?:eyes|sides)\b|\beach eye\b/.test(t) || (right && left)) out.side = "OU";
  else if (right) out.side = "OD";
  else if (left) out.side = "OS";
  return out;
}

/* Fill what is empty; return what was filled, for the summary and Undo. */
function speechAutoFill(text) {
  if (typeof V === "undefined" || !V) return null;
  var x = speechExtract(text);
  var did = { symptoms: [], temporal: {}, foldarq: {} };
  if (!Array.isArray(V.symptoms)) V.symptoms = [];
  x.symptoms.forEach(function (s) { if (V.symptoms.indexOf(s) < 0) { V.symptoms.push(s); did.symptoms.push(s); } });
  if (!V.temporal || typeof V.temporal !== "object") V.temporal = { onset: "", duration: "", course: "" };
  ["onset", "duration", "course"].forEach(function (k) {
    if (x[k] && !V.temporal[k]) { V.temporal[k] = x[k]; did.temporal[k] = x[k]; }
  });
  if (!V.foldarq || typeof V.foldarq !== "object") V.foldarq = {};
  var onsetWord = { acute: "Sudden", gradual: "Gradual", intermittent: "Intermittent", recurrent: "Recurrent", seasonal: "Seasonal", progressive: "Progressive" };
  var fq = { O: x.onset ? onsetWord[x.onset] : "", L: x.side, D: x.durationText };
  Object.keys(fq).forEach(function (k) {
    if (fq[k] && !String(V.foldarq[k] || "").trim()) { V.foldarq[k] = fq[k]; did.foldarq[k] = fq[k]; }
  });
  var n = did.symptoms.length + Object.keys(did.temporal).length + Object.keys(did.foldarq).length;
  return n ? did : null;
}

function speechFillSummary(did) {
  if (!did) return "";
  var bits = [];
  var label = function (tok) {
    if (typeof SYM_CATS !== "undefined") {
      for (var c in SYM_CATS) if (SYM_CATS[c] && Object.prototype.hasOwnProperty.call(SYM_CATS[c], tok)) return SYM_CATS[c][tok];
    }
    return tok;
  };
  if (did.symptoms.length) bits.push(did.symptoms.map(label).join(", "));
  var t = did.temporal;
  if (t.onset) bits.push("onset " + t.onset.replace("acute", "sudden"));
  if (t.duration) bits.push("duration " + t.duration);
  if (t.course) bits.push("course " + t.course);
  if (did.foldarq.L) bits.push("eye " + did.foldarq.L);
  return "Filled from your words: " + bits.join("; ") + ". Check them; tap a box to change it.";
}

function speechUndoFill() {
  var f = _sttLastFill;
  if (!f || typeof V === "undefined" || !V) return;
  (f.did.symptoms || []).forEach(function (s) {
    var i = V.symptoms.indexOf(s); if (i >= 0) V.symptoms.splice(i, 1);
  });
  Object.keys(f.did.temporal || {}).forEach(function (k) { if (V.temporal && V.temporal[k] === f.did.temporal[k]) V.temporal[k] = ""; });
  Object.keys(f.did.foldarq || {}).forEach(function (k) { if (V.foldarq && V.foldarq[k] === f.did.foldarq[k]) V.foldarq[k] = ""; });
  /* History put back as it was, and the whole dictation back in the box. */
  (f.hx || []).slice().reverse().forEach(function (d) { if (d.obj) d.obj[d.key] = d.before; });
  if (f.hx && f.hx.length && typeof f.cc === "string") {
    V.cc = f.cc;
    var el = (typeof document !== "undefined") ? document.getElementById(f.target) : null;
    if (el) el.value = V.cc;
  }
  _sttLastFill = null;
  speechSetStatus(f.target, "Filling undone. Your words are still in the box.", "info");
  _sttRefresh();
}

function _sttRefresh() {
  if (typeof runDiagnosticEngine === "function") runDiagnosticEngine();
  if (typeof renderMain === "function") renderMain();
  if (typeof renderAdvisory === "function") renderAdvisory();
  if (typeof renderSidebar === "function") renderSidebar();
  if (typeof doSave === "function") { try { doSave(); } catch (e) {} }
}



/* ═══════════════════════════════════════════════════════════════ */
/* ORGANISE A DICTATED HISTORY (offline, no AI)                     */
/* A spoken history arrives as one run of words, often with no      */
/* full stops. It is split at the points where a speaker moves on   */
/* ("she is diabetic", "mother has glaucoma", "taking metformin"),  */
/* each part is put under the heading it belongs to, the complaint  */
/* stays in the complaint box (the engine reads it), and the rest   */
/* goes to the history steps, only into what is empty or added      */
/* after what is there. Words are moved, never reworded. Rules, not */
/* understanding: an AI service, when connected, does better.       */
/* ═══════════════════════════════════════════════════════════════ */

var STT_SECTION_ORDER = ["complaint", "ocular", "medical", "medications", "allergies", "family", "social"];
var STT_SECTION_TITLE = { complaint: "Complaint", ocular: "Past eye history", medical: "Medical history",
  medications: "Medicines", allergies: "Allergies", family: "Family history", social: "Work and lifestyle" };

function speechSegments(text) {
  /* "family history of" must not also split at "history of". */
  var t = " " + String(text || "").replace(/\s+/g, " ").trim().replace(/\bfamily history of\b/gi, "familyhistoryof") + " ";
  var CUE = /\s+(?=(?:(?:and|also|but|plus|then)\s+)?(?:(?:he|she|they|i|patient|the patient)\s+(?:am|is|was|has|had|have|takes|take|uses|use|wears|wear|smokes|works|drinks|is on|was on|got|underwent)\b|(?:history|h\/o) of\b|family history\b|familyhistoryof\b|(?:his|her|my|their)\s+(?:mother|father|mom|dad|brother|sister|son|daughter|parents|grandmother|grandfather|family)\b|(?:mother|father|brother|sister)\s+(?:has|had|is|was|also)\b|known case\b|allergic\b|allerg(?:y|ies)\s+(?:to|is|are)\b|on (?:tablets|insulin|medication|medicines|eye drops)\b|taking\b|works as\b|no known\b|smokes\b|does not smoke\b|(?:had|underwent|got)\s+(?:\w+\s+){0,2}(?:surgery|operation|lasik|laser)\b|(?:are|do|did|have)\s+you\b|(?:is|does|did|has)\s+(?:he|she)\s+(?:on|have|take|taking|use|using|had|got)\b|any\s+(?:history|allerg\w*|medicines?|medication|tablets?|drops|surgery|operation|family|eye|other)\b))/gi;
  var parts = [];
  t.split(/[.?!;\n]+/).forEach(function (sent) {
    var bits = sent.replace(CUE, "\u0001").split("\u0001").map(speechTidySegment)
      .filter(function (p) { return p && !/^(?:and|also|but|plus|then|so|any|yes|no|ok|okay)$/i.test(p); });
    /* A cue can cut a phrase short ("my | father has", "no known drug |
       allergies"); a piece of one or two words joins its neighbour. */
    var merged = [];
    bits.forEach(function (p, i) {
      /* "I am | allergic to …": the speaker's own words go with what follows. */
      var tail = /\s+((?:i|he|she|they|patient)\s+(?:am|is|are|was)|i'm|he's|she's)$/i.exec(p);
      if (tail && i < bits.length - 1) { bits[i + 1] = tail[1] + " " + bits[i + 1]; p = p.slice(0, tail.index); }
      var short = p.split(/\s+/).length <= 2;
      if (short && i < bits.length - 1 && /^(?:my|his|her|their|i|he|she|the|a|an|no|(?:i|he|she|they)\s+(?:am|is|are|was)|i'm)$/i.test(p)) bits[i + 1] = p + " " + bits[i + 1];
      else if (short && merged.length && speechSectionOf(p) === "complaint") merged[merged.length - 1] += " " + p;
      else merged.push(p);
    });
    merged.forEach(function (p) { if (p.length > 1) parts.push(p); });
  });
  return parts;
}

/* A conversation, not only a dictation: the clinician's question frames are
   taken off ("are you on any medicines yes metformin" -> "medicines:
   metformin"), and a bare "no" answering the question says so ("any
   allergy no" -> "No allergy"). */
function speechTidySegment(p) {
  p = String(p || "").replace(/familyhistoryof/g, "family history of").trim()
    .replace(/^(?:and|also|but|plus|then|so|okay|ok|right)\s+/i, "")
    .replace(/^(?:what brings you(?:\s+(?:here|in|today))*|how can i help(?:\s+you)?|tell me(?:\s+about it)?)\s*/i, "")
    .replace(/^(?:are|do|did|have)\s+you\s+(?:been\s+)?(?:on|have|had|take|taking|use|using|got|ever had)?\s*(?:any\s+)?/i, "")
    .replace(/^(?:is|does|did|has)\s+(?:he|she)\s+(?:on|have|has|had|take|taking|use|using|got)\s*(?:any\s+)?/i, "")
    .replace(/^any\s+/i, "")
    .replace(/\s+(?:and|also|but|plus|then|so|any)\s*$/i, "").trim();
  if (/\s+(?:no|nope|none|never|not really)$/i.test(p)) p = "No " + p.replace(/\s+(?:no|nope|none|never|not really)$/i, "");
  p = p.replace(/\s+(?:yes|yeah|yes doctor|haan)\s+/i, ": ").replace(/\s+(?:yes|yeah|yes doctor|haan)$/i, "").trim();
  return p;
}

function speechSectionOf(seg) {
  var s = " " + seg.toLowerCase() + " ";
  if (/\ballerg/.test(s)) return "allergies";
  if (/\b(?:mother|father|mom|dad|brother|sister|son|daughter|parents?|grand(?:mother|father|parents?)|family|siblings?)\b/.test(s)) return "family";
  if (/\b(?:taking|takes|tablets?|medicines?|medication|insulin|metformin|amlodipine|telmisartan|steroids?|on (?:eye )?drops)\b/.test(s)) return "medications";
  if (/\b(?:diabet\w*|sugar|blood pressure|hypertens\w*|bp|thyroid|asthma|heart|cardiac|kidney|arthritis|migraine|cholesterol|stroke|known case|tuberculosis|tb|hiv|pregnan\w*)\b/.test(s)) return "medical";
  if (/\b(?:wears?|wearing|uses?|using|used to wear)\s+(?:\w+\s+){0,2}(?:glasses|spectacles|specs|contact lens\w*|lenses)\b|\b(?:had|underwent|got)\s+(?:\w+\s+){0,2}(?:surgery|operation|lasik|laser|cataract)\b|\b(?:operated|lasik|surgery)\b|\blast eye (?:test|check|checkup|exam)\b|\b(?:lazy eye|squint since)\b/.test(s)) return "ocular";
  if (/\b(?:smok\w*|cigarettes?|tobacco|alcohol|drinks?|works? as|works? in|job|occupation|profession|student in|hours (?:a day )?(?:on|of) (?:the )?(?:screen|computer|phone|mobile)|drives? for)\b/.test(s)) return "social";
  return "complaint";
}

function speechOrganise(text) {
  var out = {};
  STT_SECTION_ORDER.forEach(function (k) { out[k] = []; });
  speechSegments(text).forEach(function (seg) { out[speechSectionOf(seg)].push(seg); });
  return out;
}

function _sttDeLabel(x) { return String(x || "").replace(/^(?:medicines?|medications?|tablets?|drops|allerg(?:y|ies))\s*:\s*/i, ""); }
function _sttCap(x) { x = String(x || "").trim(); return x ? x.charAt(0).toUpperCase() + x.slice(1) : x; }
function _sttNeg(seg) {
  var kept = seg;
  try { if (typeof stripNegatedPhrases === "function") kept = stripNegatedPhrases(seg); } catch (e) {}
  return kept;
}

/* The history steps: text added (never replaced), and the yes/no boxes the
   words plainly say, never against a "no". Every change is recorded for
   Undo with what was there before. */
function speechFillHistory(org) {
  if (typeof V === "undefined" || !V) return [];
  var did = [];
  var setText = function (obj, key, words, label) {
    if (!obj || !words) return;
    var before = String(obj[key] || "");
    obj[key] = before.trim() ? before.replace(/\s+$/, "") + "; " + _sttCap(words) : _sttCap(words);
    did.push({ obj: obj, key: key, before: before, label: label });
  };
  var setFlag = function (obj, key, test, segs, label) {
    if (!obj || obj[key] === true) return;
    if (!segs.some(function (sg) { return test.test(" " + _sttNeg(sg).toLowerCase() + " "); })) return;
    did.push({ obj: obj, key: key, before: obj[key], label: label });
    obj[key] = true;
  };
  V.hxO = V.hxO || {}; V.hxM = V.hxM || {}; V.hxF = V.hxF || {}; V.hxS = V.hxS || {};
  var j = function (a) { return a.map(_sttDeLabel).join("; "); };
  if (org.ocular.length) {
    var surg = org.ocular.filter(function (x) { return /surgery|operat|lasik|laser|cataract/i.test(x); });
    var rest = org.ocular.filter(function (x) { return surg.indexOf(x) < 0; });
    if (surg.length) setText(V.hxO, "surgeries", j(surg), "Eye surgery");
    if (rest.length) setText(V.hxO, "conditions", j(rest), "Past eye history");
  }
  if (org.medical.length) {
    setText(V.hxM, "conditions", j(org.medical), "Medical history");
    setFlag(V.hxM, "dm", /\b(?:diabet\w*|sugar)\b/, org.medical, "Diabetes");
    setFlag(V.hxM, "htn", /\b(?:blood pressure|hypertens\w*|bp)\b/, org.medical, "High blood pressure");
    setFlag(V.hxM, "thyroid", /\bthyroid\b/, org.medical, "Thyroid");
    setFlag(V.hxM, "asthma", /\basthma\b/, org.medical, "Asthma");
    setFlag(V.hxM, "migraine", /\bmigraine\b/, org.medical, "Migraine");
  }
  if (org.medications.length) setText(V.hxM, "medications", j(org.medications), "Medicines");
  if (org.allergies.length) setText(V.hxM, "allergies", j(org.allergies), "Allergies");
  if (org.family.length) {
    setText(V.hxF, "details", j(org.family), "Family history");
    setFlag(V.hxF, "glaucoma", /\bglaucoma\b/, org.family, "Family: glaucoma");
    setFlag(V.hxF, "amd", /\bmacula\w*\b/, org.family, "Family: macular degeneration");
    setFlag(V.hxF, "rd", /\bretinal detachment\b|\bretina (?:came off|detached)\b/, org.family, "Family: retinal detachment");
    setFlag(V.hxF, "keratoconus", /\bkeratoconus\b/, org.family, "Family: keratoconus");
    setFlag(V.hxF, "strabismus", /\bsquint\b|\bstrabismus\b/, org.family, "Family: squint");
    setFlag(V.hxF, "dm", /\b(?:diabet\w*|sugar)\b/, org.family, "Family: diabetes");
  }
  if (org.social.length) {
    var soc = " " + org.social.join(" ").toLowerCase() + " ";
    var occ = null;
    org.social.forEach(function (sg) { occ = occ || /\bworks? (?:as|in) (?:an? )?([a-z][a-z ]{1,40}?)\s*$/.exec(sg.toLowerCase().trim()); });
    if (occ && !String(V.hxS.occupation || "").trim()) { did.push({ obj: V.hxS, key: "occupation", before: V.hxS.occupation || "", label: "Work" }); V.hxS.occupation = _sttCap(occ[1]); }
    if (!V.hxS.smoking && /\bsmok|\bcigarette|\btobacco/.test(soc)) {
      var sm = /\b(?:used to|quit|stopped|gave up|former)\b/.test(soc) ? "Former" : /\b(?:never|does ?n[o']t|do ?n[o']t|no)\s+(?:\w+\s+)?smok/.test(soc) ? "Never" : "Current";
      did.push({ obj: V.hxS, key: "smoking", before: "", label: "Smoking: " + sm }); V.hxS.smoking = sm;
    }
    var hrs = /\b(\d{1,2})\s*(?:hours|hrs)\b[^.]*?\b(?:screen|computer|phone|mobile|laptop)/.exec(soc);
    if (hrs && !String(V.hxS.vdu || "").trim()) { did.push({ obj: V.hxS, key: "vdu", before: V.hxS.vdu || "", label: "Screen hours " + hrs[1] }); V.hxS.vdu = hrs[1]; }
  }
  return did;
}

function speechOrganisedSummary(org, fill, hx) {
  var lines = [];
  STT_SECTION_ORDER.forEach(function (k) {
    if (org[k].length) lines.push(STT_SECTION_TITLE[k] + ": " + org[k].map(function (x) { return _sttCap(_sttDeLabel(x)); }).join("; ") + ".");
  });
  var ticked = speechFillSummary(fill);
  if (ticked) lines.push(ticked.replace(/ Check them; tap a box to change it\.$/, ""));
  var flags = hx.filter(function (d) { return d.obj && typeof d.obj[d.key] === "boolean"; }).map(function (d) { return d.label; });
  if (flags.length) lines.push("Ticked in history: " + flags.join(", ") + ".");
  lines.push("Check each step; tap any box to change it.");
  return lines.join("\n");
}

/* ═══════════════════════════════════════════════════════════════ */
/* FINISH SPEECH INPUT                                             */
/* ═══════════════════════════════════════════════════════════════ */

function finishSpeechInput(targetId, rawText) {
  var el = (typeof document !== "undefined" && targetId) ? document.getElementById(targetId) : null;
  rawText = String(rawText || "").trim();
  if (!rawText) {
    if (el) el.value = _sttBase;
    speechSetStatus(targetId, speechErrorText("no-speech"), "error");
    return;
  }
  var full = speechJoin(_sttBase, rawText);
  if (el) el.value = full;

  if (targetId !== "ccTA") {
    /* Any other box: the words go in, and the box's own handler saves them. */
    try { if (el && el.dispatchEvent) el.dispatchEvent(new window.Event("input", { bubbles: true })); } catch (e) {}
    speechSetStatus(targetId, "Added your words.", "info");
    return;
  }

  /* The complaint stays in the complaint box, where the engine reads it;
     history goes to the history steps. */
  var org = speechOrganise(rawText);
  var complaint = org.complaint.length ? org.complaint.map(_sttCap).join(". ") : "";
  var moved = STT_SECTION_ORDER.some(function (k) { return k !== "complaint" && org[k].length; });
  V.cc = moved ? speechJoin(_sttBase, complaint) : full;
  if (el) el.value = V.cc;
  V.cc_dictation = String((V.cc_dictation ? V.cc_dictation + "\n" : "") + rawText).slice(-4000);
  var did = speechAutoFill(complaint || rawText);
  var hx = moved ? speechFillHistory(org) : [];
  _sttLastFill = (did || hx.length) ? { target: targetId, did: did || { symptoms: [], temporal: {}, foldarq: {} }, hx: hx, cc: full, base: _sttBase } : null;
  if (moved) speechSetStatus(targetId, speechOrganisedSummary(org, did, hx), "filled");
  else speechSetStatus(targetId, did ? speechFillSummary(did) : "Added your words. Nothing else to fill from them; pick the boxes below.", did ? "filled" : "info");
  _sttRefresh();

  /* Then a careful AI sorting from Entopic's server, when it is set up. */
  if (rawText.length > 10) parseSpeechWithAI(rawText, el, full);
}


/* ═══════════════════════════════════════════════════════════════ */
/* AI ORGANISER (v1.14.0)                                           */
/* The offline sorting shows at once. The words, with names and     */
/* numbers removed (llmScrubPII), then go to the organise-voice     */
/* function on Entopic's server, which asks Claude to sort them     */
/* into the history sections. Its sorting replaces the offline      */
/* history when it comes back. The complaint box keeps the          */
/* patient's own words, which is what the engine reads; the AI's    */
/* wording is offered as V.cc_ai. Only real symptom chips are       */
/* ticked, and only empty FOLDARQ boxes are filled. Undo covers it. */
/* ═══════════════════════════════════════════════════════════════ */

var _sttAISeq = 0, _sttAINotSet = 0;   /* server has no AI key yet: ask again after 10 min */
function speechAIEndpoint() {
  if (typeof CLOUD_CONFIG === "undefined" || !CLOUD_CONFIG.url || !CLOUD_CONFIG.anonKey) return "";
  if (_sttAINotSet && Date.now() - _sttAINotSet < 600000) return "";
  try { if (localStorage.getItem("entopic_voice_ai") === "off") return ""; } catch (e) {}
  return CLOUD_CONFIG.url.replace(/\/+$/, "") + "/functions/v1/organise-voice";
}
var STT_AI_REASON = { daily_limit: "AI sorting is used up for today, so this is the offline sorting.",
  key_rejected: "AI sorting is not working on the server, so this is the offline sorting.",
  no_credit: "AI sorting is paused on the server, so this is the offline sorting." };

function parseSpeechWithAI(rawText, targetEl, fullText) {
  var url = speechAIEndpoint();
  if (!url || typeof fetch !== "function" || typeof SYM_CATS === "undefined") return;
  var keys = [];
  for (var c in SYM_CATS) for (var k in SYM_CATS[c]) keys.push(k);
  var id = (targetEl && targetEl.id) || "ccTA", seq = ++_sttAISeq, fill = _sttLastFill;
  var shown = _sttStatus[id] ? _sttStatus[id] : null;
  if (shown) speechSetStatus(id, shown.text + "\nSorting it more carefully with AI…", shown.kind);
  var tok = (typeof CLOUD !== "undefined" && CLOUD && CLOUD.session && CLOUD.session.access_token) || CLOUD_CONFIG.anonKey;
  var restore = function (note) {
    if (seq !== _sttAISeq || _sttLastFill !== fill) return;
    if (shown) speechSetStatus(id, shown.text + (note ? "\n" + note : ""), shown.kind);
  };
  fetch(url, { method: "POST",
    headers: { "Content-Type": "application/json", apikey: CLOUD_CONFIG.anonKey, Authorization: "Bearer " + tok },
    body: JSON.stringify({ text: (typeof llmScrubPII === "function" ? llmScrubPII(rawText) : rawText),
      symptoms: keys, install_id: (typeof usageInstallId === "function" ? usageInstallId() : "") }) })
  .then(function (r) { return r.json(); })
  .then(function (d) {
    if (seq !== _sttAISeq || _sttLastFill !== fill) return;   /* dictated again, or Undo */
    if (d && d.reason === "not_set_up") _sttAINotSet = Date.now();
    if (!d || !d.ok || !d.result) return restore(d && STT_AI_REASON[d.reason]);
    handleSpeechParseResponse(d.result, rawText, targetEl, fill);
  })
  .catch(function () { restore(""); });
}

function _sttAIList(a) {
  return Array.isArray(a) ? a.filter(function (x) { return typeof x === "string" && x.trim(); })
    .slice(0, 20).map(function (x) { return x.trim().slice(0, 300); }) : [];
}

function handleSpeechParseResponse(result, rawText, targetEl, fill) {
  var parsed = result;
  try { if (typeof parsed === "string") parsed = JSON.parse(parsed.replace(/```(?:json)?/g, "").trim()); } catch (e) { return false; }
  if (!parsed || typeof parsed !== "object" || typeof V === "undefined" || !V) return false;
  var id = (targetEl && targetEl.id) || (fill && fill.target) || "ccTA";
  var sec = (parsed.sections && typeof parsed.sections === "object") ? parsed.sections : {};
  var org = {};
  STT_SECTION_ORDER.forEach(function (k) { org[k] = _sttAIList(sec[k]); });

  /* The offline history comes out; the AI's goes in. */
  ((fill && fill.hx) || []).slice().reverse().forEach(function (d) { if (d.obj) d.obj[d.key] = d.before; });
  var did = (fill && fill.did) || { symptoms: [], temporal: {}, foldarq: {} };
  did = { symptoms: did.symptoms.slice(), temporal: did.temporal, foldarq: Object.assign({}, did.foldarq) };

  /* Symptoms: ONLY tokens that are real chips; anything else is dropped. */
  var valid = {};
  for (var c in SYM_CATS) for (var k in SYM_CATS[c]) if (Object.prototype.hasOwnProperty.call(SYM_CATS[c], k)) valid[k] = true;
  if (!Array.isArray(V.symptoms)) V.symptoms = [];
  (Array.isArray(parsed.symptoms) ? parsed.symptoms : []).forEach(function (s) {
    if (typeof s !== "string" || !Object.prototype.hasOwnProperty.call(valid, s) || V.symptoms.indexOf(s) >= 0) return;
    V.symptoms.push(s); did.symptoms.push(s);
  });
  /* FOLDARQ: the seven letters only, short, and only into empty boxes. */
  if (!V.foldarq || typeof V.foldarq !== "object") V.foldarq = {};
  var fq = (parsed.foldarq && typeof parsed.foldarq === "object") ? parsed.foldarq : {};
  ["F", "O", "L", "D", "A", "R", "S"].forEach(function (k2) {
    var v = fq[k2];
    if (typeof v === "string" && v.trim() && !String(V.foldarq[k2] || "").trim()) { V.foldarq[k2] = v.trim().slice(0, 200); did.foldarq[k2] = V.foldarq[k2]; }
  });
  /* The model's wording is a suggestion; the engine reads the patient's. */
  V.cc_ai = (typeof parsed.chief_complaint === "string") ? parsed.chief_complaint.slice(0, 500) : "";

  var hist = {}; STT_SECTION_ORDER.forEach(function (k3) { hist[k3] = k3 === "complaint" ? [] : org[k3]; });
  var hx = speechFillHistory(hist);
  _sttLastFill = { target: id, did: did, hx: hx, cc: fill ? fill.cc : V.cc, base: fill ? fill.base : _sttBase };
  speechSetStatus(id, "Sorted with AI. Check it before you rely on it.\n" + speechOrganisedSummary(org, did, hx), "filled");
  _sttRefresh();
  return true;
}


/* ═══════════════════════════════════════════════════════════════ */
/* UPDATE VOICE BUTTON STATE                                       */
/* ═══════════════════════════════════════════════════════════════ */

function updateVoiceBtn(targetId, isRecording) {
  var buttons = document.querySelectorAll(".vb");
  for (var i = 0; i < buttons.length; i++) {
    var btn = buttons[i];
    if (btn.getAttribute("data-t") === targetId) {
      if (isRecording) {
        btn.classList.add("rec");
        btn.textContent = "⏹ Stop";
      } else {
        btn.classList.remove("rec");
        btn.textContent = "🎤 Voice";
      }
    } else {
      btn.classList.remove("rec");
      btn.textContent = "🎤 Voice";
    }
  }
}
