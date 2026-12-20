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
  var h = _sttEsc(st.text);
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
  var t = " " + String(text || "").toLowerCase().replace(/[\u2019']/g, "'") + " ";
  var out = { symptoms: [], onset: "", duration: "", durationText: "", course: "", side: "" };

  /* Symptoms: only real chips. */
  var valid = {};
  if (typeof SYM_CATS !== "undefined") {
    for (var cat in SYM_CATS) {
      if (!Object.prototype.hasOwnProperty.call(SYM_CATS, cat)) continue;
      for (var k in SYM_CATS[cat]) if (Object.prototype.hasOwnProperty.call(SYM_CATS[cat], k)) valid[k] = true;
    }
  }
  if (typeof parseComplaintText === "function") {
    var toks = [];
    try { toks = parseComplaintText(t) || []; } catch (e) { toks = []; }
    toks.forEach(function (x) { if (valid[x] && out.symptoms.indexOf(x) < 0) out.symptoms.push(x); });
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

  V.cc = full;
  var did = speechAutoFill(rawText);
  _sttLastFill = did ? { target: targetId, did: did } : null;
  speechSetStatus(targetId, did ? speechFillSummary(did) : "Added your words. Nothing else to fill from them; pick the boxes below.", did ? "filled" : "info");
  _sttRefresh();

  /* With an AI connection, its suggestions come on top, never instead. */
  if ((typeof llmAvailable === "function" ? llmAvailable() : (typeof API_KEY !== "undefined" && !!API_KEY)) && rawText.length > 10) {
    parseSpeechWithAI(rawText, el, full);
  }
}


/* ═══════════════════════════════════════════════════════════════ */
/* AI SPEECH PARSER                                                */
/* Sends raw speech text to Claude API for structured parsing      */
/* Extracts: chief complaint, symptoms, FOLDARS                   */
/* ═══════════════════════════════════════════════════════════════ */

function parseSpeechWithAI(rawText, targetEl, fullText) {

  /* Build list of valid symptom keys for the prompt */
  var validSymptoms = [];
  for (var cat in SYM_CATS) {
    for (var key in SYM_CATS[cat]) {
      validSymptoms.push(key);
    }
  }

  var prompt = 'You are an expert optometric clinical assistant. A patient described their complaint verbally. ' +
    'Analyze and structure their words into clinical data.\n\n' +
    'Patient said: "' + rawText.replace(/"/g, "'") + '"\n\n' +
    'Return ONLY valid JSON with no markdown, no backticks, no explanation:\n' +
    '{\n' +
    '  "chief_complaint": "Properly worded clinical chief complaint",\n' +
    /* the WHOLE list — the prompt used to show only the first 40 of ~150,
       so the model invented the rest */
    '  "symptoms": ["ONLY tokens from this list: ' + validSymptoms.join(",") + '"],\n' +
    '  "foldarq": {"F":"frequency","O":"onset","L":"location","D":"duration","A":"associated","R":"relieving","S":"severity"}\n' +
    '}\n\n' +
    'Rules:\n' +
    '- Only include symptoms clearly mentioned by the patient\n' +
    '- Use empty string for unmentioned FOLDARS fields\n' +
    '- chief_complaint should be in medical terminology';

  if (typeof callClaudeAPI === "function") {
    callClaudeAPI(
      "You are a clinical NLP parser for optometry. Return only valid JSON.",
      prompt,
      600,
      function(response) {
        handleSpeechParseResponse(response, fullText || rawText, targetEl);
      },
      function(error) {
        console.error("Speech parse error:", error);
        /* The words are already in the box and the boxes filled; nothing to undo. */
      }
    );
  }
}


/* ═══════════════════════════════════════════════════════════════ */
/* HANDLE AI PARSE RESPONSE                                        */
/* ═══════════════════════════════════════════════════════════════ */

function handleSpeechParseResponse(responseText, rawText, targetEl) {
  try {
    var cleaned = String(responseText || "").replace(/```json/g, "").replace(/```/g, "").trim();
    var parsed = JSON.parse(cleaned);
    if (!parsed || typeof parsed !== "object") throw new Error("not an object");

    /* The chief complaint is what the PATIENT said. The model's rewording
       into "medical terminology" used to REPLACE it — and the engine then
       parsed the model's wording, so language the patient never used could
       become evidence. The LLM stays downstream: its wording is kept as a
       suggestion the clinician can adopt with one click (V.cc_ai), and the
       engine reads the patient's own words. */
    V.cc = rawText;
    if (targetEl) targetEl.value = V.cc;
    V.cc_ai = (typeof parsed.chief_complaint === "string") ? parsed.chief_complaint.slice(0, 500) : "";

    /* Symptoms: ONLY tokens that are real symptom chips. Anything else the
       model returns — an invented token, a diagnosis, a red-flag token the
       patient never described — is dropped, not pushed into the visit. */
    var valid = {};
    for (var cat in SYM_CATS) {
      if (!Object.prototype.hasOwnProperty.call(SYM_CATS, cat)) continue;
      for (var key in SYM_CATS[cat]) {
        if (Object.prototype.hasOwnProperty.call(SYM_CATS[cat], key)) valid[key] = true;
      }
    }
    if (Array.isArray(parsed.symptoms)) {
      for (var i = 0; i < parsed.symptoms.length; i++) {
        var sym = parsed.symptoms[i];
        if (typeof sym !== "string" || !Object.prototype.hasOwnProperty.call(valid, sym)) continue;
        if (V.symptoms.indexOf(sym) === -1) V.symptoms.push(sym);
      }
    }

    /* FOLDARQ: the seven known letters only, as short strings. */
    if (parsed.foldarq && typeof parsed.foldarq === "object") {
      ["F", "O", "L", "D", "A", "R", "S"].forEach(function (k) {
        var v = parsed.foldarq[k];
        if (typeof v === "string" && v.trim()) V.foldarq[k] = v.slice(0, 200);
      });
    }

    /* Refresh everything */
    if (typeof renderMain === "function") renderMain();
    if (typeof runDiagnosticEngine === "function") runDiagnosticEngine();
    if (typeof renderAdvisory === "function") renderAdvisory();
    if (typeof renderSidebar === "function") renderSidebar();

  } catch (e) {
    console.error("Speech parse JSON error:", e);
    fallbackSpeechInput(rawText, targetEl);
  }
}


/* ═══════════════════════════════════════════════════════════════ */
/* FALLBACK — just use raw text                                    */
/* ═══════════════════════════════════════════════════════════════ */

function fallbackSpeechInput(rawText, targetEl) {
  if (targetEl) targetEl.value = rawText;
  V.cc = rawText;
  if (typeof runDiagnosticEngine === "function") runDiagnosticEngine();
  if (typeof renderAdvisory === "function") renderAdvisory();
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
