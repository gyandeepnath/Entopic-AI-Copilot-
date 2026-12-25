/* ═══════════════════════════════════════════════════════════════ */
/* ENTOPIC — SPEECH ENGINE                                         */
/* Voice-to-text (Web Speech API; Sarvam in js/speech-record.js),  */
/* live preview, and the words sorted into the history steps.      */
/* ═══════════════════════════════════════════════════════════════ */
"use strict";

/* ═══════════════════════════════════════════════════════════════ */
/* STATE                                                           */
/* Rebuilt in v1.14.0 and again for real phones (Dec 2026). On      */
/* Android Chrome each recognizer start plays the system tone, ends */
/* at the first pause, often drops its last words without a final   */
/* result, and in continuous mode can repeat earlier phrases. So:   */
/* one recognizer runs through pauses (continuous everywhere), its  */
/* repeats are merged away (speechMergeFinal), a run that ends with */
/* words still unconfirmed keeps them, a dropped connection is      */
/* retried quietly (and on the device's own recogniser, when Chrome */
/* has it), Assamese falls back to Bengali where the phone lacks    */
/* it, and an app's built-in browser, which cannot take dictation,  */
/* is caught before the tap and sent to Chrome.                     */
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
var _sttRetries = 0;           /* quiet retries after a dropped connection */
var _sttLangNow = "";          /* the language actually in use this dictation */
var _sttLocal = {};            /* lang -> on-device recogniser state (Chrome) */
var STT_MAX_MS = 5 * 60 * 1000;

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
function speechLang(targetId) {
  var c = "", l = "";
  /* The patient's language is for the complaint box; findings are dictated in English. */
  try { if (!targetId || targetId === "ccTA") c = localStorage.getItem("entopic_voice_lang") || ""; } catch (e) {}
  if (STT_LANGS[c] && c !== "en") return c;
  try { l = String((navigator.languages && navigator.languages[0]) || navigator.language || ""); } catch (e) {}
  return /^en(-|$)/i.test(l) ? l : "en-IN";
}
/* The language the patient speaks (v1.14.0). The notes are always written
   in English; Hindi, Bengali and Assamese words are read by js/smart-intake.js. */
var STT_LANGS = { en: "English", "hi-IN": "हिन्दी Hindi", "bn-IN": "বাংলা Bengali", "as-IN": "অসমীয়া Assamese" };
function speechSetLang(c) { try { if (STT_LANGS[c] && c !== "en") localStorage.setItem("entopic_voice_lang", c); else localStorage.removeItem("entopic_voice_lang"); } catch (e) {} }
function speechLangPicker() {
  var cur = speechLang();
  return '<select class="vb-lang" aria-label="Language the patient speaks" onchange="speechSetLang(this.value)">' + Object.keys(STT_LANGS).map(function (k) {
    return '<option value="' + k + '"' + ((k === cur || (k === "en" && !STT_LANGS[cur])) ? " selected" : "") + ">" + STT_LANGS[k] + "</option>";
  }).join("") + "</select>" + (typeof srecPickerHtml === "function" ? srecPickerHtml() : "");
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
      return speechInAppBrowser() ? "Voice typing does not work inside another app's browser. Open Entopic in Chrome (tap ⋮, then Open in Chrome), or use the microphone key on your phone's keyboard."
        : "Chrome could not reach its voice service, even after trying again. Check that Chrome is up to date and the Google app is turned on (phone Settings, Apps), or use the microphone key on your phone's keyboard, which also works offline once its language is downloaded.";
    case "no-speech":
      return "Nothing was heard. Tap Voice, wait for the tone, and speak a little closer to the phone.";
    case "inapp":
      return "Voice typing does not work inside another app's browser. Open Entopic in Chrome to dictate, or use the microphone key on your phone's keyboard.";
    case "offline":
      return "You're offline, and voice typing in the browser needs the internet. The microphone key on your phone's keyboard works offline once its language is downloaded.";
    case "language-not-supported":
      return /^en/i.test(speechLang()) ? "This browser cannot take dictation in English here. Use the microphone key on your phone's keyboard instead."
        : "This phone's voice typing cannot take " + String(STT_LANGS[speechLang()] || "this language").replace(/^\S+ /, "") + " yet. Choose another language beside Voice (Bengali is closest to Assamese), or use the microphone key on your phone's keyboard.";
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

/* The line under the box: what it is hearing, what it filled, or what went wrong. pgCC() draws it too (speechStatusHtml), so a repaint keeps it. */
function speechSetStatus(targetId, text, kind) {
  if (text) _sttStatus[targetId] = { text: String(text), kind: kind || "info", visit: typeof speechVisitNow === "function" ? speechVisitNow() : null };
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
  var stNow = typeof speechStatusFor === "function" ? speechStatusFor(targetId) : _sttStatus[targetId]; box.className = "vb-live" + (stNow ? " vb-live-" + stNow.kind : "");
}
function speechStatusInner(targetId) {
  var st = typeof speechStatusFor === "function" ? speechStatusFor(targetId) : _sttStatus[targetId];
  if (!st) return "";
  var undo = (st.kind === "filled" && _sttLastFill && _sttLastFill.target === targetId && (typeof speechSameVisit !== "function" || speechSameVisit(_sttLastFill.visit)))
    ? ' <button type="button" class="vb-undo" onclick="speechUndoFill()">Undo filling</button>' : "";
  /* The complaint box gets the consultation card (js/smart-intake.js). */
  if (targetId === "ccTA" && (st.kind === "live" || st.kind === "filled") && typeof speechConsultHtml === "function") {
    var lines = String(st.text).split("\n").filter(function (l) { return !/^(?:Ask next:|Said no to:|Check each step|Sorted so far:|Sorted with AI so far:)/.test(l); });
    var head = st.kind === "live" || /^(?:Sorted with AI|Added your words|Filling undone)/.test(lines[0] || "") ? lines.shift() : "Sorted into the history steps. Check each one; tap any box to change it.";
    return speechConsultHtml(head, st.kind, lines.join("\n"), undo);
  }
  return _sttEsc(st.text).replace(/\n/g, "<br>") + undo;
}
function speechStatusHtml(targetId) {
  var st = typeof speechStatusFor === "function" ? speechStatusFor(targetId) : _sttStatus[targetId];
  return '<div class="vb-live' + (st ? " vb-live-" + st.kind : "") + '" id="vbLive_' + _sttEsc(targetId) +
    '" aria-live="polite">' + speechStatusInner(targetId) + '</div>';
}

/* ═══════════════════════════════════════════════════════════════ */
/* TOGGLE VOICE INPUT — the Voice button                           */
/* ═══════════════════════════════════════════════════════════════ */

function togVoice(targetId) {
  if (_sttActive) { speechStop(); return; }
  if (speechInAppBrowser()) { speechSetStatus(targetId, speechErrorText("inapp"), "error"); return; }
  if (typeof location !== "undefined" && location.protocol === "http:" && !/^(localhost|127\.0\.0\.1)$/.test(location.hostname || "")) {
    speechSetStatus(targetId, "Voice typing needs the secure (https) address of Entopic.", "error"); return;
  }
  /* Started here, inside the tap: a browser only opens the microphone for a
     recognizer started by the person's own gesture. Sarvam, when the server
     has it and this device agreed, records instead (js/speech-record.js). */
  if (typeof srecRoute === "function" && srecRoute(targetId)) return;
  if (!speechRecognitionCtor()) { speechSetStatus(targetId, speechErrorText("unsupported"), "error"); return; }
  try { if (navigator.onLine === false && _sttLocal[speechLang(targetId)] !== "available") { speechSetStatus(targetId, speechErrorText("offline"), "error"); return; } } catch (e) {}
  startSpeechRecognition(targetId);
}

function startSpeechRecognition(targetId) {
  var Ctor = speechRecognitionCtor();
  if (!Ctor) { speechSetStatus(targetId, speechErrorText("unsupported"), "error"); return; }
  _sttBegin(targetId, speechIsAndroid() ? "Listening. Speak after the tone, then tap Stop." : "Listening. Speak, then tap Stop.");
  _sttRun(Ctor, targetId);
}
/* A new dictation, whichever recogniser hears it (js/speech-record.js too). */
function _sttBegin(targetId, statusText) {
  var el = (typeof document !== "undefined") ? document.getElementById(targetId) : null;
  _sttTarget = targetId; if (typeof speechVisitNow === "function") _sttVisit = speechVisitNow();
  _sttRawBuffer = "";
  _sttSession = "";
  _sttBase = el ? String(el.value || "").replace(/\n\(English\)[^\n]*/g, "") : "";
  _sttStarted = Date.now();
  _sttInterim = "";
  _sttEmptyRuns = 0; _sttRetries = 0; _sttLangNow = speechLang(targetId); speechCheckLocal(_sttLangNow);
  _sttStopping = false;
  _sttActive = true;
  _sttLiveAt = 0; _sttLiveWords = ""; _sttLiveText = ""; _sttLive = null;
  _sttLiveAI.at = 0; _sttLiveAI.words = 0; _sttLiveAI.last = null; _sttLiveAI.seq++;
  updateVoiceBtn(targetId, true);
  speechSetStatus(targetId, statusText, "live");
}

function _sttRun(Ctor, targetId) {
  var rec;
  try { rec = new Ctor(); } catch (e) { _sttFail(targetId, "unsupported"); return; }
  /* One recognizer through pauses, on phones too: every restart costs a tone
     and the words said during it. Android's repeats are merged away below. */
  rec.continuous = true;
  rec.interimResults = true;
  rec.lang = _sttLangNow || speechLang(targetId);
  rec.maxAlternatives = 1;
  /* The device's own recogniser when offline or after the service failed. */
  try { if (_sttLocal[rec.lang] === "available" && (_sttRetries > 1 || navigator.onLine === false)) rec.processLocally = true; } catch (e) {}
  _sttSession = "";
  var retryIn = 0;

  rec.onresult = function (event) {
    if (!(_sttActive || _sttStopping) || rec !== _sttRecognizer) return;
    var fin = "", interim = "";
    /* Rebuilt from the whole list each time, so nothing is added twice. */
    for (var i = 0; i < event.results.length; i++) {
      var r = event.results[i];
      var t = (r && r[0] && r[0].transcript) ? String(r[0].transcript) : "";
      if (r.isFinal) fin = speechMergeFinal(fin, t);
      else interim += t;
    }
    _sttSession = fin.trim();
    _sttInterim = interim.trim();
    if (_sttSession || _sttInterim) { _sttEmptyRuns = 0; _sttRetries = 0; }
    _sttShow(targetId, _sttInterim);
  };

  rec.onerror = function (event) {
    if (rec !== _sttRecognizer) return;
    var code = event && event.error;
    if (code === "aborted") return;
    if (_sttStopping) { _sttFinishNow(); return; }
    /* Silence ends a run; keep listening until Stop. */
    if (code === "no-speech" && _sttActive) return;
    /* Phones without Assamese answer with these: carry on in Bengali. */
    if ((code === "language-not-supported" || code === "network") && _sttLangNow === "as-IN") {
      _sttLangNow = "bn-IN"; retryIn = 50;
      speechSetStatus(targetId, "This phone cannot take Assamese, so it is listening in Bengali, the closest. Speak after the tone.", "live");
      return;
    }
    /* A dropped connection is retried quietly, twice, before giving up. */
    if (code === "network" && _sttActive && _sttRetries < 3) { _sttRetries++; retryIn = 400 * _sttRetries; return; }
    _sttCommitSession();
    _sttFail(targetId, code);
  };

  rec.onend = function () {
    if (rec !== _sttRecognizer) return;
    if (_sttStopping) { _sttFinishNow(); return; }
    /* A phone often ends a run without confirming its last words: keep them. */
    if (!_sttSession && _sttInterim) _sttSession = _sttInterim;
    _sttInterim = "";
    var heard = !!_sttSession;
    _sttCommitSession();
    if (!heard && !retryIn) _sttEmptyRuns++;
    /* Three quiet runs in a row: the person has finished. */
    if (_sttEmptyRuns >= 3) { speechStop(); return; }
    if (_sttActive && Date.now() - _sttStarted < STT_MAX_MS) {
      if (retryIn) { var w = retryIn; retryIn = 0; setTimeout(function () { if (_sttActive && rec === _sttRecognizer) _sttRun(Ctor, targetId); }, w); return; }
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
    _sttRawBuffer = speechMergeFinal(_sttRawBuffer, _sttSession);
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
  if (targetId === "ccTA") _sttLiveTick(words);
  speechSetStatus(targetId, (interim ? "Hearing: " + interim : "Listening. Speak, then tap Stop.") +
    (_sttLiveText ? "\n" + _sttLiveText : ""), "live");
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

/* Stop asks the recognizer for its last words, which arrive after stop(); the dictation finishes when they do, or after 1.5 s at the most. */
function speechStop() {
  if (typeof SREC !== "undefined" && SREC.active) { srecStop(); return; }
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

/* A clinician's question and the patient's answer, said in one breath,
   become the answer: "any flashes of light no flashes" -> "no flashes",
   "any pain no" -> "no pain", "do you have sugar yes I have sugar" -> "I
   have sugar". A question still waiting for its answer is dropped, so a
   symptom the clinician only asked about is never ticked. */
var _STT_Q = "(?:any|do you (?:have|get|see|feel|use|wear)|did you (?:have|notice|get)|have you (?:had|noticed|got)|is there|are there|are you (?:on|taking|using))";
function speechAnswered(text, forSorting) {
  text = String(text || "").replace(/\n\(English\)[^\n]*/g, "");
  if (typeof speechIsForeign === "function" && speechIsForeign(text)) text = speechGist(text);
  var re = new RegExp("\\b" + _STT_Q + "\\s+((?:[a-z'/-]+\\s+){0,4}?[a-z'/-]+)\\s*[?,.]?\\s+(yes|yeah|yup|no|nope|never|nothing)\\b", "gi");
  var t = String(text || "").replace(re, function (m, topic, ans, off, str) {
    var next = str.slice(off + m.length).replace(/^[\s,.]+/, "").toLowerCase();
    var yes = /^(?:yes|yeah|yup)$/i.test(ans), w = topic.toLowerCase().split(/\s+/)[0];
    if (next.indexOf(w.replace(/s$/, "")) === 0) return yes ? ". " : ". no ";
    /* "yes it pains a lot": the answer goes on to say it; "yes I wear
       lenses": it goes on to something else, so the topic is kept. */
    if (/^(?:i|it|we|he|she|they|my|there|have|has|had|do|does)\b/.test(next)) {
      var says = next.slice(0, 50).indexOf(w.replace(/(?:es|s|ing)$/, "").slice(0, 4)) >= 0;
      return says ? (yes ? ". " : ". no ") : ". " + (yes ? topic : forSorting ? topic + " no" : "no " + topic) + ". ";
    }
    if (yes && next && !new RegExp("^" + _STT_Q + "\\b", "i").test(next)) return ". " + topic.replace(/^(?:any|history of)\s+/i, "") + ": ";
    /* The sorter turns "X no" into "No X" under the right heading; the
       symptom reader needs the no first. */
    return ". " + (yes ? topic : forSorting ? topic + " no" : "no " + topic) + ". ";
  });
  /* Questions that are not answered with a yes or a no. */
  t = t.replace(/\b(?:what brings you (?:here|in)(?: today)?|how can i help(?: you)?|(?:anyone|anybody|someone) in (?:the |your )?family (?:with|having|who (?:has|had))(?:\s+[a-z]+){0,3}?\s+(?:problems?|issues?|diseases?|conditions?))\b\??/gi, ". ");
  return t.replace(new RegExp("\\b" + _STT_Q + "\\s+(?:[a-z'/-]+\\s*){1,5}\\??\\s*$", "i"), "").replace(/\s{2,}/g, " ").replace(/^[\s.]+/, "").replace(/(?:\s*\.){2,}/g, ".").trim();
}
function speechExtract(text) {
  var t = " " + speechAnswered(text).toLowerCase().replace(/[\u2019']/g, "'")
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
    try { toks = (parseComplaintText(t) || []).concat(typeof speechLayTokens === "function" ? speechLayTokens(t) : []); } catch (e) { toks = []; }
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
    out.durationText = (dm[1] + " " + dm[2] + "s").replace(/^(a|an|one|1) (\w+)s$/, "$1 $2");
    if (typeof _clinNum === "function") out.durationText = _clinNum(out.durationText);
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
  if (!f || typeof V === "undefined" || !V || (typeof speechSameVisit === "function" && !speechSameVisit(f.visit))) { _sttLastFill = null; return; }
  V.cc_doc_ai = ""; if (!V.cc_doc_edited) V.cc_doc = "";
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
  var CUE = /\s+(?=(?:(?:and|also|but|plus|then)\s+)?(?:(?:he|she|they|i|patient|the patient)\s+(?:am|is|was|has|had|have|takes|take|uses|use|wears|wear|smokes|works|work|drinks|is on|was on|got|underwent)\b|(?:history|h\/o) of\b|family history\b|familyhistoryof\b|(?:his|her|my|their)\s+(?:mother|father|mom|dad|brother|sister|son|daughter|parents|grandmother|grandfather|family)\b|(?:mother|father|brother|sister)\s+(?:has|had|is|was|also)\b|known case\b|allergic\b|allerg(?:y|ies)\s+(?:to|is|are)\b|no\s+(?:drug\s+)?allerg\w*|not\s+allergic\b|nkda\b|on (?:tablets|insulin|medication|medicines|eye drops)\b|taking\b|on\s+[a-z]+(?:pine|formin|olol|pril|sartan|statin|xine|zole|lukast|cort\w*|sone|lone)\b|works as\b|no known\b|smokes\b|does not smoke\b|(?:had|underwent|got)\s+(?:\w+\s+){0,2}(?:surgery|operation|lasik|laser)\b|(?:are|do|did|have)\s+you\b|(?:is|does|did|has)\s+(?:he|she)\s+(?:on|have|take|taking|use|using|had|got)\b|any\s+(?:history|allerg\w*|medicines?|medication|tablets?|drops|surgery|operation|family|eye|other)\b))/gi;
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
      /* Hindi, Bengali and Assamese say "taking" last: it joins the medicine. */
      else if (/^(?:taking|takes|take)$/i.test(p) && merged.length) merged[merged.length - 1] += " " + p;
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
    .replace(/\s+(?:and|also|but|plus|then|so|any)(?:\s+(?:he|she|they|i|it))?(?:\s+(?:has|have|had|is|was|does))?\s*$/i, "").replace(/[\s,;:]+$/, "").trim();
  if (/\s+(?:no|nope|none|never|not really)$/i.test(p)) p = "No " + p.replace(/\s+(?:no|nope|none|never|not really)$/i, "");
  p = p.replace(/\s+(?:yes|yeah|yes doctor|haan)\s+/i, ": ").replace(/\s+(?:yes|yeah|yes doctor|haan)$/i, "").trim();
  return p;
}

function speechSectionOf(seg) {
  var s = " " + seg.toLowerCase() + " ";
  if (/\ballerg/.test(s)) return "allergies";
  /* A parent describing their child: the child is the patient, not family history. */
  if (/\b(?:my|our)\s+(?:son|daughter|child|baby|kid|boy|girl)\b/.test(s) && !/\b(?:glaucoma|diabet\w*|sugar|cataract|blind\w*|retin\w*|keratoconus)\b/.test(s)) return "complaint";
  if (/\b(?:mother|father|mom|dad|brother|sister|son|daughter|parents?|grand(?:mother|father|parents?)|family|siblings?)\b/.test(s)) return "family";
  if (/\b(?:taking|takes|tablets?|medicines?|medication|insulin|metformin|amlodipine|telmisartan|steroids?|on (?:eye )?drops)\b/.test(s)) return "medications";
  if (/\b(?:diabet\w*|sugar|blood pressure|hypertens\w*|bp|thyroid|asthma|heart|cardiac|kidney|arthritis|migraine|cholesterol|stroke|known case|tuberculosis|tb|hiv|pregnan\w*)\b/.test(s)) return "medical";
  if (/\b(?:wears?|wearing|uses?|using|used to wear)\s+(?:\w+\s+){0,2}(?:glasses|spectacles|specs|contact lens\w*|lenses)\b|\b(?:had|underwent|got)\s+(?:\w+\s+){0,2}(?:surgery|operation|lasik|laser|cataract)\b|\b(?:operated|lasik|surgery)\b|\blast eye (?:test|check|checkup|exam)\b|\b(?:lazy eye|squint since)\b/.test(s)) return "ocular";
  if (/\b(?:smok(?:es|er|ers|ing|ed)\b|smoke\b(?!\s+(?:in|before|like|over))|cigarettes?|tobacco|alcohol|drinks?|works? as|works? in|job|occupation|profession|student in|hours (?:a day )?(?:on|of) (?:the )?(?:screen|computer|phone|mobile)|drives? for)\b/.test(s)) return "social";
  return "complaint";
}

function speechOrganise(text) {
  text = speechAnswered(text, true);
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
    if (key === "medications") words = words.replace(/\s+and\s+/gi, "; ");
    if (typeof speechClinicalText === "function") words = words.split("; ").map(speechClinicalText).join("; ");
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

    setFlag(V.hxM, "asthma", /\basthma\b/, org.medical, "Asthma");
    setFlag(V.hxM, "migraine", /\bmigraine\b/, org.medical, "Migraine");
  }
  setFlag(V.hxM, "thyroid", /\bthyroid\b|\bthyrox\w*|\beltroxin\b/, org.medical.concat(org.medications), "Thyroid");
  setFlag(V.hxM, "dm", /\b(?:diabet\w*|sugar)\b/, org.medications, "Diabetes");   /* "metformin for sugar" */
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
  if (typeof speechSameVisit === "function" && !speechSameVisit(_sttVisit)) { speechForgetVisit(); return; }   /* begun on another visit: dropped */
  _sttLiveRevert(); _sttLiveText = ""; _sttLiveAI.seq++;
  if (typeof V !== "undefined" && V) { V.cc_doc_ai = ""; var _age = typeof speechAgeSaid === "function" ? speechAgeSaid(rawText) : null; if (_age) V.age_said = String(_age); }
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
  V.cc = (moved && !(typeof speechIsForeign === "function" && speechIsForeign(rawText))) ? speechJoin(_sttBase, complaint) : full;
  if (el) el.value = V.cc;
  V.cc_dictation = String((V.cc_dictation ? V.cc_dictation + "\n" : "") + rawText).slice(-4000);
  var did = speechAutoFill(complaint || rawText);
  var hx = moved ? speechFillHistory(org) : [];
  _sttLastFill = (did || hx.length) ? { target: targetId, did: did || { symptoms: [], temporal: {}, foldarq: {} }, hx: hx, cc: full, base: _sttBase, visit: speechVisitNow() } : null;
  if (moved) speechSetStatus(targetId, speechOrganisedSummary(org, did, hx), "filled");
  else if (!did && typeof speechUnplaced === "function" && speechUnplaced(rawText).length) speechSetStatus(targetId, "Added your words. Some did not match a symptom: say below what the patient meant.", "filled");
  else speechSetStatus(targetId, did ? speechFillSummary(did) : "Added your words. Nothing else to fill from them; pick the boxes below.", did ? "filled" : "info");
  if (typeof speechIsForeign === "function" && speechIsForeign(rawText)) { V.cc = speechWithEnglish(full); if (el) el.value = V.cc; }
  _sttRefresh();
  _sttAddAsk(targetId, rawText);

  /* Then a careful AI sorting from Entopic's server, when it is set up. */
  if (rawText.length > 10 && typeof parseSpeechWithAI === "function") parseSpeechWithAI(rawText, el, full);
}

/* ═══════════════════════════════════════════════════════════════ */
/* LIVE SORTING WHILE RECORDING (v1.14.0)                           */
/* As phrases arrive, the offline sorter fills the steps and the    */
/* engine re-runs, every few seconds. Every 20 s or so, with enough */
/* new words, Entopic's server re-sorts what was said so far with a */
/* fast model. Each live fill is taken out before the next one, and */
/* all of it before the final sorting at Stop, so nothing doubles.  */
/* ═══════════════════════════════════════════════════════════════ */

var _sttLive = null, _sttLiveText = "", _sttLiveAt = 0, _sttLiveWords = "";
var _sttLiveAI = { seq: 0, at: 0, words: 0, busy: false, last: null };

function _sttLiveRevert() {
  var f = _sttLive;
  _sttLive = null;
  if (!f || typeof V === "undefined" || !V || (typeof speechSameVisit === "function" && !speechSameVisit(f.visit))) return;
  f.did.symptoms.forEach(function (s) { var i = V.symptoms.indexOf(s); if (i >= 0) V.symptoms.splice(i, 1); });
  Object.keys(f.did.temporal).forEach(function (k) { if (V.temporal && V.temporal[k] === f.did.temporal[k]) V.temporal[k] = ""; });
  Object.keys(f.did.foldarq).forEach(function (k) { if (V.foldarq && V.foldarq[k] === f.did.foldarq[k]) V.foldarq[k] = ""; });
  f.hx.slice().reverse().forEach(function (d) { if (d.obj) d.obj[d.key] = d.before; });
  V.cc = f.cc;
}

function _sttLiveApply(org, ai, words) {
  if (typeof V === "undefined" || !V || (typeof speechSameVisit === "function" && !speechSameVisit(_sttVisit))) return;
  _sttLiveRevert();
  var cc = V.cc;
  var complaint = org.complaint.map(_sttCap).join(". ");
  V.cc = speechJoin(_sttBase, (typeof speechIsForeign === "function" && speechIsForeign(words)) ? words : (complaint || words));
  var did = speechAutoFill(complaint || words) || { symptoms: [], temporal: {}, foldarq: {} };
  if (ai) _sttAddAI(ai, did);
  var hist = {};
  STT_SECTION_ORDER.forEach(function (k) { hist[k] = k === "complaint" ? [] : org[k]; });
  var hx = speechFillHistory(hist);
  if (typeof speechIsForeign === "function" && speechIsForeign(words)) V.cc = speechWithEnglish(V.cc);
  _sttLive = { did: did, hx: hx, cc: cc, visit: typeof speechVisitNow === "function" ? speechVisitNow() : null };
  if (typeof runDiagnosticEngine === "function") { try { runDiagnosticEngine(); } catch (e) {} }
  if (typeof renderAdvisory === "function") renderAdvisory();
  if (typeof renderSidebar === "function") renderSidebar();
  var lines = speechOrganisedSummary(org, did, hx).split("\n").slice(0, -1);
  _sttLiveText = (ai ? "Sorted with AI so far:" : "Sorted so far:") + (lines.length ? "\n" + lines.join("\n") : " nothing yet.");
}

function _sttLiveTick(words) {
  if (!_sttActive || !words || words === _sttLiveWords) return;
  var now = Date.now();
  if (now - _sttLiveAt >= 3000) {
    _sttLiveAt = now; _sttLiveWords = words;
    var L = _sttLiveAI.last;
    if (L && words.indexOf(L.words) === 0) {
      /* The AI's sorting so far, plus the offline sorting of what came after. */
      var more = speechOrganise(words.slice(L.words.length)), org = {};
      STT_SECTION_ORDER.forEach(function (k) { org[k] = L.org[k].concat(more[k]); });
      _sttLiveApply(org, L.ai, words);
    } else _sttLiveApply(speechOrganise(words), null, words);
  }
  var n = words.split(/\s+/).length, url = typeof speechAIEndpoint === "function" ? speechAIEndpoint() : "";
  if (!url || typeof fetch !== "function" || _sttLiveAI.busy || now - _sttLiveAI.at < 20000 || n - _sttLiveAI.words < 12) return;
  _sttLiveAI.busy = true; _sttLiveAI.at = now; _sttLiveAI.words = n;
  var seq = ++_sttLiveAI.seq;
  speechAIFetch(url, words, "live").then(function (d) {
    _sttLiveAI.busy = false;
    if (d && d.reason === "not_set_up") _sttAINotSet = Date.now();
    if (seq !== _sttLiveAI.seq || !_sttActive || !d || !d.ok || !d.result) return;
    var org = {}, sec = d.result.sections || {};
    STT_SECTION_ORDER.forEach(function (k) { org[k] = _sttAIList(sec[k]); });
    _sttLiveAI.last = { words: words, org: org, ai: d.result };
    _sttLiveApply(org, d.result, words);
    _sttShow(_sttTarget, _sttInterim);
  }, function () { _sttLiveAI.busy = false; });
}

/* The engine's questions for the patient, shown under the box. */
function _sttAddAsk(id, words) {
  if (typeof V !== "undefined" && V && !V.cc_doc_edited && typeof speechDocNote === "function") V.cc_doc = speechDocNote();
  var st = typeof speechStatusFor === "function" ? speechStatusFor(id) : _sttStatus[id];
  if (st) speechSetStatus(id, st.text, st.kind);
}

/* ═══════════════════════════════════════════════════════════════ */
/* UPDATE VOICE BUTTON STATE                                       */
/* ═══════════════════════════════════════════════════════════════ */

function updateVoiceBtn(targetId, isRecording) {
  var buttons = document.querySelectorAll(".vb");
  for (var i = 0; i < buttons.length; i++) {
    var on = isRecording && buttons[i].getAttribute("data-t") === targetId;
    buttons[i].classList[on ? "add" : "remove"]("rec");
    buttons[i].textContent = on ? "⏹ Stop" : "🎤 Voice";
  }
}
